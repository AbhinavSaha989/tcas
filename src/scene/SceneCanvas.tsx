import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RailwayTrack } from './RailwayTrack';
import { Locomotive } from './Locomotive';
import { ObstacleMesh } from './ObstacleMesh';
import { BlindZoneOverlay } from './BlindZoneOverlay';
import { CameraPresetController, CameraPreset } from './CameraPresetController';
import {
  RadarConfig,
  TargetEvaluation,
  GridCell,
  TestGridConfig,
} from '../engine';

interface SceneCanvasProps {
  radar: RadarConfig;
  targetEvaluations: TargetEvaluation[];
  selectedTargetId: string | null;
  onSelectTarget: (id: string | null) => void;
  gridCells: GridCell[];
  testGridConfig: TestGridConfig;
  displayRangeM: number;
  boresightDetectionRangeM: number;
  // Controls & Playback
  isPlaying: boolean;
  trainSpeedMps: number;
  trainZ: number;
  onTrainPositionUpdate: (z: number) => void;
  cameraPreset: CameraPreset;
  // Toggles
  showRadiationPattern: boolean;
  showDetectionRegion: boolean;
  showBlindZones: boolean;
  showCenterline: boolean;
  showBoundaries: boolean;
  showAntennaAxes: boolean;
}

export const SceneCanvas: React.FC<SceneCanvasProps> = ({
  radar,
  targetEvaluations,
  selectedTargetId,
  onSelectTarget,
  gridCells,
  testGridConfig,
  displayRangeM,
  boresightDetectionRangeM,
  isPlaying,
  trainSpeedMps,
  trainZ,
  onTrainPositionUpdate,
  cameraPreset,
  showRadiationPattern,
  showDetectionRegion,
  showBlindZones,
  showCenterline,
  showBoundaries,
  showAntennaAxes,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);

  return (
    <div className="relative w-full h-full bg-slate-950 select-none overflow-hidden">
      <Canvas
        shadows
        camera={{ position: [16, 11, -12], fov: 50, near: 0.1, far: 800 }}
        onPointerDown={(e) => {
          // If clicked canvas background, deselect
          if (e.target === e.currentTarget) {
            onSelectTarget(null);
          }
        }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#070B14']} />
        <fog attach="fog" args={['#070B14', 120, 450]} />

        {/* Ambient & Directional Lighting */}
        <ambientLight intensity={0.55} />
        <directionalLight
          position={[25, 45, 20]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={250}
          shadow-camera-left={-40}
          shadow-camera-right={40}
          shadow-camera-top={40}
          shadow-camera-bottom={-40}
        />
        <directionalLight position={[-20, 20, -20]} intensity={0.3} color="#94A3B8" />

        {/* Camera Preset Controller */}
        <CameraPresetController
          preset={cameraPreset}
          controlsRef={controlsRef}
          trainZ={trainZ}
        />

        {/* Orbit Controls */}
        <OrbitControls
          ref={controlsRef}
          makeDefault
          maxDistance={350}
          minDistance={3}
          maxPolarAngle={Math.PI / 2 - 0.02} // Prevent camera going below ground
          dampingFactor={0.08}
          enableDamping
        />

        {/* Railway Environment (Track, ballast, sleepers, markers) */}
        <RailwayTrack displayRangeM={displayRangeM} trainZ={trainZ} />

        {/* Blind-Zone Ground-Grid Overlay */}
        <BlindZoneOverlay
          cells={gridCells}
          gridConfig={testGridConfig}
          showBlindZones={showBlindZones}
          trainZ={trainZ}
        />

        {/* Locomotive with rigid roof-mounted radar & beam volume */}
        <Locomotive
          isPlaying={isPlaying}
          speedMps={trainSpeedMps}
          trainZ={trainZ}
          onPositionUpdate={onTrainPositionUpdate}
          horizontalHpbwDeg={radar.horizontalHpbwDeg}
          verticalHpbwDeg={radar.verticalHpbwDeg}
          detectionRangeM={boresightDetectionRangeM}
          showRadiationPattern={showRadiationPattern}
          showDetectionRegion={showDetectionRegion}
          showCenterline={showCenterline}
          showBoundaries={showBoundaries}
          showAntennaAxes={showAntennaAxes}
        />

        {/* Obstacles & Targets with distance culling */}
        {targetEvaluations.map((evalResult) => (
          <ObstacleMesh
            key={evalResult.id}
            evaluation={evalResult}
            isSelected={selectedTargetId === evalResult.id}
            onSelect={onSelectTarget}
            trainZ={trainZ}
            displayRangeM={displayRangeM}
          />
        ))}
      </Canvas>
    </div>
  );
};
