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
 * Generates high-resolution brushed-metal + circular vinyl micro-groove textures
 * so specular gold reflections catch realistic anisotropic streaks across the 3D surface.
 */
function createVinylMetalTextures() {
  const texSize = 1024;

  // 1. Bump / groove map (concentric vinyl grooves + fine brushed metal grain)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = texSize;
  bumpCanvas.height = texSize;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, texSize, texSize);

  const cx = texSize / 2;
  const cy = texSize / 2;

  // Concentric vinyl micro-grooves
  for (let r = 24; r < texSize * 0.72; r += 3.2) {
    const shade = 112 + Math.round(Math.sin(r * 0.45) * 28 + Math.cos(r * 0.13) * 12);
    bCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.lineWidth = 1.1;
    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.stroke();
  }

  // Fine brushed-metal horizontal micro-scratches
  for (let i = 0; i < 900; i++) {
    const y = (i * 1.137) % texSize;
    const alpha = 0.08 + (i % 5) * 0.03;
    bCtx.strokeStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    bCtx.lineWidth = 0.8;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(texSize, y + ((i % 3) - 1) * 1.5);
    bCtx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(0.45, 0.45);
  bumpMap.offset.set(0.5, 0.5);

  // 2. Roughness map (subtle brushed variation for realistic studio reflections)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#383838';
  rCtx.fillRect(0, 0, 512, 512);

  for (let r = 12; r < 360; r += 3) {
    const val = 36 + Math.round((Math.sin(r * 0.6) + 1) * 20);
    rCtx.strokeStyle = `rgb(${val},${val},${val})`;
    rCtx.lineWidth = 1.2;
    rCtx.beginPath();
    rCtx.arc(256, 256, r, 0, Math.PI * 2);
    rCtx.stroke();
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(0.45, 0.45);
  roughnessMap.offset.set(0.5, 0.5);

  return { bumpMap, roughnessMap };
}

/**
 * Sharp geometric 3D letter shapes for "STUDIO" matching the angular 171 emblem style.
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

    const width = container.clientWidth || (size === 'lg' ? 420 : 140);
    const height = container.clientHeight || (size === 'lg' ? 420 : 140);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, -0.02, 4.3);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.45;
    container.appendChild(renderer.domElement);

    // Studio HDR environment for realistic metallic reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    // Warm gold & studio rim lights
    const ambient = new THREE.AmbientLight(0x2a1e0a, 1.3);
    scene.add(ambient);

    const goldKeyLight = new THREE.DirectionalLight(0xffcf5c, 4.8);
    goldKeyLight.position.set(3.5, 4.2, 4.8);
    scene.add(goldKeyLight);

    const goldRimLight = new THREE.PointLight(0xf59e0b, 18, 15);
    goldRimLight.position.set(-3.2, 1.4, 2.8);
    scene.add(goldRimLight);

    const warmFillLight = new THREE.PointLight(0xfde68a, 11, 13);
    warmFillLight.position.set(2.8, -2.2, -2.5);
    scene.add(warmFillLight);

    // Brushed metal + vinyl groove textures
    const { bumpMap, roughnessMap } = createVinylMetalTextures();

    // Unified brushed dark-obsidian metallic PBR material for BOTH 171 and STUDIO
    const unifiedMetalMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x24201a),
      metalness: 0.97,
      roughness: 0.24,
      roughnessMap,
      bumpMap,
      bumpScale: 0.014,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.95,
      reflectivity: 1.0,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Extrude compact 171 emblem polygons
    const emblemGroup = new THREE.Group();
    const emblemExtrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.26,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.03,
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
      geo.translate(0, 0, -0.13);
      const mesh = new THREE.Mesh(geo, unifiedMetalMaterial);
      emblemGroup.add(mesh);
    });

    emblemGroup.position.set(0, 0.14, 0);
    emblemGroup.scale.setScalar(1.12);
    rootGroup.add(emblemGroup);

    // 2. Extrude "STUDIO" directly beneath 171 in the EXACT same metallic material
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
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.022,
    };

    letters.forEach(({ ch, w }) => {
      const shape = createLetterShape(ch);
      const geo = new THREE.ExtrudeGeometry(shape, textExtrudeSettings);
      geo.translate(cursorX, 0, -0.09);
      const mesh = new THREE.Mesh(geo, unifiedMetalMaterial);
      studioGroup.add(mesh);
      cursorX += w + letterGap;
    });

    studioGroup.scale.setScalar(0.35);
    studioGroup.position.set(0.06, -0.86, 0.02);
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

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      rootGroup.rotation.y = t * spinSpeed + pointerOffsetRef.current.x * 0.45;
      rootGroup.position.y = Math.sin(t * 1.4) * 0.035;
      rootGroup.rotation.x = THREE.MathUtils.lerp(
        rootGroup.rotation.x,
        pointerOffsetRef.current.y * 0.18,
        0.08
      );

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
      bumpMap.dispose();
      roughnessMap.dispose();
      unifiedMetalMaterial.dispose();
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
      ? 'w-72 h-72 sm:w-[390px] sm:h-[390px] md:w-[430px] md:h-[430px]'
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
