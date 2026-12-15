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
  const isPlayingRef = useRef<boolean>(
    Boolean((window as unknown as { __spotifyIsPlaying?: boolean }).__spotifyIsPlaying)
  );

  useEffect(() => {
    const onSpotifyState = (e: Event) => {
      const custom = e as CustomEvent<{ isPlaying?: boolean }>;
      isPlayingRef.current = Boolean(custom.detail?.isPlaying);
    };
    window.addEventListener('171-spotify-state', onSpotifyState);
    return () => window.removeEventListener('171-spotify-state', onSpotifyState);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || (size === 'lg' ? 440 : 144);
    const height = container.clientHeight || (size === 'lg' ? 440 : 144);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.0, size === 'lg' ? 5.75 : 4.9);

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

    // Warm gold key & rim lights + cool specular highlight for reflective black metal
    const ambient = new THREE.AmbientLight(0x1f1a12, 1.1);
    scene.add(ambient);

    const goldKeyLight = new THREE.DirectionalLight(0xffd269, 4.8);
    goldKeyLight.position.set(3.5, 4.2, 5.2);
    scene.add(goldKeyLight);

    const goldRimLight = new THREE.PointLight(0xf59e0b, 22, 16);
    goldRimLight.position.set(-3.4, 1.5, 3.2);
    scene.add(goldRimLight);

    const rimSpecularLight = new THREE.PointLight(0xffffff, 10, 14);
    rimSpecularLight.position.set(2.8, -2.2, 3.5);
    scene.add(rimSpecularLight);

    // Load 33 RPM vinyl groove maps
    const loader = new THREE.TextureLoader();
    const bumpMap = loader.load(getAssetUrl('/assets/aistudio/vinyl_metal_bump.png'));
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;

    const roughnessMap = loader.load(getAssetUrl('/assets/aistudio/vinyl_metal_rough.png'));
    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.RepeatWrapping;

    // Glossy reflective BLACK metal material for 171 + STUDIO in front
    const reflectiveBlackMetal = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x0b0b0e),
      metalness: 0.98,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 2.3,
      reflectivity: 1.0,
    });

    // Flat 33 RPM black vinyl record material
    const blackVinylMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x08080a),
      metalness: 0.35,
      roughness: 0.36,
      roughnessMap,
      bumpMap,
      bumpScale: 0.045,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.5,
    });

    // Gold neon rim material around the 33 RPM disc
    const neonRimMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xfbbf24),
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 1.7,
      metalness: 0.85,
      roughness: 0.18,
    });

    const steelArmMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x9ca3af),
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.8,
      envMapIntensity: 1.9,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // =========================================================================
    // 1. FLAT 33 RPM VINYL RECORD BEHIND THE LOGO (spins like a record!)
    // =========================================================================
    const vinylGroup = new THREE.Group();
    vinylGroup.position.set(0, 0, -0.26);

    if (size === 'lg') {
      const discGeo = new THREE.CylinderGeometry(1.48, 1.48, 0.045, 96);
      discGeo.rotateX(Math.PI / 2);
      applyPlanarUVs(discGeo, 0, 0, 1, 2.98);
      const discMesh = new THREE.Mesh(discGeo, blackVinylMaterial);
      vinylGroup.add(discMesh);

      // Subtle inner label ring on the vinyl (visual cue for 33 RPM spin)
      const labelGeo = new THREE.RingGeometry(0.10, 0.42, 64);
      const labelMat = new THREE.MeshStandardMaterial({
        color: 0x16161a,
        metalness: 0.6,
        roughness: 0.35,
      });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.z = 0.025;
      vinylGroup.add(labelMesh);

      // Small gold strobe notch on label so 33 RPM rotation is clearly visible
      const notchGeo = new THREE.BoxGeometry(0.10, 0.025, 0.015);
      const notchMesh = new THREE.Mesh(notchGeo, neonRimMaterial);
      notchMesh.position.set(0.28, 0, 0.028);
      vinylGroup.add(notchMesh);

      // Neon gold outer contour ring
      const neonRingGeo = new THREE.TorusGeometry(1.49, 0.018, 16, 96);
      const neonRingMesh = new THREE.Mesh(neonRingGeo, neonRimMaterial);
      vinylGroup.add(neonRingMesh);

      rootGroup.add(vinylGroup);

      // =======================================================================
      // 2. 33 RPM TURNTABLE TONEARM ("braccio da 33 giri")
      // =======================================================================
      const tonearmPivot = new THREE.Group();
      tonearmPivot.position.set(1.52, 1.18, -0.14);

      // Gimbal base & counterweight
      const baseMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 0.12, 32).rotateX(Math.PI / 2),
        reflectiveBlackMetal
      );
      tonearmPivot.add(baseMesh);

      const armGroup = new THREE.Group();
      // Counterweight behind pivot
      const weightMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.14, 24),
        neonRimMaterial
      );
      weightMesh.position.set(0, 0.18, 0.06);
      armGroup.add(weightMesh);

      // Main straight arm shaft reaching down toward vinyl grooves
      const shaftGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.38, 16);
      const shaftMesh = new THREE.Mesh(shaftGeo, steelArmMaterial);
      shaftMesh.position.set(0, -0.58, 0.06);
      armGroup.add(shaftMesh);

      // Angled headshell + stylus cartridge
      const headshellMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.22, 0.055),
        reflectiveBlackMetal
      );
      headshellMesh.position.set(-0.04, -1.32, 0.045);
      headshellMesh.rotation.z = -0.35;
      armGroup.add(headshellMesh);

      const stylusMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.02, 0.06, 12).rotateX(-Math.PI / 2),
        neonRimMaterial
      );
      stylusMesh.position.set(-0.06, -1.38, 0.0);
      armGroup.add(stylusMesh);

      // Initial parked pose (lifted, resting cleanly beside the disc)
      armGroup.rotation.z = 0.08;
      armGroup.rotation.x = 0.18;
      tonearmPivot.add(armGroup);
      rootGroup.add(tonearmPivot);

      // Store armGroup on userData for animation loop
      rootGroup.userData.armGroup = armGroup;
    }

    // =========================================================================
    // 3. REFLECTIVE BLACK-METAL "171 STUDIO" 3D LOGO IN FRONT
    // =========================================================================
    const logoFrontGroup = new THREE.Group();
    logoFrontGroup.position.set(0, 0, 0.18);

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
      const mesh = new THREE.Mesh(geo, reflectiveBlackMetal);
      emblemGroup.add(mesh);
    });

    emblemGroup.position.set(0, emblemOffsetY, 0);
    emblemGroup.scale.setScalar(emblemScale);
    logoFrontGroup.add(emblemGroup);

    // "STUDIO" in matching reflective black metal & exact same depth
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
      const mesh = new THREE.Mesh(geo, reflectiveBlackMetal);
      studioGroup.add(mesh);
      cursorX += w + letterGap;
    });

    studioGroup.scale.setScalar(studioScale);
    studioGroup.position.set(studioOffsetX, studioOffsetY, 0);
    logoFrontGroup.add(studioGroup);

    rootGroup.add(logoFrontGroup);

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
    let currentDiscSpeed = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const playing = isPlayingRef.current;

      if (size === 'lg') {
        // Spin the flat 33 RPM vinyl record when Spotify is playing
        const targetDiscSpeed = playing ? 2.1 : 0.0;
        currentDiscSpeed = THREE.MathUtils.lerp(currentDiscSpeed, targetDiscSpeed, 0.06);
        vinylGroup.rotation.z -= dt * currentDiscSpeed;

        // Animate tonearm: swing inward (-Z) & drop onto vinyl when playing, lift & park (+Z) when paused
        const armGroup = rootGroup.userData.armGroup as THREE.Group | undefined;
        if (armGroup) {
          const targetSwingZ = playing ? -0.34 : 0.08;
          const targetDropX = playing ? -0.02 : 0.18;
          armGroup.rotation.z = THREE.MathUtils.lerp(armGroup.rotation.z, targetSwingZ, 0.06);
          armGroup.rotation.x = THREE.MathUtils.lerp(armGroup.rotation.x, targetDropX, 0.06);
        }

        // Subtle 3D tilt following mouse + gentle vertical breathing on front logo
        rootGroup.rotation.y = THREE.MathUtils.lerp(
          rootGroup.rotation.y,
          pointerOffsetRef.current.x * 0.35 + Math.sin(t * 0.7) * 0.08,
          0.06
        );
        rootGroup.rotation.x = THREE.MathUtils.lerp(
          rootGroup.rotation.x,
          pointerOffsetRef.current.y * 0.2,
          0.06
        );
      } else {
        // Compact spinner mode (booking loading overlay)
        rootGroup.rotation.y = t * spinSpeed;
      }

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
      reflectiveBlackMetal.dispose();
      blackVinylMaterial.dispose();
      neonRimMaterial.dispose();
      steelArmMaterial.dispose();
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
