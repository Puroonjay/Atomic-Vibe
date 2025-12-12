import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Vector3 } from 'three';
import { Trail } from '@react-three/drei';
import { ViewMode, ElectronProps } from '../types';
import { COLORS, SHELL_SPACING, ELECTRON_SIZE } from '../constants';

const Electron: React.FC<ElectronProps> = ({ viewMode, shellIndex, electronIndex, totalInShell, speed }) => {
  const meshRef = useRef<Mesh>(null);
  
  // Random orbital parameters for Quantum Cloud mode
  const randomParams = useMemo(() => {
    return {
      xOffset: Math.random() * 100,
      yOffset: Math.random() * 100,
      zOffset: Math.random() * 100,
      xMult: 0.5 + Math.random(),
      yMult: 0.5 + Math.random(),
      zMult: 0.5 + Math.random(),
      radiusVar: 0.8 + Math.random() * 0.4, // Variance in cloud radius
      rotAxis: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()
    };
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;

    const t = state.clock.getElapsedTime() * speed;
    const targetPos = new Vector3();

    // 1. Calculate Target Position based on Mode
    if (viewMode === ViewMode.BOHR) {
      // Planar Orbit (XZ plane)
      const radius = (shellIndex + 1) * SHELL_SPACING * 0.8; // Tighter rings
      const angle = (electronIndex / totalInShell) * Math.PI * 2 + t; // Even spacing + rotation
      
      targetPos.set(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      );

    } else {
      // Quantum Cloud (Chaotic 3D)
      // Use Lissajous-like curves for chaotic but contained movement
      const r = (shellIndex + 2) * SHELL_SPACING * 0.6 * randomParams.radiusVar;
      
      const x = Math.sin(t * randomParams.xMult + randomParams.xOffset);
      const y = Math.cos(t * randomParams.yMult + randomParams.yOffset);
      const z = Math.sin(t * randomParams.zMult + randomParams.zOffset);
      
      targetPos.set(x * r, y * r, z * r);
      
      // Apply an extra rotation to ensure they aren't axis-aligned
      targetPos.applyAxisAngle(randomParams.rotAxis, t * 0.2);
    }

    // 2. Smoothly Interpolate current position to target (Lerp)
    // This creates the "transition" effect when mode changes
    meshRef.current.position.lerp(targetPos, 0.08);
  });

  return (
    <Trail
      width={2.5}
      length={12}
      color={COLORS.trail}
      attenuation={(t) => t * t}
    >
      <mesh ref={meshRef}>
        <sphereGeometry args={[ELECTRON_SIZE, 16, 16]} />
        <meshBasicMaterial color={COLORS.electron} toneMapped={false} />
        <pointLight color={COLORS.electron} intensity={1} distance={3} decay={2} />
      </mesh>
    </Trail>
  );
};

export default Electron;