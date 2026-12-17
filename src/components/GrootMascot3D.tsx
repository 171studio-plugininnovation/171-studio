import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type GrootMotionState = 'idle' | 'thinking' | 'talking' | 'escalate' | 'happy';

interface GrootMascot3DProps {
  motionState?: GrootMotionState;
  size?: 'sm' | 'md';
  className?: string;
}

function create171BadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0A0A0A';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#FF4D00';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 232, 232);

    ctx.fillStyle = '#EDEDEB';
    ctx.font = '900 102px "Space Grotesk", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('171', 128, 114);

    ctx.fillStyle = '#FF4D00';
    ctx.font = '700 24px monospace';
    ctx.fillText('STUDIO', 128, 178);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#6B442A';
    ctx.fillRect(0, 0, 256, 256);

    // Vertical organic bark striations
    for (let i = 0; i < 64; i++) {
      const x = (i * 19) % 256;
      const w = 2 + (i % 4);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 24, 13, 0.45)' : 'rgba(138, 92, 58, 0.35)';
      ctx.fillRect(x, 0, w, 256);
    }
    // Horizontal bark fissures
    for (let j = 0; j < 28; j++) {
      const x = (j * 43) % 220;
      const y = (j * 31) % 248;
      ctx.fillStyle = 'rgba(28, 16, 9, 0.42)';
      ctx.fillRect(x, y, 16 + (j % 18), 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const GrootMascot3D: React.FC<GrootMascot3DProps> = ({
  motionState = 'idle',
  size = 'md',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const motionRef = useRef<GrootMotionState>(motionState);

  useEffect(() => {
    motionRef.current = motionState;
  }, [motionState]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || (size === 'sm' ? 52 : 112);
    const height = container.clientHeight || (size === 'sm' ? 52 : 112);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.72, 4.35);
    camera.lookAt(0, 0.65, 0);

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
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.replaceChildren(renderer.domElement);

    // Studio Control Room Lighting
    const ambient = new THREE.AmbientLight(0xf5f5f4, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.75);
    keyLight.position.set(2.4, 4.2, 3.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff4d00, 1.55);
    rimLight.position.set(-2.8, 2.2, -2.6);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xd6d3d1, 0.85, 9);
    fillLight.position.set(2.2, 0.6, 2.4);
    scene.add(fillLight);

    // Textures & Materials
    const barkTex = createBarkTexture();
    const badgeTex = create171BadgeTexture();

    const barkMat = new THREE.MeshStandardMaterial({
      map: barkTex,
      color: 0x8a5a3c,
      roughness: 0.78,
      metalness: 0.04,
    });
    const darkBarkMat = new THREE.MeshStandardMaterial({
      map: barkTex,
      color: 0x4b2e1b,
      roughness: 0.84,
      metalness: 0.04,
    });
    const socketMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,
      roughness: 0.4,
      metalness: 0.1,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xff4d00,
      emissive: 0xff4d00,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.1,
    });
    const mouthGlowMat = new THREE.MeshStandardMaterial({
      color: 0xff4d00,
      emissive: 0xff4d00,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x166534,
      emissiveIntensity: 0.25,
      roughness: 0.48,
      metalness: 0.05,
    });
    const studioDarkMat = new THREE.MeshStandardMaterial({
      color: 0x141414,
      roughness: 0.35,
      metalness: 0.45,
    });
    const studioAccentMat = new THREE.MeshStandardMaterial({
      color: 0xff4d00,
      emissive: 0xff4d00,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.35,
    });
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xff7a1a,
      emissive: 0xff4d00,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xff4d00,
      emissive: 0xff4d00,
      emissiveIntensity: 2.0,
      transparent: true,
      opacity: 0,
      roughness: 0.2,
    });

    const root = new THREE.Group();
    scene.add(root);

    // Torso (Bark Trunk + 171 Studio Chest Badge)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.42, 0);
    root.add(torsoGroup);

    const trunkMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.68, 16), barkMat);
    torsoGroup.add(trunkMesh);

    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.14), studioDarkMat);
    chestPlate.position.set(0, 0.04, 0.24);
    torsoGroup.add(chestPlate);

    const chestBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.26),
      new THREE.MeshBasicMaterial({ map: badgeTex })
    );
    chestBadge.position.set(0, 0.04, 0.315);
    torsoGroup.add(chestBadge);

    // Bark collar / vine wrap
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.038, 8, 20), darkBarkMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.32;
    torsoGroup.add(collar);

    // Arms (Bark Branches)
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.34, 0.24, 0);
    torsoGroup.add(leftArmGroup);

    const leftBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.5, 10), barkMat);
    leftBranch.position.y = -0.22;
    leftArmGroup.add(leftBranch);

    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), darkBarkMat);
    leftHand.position.y = -0.49;
    leftArmGroup.add(leftHand);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.34, 0.24, 0);
    torsoGroup.add(rightArmGroup);

    const rightBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.5, 10), barkMat);
    rightBranch.position.y = -0.22;
    rightArmGroup.add(rightBranch);

    const rightWristBand = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 16), studioAccentMat);
    rightWristBand.rotation.x = Math.PI / 2;
    rightWristBand.position.y = -0.42;
    rightArmGroup.add(rightWristBand);

    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), darkBarkMat);
    rightHand.position.y = -0.49;
    rightArmGroup.add(rightHand);

    // Legs & Roots / Studio Boots
    const legsGroup = new THREE.Group();
    legsGroup.position.set(0, -0.18, 0);
    root.add(legsGroup);

    [-0.15, 0.15].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.09, 0.5, 12), darkBarkMat);
      leg.position.set(x, 0, 0);
      legsGroup.add(leg);

      const bootUpper = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.26), studioDarkMat);
      bootUpper.position.set(x, -0.24, 0.03);
      legsGroup.add(bootUpper);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.28), studioAccentMat);
      bootSole.position.set(x, -0.31, 0.03);
      legsGroup.add(bootSole);
    });

    // Head Group (Sculpted Bark Cranium + Crown Ridges + Studio Headphones + Sprout + #FF4D00 Eyes)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.06, 0);
    root.add(headGroup);

    const cranium = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.29, 0.62, 18), barkMat);
    headGroup.add(cranium);

    const headCap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), barkMat);
    headCap.scale.set(1, 0.45, 1);
    headCap.position.y = 0.28;
    headGroup.add(headCap);

    // Bark Crown Ridges
    [-0.2, -0.07, 0.07, 0.2].forEach((x, idx) => {
      const ridge = new THREE.Mesh(
        new THREE.ConeGeometry(0.068, 0.19 + (idx % 2) * 0.06, 6),
        idx % 2 === 0 ? barkMat : darkBarkMat
      );
      ridge.position.set(x, 0.41, -0.02 + Math.abs(x) * 0.2);
      ridge.rotation.z = -x * 0.55;
      headGroup.add(ridge);
    });

    // Expressive #FF4D00 Eyes (with blink scaling)
    const leftEyeGroup = new THREE.Group();
    leftEyeGroup.position.set(-0.13, 0.05, 0.31);
    headGroup.add(leftEyeGroup);

    const rightEyeGroup = new THREE.Group();
    rightEyeGroup.position.set(0.13, 0.05, 0.31);
    headGroup.add(rightEyeGroup);

    [leftEyeGroup, rightEyeGroup].forEach((eyeGrp) => {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), socketMat);
      socket.scale.set(1, 1.05, 0.45);
      eyeGrp.add(socket);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 14), eyeMat);
      iris.position.z = 0.022;
      iris.scale.set(1, 1.08, 0.55);
      eyeGrp.add(iris);
    });

    // Mouth / Vocal Energy Bar
    const mouthSlot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.04), socketMat);
    mouthSlot.position.set(0, -0.14, 0.31);
    headGroup.add(mouthSlot);

    const mouthGlow = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.02), mouthGlowMat);
    mouthGlow.position.set(0, -0.14, 0.325);
    headGroup.add(mouthGlow);

    // Studio Headphones (171 Studio Over-Ear)
    const headphonesGroup = new THREE.Group();
    headGroup.add(headphonesGroup);

    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.032, 10, 28, Math.PI), studioDarkMat);
    headband.position.y = 0.08;
    headphonesGroup.add(headband);

    [-0.38, 0.38].forEach((x) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.075, 16), studioDarkMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(x, 0.03, 0);
      headphonesGroup.add(cup);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.015, 8, 20), studioAccentMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(x < 0 ? x - 0.038 : x + 0.038, 0.03, 0);
      headphonesGroup.add(ring);
    });

    // Animated Head-Sprout Leaf
    const sproutGroup = new THREE.Group();
    sproutGroup.position.set(0.04, 0.44, 0.04);
    headGroup.add(sproutGroup);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.22, 8), darkBarkMat);
    stem.position.y = 0.1;
    sproutGroup.add(stem);

    const leafLeft = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), leafMat);
    leafLeft.scale.set(1.35, 0.26, 0.72);
    leafLeft.position.set(-0.085, 0.21, 0);
    leafLeft.rotation.z = 0.38;
    sproutGroup.add(leafLeft);

    const leafRight = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), leafMat);
    leafRight.scale.set(1.25, 0.24, 0.68);
    leafRight.position.set(0.075, 0.18, 0.02);
    leafRight.rotation.z = -0.45;
    sproutGroup.add(leafRight);

    // Orbiting Thinking Sparks
    const sparksGroup = new THREE.Group();
    sparksGroup.position.set(0, 0.34, 0);
    sparksGroup.scale.setScalar(0.001);
    headGroup.add(sparksGroup);

    const sparks: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), sparkMat);
      sparksGroup.add(spark);
      sparks.push(spark);
    }

    // Escalate #FF4D00 Beacon Ring
    const beaconRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.018, 8, 32), beaconMat);
    beaconRing.rotation.x = Math.PI / 2;
    beaconRing.position.set(0, 0.56, 0);
    headGroup.add(beaconRing);

    // Pointer Look-At Tracking
    let targetLookX = 0;
    let targetLookY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      targetLookX = Math.max(-0.35, Math.min(0.35, nx * 0.35));
      targetLookY = Math.max(-0.2, Math.min(0.2, ny * 0.2));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const clock = new THREE.Clock();
    let rafId = 0;
    let elapsed = 0;
    let blinkTimer = 0;
    let prevState: GrootMotionState = motionRef.current;
    let happySpinRemaining = 0;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!reducedMotion) {
        elapsed += dt;
        blinkTimer += dt;
      }

      const st = motionRef.current;
      if (st !== prevState) {
        if (st === 'happy') {
          happySpinRemaining = Math.PI * 2;
        }
        prevState = st;
      }

      const damp = THREE.MathUtils.damp;

      // Natural periodic blink (~3.6s cycle)
      const blinkCycle = blinkTimer % 3.6;
      const isBlinking = !reducedMotion && blinkCycle > 3.44;
      const targetEyeScaleY = isBlinking ? 0.08 : st === 'happy' ? 1.15 : 1.0;
      leftEyeGroup.scale.y = damp(leftEyeGroup.scale.y, targetEyeScaleY, 26, dt);
      rightEyeGroup.scale.y = damp(rightEyeGroup.scale.y, targetEyeScaleY, 26, dt);

      // Pointer look-at + spin flourish
      let baseRootRotY = targetLookX * 0.45;
      if (happySpinRemaining > 0.01 && !reducedMotion) {
        const step = Math.min(happySpinRemaining, dt * 8.5);
        happySpinRemaining -= step;
        baseRootRotY += happySpinRemaining;
      }
      root.rotation.y = damp(root.rotation.y, baseRootRotY, 8, dt);
      headGroup.rotation.y = damp(headGroup.rotation.y, targetLookX * 0.6, 10, dt);

      // Defaults per frame
      let targetRootY = Math.sin(elapsed * 2.1) * 0.025;
      let targetRootRotX = 0;
      let targetHeadRotX = targetLookY * 0.35;
      let targetHeadRotZ = Math.sin(elapsed * 1.5) * 0.04;
      let targetLeftArmZ = 0.14 + Math.sin(elapsed * 2.1) * 0.035;
      let targetRightArmZ = -0.14 - Math.sin(elapsed * 2.1) * 0.035;
      let targetRightArmX = 0;
      let targetSproutRotZ = Math.sin(elapsed * 2.4) * 0.09;
      let targetEyeGlow = 1.45;
      let targetMouthScaleX = 1;
      let targetMouthScaleY = 0.85;
      let targetSparksScale = 0.001;
      let targetBeaconOpacity = 0;
      let targetRimIntensity = 1.5;

      if (st === 'thinking') {
        targetHeadRotZ = 0.2 + Math.sin(elapsed * 2.2) * 0.04;
        targetHeadRotX = -0.08 + targetLookY * 0.25;
        targetRightArmZ = -0.52;
        targetRightArmX = -0.82;
        targetLeftArmZ = 0.16;
        targetSproutRotZ = -0.15 + Math.sin(elapsed * 4.5) * 0.12;
        targetSparksScale = 1.0;
        targetEyeGlow = 1.9 + Math.sin(elapsed * 5) * 0.35;
        targetMouthScaleX = 0.65;
      } else if (st === 'talking') {
        targetRootY = Math.abs(Math.sin(elapsed * 5.2)) * 0.035;
        targetHeadRotZ = Math.sin(elapsed * 4.8) * 0.075;
        targetLeftArmZ = 0.2 + Math.sin(elapsed * 5.2) * 0.12;
        targetRightArmZ = -0.2 - Math.cos(elapsed * 5.2) * 0.12;
        targetRightArmX = -0.22 + Math.sin(elapsed * 6) * 0.14;
        targetSproutRotZ = Math.sin(elapsed * 8) * 0.16;
        const pulse = Math.abs(Math.sin(elapsed * 12));
        targetMouthScaleX = 0.85 + pulse * 0.45;
        targetMouthScaleY = 0.8 + pulse * 1.9;
        targetEyeGlow = 1.65 + pulse * 0.7;
      } else if (st === 'happy') {
        targetRootY = Math.abs(Math.sin(elapsed * 6.0)) * 0.11;
        targetHeadRotZ = Math.sin(elapsed * 6.0) * 0.11;
        targetLeftArmZ = 0.55 + Math.sin(elapsed * 6.0) * 0.18;
        targetRightArmZ = -0.55 - Math.sin(elapsed * 6.0) * 0.18;
        targetSproutRotZ = Math.sin(elapsed * 9) * 0.22;
        targetEyeGlow = 2.2;
        targetMouthScaleX = 1.35;
        targetMouthScaleY = 1.4;
      } else if (st === 'escalate') {
        targetRootRotX = 0.12;
        targetHeadRotX = -0.05;
        targetHeadRotZ = -0.06;
        targetRightArmZ = -0.72 + Math.sin(elapsed * 6.5) * 0.15;
        targetRightArmX = -0.6;
        targetLeftArmZ = 0.18;
        const beaconPulse = 0.5 + 0.5 * Math.sin(elapsed * 7.5);
        targetBeaconOpacity = 0.35 + beaconPulse * 0.65;
        targetEyeGlow = 1.8 + beaconPulse * 1.1;
        targetRimIntensity = 1.8 + beaconPulse * 1.4;
      }

      root.position.y = damp(root.position.y, targetRootY, 12, dt);
      root.rotation.x = damp(root.rotation.x, targetRootRotX, 10, dt);
      headGroup.rotation.x = damp(headGroup.rotation.x, targetHeadRotX, 10, dt);
      headGroup.rotation.z = damp(headGroup.rotation.z, targetHeadRotZ, 10, dt);
      leftArmGroup.rotation.z = damp(leftArmGroup.rotation.z, targetLeftArmZ, 12, dt);
      rightArmGroup.rotation.z = damp(rightArmGroup.rotation.z, targetRightArmZ, 12, dt);
      rightArmGroup.rotation.x = damp(rightArmGroup.rotation.x, targetRightArmX, 12, dt);
      sproutGroup.rotation.z = damp(sproutGroup.rotation.z, targetSproutRotZ, 12, dt);

      eyeMat.emissiveIntensity = damp(eyeMat.emissiveIntensity, targetEyeGlow, 12, dt);
      mouthGlow.scale.x = damp(mouthGlow.scale.x, targetMouthScaleX, 18, dt);
      mouthGlow.scale.y = damp(mouthGlow.scale.y, targetMouthScaleY, 18, dt);
      rimLight.intensity = damp(rimLight.intensity, targetRimIntensity, 10, dt);

      const nextSparksScale = damp(sparksGroup.scale.x, targetSparksScale, 10, dt);
      sparksGroup.scale.setScalar(nextSparksScale);
      if (nextSparksScale > 0.05) {
        sparks.forEach((sp, i) => {
          const angle = elapsed * 2.8 + (i * Math.PI * 2) / 3;
          sp.position.set(
            Math.cos(angle) * 0.42,
            0.16 + Math.sin(elapsed * 4 + i) * 0.05,
            Math.sin(angle) * 0.42
          );
          sp.rotation.y = elapsed * 3 + i;
        });
      }

      beaconMat.opacity = damp(beaconMat.opacity, targetBeaconOpacity, 12, dt);
      if (beaconMat.opacity > 0.02) {
        const ringScale = 0.95 + 0.12 * Math.sin(elapsed * 7.5);
        beaconRing.scale.setScalar(ringScale);
      }

      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      badgeTex.dispose();
      barkTex.dispose();
      renderer.dispose();
    };
  }, [size]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${
        size === 'sm' ? 'w-12 h-12' : 'w-28 h-28'
      } ${className}`}
    />
  );
};
