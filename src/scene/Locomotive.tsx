import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { BeamVolume } from './BeamVolume';
import { DEFAULT_ANTENNA_MOUNT } from '../engine';

interface LocomotiveProps {
  isPlaying: boolean;
  speedMps: number;
  trainZ: number;
  onPositionUpdate?: (z: number) => void;
  horizontalHpbwDeg: number;
  verticalHpbwDeg: number;
  detectionRangeM: number;
  showRadiationPattern: boolean;
  showDetectionRegion: boolean;
  showCenterline: boolean;
  showBoundaries: boolean;
  showAntennaAxes: boolean;
}

export const Locomotive: React.FC<LocomotiveProps> = ({
  isPlaying,
  speedMps,
  trainZ,
  onPositionUpdate,
  horizontalHpbwDeg,
  verticalHpbwDeg,
  detectionRangeM,
  showRadiationPattern,
  showDetectionRegion,
  showCenterline,
  showBoundaries,
  showAntennaAxes,
}) => {
  const trainRef = useRef<THREE.Group>(null);
  const antennaOffset = DEFAULT_ANTENNA_MOUNT;
  const lastSyncTime = useRef(0);

  // Deterministic kinematics & rigid motion
  useFrame((state, delta) => {
    if (!trainRef.current) return;

    if (isPlaying) {
      // Clamped dt to prevent teleportation on tab switch
      const dt = Math.min(delta, 0.05);
      trainRef.current.position.z += speedMps * dt;

      // Throttle React state sync to ~15 Hz to keep 60 FPS rendering decoupled
      const now = state.clock.getElapsedTime();
      if (now - lastSyncTime.current > 0.066) {
        lastSyncTime.current = now;
        onPositionUpdate?.(trainRef.current.position.z);
      }
    } else {
      // Direct positioning when paused or reset
      trainRef.current.position.z = trainZ;
    }
  });

  return (
    <group ref={trainRef} name="locomotive">
      {/* Locomotive Main Body */}
      {/* Lower chassis / underframe */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.4, 11]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* Main cab / hood body */}
      <mesh position={[0, 2.1, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[2.7, 2.6, 9.5]} />
        <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* Streamlined Nose (tapering towards +Z forward) */}
      <mesh position={[0, 1.8, 4.6]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 2.0, 1.8]} />
        <meshStandardMaterial color="#0F172A" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Front Windshield (tilted forward cabin window) */}
      <mesh position={[0, 2.8, 3.8]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[2.3, 0.9, 0.1]} />
        <meshStandardMaterial
          color="#38BDF8"
          roughness={0.1}
          metalness={0.9}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Roof detailing & HVAC units */}
      <mesh position={[0, 3.55, -1.0]}>
        <boxGeometry args={[2.2, 0.3, 6.0]} />
        <meshStandardMaterial color="#475569" roughness={0.5} />
      </mesh>

      {/* Bogies / Wheels (front and rear) */}
      {[-3.2, 3.0].map((bogieZ) => (
        <group key={bogieZ} position={[0, 0.3, bogieZ]}>
          <mesh>
            <boxGeometry args={[2.2, 0.3, 2.4]} />
            <meshStandardMaterial color="#1E293B" metalness={0.8} />
          </mesh>
          {/* 4 Wheels */}
          {[-0.8, 0.8].map((wZ) =>
            [-1.0, 1.0].map((wX) => (
              <mesh
                key={`${wZ}-${wX}`}
                position={[wX, 0, wZ]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.42, 0.42, 0.15, 16]} />
                <meshStandardMaterial color="#64748B" metalness={0.85} roughness={0.2} />
              </mesh>
            ))
          )}
        </group>
      ))}

      {/* Front Headlights */}
      <mesh position={[-0.8, 1.5, 5.51]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
        <meshStandardMaterial color="#FEF08A" emissive="#FEF08A" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0.8, 1.5, 5.51]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
        <meshStandardMaterial color="#FEF08A" emissive="#FEF08A" emissiveIntensity={0.8} />
      </mesh>

      {/* RIGID RADAR ANTENNA MOUNT ON FRONT ROOF */}
      {/* Positioned exactly at DEFAULT_ANTENNA_MOUNT: [0, 3.5, 3.0] */}
      <group position={[antennaOffset.x, antennaOffset.y, antennaOffset.z]}>
        {/* Antenna Mounting Base / Stanchion */}
        <mesh position={[0, -0.15, 0]}>
          <boxGeometry args={[0.6, 0.3, 0.4]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>

        {/* Radar Radome Housing (Bright Cyan/White Accented) */}
        <mesh position={[0, 0.1, 0.1]}>
          <boxGeometry args={[0.5, 0.25, 0.2]} />
          <meshStandardMaterial
            color="#06B6D4" // Bright Cyan radome
            emissive="#0891B2"
            emissiveIntensity={0.3}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>

        {/* Antenna Radome Front Face (pointing forward +Z) */}
        <mesh position={[0, 0.1, 0.21]}>
          <planeGeometry args={[0.46, 0.22]} />
          <meshStandardMaterial
            color="#E0F2FE"
            emissive="#38BDF8"
            emissiveIntensity={0.6}
            roughness={0.2}
          />
        </mesh>

        {/* Local Coordinate Axes Helper at Antenna */}
        {showAntennaAxes && <axesHelper args={[2.5]} />}

        {/* Antenna Identifier Label */}
        <Html position={[0, 0.5, 0]} center distanceFactor={22}>
          <div className="bg-slate-900/95 text-cyan-300 font-mono text-[9px] px-2 py-0.5 rounded border border-cyan-500/60 shadow-lg whitespace-nowrap flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            77 GHz Radar Radome (Front-Roof)
          </div>
        </Html>

        {/* 3D BEAM VOLUME - RIGID CHILD OF ANTENNA */}
        <BeamVolume
          horizontalHpbwDeg={horizontalHpbwDeg}
          verticalHpbwDeg={verticalHpbwDeg}
          detectionRangeM={detectionRangeM}
          showRadiationPattern={showRadiationPattern}
          showDetectionRegion={showDetectionRegion}
          showCenterline={showCenterline}
          showBoundaries={showBoundaries}
        />
      </group>
    </group>
  );
};
