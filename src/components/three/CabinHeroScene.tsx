'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Full-bleed Three.js 3D in-vehicle cockpit perspective.
 * Places the viewer inside a luxury White Wheels cabin looking out through
 * the panoramic windshield onto a twilight highway with rushing golden
 * streetlamps, ambient dashboard lighting, sculpted A-pillars, and subtle
 * head-tracking pointer parallax.
 */
export function CabinHeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Scene & twilight atmospheric fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070709');
    scene.fog = new THREE.FogExp2('#09080b', 0.018);

    // Camera positioned at passenger/driver eye level inside cabin
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 220);
    camera.position.set(0, 1.32, 0.4);
    camera.lookAt(0, 1.08, -30);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight('#1f222e', 1.4);
    scene.add(ambientLight);

    // Warm golden horizon glow light
    const horizonLight = new THREE.DirectionalLight('#ffaa00', 1.6);
    horizonLight.position.set(0, 12, -90);
    scene.add(horizonLight);

    // Subtle interior cabin gold accent light
    const cabinGlow = new THREE.PointLight('#faac18', 2.4, 5.5);
    cabinGlow.position.set(0, 0.92, -0.55);
    scene.add(cabinGlow);

    // Headlight cones illuminating the road ahead
    const leftHeadlight = new THREE.SpotLight('#fff4dc', 18, 55, Math.PI / 5, 0.65, 1.5);
    leftHeadlight.position.set(-0.85, 0.72, -1.2);
    leftHeadlight.target.position.set(-1.4, 0, -28);
    scene.add(leftHeadlight, leftHeadlight.target);

    const rightHeadlight = new THREE.SpotLight('#fff4dc', 18, 55, Math.PI / 5, 0.65, 1.5);
    rightHeadlight.position.set(0.85, 0.72, -1.2);
    rightHeadlight.target.position.set(1.4, 0, -28);
    scene.add(rightHeadlight, rightHeadlight.target);

    // ==========================
    // 1. HIGHWAY ENVIRONMENT
    // ==========================
    const roadGroup = new THREE.Group();
    scene.add(roadGroup);

    // Asphalt highway surface
    const roadGeo = new THREE.PlaneGeometry(18, 220);
    const roadMat = new THREE.MeshStandardMaterial({
      color: '#101014',
      roughness: 0.42,
      metalness: 0.28,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0, -100);
    roadGroup.add(roadMesh);

    // Outer shoulder ground
    const groundGeo = new THREE.PlaneGeometry(240, 220);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#08080a',
      roughness: 0.9,
      metalness: 0.05,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.set(0, -0.02, -100);
    roadGroup.add(groundMesh);

    // Continuous edge highway lines (subtle warm reflection)
    const edgeLineGeo = new THREE.PlaneGeometry(0.12, 220);
    const edgeLineMat = new THREE.MeshBasicMaterial({
      color: '#faac18',
      transparent: true,
      opacity: 0.42,
    });
    const leftEdge = new THREE.Mesh(edgeLineGeo, edgeLineMat);
    leftEdge.rotation.x = -Math.PI / 2;
    leftEdge.position.set(-5.8, 0.01, -100);
    const rightEdge = leftEdge.clone();
    rightEdge.position.x = 5.8;
    roadGroup.add(leftEdge, rightEdge);

    // Dashed glowing center & lane markers
    const dashGeo = new THREE.PlaneGeometry(0.14, 3.2);
    const centerDashMat = new THREE.MeshBasicMaterial({
      color: '#ffba26',
      transparent: true,
      opacity: 0.85,
    });
    const sideDashMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.28,
    });

    const dashes: THREE.Mesh[] = [];
    const dashSpacing = 9;
    const dashCount = 24;

    for (let i = 0; i < dashCount; i++) {
      const z = -i * dashSpacing;
      const centerDash = new THREE.Mesh(dashGeo, centerDashMat);
      centerDash.rotation.x = -Math.PI / 2;
      centerDash.position.set(0, 0.012, z);
      roadGroup.add(centerDash);
      dashes.push(centerDash);

      const leftLane = new THREE.Mesh(dashGeo, sideDashMat);
      leftLane.rotation.x = -Math.PI / 2;
      leftLane.position.set(-2.9, 0.012, z);
      roadGroup.add(leftLane);
      dashes.push(leftLane);

      const rightLane = new THREE.Mesh(dashGeo, sideDashMat);
      rightLane.rotation.x = -Math.PI / 2;
      rightLane.position.set(2.9, 0.012, z);
      roadGroup.add(rightLane);
      dashes.push(rightLane);
    }

    // Highway light poles + warm golden lamps
    const poles: THREE.Group[] = [];
    const poleMat = new THREE.MeshStandardMaterial({
      color: '#1b1c22',
      metalness: 0.7,
      roughness: 0.35,
    });
    const lampMat = new THREE.MeshBasicMaterial({ color: '#ffbe3d' });
    const lampHaloMat = new THREE.MeshBasicMaterial({
      color: '#ffaa00',
      transparent: true,
      opacity: 0.22,
    });

    const poleSpacing = 18;
    const poleCount = 12;

    for (let i = 0; i < poleCount; i++) {
      const z = -i * poleSpacing - 6;
      for (const side of [-1, 1]) {
        const poleGroup = new THREE.Group();
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6.8, 8), poleMat);
        post.position.set(side * 6.8, 3.4, 0);
        poleGroup.add(post);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 0.07), poleMat);
        arm.position.set(side * 5.9, 6.75, 0);
        poleGroup.add(arm);

        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.09, 0.22), lampMat);
        bulb.position.set(side * 5.15, 6.68, 0);
        poleGroup.add(bulb);

        const halo = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 10), lampHaloMat);
        halo.position.set(side * 5.15, 6.6, 0);
        poleGroup.add(halo);

        poleGroup.position.z = z;
        roadGroup.add(poleGroup);
        poles.push(poleGroup);
      }
    }

    // Distant warm horizon glow disc + skyline silhouette
    const horizonGeo = new THREE.PlaneGeometry(140, 26);
    const horizonCanvas = document.createElement('canvas');
    horizonCanvas.width = 512;
    horizonCanvas.height = 128;
    const hCtx = horizonCanvas.getContext('2d');
    if (hCtx) {
      const grad = hCtx.createRadialGradient(256, 128, 10, 256, 128, 256);
      grad.addColorStop(0, 'rgba(250, 172, 24, 0.45)');
      grad.addColorStop(0.45, 'rgba(250, 140, 20, 0.14)');
      grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
      hCtx.fillStyle = grad;
      hCtx.fillRect(0, 0, 512, 128);
    }
    const horizonTex = new THREE.CanvasTexture(horizonCanvas);
    const horizonMesh = new THREE.Mesh(
      horizonGeo,
      new THREE.MeshBasicMaterial({
        map: horizonTex,
        transparent: true,
        depthWrite: false,
      })
    );
    horizonMesh.position.set(0, 8.5, -135);
    scene.add(horizonMesh);

    // Subtle speed light streaks (ambient passing air/night bokeh)
    const streakCount = 48;
    const streakPositions = new Float32Array(streakCount * 3);
    for (let i = 0; i < streakCount; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      streakPositions[i * 3] = side * (6 + Math.random() * 14);
      streakPositions[i * 3 + 1] = 0.6 + Math.random() * 8;
      streakPositions[i * 3 + 2] = -Math.random() * 140;
    }
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
    const streakMat = new THREE.PointsMaterial({
      color: '#ffca57',
      size: 0.22,
      transparent: true,
      opacity: 0.45,
    });
    const streaks = new THREE.Points(streakGeo, streakMat);
    scene.add(streaks);

    // ==========================
    // 2. LUXURY CABIN COCKPIT
    // ==========================
    const cabinGroup = new THREE.Group();
    scene.add(cabinGroup);

    const leatherMat = new THREE.MeshStandardMaterial({
      color: '#0e0f12',
      roughness: 0.72,
      metalness: 0.12,
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: '#1b1d23',
      roughness: 0.35,
      metalness: 0.75,
    });

    const ambientGoldStripMat = new THREE.MeshBasicMaterial({
      color: '#faac18',
    });

    // Sculpted dashboard top cowl (curved panoramic sweep)
    const dashCowlGeo = new THREE.CylinderGeometry(2.4, 2.55, 0.36, 48, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
    const dashMesh = new THREE.Mesh(dashCowlGeo, leatherMat);
    dashMesh.rotation.y = Math.PI;
    dashMesh.position.set(0, 0.62, 1.02);
    cabinGroup.add(dashMesh);

    // Subtle ambient gold light piping along dashboard edge
    const stripGeo = new THREE.TorusGeometry(2.38, 0.008, 8, 64, Math.PI * 0.74);
    const stripMesh = new THREE.Mesh(stripGeo, ambientGoldStripMat);
    stripMesh.rotation.x = Math.PI / 2;
    stripMesh.rotation.z = Math.PI + Math.PI * 0.13;
    stripMesh.position.set(0, 0.805, 1.02);
    cabinGroup.add(stripMesh);

    // Driver side instrument binnacle hood (left side)
    const binnacleGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.34, 24, 1, false, 0, Math.PI);
    const binnacle = new THREE.Mesh(binnacleGeo, leatherMat);
    binnacle.rotation.z = Math.PI / 2;
    binnacle.rotation.y = Math.PI / 2;
    binnacle.position.set(-0.56, 0.82, -0.82);
    cabinGroup.add(binnacle);

    // Steering wheel upper rim peeking into view on left
    const wheelGroup = new THREE.Group();
    const wheelRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.022, 14, 42),
      leatherMat
    );
    wheelGroup.add(wheelRim);

    const wheelAccent = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.0235, 10, 12, 0.16),
      ambientGoldStripMat
    );
    wheelAccent.rotation.z = Math.PI / 2 - 0.08;
    wheelGroup.add(wheelAccent);

    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.04, 20), trimMat);
    wheelHub.rotation.x = Math.PI / 2;
    wheelGroup.add(wheelHub);

    wheelGroup.position.set(-0.56, 0.72, -0.44);
    wheelGroup.rotation.x = -0.22;
    cabinGroup.add(wheelGroup);

    // Left & Right A-pillars framing the windshield
    const pillarGeo = new THREE.BoxGeometry(0.11, 1.65, 0.13);
    const leftPillar = new THREE.Mesh(pillarGeo, leatherMat);
    leftPillar.position.set(-1.38, 1.48, -0.78);
    leftPillar.rotation.z = -0.26;
    leftPillar.rotation.x = 0.34;
    cabinGroup.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, leatherMat);
    rightPillar.position.set(1.38, 1.48, -0.78);
    rightPillar.rotation.z = 0.26;
    rightPillar.rotation.x = 0.34;
    cabinGroup.add(rightPillar);

    // Roof headliner visor across very top edge
    const headliner = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.6), leatherMat);
    headliner.position.set(0, 2.22, -0.42);
    cabinGroup.add(headliner);

    // Rearview mirror silhouette centered high
    const mirrorStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), trimMat);
    mirrorStem.position.set(0, 2.09, -0.62);
    const mirrorBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.03), trimMat);
    mirrorBody.position.set(0, 2.0, -0.64);
    cabinGroup.add(mirrorStem, mirrorBody);

    // ==========================
    // 3. INTERACTIVE PARALLAX & LOOP
    // ==========================
    let targetPointerX = 0;
    let targetPointerY = 0;
    let currentPointerX = 0;
    let currentPointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetPointerX = nx;
      targetPointerY = ny;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    let animationFrameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smooth pointer parallax inside cabin
      currentPointerX += (targetPointerX - currentPointerX) * 0.05;
      currentPointerY += (targetPointerY - currentPointerY) * 0.05;

      camera.position.x = currentPointerX * 0.14;
      camera.position.y = 1.32 - currentPointerY * 0.05 + (prefersReducedMotion ? 0 : Math.sin(elapsed * 2.2) * 0.004);
      camera.lookAt(currentPointerX * 1.4, 1.06 - currentPointerY * 0.45, -30);

      if (!prefersReducedMotion) {
        const speed = 26; // smooth highway cruise
        const dz = speed * delta;

        // Scroll lane dashes
        const totalDashLen = dashCount * dashSpacing;
        for (const dash of dashes) {
          dash.position.z += dz;
          if (dash.position.z > 4) {
            dash.position.z -= totalDashLen;
          }
        }

        // Scroll highway light poles
        const totalPoleLen = poleCount * poleSpacing;
        for (const pole of poles) {
          pole.position.z += dz;
          if (pole.position.z > 6) {
            pole.position.z -= totalPoleLen;
          }
        }

        // Scroll bokeh light streaks
        const posAttr = streakGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < streakCount; i++) {
          let z = posAttr.getZ(i) + dz * 1.15;
          if (z > 2) z = -135 - Math.random() * 15;
          posAttr.setZ(i, z);
        }
        posAttr.needsUpdate = true;

        // Gentle road micro-steering response
        wheelGroup.rotation.z = Math.sin(elapsed * 0.7) * 0.035 - currentPointerX * 0.08;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('pointermove', handlePointerMove);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 h-full w-full overflow-hidden"
      aria-hidden="true"
    />
  );
}
