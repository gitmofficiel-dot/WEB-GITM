import React, { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Text, Html } from '@react-three/drei';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { Box, Activity, Cpu, Wifi } from 'lucide-react';

class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.warn("WebGL Canvas crashed:", error);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full min-h-[400px] flex items-center justify-center text-[#A08B6D] bg-[#17110C]">
          <p className="text-center px-4">
            WebGL is not supported or hardware acceleration is disabled on your device.<br/>
            3D Virtual Lab is unavailable.
          </p>
        </div>
      );
    }
    return this.props.children; 
  }
}
// A simple 3D component representing an IoT/Edge AI Node
function TechNode({ position, color, label, icon: Icon, testData }) {
  const meshRef = useRef();
  const [hovered, setHover] = useState(false);
  const [active, setActive] = useState(false);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y = time * 0.5;
      meshRef.current.rotation.z = Math.sin(time * 2) * 0.1;
    }
  });

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <mesh
          ref={meshRef}
          scale={active ? 1.2 : 1}
          onClick={() => setActive(!active)}
          onPointerOver={() => setHover(true)}
          onPointerOut={() => setHover(false)}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial 
            color={hovered ? '#B4552D' : color} 
            metalness={0.8}
            roughness={0.2}
            emissive={active ? '#B4552D' : '#17110C'}
            emissiveIntensity={0.5}
          />
        </mesh>
        
        {/* HTML Overlay attached to the 3D object */}
        {(hovered || active) && (
          <Html position={[0, 1.5, 0]} center>
              <div className="bg-[#FFFDF7]/ dark:bg-[#17110C]/ backdrop-blur-md border border-[#B4552D]/30 text-[#FFF8EC] p-3 rounded-xl shadow-2xl w-48 animate-fade-in-up pointer-events-none">
                <div className="flex items-center gap-2 mb-2 text-[#C99B2F]">
                  <Icon size={16} />
                  <h4 className="font-bold text-sm font-sans font-bold tracking-tight">{label}</h4>
                </div>
                {active && testData ? (
                  <div className="text-xs text-[#4A3F33] dark:text-[#D9B98A] space-y-1">
                    <p className="text-[#2E6B4F] font-bold mb-2">Status: Active & Streaming</p>
                    <div className="font-mono bg-[#F6EFE3] dark:bg-[#221B14] p-2 rounded border border-[#E7DCC6] dark:border-[#3A2F22] text-[10px] break-words overflow-y-auto max-h-32 scrollbar-thin scrollbar-thumb-[#4A3F33]">
                      <span className="text-[#C99B2F]">ID:</span> {testData.id} <br/>
                      {testData.title && <><span className="text-[#C99B2F]">Title:</span> {testData.title}<br/></>}
                      {testData.name && <><span className="text-[#C99B2F]">Name:</span> {testData.name}<br/></>}
                      {testData.email && <><span className="text-[#C99B2F]">Email:</span> {testData.email}<br/></>}
                      {testData.body && <><span className="text-[#C99B2F]">Data:</span> {testData.body.substring(0, 50)}...<br/></>}
                      {testData.completed !== undefined && <><span className="text-[#C99B2F]">Status:</span> {testData.completed ? 'Pass' : 'Fail'}<br/></>}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#4A3F33] dark:text-[#D9B98A]">
                    Click to activate node and view data streams.
                  </p>
                )}
              </div>
          </Html>
        )}
      </Float>
    </group>
  );
}

const txt = (lang, en, ar, fr, zh) => lang === 'ar' ? ar : lang === 'fr' ? fr : lang === 'zh' ? zh : en;

export default function VirtualLab() {
  const { lang } = useLanguage();
  const [testDataItems, setTestDataItems] = useState([]);
  const [dataType, setDataType] = useState('posts');
  const [loading, setLoading] = useState(false);

  const fetchData = async (type) => {
    setLoading(true);
    setDataType(type);
    
    // Realistic Edge AI & IoT node telemetry simulation
    const simulatedSensors = [
      {
        id: 'node-01',
        name: 'STM32-H7 Dual Core MCU',
        title: 'Core Computing Cluster',
        body: `CPU Frequency: 480 MHz | Core Temp: ${(38 + Math.random() * 8).toFixed(1)}°C | RAM: 1024 KB (62% used) | AI Inference: ${(14.2 + Math.random() * 2).toFixed(2)}ms (MobileNet-v2)`
      },
      {
        id: 'node-02',
        name: 'Environmental Sensor Pod Alpha',
        title: 'Atmospheric & Soil Telemetry',
        body: `Ambient Temp: ${(22 + Math.random() * 4).toFixed(1)}°C | Humidity: ${(45 + Math.random() * 10).toFixed(0)}% | Pressure: ${(1013 + Math.random() * 5).toFixed(1)} hPa | Gas Index: 88 AQI`
      },
      {
        id: 'node-03',
        name: 'LoRaWAN + 5G Gateway Hub',
        title: 'Long-Range Mesh Uplink',
        body: `Uplink Signal (RSSI): -${(75 + Math.random() * 10).toFixed(0)} dBm | SNR: +8.5 dB | Packet Delivery: 99.8% | Active Nodes: 18 Nodes`
      }
    ];

    setTestDataItems(simulatedSensors);
    setLoading(false);
  };

  React.useEffect(() => {
    fetchData('telemetry');
  }, []);

  return (
    <div className="animate-fade-in-up w-full h-full flex flex-col pt-8">
      <div className="mb-8 text-center max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-sans font-bold tracking-tight font-bold gradient-text mb-4">
          {txt(lang, 'GITM 3D Virtual Lab', 'مختبر GITM الافتراضي 3D', 'Laboratoire Virtuel 3D', 'GITM 3D虚拟实验室')}
        </h1>
        <p className="text-[#4A3F33] dark:text-[#A08B6D]">
          {txt(
            lang, 
            'Interact with our Edge AI and IoT hardware nodes in real-time. Drag to rotate, scroll to zoom, click nodes to interact.', 
            'تفاعل مع عقد أجهزة الذكاء الاصطناعي وإنترنت الأشياء في الوقت الفعلي. اسحب للتدوير، قم بالتمرير للتكبير، انقر على العقد للتفاعل.',
            'Interagissez avec nos nœuds matériels. Faites glisser pour faire pivoter.',
            '实时与我们的硬件节点交互。'
          )}
        </p>
      </div>

      <div className="flex-1 min-h-[600px] w-full relative rounded-3xl overflow-hidden glass-card border-2 border-[#B4552D]/20 shadow-sm group">
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          <span className="px-3 py-1 bg-[#B4552D]/20 text-[#B4552D] border border-[#B4552D]/30 rounded-full text-xs font-bold uppercase backdrop-blur-md">
            <span className="inline-block w-2 h-2 rounded-full bg-[#B4552D] animate-pulse mr-2 rtl:ml-2 rtl:mr-0"></span>
            Live Render
          </span>
          <span className="px-3 py-1 bg-[#B4552D]/20 text-[#B4552D] border border-[#B4552D]/30 rounded-full text-xs font-bold uppercase backdrop-blur-md">
            WebGL 2.0
          </span>
        </div>

        {/* 3D Canvas - Optimized for performance */}
        <WebGLErrorBoundary>
          <Canvas camera={{ position: [0, 2, 8], fov: 50 }} dpr={[1, 1.5]} performance={{ min: 0.5 }}>
            <color attach="background" args={['#17110C']} />
            <ambientLight intensity={0.8} />
            <spotLight position={[10, 10, 10]} angle={0.2} penumbra={1} intensity={2} color="#B4552D" />
            <pointLight position={[-10, -10, -10]} intensity={1.5} color="#1E4D3B" />
            
            <Suspense fallback={null}>
              {/* Main Center Node */}
              <TechNode position={[0, 0, 0]} color="#2B2118" label="Core Processing Unit" icon={Cpu} testData={testDataItems[0]} />
              
              {/* Satellite Nodes */}
              <TechNode position={[-3, 1, -2]} color="#3A2F22" label="Sensor Array Alpha" icon={Activity} testData={testDataItems[1]} />
              <TechNode position={[3, -1, 1]} color="#3A2F22" label="Comms Module (5G)" icon={Wifi} testData={testDataItems[2]} />
            </Suspense>
            
            <OrbitControls 
              enablePan={false}
              minPolarAngle={Math.PI / 4}
              maxPolarAngle={Math.PI / 2}
              autoRotate
              autoRotateSpeed={0.5}
            />
          </Canvas>
        </WebGLErrorBoundary>

        {/* Bottom controls overlay */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 bg-[#FFFDF7]/ dark:bg-[#17110C]/ backdrop-blur-md px-8 py-4 rounded-3xl border border-[#B4552D]/30 shadow-sm">
          <div className="flex gap-2">
            <button 
              onClick={() => fetchData('telemetry')}
              disabled={loading}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${dataType === 'telemetry' ? 'bg-[#8F3E1E] text-[#FFF8EC] shadow-sm' : 'bg-[#F6EFE3] dark:bg-[#221B14] text-[#4A3F33] dark:text-[#D9B98A] hover:bg-[#3A2F22] border border-[#E7DCC6] dark:border-[#3A2F22]'}`}
            >
              Live Telemetry
            </button>
            <button 
              onClick={() => fetchData('nodes')}
              disabled={loading}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${dataType === 'nodes' ? 'bg-[#B4552D] text-[#FFF8EC] shadow-sm' : 'bg-[#F6EFE3] dark:bg-[#221B14] text-[#4A3F33] dark:text-[#D9B98A] hover:bg-[#3A2F22] border border-[#E7DCC6] dark:border-[#3A2F22]'}`}
            >
              Cluster Nodes
            </button>
            <button 
              onClick={() => fetchData('logs')}
              disabled={loading}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${dataType === 'logs' ? 'bg-[#173B2C] text-[#FFF8EC] shadow-sm' : 'bg-[#F6EFE3] dark:bg-[#221B14] text-[#4A3F33] dark:text-[#D9B98A] hover:bg-[#3A2F22] border border-[#E7DCC6] dark:border-[#3A2F22]'}`}
            >
              System Logs
            </button>
          </div>
          <p className="text-xs font-medium text-[#4A3F33] dark:text-[#A08B6D]">Left Click Node: View Data | Drag: Rotate | Scroll: Zoom</p>
        </div>
      </div>
    </div>
  );
}
