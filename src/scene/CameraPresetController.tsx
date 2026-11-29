import React, { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';

export type CameraPreset = 'three-quarter' | 'front' | 'top-down' | 'side';

interface CameraPresetControllerProps {
  preset: CameraPreset;
  controlsRef: React.RefObject<OrbitControlsImpl>;
  trainZ: number;
}

export const CameraPresetController: React.FC<CameraPresetControllerProps> = ({
  preset,
  controlsRef,
  trainZ,
}) => {
  const { camera } = useThree();
  const prevTrainZ = useRef<number>(trainZ);

  // Snap camera only when preset changes
  useEffect(() => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;

    switch (preset) {
      case 'three-quarter':
        // Default three-quarter view looking forward along track
        camera.position.set(16, 11, trainZ - 12);
        controls.target.set(0, 2, trainZ + 35);
        break;
      case 'front':
        // Head-on view looking directly down boresight
        camera.position.set(0, 4.5, trainZ - 14);
        controls.target.set(0, 2, trainZ + 50);
        break;
      case 'top-down':
        // Plan view over sensing volume
        camera.position.set(0, 75, trainZ + 40);
        controls.target.set(0, 0, trainZ + 40);
        break;
      case 'side':
        // Trackside profile view
        camera.position.set(38, 7, trainZ + 25);
        controls.target.set(0, 2, trainZ + 25);
        break;
    }

    camera.updateProjectionMatrix();
    controls.update();
    prevTrainZ.current = trainZ;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, camera, controlsRef]);

  // Translate camera & orbit target by trainZ delta so user retains free camera movement
  useEffect(() => {
    const deltaZ = trainZ - prevTrainZ.current;
    if (deltaZ === 0 || !controlsRef.current) return;

    camera.position.z += deltaZ;
    controlsRef.current.target.z += deltaZ;
    controlsRef.current.update();
    prevTrainZ.current = trainZ;
  }, [trainZ, camera, controlsRef]);

  return null;
};
