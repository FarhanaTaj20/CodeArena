
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Code2,
  Trophy,
  Target,
  Zap,
  Terminal,
  ChevronDown,
  Menu,
  X,
  CheckCircle2,
  Braces,
  Sparkles,
  Users,
  BarChart3,
  Cpu,
  Globe2,
  Swords,
  GitBranch,
  MessageCircle,
} from 'lucide-react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars } from '@react-three/drei'

/* ----------------------------------
   3D CYBER GYROSCOPE
---------------------------------- */

function Gyroscope() {
  const coreRef = useRef()
  const innerCoreRef = useRef()
  const outerRingRef = useRef()
  const middleRingRef = useRef()
  const innerRingRef = useRef()
  const orbitNodesRef = useRef()

  useFrame((state, delta) => {
    const speed = Math.min(delta, 0.05)

    if (coreRef.current) {
      coreRef.current.rotation.y += speed * 0.12
      coreRef.current.rotation.x += speed * 0.07
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= speed * 0.2
      innerCoreRef.current.rotation.z += speed * 0.12
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.x += speed * 0.19
      outerRingRef.current.rotation.y += speed * 0.08
    }

    if (middleRingRef.current) {
      middleRingRef.current.rotation.y -= speed * 0.15
      middleRingRef.current.rotation.z += speed * 0.1
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.x -= speed * 0.13
      innerRingRef.current.rotation.z -= speed * 0.17
    }

    if (orbitNodesRef.current) {
      orbitNodesRef.current.rotation.y += speed * 0.1
    }
  })

  return (
    <>
      <ambientLight intensity={0.65} />

      <directionalLight
        position={[5, 6, 5]}
        intensity={3}
        color="#F3F5F0"
      />

      <pointLight
        position={[4, 2, 4]}
        intensity={35}
        color="#B8F36B"
      />

      <pointLight
        position={[-4, -2, 3]}
        intensity={28}
        color="#668BFF"
      />

      <pointLight
        position={[0, 4, -4]}
        intensity={20}
        color="#D8FFA6"
      />

      <Stars
        radius={90}
        depth={55}
        count={2200}
        factor={2}
        saturation={0.35}
        fade
        speed={0.35}
      />

      <Float
        speed={1.2}
        rotationIntensity={0.08}
        floatIntensity={0.22}
      >
        <group>
          <mesh ref={coreRef}>
            <sphereGeometry args={[1.12, 72, 72]} />
            <meshPhysicalMaterial
              color="#242D2C"
              metalness={0.92}
              roughness={0.22}
              clearcoat={1}
              clearcoatRoughness={0.12}
            />
          </mesh>

          <mesh scale={1.015}>
            <sphereGeometry args={[1.12, 28, 28]} />
            <meshBasicMaterial
              color="#B8F36B"
              wireframe
              transparent
              opacity={0.16}
            />
          </mesh>

          <mesh ref={innerCoreRef}>
            <sphereGeometry args={[0.49, 48, 48]} />
            <meshPhysicalMaterial
              color="#B8F36B"
              emissive="#78B83B"
              emissiveIntensity={1.4}
              roughness={0.18}
              metalness={0.35}
              clearcoat={1}
            />
          </mesh>

          <pointLight
            position={[0, 0, 0]}
            color="#B8F36B"
            intensity={8}
            distance={3.5}
          />

          <mesh rotation={[0.8, 0.2, 0.3]}>
            <torusGeometry args={[0.78, 0.035, 16, 120]} />
            <meshStandardMaterial
              color="#D6E1CE"
              metalness={0.95}
              roughness={0.2}
            />
          </mesh>

          <group ref={outerRingRef}>
            <mesh rotation={[Math.PI / 2.3, 0.2, 0]}>
              <torusGeometry args={[1.72, 0.065, 16, 180]} />
              <meshStandardMaterial
                color="#A7B5A0"
                metalness={0.95}
                roughness={0.19}
              />
            </mesh>

            <mesh rotation={[Math.PI / 2.3, 0.2, 0]}>
              <torusGeometry args={[1.82, 0.012, 8, 180]} />
              <meshBasicMaterial
                color="#B8F36B"
                transparent
                opacity={0.9}
              />
            </mesh>

            {Array.from({ length: 8 }, (_, i) => (
              <mesh
                key={`outer-${i}`}
                position={[
                  Math.cos((i / 8) * Math.PI * 2) * 1.72,
                  0,
                  Math.sin((i / 8) * Math.PI * 2) * 1.72,
                ]}
              >
                <sphereGeometry args={[0.075, 16, 16]} />
                <meshStandardMaterial
                  color="#B8F36B"
                  emissive="#B8F36B"
                  emissiveIntensity={0.8}
                  metalness={0.8}
                />
              </mesh>
            ))}
          </group>

          <group ref={middleRingRef}>
            <mesh rotation={[0.4, 0.8, 0.7]}>
              <torusGeometry args={[2.05, 0.035, 14, 180]} />
              <meshStandardMaterial
                color="#8799C5"
                metalness={0.95}
                roughness={0.2}
              />
            </mesh>

            <mesh rotation={[0.4, 0.8, 0.7]}>
              <torusGeometry args={[2.12, 0.009, 8, 180]} />
              <meshBasicMaterial
                color="#819EFF"
                transparent
                opacity={0.8}
              />
            </mesh>
          </group>

          <group ref={innerRingRef}>
            <mesh rotation={[1.1, 0.2, 0.9]}>
              <torusGeometry args={[2.32, 0.018, 10, 180]} />
              <meshBasicMaterial
                color="#C8D7B8"
                transparent
                opacity={0.65}
              />
            </mesh>
          </group>

          <group ref={orbitNodesRef}>
            {Array.from({ length: 20 }, (_, i) => {
              const angle = (i / 20) * Math.PI * 2
              const radius = i % 2 === 0 ? 2.15 : 2.45

              return (
                <mesh
                  key={`node-${i}`}
                  position={[
                    Math.cos(angle) * radius,
                    Math.sin(angle * 1.7) * 0.7,
                    Math.sin(angle) * radius,
                  ]}
                >
                  <sphereGeometry
                    args={[i % 4 === 0 ? 0.045 : 0.025, 12, 12]}
                  />
                  <meshBasicMaterial
                    color={i % 2 === 0 ? '#B8F36B' : '#A4B7FF'}
                  />
                </mesh>
              )
            })}
          </group>
        </group>
      </Float>
    </>
  )
}

function HeroScene() {
  return (
    <div className="ca-home-visual">
      <div className="ca-visual-glow" />

      <Canvas
        camera={{ position: [0, 0, 7.2], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
      >
        <Gyroscope />
      </Canvas>

      <div className="ca-visual-label">
        <span className="ca-live-dot" />
        THE CODEARENA UNIVERSE
      </div>

      <div className="ca-orbit-tag ca-orbit-tag-one">
        <Code2 size={15} />
        CODE
      </div>

      <div className="ca-orbit-tag ca-orbit-tag-two">
        <Zap size={15} />
        COMPETE
      </div>
    </div>
  )
}

/* ----------------------------------
   DATA
---------------------------------- */

const features = [
  {
    icon: Code2,
    number: '01',
    title: 'Practice Problems',
    description:
      'Strengthen your programming fundamentals with structured coding challenges and practical problem-solving.',
    tag: 'BUILD SKILLS',
  },
  {
    icon: Trophy,
    number: '02',
    title: 'Compete & Win',
    description:
      'Challenge yourself in competitive contests and test your problem-solving speed against others.',
    tag: 'TEST YOURSELF',
  },
  {
    icon: Target,
    number: '03',
    title: 'Track Progress',
    description:
      'Understand your performance, discover weaknesses, and keep improving consistently.',
    tag: 'LEVEL UP',
  },
  {
    icon: Terminal,
    number: '04',
    title: 'Online Coding',
    description:
      'Write, test, and refine solutions in a dedicated coding environment.',
    tag: 'WRITE CODE',
  },
  {
    icon: BarChart3,
    number: '05',
    title: 'Performance Insights',
    description:
      'Follow your coding journey and understand how your skills develop over time.',
    tag: 'MEASURE GROWTH',
  },
  {
    icon: Users,
    number: '06',
    title: 'Developer Community',
    description:
      'Connect with fellow programmers, exchange ideas, and learn through collaboration.',
    tag: 'GROW TOGETHER',
  },
]

const steps = [
  {
    number: '01',
    title: 'Choose a challenge',
    description: 'Find a problem that matches your current skill level.',
  },
  {
    number: '02',
    title: 'Write your solution',
    description: 'Think logically, write clean code, and solve the problem.',
  },
  {
    number: '03',
    title: 'Test your logic',
    description: 'Run your solution and improve it when something goes wrong.',
  },
  {
    number: '04',
    title: 'Become better',
    description: 'Build consistency and grow through regular practice.',
  },
]

const platformHighlights = [
  {
    icon: Cpu,
    title: 'Think like an engineer',
    description:
      'Break complex problems into smaller steps and develop a structured approach to solving them.',
  },
  {
    icon: Swords,
    title: 'Challenge your limits',
    description:
      'Use competitive challenges to test your speed, accuracy, and logical thinking.',
  },
  {
    icon: Globe2,
    title: 'Grow with developers',
    description:
      'Learn from a community of programmers who share the same passion for building and improving.',
  },
]

/* ----------------------------------
   MAIN PAGE
---------------------------------- */

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Problems', href: '#features' },
    { label: 'Contests', href: '#contests' },
    { label: 'Leaderboard', href: '#leaderboard' },
    { label: 'Community', href: '#community' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'About', href: '#about' },
  ]

  return (
    <div className="ca-home">
      <style>{`
        .ca-home {
          --home-bg: #0B0F14;
          --home-card: #12191D;
          --home-lime: #B8F36B;
          --home-white: #F3F5F0;
          --home-muted: #899397;
          --home-border: rgba(243,245,240,0.09);
          min-height: 100vh;
          overflow: clip;
          background: var(--home-bg);
          color: var(--home-white);
          font-family: Inter, sans-serif;
        }

        .ca-home * { box-sizing: border-box; }

        .ca-home button, .ca-home a {
          -webkit-tap-highlight-color: transparent;
        }

        .ca-container {
          width: min(1320px, calc(100% - 72px));
          margin: 0 auto;
        }

        /* NAVIGATION - ALWAYS FIXED */

        .ca-navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
          height: 86px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          background: rgba(11,15,20,0.88);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
        }

        .ca-nav-inner {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        .ca-brand {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          flex-shrink: 0;
          color: var(--home-white);
          font-size: 23px;
          font-weight: 800;
          letter-spacing: -1px;
        }

        .ca-brand-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          color: #0B0F14;
          background: var(--home-lime);
          border-radius: 11px;
          box-shadow: 0 0 22px rgba(184,243,107,0.2);
        }

        .ca-brand span span { color: var(--home-lime); }

        .ca-nav-links {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: clamp(15px, 2vw, 29px);
        }

        .ca-nav-links a {
          position: relative;
          color: #B5BFBC;
          font-size: 14px;
          font-weight: 600;
          white-space: nowrap;
          transition: color 0.2s ease;
        }

        .ca-nav-links a::after {
          content: "";
          position: absolute;
          bottom: -9px;
          left: 0;
          width: 0;
          height: 2px;
          border-radius: 10px;
          background: var(--home-lime);
          transition: width 0.25s ease;
        }

        .ca-nav-links a:hover { color: var(--home-lime); }
        .ca-nav-links a:hover::after { width: 100%; }

        .ca-nav-actions {
          display: flex;
          align-items: center;
          gap: 18px;
          flex-shrink: 0;
        }

        .ca-login-link {
          color: #D0D5D2;
          font-size: 14px;
          font-weight: 700;
        }

        .ca-login-link:hover { color: var(--home-lime); }

        .ca-primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 48px;
          padding: 0 22px;
          border: 1px solid var(--home-lime);
          border-radius: 9px;
          background: var(--home-lime);
          color: #11170B;
          font-size: 14px;
          font-weight: 800;
          white-space: nowrap;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .ca-primary-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(184,243,107,0.2);
        }

        .ca-menu-button {
          display: none;
          width: 44px;
          height: 44px;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--home-border);
          border-radius: 10px;
          color: white;
          background: #151B1F;
        }

        .ca-mobile-menu { display: none; }

        .ca-home main { padding-top: 86px; }

        /* HERO */

        .ca-hero {
          position: relative;
          min-height: 760px;
          display: flex;
          align-items: center;
          padding: 65px 0 75px;
          isolation: isolate;
          scroll-margin-top: 100px;
        }

        .ca-hero::before {
          content: "";
          position: absolute;
          z-index: -1;
          top: 0;
          left: -18%;
          width: 750px;
          height: 750px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(91,135,52,0.15), transparent 68%);
          pointer-events: none;
        }

        .ca-hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          top: 0;
          right: -15%;
          width: 850px;
          height: 850px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(79,105,184,0.12), transparent 68%);
          pointer-events: none;
        }

        .ca-hero-grid {
          display: grid;
          grid-template-columns: 0.92fr 1.08fr;
          align-items: center;
          gap: 10px;
        }

        .ca-hero-copy {
          position: relative;
          z-index: 2;
          padding: 25px 0;
        }

        .ca-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 10px 15px;
          border: 1px solid rgba(184,243,107,0.2);
          border-radius: 50px;
          background: rgba(184,243,107,0.055);
          color: var(--home-lime);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .ca-eyebrow-dot, .ca-live-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--home-lime);
          box-shadow: 0 0 12px var(--home-lime);
        }

        .ca-hero h1 {
          max-width: 660px;
          margin: 30px 0 23px;
          color: var(--home-white);
          font-size: clamp(49px, 5.1vw, 76px);
          line-height: 1.04;
          font-weight: 800;
          letter-spacing: -4.7px;
        }

        .ca-hero h1 .ca-highlight {
          display: block;
          color: var(--home-lime);
        }

        .ca-hero-description {
          max-width: 510px;
          margin: 0;
          color: #A0ABAC;
          font-size: 16px;
          line-height: 1.9;
        }

        .ca-hero-actions {
          display: flex;
          align-items: center;
          gap: 25px;
          margin-top: 37px;
        }

        .ca-hero-actions .ca-primary-button {
          min-height: 56px;
          padding: 0 27px;
          font-size: 15px;
        }

        .ca-secondary-link {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #D1D7D3;
          font-size: 14px;
          font-weight: 700;
          transition: color 0.2s ease;
        }

        .ca-secondary-link:hover { color: var(--home-lime); }

        .ca-hero-note {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 37px;
          color: #899397;
          font-size: 13px;
        }

        .ca-hero-note svg { color: var(--home-lime); }

        /* CYBER GYROSCOPE VISUAL */

        .ca-home-visual {
          position: relative;
          width: 100%;
          height: 680px;
          overflow: visible;
          isolation: isolate;
        }

        .ca-home-visual canvas {
          position: relative;
          z-index: 1;
          width: 100% !important;
          height: 100% !important;
        }

        .ca-visual-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 690px;
          height: 690px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(184,243,107,0.18),
            rgba(100,130,190,0.10) 40%,
            transparent 72%
          );
          filter: blur(38px);
          animation: ca-glow-pulse 5s ease-in-out infinite alternate;
        }

        @keyframes ca-glow-pulse {
          from { opacity: 0.55; transform: translate(-50%, -50%) scale(0.9); }
          to { opacity: 1; transform: translate(-50%, -50%) scale(1.08); }
        }

        .ca-visual-label {
          position: absolute;
          z-index: 3;
          bottom: 25px;
          left: 50%;
          display: flex;
          align-items: center;
          gap: 9px;
          transform: translateX(-50%);
          color: #A2ADAA;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
          white-space: nowrap;
        }

        .ca-orbit-tag {
          position: absolute;
          z-index: 4;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 15px;
          border: 1px solid rgba(184,243,107,0.18);
          border-radius: 10px;
          background: rgba(15,22,24,0.76);
          color: #DCE7D6;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          box-shadow: 0 12px 35px rgba(0,0,0,0.2);
          backdrop-filter: blur(12px);
          animation: ca-tag-float 4s ease-in-out infinite;
        }

        .ca-orbit-tag svg { color: var(--home-lime); }
        .ca-orbit-tag-one { top: 22%; left: 0; }
        .ca-orbit-tag-two { right: 0; bottom: 23%; animation-delay: -2s; }

        @keyframes ca-tag-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        /* SECTION COMMON */

        .ca-section {
          padding: 110px 0;
          scroll-margin-top: 100px;
        }

        .ca-section-heading {
          max-width: 700px;
          margin: 0 auto 60px;
          text-align: center;
        }

        .ca-section-kicker {
          color: var(--home-lime);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2.4px;
        }

        .ca-section-heading h2 {
          margin: 18px 0 16px;
          color: var(--home-white);
          font-size: clamp(34px, 4vw, 49px);
          font-weight: 800;
          letter-spacing: -2px;
          line-height: 1.15;
        }

        .ca-section-heading p {
          margin: 0;
          color: var(--home-muted);
          font-size: 15px;
          line-height: 1.9;
        }

        /* FEATURES */

        .ca-features-section {
          position: relative;
          border-top: 1px solid rgba(255,255,255,0.055);
          border-bottom: 1px solid rgba(255,255,255,0.055);
          background: linear-gradient(180deg, rgba(255,255,255,0.012), rgba(255,255,255,0.025), rgba(255,255,255,0.012));
        }

        .ca-feature-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .ca-feature-card {
          position: relative;
          min-height: 285px;
          padding: 31px;
          overflow: hidden;
          border: 1px solid var(--home-border);
          border-radius: 17px;
          background: linear-gradient(145deg, rgba(30,38,41,0.8), rgba(16,22,25,0.8));
          transition: transform 0.3s ease, border-color 0.3s ease;
        }

        .ca-feature-card:hover {
          transform: translateY(-7px);
          border-color: rgba(184,243,107,0.35);
        }

        .ca-feature-card::after {
          content: "";
          position: absolute;
          right: -65px;
          bottom: -90px;
          width: 190px;
          height: 190px;
          border-radius: 50%;
          background: rgba(184,243,107,0.045);
          filter: blur(25px);
          pointer-events: none;
        }

        .ca-feature-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .ca-feature-icon {
          width: 50px;
          height: 50px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(184,243,107,0.18);
          border-radius: 13px;
          background: rgba(184,243,107,0.07);
          color: var(--home-lime);
        }

        .ca-feature-number { color: #687477; font-family: monospace; font-size: 13px; }

        .ca-feature-card h3 {
          margin: 29px 0 11px;
          color: #EDF1EC;
          font-size: 21px;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .ca-feature-card p {
          margin: 0;
          color: #9AA5A5;
          font-size: 14px;
          line-height: 1.85;
        }

        .ca-feature-tag {
          display: inline-block;
          margin-top: 23px;
          color: var(--home-lime);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.6px;
        }

        /* PLATFORM */

        .ca-platform-section { position: relative; overflow: hidden; }

        .ca-platform-section::before {
          content: "";
          position: absolute;
          top: 20%;
          left: -300px;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: rgba(100,130,190,0.07);
          filter: blur(90px);
          pointer-events: none;
        }

        .ca-platform-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
        }

        .ca-platform-card {
          position: relative;
          padding: 35px 30px;
          min-height: 245px;
          border: 1px solid var(--home-border);
          border-radius: 16px;
          background: rgba(20,27,31,0.68);
          transition: transform 0.3s ease, border-color 0.3s ease;
        }

        .ca-platform-card:hover {
          transform: translateY(-6px);
          border-color: rgba(184,243,107,0.3);
        }

        .ca-platform-card > svg { color: var(--home-lime); margin-bottom: 25px; }
        .ca-platform-card h3 { margin: 0 0 12px; color: #EDF1EC; font-size: 19px; }
        .ca-platform-card p { margin: 0; color: #929E9F; font-size: 14px; line-height: 1.85; }

        /* WORKFLOW */

        .ca-workflow {
          position: relative;
          border-top: 1px solid rgba(255,255,255,0.05);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          background: rgba(255,255,255,0.012);
        }

        .ca-workflow-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        .ca-step {
          position: relative;
          padding: 27px 22px;
          border-top: 1px solid rgba(184,243,107,0.3);
          background: linear-gradient(180deg, rgba(184,243,107,0.035), transparent 75%);
        }

        .ca-step-number { color: var(--home-lime); font-family: monospace; font-size: 14px; }
        .ca-step h3 { margin: 23px 0 11px; color: #E8ECE7; font-size: 17px; font-weight: 700; }
        .ca-step p { margin: 0; color: #929E9F; font-size: 13px; line-height: 1.85; }

        /* CONTESTS */

        .ca-contests-section {
          position: relative;
          padding: 105px 0;
          overflow: hidden;
          scroll-margin-top: 100px;
        }

        .ca-contest-panel {
          position: relative;
          display: grid;
          grid-template-columns: 1fr 0.8fr;
          align-items: center;
          gap: 45px;
          padding: 55px;
          overflow: hidden;
          border: 1px solid rgba(184,243,107,0.2);
          border-radius: 22px;
          background: radial-gradient(ellipse at 90% 40%, rgba(184,243,107,0.12), transparent 48%), linear-gradient(130deg, #19221D, #11191C 55%, #151B24);
        }

        .ca-contest-copy { position: relative; z-index: 2; }
        .ca-contest-copy h2 { margin: 17px 0; color: #F3F5F0; font-size: clamp(34px, 4vw, 48px); line-height: 1.12; letter-spacing: -2px; }
        .ca-contest-copy p { max-width: 520px; color: #A1ACAA; font-size: 15px; line-height: 1.9; }
        .ca-contest-visual { display: flex; align-items: center; justify-content: center; min-height: 220px; }

        .ca-contest-trophy {
          display: grid;
          place-items: center;
          width: 180px;
          height: 180px;
          border: 1px solid rgba(184,243,107,0.35);
          border-radius: 50%;
          background: radial-gradient(circle, rgba(184,243,107,0.18), rgba(184,243,107,0.025) 70%);
          color: var(--home-lime);
          box-shadow: 0 0 90px rgba(184,243,107,0.12);
          animation: ca-trophy-float 4s ease-in-out infinite;
        }

        .ca-contest-trophy svg { width: 85px; height: 85px; filter: drop-shadow(0 0 18px rgba(184,243,107,0.35)); }

        @keyframes ca-trophy-float {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50% { transform: translateY(-14px) rotate(3deg); }
        }

        /* LEADERBOARD */

        .ca-leaderboard-section { padding: 100px 0; scroll-margin-top: 100px; }

        .ca-leaderboard-panel {
          max-width: 900px;
          margin: 0 auto;
          padding: 28px;
          border: 1px solid var(--home-border);
          border-radius: 18px;
          background: linear-gradient(145deg, rgba(27,35,38,0.9), rgba(14,20,23,0.9));
        }

        .ca-leaderboard-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 8px 5px 22px;
          border-bottom: 1px solid var(--home-border);
        }

        .ca-leaderboard-heading h3 { margin: 0; color: #F0F3EF; font-size: 20px; }
        .ca-leaderboard-heading span { color: var(--home-lime); font-size: 11px; font-weight: 800; letter-spacing: 1.2px; }

        .ca-leaderboard-row {
          display: grid;
          grid-template-columns: 55px 1fr 120px;
          align-items: center;
          gap: 15px;
          padding: 19px 7px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .ca-leaderboard-row:last-child { border-bottom: 0; }
        .ca-rank { color: var(--home-lime); font-family: monospace; font-size: 15px; font-weight: 800; }

        .ca-player {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #E5EAE4;
          font-size: 14px;
          font-weight: 700;
        }

        .ca-player-icon {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: rgba(184,243,107,0.09);
          color: var(--home-lime);
        }

        .ca-player-score { color: #A6B0AD; font-family: monospace; font-size: 13px; text-align: right; }
        .ca-leaderboard-note { margin: 17px 5px 0; color: #758184; font-size: 11px; line-height: 1.7; }

        /* COMMUNITY - DEVELOPER NETWORK */

        .ca-community-section {
          position: relative;
          padding: 110px 0;
          scroll-margin-top: 100px;
          border-top: 1px solid rgba(255,255,255,0.05);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          background:
            radial-gradient(ellipse at 75% 50%, rgba(184,243,107,0.055), transparent 42%),
            linear-gradient(180deg, rgba(255,255,255,0.012), rgba(255,255,255,0.025));
          overflow: hidden;
        }

        .ca-community-content {
          display: grid;
          grid-template-columns: 0.85fr 1.15fr;
          align-items: center;
          gap: 65px;
        }

        .ca-community-copy { position: relative; z-index: 2; }

        .ca-community-copy h2 {
          margin: 17px 0;
          color: #F3F5F0;
          font-size: clamp(34px, 4vw, 48px);
          line-height: 1.15;
          letter-spacing: -2px;
        }

        .ca-community-copy p {
          color: #9AA5A5;
          font-size: 15px;
          line-height: 1.9;
        }

        .ca-community-points {
          display: grid;
          gap: 16px;
          margin-top: 28px;
        }

        .ca-community-point {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #D5DDD5;
          font-size: 14px;
          font-weight: 600;
        }

        .ca-community-point svg { color: var(--home-lime); flex-shrink: 0; }

        .ca-community-visual {
          position: relative;
          min-height: 470px;
          display: grid;
          place-items: center;
          overflow: hidden;
          isolation: isolate;
          border: 1px solid rgba(184,243,107,0.16);
          border-radius: 24px;
          background:
            radial-gradient(circle at 50% 50%, rgba(184,243,107,0.12), transparent 38%),
            radial-gradient(circle at 85% 15%, rgba(100,130,190,0.13), transparent 38%),
            #10171B;
          box-shadow:
            inset 0 0 80px rgba(0,0,0,0.25),
            0 25px 70px rgba(0,0,0,0.18);
        }

        .ca-community-grid-bg {
          position: absolute;
          inset: 0;
          opacity: 0.18;
          background-image:
            linear-gradient(rgba(184,243,107,0.13) 1px, transparent 1px),
            linear-gradient(90deg, rgba(184,243,107,0.13) 1px, transparent 1px);
          background-size: 42px 42px;
          mask-image: radial-gradient(ellipse at center, black, transparent 78%);
        }

        /* ORBITAL RINGS */

        .ca-network-orbit {
          position: absolute;
          left: 50%;
          top: 50%;
          border: 1px solid rgba(184,243,107,0.19);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        .ca-network-orbit-one {
          width: 245px;
          height: 245px;
          animation: ca-network-rotate 22s linear infinite;
        }

        .ca-network-orbit-two {
          width: 355px;
          height: 355px;
          border-color: rgba(129,158,255,0.22);
          transform: translate(-50%, -50%) rotateX(64deg);
          animation: ca-network-rotate-reverse 28s linear infinite;
        }

        .ca-network-orbit-three {
          width: 455px;
          height: 455px;
          border-style: dashed;
          border-color: rgba(184,243,107,0.12);
          animation: ca-network-rotate 38s linear infinite;
        }

        @keyframes ca-network-rotate {
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }

        @keyframes ca-network-rotate-reverse {
          to { transform: translate(-50%, -50%) rotateX(64deg) rotate(-360deg); }
        }

        /* CONNECTING LINES */

        .ca-network-connections {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
          overflow: visible;
        }

        .ca-network-connections path {
          fill: none;
          stroke: url(#networkGradient);
          stroke-width: 1.5;
          stroke-dasharray: 6 8;
          opacity: 0.65;
          animation: ca-network-flow 12s linear infinite;
        }

        @keyframes ca-network-flow {
          to { stroke-dashoffset: -140; }
        }

        /* CENTRAL CODEARENA HUB */

        .ca-network-core {
          position: relative;
          z-index: 3;
          width: 155px;
          min-height: 165px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid rgba(184,243,107,0.48);
          border-radius: 23px;
          background: linear-gradient(
            145deg,
            rgba(36,52,38,0.95),
            rgba(15,25,25,0.97)
          );
          box-shadow:
            0 0 55px rgba(184,243,107,0.16),
            inset 0 0 35px rgba(184,243,107,0.06);
          animation: ca-network-core-float 5s ease-in-out infinite;
        }

        .ca-network-core-icon {
          width: 67px;
          height: 67px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(184,243,107,0.3);
          border-radius: 18px;
          background: rgba(184,243,107,0.1);
          color: #B8F36B;
          box-shadow: 0 0 25px rgba(184,243,107,0.12);
        }

        .ca-network-core strong {
          color: #F3F5F0;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 1.5px;
        }

        .ca-network-core > span {
          color: #9DAAA1;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .ca-network-core-status {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 2px;
          color: #B8F36B;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .ca-network-core-status span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #B8F36B;
          box-shadow: 0 0 9px #B8F36B;
        }

        @keyframes ca-network-core-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }

        /* DEVELOPER CONNECTION NODES */

        .ca-network-node {
          position: absolute;
          z-index: 4;
          display: flex;
          align-items: center;
          gap: 9px;
          min-width: 135px;
          padding: 12px;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 13px;
          background: rgba(19,28,31,0.94);
          color: #E5EBE3;
          box-shadow: 0 12px 30px rgba(0,0,0,0.3);
          backdrop-filter: blur(14px);
          animation: ca-network-node-float 5s ease-in-out infinite;
        }

        .ca-network-node-icon {
          width: 31px;
          height: 31px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 9px;
          background: rgba(184,243,107,0.1);
          color: #B8F36B;
        }

        .ca-network-node-icon svg {
          width: 17px;
          height: 17px;
        }

        .ca-network-node > span {
          color: #DDE5DC;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .ca-network-node-one {
          top: 17%;
          left: 7%;
        }

        .ca-network-node-two {
          top: 17%;
          right: 7%;
          animation-delay: -1.2s;
        }

        .ca-network-node-three {
          bottom: 18%;
          left: 6%;
          animation-delay: -2.3s;
        }

        .ca-network-node-four {
          bottom: 18%;
          right: 6%;
          animation-delay: -3.1s;
        }

        @keyframes ca-network-node-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        /* FLOATING INFORMATION LABELS */

        .ca-network-float {
          position: absolute;
          z-index: 5;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 13px;
          border: 1px solid rgba(184,243,107,0.2);
          border-radius: 30px;
          background: rgba(184,243,107,0.09);
          color: #DCE8D2;
          font-size: 10px;
          font-weight: 700;
          box-shadow: 0 8px 25px rgba(0,0,0,0.2);
          backdrop-filter: blur(12px);
          animation: ca-network-label-float 4s ease-in-out infinite;
        }

        .ca-network-float svg {
          color: #B8F36B;
        }

        .ca-network-float-one {
          top: 7%;
          left: 50%;
          transform: translateX(-50%);
        }

        .ca-network-float-two {
          bottom: 7%;
          left: 50%;
          transform: translateX(-50%);
          animation-delay: -2s;
        }

        @keyframes ca-network-label-float {
          0%, 100% { margin-top: 0; }
          50% { margin-top: -7px; }
        }

        .ca-community-status {
          position: absolute;
          bottom: 22px;
          left: 50%;
          z-index: 6;
          display: flex;
          align-items: center;
          gap: 9px;
          transform: translateX(-50%);
          color: #A5B1A8;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.7px;
          white-space: nowrap;
        }

        .ca-community-status span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--home-lime);
          box-shadow: 0 0 12px var(--home-lime);
        }

        /* ABOUT */

        .ca-about-section { padding: 100px 0; scroll-margin-top: 100px; }

        .ca-about-panel { max-width: 900px; margin: 0 auto; text-align: center; }
        .ca-about-panel h2 { margin: 18px 0; color: #F3F5F0; font-size: clamp(34px, 4vw, 48px); letter-spacing: -2px; }
        .ca-about-panel p { max-width: 740px; margin: 0 auto; color: #9AA5A5; font-size: 15px; line-height: 2; }

        .ca-about-tags {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 12px;
          margin-top: 30px;
        }

        .ca-about-tags span {
          padding: 11px 17px;
          border: 1px solid rgba(184,243,107,0.18);
          border-radius: 30px;
          background: rgba(184,243,107,0.045);
          color: #C8D5C0;
          font-size: 12px;
          font-weight: 700;
        }

        /* CTA */

        .ca-cta-section { padding: 45px 0 110px; }

        .ca-cta {
          position: relative;
          padding: 75px 30px;
          overflow: hidden;
          border: 1px solid rgba(184,243,107,0.19);
          border-radius: 22px;
          background: radial-gradient(ellipse at 50% 120%, rgba(184,243,107,0.14), transparent 60%), linear-gradient(130deg, #19221D, #11191C 55%, #151B24);
          text-align: center;
        }

        .ca-cta::before, .ca-cta::after {
          content: "";
          position: absolute;
          width: 250px;
          height: 250px;
          border: 1px solid rgba(184,243,107,0.08);
          border-radius: 50%;
          pointer-events: none;
        }

        .ca-cta::before { top: -160px; left: -100px; }
        .ca-cta::after { right: -100px; bottom: -170px; }

        .ca-cta-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          margin: 0 auto 22px;
          border: 1px solid rgba(184,243,107,0.25);
          border-radius: 14px;
          color: var(--home-lime);
          background: rgba(184,243,107,0.08);
        }

        .ca-cta h2 {
          position: relative;
          margin: 0 auto 15px;
          color: var(--home-white);
          font-size: clamp(31px, 4vw, 47px);
          font-weight: 800;
          letter-spacing: -2px;
        }

        .ca-cta p { max-width: 520px; margin: 0 auto 29px; color: #A5B0AD; font-size: 14px; line-height: 1.9; }
        .ca-cta .ca-primary-button { position: relative; z-index: 1; }

        /* FOOTER */

        .ca-footer { padding: 35px 0; border-top: 1px solid rgba(255,255,255,0.07); }

        .ca-footer-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 22px;
        }

        .ca-footer-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #DDE3DD;
          font-size: 16px;
          font-weight: 800;
        }

        .ca-footer-brand svg { color: var(--home-lime); }
        .ca-footer-copy { color: #788487; font-size: 12px; }
        .ca-footer-links { display: flex; gap: 22px; }

        .ca-footer-links a {
          color: #9AA5A5;
          font-size: 12px;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        .ca-footer-links a:hover { color: var(--home-lime); }

        /* RESPONSIVE */

        @media (max-width: 1200px) {
          .ca-nav-links { gap: 15px; }
          .ca-nav-links a { font-size: 12px; }
          .ca-nav-actions { gap: 12px; }
          .ca-nav-actions .ca-primary-button { padding: 0 15px; }
        }

        @media (max-width: 1000px) {
          .ca-container { width: min(100% - 50px, 850px); }
          .ca-nav-links { display: none; }
          .ca-menu-button { display: flex; }

          .ca-mobile-menu {
            position: absolute;
            top: 86px;
            left: 0;
            right: 0;
            z-index: 30;
            display: flex;
            flex-direction: column;
            gap: 0;
            max-height: calc(100vh - 86px);
            overflow-y: auto;
            padding: 12px 25px 22px;
            border-bottom: 1px solid var(--home-border);
            background: rgba(11,15,20,0.98);
            backdrop-filter: blur(22px);
          }

          .ca-mobile-menu a {
            padding: 15px 5px;
            border-bottom: 1px solid rgba(255,255,255,0.055);
            color: #D4DBD6;
            font-size: 15px;
            font-weight: 600;
          }

          .ca-mobile-menu a:hover { color: var(--home-lime); }

          .ca-mobile-menu .ca-mobile-start {
            margin-top: 13px;
            padding: 14px 16px;
            border: 0;
            border-radius: 9px;
            background: var(--home-lime);
            color: #11170B;
            text-align: center;
            font-weight: 800;
          }

          .ca-hero-grid { grid-template-columns: 1fr 1fr; }
          .ca-hero h1 { font-size: clamp(43px, 5.5vw, 62px); }
          .ca-home-visual { height: 540px; }
          .ca-feature-grid { grid-template-columns: repeat(2, 1fr); }
          .ca-platform-grid { grid-template-columns: 1fr 1fr; }
          .ca-platform-card:last-child { grid-column: 1 / -1; }
          .ca-community-content { gap: 35px; }
          .ca-community-visual { min-height: 410px; }
        }

        @media (max-width: 700px) {
          .ca-container { width: min(100% - 38px, 560px); }
          .ca-navbar { height: 74px; }
          .ca-home main { padding-top: 74px; }
          .ca-mobile-menu { top: 74px; max-height: calc(100vh - 74px); }
          .ca-brand { font-size: 21px; }
          .ca-brand-icon { width: 36px; height: 36px; }
          .ca-nav-actions { gap: 12px; }
          .ca-nav-actions .ca-login-link { display: none; }

          .ca-hero { min-height: auto; padding: 65px 0 45px; }
          .ca-hero-grid { grid-template-columns: 1fr; gap: 0; }
          .ca-hero-copy { text-align: center; }
          .ca-hero h1 { max-width: 620px; margin-left: auto; margin-right: auto; font-size: clamp(45px, 9vw, 62px); }
          .ca-hero-description { margin: 0 auto; }
          .ca-hero-actions { justify-content: center; }
          .ca-hero-note { justify-content: center; }
          .ca-home-visual { width: min(100%, 570px); height: 480px; margin: 0 auto; }
          .ca-visual-glow { width: 420px; height: 420px; }

          .ca-section { padding: 80px 0; }
          .ca-workflow-grid { grid-template-columns: 1fr 1fr; row-gap: 25px; }

          .ca-contest-panel {
            grid-template-columns: 1fr;
            gap: 20px;
            padding: 38px 28px;
            text-align: center;
          }

          .ca-contest-copy p { margin-left: auto; margin-right: auto; }
          .ca-contest-copy .ca-primary-button { margin: 0 auto; }

          .ca-community-content { grid-template-columns: 1fr; gap: 35px; }
          .ca-community-copy { text-align: center; }
          .ca-community-points { width: fit-content; margin-left: auto; margin-right: auto; text-align: left; }
          .ca-community-visual { min-height: 390px; }
          .ca-leaderboard-panel { padding: 18px; }
        }

        @media (max-width: 480px) {
          .ca-container { width: calc(100% - 34px); }
          .ca-brand { font-size: 19px; }
          .ca-nav-actions .ca-primary-button { min-height: 41px; padding: 0 13px; font-size: 12px; }
          .ca-menu-button { width: 41px; height: 41px; }
          .ca-hero { padding-top: 52px; }
          .ca-eyebrow { font-size: 8px; letter-spacing: 1.1px; }
          .ca-hero h1 { margin-top: 25px; font-size: clamp(39px, 10.5vw, 49px); letter-spacing: -2.8px; }
          .ca-hero-description { font-size: 13px; }
          .ca-hero-actions { flex-direction: column; gap: 20px; }
          .ca-hero-actions .ca-primary-button { width: 100%; }
          .ca-home-visual { height: 380px; margin-top: 5px; }
          .ca-visual-glow { width: 320px; height: 320px; }
          .ca-orbit-tag { padding: 8px 10px; font-size: 9px; }
          .ca-visual-label { bottom: 3px; font-size: 8px; }

          .ca-section { padding: 70px 0; }
          .ca-section-heading { margin-bottom: 36px; }
          .ca-section-heading h2 { font-size: 32px; letter-spacing: -1.5px; }
          .ca-section-heading p { font-size: 13px; }
          .ca-feature-grid, .ca-platform-grid { grid-template-columns: 1fr; }
          .ca-platform-card:last-child { grid-column: auto; }
          .ca-feature-card { min-height: 235px; padding: 25px; }
          .ca-workflow-grid { grid-template-columns: 1fr; gap: 18px; }
          .ca-step { padding: 20px; }

          .ca-contests-section { padding: 70px 0; }
          .ca-contest-panel { padding: 32px 20px; }
          .ca-contest-copy h2 { font-size: 34px; }
          .ca-contest-visual { min-height: 170px; }
          .ca-contest-trophy { width: 135px; height: 135px; }
          .ca-contest-trophy svg { width: 65px; height: 65px; }

          .ca-leaderboard-section { padding: 70px 0; }
          .ca-leaderboard-heading h3 { font-size: 16px; }
          .ca-leaderboard-row { grid-template-columns: 35px 1fr 75px; gap: 8px; padding: 16px 2px; }
          .ca-player { gap: 8px; font-size: 12px; }
          .ca-player-icon { width: 30px; height: 30px; }
          .ca-player-score { font-size: 11px; }

          /* COMMUNITY MOBILE */
          .ca-community-section { padding: 75px 0; }
          .ca-community-visual { min-height: 320px; }

          .ca-network-orbit-one { width: 175px; height: 175px; }
          .ca-network-orbit-two { width: 245px; height: 245px; }
          .ca-network-orbit-three { width: 305px; height: 305px; }

          .ca-network-core {
            width: 112px;
            min-height: 125px;
            border-radius: 18px;
          }

          .ca-network-core-icon {
            width: 48px;
            height: 48px;
          }

          .ca-network-core-icon svg {
            width: 32px;
            height: 32px;
          }

          .ca-network-core strong { font-size: 10px; }
          .ca-network-core > span { font-size: 6px; }

          .ca-network-node {
            min-width: auto;
            gap: 5px;
            padding: 7px;
          }

          .ca-network-node-icon {
            width: 25px;
            height: 25px;
          }

          .ca-network-node > span { font-size: 8px; }

          .ca-network-node-one { top: 19%; left: 2%; }
          .ca-network-node-two { top: 19%; right: 2%; }
          .ca-network-node-three { bottom: 19%; left: 2%; }
          .ca-network-node-four { bottom: 19%; right: 2%; }

          .ca-network-float { padding: 7px 10px; font-size: 8px; }
          .ca-community-status { font-size: 7px; }

          .ca-about-section { padding: 75px 0; }
          .ca-about-panel h2 { font-size: 34px; }
          .ca-cta-section { padding: 20px 0 75px; }
          .ca-cta { padding: 55px 20px; }
          .ca-cta h2 { font-size: 32px; }

          .ca-footer-inner { flex-direction: column; text-align: center; }
          .ca-footer-links { flex-wrap: wrap; justify-content: center; }
        }

        @media (prefers-reduced-motion: reduce) {
          .ca-home *, .ca-home *::before, .ca-home *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* NAVIGATION */}
      <header className="ca-navbar">
        <div className="ca-container ca-nav-inner">
          <Link to="/" className="ca-brand" onClick={closeMenu}>
            <span className="ca-brand-icon">
              <Braces size={22} strokeWidth={2.7} />
            </span>
            <span>Code<span>Arena</span></span>
          </Link>

          <nav className="ca-nav-links">
            {navLinks.map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="ca-nav-actions">
            <Link to="/login" className="ca-login-link">
              Log in
            </Link>

            <Link to="/register" className="ca-primary-button">
              Get Started
              <ArrowRight size={15} />
            </Link>

            <button
              className="ca-menu-button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="ca-mobile-menu">
            {navLinks.map((link) => (
              <a key={link.label} href={link.href} onClick={closeMenu}>
                {link.label}
              </a>
            ))}

            <Link to="/login" onClick={closeMenu}>Log in</Link>

            <Link to="/register" className="ca-mobile-start" onClick={closeMenu}>
              Get Started
            </Link>
          </nav>
        )}
      </header>

      <main>
        {/* HERO */}
        <section className="ca-hero" id="home">
          <div className="ca-container ca-hero-grid">
            <motion.div
              className="ca-hero-copy"
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              <div className="ca-eyebrow">
                <span className="ca-eyebrow-dot" />
                YOUR NEXT LEVEL STARTS HERE
              </div>

              <h1>
                Think in logic.
                <span className="ca-highlight">Code without limits.</span>
              </h1>

              <p className="ca-hero-description">
                A place to sharpen your programming skills, solve
                meaningful challenges, compete with developers, and
                push your problem-solving abilities further.
              </p>

              <div className="ca-hero-actions">
                <Link to="/register" className="ca-primary-button">
                  Start Coding
                  <ArrowRight size={17} />
                </Link>

                <a href="#features" className="ca-secondary-link">
                  Explore platform
                  <ChevronDown size={17} />
                </a>
              </div>

              <div className="ca-hero-note">
                <CheckCircle2 size={16} />
                Practice. Improve. Compete. Repeat.
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.15 }}
            >
              <HeroScene />
            </motion.div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="ca-section ca-features-section" id="features">
          <div className="ca-container">
            <div className="ca-section-heading">
              <span className="ca-section-kicker">THE CODEARENA EXPERIENCE</span>
              <h2>
                Everything starts with
                <br />
                <span style={{ color: '#B8F36B' }}>one solution.</span>
              </h2>
              <p>
                Build stronger programming habits through focused
                practice, meaningful challenges, and continuous growth.
              </p>
            </div>

            <div className="ca-feature-grid">
              {features.map((feature, index) => {
                const Icon = feature.icon

                return (
                  <motion.article
                    key={feature.number}
                    className="ca-feature-card"
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                  >
                    <div className="ca-feature-top">
                      <div className="ca-feature-icon"><Icon size={24} /></div>
                      <span className="ca-feature-number">/ {feature.number}</span>
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                    <span className="ca-feature-tag">{feature.tag}</span>
                  </motion.article>
                )
              })}
            </div>
          </div>
        </section>

        {/* PLATFORM HIGHLIGHTS */}
        <section className="ca-section ca-platform-section" id="platform">
          <div className="ca-container">
            <div className="ca-section-heading">
              <span className="ca-section-kicker">BUILT FOR DEVELOPERS</span>
              <h2>
                More than just
                <br />
                <span style={{ color: '#B8F36B' }}>writing code.</span>
              </h2>
              <p>
                Develop the mindset, discipline, and confidence
                needed to become a stronger problem solver.
              </p>
            </div>

            <div className="ca-platform-grid">
              {platformHighlights.map((item, index) => {
                const Icon = item.icon

                return (
                  <motion.article
                    className="ca-platform-card"
                    key={item.title}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.12 }}
                  >
                    <Icon size={30} />
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </motion.article>
                )
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="ca-section ca-workflow" id="how-it-works">
          <div className="ca-container">
            <div className="ca-section-heading">
              <span className="ca-section-kicker">YOUR JOURNEY</span>
              <h2>
                From first attempt
                <br />
                to <span style={{ color: '#B8F36B' }}>better solutions.</span>
              </h2>
              <p>
                Consistent practice is the foundation of becoming a
                better programmer. Make every challenge count.
              </p>
            </div>

            <div className="ca-workflow-grid">
              {steps.map((step, index) => (
                <motion.article
                  key={step.number}
                  className="ca-step"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: index * 0.1 }}
                >
                  <span className="ca-step-number">/ {step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* CONTESTS */}
        <section className="ca-contests-section" id="contests">
          <div className="ca-container">
            <motion.div
              className="ca-contest-panel"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="ca-contest-copy">
                <span className="ca-section-kicker">COMPETITIVE PROGRAMMING</span>
                <h2>
                  Ready to take
                  <br />
                  on the challenge?
                </h2>
                <p>
                  Push your limits through timed coding challenges.
                  Think faster, write better solutions, and measure
                  your skills through competition.
                </p>
                <Link to="/register" className="ca-primary-button">
                  Enter the Arena
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="ca-contest-visual">
                <div className="ca-contest-trophy"><Trophy /></div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* LEADERBOARD */}
        <section className="ca-leaderboard-section" id="leaderboard">
          <div className="ca-container">
            <div className="ca-section-heading">
              <span className="ca-section-kicker">THE COMPETITIVE EDGE</span>
              <h2>
                Every solution
                <br />
                <span style={{ color: '#B8F36B' }}>moves you forward.</span>
              </h2>
              <p>
                A place to recognize consistency, celebrate progress,
                and challenge yourself to improve.
              </p>
            </div>

            <motion.div
              className="ca-leaderboard-panel"
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
            >
              <div className="ca-leaderboard-heading">
                <h3>Leaderboard Preview</h3>
                <span>RANKINGS</span>
              </div>

              {[
                { rank: '01', name: 'Top Problem Solver', score: 'TOP 1' },
                { rank: '02', name: 'Consistent Coder', score: 'TOP 2' },
                { rank: '03', name: 'Logic Builder', score: 'TOP 3' },
              ].map((player) => (
                <div className="ca-leaderboard-row" key={player.rank}>
                  <span className="ca-rank">#{player.rank}</span>
                  <div className="ca-player">
                    <span className="ca-player-icon"><Code2 size={17} /></span>
                    {player.name}
                  </div>
                  <span className="ca-player-score">{player.score}</span>
                </div>
              ))}

              <p className="ca-leaderboard-note">
                Illustrative preview only. Actual rankings will appear
                when leaderboard data is connected.
              </p>
            </motion.div>
          </div>
        </section>

        {/* COMMUNITY - DEVELOPER NETWORK */}
        <section className="ca-community-section" id="community">
          <div className="ca-container ca-community-content">
            <motion.div
              className="ca-community-copy"
              initial={{ opacity: 0, x: -25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="ca-section-kicker">DEVELOPER COMMUNITY</span>

              <h2>
                Better together.
                <br />
                <span style={{ color: '#B8F36B' }}>Stronger through code.</span>
              </h2>

              <p>
                Programming is not just about solving problems alone.
                Learn from different approaches, exchange ideas, and
                grow alongside people who love building things.
              </p>

              <div className="ca-community-points">
                <div className="ca-community-point">
                  <CheckCircle2 size={18} />
                  Learn through shared knowledge
                </div>
                <div className="ca-community-point">
                  <CheckCircle2 size={18} />
                  Discover different problem-solving approaches
                </div>
                <div className="ca-community-point">
                  <CheckCircle2 size={18} />
                  Keep challenging yourself
                </div>
              </div>
            </motion.div>

            <motion.div
              className="ca-community-visual"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <div className="ca-community-grid-bg" />

              {/* Animated orbital rings */}
              <div className="ca-network-orbit ca-network-orbit-one" />
              <div className="ca-network-orbit ca-network-orbit-two" />
              <div className="ca-network-orbit ca-network-orbit-three" />

              {/* Developer connection lines */}
              <svg
                className="ca-network-connections"
                viewBox="0 0 600 470"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient
                    id="networkGradient"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#B8F36B" />
                    <stop offset="100%" stopColor="#819EFF" />
                  </linearGradient>
                </defs>

                <path d="M300 235 L115 105" />
                <path d="M300 235 L485 105" />
                <path d="M300 235 L105 365" />
                <path d="M300 235 L495 365" />
                <path d="M115 105 Q300 15 485 105" />
                <path d="M105 365 Q300 455 495 365" />
              </svg>

              {/* Central CodeArena node */}
              <div className="ca-network-core">
                <div className="ca-network-core-icon">
                  <Braces size={42} />
                </div>

                <strong>CODEARENA</strong>
                <span>DEVELOPER NETWORK</span>

                <div className="ca-network-core-status">
                  <span />
                  CONNECTED
                </div>
              </div>

              {/* Connected developer nodes */}
              <div className="ca-network-node ca-network-node-one">
                <div className="ca-network-node-icon">
                  <Code2 />
                </div>
                <span>Code Sharing</span>
              </div>

              <div className="ca-network-node ca-network-node-two">
                <div className="ca-network-node-icon">
                  <MessageCircle />
                </div>
                <span>Discussions</span>
              </div>

              <div className="ca-network-node ca-network-node-three">
                <div className="ca-network-node-icon">
                  <GitBranch />
                </div>
                <span>Collaboration</span>
              </div>

              <div className="ca-network-node ca-network-node-four">
                <div className="ca-network-node-icon">
                  <Trophy />
                </div>
                <span>Achievements</span>
              </div>

              {/* Floating information labels */}
              <div className="ca-network-float ca-network-float-one">
                <Users size={15} />
                <span>Collaboration</span>
              </div>

              <div className="ca-network-float ca-network-float-two">
                <Sparkles size={15} />
                <span>Shared Learning</span>
              </div>

              <div className="ca-community-status">
                <span />
                CONNECT. SHARE. IMPROVE.
              </div>
            </motion.div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="ca-about-section" id="about">
          <div className="ca-container">
            <motion.div
              className="ca-about-panel"
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="ca-section-kicker">ABOUT CODEARENA</span>

              <h2>
                Built around the
                <span style={{ color: '#B8F36B' }}> love of logic.</span>
              </h2>

              <p>
                CodeArena is a developer-focused platform designed to
                bring coding practice, competitive programming, and
                personal improvement together. Whether you are
                strengthening fundamentals or taking on challenging
                problems, every step is an opportunity to learn.
              </p>

              <div className="ca-about-tags">
                <span>Problem Solving</span>
                <span>Programming</span>
                <span>Competition</span>
                <span>Continuous Learning</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="ca-cta-section">
          <div className="ca-container">
            <motion.div
              className="ca-cta"
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="ca-cta-icon"><Sparkles size={25} /></div>

              <h2>Ready to enter the arena?</h2>

              <p>
                Your next coding challenge is waiting.
                Start building your skills one problem at a time.
              </p>

              <Link to="/register" className="ca-primary-button">
                Create your account
                <ArrowRight size={16} />
              </Link>
            </motion.div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="ca-footer">
        <div className="ca-container ca-footer-inner">
          <div className="ca-footer-brand">
            <Braces size={20} />
            CodeArena
          </div>

          <span className="ca-footer-copy">
            © {new Date().getFullYear()} CodeArena. Built for problem solvers.
          </span>

          <div className="ca-footer-links">
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <a href="#home">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
