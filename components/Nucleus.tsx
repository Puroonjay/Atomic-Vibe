import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Vector3 } from 'three';
import { COLORS, NUCLEON_SIZE } from '../constants';

interface NucleusProps {
  protons: number;
  neutrons: number;
}

const Nucleus: React.FC<NucleusProps> = ({ protons, neutrons }) => {
  const groupRef = useRef<Group>(null);

  // Procedurally generate positions for nucleons in a tight sphere
  const particles = useMemo(() => {
    const items: { type: 'proton' | 'neutron'; position: [number, number, number] }[] = [];
    const total = protons + neutrons;
    
    // Golden Angle approximation for sphere packing
    const phi = Math.PI * (3 - Math.sqrt(5)); 

    for (let i = 0; i < total; i++) {
      let y, radius, theta;
      
      // CRITICAL FIX: Handle single particle case (Hydrogen) to avoid division by zero
      if (total === 1) {
        y = 0;
        radius = 0;
        theta = 0;
      } else {
        y = 1 - (i / (total - 1)) * 2; // y goes from 1 to -1
        radius = Math.sqrt(1 - y * y); // Radius at y
        theta = phi * i; // Golden angle increment
      }

      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;
      
      // Jitter for natural look
      const jitter = 0.1;
      const jX = (Math.random() - 0.5) * jitter;
      const jY = (Math.random() - 0.5) * jitter;
      const jZ = (Math.random() - 0.5) * jitter;

      // Assign type strictly based on count to ensure exact numbers
      const type = i < protons ? 'proton' : 'neutron';
      
      // Scale positions to fit visual size
      const scale = 0.8; 
      items.push({
        type,
        position: [x * scale + jX, y * scale + jY, z * scale + jZ],
      });
    }
    
    // Shuffle strictly to mix colors
    return items.sort(() => Math.random() - 0.5);
  }, [protons, neutrons]);

  useFrame((state) => {
    if (groupRef.current) {
      // Gentle breathing animation
      const t = state.clock.getElapsedTime();
      const scale = 1 + Math.sin(t * 1.5) * 0.05;
      groupRef.current.scale.set(scale, scale, scale);
      
      // Slow rotation of nucleus itself
      groupRef.current.rotation.y = Math.sin(t * 0.2) * 0.2;
      groupRef.current.rotation.z = Math.cos(t * 0.1) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {particles.map((p, i) => (
        <mesh key={i} position={p.position}>
          <sphereGeometry args={[NUCLEON_SIZE, 32, 32]} />
          <meshStandardMaterial
            color={p.type === 'proton' ? COLORS.proton : COLORS.neutron}
            emissive={p.type === 'proton' ? COLORS.proton : COLORS.neutron}
            emissiveIntensity={0.5}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
      ))}
      {/* Glow Sprite for the whole core */}
      <pointLight distance={5} intensity={2} color="#ffffff" />
    </group>
  );
};

export default Nucleus;