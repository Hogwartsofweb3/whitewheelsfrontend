'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FLEET, type VehicleType } from '@/types/booking';
import { useBookingStore } from '@/store/booking';

type ViewMode = 'exterior' | 'cabin';

const VEHICLE_IMAGES: Record<VehicleType, string> = {
  car: '/images/fleet/camry.jpg',
  bus_hiace: '/images/fleet/hiace-14.jpg',
  bus_hiace_18: '/images/fleet/hiace-18.jpg',
  bus_coaster: '/images/fleet/coaster.jpg',
  bike: '/images/fleet/courier-bike.jpg',
};

const CABIN_LAYOUTS: Record<
  Exclude<VehicleType, 'bike'>,
  { rows: number[]; label: string }
> = {
  car: { rows: [2, 2], label: 'Executive 4-passenger leather cabin' },
  bus_hiace: { rows: [2, 3, 3, 3, 3], label: '14-passenger commuter cabin' },
  bus_hiace_18: { rows: [3, 3, 3, 3, 3, 3], label: '18-passenger high-roof cabin' },
  bus_coaster: { rows: [3, 3, 3, 3, 3, 3, 3, 3, 4], label: '28-passenger executive coach cabin' },
};

export function FleetShowroomReal() {
  const router = useRouter();
  const setField = useBookingStore((s) => s.setField);

  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>('car');
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [groupSize, setGroupSize] = useState<number>(4);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50 });

  const stageRef = useRef<HTMLDivElement>(null);
  const currentFleet = FLEET.find((f) => f.type === selectedVehicle) ?? FLEET[0];

  const handleGroupSizeChange = (size: number) => {
    setGroupSize(size);
    if (size <= 4) setSelectedVehicle('car');
    else if (size <= 14) setSelectedVehicle('bus_hiace');
    else if (size <= 18) setSelectedVehicle('bus_hiace_18');
    else setSelectedVehicle('bus_coaster');
  };

  const handleSelectVehicle = (type: VehicleType) => {
    setSelectedVehicle(type);
    if (type === 'bike') {
      setViewMode('exterior');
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

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      sx: px * 100,
      sy: py * 100,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, sx: 50, sy: 50 });
  };

  const cabinLayout =
    selectedVehicle !== 'bike' ? CABIN_LAYOUTS[selectedVehicle] : null;

  return (
    <div className="space-y-8">
      {/* Connected Segmented Vehicle Tabs + Exterior/Cabin View Switch */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Select vehicle"
          className="inline-flex flex-wrap rounded-xl border border-border bg-surface p-1"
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
                    ? 'bg-gold text-[#0B1220]'
                    : 'text-gray-400 hover:text-white'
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
            aria-label="Vehicle perspective"
            className="inline-flex self-start rounded-xl border border-border bg-surface p-1 lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setViewMode('exterior')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                viewMode === 'exterior'
                  ? 'bg-surface-raised text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Exterior view
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cabin')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                viewMode === 'cabin'
                  ? 'bg-surface-raised text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Inside the cabin
            </button>
          </div>
        )}
      </div>

      {/* Main Photorealistic 3D-Perspective Stage + Interactive Controls */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="min-w-0 lg:col-span-8">
          {viewMode === 'exterior' || !cabinLayout ? (
            <div
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              className="group relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-[#0B1220]"
              style={{ perspective: '1200px' }}
            >
              <div
                className="h-full w-full transition-transform duration-200 ease-out will-change-transform"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.03)`,
                }}
              >
                <img
                  key={selectedVehicle}
                  src={VEHICLE_IMAGES[selectedVehicle]}
                  alt={currentFleet.name}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Dynamic studio light sheen following pointer */}
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(circle at ${tilt.sx}% ${tilt.sy}%, rgba(250,172,24,0.14), transparent 55%)`,
                }}
                aria-hidden="true"
              />
            </div>
          ) : (
            /* Interactive Architectural Cabin Seat Layout */
            <div className="flex min-h-[340px] flex-col justify-between rounded-2xl border border-border bg-surface p-6 sm:min-h-[420px] sm:p-8">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <p className="font-display text-lg font-semibold text-white">
                    {cabinLayout.label}
                  </p>
                  <p className="text-sm text-gray-400">
                    Front windshield at left, occupied passenger seats highlighted in gold
                  </p>
                </div>
                <span className="font-display text-lg font-bold tabular-nums text-gold">
                  {groupSize} / {currentFleet.maxCapacity} seats
                </span>
              </div>

              {/* Cabin Chassis Blueprint */}
              <div className="my-6 overflow-x-auto">
                <div className="mx-auto flex min-w-[440px] items-center gap-4 rounded-3xl border border-border bg-surface-raised/60 px-6 py-6">
                  {/* Driver Seat */}
                  <div className="flex flex-col items-center justify-center border-r border-border pr-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-xs font-semibold text-gray-400">
                      Driver
                    </div>
                  </div>

                  {/* Passenger Seat Columns */}
                  <div className="flex flex-1 items-center justify-around gap-3">
                    {(() => {
                      let seatCounter = 0;
                      return cabinLayout.rows.map((seatsInRow, rowIdx) => (
                        <div key={rowIdx} className="flex flex-col gap-2">
                          {Array.from({ length: seatsInRow }).map((_, sIdx) => {
                            seatCounter += 1;
                            const occupied = seatCounter <= groupSize;
                            return (
                              <div
                                key={sIdx}
                                title={`Seat ${seatCounter}`}
                                className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-colors duration-200 ${
                                  occupied
                                    ? 'border-gold bg-gold text-[#0B1220]'
                                    : 'border-border bg-surface text-gray-400'
                                }`}
                              >
                                {seatCounter}
                              </div>
                            );
                          })}
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-400">
                Use the passenger slider to adjust your group size and watch seats allocate live.
              </p>
            </div>
          )}
        </div>

        {/* Details & Live Group-Size Seat Allocator */}
        <div className="flex flex-col justify-between space-y-8 lg:col-span-4">
          <div className="space-y-3">
            <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
              {currentFleet.name}
            </h3>
            <p className="text-base leading-relaxed text-gray-300">
              {currentFleet.description}
            </p>
          </div>

          {selectedVehicle !== 'bike' ? (
            <div className="space-y-4 border-y border-border py-6">
              <div className="flex items-baseline justify-between">
                <label htmlFor="group-size-slider" className="text-sm font-medium text-white">
                  Passengers in your group
                </label>
                <span className="font-display text-2xl font-bold tabular-nums text-gold">
                  {groupSize} / {currentFleet.maxCapacity}
                </span>
              </div>
              <input
                id="group-size-slider"
                type="range"
                min={1}
                max={28}
                value={groupSize}
                onChange={(e) => handleGroupSizeChange(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border accent-[#FAAC18]"
              />
              <p className="text-sm text-gray-400">
                Slide to match your headcount. Switch to Inside the cabin to preview seating.
              </p>
            </div>
          ) : (
            <div className="space-y-2 border-y border-border py-6">
              <p className="text-sm font-medium text-white">
                Escrow payment protection
              </p>
              <p className="text-sm leading-relaxed text-gray-400">
                Full payment is held until your recipient confirms handoff with a private delivery code.
              </p>
            </div>
          )}

          <div>
            <button
              type="button"
              onClick={handleReserveClick}
              className="w-full rounded-xl bg-gold px-6 py-4 text-base font-semibold text-[#0B1220] transition-colors duration-200 hover:bg-[#ffbe3d]"
            >
              {selectedVehicle === 'bike'
                ? 'Dispatch a parcel'
                : `Reserve ${currentFleet.name}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
