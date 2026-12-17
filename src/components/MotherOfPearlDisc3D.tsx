import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { getAssetUrl } from '../utils/assetPath';

interface MotherOfPearlDisc3DProps {
  isSpinning?: boolean;
  className?: string;
}

/**
 * Generates high-contrast organic mother-of-pearl (madreperla) textures:
 * - Domain-warped flowing nacre veins (rose, aqua, champagne, pearl-ivory)
 * - Sculpted bump map for physical ridge highlights
 * - Roughness & iridescence-thickness maps so reflections sweep across veins as the disc spins
 */
function createHyperRealisticNacreTextures(): {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  thicknessMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const thickCanvas = document.createElement('canvas');
  thickCanvas.width = size;
  thickCanvas.height = size;
  const tCtx = thickCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (aCtx && bCtx && tCtx && rCtx) {
    const aImg = aCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);
    const tImg = tCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);

    const cx = size / 2;
    const cy = size / 2;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x - cx) / cx;
        const dy = (y - cy) / cy;
        const r = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);

        // Domain warping for organic shell / nacre growth bands & veins
        const warpX =
          dx +
          0.22 * Math.sin(dy * 5.2 + r * 3.1) +
          0.11 * Math.cos(dx * 8.4 - dy * 6.7);
        const warpY =
          dy +
          0.22 * Math.cos(dx * 5.4 - r * 2.8) +
          0.11 * Math.sin(dy * 7.9 + dx * 6.1);

        const band1 = Math.sin(warpX * 9.5 + warpY * 6.2 + Math.sin(r * 7.0) * 1.6);
        const band2 = Math.cos(warpY * 12.0 - warpX * 7.5 + Math.cos(angle * 3.0) * 1.3);
        const fineVein = Math.pow(Math.abs(Math.sin(warpX * 16.0 + band1 * 2.2)), 0.55);
        const darkVeinMask = Math.pow(Math.max(0, 1 - Math.abs(band1 * 0.6 + band2 * 0.4)), 4.0);

        // Iridescent nacre pastel tinting (pearl-white, rose-quartz, aqua-mint, champagne, silver-lilac)
        const phase = band1 * 1.9 + band2 * 1.5 + r * 2.4;
        const iridescenceR = Math.sin(phase) * 26;
        const iridescenceG = Math.sin(phase + 2.094) * 24;
        const iridescenceB = Math.sin(phase + 4.188) * 28;

        // Warm pearl-white base with clear mineral veins
        const base = 236 - darkVeinMask * 42 + fineVein * 14;
        const rCol = Math.min(255, Math.max(165, base + iridescenceR + 6));
        const gCol = Math.min(255, Math.max(165, base + iridescenceG + 4));
        const bCol = Math.min(255, Math.max(170, base + iridescenceB + 8));

        const idx = (y * size + x) * 4;
        aImg.data[idx] = rCol;
        aImg.data[idx + 1] = gCol;
        aImg.data[idx + 2] = bCol;
        aImg.data[idx + 3] = 255;

        // Strong sculpted ridge height so specular light traces the veins
        const bumpVal = Math.min(
          255,
          Math.max(0, 128 + band1 * 55 + band2 * 35 - darkVeinMask * 45)
        );
        bImg.data[idx] = bumpVal;
        bImg.data[idx + 1] = bumpVal;
        bImg.data[idx + 2] = bumpVal;
        bImg.data[idx + 3] = 255;

        // High-contrast thin-film thickness map for shifting rainbow/pearl reflections
        const thickVal = Math.min(
          255,
          Math.max(10, 128 + (band1 * 0.5 + band2 * 0.5) * 120)
        );
        tImg.data[idx] = thickVal;
        tImg.data[idx + 1] = thickVal;
        tImg.data[idx + 2] = thickVal;
        tImg.data[idx + 3] = 255;

        // Glossy ridges vs slightly satin veins
        const roughVal = Math.min(255, Math.max(20, 38 + darkVeinMask * 110));
        rImg.data[idx] = roughVal;
        rImg.data[idx + 1] = roughVal;
        rImg.data[idx + 2] = roughVal;
        rImg.data[idx + 3] = 255;
      }
    }

    aCtx.putImageData(aImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
    tCtx.putImageData(tImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  const thicknessMap = new THREE.CanvasTexture(thickCanvas);
  thicknessMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.needsUpdate = true;

  return { albedoMap, bumpMap, thicknessMap, roughnessMap };
}

/**
 * Hyper-realistic 3D WebGL Mother-of-Pearl (Madreperla) disc with bold organic veins,
 * physical thin-film iridescence, and dynamic reflections as the vinyl spins.
 */
export const MotherOfPearlDisc3D: React.FC<MotherOfPearlDisc3DProps> = ({
  isSpinning = true,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const spinningRef = useRef(isSpinning);

  useEffect(() => {
    spinningRef.current = isSpinning;
  }, [isSpinning]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
    camera.position.set(0, 0, 4.35);

    // Balanced Studio Lighting Rig so veins stay rich and specular sweeps pop
    const ambient = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff8ec, 2.5);
    keyLight.position.set(2.4, 2.6, 3.2);
    scene.add(keyLight);

    const coolFill = new THREE.DirectionalLight(0xc7e8ff, 1.85);
    coolFill.position.set(-2.6, -1.8, 2.6);
    scene.add(coolFill);

    const roseRim = new THREE.PointLight(0xffb8d9, 4.8, 12);
    roseRim.position.set(-1.9, 2.0, 2.1);
    scene.add(roseRim);

    const aquaRim = new THREE.PointLight(0x88f5e5, 4.4, 12);
    aquaRim.position.set(2.0, -1.9, 2.1);
    scene.add(aquaRim);

    const goldSpec = new THREE.PointLight(0xffe1a6, 3.8, 10);
    goldSpec.position.set(0.0, 2.3, 2.4);
    scene.add(goldSpec);

    const { albedoMap, bumpMap, thicknessMap, roughnessMap } = createHyperRealisticNacreTextures();

    const discGeo = new THREE.CircleGeometry(1.07, 96);
    const nacreMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: albedoMap,
      bumpMap,
      bumpScale: 0.045,
      roughnessMap,
      roughness: 0.24,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 1.0,
      iridescenceIOR: 1.72,
      iridescenceThicknessRange: [150, 780],
      iridescenceThicknessMap: thicknessMap,
      sheen: 1.0,
      sheenRoughness: 0.2,
      sheenColor: new THREE.Color(0xfff0f6),
      reflectivity: 1.0,
    });

    const discMesh = new THREE.Mesh(discGeo, nacreMat);
    discMesh.rotation.x = -0.06;
    scene.add(discMesh);

    // Upgrade albedo, bump & iridescence maps with Nano Banana 4K hyper-realistic mother-of-pearl texture
    let nanoTexture: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(
      getAssetUrl('/assets/mother-of-pearl-4k.jpg'),
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        tex.needsUpdate = true;
        nanoTexture = tex;
        nacreMat.map = tex;
        nacreMat.bumpMap = tex;
        nacreMat.bumpScale = 0.032;
        nacreMat.iridescenceThicknessMap = tex;
        nacreMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Keep procedural nacre textures as fallback
      }
    );

    const resize = () => {
      if (!container) return;
      const w = container.clientWidth || 300;
      const h = container.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    const spinSpeedRadPerSec = (Math.PI * 2) / 18;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (spinningRef.current) {
        discMesh.rotation.z -= spinSpeedRadPerSec * dt;
      }

      const t = now * 0.001;
      keyLight.position.x = Math.cos(t * 0.55) * 2.7 + pointerX * 1.3;
      keyLight.position.y = Math.sin(t * 0.45) * 2.4 - pointerY * 1.3;

      roseRim.position.x = Math.sin(t * 0.7) * 2.3;
      roseRim.position.y = Math.cos(t * 0.6) * 2.1;

      aquaRim.position.x = Math.cos(t * 0.65 + Math.PI) * 2.3;
      aquaRim.position.y = Math.sin(t * 0.58 + Math.PI) * 2.1;

      goldSpec.position.x = Math.sin(t * 0.4) * 1.8;

      discMesh.rotation.x = THREE.MathUtils.lerp(discMesh.rotation.x, -0.06 + pointerY * 0.08, 0.08);
      discMesh.rotation.y = THREE.MathUtils.lerp(discMesh.rotation.y, pointerX * 0.08, 0.08);

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      discGeo.dispose();
      nacreMat.dispose();
      albedoMap.dispose();
      bumpMap.dispose();
      thicknessMap.dispose();
      roughnessMap.dispose();
      if (nanoTexture) nanoTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        background:
          'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0%, rgba(242,216,228,0.85) 36%, rgba(208,238,234,0.85) 68%, rgba(236,228,208,0.92) 100%)',
      }}
      aria-hidden="true"
    />
  );
};
