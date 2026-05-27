"use client";

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import { RuntimeProvider } from '../contexts/RuntimeContext';
import { AvatarRig } from '../components/AvatarRig';
import { ControlPanel } from '../components/ControlPanel';

export default function Home() {
  const vrmUrl = process.env.NEXT_PUBLIC_VRM_URL || 'https://models.readyplayer.me/64b7df94eb6c1a82e75e6bc9.vrm';

  return (
    <main className="h-screen w-screen bg-gray-950 overflow-hidden relative">
      <RuntimeProvider>
        <Canvas camera={{ position: [0, 1.0, 1.5], fov: 35 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[1, 2, 3]} intensity={1.5} />
          
          <React.Suspense fallback={null}>
            <AvatarRig url={vrmUrl} />
            <Environment preset="city" />
          </React.Suspense>
          
          <OrbitControls 
            target={[0, 1.0, 0]}
            minDistance={0.5}
            maxDistance={5}
            enablePan={true}
          />
        </Canvas>
        
        <ControlPanel />
      </RuntimeProvider>
    </main>
  );
}
