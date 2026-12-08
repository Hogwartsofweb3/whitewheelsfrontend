'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useRouter } from 'next/navigation';
import { FLEET, type VehicleType } from '@/types/booking';
import { useBookingStore } from '@/store/booking';

type CameraMode = 'exterior' | 'cabin';

interface FleetShowroom3DProps {
  initialVehicle?: VehicleType;
}

function buildWheel(radius: number, width: number, tireMat: THREE.Material, rimMat: THREE.Material) {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 28), tireMat);
  tire.rotation.z = Math.PI / 2;
  wheel.add(tire);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.015, 18),
    rimMat
  );
  rim.rotation.z = Math.PI / 2;
  wheel.add(rim);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, width + 0.03, 12),
    new THREE.MeshStandardMaterial({ color: '#faac18', metalness: 0.8, roughness: 0.2 })
  );
  cap.rotation.z = Math.PI / 2;
  wheel.add(cap);

  return wheel;
}

function buildSeat(isActive: boolean) {
  const seatGroup = new THREE.Group();
  const seatMat = new THREE.MeshStandardMaterial({
    color: isActive ? '#3b2b10' : '#181a20',
    emissive: isActive ? '#faac18' : '#000000',
    emissiveIntensity: isActive ? 0.35 : 0,
    roughness: 0.65,
    metalness: 0.15,
  });

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.44), seatMat);
  cushion.position.set(0, 0.25, 0);
  seatGroup.add(cushion);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.11), seatMat);
  backrest.position.set(0, 0.54, 0.18);
  backrest.rotation.x = -0.12;
  seatGroup.add(backrest);

  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.09), seatMat);
  headrest.position.set(0, 0.86, 0.21);
  seatGroup.add(headrest);

  return seatGroup;
}

function createVehicleModel(
  type: VehicleType,
  occupiedSeats: number,
  cameraMode: CameraMode
): THREE.Group {
  const root = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: type === 'bike' ? '#262933' : '#2c313d',
    metalness: 0.78,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: cameraMode === 'cabin',
    opacity: cameraMode === 'cabin' ? 0.22 : 1,
  });

  const trimGoldMat = new THREE.MeshStandardMaterial({
    color: '#faac18',
    metalness: 0.78,
    roughness: 0.22,
    emissive: '#faac18',
    emissiveIntensity: 0.18,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#0e1420',
    metalness: 0.15,
    roughness: 0.05,
    transmission: 0.55,
    transparent: true,
    opacity: cameraMode === 'cabin' ? 0.18 : 0.72,
  });

  const tireMat = new THREE.MeshStandardMaterial({ color: '#0c0c0e', roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#8c92a0',
    metalness: 0.9,
    roughness: 0.18,
  });
  const headlightMat = new THREE.MeshBasicMaterial({ color: '#fff4d6' });
  const taillightMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
  const floorMat = new THREE.MeshStandardMaterial({ color: '#101116', roughness: 0.85 });

  if (type === 'car') {
    // Executive Sedan (4 passengers)
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.54, 4.65), bodyMat);
    lowerBody.position.set(0, 0.58, 0);
    root.add(lowerBody);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 1.35), bodyMat);
    hood.position.set(0, 0.88, -1.52);
    hood.rotation.x = 0.08;
    root.add(hood);

    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.52, 2.25), glassMat);
    cabinRoof.position.set(0, 1.12, 0.12);
    root.add(cabinRoof);

    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 1.72), bodyMat);
    roofCap.position.set(0, 1.39, 0.14);
    root.add(roofCap);

    // Gold signature side trim
    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 3.9), trimGoldMat);
    leftTrim.position.set(-0.945, 0.58, 0);
    const rightTrim = leftTrim.clone();
    rightTrim.position.x = 0.945;
    root.add(leftTrim, rightTrim);

    // Headlights & Taillights
    for (const side of [-0.64, 0.64]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.08), headlightMat);
      hl.position.set(side, 0.68, -2.33);
      root.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.08), taillightMat);
      tl.position.set(side, 0.7, 2.33);
      root.add(tl);
    }

    // 4 wheels
    const wheelCoords: [number, number][] = [
      [-0.92, -1.42],
      [0.92, -1.42],
      [-0.92, 1.42],
      [0.92, 1.42],
    ];
    for (const [wx, wz] of wheelCoords) {
      const w = buildWheel(0.35, 0.24, tireMat, rimMat);
      w.position.set(wx, 0.35, wz);
      root.add(w);
    }

    // Cabin interior floor + 4 sculpted seats
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 2.1), floorMat);
    cabinFloor.position.set(0, 0.42, 0.12);
    root.add(cabinFloor);

    const seatCoords: [number, number][] = [
      [-0.4, -0.35],
      [0.4, -0.35],
      [-0.4, 0.55],
      [0.4, 0.55],
    ];
    seatCoords.forEach(([sx, sz], idx) => {
      const seat = buildSeat(idx < occupiedSeats);
      seat.position.set(sx, 0.35, sz);
      root.add(seat);
    });
  } else if (type === 'bus_hiace' || type === 'bus_hiace_18') {
    // Toyota Hiace Group Bus (14-seater or 18-seater high-roof)
    const isHighRoof = type === 'bus_hiace_18';
    const bodyHeight = isHighRoof ? 0.92 : 0.82;
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.05, bodyHeight, 5.5), bodyMat);
    lowerBody.position.set(0, 0.82, 0);
    root.add(lowerBody);

    const upperCabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, isHighRoof ? 0.96 : 0.78, 5.15),
      glassMat
    );
    upperCabin.position.set(0, isHighRoof ? 1.72 : 1.58, 0.08);
    root.add(upperCabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.1, 5.1), bodyMat);
    roof.position.set(0, isHighRoof ? 2.22 : 1.99, 0.1);
    root.add(roof);

    // Gold beltline accent
    for (const side of [-1.03, 1.03]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 5.1), trimGoldMat);
      strip.position.set(side, 1.18, 0.04);
      root.add(strip);
    }

    // Headlights & Taillights
    for (const side of [-0.72, 0.72]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.08), headlightMat);
      hl.position.set(side, 0.76, -2.76);
      root.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.08), taillightMat);
      tl.position.set(side * 1.18, 1.02, 2.76);
      root.add(tl);
    }

    // Wheels
    const wheelCoords: [number, number][] = [
      [-1.0, -1.78],
      [1.0, -1.78],
      [-1.0, 1.72],
      [1.0, 1.72],
    ];
    for (const [wx, wz] of wheelCoords) {
      const w = buildWheel(0.39, 0.26, tireMat, rimMat);
      w.position.set(wx, 0.39, wz);
      root.add(w);
    }

    // Seats arranged in rows x 3 columns (14 or 18 seats)
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 4.7), floorMat);
    cabinFloor.position.set(0, 0.55, 0.12);
    root.add(cabinFloor);

    const maxSeats = isHighRoof ? 18 : 14;
    const rows = isHighRoof ? 6 : 5;
    let seatIdx = 0;
    const cols = [-0.62, -0.14, 0.58];
    for (let row = 0; row < rows; row++) {
      for (const cx of cols) {
        if (seatIdx >= maxSeats) break;
        const seat = buildSeat(seatIdx < occupiedSeats);
        seat.scale.setScalar(0.84);
        seat.position.set(cx, 0.5, -1.75 + row * 0.74);
        root.add(seat);
        seatIdx++;
      }
    }
  } else if (type === 'bus_coaster') {
    // Toyota Coaster Coach Bus (30 passengers)
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.0, 7.1), bodyMat);
    lowerBody.position.set(0, 0.96, 0);
    root.add(lowerBody);

    const upperCabin = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.98, 6.78), glassMat);
    upperCabin.position.set(0, 1.92, 0.05);
    root.add(upperCabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.12, 6.72), bodyMat);
    roof.position.set(0, 2.44, 0.06);
    root.add(roof);

    // AC pod on roof
    const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.2, 2.1), bodyMat);
    acPod.position.set(0, 2.58, -0.2);
    root.add(acPod);

    // Gold coach accent stripe
    for (const side of [-1.12, 1.12]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 6.6), trimGoldMat);
      strip.position.set(side, 1.38, 0.04);
      root.add(strip);
    }

    // Headlights & Taillights
    for (const side of [-0.78, 0.78]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.08), headlightMat);
      hl.position.set(side, 0.85, -3.56);
      root.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.08), taillightMat);
      tl.position.set(side * 1.12, 1.15, 3.56);
      root.add(tl);
    }

    // Wheels
    const wheelCoords: [number, number][] = [
      [-1.08, -2.28],
      [1.08, -2.28],
      [-1.08, 2.15],
      [1.08, 2.15],
    ];
    for (const [wx, wz] of wheelCoords) {
      const w = buildWheel(0.45, 0.28, tireMat, rimMat);
      w.position.set(wx, 0.45, wz);
      root.add(w);
    }

    // 30 Seats arranged cleanly (10 rows x 3 seats)
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 6.2), floorMat);
    cabinFloor.position.set(0, 0.65, 0.1);
    root.add(cabinFloor);

    let seatIdx = 0;
    const cols = [-0.68, -0.22, 0.62];
    for (let row = 0; row < 10; row++) {
      for (const cx of cols) {
        const seat = buildSeat(seatIdx < occupiedSeats);
        seat.scale.setScalar(0.78);
        seat.position.set(cx, 0.6, -2.55 + row * 0.58);
        root.add(seat);
        seatIdx++;
      }
    }
  } else {
    // Courier Dispatch Bike (1 secured escrow parcel box)
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 1.45), bodyMat);
    chassis.position.set(0, 0.72, 0.05);
    root.add(chassis);

    const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.62), trimGoldMat);
    fuelTank.position.set(0, 1.04, -0.24);
    fuelTank.rotation.x = 0.18;
    root.add(fuelTank);

    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 12), rimMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.24, -0.58);
    root.add(handlebar);

    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 10), rimMat);
    fork.position.set(0, 0.82, -0.74);
    fork.rotation.x = 0.34;
    root.add(fork);

    // Escrow Parcel Box on rear rack (gold bordered)
    const parcelBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.62), bodyMat);
    parcelBox.position.set(0, 1.18, 0.72);
    root.add(parcelBox);

    const parcelBand = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.07, 0.64), trimGoldMat);
    parcelBand.position.set(0, 1.26, 0.72);
    root.add(parcelBand);

    // Headlight & Taillight
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 18), headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(0, 1.1, -0.82);
    root.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.06), taillightMat);
    tl.position.set(0, 0.98, 1.04);
    root.add(tl);

    // 2 Wheels
    const frontWheel = buildWheel(0.38, 0.14, tireMat, rimMat);
    frontWheel.position.set(0, 0.38, -0.92);
    const rearWheel = buildWheel(0.38, 0.16, tireMat, rimMat);
    rearWheel.position.set(0, 0.38, 0.78);
    root.add(frontWheel, rearWheel);
  }

  return root;
}

export function FleetShowroom3D({ initialVehicle = 'car' }: FleetShowroom3DProps) {
  const router = useRouter();
  const setField = useBookingStore((s) => s.setField);

  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>(initialVehicle);
  const [cameraMode, setCameraMode] = useState<CameraMode>('exterior');
  const [groupSize, setGroupSize] = useState<number>(4);

  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const vehicleGroupRef = useRef<THREE.Group | null>(null);
  const targetCameraPos = useRef(new THREE.Vector3(4.6, 2.2, 5.2));
  const targetLookAt = useRef(new THREE.Vector3(0, 0.85, 0));
  const orbitRef = useRef({ theta: 0.72, phi: 1.22, dragging: false, lastX: 0, lastY: 0 });

  const currentFleetInfo = FLEET.find((f) => f.type === selectedVehicle) ?? FLEET[0];

  // Handle group size slider changes -> automatically match fleet vehicle
  const handleGroupSizeChange = (size: number) => {
    setGroupSize(size);
    if (size <= 4) {
      setSelectedVehicle('car');
    } else if (size <= 14) {
      setSelectedVehicle('bus_hiace');
    } else if (size <= 18) {
      setSelectedVehicle('bus_hiace_18');
    } else {
      setSelectedVehicle('bus_coaster');
    }
  };

  // Handle manual vehicle tab switch
  const handleSelectVehicle = (type: VehicleType) => {
    setSelectedVehicle(type);
    if (type === 'bike') {
      setCameraMode('exterior');
      setGroupSize(1);
    } else {
      const info = FLEET.find((f) => f.type === type);
      if (info && groupSize > info.maxCapacity) {
        setGroupSize(info.maxCapacity);
      } else if (type === 'bus_hiace' && groupSize <= 4) {
        setGroupSize(10);
      } else if (type === 'bus_hiace_18' && groupSize <= 14) {
        setGroupSize(16);
      } else if (type === 'bus_coaster' && groupSize <= 18) {
        setGroupSize(24);
      }
    }
  };

  // Launch booking wizard pre-populated with chosen vehicle & group size
  const handleReserveClick = () => {
    if (selectedVehicle === 'bike') {
      router.push('/courier');
      return;
    }
    setField('bookingType', 'ride');
    setField('groupSize', groupSize);
    setField('fleet', { [selectedVehicle]: 1 });
    router.push('/bookings/new');
  };

  // Initialize Three.js Showroom Stage
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#09090c');
    scene.fog = new THREE.FogExp2('#09090c', 0.04);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(4.6, 2.2, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    // Studio showroom lighting (overhead softbox + warm gold rim + cool key)
    const hemiLight = new THREE.HemisphereLight('#f8fafc', '#181a24', 1.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff6e8', 3.2);
    keyLight.position.set(6, 10, 6);
    scene.add(keyLight);

    const backKeyLight = new THREE.DirectionalLight('#dbeafe', 2.0);
    backKeyLight.position.set(-7, 7, 5);
    scene.add(backKeyLight);

    const rimGoldLight = new THREE.SpotLight('#faac18', 32, 28, Math.PI / 2.6, 0.6, 1.1);
    rimGoldLight.position.set(-5, 6.5, -6);
    scene.add(rimGoldLight);

    const fillLight = new THREE.PointLight('#ffbe3d', 6.0, 18);
    fillLight.position.set(5, 3, -5);
    scene.add(fillLight);

    // Overhead studio softbox strip reflected above vehicle
    const softbox = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 1.2),
      new THREE.MeshBasicMaterial({ color: '#fff8eb', transparent: true, opacity: 0.14, side: THREE.DoubleSide })
    );
    softbox.rotation.x = Math.PI / 2;
    softbox.position.set(0, 5.2, 0);
    scene.add(softbox);

    // Showroom circular turntable pedestal
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(14, 64),
      new THREE.MeshStandardMaterial({
        color: '#0c0d11',
        roughness: 0.25,
        metalness: 0.72,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const goldRing = new THREE.Mesh(
      new THREE.RingGeometry(3.85, 3.92, 72),
      new THREE.MeshBasicMaterial({
        color: '#faac18',
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    goldRing.rotation.x = -Math.PI / 2;
    goldRing.position.y = 0.008;
    scene.add(goldRing);

    // Interactive orbit pointer events
    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.dragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.dragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.theta -= dx * 0.007;
      orbitRef.current.phi = Math.max(0.65, Math.min(1.48, orbitRef.current.phi - dy * 0.005));
    };
    const onPointerUp = (e: PointerEvent) => {
      orbitRef.current.dragging = false;
      try {
        dom.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', onResize);

    const currentLookAt = new THREE.Vector3(0, 0.85, 0);
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (!orbitRef.current.dragging && !prefersReducedMotion) {
        orbitRef.current.theta += 0.0022;
      }

      const radius = targetCameraPos.current.length();
      // If exterior mode, orbit around center; if cabin mode, smoothly dolly inside
      const isInside = radius < 2.2;

      if (!isInside) {
        const t = orbitRef.current.theta;
        const p = orbitRef.current.phi;
        const desired = new THREE.Vector3(
          radius * Math.sin(p) * Math.sin(t),
          radius * Math.cos(p),
          radius * Math.sin(p) * Math.cos(t)
        );
        camera.position.lerp(desired, 0.07);
      } else {
        camera.position.lerp(targetCameraPos.current, 0.07);
      }

      currentLookAt.lerp(targetLookAt.current, 0.08);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  // Rebuild 3D vehicle geometry whenever selected vehicle, occupied seats, or camera mode changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (vehicleGroupRef.current) {
      scene.remove(vehicleGroupRef.current);
    }

    const model = createVehicleModel(selectedVehicle, groupSize, cameraMode);
    scene.add(model);
    vehicleGroupRef.current = model;

    // Set camera preset based on vehicle size & exterior/cabin mode
    if (cameraMode === 'cabin' && selectedVehicle !== 'bike') {
      if (selectedVehicle === 'car') {
        targetCameraPos.current.set(0.0, 1.12, 0.65);
        targetLookAt.current.set(0.0, 0.85, -1.6);
      } else if (selectedVehicle === 'bus_hiace' || selectedVehicle === 'bus_hiace_18') {
        targetCameraPos.current.set(0.18, 1.55, 1.5);
        targetLookAt.current.set(0.0, 1.1, -2.0);
      } else {
        targetCameraPos.current.set(0.22, 1.85, 2.0);
        targetLookAt.current.set(0.0, 1.35, -2.5);
      }
    } else {
      const dist =
        selectedVehicle === 'bus_coaster'
          ? 8.8
          : selectedVehicle === 'bus_hiace' || selectedVehicle === 'bus_hiace_18'
          ? 7.2
          : selectedVehicle === 'bike'
          ? 4.4
          : 6.0;
      targetCameraPos.current.set(dist * 0.65, dist * 0.34, dist * 0.68);
      targetLookAt.current.set(0, selectedVehicle === 'bus_coaster' ? 1.15 : 0.85, 0);
    }
  }, [selectedVehicle, groupSize, cameraMode]);

  return (
    <div className="space-y-8">
      {/* Top interactive bar: Connected segmented vehicle selector + camera mode toggle */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Select vehicle"
          className="inline-flex flex-wrap rounded-xl border border-white/10 bg-[#111216] p-1"
        >
          {FLEET.map((vehicle) => {
            const active = selectedVehicle === vehicle.type;
            return (
              <button
                key={vehicle.type}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => handleSelectVehicle(vehicle.type)}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
                  active
                    ? 'bg-[#FAAC18] text-black'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {vehicle.name}
              </button>
            );
          })}
        </div>

        {selectedVehicle !== 'bike' && (
          <div
            role="group"
            aria-label="Camera perspective"
            className="inline-flex self-start rounded-xl border border-white/10 bg-[#111216] p-1 lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setCameraMode('exterior')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                cameraMode === 'exterior'
                  ? 'bg-white/15 text-white'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Exterior view
            </button>
            <button
              type="button"
              onClick={() => setCameraMode('cabin')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                cameraMode === 'cabin'
                  ? 'bg-white/15 text-white'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Inside the cabin
            </button>
          </div>
        )}
      </div>

      {/* Main 3D Stage + Interactive Controls */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* 3D Canvas Viewport */}
        <div className="relative min-w-0 lg:col-span-8">
          <div
            ref={containerRef}
            className="h-[360px] w-full max-w-full cursor-grab overflow-hidden rounded-2xl border border-white/10 bg-[#09090c] active:cursor-grabbing sm:h-[460px]"
            aria-label={`Interactive 3D model of ${currentFleetInfo.name}`}
          />
          <p className="pointer-events-none absolute bottom-4 left-5 text-sm text-white/50">
            Drag to rotate 360 degrees
          </p>
        </div>

        {/* Details & Live Group-Size Seat Allocator */}
        <div className="flex flex-col justify-between space-y-8 lg:col-span-4">
          <div className="space-y-3">
            <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
              {currentFleetInfo.name}
            </h3>
            <p className="text-base leading-relaxed text-white/70">
              {currentFleetInfo.description}
            </p>
          </div>

          {/* Interactive Group Size Slider */}
          {selectedVehicle !== 'bike' ? (
            <div className="space-y-4 border-y border-white/10 py-6">
              <div className="flex items-baseline justify-between">
                <label htmlFor="group-size-slider" className="text-sm font-medium text-white/80">
                  Passengers in your group
                </label>
                <span className="font-display text-2xl font-bold tabular-nums text-[#FAAC18]">
                  {groupSize} / {currentFleetInfo.maxCapacity}
                </span>
              </div>
              <input
                id="group-size-slider"
                type="range"
                min={1}
                max={28}
                value={groupSize}
                onChange={(e) => handleGroupSizeChange(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#FAAC18]"
              />
              <p className="text-sm text-white/60">
                Slide to match your headcount. Occupied seats glow gold inside the cabin.
              </p>
            </div>
          ) : (
            <div className="space-y-2 border-y border-white/10 py-6">
              <p className="text-sm font-medium text-white/90">
                Escrow payment protection
              </p>
              <p className="text-sm leading-relaxed text-white/65">
                Full payment is held until your recipient confirms handoff with a private delivery code.
              </p>
            </div>
          )}

          {/* Single Primary CTA */}
          <div>
            <button
              type="button"
              onClick={handleReserveClick}
              className="w-full rounded-xl bg-[#FAAC18] px-6 py-4 text-base font-semibold text-black transition-colors duration-200 hover:bg-[#ffbe3d]"
            >
              {selectedVehicle === 'bike'
                ? 'Dispatch a parcel'
                : `Reserve ${currentFleetInfo.name}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
