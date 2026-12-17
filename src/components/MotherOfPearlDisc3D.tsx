import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface MotherOfPearlDisc3DProps {
  isSpinning?: boolean;
  className?: string;
}

/**
 * Generates procedural organic nacre (mother-of-pearl) albedo + bump textures
 * with layered pearl-white calcium-carbonate bands and fine micro-grain.
 */
function createNacreTextures(): {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  thicknessMap: THREE.CanvasTexture;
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

  if (aCtx && bCtx && tCtx) {
    const aImg = aCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);
    const tImg = tCtx.createImageData(size, size);

    const cx = size / 2;
    const cy = size / 2;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x - cx) / cx;
        const dy = (y - cy) / cy;
        const r = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);

        // Organic layered nacre wave interference
        const swirl1 = Math.sin(r * 14.0 + Math.sin(angle * 3.0 + r * 4.0) * 1.4);
        const swirl2 = Math.cos(dx * 7.5 - dy * 6.2 + Math.sin(r * 9.0) * 1.2);
        const swirl3 = Math.sin(angle * 5.0 + r * 11.0 + swirl1 * 0.8);
        const nacreWave = swirl1 * 0.45 + swirl2 * 0.35 + swirl3 * 0.2;

        // Subtle creamy-pearl base with delicate mineral variation
        const baseLuma = 242 + nacreWave * 10;
        const rCol = Math.min(255, Math.max(222, baseLuma + swirl2 * 4));
        const gCol = Math.min(255, Math.max(222, baseLuma + swirl1 * 3));
        const bCol = Math.min(255, Math.max(224, baseLuma + swirl3 * 5));

        const idx = (y * size + x) * 4;
        aImg.data[idx] = rCol;
        aImg.data[idx + 1] = gCol;
        aImg.data[idx + 2] = bCol;
        aImg.data[idx + 3] = 255;

        // Fine organic ridge height for physical specular/iridescent breakup
        const bumpVal = Math.min(255, Math.max(0, 128 + nacreWave * 56));
        bImg.data[idx] = bumpVal;
        bImg.data[idx + 1] = bumpVal;
        bImg.data[idx + 2] = bumpVal;
        bImg.data[idx + 3] = 255;

        // Iridescence thickness variation map (drives shifting rainbow/pearl hues)
        const thickVal = Math.min(255, Math.max(20, 130 + (swirl1 * 0.55 + swirl3 * 0.45) * 110));
        tImg.data[idx] = thickVal;
        tImg.data[idx + 1] = thickVal;
        tImg.data[idx + 2] = thickVal;
        tImg.data[idx + 3] = 255;
      }
    }

    aCtx.putImageData(aImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
    tCtx.putImageData(tImg, 0, 0);
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  const thicknessMap = new THREE.CanvasTexture(thickCanvas);
  thicknessMap.needsUpdate = true;

  return { albedoMap, bumpMap, thicknessMap };
}

/**
 * Hyper-realistic 3D WebGL Mother-of-Pearl (Madreperla) disc with physical
 * thin-film iridescence and shifting reflections as the vinyl spins.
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
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
    camera.position.set(0, 0, 4.4);

    // Studio Lighting Rig for rich iridescent reflections
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 2.2);
    keyLight.position.set(2.4, 2.8, 3.6);
    scene.add(keyLight);

    const coolFill = new THREE.DirectionalLight(0xdbeafe, 1.45);
    coolFill.position.set(-2.8, -1.6, 2.8);
    scene.add(coolFill);

    const roseRim = new THREE.PointLight(0xfce7f3, 3.4, 12);
    roseRim.position.set(-1.8, 2.2, 2.2);
    scene.add(roseRim);

    const aquaRim = new THREE.PointLight(0xccfbf1, 3.0, 12);
    aquaRim.position.set(2.1, -2.0, 2.1);
    scene.add(aquaRim);

    const { albedoMap, bumpMap, thicknessMap } = createNacreTextures();

    // High-segment disc facing camera so iridescence + bump map catch every angle
    const discGeo = new THREE.CircleGeometry(1.06, 96);
    const nacreMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbf9f5,
      map: albedoMap,
      bumpMap,
      bumpScale: 0.018,
      roughness: 0.13,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      iridescence: 1.0,
      iridescenceIOR: 1.62,
      iridescenceThicknessRange: [180, 740],
      iridescenceThicknessMap: thicknessMap,
      sheen: 0.9,
      sheenRoughness: 0.22,
      sheenColor: new THREE.Color(0xfff2e6),
      reflectivity: 1.0,
    });

    const discMesh = new THREE.Mesh(discGeo, nacreMat);
    // Subtle 3D tilt so light sweeps across the nacre surface
    discMesh.rotation.x = -0.05;
    scene.add(discMesh);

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
    // 18s per full revolution matching the SVG circular text spin
    const spinSpeedRadPerSec = (Math.PI * 2) / 18;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (spinningRef.current) {
        discMesh.rotation.z -= spinSpeedRadPerSec * dt;
      }

      // Sweep studio lights gently + respond to pointer so reflections shimmer continuously
      const t = now * 0.001;
      keyLight.position.x = Math.cos(t * 0.45) * 2.6 + pointerX * 1.2;
      keyLight.position.y = Math.sin(t * 0.35) * 2.2 - pointerY * 1.2;

      roseRim.position.x = Math.sin(t * 0.6) * 2.3;
      roseRim.position.y = Math.cos(t * 0.5) * 2.1;

      aquaRim.position.x = Math.cos(t * 0.55 + Math.PI) * 2.3;
      aquaRim.position.y = Math.sin(t * 0.48 + Math.PI) * 2.1;

      discMesh.rotation.x = THREE.MathUtils.lerp(discMesh.rotation.x, -0.05 + pointerY * 0.06, 0.06);
      discMesh.rotation.y = THREE.MathUtils.lerp(discMesh.rotation.y, pointerX * 0.06, 0.06);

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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className={className} aria-hidden="true" />;
};
