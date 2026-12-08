'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Generates a crisp procedural digital instrument cluster texture (speedometer,
 * drive mode, and Lagos -> Ibadan route indicator) for the 3D cockpit dash.
 */
function createClusterTexture(): {
  texture: THREE.CanvasTexture;
  update: (speedKmh: number, elapsed: number) => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const update = (speedKmh: number, elapsed: number) => {
    ctx.fillStyle = '#07080c';
    ctx.fillRect(0, 0, 512, 192);

    // Subtle glass rim
    ctx.strokeStyle = 'rgba(250, 172, 24, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 504, 184);

    // Left dial: Speedometer arc
    const cx1 = 128;
    const cy1 = 104;
    ctx.beginPath();
    ctx.arc(cx1, cy1, 62, Math.PI * 0.78, Math.PI * 2.22);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 8;
    ctx.stroke();

    const pct = Math.min(1, Math.max(0, speedKmh / 160));
    ctx.beginPath();
    ctx.arc(cx1, cy1, 62, Math.PI * 0.78, Math.PI * (0.78 + pct * 1.44));
    ctx.strokeStyle = '#FAAC18';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(Math.round(speedKmh).toString(), cx1, cy1 + 10);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '500 13px system-ui, sans-serif';
    ctx.fillText('KM/H', cx1, cy1 + 32);

    // Center navigation highway guide
    ctx.strokeStyle = 'rgba(250, 172, 24, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(226, 150);
    ctx.lineTo(246, 54);
    ctx.moveTo(286, 150);
    ctx.lineTo(266, 54);
    ctx.stroke();

    // Animated center lane chevron
    const pulse = (elapsed * 40) % 24;
    ctx.strokeStyle = '#FAAC18';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(248, 128 - pulse);
    ctx.lineTo(256, 118 - pulse);
    ctx.lineTo(264, 128 - pulse);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('LAGOS - IBADAN', 256, 36);
    ctx.fillStyle = '#FAAC18';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText('CRUISE ACTIVE', 256, 172);

    // Right dial: Cabin comfort & battery/range
    const cx2 = 384;
    const cy2 = 104;
    ctx.beginPath();
    ctx.arc(cx2, cy2, 62, Math.PI * 0.78, Math.PI * 2.22);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx2, cy2, 62, Math.PI * 0.78, Math.PI * 1.98);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 32px system-ui, sans-serif';
    ctx.fillText('21°C', cx2, cy2 + 8);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '500 13px system-ui, sans-serif';
    ctx.fillText('CABIN', cx2, cy2 + 30);

    texture.needsUpdate = true;
  };

  update(98, 0);
  return { texture, update };
}

/**
 * Generates the official White Wheels gold emblem on a dark brushed metallic
 * steering wheel center cap.
 */
function createEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0d0e13';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle metallic ring
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(250, 172, 24, 0.55)';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Official White Wheels chevron shield scaled into 256x256
  ctx.save();
  ctx.translate(128, 128);
  ctx.scale(0.24, 0.24);
  ctx.translate(-540, -540);
  ctx.fillStyle = '#FAAC18';

  const polys = [
    [840, 406.73, 722.16, 846.45, 623.58, 789.53, 741.43, 349.81],
    [647.97, 486.27, 618.5, 596.18, 540.03, 550.86, 461.5, 596.2, 432.04, 486.27, 540, 423.95],
    [603.78, 651.15, 574.31, 761.08, 540.03, 741.28, 505.69, 761.11, 476.22, 651.15, 540, 614.34],
    [456.42, 789.56, 357.84, 846.47, 240, 406.73, 338.57, 349.81],
    [692.15, 321.37, 662.69, 431.29, 540, 360.46, 417.31, 431.29, 387.85, 321.37, 540, 233.53],
  ];

  for (const pts of polys) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) {
      ctx.lineTo(pts[i], pts[i + 1]);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a subtle textured wet-asphalt roughness/albedo canvas for realistic road reflections.
 */
function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#111218';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain + damp tire-track reflection streaks
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = 14 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgb(${shade},${shade},${shade + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Polished tire tracks (slightly brighter specular sheen)
  const tracks = [110, 170, 342, 402];
  for (const tx of tracks) {
    const grad = ctx.createLinearGradient(tx - 24, 0, tx + 24, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, 'rgba(255, 210, 130, 0.06)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(tx - 24, 0, 48, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 28);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates soft volumetric headlight beam gradient texture.
 */
function createBeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 490, 12, 128, 280, 260);
  grad.addColorStop(0, 'rgba(255, 242, 210, 0.42)');
  grad.addColorStop(0.45, 'rgba(250, 172, 24, 0.12)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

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

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.08, 260);
    camera.position.set(0, 1.32, 0.42);
    camera.lookAt(0, 1.06, -32);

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
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    // HDRI Studio / Environment reflections for metallic cockpit trim & wet asphalt
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.45;

    // Theme-aware atmosphere (Twilight Night vs Golden-Hour Sunset)
    const fog = new THREE.FogExp2('#08080c', 0.0155);
    scene.fog = fog;
    scene.background = new THREE.Color('#07070b');

    const applyThemeAtmosphere = () => {
      const isLight = document.documentElement.classList.contains('light');
      if (isLight) {
        scene.background = new THREE.Color('#19171e');
        fog.color.set('#1c1820');
        fog.density = 0.0125;
      } else {
        scene.background = new THREE.Color('#07070b');
        fog.color.set('#08080c');
        fog.density = 0.0155;
      }
    };
    applyThemeAtmosphere();
    const themeObserver = new MutationObserver(applyThemeAtmosphere);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // Lighting
    const ambientLight = new THREE.AmbientLight('#252a38', 1.2);
    scene.add(ambientLight);

    const horizonLight = new THREE.DirectionalLight('#ffba38', 2.2);
    horizonLight.position.set(0, 14, -100);
    scene.add(horizonLight);

    // Warm golden ambient light glowing inside the cabin
    const cabinGlow = new THREE.PointLight('#FAAC18', 2.6, 5.2);
    cabinGlow.position.set(0, 0.96, -0.5);
    scene.add(cabinGlow);

    const clusterLight = new THREE.PointLight('#fff0d1', 1.2, 2.2);
    clusterLight.position.set(-0.52, 0.88, -0.68);
    scene.add(clusterLight);

    // Headlight spotlights illuminating the wet highway ahead
    const leftHeadlight = new THREE.SpotLight('#fff5de', 28, 70, Math.PI / 4.5, 0.65, 1.35);
    leftHeadlight.position.set(-0.88, 0.72, -1.2);
    leftHeadlight.target.position.set(-1.3, 0, -34);
    scene.add(leftHeadlight, leftHeadlight.target);

    const rightHeadlight = new THREE.SpotLight('#fff5de', 28, 70, Math.PI / 4.5, 0.65, 1.35);
    rightHeadlight.position.set(0.88, 0.72, -1.2);
    rightHeadlight.target.position.set(1.3, 0, -34);
    scene.add(rightHeadlight, rightHeadlight.target);

    // ==========================
    // 1. WET REFLECTIVE HIGHWAY
    // ==========================
    const roadGroup = new THREE.Group();
    scene.add(roadGroup);

    const asphaltTex = createAsphaltTexture();
    const roadMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      color: '#181a22',
      roughness: 0.24,
      metalness: 0.52,
    });
    const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(18, 240), roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0, -110);
    roadGroup.add(roadMesh);

    // Volumetric headlight cones projected on the road
    const beamTex = createBeamTexture();
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const leftBeam = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 26), beamMat);
    leftBeam.rotation.x = -Math.PI / 2;
    leftBeam.position.set(-1.3, 0.03, -15);
    const rightBeam = leftBeam.clone();
    rightBeam.position.x = 1.3;
    roadGroup.add(leftBeam, rightBeam);

    // Outer shoulder ground
    const groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 240),
      new THREE.MeshStandardMaterial({ color: '#07070a', roughness: 0.92, metalness: 0.08 })
    );
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.set(0, -0.02, -110);
    roadGroup.add(groundMesh);

    // Continuous gold highway shoulder lines + concrete guardrails
    const edgeLineGeo = new THREE.PlaneGeometry(0.14, 240);
    const edgeLineMat = new THREE.MeshBasicMaterial({
      color: '#FAAC18',
      transparent: true,
      opacity: 0.6,
    });
    const leftEdge = new THREE.Mesh(edgeLineGeo, edgeLineMat);
    leftEdge.rotation.x = -Math.PI / 2;
    leftEdge.position.set(-5.9, 0.015, -110);
    const rightEdge = leftEdge.clone();
    rightEdge.position.x = 5.9;
    roadGroup.add(leftEdge, rightEdge);

    // Guardrail metallic barriers on both sides
    const barrierMat = new THREE.MeshStandardMaterial({
      color: '#1b1d26',
      metalness: 0.72,
      roughness: 0.35,
    });
    const leftBarrier = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 240), barrierMat);
    leftBarrier.position.set(-6.6, 0.34, -110);
    const rightBarrier = leftBarrier.clone();
    rightBarrier.position.x = 6.6;
    roadGroup.add(leftBarrier, rightBarrier);

    // Dashed glowing center & lane markers
    const dashGeo = new THREE.PlaneGeometry(0.14, 3.4);
    const centerDashMat = new THREE.MeshBasicMaterial({
      color: '#ffbe3d',
      transparent: true,
      opacity: 0.92,
    });
    const sideDashMat = new THREE.MeshBasicMaterial({
      color: '#e5e7eb',
      transparent: true,
      opacity: 0.35,
    });

    const dashes: THREE.Mesh[] = [];
    const dashSpacing = 9;
    const dashCount = 26;
    for (let i = 0; i < dashCount; i++) {
      const z = -i * dashSpacing;
      const cDash = new THREE.Mesh(dashGeo, centerDashMat);
      cDash.rotation.x = -Math.PI / 2;
      cDash.position.set(0, 0.018, z);
      roadGroup.add(cDash);
      dashes.push(cDash);

      for (const lx of [-2.95, 2.95]) {
        const sDash = new THREE.Mesh(dashGeo, sideDashMat);
        sDash.rotation.x = -Math.PI / 2;
        sDash.position.set(lx, 0.018, z);
        roadGroup.add(sDash);
        dashes.push(sDash);
      }
    }

    // Sleek arched highway streetlamps with glowing bulbs + specular road pools
    const poles: THREE.Group[] = [];
    const poleMat = new THREE.MeshStandardMaterial({
      color: '#1d2029',
      metalness: 0.85,
      roughness: 0.25,
    });
    const lampMat = new THREE.MeshBasicMaterial({ color: '#ffd166' });
    const haloMat = new THREE.MeshBasicMaterial({
      color: '#FAAC18',
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const poleSpacing = 18;
    const poleCount = 13;
    for (let i = 0; i < poleCount; i++) {
      const z = -i * poleSpacing - 8;
      for (const side of [-1, 1]) {
        const g = new THREE.Group();
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 7.0, 10), poleMat);
        post.position.set(side * 7.0, 3.5, 0);
        g.add(post);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.07), poleMat);
        arm.position.set(side * 6.0, 6.92, 0);
        arm.rotation.z = side * -0.06;
        g.add(arm);

        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.09, 0.24), lampMat);
        bulb.position.set(side * 5.1, 6.82, 0);
        g.add(bulb);

        const halo = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 12), haloMat);
        halo.position.set(side * 5.1, 6.72, 0);
        g.add(halo);

        // Subtle reflective light pool on wet asphalt below each lamp
        const pool = new THREE.Mesh(
          new THREE.CircleGeometry(2.6, 16),
          new THREE.MeshBasicMaterial({
            color: '#FAAC18',
            transparent: true,
            opacity: 0.07,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(side * 4.5, 0.02, 0);
        g.add(pool);

        g.position.z = z;
        roadGroup.add(g);
        poles.push(g);
      }
    }

    // Distant traffic tail lights gliding ahead on the expressway
    const trafficCars: THREE.Group[] = [];
    const tailRedMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const tailGlowMat = new THREE.MeshBasicMaterial({
      color: '#ef4444',
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const trafficOffsets: [number, number][] = [
      [-1.55, -52],
      [1.55, -96],
      [-4.3, -128],
    ];
    for (const [tx, tz] of trafficOffsets) {
      const tGroup = new THREE.Group();
      for (const side of [-0.55, 0.55]) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.05), tailRedMat);
        tl.position.set(side, 0.72, 0);
        tGroup.add(tl);

        const tg = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), tailGlowMat);
        tg.position.set(side, 0.72, 0);
        tGroup.add(tg);
      }
      tGroup.position.set(tx, 0, tz);
      roadGroup.add(tGroup);
      trafficCars.push(tGroup);
    }

    // Distant golden twilight horizon glow + Lagos/Ibadan skyline silhouette
    const horizonCanvas = document.createElement('canvas');
    horizonCanvas.width = 512;
    horizonCanvas.height = 160;
    const hCtx = horizonCanvas.getContext('2d');
    if (hCtx) {
      const grad = hCtx.createRadialGradient(256, 160, 14, 256, 160, 260);
      grad.addColorStop(0, 'rgba(250, 172, 24, 0.55)');
      grad.addColorStop(0.42, 'rgba(250, 130, 20, 0.18)');
      grad.addColorStop(1, 'rgba(7, 7, 11, 0)');
      hCtx.fillStyle = grad;
      hCtx.fillRect(0, 0, 512, 160);
    }
    const horizonTex = new THREE.CanvasTexture(horizonCanvas);
    const horizonMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(165, 34),
      new THREE.MeshBasicMaterial({
        map: horizonTex,
        transparent: true,
        depthWrite: false,
      })
    );
    horizonMesh.position.set(0, 11.5, -148);
    scene.add(horizonMesh);

    // Distant skyline buildings silhouette
    const skylineMat = new THREE.MeshBasicMaterial({ color: '#09090e' });
    const skylineGroup = new THREE.Group();
    for (let i = 0; i < 28; i++) {
      const bw = 2.4 + Math.random() * 4.5;
      const bh = 3 + Math.random() * 13;
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 2), skylineMat);
      bldg.position.set(-68 + i * 5.1, bh / 2, -144);
      skylineGroup.add(bldg);
    }
    scene.add(skylineGroup);

    // ==========================
    // 2. LUXURY CABIN COCKPIT
    // ==========================
    const cabinGroup = new THREE.Group();
    scene.add(cabinGroup);

    const leatherMat = new THREE.MeshStandardMaterial({
      color: '#101218',
      roughness: 0.62,
      metalness: 0.18,
    });

    const brushedMetalMat = new THREE.MeshStandardMaterial({
      color: '#3c4252',
      roughness: 0.25,
      metalness: 0.92,
    });

    const ambientGoldMat = new THREE.MeshBasicMaterial({ color: '#FAAC18' });

    // Sculpted curved panoramic dashboard cowl
    const dashCowlGeo = new THREE.CylinderGeometry(
      2.42,
      2.58,
      0.38,
      56,
      1,
      false,
      -Math.PI * 0.44,
      Math.PI * 0.88
    );
    const dashMesh = new THREE.Mesh(dashCowlGeo, leatherMat);
    dashMesh.rotation.y = Math.PI;
    dashMesh.position.set(0, 0.62, 1.02);
    cabinGroup.add(dashMesh);

    // Continuous ambient gold fiber-optic cabin strip along dashboard
    const stripMesh = new THREE.Mesh(
      new THREE.TorusGeometry(2.39, 0.009, 10, 72, Math.PI * 0.78),
      ambientGoldMat
    );
    stripMesh.rotation.x = Math.PI / 2;
    stripMesh.rotation.z = Math.PI + Math.PI * 0.11;
    stripMesh.position.set(0, 0.812, 1.02);
    cabinGroup.add(stripMesh);

    // Sculpted driver instrument binnacle hood + live animated Digital Cluster Screen
    const binnacle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.39, 0.36, 28, 1, false, 0, Math.PI),
      leatherMat
    );
    binnacle.rotation.z = Math.PI / 2;
    binnacle.rotation.y = Math.PI / 2;
    binnacle.position.set(-0.56, 0.82, -0.82);
    cabinGroup.add(binnacle);

    const cluster = createClusterTexture();
    const clusterScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.2),
      new THREE.MeshBasicMaterial({ map: cluster.texture })
    );
    clusterScreen.position.set(-0.56, 0.89, -0.72);
    clusterScreen.rotation.x = -0.14;
    cabinGroup.add(clusterScreen);

    // Center floating infotainment glass screen
    const infoBezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.22, 0.025),
      brushedMetalMat
    );
    infoBezel.position.set(0.06, 0.91, -0.84);
    infoBezel.rotation.x = -0.12;
    cabinGroup.add(infoBezel);

    const infoGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.47, 0.19),
      new THREE.MeshStandardMaterial({
        color: '#090b10',
        emissive: '#FAAC18',
        emissiveIntensity: 0.08,
        roughness: 0.1,
        metalness: 0.5,
      })
    );
    infoGlass.position.set(0.06, 0.91, -0.826);
    infoGlass.rotation.x = -0.12;
    cabinGroup.add(infoGlass);

    // Sculpted 3-spoke Luxury Steering Wheel with official White Wheels Center Emblem
    const wheelGroup = new THREE.Group();
    const wheelRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.024, 18, 48),
      leatherMat
    );
    wheelGroup.add(wheelRim);

    // Gold 12-o'clock top-center ring marker
    const topMarker = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.0255, 12, 14, 0.14),
      ambientGoldMat
    );
    topMarker.rotation.z = Math.PI / 2 - 0.07;
    wheelGroup.add(topMarker);

    // 3 Brushed Aluminum Spokes (left, right, bottom)
    const leftSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.018), brushedMetalMat);
    leftSpoke.position.set(-0.12, -0.02, -0.005);
    leftSpoke.rotation.z = 0.12;
    const rightSpoke = leftSpoke.clone();
    rightSpoke.position.x = 0.12;
    rightSpoke.rotation.z = -0.12;
    const bottomSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.18, 0.018), brushedMetalMat);
    bottomSpoke.position.set(0, -0.13, -0.005);
    wheelGroup.add(leftSpoke, rightSpoke, bottomSpoke);

    // Center horn pad with White Wheels emblem
    const emblemTex = createEmblemTexture();
    const hornPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.078, 0.082, 0.038, 28),
      leatherMat
    );
    hornPad.rotation.x = Math.PI / 2;
    wheelGroup.add(hornPad);

    const emblemCap = new THREE.Mesh(
      new THREE.CircleGeometry(0.056, 28),
      new THREE.MeshBasicMaterial({ map: emblemTex })
    );
    emblemCap.position.set(0, 0, 0.021);
    wheelGroup.add(emblemCap);

    wheelGroup.position.set(-0.56, 0.72, -0.42);
    wheelGroup.rotation.x = -0.22;
    cabinGroup.add(wheelGroup);

    // Sculpted Left & Right A-Pillars + Headliner + Rearview Mirror
    const pillarGeo = new THREE.CylinderGeometry(0.06, 0.075, 1.72, 12);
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

    const headliner = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.14, 0.65), leatherMat);
    headliner.position.set(0, 2.24, -0.42);
    cabinGroup.add(headliner);

    const mirrorStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10),
      brushedMetalMat
    );
    mirrorStem.position.set(0, 2.1, -0.62);
    const mirrorBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.032), leatherMat);
    mirrorBody.position.set(0, 2.01, -0.64);
    cabinGroup.add(mirrorStem, mirrorBody);

    // ==========================
    // 3. INTERACTIVE PARALLAX & ANIMATION LOOP
    // ==========================
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = (e.clientY / window.innerHeight) * 2 - 1;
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

    let animId = 0;
    const clock = new THREE.Clock();
    let clusterTick = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      currX += (targetX - currX) * 0.055;
      currY += (targetY - currY) * 0.055;

      camera.position.x = currX * 0.14;
      camera.position.y =
        1.32 - currY * 0.05 + (prefersReducedMotion ? 0 : Math.sin(elapsed * 2.4) * 0.0035);
      camera.lookAt(currX * 1.45, 1.06 - currY * 0.42, -32);

      if (!prefersReducedMotion) {
        const speed = 28;
        const dz = speed * delta;

        // Scroll wet asphalt texture smoothly
        asphaltTex.offset.y -= delta * 2.8;

        const totalDashLen = dashCount * dashSpacing;
        for (const dash of dashes) {
          dash.position.z += dz;
          if (dash.position.z > 4) dash.position.z -= totalDashLen;
        }

        const totalPoleLen = poleCount * poleSpacing;
        for (const pole of poles) {
          pole.position.z += dz;
          if (pole.position.z > 6) pole.position.z -= totalPoleLen;
        }

        // Slowly overtake distant highway traffic
        for (const car of trafficCars) {
          car.position.z += dz * 0.18;
          if (car.position.z > -8) car.position.z = -142;
        }

        // Responsive steering wheel angle
        wheelGroup.rotation.z = Math.sin(elapsed * 0.65) * 0.032 - currX * 0.09;

        // Update digital speedometer canvas ~10fps for crisp zero-jank HUD
        clusterTick += delta;
        if (clusterTick > 0.1) {
          clusterTick = 0;
          const displaySpeed = 98 + Math.sin(elapsed * 0.4) * 4;
          cluster.update(displaySpeed, elapsed);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      envTex.dispose();
      pmrem.dispose();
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
