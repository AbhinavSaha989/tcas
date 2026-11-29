import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { BeamShader } from './shaders/beamShader';

interface BeamVolumeProps {
  horizontalHpbwDeg: number;
  verticalHpbwDeg: number;
  detectionRangeM: number;
  showRadiationPattern: boolean;
  showDetectionRegion: boolean;
  showCenterline: boolean;
  showBoundaries: boolean;
}

export const BeamVolume: React.FC<BeamVolumeProps> = ({
  horizontalHpbwDeg,
  verticalHpbwDeg,
  detectionRangeM,
  showRadiationPattern,
  showDetectionRegion,
  showCenterline,
  showBoundaries,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);

  const effectiveRange = Math.max(detectionRangeM, 15);
  const hpbwRad = (horizontalHpbwDeg * Math.PI) / 180;
  const vertRad = (verticalHpbwDeg * Math.PI) / 180;

  // Build sector volume geometry
  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const segmentsH = 32;
    const segmentsV = 8;
    const r = effectiveRange;

    const vertices: number[] = [];
    const indices: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];

    // Origin vertex (antenna apex) at index 0
    vertices.push(0, 0, 0);
    normals.push(0, 0, -1);
    uvs.push(0.5, 0.5);

    const halfH = hpbwRad / 2;
    const halfV = vertRad / 2;

    // Create outer spherical cap arc
    for (let j = 0; j <= segmentsV; j++) {
      const vNorm = j / segmentsV;
      const phi = -halfV + vNorm * vertRad; // Elevation
      const cosPhi = Math.cos(phi);
      const sinPhi = Math.sin(phi);

      for (let i = 0; i <= segmentsH; i++) {
        const uNorm = i / segmentsH;
        const theta = -halfH + uNorm * hpbwRad; // Azimuth

        const x = r * cosPhi * Math.sin(theta);
        const y = r * sinPhi;
        const z = r * cosPhi * Math.cos(theta);

        vertices.push(x, y, z);
        const len = Math.sqrt(x * x + y * y + z * z) || 1;
        normals.push(x / len, y / len, z / len);
        uvs.push(uNorm, vNorm);
      }
    }

    const cols = segmentsH + 1;

    // Triangular fan from origin (index 0) to bottom edge
    for (let i = 0; i < segmentsH; i++) {
      const idx1 = 1 + i;
      const idx2 = 1 + i + 1;
      indices.push(0, idx1, idx2);
    }

    // Triangular fan from origin to top edge
    const topRowStart = 1 + segmentsV * cols;
    for (let i = 0; i < segmentsH; i++) {
      const idx1 = topRowStart + i;
      const idx2 = topRowStart + i + 1;
      indices.push(0, idx2, idx1);
    }

    // Side fan (left edge)
    for (let j = 0; j < segmentsV; j++) {
      const idx1 = 1 + j * cols;
      const idx2 = 1 + (j + 1) * cols;
      indices.push(0, idx2, idx1);
    }

    // Side fan (right edge)
    for (let j = 0; j < segmentsV; j++) {
      const idx1 = 1 + j * cols + segmentsH;
      const idx2 = 1 + (j + 1) * cols + segmentsH;
      indices.push(0, idx1, idx2);
    }

    // Outer spherical cap quads
    for (let j = 0; j < segmentsV; j++) {
      for (let i = 0; i < segmentsH; i++) {
        const a = 1 + j * cols + i;
        const b = 1 + j * cols + i + 1;
        const c = 1 + (j + 1) * cols + i;
        const d = 1 + (j + 1) * cols + i + 1;

        indices.push(a, b, d);
        indices.push(a, d, c);
      }
    }

    geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    return geom;
  }, [hpbwRad, vertRad, effectiveRange]);

  // Boresight centerline and boundary rays
  const linePoints = useMemo(() => {
    const r = effectiveRange;
    const halfH = hpbwRad / 2;

    // Centerline: from (0,0,0) to (0, 0, r)
    const center = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, r)];

    // Left boundary ray
    const leftX = r * Math.sin(-halfH);
    const leftZ = r * Math.cos(-halfH);
    const left = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(leftX, 0, leftZ)];

    // Right boundary ray
    const rightX = r * Math.sin(halfH);
    const rightZ = r * Math.cos(halfH);
    const right = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(rightX, 0, rightZ)];

    return { center, left, right };
  }, [effectiveRange, hpbwRad]);

  // Centerline geometry
  const centerGeom = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(linePoints.center);
  }, [linePoints.center]);

  const leftGeom = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(linePoints.left);
  }, [linePoints.left]);

  const rightGeom = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(linePoints.right);
  }, [linePoints.right]);

  // Three.js Line objects
  const centerLine = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({ color: '#38BDF8', linewidth: 2 });
    return new THREE.Line(centerGeom, mat);
  }, [centerGeom]);

  const leftLine = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({ color: '#60A5FA', transparent: true, opacity: 0.65 });
    return new THREE.Line(leftGeom, mat);
  }, [leftGeom]);

  const rightLine = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({ color: '#60A5FA', transparent: true, opacity: 0.65 });
    return new THREE.Line(rightGeom, mat);
  }, [rightGeom]);

  // Update uniforms smoothly in frame
  useFrame(() => {
    if (shaderMatRef.current) {
      shaderMatRef.current.uniforms.uHpbwRad.value = hpbwRad;
      shaderMatRef.current.uniforms.uRangeM.value = effectiveRange;
    }
  });

  return (
    <group name="radar-beam-volume">
      {/* Translucent smooth-gradient radiation volume */}
      {showRadiationPattern && (
        <mesh ref={meshRef} geometry={geometry}>
          <shaderMaterial
            ref={shaderMatRef}
            vertexShader={BeamShader.vertexShader}
            fragmentShader={BeamShader.fragmentShader}
            uniforms={{
              uHpbwRad: { value: hpbwRad },
              uRangeM: { value: effectiveRange },
              uColorCenter: { value: new THREE.Color('#38BDF8') },
              uColorEdge: { value: new THREE.Color('#0369A1') },
              uOpacity: { value: 0.38 },
            }}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Centerline (Boresight) */}
      {showCenterline && <primitive object={centerLine} />}

      {/* Beam Boundary Lines (HPBW edges) */}
      {showBoundaries && (
        <>
          <primitive object={leftLine} />
          <primitive object={rightLine} />
        </>
      )}
    </group>
  );
};
