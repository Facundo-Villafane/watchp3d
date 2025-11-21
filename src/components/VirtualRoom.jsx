import React, { useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Html } from '@react-three/drei';
import * as THREE from 'three';
import ReactPlayer from 'react-player';

// Floor component
function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 30]} />
      <meshStandardMaterial color="#2d3748" />
    </mesh>
  );
}

// Walls component
function Walls() {
  return (
    <group>
      {/* Back wall */}
      <mesh position={[0, 5, -15]} receiveShadow>
        <boxGeometry args={[20, 10, 0.5]} />
        <meshStandardMaterial color="#1a202c" />
      </mesh>

      {/* Left wall */}
      <mesh position={[-10, 5, 0]} receiveShadow>
        <boxGeometry args={[0.5, 10, 30]} />
        <meshStandardMaterial color="#1a202c" />
      </mesh>

      {/* Right wall */}
      <mesh position={[10, 5, 0]} receiveShadow>
        <boxGeometry args={[0.5, 10, 30]} />
        <meshStandardMaterial color="#1a202c" />
      </mesh>
    </group>
  );
}

// Video Screen component
function VideoScreen({ videoUrl, isPlaying, onPlay, onPause, onSeek, playerRef }) {
  return (
    <group position={[0, 5, -14.5]}>
      {/* Screen frame */}
      <mesh>
        <boxGeometry args={[12, 7, 0.2]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* Video player embedded in 3D space */}
      <Html
        transform
        distanceFactor={6}
        position={[0, 0, 0.2]}
        style={{
          width: '960px',
          height: '540px',
          pointerEvents: 'auto'
        }}
      >
        <div style={{ width: '960px', height: '540px', background: '#000' }}>
          <ReactPlayer
            ref={playerRef}
            url={videoUrl}
            playing={isPlaying}
            controls={true}
            width="100%"
            height="100%"
            onPlay={onPlay}
            onPause={onPause}
            onSeek={onSeek}
            config={{
              youtube: {
                playerVars: { showinfo: 1 }
              }
            }}
          />
        </div>
      </Html>
    </group>
  );
}

// Lighting setup
function Lights() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 8, 0]} intensity={1} />
      <pointLight position={[-5, 5, 5]} intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={0.5} />
    </>
  );
}

// Main VirtualRoom component
export default function VirtualRoom({ videoUrl, isPlaying, onPlay, onPause, onSeek, playerRef }) {
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 3, 10]} />
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={5}
          maxDistance={20}
          maxPolarAngle={Math.PI / 2}
          target={[0, 4, -5]}
        />

        <Lights />

        <Suspense fallback={null}>
          <Floor />
          <Walls />
          <VideoScreen
            videoUrl={videoUrl}
            isPlaying={isPlaying}
            onPlay={onPlay}
            onPause={onPause}
            onSeek={onSeek}
            playerRef={playerRef}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
