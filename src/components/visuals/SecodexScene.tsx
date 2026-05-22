import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, RoundedBox } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { CatmullRomCurve3, Color, Vector3 } from 'three';
import type { Group, MeshStandardMaterial } from 'three';

type PointerState = {
  x: number;
  y: number;
  active: boolean;
};

const ringPositions = [-0.28, -0.56, -0.82];
const nodePositions = [
  [-2.1, 0.72, -0.64],
  [2, 0.46, -0.7],
  [-1.62, -0.92, -0.52],
  [1.54, -1.14, -0.58],
  [0, 1.92, -0.74],
] as const;

function ScanRings({ pointer }: { pointer: MutableRefObject<PointerState> }) {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;

    const activity = pointer.current.active ? 1 : 0;
    groupRef.current.rotation.z += delta * (0.11 + activity * 0.06);
    groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.28) * 0.035;
    groupRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 0.54) * 0.014);
  });

  return (
    <group ref={groupRef} position={[0, 0.08, -0.46]}>
      {ringPositions.map((z, index) => (
        <mesh key={z} position={[0, 0, z]}>
          <torusGeometry args={[1.08 + index * 0.32, 0.006, 12, 168]} />
          <meshStandardMaterial
            color={index === 2 ? '#b99cff' : '#76f4ff'}
            emissive={index === 2 ? '#8f5cff' : '#00e5ff'}
            emissiveIntensity={index === 2 ? 0.22 : 0.34}
            transparent
            opacity={index === 0 ? 0.72 : 0.38}
            roughness={0.44}
          />
        </mesh>
      ))}
    </group>
  );
}

function SecurityNodes({ pointer }: { pointer: MutableRefObject<PointerState> }) {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;

    groupRef.current.children.slice(0, nodePositions.length).forEach((node, index) => {
      node.position.z =
        nodePositions[index][2] + Math.sin(clock.elapsedTime * 0.72 + index) * 0.055 + (pointer.current.active ? 0.08 : 0);
    });
  });

  return (
    <group ref={groupRef}>
      {nodePositions.map((position, index) => (
        <mesh key={position.join(':')} position={position}>
          <sphereGeometry args={[index === 4 ? 0.045 : 0.055, 18, 18]} />
          <meshStandardMaterial
            color={index === 2 ? '#b99cff' : '#76f4ff'}
            emissive={index === 2 ? '#8f5cff' : '#00e5ff'}
            emissiveIntensity={0.58}
            transparent
            opacity={0.82}
          />
        </mesh>
      ))}
    </group>
  );
}

function LockObject({ pointer }: { pointer: MutableRefObject<PointerState> }) {
  const lockRef = useRef<Group>(null);
  const accentRef = useRef<MeshStandardMaterial>(null);
  const shackleRef = useRef<Group>(null);
  const shackleMaterialRef = useRef<MeshStandardMaterial>(null);
  const cyan = useMemo(() => new Color('#00e5ff'), []);
  const shackleCurve = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(-0.62, 0.3, 0),
        new Vector3(-0.62, 1.18, 0.02),
        new Vector3(0, 1.58, 0.04),
        new Vector3(0.62, 1.18, 0.02),
        new Vector3(0.62, 0.3, 0),
      ]),
    [],
  );

  useFrame(({ clock }, delta) => {
    if (!lockRef.current) return;

    const targetX = pointer.current.active ? pointer.current.y * 0.14 : Math.sin(clock.elapsedTime * 0.42) * 0.025;
    const targetY = pointer.current.active ? pointer.current.x * 0.2 : Math.sin(clock.elapsedTime * 0.32) * 0.055;
    const lift = pointer.current.active ? 0.1 : Math.sin(clock.elapsedTime * 0.48) * 0.035;

    lockRef.current.rotation.x += (targetX - lockRef.current.rotation.x) * Math.min(1, delta * 5.8);
    lockRef.current.rotation.y += (targetY - lockRef.current.rotation.y) * Math.min(1, delta * 5.8);
    lockRef.current.position.y += (lift - lockRef.current.position.y) * Math.min(1, delta * 4.6);

    if (shackleRef.current) {
      const targetShackleY = pointer.current.active ? 0.08 : 0;
      shackleRef.current.position.y += (targetShackleY - shackleRef.current.position.y) * Math.min(1, delta * 3.6);
      shackleRef.current.rotation.z += ((pointer.current.active ? -0.025 : 0) - shackleRef.current.rotation.z) * Math.min(1, delta * 3.6);
    }

    if (accentRef.current) {
      accentRef.current.emissive = cyan;
      accentRef.current.emissiveIntensity += ((pointer.current.active ? 0.24 : 0.06) - accentRef.current.emissiveIntensity) * 0.08;
    }

    if (shackleMaterialRef.current) {
      shackleMaterialRef.current.emissiveIntensity +=
        ((pointer.current.active ? 0.42 : 0.16) - shackleMaterialRef.current.emissiveIntensity) * 0.08;
    }
  });

  return (
    <group ref={lockRef} position={[0, 0, 0.12]} rotation={[-0.04, -0.12, 0]} scale={0.9}>
      <group ref={shackleRef}>
        <mesh position={[0, 0.02, -0.02]}>
          <tubeGeometry args={[shackleCurve, 88, 0.09, 22, false]} />
          <meshStandardMaterial
            ref={shackleMaterialRef}
            color="#546377"
            metalness={0.82}
            roughness={0.22}
            emissive="#00e5ff"
            emissiveIntensity={0.16}
          />
        </mesh>
        <mesh position={[0, 0.02, 0.05]}>
          <tubeGeometry args={[shackleCurve, 88, 0.032, 16, false]} />
          <meshStandardMaterial color="#76f4ff" emissive="#00e5ff" emissiveIntensity={0.54} transparent opacity={0.42} />
        </mesh>
      </group>

      <RoundedBox position={[0, -0.46, 0]} args={[1.68, 1.42, 0.48]} radius={0.09} smoothness={6}>
        <meshStandardMaterial color="#0b1321" metalness={0.56} roughness={0.34} emissive="#071827" emissiveIntensity={0.18} />
      </RoundedBox>
      <RoundedBox position={[0, -0.46, 0.258]} args={[1.36, 1.04, 0.055]} radius={0.045} smoothness={5}>
        <meshStandardMaterial
          ref={accentRef}
          color="#07111b"
          metalness={0.48}
          roughness={0.28}
          emissive="#00e5ff"
          emissiveIntensity={0.08}
          transparent
          opacity={0.98}
        />
      </RoundedBox>
      <mesh position={[0, 0.12, 0.305]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.44, 0.012, 12, 96]} />
        <meshStandardMaterial color="#76f4ff" emissive="#00e5ff" emissiveIntensity={0.62} transparent opacity={0.76} />
      </mesh>
      <mesh position={[0, -0.37, 0.32]}>
        <sphereGeometry args={[0.105, 24, 24]} />
        <meshStandardMaterial color="#020610" emissive="#00e5ff" emissiveIntensity={0.12} roughness={0.38} />
      </mesh>
      <mesh position={[0, -0.62, 0.32]}>
        <boxGeometry args={[0.11, 0.34, 0.04]} />
        <meshStandardMaterial color="#020610" emissive="#00e5ff" emissiveIntensity={0.09} roughness={0.4} />
      </mesh>
    </group>
  );
}

function SecurityLockScene({ pointer }: { pointer: MutableRefObject<PointerState> }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.08, 5.6]} fov={38} />
      <ambientLight intensity={0.48} />
      <directionalLight position={[0, 3.4, 4]} intensity={2.7} color="#ffffff" />
      <pointLight position={[2.6, 2.2, 2.4]} intensity={8.4} color="#76f4ff" />
      <pointLight position={[-2.8, -1.6, 2.2]} intensity={4.2} color="#8f5cff" />
      <ScanRings pointer={pointer} />
      <SecurityNodes pointer={pointer} />
      <LockObject pointer={pointer} />
    </>
  );
}

export function SecodexScene() {
  const pointer = useRef<PointerState>({ x: 0, y: 0, active: false });

  return (
    <div
      className="absolute inset-0 z-0"
      aria-hidden="true"
      onPointerEnter={() => {
        pointer.current.active = true;
      }}
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        pointer.current.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
        pointer.current.y = -(((event.clientY - bounds.top) / bounds.height - 0.5) * 2);
      }}
      onPointerLeave={() => {
        pointer.current = { x: 0, y: 0, active: false };
      }}
    >
      <Canvas className="size-full" dpr={[1, 1.45]} camera={{ position: [0, 0.08, 5.6], fov: 38 }}>
        <SecurityLockScene pointer={pointer} />
      </Canvas>
    </div>
  );
}
