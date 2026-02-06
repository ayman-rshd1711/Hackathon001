
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SGSLGloss } from '../types';

interface SGSLAvatarProps {
  glosses: SGSLGloss[];
  onComplete?: () => void;
}

const SGSLAvatar: React.FC<SGSLAvatarProps> = ({ glosses, onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    camera.position.set(0, 1.2, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(300, 300);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Materials
    const skinMat = new THREE.MeshPhongMaterial({ color: 0xffdbac }); // Humanoid skin tone
    const clothesMat = new THREE.MeshPhongMaterial({ color: 0x1e40af }); // Professional blue shirt

    // Humanoid Structure
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.2, 4, 16), clothesMat);
    body.position.y = 0;
    scene.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 32, 32), skinMat);
    head.position.y = 1.1;
    scene.add(head);

    // Arms with joints (Elbows)
    const createArm = (side: number) => {
      const group = new THREE.Group();
      group.position.set(side * 0.45, 0.6, 0);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.5, 4, 8), clothesMat);
      upperArm.position.y = -0.25;
      group.add(upperArm);

      const forearmGroup = new THREE.Group();
      forearmGroup.position.y = -0.5;
      
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.5, 4, 8), skinMat);
      forearm.position.y = -0.25;
      forearmGroup.add(forearm);

      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.05), skinMat);
      hand.position.y = -0.6;
      forearmGroup.add(hand);

      group.add(forearmGroup);
      return { group, forearmGroup, hand };
    };

    const leftArm = createArm(-1);
    const rightArm = createArm(1);
    scene.add(leftArm.group);
    scene.add(rightArm.group);

    // Lighting
    const sun = new THREE.DirectionalLight(0xffffff, 1);
    sun.position.set(5, 5, 5);
    scene.add(sun);
    scene.add(new THREE.AmbientLight(0x404040, 0.6));

    let currentGlossIndex = 0;
    let startTime = Date.now();

    const animate = () => {
      requestRef.current = requestAnimationFrame(animate);

      if (glosses.length > 0 && currentGlossIndex < glosses.length) {
        const current = glosses[currentGlossIndex];
        // Slow down the multiplier: dividing elapsed by a factor to make transitions smoother
        // Or simply interpreting 'duration' from API more generously
        const speedMultiplier = 0.5; // Half speed
        const elapsed = ((Date.now() - startTime) / 1000) * speedMultiplier;
        
        const t = Date.now() * 0.002; // Slow time for oscillations
        const seed = current.gloss.length;

        // Signing Logic (Simplified SGSL styles)
        head.rotation.y = Math.sin(t) * 0.1;
        
        // Dynamic arm movement based on gloss
        leftArm.group.rotation.x = -0.5 + Math.sin(t * (1 + seed * 0.1)) * 0.5;
        leftArm.forearmGroup.rotation.x = -0.8 + Math.cos(t * 1.2) * 0.4;
        leftArm.hand.rotation.z = Math.sin(t * 4) * 0.3;

        rightArm.group.rotation.x = -0.5 + Math.cos(t * (0.8 + seed * 0.15)) * 0.5;
        rightArm.forearmGroup.rotation.x = -0.8 + Math.sin(t * 1.1) * 0.4;
        rightArm.hand.rotation.z = Math.cos(t * 4) * 0.3;

        // When a gloss is "finished", move to next at half speed
        if (elapsed > current.duration) {
          currentGlossIndex++;
          startTime = Date.now();
        }
      } else {
        // Idle
        const t = Date.now() * 0.001;
        leftArm.group.rotation.x = -0.2;
        leftArm.forearmGroup.rotation.x = -0.2 + Math.sin(t) * 0.05;
        rightArm.group.rotation.x = -0.2;
        rightArm.forearmGroup.rotation.x = -0.2 + Math.sin(t) * 0.05;
        
        if (glosses.length > 0 && currentGlossIndex >= glosses.length) {
          if (onComplete) onComplete();
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      renderer.dispose();
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, [glosses]);

  return (
    <div className="relative border-8 border-white rounded-[2rem] overflow-hidden w-[300px] h-[300px] bg-gradient-to-b from-blue-50 to-white shadow-2xl mx-auto mb-4">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute top-4 left-0 right-0 text-center">
        <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-sm transition-all ${glosses.length > 0 ? 'bg-blue-600 text-white animate-pulse' : 'bg-gray-200 text-gray-400'}`}>
           {glosses.length > 0 ? 'Signing SGSL (Slower Mode)' : 'Avatar Waiting'}
        </span>
      </div>
    </div>
  );
};

export default SGSLAvatar;
