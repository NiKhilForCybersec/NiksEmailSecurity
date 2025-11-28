import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Stats } from '@react-three/drei';
import { World } from './components/World';
import { UI } from './components/UI';
import { STEPS } from './constants';

export default function App() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Simulation Loop
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= STEPS.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 3500); // 3.5 seconds per step to allow reading
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  const handleNext = () => {
    setCurrentStepIndex((prev) => Math.min(prev + 1, STEPS.length - 1));
    setIsPlaying(false);
  };

  const handlePrev = () => {
    setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
    setIsPlaying(false);
  };

  const handleRestart = () => {
    setCurrentStepIndex(0);
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    // If we are at the end and hit play, restart
    if (!isPlaying && currentStepIndex === STEPS.length - 1) {
      setCurrentStepIndex(0);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="w-full h-full relative bg-slate-900 overflow-hidden">
      <Canvas 
        shadows 
        // Camera adjusted for vertical stack: higher Y and slightly closer Z for cleaner look
        camera={{ position: [0, 8, 24], fov: 40 }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#0f172a']} />
        
        {/* Scene Content */}
        <World currentStepIndex={currentStepIndex} />
        
        {/* Environment */}
        <OrbitControls 
          makeDefault 
          minPolarAngle={0} 
          maxPolarAngle={Math.PI / 2.1} 
          enablePan={true}
          maxDistance={40}
          minDistance={10}
          target={[0, 4, 0]} // Orbit around the center of the vertical stack
        />
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={0.5} />
      </Canvas>

      <UI 
        currentStepIndex={currentStepIndex}
        isPlaying={isPlaying}
        onNext={handleNext}
        onPrev={handlePrev}
        onPlayPause={handlePlayPause}
        onRestart={handleRestart}
      />
    </div>
  );
}