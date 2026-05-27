"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRM, VRMLoaderPlugin, VRMUtils, VRMExpressionPresetName } from '@pixiv/three-vrm';
import { useRuntime } from '../contexts/RuntimeContext';
import * as THREE from 'three';

interface AvatarRigProps {
  url: string;
}

// Maps our internal emotions to VRM preset names
const emotionMap: Record<string, VRMExpressionPresetName | string> = {
  neutral: VRMExpressionPresetName.Neutral,
  happy: VRMExpressionPresetName.Happy,
  angry: VRMExpressionPresetName.Angry,
  sad: VRMExpressionPresetName.Sad,
  relaxed: VRMExpressionPresetName.Relaxed,
  thinking: VRMExpressionPresetName.Neutral, // Handle "thinking" via animation or eyes
};

// Maps our internal visemes to VRM preset names
const visemeMap: Record<string, VRMExpressionPresetName | string> = {
  aa: VRMExpressionPresetName.Aa,
  ih: VRMExpressionPresetName.Ih,
  ou: VRMExpressionPresetName.Ou,
  ee: VRMExpressionPresetName.Ee,
  oh: VRMExpressionPresetName.Oh,
  neutral: VRMExpressionPresetName.Neutral,
};

export const AvatarRig: React.FC<AvatarRigProps> = ({ url }) => {
  const { state } = useRuntime();
  const [vrm, setVrm] = useState<VRM | null>(null);
  const { scene, camera } = useThree();
  
  // Ref for blink animation
  const blinkState = useRef({ nextBlinkTime: 0, isBlinking: false, blinkStartTime: 0 });
  const idleState = useRef({ time: 0 });

  useEffect(() => {
    let currentVrm: VRM | null = null;
    const loader = new GLTFLoader();
    
    loader.register((parser) => {
      return new VRMLoaderPlugin(parser);
    });

    loader.load(
      url,
      (gltf) => {
        const loadedVrm = gltf.userData.vrm;
        if (loadedVrm) {
          VRMUtils.removeUnnecessaryVertices(gltf.scene);
          VRMUtils.combineSkeletons(gltf.scene);
          
          // Face camera
          loadedVrm.scene.rotation.y = Math.PI; 
          
          setVrm(loadedVrm);
          currentVrm = loadedVrm;
          console.log('VRM loaded successfully!');
        }
      },
      (progress) => console.log('Loading model...', 100.0 * (progress.loaded / progress.total), '%'),
      (error) => console.error('Failed to load VRM', error)
    );

    return () => {
      if (currentVrm) {
        currentVrm.scene.removeFromParent();
        // VRM doesn't have a built-in .dispose() method on the root object
      }
    };
  }, [url, scene]);

  // Handle Expressions (Emotion + Viseme + Blink)
  useFrame((stateObj, delta) => {
    if (!vrm) return;

    // 1. Update VRM internal state (physics, etc)
    vrm.update(delta);

    // 2. Idle Animation (Breathing)
    idleState.current.time += delta;
    const breatheOffset = Math.sin(idleState.current.time * 2) * 0.01;
    vrm.scene.position.y = breatheOffset; // Keep at ground level

    // 3. Calculate target expressions
    const targetExpressions: Record<string, number> = {
      [VRMExpressionPresetName.Neutral]: 0,
      [VRMExpressionPresetName.Happy]: 0,
      [VRMExpressionPresetName.Angry]: 0,
      [VRMExpressionPresetName.Sad]: 0,
      [VRMExpressionPresetName.Relaxed]: 0,
      [VRMExpressionPresetName.Aa]: 0,
      [VRMExpressionPresetName.Ih]: 0,
      [VRMExpressionPresetName.Ou]: 0,
      [VRMExpressionPresetName.Ee]: 0,
      [VRMExpressionPresetName.Oh]: 0,
      [VRMExpressionPresetName.LookUp]: 0,
    };

    // Apply Emotion Targets
    if (state.emotion && state.emotion !== 'neutral' && state.emotion !== 'thinking') {
      const vrmEmotion = emotionMap[state.emotion];
      if (vrmEmotion) {
        targetExpressions[vrmEmotion as string] = 1.0;
      }
    }

    // Apply Viseme Targets
    if (state.viseme && state.viseme !== 'neutral') {
      const vrmViseme = visemeMap[state.viseme];
      if (vrmViseme) {
        targetExpressions[vrmViseme as string] = 1.0;
      }
    }

    // Thinking State Target
    if (state.isThinking) {
      targetExpressions[VRMExpressionPresetName.LookUp] = 0.5;
    }

    // 4. Smoothly interpolate all expressions towards targets
    Object.keys(targetExpressions).forEach((name) => {
      const targetVal = targetExpressions[name];
      const currentVal = vrm.expressionManager?.getValue(name) || 0;
      // Lerp factor (higher is faster). 15 * delta gives a nice natural speed.
      const lerpedVal = THREE.MathUtils.lerp(currentVal, targetVal, 15 * delta);
      vrm.expressionManager?.setValue(name, lerpedVal);
    });

    // 5. Blink Logic (Set directly for snappy blinks)
    const now = idleState.current.time;
    let blinkValue = 0;
    
    if (!blinkState.current.isBlinking && now > blinkState.current.nextBlinkTime) {
      blinkState.current.isBlinking = true;
      blinkState.current.blinkStartTime = now;
    }

    if (blinkState.current.isBlinking) {
      const blinkPhase = (now - blinkState.current.blinkStartTime) / 0.15; // 150ms blink
      if (blinkPhase >= 1) {
        blinkState.current.isBlinking = false;
        blinkState.current.nextBlinkTime = now + 2 + Math.random() * 4; // 2-6s between blinks
      } else {
        blinkValue = Math.sin(blinkPhase * Math.PI); // Smooth curve up and down
      }
    }
    vrm.expressionManager?.setValue(VRMExpressionPresetName.Blink, blinkValue);
    
    vrm.expressionManager?.update();
  });

  return vrm ? <primitive object={vrm.scene} /> : null;
};
