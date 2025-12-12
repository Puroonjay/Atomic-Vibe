import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { Mesh, Vector3 } from 'three';
import Nucleus from './Nucleus';
import Electron from './Electron';
import { ElementData, ViewMode } from '../types';
import { SHELL_SPACING } from '../constants';

interface AtomSceneProps {
  element: ElementData;
  viewMode: ViewMode;
}

// Camera Rig for breathing animation
const CameraRig = () => {
  useFrame((state) => {
    // Subtle sine wave movement on the Z axis
    const t = state.clock.elapsedTime;
    // We only want to offset the camera slightly, preserving the user's orbital position
    // OrbitControls controls the camera, so we can modify the camera's zoom/position lightly?
    // Actually, modifying camera.position directly fights with OrbitControls.
    // A better way is to wrap the entire scene content in a group and gently scale/rotate IT.
  });
  return null;
}

const SceneContent: React.FC<{ element: ElementData, viewMode: ViewMode }> = ({ element, viewMode }) => {
   const groupRef = useRef<any>(null);

   useFrame((state) => {
     if (groupRef.current) {
       const t = state.clock.elapsedTime;
       // Gentle breathing scale of the whole atom
       const scale = 1 + Math.sin(t * 0.5) * 0.02;
       groupRef.current.scale.set(scale, scale, scale);
       
       // Very slow floating rotation independent of OrbitControls
       groupRef.current.rotation.y = Math.sin(t * 0.1) * 0.1;
     }
   });

   const renderElectrons = () => {
    const electrons: React.ReactNode[] = [];
    element.configuration.forEach((count, shellIdx) => {
      for (let i = 0; i < count; i++) {
        electrons.push(
          <Electron
            key={`e-${shellIdx}-${i}`}
            viewMode={viewMode}
            shellIndex={shellIdx}
            electronIndex={i}
            totalInShell={count}
            speed={1 + (shellIdx * 0.15)} 
          />
        );
      }
    });
    return electrons;
  };

  const renderOrbits = () => {
     if (viewMode !== ViewMode.BOHR) return null;
     return element.configuration.map((_, i) => {
        const radius = (i + 1) * SHELL_SPACING * 0.8;
        return (
             <mesh key={`orbit-${i}`} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[radius, 0.03, 32, 100]} />
                <meshBasicMaterial color="#44aaff" opacity={0.15} transparent />
             </mesh>
        );
     });
  };

  return (
    <group ref={groupRef}>
        <Nucleus protons={element.atomicNumber} neutrons={element.neutrons} />
        {renderElectrons()}
        {renderOrbits()}
    </group>
  )
}

const AtomScene: React.FC<AtomSceneProps> = ({ element, viewMode }) => {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 6, 20], fov: 45 }}
      gl={{ antialias: false }}
    >
      <color attach="background" args={['#020205']} />
      
      <OrbitControls makeDefault autoRotate autoRotateSpeed={0.8} enablePan={false} maxDistance={60} minDistance={5} />

      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[20, 20, 20]} intensity={2} />
      <pointLight position={[-20, -20, -20]} intensity={1} color="#4d4dff" />

      {/* Content Wrapped for Idle Animation */}
      <SceneContent element={element} viewMode={viewMode} />

      {/* Environment */}
      <Stars radius={150} depth={50} count={8000} factor={4} saturation={0} fade speed={0.5} />
      <Sparkles count={200} scale={20} size={2} speed={0.2} opacity={0.4} color="#88ccff" />

      {/* Post Processing */}
      <EffectComposer enableNormalPass={false}>
        {/* Intensified Bloom for the energy look */}
        <Bloom luminanceThreshold={0.15} mipmapBlur intensity={2.5} radius={0.4} levels={8} />
        <Noise opacity={0.05} />
        <Vignette eskil={false} offset={0.1} darkness={1.0} />
      </EffectComposer>
    </Canvas>
  );
};

export default AtomScene;