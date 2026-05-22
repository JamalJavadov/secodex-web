import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, RoundedBox } from '@react-three/drei';
import type { MotionValue } from 'framer-motion';
import { useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { CatmullRomCurve3, Vector3 } from 'three';
import type { Group, Mesh, MeshStandardMaterial } from 'three';

type PointerState = {
  x: number;
  y: number;
  active: boolean;
};

type AttackPathSimulationVisualProps = {
  progress?: MotionValue<number>;
  activePhase?: number;
  hoveredPhase?: number | null;
};

const assetNodes = [
  { position: [-2.25, 0.88, -0.48], radius: 0.07, tone: 'cyan' },
  { position: [-1.72, -0.92, -0.35], radius: 0.062, tone: 'red' },
  { position: [0.04, 1.36, -0.58], radius: 0.056, tone: 'violet' },
  { position: [1.74, 0.72, -0.42], radius: 0.066, tone: 'cyan' },
  { position: [2.1, -0.88, -0.38], radius: 0.062, tone: 'cyan' },
  { position: [-0.18, -1.44, -0.3], radius: 0.074, tone: 'red' },
  { position: [0.35, 0.05, 0.06], radius: 0.11, tone: 'core' },
] as const;

const networkEdges = [
  [0, 2],
  [2, 3],
  [3, 4],
  [0, 6],
  [1, 6],
  [5, 6],
  [4, 6],
] as const;

function readPhase(progress?: MotionValue<number>, activePhase = 0, hoveredPhase?: number | null) {
  if (hoveredPhase !== null && hoveredPhase !== undefined) return hoveredPhase;
  if (!progress) return activePhase;
  return Math.min(4, Math.max(0, progress.get() * 4));
}

function phaseStrength(phase: number, target: number) {
  return Math.max(0, 1 - Math.abs(phase - target));
}

function colorForTone(tone: string) {
  if (tone === 'red') return { color: '#ff9aa3', emissive: '#ff354a' };
  if (tone === 'violet') return { color: '#b99cff', emissive: '#8f5cff' };
  if (tone === 'core') return { color: '#e6fbff', emissive: '#00e5ff' };
  return { color: '#76f4ff', emissive: '#00e5ff' };
}

function SurfacePlane({ progress, activePhase, hoveredPhase }: AttackPathSimulationVisualProps) {
  const groupRef = useRef<Group>(null);
  const rings = useRef<Array<Mesh | null>>([]);

  useFrame(({ clock }, delta) => {
    const phase = readPhase(progress, activePhase, hoveredPhase);
    const discover = phaseStrength(phase, 0);
    const harden = phaseStrength(phase, 3) + phaseStrength(phase, 4) * 0.8;

    if (groupRef.current) {
      groupRef.current.rotation.z += delta * (0.018 + discover * 0.035 - harden * 0.01);
      groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.28) * 0.018;
    }

    rings.current.forEach((ring, index) => {
      if (!ring) return;
      const material = ring.material as MeshStandardMaterial;
      material.opacity += (0.12 + discover * 0.2 + harden * 0.12 - material.opacity) * 0.08;
      ring.scale.setScalar(1 + Math.sin(clock.elapsedTime * 0.32 + index) * 0.01 + harden * 0.02);
    });
  });

  return (
    <group ref={groupRef} position={[0, 0, -0.78]} rotation={[Math.PI / 2, 0, -0.16]}>
      <gridHelper args={[5.2, 18, '#12384a', '#12384a']} />
      {[1.12, 1.68, 2.22].map((radius, index) => (
        <mesh
          key={radius}
          ref={(mesh) => {
            rings.current[index] = mesh;
          }}
        >
          <ringGeometry args={[radius, radius + 0.01, 160]} />
          <meshStandardMaterial
            color={index === 1 ? '#b99cff' : '#76f4ff'}
            emissive={index === 1 ? '#8f5cff' : '#00e5ff'}
            emissiveIntensity={0.16}
            transparent
            opacity={0.14}
          />
        </mesh>
      ))}
    </group>
  );
}

function NetworkEdges({ progress, activePhase, hoveredPhase }: AttackPathSimulationVisualProps) {
  const refs = useRef<Array<Mesh | null>>([]);
  const curves = useMemo(
    () =>
      networkEdges.map(([from, to]) => {
        const start = new Vector3(...assetNodes[from].position);
        const end = new Vector3(...assetNodes[to].position);
        const mid = start.clone().lerp(end, 0.5);
        mid.z += 0.16;
        return new CatmullRomCurve3([start, mid, end]);
      }),
    [],
  );

  useFrame(() => {
    const phase = readPhase(progress, activePhase, hoveredPhase);
    const discover = phaseStrength(phase, 0);
    const report = phaseStrength(phase, 2);
    const retest = phaseStrength(phase, 4);

    refs.current.forEach((edge, index) => {
      if (!edge) return;
      const material = edge.material as MeshStandardMaterial;
      const riskEdge = index === 3 || index === 4 || index === 5;
      const targetOpacity = 0.18 + discover * 0.18 + report * 0.12 + retest * 0.18 + (riskEdge ? 0.07 : 0);
      material.opacity += (targetOpacity - material.opacity) * 0.1;
      material.emissiveIntensity += (0.12 + report * 0.12 + retest * 0.22 - material.emissiveIntensity) * 0.08;
    });
  });

  return (
    <group>
      {curves.map((curve, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            refs.current[index] = mesh;
          }}
        >
          <tubeGeometry args={[curve, 42, 0.006, 8, false]} />
          <meshStandardMaterial color="#76f4ff" emissive="#00e5ff" emissiveIntensity={0.14} transparent opacity={0.18} />
        </mesh>
      ))}
    </group>
  );
}

function AssetNodes({ progress, activePhase, hoveredPhase }: AttackPathSimulationVisualProps) {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const phase = readPhase(progress, activePhase, hoveredPhase);
    const discover = phaseStrength(phase, 0);
    const validate = phaseStrength(phase, 1);
    const harden = phaseStrength(phase, 3);
    const retest = phaseStrength(phase, 4);

    groupRef.current?.children.forEach((node, index) => {
      const base = assetNodes[index];
      const riskNode = base.tone === 'red';
      node.position.z =
        base.position[2] + Math.sin(clock.elapsedTime * 0.58 + index) * 0.025 + discover * 0.06 + retest * 0.03;
      node.scale.setScalar(1 + discover * 0.12 + (riskNode ? validate * 0.22 : 0) + harden * 0.08 + retest * 0.1);
    });
  });

  return (
    <group ref={groupRef}>
      {assetNodes.map((node) => {
        const tone = colorForTone(node.tone);

        return (
          <mesh key={node.position.join(':')} position={node.position}>
            <sphereGeometry args={[node.radius, 22, 22]} />
            <meshStandardMaterial
              color={tone.color}
              emissive={tone.emissive}
              emissiveIntensity={node.tone === 'core' ? 0.72 : 0.46}
              transparent
              opacity={0.88}
              roughness={0.32}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function RedTeamProbe({ progress, activePhase, hoveredPhase }: AttackPathSimulationVisualProps) {
  const probeRef = useRef<Mesh>(null);
  const pulseRef = useRef<Mesh>(null);
  const curve = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(-2.64, -1.02, 0.08),
        new Vector3(-1.68, -0.74, 0.28),
        new Vector3(-0.56, -0.28, 0.42),
        new Vector3(0.34, 0.04, 0.28),
      ]),
    [],
  );

  useFrame(({ clock }) => {
    const phase = readPhase(progress, activePhase, hoveredPhase);
    const validate = phaseStrength(phase, 1);

    if (probeRef.current) {
      const material = probeRef.current.material as MeshStandardMaterial;
      material.opacity += (0.05 + validate * 0.74 - material.opacity) * 0.12;
      material.emissiveIntensity += (0.16 + validate * 0.9 - material.emissiveIntensity) * 0.12;
    }

    if (pulseRef.current) {
      const t = (clock.elapsedTime * 0.22) % 1;
      const point = curve.getPoint(t);
      pulseRef.current.position.copy(point);
      pulseRef.current.scale.setScalar(0.4 + validate * (0.78 + Math.sin(clock.elapsedTime * 4.2) * 0.08));
      (pulseRef.current.material as MeshStandardMaterial).opacity = validate * 0.82;
    }
  });

  return (
    <group>
      <mesh ref={probeRef}>
        <tubeGeometry args={[curve, 90, 0.014, 10, false]} />
        <meshStandardMaterial color="#ff9aa3" emissive="#ff354a" emissiveIntensity={0.24} transparent opacity={0.06} />
      </mesh>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.07, 18, 18]} />
        <meshStandardMaterial color="#ffccd1" emissive="#ff354a" emissiveIntensity={1.2} transparent opacity={0} />
      </mesh>
    </group>
  );
}

function DefenseEnvelope({ progress, activePhase, hoveredPhase }: AttackPathSimulationVisualProps) {
  const refs = useRef<Array<Mesh | null>>([]);

  useFrame(({ clock }, delta) => {
    const phase = readPhase(progress, activePhase, hoveredPhase);
    const harden = phaseStrength(phase, 3);
    const retest = phaseStrength(phase, 4);
    const defense = Math.max(harden, retest * 0.9);

    refs.current.forEach((layer, index) => {
      if (!layer) return;
      const material = layer.material as MeshStandardMaterial;
      layer.rotation.z += delta * (index % 2 ? -0.026 : 0.032);
      layer.scale.setScalar(1 + defense * 0.045 + Math.sin(clock.elapsedTime * 0.5 + index) * 0.007);
      material.opacity += (0.1 + defense * (index === 2 ? 0.52 : 0.36) - material.opacity) * 0.09;
      material.emissiveIntensity += (0.16 + defense * 0.56 - material.emissiveIntensity) * 0.09;
    });
  });

  return (
    <group position={[0.32, 0.02, 0.02]} rotation={[0.16, -0.18, 0]}>
      {[1.05, 1.42, 1.82].map((radius, index) => (
        <mesh
          key={radius}
          ref={(mesh) => {
            refs.current[index] = mesh;
          }}
        >
          <torusGeometry args={[radius, 0.01, 12, 180]} />
          <meshStandardMaterial
            color={index === 0 ? '#b99cff' : '#76f4ff'}
            emissive={index === 0 ? '#8f5cff' : '#00e5ff'}
            emissiveIntensity={0.16}
            transparent
            opacity={0.12}
            roughness={0.36}
          />
        </mesh>
      ))}
    </group>
  );
}

function ReportArtifact({ progress, activePhase, hoveredPhase }: AttackPathSimulationVisualProps) {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const phase = readPhase(progress, activePhase, hoveredPhase);
    const report = phaseStrength(phase, 2);
    const retest = phaseStrength(phase, 4);

    if (!groupRef.current) return;
    groupRef.current.position.y = -0.22 + report * 0.12 + Math.sin(clock.elapsedTime * 0.34) * 0.01;
    groupRef.current.position.z = -0.1 + report * 0.34 + retest * 0.12;
    groupRef.current.rotation.y = -0.28 + report * 0.12;
    groupRef.current.scale.setScalar(0.82 + report * 0.16 + retest * 0.05);
    groupRef.current.children.forEach((child) => {
      const material = (child as Mesh).material as MeshStandardMaterial | undefined;
      if (material) material.opacity += (0.08 + report * 0.72 + retest * 0.18 - material.opacity) * 0.1;
    });
  });

  return (
    <group ref={groupRef} position={[1.56, -0.28, -0.05]} rotation={[0.08, -0.24, 0.03]} scale={0.82}>
      <RoundedBox args={[1.28, 0.9, 0.06]} radius={0.035} smoothness={4}>
        <meshStandardMaterial color="#0b1321" emissive="#00e5ff" emissiveIntensity={0.12} transparent opacity={0.08} />
      </RoundedBox>
      {[-0.24, 0, 0.24].map((y, index) => (
        <mesh key={y} position={[0, y, 0.06]}>
          <boxGeometry args={[0.76 - index * 0.12, 0.018, 0.018]} />
          <meshStandardMaterial color={index === 0 ? '#ff9aa3' : '#76f4ff'} emissive="#00e5ff" transparent opacity={0.08} />
        </mesh>
      ))}
    </group>
  );
}

function SceneCamera({ pointer, progress, activePhase, hoveredPhase }: AttackPathSimulationVisualProps & { pointer: MutableRefObject<PointerState> }) {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const phase = readPhase(progress, activePhase, hoveredPhase);
    const pointerX = pointer.current.active ? pointer.current.x : 0;
    const pointerY = pointer.current.active ? pointer.current.y : 0;
    groupRef.current.rotation.x += (pointerY * 0.05 + Math.sin(clock.elapsedTime * 0.2) * 0.015 - groupRef.current.rotation.x) * delta * 3.2;
    groupRef.current.rotation.y += ((phase - 2) * 0.035 + pointerX * 0.08 - groupRef.current.rotation.y) * delta * 3.2;
    groupRef.current.position.x += ((phase - 2) * -0.045 - groupRef.current.position.x) * delta * 2.8;
  });

  return (
    <group ref={groupRef}>
      <SurfacePlane progress={progress} activePhase={activePhase} hoveredPhase={hoveredPhase} />
      <NetworkEdges progress={progress} activePhase={activePhase} hoveredPhase={hoveredPhase} />
      <AssetNodes progress={progress} activePhase={activePhase} hoveredPhase={hoveredPhase} />
      <RedTeamProbe progress={progress} activePhase={activePhase} hoveredPhase={hoveredPhase} />
      <ReportArtifact progress={progress} activePhase={activePhase} hoveredPhase={hoveredPhase} />
      <DefenseEnvelope progress={progress} activePhase={activePhase} hoveredPhase={hoveredPhase} />
    </group>
  );
}

function AttackPathScene(props: AttackPathSimulationVisualProps & { pointer: MutableRefObject<PointerState> }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.05, 5.25]} fov={38} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[0, 3.2, 4.5]} intensity={2.35} color="#ffffff" />
      <pointLight position={[2.8, 1.8, 2.2]} intensity={6.4} color="#76f4ff" />
      <pointLight position={[-2.6, -1.4, 1.8]} intensity={2.7} color="#ff354a" />
      <pointLight position={[0, 2.4, 1.8]} intensity={2.8} color="#8f5cff" />
      <SceneCamera {...props} />
    </>
  );
}

export function AttackPathSimulationVisual(props: AttackPathSimulationVisualProps) {
  const pointer = useRef<PointerState>({ x: 0, y: 0, active: false });

  return (
    <div
      className="attack-path-canvas"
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
      <Canvas className="size-full" dpr={[1, 1.35]} frameloop="always">
        <AttackPathScene {...props} pointer={pointer} />
      </Canvas>
    </div>
  );
}
