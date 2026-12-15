import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import logo171Paths from '../data/logo171Paths.json';

interface Logo3DProps {
  onClick?: () => void;
  size?: 'sm' | 'lg';
  spinSpeed?: number;
  className?: string;
}

type Pt = [number, number];

/**
 * Sharp geometric 3D letter shapes for "STUDIO" matching the angular 171 emblem style.
 * Each letter is defined in a normalized 1.0 x 1.0 local box.
 */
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

    const width = container.clientWidth || (size === 'lg' ? 340 : 140);
    const height = container.clientHeight || (size === 'lg' ? 340 : 140);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.05, 5.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    // Studio HDR environment for realistic metallic reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    // Warm gold & studio rim lights
    const ambient = new THREE.AmbientLight(0x2a1f0d, 1.2);
    scene.add(ambient);

    const goldKeyLight = new THREE.DirectionalLight(0xffcf5c, 4.2);
    goldKeyLight.position.set(3.5, 4.0, 4.5);
    scene.add(goldKeyLight);

    const goldRimLight = new THREE.PointLight(0xf59e0b, 14, 14);
    goldRimLight.position.set(-3.2, 1.2, 2.5);
    scene.add(goldRimLight);

    const warmFillLight = new THREE.PointLight(0xfde68a, 9, 12);
    warmFillLight.position.set(2.5, -2.5, -2.5);
    scene.add(warmFillLight);

    // Dark obsidian chrome + warm gold reflective PBR material
    const metalMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x2b2418),
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.75,
      reflectivity: 1.0,
    });

    // Gold-accented bevel material for "STUDIO"
    const studioMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xc9963b),
      metalness: 0.94,
      roughness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.65,
      reflectivity: 1.0,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Extrude exact 171 emblem polygons
    const emblemGroup = new THREE.Group();
    const emblemExtrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.028,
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
      geo.translate(0, 0, -0.12);
      const mesh = new THREE.Mesh(geo, metalMaterial);
      emblemGroup.add(mesh);
    });

    emblemGroup.position.set(0, 0.24, 0);
    emblemGroup.scale.setScalar(0.95);
    rootGroup.add(emblemGroup);

    // 2. Extrude "STUDIO" directly beneath 171 in matching sharp angular geometry
    const studioGroup = new THREE.Group();
    const letters = [
      { ch: 'S', w: 0.95 },
      { ch: 'T', w: 0.96 },
      { ch: 'U', w: 0.94 },
      { ch: 'D', w: 0.94 },
      { ch: 'I', w: 0.40 },
      { ch: 'O', w: 0.96 },
    ];
    const letterGap = 0.20;
    const totalW = letters.reduce((acc, l) => acc + l.w, 0) + letterGap * (letters.length - 1);
    let cursorX = -totalW / 2;

    const textExtrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.02,
    };

    letters.forEach(({ ch, w }) => {
      const shape = createLetterShape(ch);
      const geo = new THREE.ExtrudeGeometry(shape, textExtrudeSettings);
      geo.translate(cursorX, 0, -0.08);
      const mesh = new THREE.Mesh(geo, studioMaterial);
      studioGroup.add(mesh);
      cursorX += w + letterGap;
    });

    studioGroup.scale.setScalar(0.32);
    studioGroup.position.set(0, -1.08, 0.02);
    rootGroup.add(studioGroup);

    // Responsive resize observer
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

    // Animation loop: smooth vertical Y-axis rotation + sweeping gold reflection
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Continuous vertical Y-axis rotation
      rootGroup.rotation.y = t * spinSpeed + pointerOffsetRef.current.x * 0.45;
      // Subtle vertical float & gentle mouse tilt
      rootGroup.position.y = Math.sin(t * 1.4) * 0.04;
      rootGroup.rotation.x = THREE.MathUtils.lerp(
        rootGroup.rotation.x,
        pointerOffsetRef.current.y * 0.18,
        0.08
      );

      // Orbit gold rim light slightly for living metallic sheen
      goldRimLight.position.x = Math.sin(t * 0.9) * 3.4;
      goldRimLight.position.z = Math.cos(t * 0.9) * 2.8;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      rootGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
      metalMaterial.dispose();
      studioMaterial.dispose();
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
      ? 'w-64 h-64 sm:w-80 sm:h-80 md:w-[340px] md:h-[340px]'
      : 'w-32 h-32';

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
      {/* Subtle warm gold ambient glow behind the 3D metal */}
      <div
        className="absolute inset-4 rounded-full bg-radial from-amber-500/20 via-amber-600/5 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div ref={mountRef} className="w-full h-full relative z-10" />
    </div>
  );
};
