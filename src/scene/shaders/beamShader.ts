import * as THREE from 'three';

export const BeamShader = {
  uniforms: {
    uHpbwRad: { value: (90 * Math.PI) / 180 },
    uRangeM: { value: 60.0 },
    uColorCenter: { value: new THREE.Color('#38BDF8') }, // Bright Cyan/Sky
    uColorEdge: { value: new THREE.Color('#1E40AF') }, // Deep Translucent Blue
    uOpacity: { value: 0.35 },
  },
  vertexShader: `
    varying vec3 vLocalPos;
    varying vec3 vNormal;
    varying vec2 vUv;

    void main() {
      vLocalPos = position;
      vNormal = normalize(normalMatrix * normal);
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uHpbwRad;
    uniform float uRangeM;
    uniform vec3 uColorCenter;
    uniform vec3 uColorEdge;
    uniform float uOpacity;

    varying vec3 vLocalPos;
    varying vec3 vNormal;
    varying vec2 vUv;

    void main() {
      // Calculate angular deviation from boresight (+Z) in local space
      float dist = length(vLocalPos);
      if (dist < 0.05) {
        discard;
      }

      float horizAngle = atan(vLocalPos.x, vLocalPos.z);
      float theta3Db = uHpbwRad * 0.5;

      // Gaussian power pattern falloff
      float u = horizAngle / max(theta3Db, 0.001);
      float patternFactor = exp(-0.693147 * (u * u));

      // Range gradient: slight falloff towards maximum range
      float rNorm = clamp(dist / max(uRangeM, 1.0), 0.0, 1.0);
      float rangeFactor = 1.0 - 0.4 * rNorm;

      // Interpolate color from center to edge
      vec3 color = mix(uColorEdge, uColorCenter, patternFactor);

      // Edge rim enhancement
      float fresnel = 0.4 + 0.6 * abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
      float alpha = uOpacity * patternFactor * rangeFactor * fresnel;

      gl_FragColor = vec4(color, clamp(alpha, 0.04, 0.7));
    }
  `,
};
