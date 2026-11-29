import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

interface RailwayTrackProps {
  displayRangeM: number;
  trainZ?: number;
}

export const RailwayTrack: React.FC<RailwayTrackProps> = ({
  displayRangeM,
  trainZ = 0,
}) => {
  const sleeperSpacing = 0.6;
  const trackLength = Math.max(displayRangeM + 60, 120);
  const sleeperCount = Math.floor(trackLength / sleeperSpacing);

  // Snap track offset to sleeper spacing so ties never jitter while moving
  const trackOffsetZ = Math.floor(trainZ / sleeperSpacing) * sleeperSpacing;

  // Instanced sleeper transforms
  const sleeperMesh = useMemo(() => {
    const geom = new THREE.BoxGeometry(2.6, 0.14, 0.24);
    const mat = new THREE.MeshStandardMaterial({
      color: '#334155', // Concrete / dark treated timber sleeper
      roughness: 0.85,
      metalness: 0.1,
    });
    const inst = new THREE.InstancedMesh(geom, mat, sleeperCount);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < sleeperCount; i++) {
      const z = i * sleeperSpacing - 15; // Start slightly behind train at z=0
      dummy.position.set(0, 0.07, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    return inst;
  }, [sleeperCount]);

  // Distance marker intervals (every 25m)
  const markers = useMemo(() => {
    const list: number[] = [];
    for (let d = 25; d <= displayRangeM; d += 25) {
      list.push(d);
    }
    return list;
  }, [displayRangeM]);

  const railGauge = 1.435; // Standard gauge in metres
  const halfGauge = railGauge / 2;

  return (
    <group name="railway-environment" position={[0, 0, trackOffsetZ]}>
      {/* Ballast bed (trapezoidal crushed stone base) */}
      <mesh position={[0, -0.05, (trackLength - 30) / 2]} receiveShadow>
        <boxGeometry args={[3.6, 0.2, trackLength + 20]} />
        <meshStandardMaterial color="#1E293B" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Sleepers (Instanced for high performance) */}
      <primitive object={sleeperMesh} receiveShadow />

      {/* Left Rail */}
      <mesh position={[-halfGauge, 0.22, (trackLength - 30) / 2]}>
        <boxGeometry args={[0.07, 0.16, trackLength + 20]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Right Rail */}
      <mesh position={[halfGauge, 0.22, (trackLength - 30) / 2]}>
        <boxGeometry args={[0.07, 0.16, trackLength + 20]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Ground plane with subtle engineering grid */}
      <gridHelper
        args={[trackLength * 1.5, Math.floor(trackLength / 5), '#334155', '#1E293B']}
        position={[0, 0, trackLength / 2 - 10]}
      />

      {/* Metre Distance Markers along track */}
      {markers.map((dist) => (
        <group key={dist} position={[2.2, 0.3, dist]}>
          {/* Physical stake */}
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
          <mesh position={[0, 0.7, 0]}>
            <boxGeometry args={[0.4, 0.25, 0.05]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          {/* HTML label badge */}
          <Html position={[0, 0.7, 0.04]} center distanceFactor={25}>
            <div className="bg-slate-900/90 text-cyan-400 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border border-cyan-500/40 shadow">
              {dist}m
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
};
