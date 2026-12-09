import React, { Component, Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { Play, Pause, RotateCcw, Gauge, Eye } from 'lucide-react';

// Error Boundary so WebGL unavailability falls back gracefully
class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const isMuscleTargeted = (exercise, key) => {
  const text = `${exercise?.muscle_group || ''} ${exercise?.target_muscle || ''} ${(exercise?.secondary_muscles || []).join(' ')}`.toLowerCase();
  const map = {
    chest: ['chest', 'pec', 'upper chest', 'lower chest'],
    upperChest: ['upper chest', 'incline', 'clavicular'],
    frontDelt: ['front delt', 'shoulder', 'press', 'arnold'],
    sideDelt: ['side delt', 'lateral delt', 'lateral raise', 'shoulder'],
    rearDelt: ['rear delt', 'face pull', 'reverse pec', 'posterior delt'],
    biceps: ['bicep', 'curl', 'brachialis'],
    triceps: ['tricep', 'pushdown', 'skull crusher', 'dip', 'overhead extension', 'close-grip'],
    forearms: ['forearm', 'wrist', 'farmer', 'hammer'],
    lats: ['lat', 'pulldown', 'pull-up', 'chin-up', 'row', 'back'],
    traps: ['trap', 'shrug', 'farmer', 'face pull', 'deadlift'],
    abs: ['abs', 'core', 'crunch', 'leg raise', 'plank'],
    quads: ['quad', 'squat', 'leg press', 'leg extension', 'lunge'],
    hamstrings: ['hamstring', 'romanian', 'rdl', 'leg curl', 'deadlift', 'stiff-leg'],
    glutes: ['glute', 'hip thrust', 'squat', 'lunge', 'deadlift'],
    calves: ['calf', 'calves', 'soleus'],
  };
  return (map[key] || []).some((kw) => text.includes(kw));
};

const MuscleMesh = ({ geometry, args, position, rotation, targeted, scale = [1, 1, 1] }) => {
  const matRef = useRef();
  useFrame(({ clock }) => {
    if (matRef.current && targeted) {
      const pulse = 0.45 + 0.35 * Math.sin(clock.getElapsedTime() * 4);
      matRef.current.emissiveIntensity = pulse;
    }
  });

  const color = targeted ? '#ef4444' : '#3a3a40';
  const emissive = targeted ? '#dc2626' : '#000000';

  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      {geometry === 'sphere' && <sphereGeometry args={args} />}
      {geometry === 'capsule' && <capsuleGeometry args={args} />}
      {geometry === 'cylinder' && <cylinderGeometry args={args} />}
      {geometry === 'box' && <boxGeometry args={args} />}
      <meshStandardMaterial
        ref={matRef}
        color={color}
        emissive={emissive}
        emissiveIntensity={targeted ? 0.55 : 0}
        roughness={0.42}
        metalness={0.18}
      />
    </mesh>
  );
};

const AnatomicalFigure = ({ exercise, isPlaying, speed, resetTrigger }) => {
  const rootRef = useRef();
  const torsoRef = useRef();
  const leftShoulderRef = useRef();
  const rightShoulderRef = useRef();
  const leftElbowRef = useRef();
  const rightElbowRef = useRef();
  const leftHipRef = useRef();
  const rightHipRef = useRef();
  const leftKneeRef = useRef();
  const rightKneeRef = useRef();
  const phaseRef = useRef(0);

  const animType = useMemo(() => {
    if (exercise?.animation_type) return exercise.animation_type;
    const name = (exercise?.name || exercise?.exercise_name || '').toLowerCase();
    if (name.includes('incline')) return 'incline_press';
    if (name.includes('bench') || name.includes('chest press') || name.includes('push-up')) return 'bench_press';
    if (name.includes('fly') || name.includes('pec deck') || name.includes('crossover')) return 'fly';
    if (name.includes('lateral raise')) return 'lateral_raise';
    if (name.includes('rear delt') || name.includes('face pull') || name.includes('pull-apart')) return 'rear_delt';
    if (name.includes('overhead press') || name.includes('shoulder press') || name.includes('arnold')) return 'overhead_press';
    if (name.includes('curl')) return 'curl';
    if (name.includes('pushdown')) return 'tricep_pushdown';
    if (name.includes('overhead') && name.includes('tricep') || name.includes('skull')) return 'overhead_extension';
    if (name.includes('dip')) return 'dip';
    if (name.includes('pulldown') || name.includes('pull-up') || name.includes('chin-up')) return 'pulldown';
    if (name.includes('row')) return 'row';
    if (name.includes('shrug')) return 'shrug';
    if (name.includes('calf')) return 'calf_raise';
    if (name.includes('lunge')) return 'lunge';
    if (name.includes('rdl') || name.includes('romanian') || name.includes('deadlift') || name.includes('good morning')) return 'rdl';
    if (name.includes('leg extension')) return 'leg_extension';
    if (name.includes('leg curl')) return 'leg_curl';
    if (name.includes('squat') || name.includes('leg press') || name.includes('thrust')) return 'squat';
    if (name.includes('crunch') || name.includes('leg raise') || name.includes('ab') || name.includes('plank')) return 'crunch';
    return 'curl';
  }, [exercise]);

  // Reset phase when reset button clicked
  const lastReset = useRef(resetTrigger);
  if (lastReset.current !== resetTrigger) {
    lastReset.current = resetTrigger;
    phaseRef.current = 0;
  }

  const targets = useMemo(
    () => ({
      chest: isMuscleTargeted(exercise, 'chest'),
      upperChest: isMuscleTargeted(exercise, 'upperChest'),
      frontDelt: isMuscleTargeted(exercise, 'frontDelt'),
      sideDelt: isMuscleTargeted(exercise, 'sideDelt'),
      rearDelt: isMuscleTargeted(exercise, 'rearDelt'),
      biceps: isMuscleTargeted(exercise, 'biceps'),
      triceps: isMuscleTargeted(exercise, 'triceps'),
      forearms: isMuscleTargeted(exercise, 'forearms'),
      lats: isMuscleTargeted(exercise, 'lats'),
      traps: isMuscleTargeted(exercise, 'traps'),
      abs: isMuscleTargeted(exercise, 'abs'),
      quads: isMuscleTargeted(exercise, 'quads'),
      hamstrings: isMuscleTargeted(exercise, 'hamstrings'),
      glutes: isMuscleTargeted(exercise, 'glutes'),
      calves: isMuscleTargeted(exercise, 'calves'),
    }),
    [exercise]
  );

  const hasDumbbell = useMemo(() => {
    const eq = `${exercise?.equipment || ''} ${exercise?.name || ''}`.toLowerCase();
    return eq.includes('dumbbell') || eq.includes('barbell') || eq.includes('kettlebell') || eq.includes('cable');
  }, [exercise]);

  useFrame((_, delta) => {
    if (isPlaying) {
      phaseRef.current += delta * 2.2 * speed;
    }
    const t = (Math.sin(phaseRef.current) + 1) / 2; // 0..1 smooth oscillation

    // Default neutral standing pose
    let rootY = 0;
    let rootRotX = 0;
    let torsoRotX = 0;
    let lShX = 0, lShZ = 0.14, lShY = 0;
    let rShX = 0, rShZ = -0.14, rShY = 0;
    let lElX = -0.15, rElX = -0.15;
    let lHipX = 0, rHipX = 0, lKneeX = 0, rKneeX = 0;

    switch (animType) {
      case 'curl': {
        lElX = -0.2 - t * 2.05;
        rElX = -0.2 - t * 2.05;
        lShX = 0.08;
        rShX = 0.08;
        break;
      }
      case 'lateral_raise': {
        lShZ = 0.15 + t * 1.42;
        rShZ = -0.15 - t * 1.42;
        lElX = -0.22;
        rElX = -0.22;
        break;
      }
      case 'rear_delt': {
        torsoRotX = 0.55;
        lShX = -1.2;
        rShX = -1.2;
        lShZ = 0.25 + t * 1.15;
        rShZ = -0.25 - t * 1.15;
        lElX = -0.35;
        rElX = -0.35;
        break;
      }
      case 'overhead_press': {
        lShX = -1.5 - t * 1.35;
        rShX = -1.5 - t * 1.35;
        lShZ = 0.35 - t * 0.2;
        rShZ = -0.35 + t * 0.2;
        lElX = -1.45 + t * 1.25;
        rElX = -1.45 + t * 1.25;
        break;
      }
      case 'bench_press': {
        rootRotX = -1.45;
        rootY = -0.35;
        lShX = -1.35 - t * 0.3;
        rShX = -1.35 - t * 0.3;
        lShZ = 0.6 - t * 0.4;
        rShZ = -0.6 + t * 0.4;
        lElX = -1.45 + t * 1.35;
        rElX = -1.45 + t * 1.35;
        break;
      }
      case 'incline_press': {
        rootRotX = -0.82;
        rootY = -0.18;
        lShX = -1.4 - t * 0.35;
        rShX = -1.4 - t * 0.35;
        lShZ = 0.55 - t * 0.35;
        rShZ = -0.55 + t * 0.35;
        lElX = -1.4 + t * 1.3;
        rElX = -1.4 + t * 1.3;
        break;
      }
      case 'fly': {
        lShX = -1.4;
        rShX = -1.4;
        lShZ = 1.15 - t * 1.05;
        rShZ = -1.15 + t * 1.05;
        lElX = -0.3;
        rElX = -0.3;
        break;
      }
      case 'tricep_pushdown': {
        lShX = 0.12;
        rShX = 0.12;
        lElX = -1.75 + t * 1.55;
        rElX = -1.75 + t * 1.55;
        break;
      }
      case 'overhead_extension': {
        lShX = -2.85;
        rShX = -2.85;
        lElX = -1.9 + t * 1.65;
        rElX = -1.9 + t * 1.65;
        break;
      }
      case 'pulldown': {
        lShX = -2.9 + t * 1.45;
        rShX = -2.9 + t * 1.45;
        lShZ = 0.35 + (1 - t) * 0.15;
        rShZ = -0.35 - (1 - t) * 0.15;
        lElX = -0.25 - t * 1.55;
        rElX = -0.25 - t * 1.55;
        break;
      }
      case 'row': {
        torsoRotX = 0.65;
        lShX = -1.1 + t * 0.95;
        rShX = -1.1 + t * 0.95;
        lElX = -0.2 - t * 1.45;
        rElX = -0.2 - t * 1.45;
        lHipX = -0.35;
        rHipX = -0.35;
        lKneeX = 0.35;
        rKneeX = 0.35;
        break;
      }
      case 'shrug': {
        lShZ = 0.14;
        rShZ = -0.14;
        if (leftShoulderRef.current && rightShoulderRef.current) {
          leftShoulderRef.current.position.y = 0.44 + t * 0.08;
          rightShoulderRef.current.position.y = 0.44 + t * 0.08;
        }
        break;
      }
      case 'squat': {
        rootY = -t * 0.42;
        torsoRotX = t * 0.32;
        lHipX = -t * 1.35;
        rHipX = -t * 1.35;
        lKneeX = t * 1.55;
        rKneeX = t * 1.55;
        lShX = -0.7;
        rShX = -0.7;
        lElX = -1.1;
        rElX = -1.1;
        break;
      }
      case 'rdl': {
        torsoRotX = t * 1.05;
        lHipX = -t * 0.95;
        rHipX = -t * 0.95;
        lKneeX = t * 0.22;
        rKneeX = t * 0.22;
        lShX = -t * 0.9;
        rShX = -t * 0.9;
        break;
      }
      case 'lunge': {
        rootY = -t * 0.32;
        lHipX = -0.35 - t * 0.95;
        lKneeX = 0.35 + t * 1.25;
        rHipX = 0.25 + t * 0.35;
        rKneeX = t * 1.35;
        break;
      }
      case 'calf_raise': {
        rootY = t * 0.14;
        break;
      }
      case 'leg_extension': {
        rootY = -0.25;
        lHipX = -1.45;
        rHipX = -1.45;
        lKneeX = 1.45 - t * 1.35;
        rKneeX = 1.45 - t * 1.35;
        break;
      }
      case 'leg_curl': {
        rootRotX = 1.5;
        rootY = -0.35;
        lKneeX = 0.15 + t * 1.65;
        rKneeX = 0.15 + t * 1.65;
        break;
      }
      case 'crunch': {
        rootRotX = -1.48;
        rootY = -0.45;
        torsoRotX = t * 0.65;
        lHipX = -1.1;
        rHipX = -1.1;
        lKneeX = 1.3;
        rKneeX = 1.3;
        lShX = -2.2;
        rShX = -2.2;
        lElX = -1.7;
        rElX = -1.7;
        break;
      }
      case 'dip': {
        rootY = 0.2 - t * 0.28;
        torsoRotX = 0.22;
        lShX = 0.35 + t * 0.35;
        rShX = 0.35 + t * 0.35;
        lElX = -0.2 - t * 1.45;
        rElX = -0.2 - t * 1.45;
        break;
      }
      default:
        break;
    }

    if (rootRef.current) {
      rootRef.current.position.y = rootY;
      rootRef.current.rotation.x = rootRotX;
    }
    if (torsoRef.current) torsoRef.current.rotation.x = torsoRotX;
    if (leftShoulderRef.current) {
      leftShoulderRef.current.rotation.set(lShX, lShY, lShZ);
      if (animType !== 'shrug') leftShoulderRef.current.position.y = 0.44;
    }
    if (rightShoulderRef.current) {
      rightShoulderRef.current.rotation.set(rShX, rShY, rShZ);
      if (animType !== 'shrug') rightShoulderRef.current.position.y = 0.44;
    }
    if (leftElbowRef.current) leftElbowRef.current.rotation.x = lElX;
    if (rightElbowRef.current) rightElbowRef.current.rotation.x = rElX;
    if (leftHipRef.current) leftHipRef.current.rotation.x = lHipX;
    if (rightHipRef.current) rightHipRef.current.rotation.x = rHipX;
    if (leftKneeRef.current) leftKneeRef.current.rotation.x = lKneeX;
    if (rightKneeRef.current) rightKneeRef.current.rotation.x = rKneeX;
  });

  const DumbbellProp = () =>
    hasDumbbell ? (
      <group position={[0, -0.34, 0.04]} rotation={[0, 0, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.018, 0.018, 0.22, 10]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.045, 14]} />
          <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.09, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.045, 14]} />
          <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    ) : null;

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Pelvis / Glutes */}
      <group position={[0, 0.1, 0]}>
        <MuscleMesh geometry="box" args={[0.36, 0.18, 0.22]} position={[0, 0, 0]} targeted={targets.glutes} />

        {/* Torso pivot */}
        <group ref={torsoRef} position={[0, 0.1, 0]}>
          {/* Abs / Core */}
          <MuscleMesh geometry="capsule" args={[0.14, 0.26, 8, 14]} position={[0, 0.18, 0.02]} scale={[1.05, 1, 0.72]} targeted={targets.abs} />
          {/* Lats / Upper torso */}
          <MuscleMesh geometry="capsule" args={[0.19, 0.22, 8, 16]} position={[0, 0.42, -0.02]} scale={[1.18, 1, 0.68]} targeted={targets.lats} />
          {/* Chest / Pectorals */}
          <MuscleMesh geometry="box" args={[0.17, 0.14, 0.12]} position={[-0.1, 0.43, 0.1]} targeted={targets.chest || targets.upperChest} />
          <MuscleMesh geometry="box" args={[0.17, 0.14, 0.12]} position={[0.1, 0.43, 0.1]} targeted={targets.chest || targets.upperChest} />
          {/* Traps */}
          <MuscleMesh geometry="capsule" args={[0.08, 0.16, 6, 12]} position={[0, 0.56, -0.03]} rotation={[0, 0, Math.PI / 2]} targeted={targets.traps} />

          {/* Neck & Head */}
          <MuscleMesh geometry="cylinder" args={[0.055, 0.065, 0.12, 12]} position={[0, 0.63, 0]} targeted={false} />
          <MuscleMesh geometry="sphere" args={[0.125, 18, 18]} position={[0, 0.77, 0.01]} targeted={false} />

          {/* Left Arm */}
          <group ref={leftShoulderRef} position={[-0.27, 0.44, 0]}>
            <MuscleMesh
              geometry="sphere"
              args={[0.09, 14, 14]}
              position={[0, 0, 0]}
              targeted={targets.frontDelt || targets.sideDelt || targets.rearDelt}
            />
            {/* Upper Arm - Biceps & Triceps */}
            <MuscleMesh geometry="capsule" args={[0.055, 0.22, 8, 12]} position={[0, -0.17, 0.02]} targeted={targets.biceps} />
            <MuscleMesh geometry="capsule" args={[0.052, 0.21, 8, 12]} position={[0, -0.17, -0.03]} targeted={targets.triceps} />
            {/* Forearm */}
            <group ref={leftElbowRef} position={[0, -0.33, 0]}>
              <MuscleMesh geometry="capsule" args={[0.042, 0.22, 8, 12]} position={[0, -0.16, 0]} targeted={targets.forearms} />
              <MuscleMesh geometry="sphere" args={[0.045, 10, 10]} position={[0, -0.32, 0]} targeted={false} />
              <DumbbellProp />
            </group>
          </group>

          {/* Right Arm */}
          <group ref={rightShoulderRef} position={[0.27, 0.44, 0]}>
            <MuscleMesh
              geometry="sphere"
              args={[0.09, 14, 14]}
              position={[0, 0, 0]}
              targeted={targets.frontDelt || targets.sideDelt || targets.rearDelt}
            />
            <MuscleMesh geometry="capsule" args={[0.055, 0.22, 8, 12]} position={[0, -0.17, 0.02]} targeted={targets.biceps} />
            <MuscleMesh geometry="capsule" args={[0.052, 0.21, 8, 12]} position={[0, -0.17, -0.03]} targeted={targets.triceps} />
            <group ref={rightElbowRef} position={[0, -0.33, 0]}>
              <MuscleMesh geometry="capsule" args={[0.042, 0.22, 8, 12]} position={[0, -0.16, 0]} targeted={targets.forearms} />
              <MuscleMesh geometry="sphere" args={[0.045, 10, 10]} position={[0, -0.32, 0]} targeted={false} />
              <DumbbellProp />
            </group>
          </group>
        </group>

        {/* Left Leg */}
        <group ref={leftHipRef} position={[-0.12, -0.06, 0]}>
          <MuscleMesh geometry="capsule" args={[0.08, 0.3, 8, 12]} position={[0, -0.22, 0.02]} targeted={targets.quads} />
          <MuscleMesh geometry="capsule" args={[0.072, 0.28, 8, 12]} position={[0, -0.22, -0.03]} targeted={targets.hamstrings} />
          <group ref={leftKneeRef} position={[0, -0.44, 0]}>
            <MuscleMesh geometry="capsule" args={[0.055, 0.28, 8, 12]} position={[0, -0.21, -0.01]} targeted={targets.calves} />
            <MuscleMesh geometry="box" args={[0.09, 0.06, 0.18]} position={[0, -0.41, 0.04]} targeted={false} />
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightHipRef} position={[0.12, -0.06, 0]}>
          <MuscleMesh geometry="capsule" args={[0.08, 0.3, 8, 12]} position={[0, -0.22, 0.02]} targeted={targets.quads} />
          <MuscleMesh geometry="capsule" args={[0.072, 0.28, 8, 12]} position={[0, -0.22, -0.03]} targeted={targets.hamstrings} />
          <group ref={rightKneeRef} position={[0, -0.44, 0]}>
            <MuscleMesh geometry="capsule" args={[0.055, 0.28, 8, 12]} position={[0, -0.21, -0.01]} targeted={targets.calves} />
            <MuscleMesh geometry="box" args={[0.09, 0.06, 0.18]} position={[0, -0.41, 0.04]} targeted={false} />
          </group>
        </group>
      </group>
    </group>
  );
};

// Step-by-step fallback if WebGL isn't supported
const ExerciseStepsFallback = ({ exercise }) => {
  const steps = exercise?.steps || [
    'Adopt the recommended starting stance and grip',
    'Execute the concentric phase with controlled form',
    'Pause briefly at peak target muscle contraction',
    'Lower smoothly under control to the start position',
  ];
  return (
    <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-5 space-y-2.5">
      <p className="text-xs font-semibold text-red-400 uppercase tracking-wider">
        Step-by-Step Biomechanics Guide
      </p>
      {steps.map((s, idx) => (
        <div key={idx} className="flex items-start gap-3 text-xs text-gray-300">
          <span className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center font-bold flex-shrink-0">
            {idx + 1}
          </span>
          <span>{s}</span>
        </div>
      ))}
    </div>
  );
};

const ExerciseAnimation = ({ exercise }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [resetTrigger, setResetTrigger] = useState(0);

  return (
    <div className="space-y-3">
      <ThreeErrorBoundary fallback={<ExerciseStepsFallback exercise={exercise} />}>
        <div className="relative h-[340px] sm:h-[380px] w-full bg-[#09090b] border border-[#262626] rounded-xl overflow-hidden">
          <div className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-black/70 backdrop-blur-sm border border-[#262626] px-3 py-1.5 rounded-full text-[11px] text-gray-300">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            3D Anatomy • Drag to Rotate • Target Highlighted
          </div>

          <Canvas shadows camera={{ position: [1.65, 0.75, 2.35], fov: 42 }}>
            <color attach="background" args={['#09090b']} />
            <ambientLight intensity={0.65} />
            <directionalLight position={[4, 6, 4]} intensity={1.4} castShadow />
            <pointLight position={[-3, 2, -2]} intensity={0.7} color="#dc2626" />

            <Suspense fallback={null}>
              <AnatomicalFigure
                exercise={exercise}
                isPlaying={isPlaying}
                speed={speed}
                resetTrigger={resetTrigger}
              />
              <ContactShadows position={[0, -0.82, 0]} opacity={0.45} scale={4} blur={2} />
            </Suspense>

            <gridHelper args={[6, 12, '#262626', '#171717']} position={[0, -0.83, 0]} />
            <OrbitControls enablePan={false} minDistance={1.5} maxDistance={4.5} target={[0, 0.1, 0]} />
          </Canvas>
        </div>
      </ThreeErrorBoundary>

      {/* Animation Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-all"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => setResetTrigger((n) => n + 1)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#262626] hover:bg-[#333333] text-white text-xs font-medium rounded-lg transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="flex items-center gap-1.5 bg-[#171717] border border-[#262626] rounded-lg p-1">
          <Gauge className="w-3.5 h-3.5 text-gray-400 ml-1.5" />
          {[0.5, 1, 1.5].map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                speed === s ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
          <Eye className="w-3.5 h-3.5 text-red-500" />
          Red = Active Target Muscle
        </div>
      </div>
    </div>
  );
};

export default ExerciseAnimation;
