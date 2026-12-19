import 'dotenv/config';
import express, { Request, Response } from 'express';
import nodemailer, { type Transporter } from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_INQUIRY_TYPES = new Set([
  'Software Engineering',
  'Data Analytics',
  'Full-Time Opportunity',
  'Technical Consulting',
]);

// In-memory rate limiter (5 submissions per 10 minutes per IP)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return true;
  }
  entry.count += 1;
  return false;
}

// Periodically prune expired rate-limit entries
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateBuckets.entries()) {
    if (now > entry.resetAt) rateBuckets.delete(ip);
  }
}, RATE_WINDOW_MS).unref();

function stripHeaderInjection(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function createMailTransporter(): Promise<{
  transporter: Transporter;
  mode: 'smtp' | 'preview';
}> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const port = Number(process.env.SMTP_PORT || '587');
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  if (host && user && pass) {
    return {
      transporter: nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      }),
      mode: 'smtp',
    };
  }

  // Fallback for preview/sandbox testing before SMTP secrets are configured
  try {
    const testAccount = await nodemailer.createTestAccount();
    return {
      transporter: nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      }),
      mode: 'preview',
    };
  } catch {
    return {
      transporter: nodemailer.createTransport({
        jsonTransport: true,
      }),
      mode: 'preview',
    };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'portfolio-api' });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many contact requests from this address. Please wait a few minutes before retrying.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    // Honeypot check: silently succeed if filled by automated spam
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({
        ok: true,
        message: 'Thank you! Your message has been received.',
      });
      return;
    }

    const rawName = typeof body.name === 'string' ? stripHeaderInjection(body.name) : '';
    const rawEmail = typeof body.email === 'string' ? stripHeaderInjection(body.email) : '';
    const rawSubject = typeof body.subject === 'string' ? stripHeaderInjection(body.subject) : '';
    const rawInquiryType = typeof body.inquiryType === 'string' ? body.inquiryType.trim() : '';
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (rawName.length < 2 || rawName.length > 100) {
      res.status(400).json({ error: 'Please enter a valid name (2–100 characters).' });
      return;
    }
    if (!EMAIL_REGEX.test(rawEmail) || rawEmail.length > 160) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!ALLOWED_INQUIRY_TYPES.has(rawInquiryType)) {
      res.status(400).json({ error: 'Please choose a valid inquiry focus area.' });
      return;
    }
    if (rawSubject.length < 3 || rawSubject.length > 140) {
      res.status(400).json({ error: 'Please enter a concise subject (3–140 characters).' });
      return;
    }
    if (rawMessage.length < 10 || rawMessage.length > 3000) {
      res.status(400).json({ error: 'Message must be between 10 and 3000 characters.' });
      return;
    }

    const recipient =
      process.env.CONTACT_RECIPIENT_EMAIL?.trim() || 'sumitbui01@gmail.com';
    const senderFrom =
      process.env.SMTP_USER?.trim() || 'portfolio-noreply@example.com';

    try {
      const { transporter, mode } = await createMailTransporter();

      const info = await transporter.sendMail({
        from: `"Portfolio Contact" <${senderFrom}>`,
        to: recipient,
        replyTo: `"${rawName}" <${rawEmail}>`,
        subject: `[${rawInquiryType}] ${rawSubject}`,
        text: [
          `Name: ${rawName}`,
          `Email: ${rawEmail}`,
          `Focus Area: ${rawInquiryType}`,
          `Subject: ${rawSubject}`,
          '',
          rawMessage,
        ].join('\n'),
        html: `
          <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 600px; color: #18181b;">
            <h2 style="margin-bottom: 12px;">New Portfolio Inquiry</h2>
            <p><strong>Name:</strong> ${escapeHtml(rawName)}</p>
            <p><strong>Email:</strong> ${escapeHtml(rawEmail)}</p>
            <p><strong>Focus Area:</strong> ${escapeHtml(rawInquiryType)}</p>
            <p><strong>Subject:</strong> ${escapeHtml(rawSubject)}</p>
            <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 16px 0;" />
            <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(rawMessage)}</p>
          </div>
        `,
      });

      const previewUrl =
        mode === 'preview' ? nodemailer.getTestMessageUrl(info) || undefined : undefined;

      res.status(200).json({
        ok: true,
        mode,
        previewUrl,
        message:
          mode === 'smtp'
            ? 'Thank you! Your message has been sent directly via SMTP.'
            : 'Message verified and processed via Nodemailer test transport (configure SMTP secrets to send live mail).',
      });
    } catch (error) {
      console.error('Contact email dispatch error:', error);
      res.status(500).json({
        error: 'Unable to send message right now. Please try emailing directly.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${port}`);
  });
}

startServer();
