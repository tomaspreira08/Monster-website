import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

const FONT_CONFIGS = {
  impact: {
    family: 'Impact, "Arial Black", sans-serif',
    weight: '900',
    italic: false,
  },
  cyber: {
    family: 'Orbitron, Rajdhani, "Segoe UI", sans-serif',
    weight: '800',
    italic: false,
  },
  street: {
    family: '"Arial Black", Impact, sans-serif',
    weight: '900',
    italic: true,
  },
  mono: {
    family: '"Courier New", Consolas, monospace',
    weight: '700',
    italic: false,
  },
  tribal: {
    family: '"Cinzel Decorative", "Papyrus", Georgia, serif',
    weight: '900',
    italic: false,
  },
  gothic: {
    family: '"UnifrakturMaguntia", "Old English Text MT", Georgia, serif',
    weight: '400',
    italic: false,
  },
  arcade: {
    family: '"Press Start 2P", "VT323", "Courier New", monospace',
    weight: '400',
    italic: false,
  },
  brush: {
    family: '"Brush Script MT", "Segoe Script", cursive',
    weight: '700',
    italic: true,
  },
};

function getCanvasFont(fontStyle, size) {
  const cfg = FONT_CONFIGS[fontStyle] || FONT_CONFIGS.impact;
  const stylePrefix = cfg.italic ? 'italic ' : '';
  const finalSize = Math.round(size);
  return `${stylePrefix}${cfg.weight} ${finalSize}px ${cfg.family}`;
}

function createCanTexture({
  canColor,
  patternColor,
  selectedPattern,
  customName,
  flavorName,
  fontStyle = 'impact',
  fontScale = 1,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // 1. Fundo Base da Lata
  ctx.fillStyle = canColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. Desenhar o Padrão à volta da lata toda
  ctx.save();
  ctx.fillStyle = patternColor;
  ctx.strokeStyle = patternColor;

  if (selectedPattern === 'claws') {
    ctx.globalAlpha = 0.35;
    for (let i = -500; i < 1500; i += 90) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 45, 0);
      ctx.lineTo(i - 250, 1024);
      ctx.lineTo(i - 295, 1024);
      ctx.closePath();
      ctx.fill();
    }
  } else if (selectedPattern === 'cyber') {
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 4;
    for (let x = 0; x < 1024; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1024);
      ctx.stroke();
    }
    for (let y = 0; y < 1024; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }
  } else if (selectedPattern === 'camo') {
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 45; i++) {
      const x = (i * 197) % 1024;
      const y = (i * 313) % 1024;
      const r = 40 + (i % 5) * 20;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (selectedPattern === 'carbon') {
    ctx.globalAlpha = 0.4;
    for (let x = 0; x < 1024; x += 24) {
      for (let y = 0; y < 1024; y += 24) {
        ctx.fillRect(x, y, 10, 10);
      }
    }
  } else if (selectedPattern === 'hex') {
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    const r = 36;
    const dx = r * 1.5;
    const dy = r * Math.sqrt(3);
    for (let col = 0; col < 22; col++) {
      for (let row = 0; row < 20; row++) {
        const cx = col * dx;
        const cy = row * dy + (col % 2 === 1 ? dy / 2 : 0);
        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const angle = (Math.PI / 3) * a;
          const px = cx + r * Math.cos(angle);
          const py = cy + r * Math.sin(angle);
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else if (selectedPattern === 'lightning') {
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 5;
    for (let bolt = 0; bolt < 14; bolt++) {
      let lx = (bolt * 79) % 1024;
      let ly = 0;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      while (ly < 1024) {
        ly += 64;
        lx += ((bolt * 37 + ly) % 70) - 35;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }
  } else if (selectedPattern === 'splatter') {
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 110; i++) {
      const sx = (i * 251 + 43) % 1024;
      const sy = (i * 419 + 17) % 1024;
      const sr = 6 + (i % 7) * 5;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((sx + 25) % 1024, (sy + 18) % 1024, sr * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (selectedPattern === 'topo') {
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    for (let y = -60; y < 1100; y += 38) {
      ctx.beginPath();
      for (let x = 0; x <= 1024; x += 16) {
        const wave =
          Math.sin(x * 0.012 + y * 0.01) * 28 +
          Math.cos(x * 0.025 - y * 0.015) * 14;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  } else if (selectedPattern === 'zebra') {
    ctx.globalAlpha = 0.35;
    for (let y = -40; y < 1080; y += 72) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 32) {
        const offset = Math.sin(x * 0.018 + y * 0.03) * 22;
        ctx.lineTo(x, y + offset);
      }
      for (let x = 1024; x >= 0; x -= 32) {
        const offset = Math.sin(x * 0.018 + y * 0.03) * 22 + 26;
        ctx.lineTo(x, y + offset);
      }
      ctx.closePath();
      ctx.fill();
    }
  } else if (selectedPattern === 'glitch') {
    ctx.globalAlpha = 0.42;
    for (let i = 0; i < 75; i++) {
      const gx = (i * 173) % 980;
      const gy = (i * 293) % 1010;
      const gw = 35 + (i % 6) * 28;
      const gh = 6 + (i % 3) * 6;
      ctx.fillRect(gx, gy, gw, gh);
    }
  }
  ctx.restore();

  // Sombra suave no centro para destacar o logótipo
  const grad = ctx.createRadialGradient(512, 512, 50, 512, 512, 420);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // 3. Logótipo das 3 Garras da Monster no Centro (x = 512)
  ctx.save();
  ctx.fillStyle = patternColor;
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 20;

  ctx.beginPath();
  ctx.moveTo(410, 310);
  ctx.lineTo(445, 330);
  ctx.lineTo(435, 650);
  ctx.lineTo(415, 690);
  ctx.lineTo(405, 640);
  ctx.lineTo(415, 360);
  ctx.lineTo(395, 345);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(495, 290);
  ctx.lineTo(535, 315);
  ctx.lineTo(525, 680);
  ctx.lineTo(505, 720);
  ctx.lineTo(495, 670);
  ctx.lineTo(500, 345);
  ctx.lineTo(480, 330);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(580, 315);
  ctx.lineTo(620, 340);
  ctx.lineTo(605, 645);
  ctx.lineTo(585, 685);
  ctx.lineTo(575, 635);
  ctx.lineTo(585, 365);
  ctx.lineTo(565, 350);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Texto Personalizado no Topo da Lata (com escala ajustável)
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  const baseCustomSize = fontStyle === 'arcade' ? 28 : 38;
  ctx.font = getCanvasFont(fontStyle, baseCustomSize * fontScale);
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 10;
  ctx.fillText((customName || 'O TEU NOME AQUI').toUpperCase(), 512, 180);
  ctx.restore();

  // 5. Tipografia "MONSTER ENERGY" e Sabor em baixo
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = getCanvasFont(fontStyle, fontStyle === 'arcade' ? 36 : 48);
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.95)';
  ctx.shadowBlur = 12;
  ctx.fillText('MONSTER', 512, 790);

  ctx.font = getCanvasFont(fontStyle, fontStyle === 'arcade' ? 16 : 22);
  ctx.fillStyle = '#E4E4E7';
  ctx.fillText('E N E R G Y', 512, 825);

  ctx.font = getCanvasFont(fontStyle, fontStyle === 'arcade' ? 20 : 28);
  ctx.fillStyle = patternColor;
  ctx.fillText((flavorName || 'EDITION').toUpperCase(), 512, 870);

  ctx.font = '700 20px monospace';
  ctx.fillStyle = '#A1A1AA';
  ctx.fillText('500ml', 512, 920);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function CylinderCan({
  canColor,
  patternColor,
  selectedPattern,
  customName,
  flavorName,
  fontStyle,
  fontScale,
}) {
  const texture = useMemo(() => {
    return createCanTexture({
      canColor,
      patternColor,
      selectedPattern,
      customName,
      flavorName,
      fontStyle,
      fontScale,
    });
  }, [canColor, patternColor, selectedPattern, customName, flavorName, fontStyle, fontScale]);

  return (
    <group rotation={[0, -Math.PI, 0]}>
      {/* Corpo Principal da Lata com a Textura Embrulhada */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.2, 1.2, 4.4, 72]} />
        <meshStandardMaterial
          map={texture}
          metalness={0.62}
          roughness={0.24}
        />
      </mesh>

      {/* Cravagem / Anel Superior do Corpo */}
      <mesh position={[0, 2.21, 0]}>
        <cylinderGeometry args={[1.21, 1.21, 0.04, 72]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Ombro / Rebordo Superior Metálico */}
      <mesh position={[0, 2.33, 0]}>
        <cylinderGeometry args={[1.03, 1.2, 0.22, 72]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.96} roughness={0.14} />
      </mesh>

      {/* Tampa Superior */}
      <mesh position={[0, 2.45, 0]}>
        <cylinderGeometry args={[1.03, 1.03, 0.03, 72]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.95} roughness={0.18} />
      </mesh>

      {/* Patilha / Pull Tab no Topo */}
      <mesh position={[0, 2.485, 0.18]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.24, 0.03, 0.52]} />
        <meshStandardMaterial color="#f4f4f5" metalness={0.96} roughness={0.12} />
      </mesh>

      {/* Rebordo Inferior Metálico */}
      <mesh position={[0, -2.31, 0]}>
        <cylinderGeometry args={[1.2, 1.05, 0.22, 72]} />
        <meshStandardMaterial color="#a1a1aa" metalness={0.94} roughness={0.22} />
      </mesh>

      {/* Base Inferior Fechada */}
      <mesh position={[0, -2.43, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 0.03, 72]} />
        <meshStandardMaterial color="#71717a" metalness={0.9} roughness={0.28} />
      </mesh>
    </group>
  );
}

export default function CanScene({
  canColor,
  patternColor,
  selectedPattern,
  customName,
  flavorName,
  fontStyle,
  fontScale,
}) {
  const [hasInteracted, setHasInteracted] = useState(false);

  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
      {/* Imagem PNG no canto superior direito a indicar rotação 360° */}
      <img
        src="/360_3.png"
        alt="Rotação 360 graus"
        className={`absolute top-3 right-3 z-10 w-12 h-12 
          `}
      />

      <Canvas camera={{ position: [0, 0, 6.8], fov: 48 }}>
        <ambientLight intensity={1.6} />
        <directionalLight position={[5, 5, 5]} intensity={2.2} />
        <directionalLight position={[-5, 2, -5]} intensity={1.2} />

        <CylinderCan
          canColor={canColor}
          patternColor={patternColor}
          selectedPattern={selectedPattern}
          customName={customName}
          flavorName={flavorName}
          fontStyle={fontStyle}
          fontScale={fontScale}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3.5}
          maxPolarAngle={Math.PI / 1.4}
          onStart={() => setHasInteracted(true)}
        />
      </Canvas>
    </div>
  );
}