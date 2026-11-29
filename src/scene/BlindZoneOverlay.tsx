import React, { useMemo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GridCell, TestGridConfig } from '../engine';

interface BlindZoneOverlayProps {
  cells: GridCell[];
  gridConfig: TestGridConfig;
  showBlindZones: boolean;
  trainZ: number;
}

export const BlindZoneOverlay: React.FC<BlindZoneOverlayProps> = ({
  cells,
  gridConfig,
  showBlindZones,
  trainZ,
}) => {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const cellSize = gridConfig.gridStepM * 0.92;

  // We only render failed cells (blind zone) to keep GPU draw fast and crisp
  const failedCells = useMemo(() => {
    return cells.filter((c) => !c.isCovered);
  }, [cells]);

  const geometry = useMemo(() => {
    return new THREE.PlaneGeometry(cellSize, cellSize);
  }, [cellSize]);

  const material = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: '#EF4444', // Red blind zone
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }, []);

  // Update instance matrices in local coordinate space (cell.x, 0.04, cell.z)
  // This executes strictly when grid evaluations change, avoiding per-frame matrix thrashing
  useEffect(() => {
    if (!instancedRef.current) return;

    const dummy = new THREE.Object3D();
    const count = failedCells.length;

    for (let i = 0; i < count; i++) {
      const cell = failedCells[i];
      // Local coordinates relative to train: cell.x lateral, cell.z forward along track
      dummy.position.set(cell.x, 0.04, cell.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0); // Flat on ground plane
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      instancedRef.current.setMatrixAt(i, dummy.matrix);
    }

    instancedRef.current.count = count;
    instancedRef.current.instanceMatrix.needsUpdate = true;
  }, [failedCells]);

  // Keep overlay group rigidly anchored to train position on every frame
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.z = trainZ;
    }
  });

  if (!showBlindZones || failedCells.length === 0) return null;

  return (
    <group ref={groupRef} position={[0, 0, trainZ]}>
      {/*
        frustumCulled={false} prevents Three.js from discarding the overlay
        when the train travels down the track.
        Capacity is set to 2500 to handle all possible grid configurations safely.
      */}
      <instancedMesh
        ref={instancedRef}
        args={[geometry, material, 2500]}
        frustumCulled={false}
      />
    </group>
  );
};
