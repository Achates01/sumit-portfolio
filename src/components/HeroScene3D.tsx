import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';

type SceneMode = 'core' | 'lattice' | 'exploded';

interface HeroScene3DProps {
  isDark: boolean;
}

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scaleVec = new THREE.Vector3();
const _color = new THREE.Color();
const _axisY = new THREE.Vector3(0, 1, 0);

function createRadialShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.38)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMicroGridTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 2;
    const step = 32;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function HeroScene3D({ isDark }: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<SceneMode>('core');
  const pausedRef = useRef<boolean>(false);
  const isDarkRef = useRef<boolean>(isDark);
  const resetCameraFnRef = useRef<(() => void) | null>(null);
  const applyThemeFnRef = useRef<((dark: boolean) => void) | null>(null);

  const [mode, setMode] = useState<SceneMode>('core');
  const [paused, setPaused] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    isDarkRef.current = isDark;
    applyThemeFnRef.current?.(isDark);
  }, [isDark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      pausedRef.current = true;
      setPaused(true);
    }

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setContextLost(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const domEl = renderer.domElement;
    domEl.style.width = '100%';
    domEl.style.height = '100%';
    domEl.style.display = 'block';
    domEl.setAttribute('aria-label', 'Interactive 3D engineering and data lattice visualization');
    container.appendChild(domEl);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    domEl.addEventListener('webglcontextlost', handleContextLost);
    domEl.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(0.4, 1.35, 6.4);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, domEl);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.72;
    controls.target.set(0, 0.05, 0);
    controls.update();

    // Lighting rig: warm key, cool hemisphere fill, cobalt rim
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.1);
    keyLight.position.set(4.5, 6.5, 5.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x3b82f6, 1.45);
    rimLight.position.set(-5.0, 2.5, -4.5);
    scene.add(rimLight);

    // Disposable tracking
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [envTexture];

    const gridAlbedo = createMicroGridTexture();
    gridAlbedo.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.push(gridAlbedo);

    const shadowTex = createRadialShadowTexture();
    textures.push(shadowTex);

    // Materials with calibrated roughness & metalness contrasts
    const brushedTitaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.35,
      clearcoatRoughness: 0.18,
    });
    const anodizedSlateMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      map: gridAlbedo,
      metalness: 0.55,
      roughness: 0.52,
    });
    const cobaltGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      metalness: 0.15,
      roughness: 0.12,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.65 : 0.95,
      ior: 1.52,
      thickness: 0.8,
      clearcoat: 1.0,
    });
    const amberAccentMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.78,
      roughness: 0.26,
      emissive: 0x78350f,
      emissiveIntensity: 0.25,
    });
    const conduitMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      metalness: 0.65,
      roughness: 0.3,
    });
    const nodeInstanceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.45,
      roughness: 0.28,
    });
    materials.push(
      brushedTitaniumMat,
      anodizedSlateMat,
      cobaltGlassMat,
      amberAccentMat,
      conduitMat,
      nodeInstanceMat
    );

    // Root assembly centered slightly above ground plane
    const rootGroup = new THREE.Group();
    rootGroup.position.set(0, 0.2, 0);
    scene.add(rootGroup);

    // 1. Primary Core: Beveled Architectural Hex Prism (ExtrudeGeometry)
    const hexShape = new THREE.Shape();
    const hexRadius = 0.72;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const x = Math.cos(angle) * hexRadius;
      const y = Math.sin(angle) * hexRadius;
      if (i === 0) hexShape.moveTo(x, y);
      else hexShape.lineTo(x, y);
    }
    hexShape.closePath();

    const corePrismGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.65,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 3,
    });
    corePrismGeo.center();
    geometries.push(corePrismGeo);

    const corePrism = new THREE.Mesh(corePrismGeo, anodizedSlateMat);
    corePrism.castShadow = !isSoftwareGl;
    corePrism.receiveShadow = !isSoftwareGl;

    // 2. Inner Optical Crystal Core
    const crystalGeo = new THREE.OctahedronGeometry(0.56, 0);
    geometries.push(crystalGeo);
    const crystalMesh = new THREE.Mesh(crystalGeo, cobaltGlassMat);
    crystalMesh.scale.set(1, 1.35, 1);

    const coreAssembly = new THREE.Group();
    coreAssembly.add(corePrism, crystalMesh);
    rootGroup.add(coreAssembly);

    // 3. Machined Pedestal Base & Collar (LatheGeometry)
    const lathePoints = [
      new THREE.Vector2(0.0, -0.18),
      new THREE.Vector2(0.95, -0.18),
      new THREE.Vector2(1.02, -0.1),
      new THREE.Vector2(0.84, 0.02),
      new THREE.Vector2(0.76, 0.08),
      new THREE.Vector2(0.0, 0.08),
    ];
    const baseGeo = new THREE.LatheGeometry(lathePoints, 48);
    geometries.push(baseGeo);
    const basePlinth = new THREE.Mesh(baseGeo, brushedTitaniumMat);
    basePlinth.position.set(0, -1.78, 0);
    basePlinth.castShadow = !isSoftwareGl;
    basePlinth.receiveShadow = !isSoftwareGl;
    rootGroup.add(basePlinth);

    // 4. Three Precision Orbital Rings
    const ringOuterGeo = new THREE.TorusGeometry(1.62, 0.042, 20, 96);
    const ringMidGeo = new THREE.TorusGeometry(1.32, 0.032, 18, 84);
    const ringInnerGeo = new THREE.TorusGeometry(1.04, 0.026, 16, 72);
    geometries.push(ringOuterGeo, ringMidGeo, ringInnerGeo);

    const outerRing = new THREE.Mesh(ringOuterGeo, brushedTitaniumMat);
    outerRing.rotation.set(Math.PI * 0.28, Math.PI * 0.12, 0);
    outerRing.castShadow = !isSoftwareGl;

    const midRing = new THREE.Mesh(ringMidGeo, cobaltGlassMat);
    midRing.rotation.set(-Math.PI * 0.34, Math.PI * 0.25, 0);

    const innerRing = new THREE.Mesh(ringInnerGeo, amberAccentMat);
    innerRing.rotation.set(Math.PI * 0.45, -Math.PI * 0.2, 0);

    const ringsGroup = new THREE.Group();
    ringsGroup.add(outerRing, midRing, innerRing);
    rootGroup.add(ringsGroup);

    // 5. Four Floating Data Metric Pillars (Composite Satellite Modules)
    const pillarShape = new THREE.Shape();
    pillarShape.moveTo(-0.14, -0.14);
    pillarShape.lineTo(0.14, -0.14);
    pillarShape.lineTo(0.14, 0.14);
    pillarShape.lineTo(-0.14, 0.14);
    pillarShape.closePath();

    const pillarGeo = new THREE.ExtrudeGeometry(pillarShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    pillarGeo.center();
    geometries.push(pillarGeo);

    const satelliteBaseOffsets = [
      new THREE.Vector3(1.55, 0.72, 0.55),
      new THREE.Vector3(-1.55, -0.45, 0.72),
      new THREE.Vector3(1.25, -0.78, -0.85),
      new THREE.Vector3(-1.35, 0.88, -0.68),
    ];

    const satellites: THREE.Group[] = [];
    satelliteBaseOffsets.forEach((offset, idx) => {
      const sat = new THREE.Group();
      const body = new THREE.Mesh(pillarGeo, idx % 2 === 0 ? brushedTitaniumMat : anodizedSlateMat);
      body.castShadow = !isSoftwareGl;
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.06, 0.18),
        idx % 2 === 0 ? cobaltGlassMat : amberAccentMat
      );
      geometries.push(cap.geometry);
      cap.position.y = 0.27;
      sat.add(body, cap);
      sat.position.copy(offset);
      sat.userData.baseOffset = offset.clone();
      rootGroup.add(sat);
      satellites.push(sat);

      // Curved data conduit from core to satellite
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        offset.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, idx % 2 === 0 ? 0.35 : -0.35, 0)),
        offset.clone().multiplyScalar(0.88),
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.015, 8, false);
      geometries.push(tubeGeo);
      const conduit = new THREE.Mesh(tubeGeo, conduitMat);
      rootGroup.add(conduit);
    });

    // 6. Instanced Telemetry Lattice Nodes (48 nodes via InstancedMesh)
    const nodeCount = 48;
    const nodeGeo = new THREE.IcosahedronGeometry(0.055, 1);
    geometries.push(nodeGeo);
    const nodeMesh = new THREE.InstancedMesh(nodeGeo, nodeInstanceMat, nodeCount);
    nodeMesh.frustumCulled = false;

    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    const nodeBaseCoords: THREE.Vector3[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const t = i / nodeCount;
      const inclination = Math.acos(1 - 2 * t);
      const azimuth = (2 * Math.PI * i) / goldenRatio;
      const radius = 2.08;
      const x = radius * Math.sin(inclination) * Math.cos(azimuth);
      const y = radius * Math.cos(inclination);
      const z = radius * Math.sin(inclination) * Math.sin(azimuth);
      nodeBaseCoords.push(new THREE.Vector3(x, y, z));

      if (i % 7 === 0) _color.setHex(0xf59e0b);
      else if (i % 2 === 0) _color.setHex(0x3b82f6);
      else _color.setHex(0x94a3b8);
      nodeMesh.setColorAt(i, _color);
    }
    if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;
    nodeMesh.computeBoundingSphere();
    rootGroup.add(nodeMesh);

    // 7. Grounded Contact Shadow Plane
    const shadowPlaneGeo = new THREE.PlaneGeometry(5.2, 5.2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    geometries.push(shadowPlaneGeo);
    materials.push(shadowPlaneMat);
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.97, 0);
    rootGroup.add(shadowPlane);

    const applyTheme = (dark: boolean) => {
      const bgHex = dark ? 0x0b0f17 : 0xf1f5f9;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.FogExp2(bgHex, 0.032);
      hemiLight.color.setHex(dark ? 0x93c5fd : 0xe0f2fe);
      hemiLight.groundColor.setHex(dark ? 0x0f172a : 0xcbd5e1);
      hemiLight.intensity = dark ? 0.78 : 1.05;
      shadowPlaneMat.opacity = dark ? 0.65 : 0.35;
    };
    applyTheme(isDarkRef.current);
    applyThemeFnRef.current = applyTheme;

    // Smooth camera reset state
    let resettingCam = false;
    resetCameraFnRef.current = () => {
      resettingCam = true;
    };

    const onControlStart = () => {
      resettingCam = false;
    };
    controls.addEventListener('start', onControlStart);

    // Pointer parallax target
    let targetPointerX = 0;
    let targetPointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    domEl.addEventListener('pointermove', onPointerMove);

    // ResizeObserver for crisp responsive viewport
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation state (exponentially damped transitions)
    let explodeFactor = 0;
    let latticeSpread = 1;
    let elapsed = 0;
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (!pausedRef.current) {
        elapsed += dt;
      }

      const activeMode = modeRef.current;
      const targetExplode = activeMode === 'exploded' ? 1 : 0;
      const targetSpread = activeMode === 'lattice' ? 1.38 : activeMode === 'exploded' ? 1.24 : 1.0;

      explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 5.5, dt);
      latticeSpread = THREE.MathUtils.damp(latticeSpread, targetSpread, 5.5, dt);

      // Core & ring kinematics
      coreAssembly.rotation.y = elapsed * 0.35;
      coreAssembly.rotation.x = Math.sin(elapsed * 0.5) * 0.14;
      corePrism.position.z = THREE.MathUtils.damp(corePrism.position.z, explodeFactor * 0.42, 6, dt);
      crystalMesh.position.z = THREE.MathUtils.damp(crystalMesh.position.z, -explodeFactor * 0.45, 6, dt);

      outerRing.rotation.z = elapsed * 0.22;
      outerRing.position.y = explodeFactor * 0.48;
      midRing.rotation.z = -elapsed * 0.31;
      midRing.position.y = -explodeFactor * 0.32;
      innerRing.rotation.x = Math.PI * 0.45 + elapsed * 0.42;

      // Satellite modules float & respond to exploded factor
      for (let i = 0; i < satellites.length; i++) {
        const sat = satellites[i];
        const base = sat.userData.baseOffset as THREE.Vector3;
        const bob = Math.sin(elapsed * 1.4 + i * 1.5) * 0.08;
        sat.position.copy(base).multiplyScalar(1 + explodeFactor * 0.32);
        sat.position.y += bob;
        sat.rotation.y = elapsed * 0.5 + i;
      }

      // Instanced lattice nodes update (zero GC allocations)
      for (let i = 0; i < nodeCount; i++) {
        const baseCoord = nodeBaseCoords[i];
        _vec3.copy(baseCoord).multiplyScalar(latticeSpread);
        _vec3.applyAxisAngle(_axisY, elapsed * 0.12);
        const pulseScale = 0.85 + Math.sin(elapsed * 2.1 + i * 0.6) * 0.22;
        _scaleVec.setScalar(pulseScale);
        _quat.identity();
        _mat4.compose(_vec3, _quat, _scaleVec);
        nodeMesh.setMatrixAt(i, _mat4);
      }
      nodeMesh.instanceMatrix.needsUpdate = true;

      // Subtle pointer parallax on rootGroup
      rootGroup.rotation.y = THREE.MathUtils.damp(rootGroup.rotation.y, targetPointerX * 0.24, 4, dt);
      rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, targetPointerY * 0.14, 4, dt);

      if (resettingCam) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, defaultCamPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, defaultCamPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, defaultCamPos.z, 6, dt);
        if (camera.position.distanceTo(defaultCamPos) < 0.02) {
          camera.position.copy(defaultCamPos);
          resettingCam = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('webglcontextlost', handleContextLost);
      domEl.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] lg:h-full lg:min-h-[520px] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-slate-100 dark:bg-[#0B0F17]">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* WebGL Context Lost Graceful Fallback */}
      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-100 dark:bg-[#0B0F17]">
          <p className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Interactive 3D Lattice Viewport
          </p>
          <p className="mt-2 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
            Hardware WebGL context is currently unavailable on this browser session.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Scene Descriptor */}
      <div className="pointer-events-none absolute top-4 left-4">
        <div className="px-3 py-1.5 rounded-lg bg-white/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
          <span className="font-medium text-zinc-900 dark:text-zinc-100">System Core 3D</span>
          <span className="mx-1.5 text-zinc-400" aria-hidden="true">·</span>
          <span>Drag to orbit</span>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(460px,calc(100%-24px))] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-white/95 dark:bg-zinc-900/95 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800">
              {(['core', 'lattice', 'exploded'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                    mode === m
                      ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {m === 'exploded' ? 'Exploded' : m === 'lattice' ? 'Lattice' : 'Core'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Play 3D animation' : 'Pause 3D animation'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{paused ? 'Play' : 'Pause'}</span>
              </button>
              <button
                type="button"
                onClick={() => resetCameraFnRef.current?.()}
                aria-label="Reset 3D camera"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
