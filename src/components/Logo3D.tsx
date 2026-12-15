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
 * Computes an inward-offset polygon for recessed internal neon tubing,
 * automatically handling both CW and CCW contour winding.
 */
function insetPolygon(pts: Pt[], inset: number): Pt[] {
  if (pts.length < 3) return pts;
  let area2 = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    area2 += x1 * y2 - x2 * y1;
  }
  const sign = area2 >= 0 ? 1 : -1;

  return pts.map((p, i) => {
    const prev = pts[(i - 1 + pts.length) % pts.length];
    const next = pts[(i + 1) % pts.length];

    const dx1 = p[0] - prev[0];
    const dy1 = p[1] - prev[1];
    const len1 = Math.hypot(dx1, dy1) || 1;
    const n1x = (-dy1 / len1) * sign;
    const n1y = (dx1 / len1) * sign;

    const dx2 = next[0] - p[0];
    const dy2 = next[1] - p[1];
    const len2 = Math.hypot(dx2, dy2) || 1;
    const n2x = (-dy2 / len2) * sign;
    const n2y = (dx2 / len2) * sign;

    let nx = n1x + n2x;
    let ny = n1y + n2y;
    const nLen = Math.hypot(nx, ny) || 1;
    nx /= nLen;
    ny /= nLen;

    return [p[0] + nx * inset, p[1] + ny * inset];
  });
}

function createNeonTubeFromPolygon(
  pts: Pt[],
  zPos: number,
  tubeRadius: number,
  inset: number
): THREE.TubeGeometry | null {
  const insetPts = insetPolygon(pts, inset);
  if (insetPts.length < 3) return null;
  const path = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 0; i < insetPts.length; i++) {
    const a = insetPts[i];
    const b = insetPts[(i + 1) % insetPts.length];
    path.add(new THREE.LineCurve3(new THREE.Vector3(a[0], a[1], zPos), new THREE.Vector3(b[0], b[1], zPos)));
  }
  return new THREE.TubeGeometry(path, insetPts.length * 2, tubeRadius, 6, true);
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
    camera.position.set(0, 0.08, 4.9);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.6;
    container.appendChild(renderer.domElement);

    // Grazing black-and-gold+warm-white studio environment ("luce di taglio")
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x030304);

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

    // Steep side/grazing strips mixing warm yellow-gold with soft warm white
    addPanel(5.5, 2.2, 1.2, 2.5, 6, 0xffe58f, 3.0);
    addPanel(-5.5, 1.8, 1.0, 2.2, 6, 0xfff3c4, 2.6);
    addPanel(3.8, -4.2, 0.8, 5, 1.8, 0xf59e0b, 2.5);
    addPanel(-3.5, 4.5, 0.6, 5, 1.8, 0xfffbeb, 2.2);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(envScene, 0.04).texture;
    scene.environment = envTexture;

    envScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
        ((obj as THREE.Mesh).material as THREE.Material).dispose();
      }
    });

    // Grazing ("di taglio") directional & point lights mixing yellow-gold + warm white
    const ambient = new THREE.AmbientLight(0x261e0c, 1.15);
    scene.add(ambient);

    const grazingKeyLight = new THREE.DirectionalLight(0xffe89e, 7.2);
    grazingKeyLight.position.set(5.8, 3.0, 1.4);
    scene.add(grazingKeyLight);

    const grazingWhiteRim = new THREE.DirectionalLight(0xfff7dc, 4.8);
    grazingWhiteRim.position.set(-5.6, 2.6, 1.1);
    scene.add(grazingWhiteRim);

    const goldSweepLight = new THREE.PointLight(0xffd24d, 34, 18);
    goldSweepLight.position.set(-4.2, 1.8, 1.6);
    scene.add(goldSweepLight);

    const goldSideRimLight = new THREE.PointLight(0xfff0b3, 28, 16);
    goldSideRimLight.position.set(4.4, -1.8, 1.5);
    scene.add(goldSideRimLight);

    // Glossy reflective BLACK metal material catching rich yellow-gold reflections
    const reflectiveBlackMetal = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x0d0d11),
      metalness: 0.98,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 2.4,
      reflectivity: 1.0,
    });

    // Internal yellow neon material (recessed behind/inside the extrusion, never on the front face)
    const innerYellowNeon = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xffe066),
      emissive: new THREE.Color(0xffc400),
      emissiveIntensity: 3.4,
      roughness: 0.2,
      metalness: 0.05,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Natural warm yellow lights emanating from inside/behind the letters onto the metal bevels
    const innerGlowTop = new THREE.PointLight(0xffcf33, 18, 6, 2);
    innerGlowTop.position.set(0.0, 0.25, -0.18);
    rootGroup.add(innerGlowTop);

    const innerGlowBottom = new THREE.PointLight(0xffcf33, 14, 5, 2);
    innerGlowBottom.position.set(0.1, -0.82, -0.18);
    rootGroup.add(innerGlowBottom);

    const innerSpillFront = new THREE.PointLight(0xffe066, 8, 5, 2);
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

        // Recessed backlit yellow neon inside the back/inner cavity (never on front face)
        const neonGeo = createNeonTubeFromPolygon(pts, -emblemDepth / 2 - 0.006, 0.016, 0.022);
        if (neonGeo) {
          emblemGroup.add(new THREE.Mesh(neonGeo, innerYellowNeon));
        }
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

        // Recessed backlit yellow neon inside each STUDIO letter (behind front face)
        const pts2D = shape.getPoints().map((v) => [v.x + cursorX, v.y] as Pt);
        const neonGeo = createNeonTubeFromPolygon(
          pts2D,
          -studioDepth / 2 - 0.006 / studioScale,
          0.015 / studioScale,
          0.035
        );
        if (neonGeo) {
          studioGroup.add(new THREE.Mesh(neonGeo, innerYellowNeon));
        }

        cursorX += w + letterGap;
      });

      studioGroup.scale.setScalar(studioScale);
      studioGroup.position.set(studioOffsetX, studioOffsetY, 0);
      assembly.add(studioGroup);

      return assembly;
    };

    // Single clean 3D glossy black-metal assembly (always front-facing, interactive mouse parallax)
    const logoAssembly = buildLogoAssembly();
    rootGroup.add(logoAssembly);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Track mouse across the entire viewport so moving the pointer anywhere tilts the 3D logo
    const handleWindowPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerOffsetRef.current = { x: nx, y: ny };
    };
    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });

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
      goldSweepLight.position.x = -4.2 + Math.sin(t * 0.85) * 0.8 + pointerOffsetRef.current.x * 1.1;
      goldSweepLight.position.y = Math.cos(t * 0.7) * 2.2 - pointerOffsetRef.current.y * 1.0;
      goldSweepLight.position.z = 1.5;

      goldSideRimLight.position.x = 4.4 + Math.cos(t * 0.65) * 0.7 - pointerOffsetRef.current.x * 0.9;
      goldSideRimLight.position.y = -1.5 + Math.sin(t * 0.75) * 1.4;
      goldSideRimLight.position.z = 1.4;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleWindowPointerMove);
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
      ? 'w-72 h-72 sm:w-[400px] sm:h-[400px] md:w-[440px] md:h-[440px]'
      : 'w-36 h-36';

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
        className="absolute inset-4 rounded-full bg-radial from-amber-500/20 via-amber-600/5 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div ref={mountRef} className="w-full h-full relative z-10" />
    </div>
  );
};
