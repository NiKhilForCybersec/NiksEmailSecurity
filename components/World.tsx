import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Line, RoundedBox, Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { NODES, STEPS } from '../constants';
import { NodeData, SecurityStatus } from '../types';

// --- Sub-components for the scene ---

const NetworkLines = () => {
  // Create lines connecting the nodes sequentially based on ID lookup
  const getNodePos = (id: string) => NODES.find(n => n.id === id)!.position;

  // Path: Sender -> Internet -> SEG_Auth (Base)
  // Then Up the stack: Auth -> Policy -> Header -> URL -> AV -> Scoring
  // Then Out: Scoring -> Server -> Inbox
  const mainPath = useMemo(() => {
    return [
      getNodePos('sender'),
      getNodePos('internet'),
      getNodePos('seg_auth'),
      getNodePos('seg_policy'),
      getNodePos('seg_header'),
      getNodePos('seg_url'),
      // Skip sandbox in main line, go straight to AV
      getNodePos('seg_av'),
      getNodePos('seg_scoring'),
      // From top of stack to mail server
      getNodePos('mailserver'),
      getNodePos('inbox'),
    ] as [number, number, number][];
  }, []);

  // Sandbox Detour: URL -> Sandbox -> AV
  const sandboxPath = useMemo(() => {
    return [
      getNodePos('seg_url'),
      getNodePos('seg_sandbox'),
      getNodePos('seg_av'),
    ] as [number, number, number][];
  }, []);

  const dnsLine = useMemo(() => [getNodePos('internet'), getNodePos('dns')] as [number, number, number][], []);

  return (
    <group>
      {/* Main flow */}
      <Line points={mainPath} color="#38bdf8" lineWidth={1} transparent opacity={0.3} />
      
      {/* Sandbox Detour (dashed or distinct color) */}
      <Line points={sandboxPath} color="#d946ef" lineWidth={1} transparent opacity={0.3} />

      {/* DNS Branch */}
      <Line points={dnsLine} color="#fbbf24" lineWidth={1} transparent opacity={0.2} dashed dashScale={2} />
    </group>
  );
};

const NodeMesh = ({ data, isActive }: { data: NodeData; isActive: boolean }) => {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating for all nodes
      meshRef.current.position.y = data.position[1] + Math.sin(state.clock.elapsedTime + data.position[0]) * 0.05;

      if (isActive) {
        // Active node pulse
        const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.05;
        meshRef.current.scale.set(scale, scale, scale);
      } else {
        meshRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
      }
    }
  });

  // Render different shapes based on node type
  const renderShape = () => {
    if (data.type === 'cloud') {
      return (
        <mesh>
          <icosahedronGeometry args={[0.8, 1]} />
          <meshStandardMaterial color={data.color} wireframe emissive={data.color} emissiveIntensity={isActive ? 0.8 : 0.2} />
        </mesh>
      );
    }
    if (data.type === 'dns') {
      return (
        <mesh>
          <cylinderGeometry args={[0.4, 0.4, 1, 8]} />
          <meshStandardMaterial color={data.color} emissive={data.color} emissiveIntensity={isActive ? 0.5 : 0.2} />
        </mesh>
      );
    }
    if (data.type === 'seg_component') {
      // Smaller, sleeker boxes for SEG components in stack
      return (
        <RoundedBox args={[1.5, 0.4, 1.5]} radius={0.05} smoothness={4}>
          <meshStandardMaterial 
            color={data.color} 
            emissive={data.color} 
            emissiveIntensity={isActive ? 0.6 : 0.1}
            roughness={0.2} 
            metalness={0.7} 
          />
        </RoundedBox>
      );
    }
    // Default Server/Inbox
    return (
      <RoundedBox args={[1.2, 0.8, 1.2]} radius={0.1} smoothness={4}>
        <meshStandardMaterial 
          color={data.color} 
          emissive={data.color} 
          emissiveIntensity={isActive ? 0.6 : 0.1}
          roughness={0.2} 
          metalness={0.8} 
        />
      </RoundedBox>
    );
  };

  const labelYOffset = data.type === 'seg_component' ? 0.5 : 1.6;
  const subLabelYOffset = data.type === 'seg_component' ? 0.35 : 1.25;

  return (
    <group position={data.position} ref={meshRef}>
      {/* Label - Only show text if active or hovered to reduce clutter in stack? No, keep it small. */}
      <Float speed={2} rotationIntensity={0.05} floatIntensity={0.1}>
        <Text
          position={[0, labelYOffset, 0]}
          fontSize={data.type === 'seg_component' ? 0.2 : 0.4}
          color={isActive ? "#ffffff" : "#94a3b8"}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {data.label}
        </Text>
        <Text
          position={[0, subLabelYOffset, 0]}
          fontSize={data.type === 'seg_component' ? 0.12 : 0.18}
          color={isActive ? "#cbd5e1" : "#64748b"}
          anchorX="center"
          anchorY="middle"
        >
          {data.subLabel}
        </Text>
      </Float>

      {renderShape()}
      
      {/* Glow effect for active state */}
      {isActive && (
         <pointLight distance={3} intensity={1.5} color={data.color} />
      )}
    </group>
  );
};

const EmailEnvelope = ({ stepIndex }: { stepIndex: number }) => {
  const ref = useRef<THREE.Group>(null);
  const targetStep = STEPS[stepIndex];
  
  // Smoothly move email to the target position
  useFrame((state) => {
    if (!ref.current) return;
    const targetPos = new THREE.Vector3(...targetStep.position);
    ref.current.position.lerp(targetPos, 0.08); // Smooth transition
    
    // Add a slight "float" or "vibration" if processing
    if (targetStep.status === SecurityStatus.PROCESSING) {
        ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 15) * 0.05;
    } else {
        ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, 0, 0.1);
    }
    
    // Face camera slightly
    ref.current.lookAt(state.camera.position);
  });

  // Determine label content based on progress
  const policyStepIndex = STEPS.findIndex(s => s.id === 'final_policy');
  const isTagged = stepIndex >= policyStepIndex;
  
  const subjectText = isTagged ? "[EXTERNAL] Urgent: Pay..." : "Urgent: Payroll Upd...";
  
  const statusColorMap = {
    [SecurityStatus.CLEAN]: '#22c55e',
    [SecurityStatus.WARNING]: '#f59e0b',
    [SecurityStatus.MALICIOUS]: '#ef4444',
    [SecurityStatus.BLOCKED]: '#dc2626',
    [SecurityStatus.PROCESSING]: '#38bdf8',
    [SecurityStatus.PENDING]: '#ffffff'
  };

  const statusColor = statusColorMap[targetStep.status];

  // Reduced size: args scaled down significantly to be very sleek
  return (
    <group ref={ref} position={STEPS[0].position}>
        <Float speed={5} rotationIntensity={0.2} floatIntensity={0.5}>
            {/* The Envelope Body (Smaller) */}
            <RoundedBox args={[0.13, 0.09, 0.015]} radius={0.005} smoothness={4}>
                <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </RoundedBox>
            
            {/* The Flap */}
            <mesh position={[0, 0.015, 0.009]} rotation={[0.4, 0, 0]}>
                <planeGeometry args={[0.11, 0.05]} />
                <meshStandardMaterial color="#cbd5e1" side={THREE.DoubleSide} />
            </mesh>

            {/* Floating Info Label */}
            <Html
                position={[0, 0.18, 0]}
                center
                transform
                sprite
                distanceFactor={8}
                style={{ pointerEvents: 'none' }}
                zIndexRange={[100, 0]}
            >
                <div className={`
                    bg-slate-900/90 border border-slate-600 p-1.5 rounded text-[8px] w-32 font-mono
                    shadow-[0_0_20px_rgba(0,0,0,0.8)] backdrop-blur-sm
                    transform transition-all duration-300
                `}>
                    <div className="flex justify-between items-center mb-0.5">
                        <span className="text-slate-500">FROM</span>
                        <span className="text-red-400 truncate w-16 text-right">attacker@bad...</span>
                    </div>
                    <div className="flex justify-between items-center mb-0.5">
                         <span className="text-slate-500">TO</span>
                         <span className="text-blue-300 truncate w-16 text-right">nikhil@comp...</span>
                    </div>
                    <div className="border-t border-slate-700 my-0.5"></div>
                    <div style={{ color: statusColor }} className="font-bold truncate mt-0.5 text-center bg-slate-800/50 py-0.5 rounded">
                        {subjectText}
                    </div>
                </div>
            </Html>
        </Float>
    </group>
  );
};

const CameraController = ({ stepIndex }: { stepIndex: number }) => {
    const { controls, size } = useThree();
    const isMobile = size.width < 768;

    useFrame(() => {
        const targetStep = STEPS[stepIndex];
        const focusPoint = new THREE.Vector3(...targetStep.cameraFocus);
        
        // Offset for mobile to ensure visibility
        if (isMobile) {
            if (stepIndex === 0) {
                 // For the Initial Step (Sender at x=-12), look further LEFT (negative X)
                 // to bring the model (sender) into the view from the left edge.
                 focusPoint.x -= 4.0; 
            } else {
                 // For the stack/gateway, look slightly right to shift the stack left
                 // to create space for any UI overlap if needed, or keep it near center.
                 focusPoint.x += 1.5; 
            }
            // Look down (negative Y) to shift the model UP in the viewport 
            // to avoid being covered by the bottom UI card.
            focusPoint.y -= 2.0; 
        }
        
        // @ts-ignore
        if (controls) {
             // @ts-ignore
            controls.target.lerp(focusPoint, 0.04);
             // @ts-ignore
            controls.update();
        }
    });

    return null;
}

const GatewayRack = () => {
  return (
    <group position={[-3, 3.75, 0]}>
      {/* Outer Wireframe Cage - Subtle boundary */}
      <RoundedBox args={[2.5, 9, 2.5]} radius={0.1} smoothness={4}>
        <meshBasicMaterial 
          color="#94a3b8" 
          wireframe 
          transparent 
          opacity={0.15} 
        />
      </RoundedBox>
      
      {/* Inner Volume - Almost invisible, depthWrite=false ensures labels inside are seen */}
      <RoundedBox args={[2.4, 8.9, 2.4]} radius={0.1} smoothness={4}>
        <meshStandardMaterial 
          color="#0f172a" 
          transparent 
          opacity={0.05} 
          depthWrite={false} 
          roughness={0}
        />
      </RoundedBox>

      {/* Label Group - Positioned well above */}
      <group position={[0, 4.8, 0]}>
         <Float speed={1.5} rotationIntensity={0.02} floatIntensity={0.1}>
            <Text
                position={[0, 0.4, 0]}
                fontSize={0.4}
                color="#e2e8f0"
                anchorX="center"
                anchorY="bottom"
                outlineWidth={0.02}
                outlineColor="#0f172a"
            >
                Secure Email Gateway
            </Text>
            <Text
                position={[0, 0, 0]}
                fontSize={0.25}
                color="#94a3b8"
                anchorX="center"
                anchorY="top"
                outlineWidth={0.01}
                outlineColor="#0f172a"
            >
                (e.g. Proofpoint, Mimecast)
            </Text>
         </Float>
      </group>
    </group>
  );
};

export const World = ({ currentStepIndex }: { currentStepIndex: number }) => {
  const currentStep = STEPS[currentStepIndex];

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[10, 10, 5]} intensity={1} color="#ffffff" />
      {/* Light adjusted for vertical stack */}
      <spotLight position={[-5, 10, 5]} angle={0.5} penumbra={1} intensity={2} color="#38bdf8" />
      <pointLight position={[5, -5, 5]} intensity={0.5} color="#22c55e" />

      <NetworkLines />

      {NODES.map((node) => (
        <NodeMesh 
            key={node.id} 
            data={node} 
            isActive={currentStep.nodeHighlight === node.id} 
        />
      ))}

      <GatewayRack />

      <EmailEnvelope stepIndex={currentStepIndex} />
      
      <CameraController stepIndex={currentStepIndex} />
      
      {/* Subtle grid for spatial reference */}
      <gridHelper args={[60, 60, 0x1e293b, 0x0f172a]} position={[0, -2, 0]} />
    </>
  );
};
