import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import logo171Paths from '../data/logo171Paths.json';
import { getAssetUrl } from '../utils/assetPath';

interface Logo3DProps {
  onClick?: () => void;
  size?: 'sm' | 'lg';
  spinSpeed?: number;
  className?: string;
}

type Pt = [number, number];

/**
 * Maps planar UVs onto geometry so concentric 33 RPM vinyl grooves
 * align cleanly with the center of the disc and emblem.
 */
function applyPlanarUVs(
  geometry: THREE.BufferGeometry,
  offsetX: number,
  offsetY: number,
  scale: number,
  worldSpan = 2.9
) {
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  if (!pos || !uv) return;

  for (let i = 0; i < pos.count; i++) {
    const wx = pos.getX(i) * scale + offsetX;
    const wy = pos.getY(i) * scale + offsetY;
    uv.setXY(i, wx / worldSpan + 0.5, wy / worldSpan + 0.5);
  }
  uv.needsUpdate = true;
}

/**
 * Builds a curved 33 RPM vinyl front-plate geometry using LatheGeometry:
 * subtle convex dome across the front face, beveled rim, and flat/recessed back.
 */
function createCurvedVinylPlateGeometry(radius = 1.46, curveDepth = 0.14, thickness = 0.08): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [];
  const radialSteps = 28;
  const innerR = 0.05; // 33 RPM center spindle hole

  // Back face (from inner hole to outer rim)
  profile.push(new THREE.Vector2(innerR, -thickness * 0.5));
  profile.push(new THREE.Vector2(radius - 0.02, -thickness * 0.5));
  // Outer beveled edge
  profile.push(new THREE.Vector2(radius, -thickness * 0.2));
  profile.push(new THREE.Vector2(radius, thickness * 0.25));

  // Curved convex front plate (smooth cosine/parabolic dome from outer rim to center)
  for (let i = 0; i <= radialSteps; i++) {
    const t = i / radialSteps; // 0 = outer rim, 1 = inner hole
    const r = THREE.MathUtils.lerp(radius - 0.015, innerR, t);
    const dome = Math.sin(t * Math.PI * 0.5) * curveDepth;
    profile.push(new THREE.Vector2(r, thickness * 0.35 + dome));
  }

  // Close inner spindle rim
  profile.push(new THREE.Vector2(innerR, -thickness * 0.5));

  const geo = new THREE.LatheGeometry(profile, 96);
  // Rotate so Lathe Y-axis becomes Z-axis (facing the camera)
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  applyPlanarUVs(geo, 0, 0, 1, radius * 2.02);
  return geo;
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

    const width = container.clientWidth || (size === 'lg' ? 430 : 144);
    const height = container.clientHeight || (size === 'lg' ? 430 : 144);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.04, 5.4);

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

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    // Warm gold & studio rim lights
    const ambient = new THREE.AmbientLight(0x2a241c, 1.35);
    scene.add(ambient);

    const goldKeyLight = new THREE.DirectionalLight(0xffd269, 4.6);
    goldKeyLight.position.set(3.5, 4.2, 5.0);
    scene.add(goldKeyLight);

    const goldRimLight = new THREE.PointLight(0xf59e0b, 20, 16);
    goldRimLight.position.set(-3.4, 1.5, 3.0);
    scene.add(goldRimLight);

    const steelFillLight = new THREE.PointLight(0xdbeafe, 8, 14);
    steelFillLight.position.set(3.0, -2.0, 2.5);
    scene.add(steelFillLight);

    // Load brushed-metal + 33 RPM vinyl micro-groove PBR textures
    const loader = new THREE.TextureLoader();
    const albedoMap = loader.load(getAssetUrl('/assets/aistudio/vinyl_metal_albedo.png'));
    albedoMap.colorSpace = THREE.SRGBColorSpace;
    albedoMap.wrapS = THREE.RepeatWrapping;
    albedoMap.wrapT = THREE.RepeatWrapping;

    const bumpMap = loader.load(getAssetUrl('/assets/aistudio/vinyl_metal_bump.png'));
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;

    const roughnessMap = loader.load(getAssetUrl('/assets/aistudio/vinyl_metal_rough.png'));
    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.RepeatWrapping;

    // Curved 33 RPM Anodized Steel Front Plate material
    const anodizedPlateMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xc8cfd8),
      map: albedoMap,
      metalness: 0.94,
      roughness: 0.32,
      roughnessMap,
      bumpMap,
      bumpScale: 0.045,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
      envMapIntensity: 2.0,
      reflectivity: 1.0,
    });

    // Raised 171 STUDIO anodized steel + gold-lit emblem material
    const emblemMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xb8bec8),
      map: albedoMap,
      metalness: 0.96,
      roughness: 0.24,
      roughnessMap,
      bumpMap,
      bumpScale: 0.028,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      envMapIntensity: 2.1,
      reflectivity: 1.0,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Curved 33 RPM Anodized Steel Vinyl Front Plate
    const plateGeo = createCurvedVinylPlateGeometry(1.46, 0.14, 0.08);
    const plateMesh = new THREE.Mesh(plateGeo, anodizedPlateMaterial);
    plateMesh.position.set(0, 0, -0.06);
    rootGroup.add(plateMesh);

    // Subtle anodized gold/steel outer ring accent on the 33 RPM rim
    const rimGeo = new THREE.TorusGeometry(1.45, 0.014, 16, 96);
    const rimMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xd4a24c),
      metalness: 0.95,
      roughness: 0.2,
      envMapIntensity: 1.8,
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.position.set(0, 0, -0.03);
    rootGroup.add(rimMesh);

    // 2. Extruded 171 emblem mounted proud on the curved 33 RPM front plate
    const emblemScale = 0.88;
    const emblemOffsetY = 0.20;
    const targetWorldDepth = 0.19;

    const emblemGroup = new THREE.Group();
    const emblemDepth = targetWorldDepth / emblemScale;
    const emblemExtrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: emblemDepth,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.016,
      bevelThickness: 0.02,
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
      applyPlanarUVs(geo, 0, emblemOffsetY, emblemScale);
      const mesh = new THREE.Mesh(geo, emblemMaterial);
      emblemGroup.add(mesh);
    });

    emblemGroup.position.set(0, emblemOffsetY, 0.14);
    emblemGroup.scale.setScalar(emblemScale);
    rootGroup.add(emblemGroup);

    // 3. Extruded "STUDIO" with the EXACT SAME world depth as 171, separated below the 1 leg
    const studioScale = 0.235;
    const studioOffsetX = 0.11;
    const studioOffsetY = -0.68;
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
      bevelSize: 0.016 / studioScale,
      bevelThickness: 0.02 / studioScale,
    };

    letters.forEach(({ ch, w }) => {
      const shape = createLetterShape(ch);
      const geo = new THREE.ExtrudeGeometry(shape, textExtrudeSettings);
      geo.translate(cursorX, 0, -studioDepth / 2);
      applyPlanarUVs(geo, studioOffsetX, studioOffsetY, studioScale);
      const mesh = new THREE.Mesh(geo, emblemMaterial);
      studioGroup.add(mesh);
      cursorX += w + letterGap;
    });

    studioGroup.scale.setScalar(studioScale);
    studioGroup.position.set(studioOffsetX, studioOffsetY, 0.14);
    rootGroup.add(studioGroup);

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
      rootGroup.position.y = Math.sin(t * 1.4) * 0.03;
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
      albedoMap.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      anodizedPlateMaterial.dispose();
      emblemMaterial.dispose();
      rimMat.dispose();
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
