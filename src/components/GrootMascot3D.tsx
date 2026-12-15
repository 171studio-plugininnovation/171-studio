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
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 108px "Space Grotesk", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('171', 128, 118);
    ctx.fillStyle = '#F59E0B';
    ctx.font = '700 22px monospace';
    ctx.fillText('STUDIO', 128, 174);
  }
  const tex = new THREE.CanvasTexture(canvas);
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

    const width = container.clientWidth || (size === 'sm' ? 52 : 120);
    const height = container.clientHeight || (size === 'sm' ? 52 : 132);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.75, 4.1);
    camera.lookAt(0, 0.55, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.replaceChildren(renderer.domElement);

    // Studio Lighting (Emerald + Gold Rim + Soft Key)
    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 1.8);
    keyLight.position.set(2.5, 4, 3.5);
    scene.add(keyLight);

    const goldRim = new THREE.DirectionalLight(0xf59e0b, 1.4);
    goldRim.position.set(-3, 2, -2.5);
    scene.add(goldRim);

    const emeraldFill = new THREE.PointLight(0x10b981, 1.6, 8);
    emeraldFill.position.set(2, 0.5, 2);
    scene.add(emeraldFill);

    // Materials matching 171 Studio Turnaround Sheet
    const furMat = new THREE.MeshStandardMaterial({ color: 0x8c5230, roughness: 0.62, metalness: 0.05 });
    const darkFurMat = new THREE.MeshStandardMaterial({ color: 0x4e2b18, roughness: 0.68, metalness: 0.04 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.2, metalness: 0.25 });
    const shadesMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.12, metalness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.24, metalness: 0.88 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x154d37, roughness: 0.42, metalness: 0.18 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.75, metalness: 0.05 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x121216, roughness: 0.68, metalness: 0.08 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.35, metalness: 0.1 });

    const root = new THREE.Group();
    scene.add(root);

    // Torso (Emerald Bomber + Black 171 Tee)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.45, 0);
    root.add(torsoGroup);

    const jacketMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.72, 20), jacketMat);
    torsoGroup.add(jacketMesh);

    const shirtPanel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.66, 0.12), shirtMat);
    shirtPanel.position.set(0, 0, 0.28);
    torsoGroup.add(shirtPanel);

    const badgeTex = create171BadgeTexture();
    const chestBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.28),
      new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true })
    );
    chestBadge.position.set(0, 0.06, 0.35);
    torsoGroup.add(chestBadge);

    const backBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.34),
      new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true })
    );
    backBadge.position.set(0, 0.06, -0.35);
    backBadge.rotation.y = Math.PI;
    torsoGroup.add(backBadge);

    // Gold Bomber Trim & Cuban Chain
    const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 10, 24), goldMat);
    hemTrim.rotation.x = Math.PI / 2;
    hemTrim.position.y = -0.34;
    torsoGroup.add(hemTrim);

    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 10, 24), goldMat);
    chain.rotation.x = Math.PI / 2.25;
    chain.position.set(0, 0.29, 0.08);
    torsoGroup.add(chain);

    // Arms (Emerald Bomber Sleeves + Gold Stripe + Hands)
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.44, 0.28, 0);
    torsoGroup.add(leftArmGroup);

    const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.56, 14), jacketMat);
    leftSleeve.position.y = -0.25;
    leftArmGroup.add(leftSleeve);
    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), furMat);
    leftHand.position.y = -0.56;
    leftArmGroup.add(leftHand);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.44, 0.28, 0);
    torsoGroup.add(rightArmGroup);

    const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.56, 14), jacketMat);
    rightSleeve.position.y = -0.25;
    rightArmGroup.add(rightSleeve);
    const rightWatch = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 8, 18), goldMat);
    rightWatch.rotation.x = Math.PI / 2;
    rightWatch.position.y = -0.49;
    rightArmGroup.add(rightWatch);
    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), furMat);
    rightHand.position.y = -0.56;
    rightArmGroup.add(rightHand);

    // Legs & Black/Gold/White Sneakers
    const legsGroup = new THREE.Group();
    legsGroup.position.set(0, -0.26, 0);
    root.add(legsGroup);

    [-0.16, 0.16].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.64, 14), pantsMat);
      leg.position.set(x, 0, 0);
      legsGroup.add(leg);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.62, 0.04), goldMat);
      stripe.position.set(x < 0 ? x - 0.115 : x + 0.115, 0, 0);
      legsGroup.add(stripe);

      const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.34), whiteMat);
      shoeSole.position.set(x, -0.35, 0.05);
      legsGroup.add(shoeSole);

      const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.11, 0.31), pantsMat);
      shoeUpper.position.set(x, -0.28, 0.04);
      legsGroup.add(shoeUpper);
    });

    // Head Group (Snout, Jaw for talking, Shades, Floppy Ears, Braids + Beads)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.05, 0);
    root.add(headGroup);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 22), furMat);
    cranium.scale.set(0.95, 1.04, 1.0);
    headGroup.add(cranium);

    const snoutUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.34, 16), furMat);
    snoutUpper.rotation.x = Math.PI / 2;
    snoutUpper.position.set(0, -0.04, 0.31);
    headGroup.add(snoutUpper);

    const jawGroup = new THREE.Group();
    jawGroup.position.set(0, -0.14, 0.2);
    headGroup.add(jawGroup);
    const jawMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.26), darkFurMat);
    jawMesh.position.set(0, -0.02, 0.1);
    jawGroup.add(jawMesh);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), noseMat);
    nose.scale.set(1.2, 0.85, 0.9);
    nose.position.set(0, 0.01, 0.48);
    headGroup.add(nose);

    // Dark Sunglasses
    const shadesFrame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.13, 0.08), shadesMat);
    shadesFrame.position.set(0, 0.08, 0.31);
    headGroup.add(shadesFrame);

    // Floppy Ears + Stud Earrings
    [-0.32, 0.32].forEach((x, idx) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), darkFurMat);
      ear.scale.set(0.45, 1.45, 0.85);
      ear.position.set(x, -0.04, -0.02);
      ear.rotation.z = idx === 0 ? 0.35 : -0.35;
      headGroup.add(ear);

      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), whiteMat);
      stud.position.set(x < 0 ? x - 0.03 : x + 0.03, -0.18, 0.02);
      headGroup.add(stud);
    });

    // Braided Dreadlocks with Gold/Emerald/Red Beads
    const beadColors = [0xf59e0b, 0x10b981, 0xef4444];
    [-0.25, -0.18, -0.1, 0.1, 0.18, 0.25].forEach((x, i) => {
      const braid = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.56, 8), darkFurMat);
      braid.position.set(x, -0.05, -0.18 + Math.abs(x) * 0.25);
      braid.rotation.z = x < 0 ? 0.14 : -0.14;
      headGroup.add(braid);

      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 10, 10),
        new THREE.MeshStandardMaterial({ color: beadColors[i % beadColors.length], roughness: 0.3, metalness: 0.5 })
      );
      bead.position.set(x * 1.08, -0.3, -0.16 + Math.abs(x) * 0.25);
      headGroup.add(bead);
    });

    // Mouse look-at tracking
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
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = reducedMotion ? 0 : clock.getElapsedTime();
      const st = motionRef.current;

      // Smooth base breathing + pointer look
      root.position.y = Math.sin(t * 2.2) * 0.025;
      root.rotation.y += (targetLookX * 0.55 - root.rotation.y) * 0.08;
      headGroup.rotation.y += (targetLookX * 0.65 - headGroup.rotation.y) * 0.1;
      headGroup.rotation.x += (targetLookY * 0.45 - headGroup.rotation.x) * 0.1;

      if (st === 'idle') {
        headGroup.rotation.z = Math.sin(t * 1.6) * 0.04;
        jawGroup.rotation.x = 0;
        leftArmGroup.rotation.z = 0.12 + Math.sin(t * 2.2) * 0.03;
        rightArmGroup.rotation.z = -0.12 - Math.sin(t * 2.2) * 0.03;
        rightArmGroup.rotation.x = 0;
      } else if (st === 'thinking') {
        headGroup.rotation.z = 0.16 + Math.sin(t * 2.4) * 0.05;
        jawGroup.rotation.x = 0;
        rightArmGroup.rotation.z = -0.55;
        rightArmGroup.rotation.x = -0.85;
        leftArmGroup.rotation.z = 0.15;
      } else if (st === 'talking') {
        headGroup.rotation.z = Math.sin(t * 5.2) * 0.07;
        jawGroup.rotation.x = Math.abs(Math.sin(t * 12.5)) * 0.32;
        leftArmGroup.rotation.z = 0.18 + Math.sin(t * 5) * 0.09;
        rightArmGroup.rotation.z = -0.18 - Math.cos(t * 5) * 0.09;
        rightArmGroup.rotation.x = -0.25 + Math.sin(t * 6) * 0.12;
      } else if (st === 'escalate') {
        headGroup.rotation.z = -0.06;
        jawGroup.rotation.x = 0.08;
        rightArmGroup.rotation.z = -0.75 + Math.sin(t * 6) * 0.14;
        rightArmGroup.rotation.x = -0.65;
        leftArmGroup.rotation.z = 0.14;
      } else if (st === 'happy') {
        root.position.y = Math.abs(Math.sin(t * 5.5)) * 0.09;
        headGroup.rotation.z = Math.sin(t * 6) * 0.1;
        jawGroup.rotation.x = 0.12;
        leftArmGroup.rotation.z = 0.45 + Math.sin(t * 6) * 0.15;
        rightArmGroup.rotation.z = -0.45 - Math.sin(t * 6) * 0.15;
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
      badgeTex.dispose();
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
