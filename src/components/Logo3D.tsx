import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import logo171Paths from '../data/logo171Paths.json';

interface Logo3DProps {
  onClick?: () => void;
  size?: 'sm' | 'lg';
  spinSpeed?: number;
  className?: string;
}

type Pt = [number, number];

/**
 * Creates glowing neon bars along the straight side walls (at z = 0, mid-extrusion)
 * so the neon is never on the front face and never behind—only along straight sides.
 */
function addStraightSideNeonBars(
  parent: THREE.Group,
  pts: Pt[],
  material: THREE.Material,
  tubeRadius: number,
  minLength: number
) {
  if (pts.length < 3) return;
  let area2 = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    area2 += x1 * y2 - x2 * y1;
  }
  const sign = area2 >= 0 ? 1 : -1;

  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len < minLength) continue;

    // Outward normal for this straight side wall
    const outX = (dy / len) * sign;
    const outY = (-dx / len) * sign;
    const pad = Math.min(len * 0.1, 0.04);
    const ux = dx / len;
    const uy = dy / len;

    const p1 = new THREE.Vector3(
      a[0] + ux * pad + outX * 0.002,
      a[1] + uy * pad + outY * 0.002,
      0
    );
    const p2 = new THREE.Vector3(
      b[0] - ux * pad + outX * 0.002,
      b[1] - uy * pad + outY * 0.002,
      0
    );

    const curve = new THREE.LineCurve3(p1, p2);
    const geo = new THREE.TubeGeometry(curve, 1, tubeRadius, 6, false);
    parent.add(new THREE.Mesh(geo, material));
  }
}

function createLetterShape(letter: string): THREE.Shape {
  const s = new THREE.Shape();
  const poly = (pts: Pt[]) => {
    s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
  };
  const hole = (pts: Pt[]) => {
    const h = new THREE.Path();
    h.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) h.lineTo(pts[i][0], pts[i][1]);
    h.closePath();
    s.holes.push(h);
  };

  switch (letter) {
    case 'S':
      poly([
        [0.12, 1.0], [0.95, 1.0], [0.88, 0.78], [0.28, 0.78],
        [0.24, 0.60], [0.85, 0.60], [0.95, 0.48], [0.85, 0.0],
        [0.0, 0.0], [0.08, 0.22], [0.68, 0.22], [0.72, 0.40],
        [0.12, 0.40], [0.02, 0.52],
      ]);
      break;
    case 'T':
      poly([
        [0.0, 1.0], [0.96, 1.0], [0.90, 0.78], [0.58, 0.78],
        [0.58, 0.0], [0.34, 0.0], [0.34, 0.78], [0.04, 0.78],
      ]);
      break;
    case 'U':
      poly([
        [0.04, 1.0], [0.28, 1.0], [0.28, 0.22], [0.66, 0.22],
        [0.66, 1.0], [0.90, 1.0], [0.90, 0.10], [0.78, 0.0],
        [0.14, 0.0], [0.04, 0.10],
      ]);
      break;
    case 'D':
      poly([
        [0.04, 1.0], [0.74, 1.0], [0.92, 0.80], [0.92, 0.18],
        [0.74, 0.0], [0.04, 0.0],
      ]);
      hole([
        [0.28, 0.78], [0.64, 0.78], [0.68, 0.70], [0.68, 0.28],
        [0.64, 0.22], [0.28, 0.22],
      ]);
      break;
    case 'I':
      poly([
        [0.06, 1.0], [0.34, 1.0], [0.34, 0.0], [0.06, 0.0],
      ]);
      break;
    case 'O':
      poly([
        [0.16, 1.0], [0.80, 1.0], [0.94, 0.84], [0.94, 0.14],
        [0.80, 0.0], [0.16, 0.0], [0.02, 0.14], [0.02, 0.84],
      ]);
      hole([
        [0.26, 0.78], [0.70, 0.78], [0.70, 0.22], [0.26, 0.22],
      ]);
      break;
  }
  return s;
}

export const Logo3D: React.FC<Logo3DProps> = ({
  onClick,
  size = 'lg',
  spinSpeed = 0.55,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || (size === 'lg' ? 440 : 144);
    const height = container.clientHeight || (size === 'lg' ? 440 : 144);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.9);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.75;
    container.appendChild(renderer.domElement);

    // Studio environment: cool neutral graphite fill on front so black metal stays BLACK (not gold),
    // with grazing warm-yellow + white rim strips along the sides.
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x16181d);

    const addPanel = (x: number, y: number, z: number, w: number, h: number, colorHex: number, intensity: number) => {
      const panelGeo = new THREE.PlaneGeometry(w, h);
      const panelMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      });
      const panel = new THREE.Mesh(panelGeo, panelMat);
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      envScene.add(panel);
    };

    // Grazing side strips (Control Room VU orange #FF4D00 + REC red #E52521 + crisp silver-white #EDEDEB)
    addPanel(5.5, 2.2, 1.3, 2.5, 6, 0xff5a1a, 3.1);
    addPanel(-5.5, 1.8, 1.1, 2.4, 6, 0xededeb, 2.8);
    addPanel(3.8, -4.2, 0.9, 5, 1.8, 0xe52521, 2.4);
    addPanel(-3.5, 4.5, 0.8, 5, 1.8, 0xffffff, 2.2);
    addPanel(0.6, 3.4, 5.4, 5.0, 2.0, 0xdbe2ec, 1.4);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(envScene, 0.04).texture;
    scene.environment = envTexture;

    envScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
        ((obj as THREE.Mesh).material as THREE.Material).dispose();
      }
    });

    // Cool neutral ambient + grazing ("di taglio") Control Room VU orange & silver-white rim lights
    const ambient = new THREE.AmbientLight(0x2d3139, 1.9);
    scene.add(ambient);

    const grazingKeyLight = new THREE.DirectionalLight(0xff7733, 6.8);
    grazingKeyLight.position.set(5.4, 3.2, 1.8);
    scene.add(grazingKeyLight);

    const grazingWhiteRim = new THREE.DirectionalLight(0xededeb, 5.6);
    grazingWhiteRim.position.set(-5.4, 2.6, 1.5);
    scene.add(grazingWhiteRim);

    const vuSweepLight = new THREE.PointLight(0xff4d00, 34, 18);
    vuSweepLight.position.set(-4.2, 1.8, 1.6);
    scene.add(vuSweepLight);

    const recSideRimLight = new THREE.PointLight(0xe52521, 26, 16);
    recSideRimLight.position.set(4.4, -1.8, 1.5);
    scene.add(recSideRimLight);

    // True glossy BLACK metal (cool obsidian-black body, high-contrast silver/orange edge sheen)
    const reflectiveBlackMetal = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x111216),
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.5,
      reflectivity: 1.0,
    });

    // Internal Control Room VU-orange neon material (recessed along straight side walls only)
    const innerYellowNeon = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xff6a26),
      emissive: new THREE.Color(0xff4d00),
      emissiveIntensity: 3.6,
      roughness: 0.2,
      metalness: 0.05,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Natural Control Room VU-orange lights emanating from inside/behind the letters onto the metal bevels
    const innerGlowTop = new THREE.PointLight(0xff4d00, 18, 6, 2);
    innerGlowTop.position.set(0.0, 0.25, -0.18);
    rootGroup.add(innerGlowTop);

    const innerGlowBottom = new THREE.PointLight(0xe52521, 14, 5, 2);
    innerGlowBottom.position.set(0.1, -0.82, -0.18);
    rootGroup.add(innerGlowBottom);

    const innerSpillFront = new THREE.PointLight(0xededeb, 7, 5, 2);
    innerSpillFront.position.set(0, -0.1, 0.45);
    rootGroup.add(innerSpillFront);

    const buildLogoAssembly = () => {
      const assembly = new THREE.Group();

      // 1. Extruded 171 emblem in glossy reflective black metal + internal yellow neon
      const emblemScale = 1.02;
      const emblemOffsetY = 0.22;
      const targetWorldDepth = 0.21;

      const emblemGroup = new THREE.Group();
      const emblemDepth = targetWorldDepth / emblemScale;
      const emblemExtrudeSettings: THREE.ExtrudeGeometryOptions = {
        depth: emblemDepth,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.018,
        bevelThickness: 0.022,
      };

      (logo171Paths as Pt[][]).forEach((pts) => {
        if (pts.length < 3) return;
        const shape = new THREE.Shape();
        shape.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          shape.lineTo(pts[i][0], pts[i][1]);
        }
        shape.closePath();

        const geo = new THREE.ExtrudeGeometry(shape, emblemExtrudeSettings);
        geo.translate(0, 0, -emblemDepth / 2);
        const mesh = new THREE.Mesh(geo, reflectiveBlackMetal);
        emblemGroup.add(mesh);

        // Yellow neon bars strictly along the straight side walls (mid-extrusion z = 0)
        addStraightSideNeonBars(emblemGroup, pts, innerYellowNeon, 0.012, 0.14);
      });

      emblemGroup.position.set(0, emblemOffsetY, 0);
      emblemGroup.scale.setScalar(emblemScale);
      assembly.add(emblemGroup);

      // 2. "STUDIO" in matching reflective black metal + internal yellow neon
      const studioScale = 0.27;
      const studioOffsetX = 0.13;
      const studioOffsetY = -0.82;
      const studioDepth = targetWorldDepth / studioScale;

      const studioGroup = new THREE.Group();
      const letters = [
        { ch: 'S', w: 0.95 },
        { ch: 'T', w: 0.96 },
        { ch: 'U', w: 0.94 },
        { ch: 'D', w: 0.94 },
        { ch: 'I', w: 0.40 },
        { ch: 'O', w: 0.96 },
      ];
      const letterGap = 0.22;
      const totalW = letters.reduce((acc, l) => acc + l.w, 0) + letterGap * (letters.length - 1);
      let cursorX = -totalW / 2;

      const textExtrudeSettings: THREE.ExtrudeGeometryOptions = {
        depth: studioDepth,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.018 / studioScale,
        bevelThickness: 0.022 / studioScale,
      };

      letters.forEach(({ ch, w }) => {
        const shape = createLetterShape(ch);
        const geo = new THREE.ExtrudeGeometry(shape, textExtrudeSettings);
        geo.translate(cursorX, 0, -studioDepth / 2);
        const mesh = new THREE.Mesh(geo, reflectiveBlackMetal);
        studioGroup.add(mesh);

        // Yellow neon bars strictly along straight side walls of each STUDIO letter
        const pts2D = shape.getPoints().map((v) => [v.x + cursorX, v.y] as Pt);
        addStraightSideNeonBars(studioGroup, pts2D, innerYellowNeon, 0.011 / studioScale, 0.18);

        cursorX += w + letterGap;
      });

      studioGroup.scale.setScalar(studioScale);
      studioGroup.position.set(studioOffsetX, studioOffsetY, 0);
      assembly.add(studioGroup);

      return assembly;
    };

    // Single clean 3D glossy black-metal assembly, mathematically centered via Box3
    const logoAssembly = buildLogoAssembly();
    const bounds = new THREE.Box3().setFromObject(logoAssembly);
    const center = bounds.getCenter(new THREE.Vector3());
    logoAssembly.position.sub(center);
    rootGroup.add(logoAssembly);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Track mouse & touch across the entire viewport so moving pointer or dragging tilts the 3D logo
    const handleWindowPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerOffsetRef.current = { x: nx, y: ny };
    };
    const handleWindowTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const nx = (touch.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (touch.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerOffsetRef.current = { x: nx, y: ny };
    };

    // Track phone gyroscope / accelerometer (DeviceOrientation) so tilting the phone moves the 3D logo
    let baseBeta: number | null = null;
    let baseGamma: number | null = null;
    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      if (baseBeta === null) baseBeta = e.beta;
      if (baseGamma === null) baseGamma = e.gamma;
      const relX = (e.gamma - baseGamma) / 28;
      const relY = (e.beta - baseBeta) / 28;
      const nx = Math.max(-1, Math.min(1, relX));
      const ny = Math.max(-1, Math.min(1, relY));
      pointerOffsetRef.current = { x: nx, y: ny };
    };

    let gyroAttached = false;
    const attachGyro = () => {
      if (gyroAttached) return;
      gyroAttached = true;
      window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });
    };

    let permissionRequested = false;
    const requestGyroOnGesture = async () => {
      if (permissionRequested) return;
      permissionRequested = true;
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      } | undefined;
      if (DOE && typeof DOE.requestPermission === 'function') {
        try {
          const res = await DOE.requestPermission();
          if (res === 'granted') attachGyro();
        } catch {}
      } else {
        attachGyro();
      }
    };

    // Android & desktop attach immediately; iOS 13+ requests permission on first touch/tap
    const DOE = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    } | undefined;
    if (!DOE || typeof DOE.requestPermission !== 'function') {
      attachGyro();
    } else {
      window.addEventListener('touchstart', requestGyroOnGesture, { once: true, passive: true });
      window.addEventListener('pointerdown', requestGyroOnGesture, { once: true, passive: true });
    }

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    window.addEventListener('touchmove', handleWindowTouchMove, { passive: true });

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (size === 'lg') {
        // Front-facing interactive 3D parallax (smoothly tilts & shifts with mouse, never flips)
        const targetRotY = pointerOffsetRef.current.x * 0.42 + Math.sin(t * 0.8) * 0.04;
        const targetRotX = pointerOffsetRef.current.y * 0.22 + Math.cos(t * 0.7) * 0.025;
        const targetPosX = pointerOffsetRef.current.x * 0.08;
        const targetPosY = -pointerOffsetRef.current.y * 0.05 + Math.sin(t * 1.2) * 0.025;

        rootGroup.rotation.y = THREE.MathUtils.lerp(rootGroup.rotation.y, targetRotY, 0.07);
        rootGroup.rotation.x = THREE.MathUtils.lerp(rootGroup.rotation.x, targetRotX, 0.07);
        rootGroup.position.x = THREE.MathUtils.lerp(rootGroup.position.x, targetPosX, 0.07);
        rootGroup.position.y = THREE.MathUtils.lerp(rootGroup.position.y, targetPosY, 0.07);
      } else {
        rootGroup.rotation.y = t * spinSpeed;
      }

      // Keep lights at steep grazing angles ("di taglio") across bevels and edges
      vuSweepLight.position.x = -4.2 + Math.sin(t * 0.85) * 0.8 + pointerOffsetRef.current.x * 1.1;
      vuSweepLight.position.y = Math.cos(t * 0.7) * 2.2 - pointerOffsetRef.current.y * 1.0;
      vuSweepLight.position.z = 1.5;

      recSideRimLight.position.x = 4.4 + Math.cos(t * 0.65) * 0.7 - pointerOffsetRef.current.x * 0.9;
      recSideRimLight.position.y = -1.5 + Math.sin(t * 0.75) * 1.4;
      recSideRimLight.position.z = 1.4;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('touchmove', handleWindowTouchMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      window.removeEventListener('touchstart', requestGyroOnGesture);
      window.removeEventListener('pointerdown', requestGyroOnGesture);
      resizeObserver.disconnect();
      rootGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
      reflectiveBlackMetal.dispose();
      innerYellowNeon.dispose();
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [size, spinSpeed]);

  const sizeClass =
    size === 'lg'
      ? 'w-60 h-60 sm:w-[360px] sm:h-[360px] md:w-[420px] md:h-[420px] lg:w-[460px] lg:h-[460px]'
      : 'w-28 h-28 sm:w-36 sm:h-36';

  return (
    <div
      className={`relative flex items-center justify-center cursor-pointer select-none ${sizeClass} ${className}`}
      onClick={onClick}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerOffsetRef.current = { x: nx, y: ny };
      }}
      onMouseLeave={() => {
        pointerOffsetRef.current = { x: 0, y: 0 };
      }}
      title="171 Studio — Entra nel Sito"
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div
        className="absolute inset-2 rounded-full bg-radial from-amber-400/28 via-amber-500/10 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div ref={mountRef} className="w-full h-full relative z-10" />
    </div>
  );
};
