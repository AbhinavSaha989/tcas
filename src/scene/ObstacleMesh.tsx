import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { TargetEvaluation, DEFAULT_ANTENNA_MOUNT } from '../engine';

interface ObstacleMeshProps {
  evaluation: TargetEvaluation;
  isSelected: boolean;
  onSelect: (id: string) => void;
  trainZ: number;
  displayRangeM?: number;
}

export const ObstacleMesh: React.FC<ObstacleMeshProps> = ({
  evaluation,
  isSelected,
  onSelect,
  trainZ,
  displayRangeM = 200,
}) => {
  // Distance Culling Optimization:
  // If target is beyond display range or passed far behind the train, skip rendering entirely
  const isFarAway = evaluation.rangeM > displayRangeM + 25 || evaluation.relativePos.z < -20;
  if (isFarAway && !isSelected) {
    return null;
  }
  // Antenna world position: train position + antenna mount offset
  const antennaWorld = useMemo(() => {
    return new THREE.Vector3(
      DEFAULT_ANTENNA_MOUNT.x,
      DEFAULT_ANTENNA_MOUNT.y,
      trainZ + DEFAULT_ANTENNA_MOUNT.z
    );
  }, [trainZ]);

  // World coordinates of target
  // target relativePos = targetWorld - antennaWorld
  const targetWorld = useMemo(() => {
    return new THREE.Vector3(
      antennaWorld.x + evaluation.relativePos.x,
      antennaWorld.y + evaluation.relativePos.y,
      antennaWorld.z + evaluation.relativePos.z
    );
  }, [antennaWorld, evaluation.relativePos]);

  // State styling configuration
  const stateConfig = useMemo(() => {
    switch (evaluation.state) {
      case 'detected':
        return {
          color: '#10B981', // Emerald Green
          emissive: '#059669',
          label: 'Detected',
          badgeClass: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/80',
          icon: '✓',
          losColor: '#10B981',
        };
      case 'below_threshold':
        return {
          color: '#F59E0B', // Amber
          emissive: '#D97706',
          label: 'Below threshold',
          badgeClass: 'bg-amber-950/90 text-amber-300 border-amber-500/80',
          icon: '!',
          losColor: '#F59E0B',
        };
      case 'outside_fov':
      default:
        return {
          color: '#EF4444', // Red
          emissive: '#DC2626',
          label: 'Outside FOV',
          badgeClass: 'bg-rose-950/90 text-rose-300 border-rose-500/80',
          icon: '✕',
          losColor: '#EF4444',
        };
    }
  }, [evaluation.state]);

  // Line of sight ray object from antenna to target
  const losLine = useMemo(() => {
    const points = [antennaWorld, targetWorld];
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: stateConfig.losColor,
      linewidth: isSelected ? 2 : 1,
      transparent: true,
      opacity: isSelected ? 0.85 : 0.4,
    });
    return new THREE.Line(geom, mat);
  }, [antennaWorld, targetWorld, stateConfig.losColor, isSelected]);

  // Shape rendering based on obstacle kind
  const renderGeometry = () => {
    switch (evaluation.kind) {
      case 'large': // Container / large cargo box
        return <boxGeometry args={[2.0, 1.8, 2.0]} />;
      case 'small': // Barrel / trolley / smaller box
        return <cylinderGeometry args={[0.6, 0.6, 1.2, 16]} />;
      case 'low_rcs': // Small debris / low-profile plate
        return <dodecahedronGeometry args={[0.5]} />;
      default:
        return <boxGeometry args={[1.2, 1.2, 1.2]} />;
    }
  };

  return (
    <group name={`target-${evaluation.id}`}>
      {/* Physical Obstacle Mesh */}
      <mesh
        position={[targetWorld.x, targetWorld.y, targetWorld.z]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(evaluation.id);
        }}
        castShadow
        receiveShadow
      >
        {renderGeometry()}
        <meshStandardMaterial
          color={stateConfig.color}
          emissive={stateConfig.emissive}
          emissiveIntensity={isSelected ? 0.6 : 0.25}
          roughness={0.4}
          metalness={0.3}
        />
      </mesh>

      {/* Target Base Ground Ring / Shadow */}
      <mesh
        position={[targetWorld.x, 0.05, targetWorld.z]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.8, 1.1, 24]} />
        <meshBasicMaterial
          color={stateConfig.color}
          transparent
          opacity={isSelected ? 0.9 : 0.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Selection Bounding Wireframe Ring */}
      {isSelected && (
        <mesh position={[targetWorld.x, targetWorld.y, targetWorld.z]}>
          <sphereGeometry args={[1.6, 16, 16]} />
          <meshBasicMaterial color="#38BDF8" wireframe transparent opacity={0.4} />
        </mesh>
      )}

      {/* Line of Sight Ray (always visible when selected or detected) */}
      {(isSelected || evaluation.state === 'detected') && (
        <primitive object={losLine} />
      )}

      {/* Floating Accessible HTML Readout Badge */}
      <Html
        position={[targetWorld.x, targetWorld.y + 1.4, targetWorld.z]}
        center
        distanceFactor={24}
      >
        <div
          onClick={(e) => {
            e.stopPropagation();
            onSelect(evaluation.id);
          }}
          className={`cursor-pointer px-2 py-1 rounded-md border text-xs font-mono font-medium shadow-xl flex items-center gap-1.5 whitespace-nowrap transition-all ${
            stateConfig.badgeClass
          } ${isSelected ? 'ring-2 ring-cyan-400 scale-105' : 'hover:scale-105'}`}
        >
          <span className="font-bold">{stateConfig.icon}</span>
          <span className="font-semibold">{evaluation.name}:</span>
          <span>{stateConfig.label}</span>
          <span className="text-[10px] opacity-75">
            ({evaluation.rangeM.toFixed(1)}m, {evaluation.azimuthDeg > 0 ? '+' : ''}
            {evaluation.azimuthDeg.toFixed(1)}°)
          </span>
        </div>
      </Html>
    </group>
  );
};
