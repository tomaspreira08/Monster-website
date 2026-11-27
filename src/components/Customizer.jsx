import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Palette, Grid, Type, Sparkles, Check, Pipette } from 'lucide-react';
import CanScene from './Can3D';
import { FLAVORS } from '../data/flavors';

const CAN_COLORS = [
  '#121214', '#ffffff', '#dc2626', '#2563eb', '#16a34a', '#9333ea', '#ea580c', '#eab308',
  '#06b6d4', '#ec4899', '#14b8a6', '#a855f7'
];
const PATTERN_COLORS = [
  '#84cc16', '#ffffff', '#000000', '#38bdf8', '#f43f5e', '#facc15', '#c084fc', '#fb923c',
  '#22d3ee', '#f472b6', '#4ade80', '#a3e635'
];
const PATTERNS = [
  { id: 'claws', name: 'Garras' },
  { id: 'cyber', name: 'Cyber' },
  { id: 'camo', name: 'Camo' },
  { id: 'carbon', name: 'Carbono' },
  { id: 'hex', name: 'Hexágonos' },
  { id: 'lightning', name: 'Relâmpagos' },
  { id: 'splatter', name: 'Splatter' },
  { id: 'topo', name: 'Topográfico' },
  { id: 'zebra', name: 'Zebra' },
  { id: 'glitch', name: 'Glitch' },
];

const FONTS = [
  { id: 'impact', name: 'Impacto', css: 'font-black tracking-tight not-italic', style: { fontFamily: 'Impact, "Arial Black", sans-serif' } },
  { id: 'cyber', name: 'Futurista', css: 'font-extrabold tracking-widest uppercase not-italic', style: { fontFamily: 'Orbitron, Rajdhani, sans-serif' } },
  { id: 'street', name: 'Street', css: 'font-black italic tracking-normal', style: { fontFamily: '"Arial Black", Impact, sans-serif' } },
  { id: 'mono', name: 'Mono', css: 'font-mono font-bold tracking-tight not-italic', style: { fontFamily: '"Courier New", monospace' } },
  { id: 'tribal', name: 'Tribal', css: 'font-black tracking-wider uppercase not-italic', style: { fontFamily: '"Cinzel Decorative", "Papyrus", Georgia, serif' } },
  { id: 'gothic', name: 'Gótica', css: 'font-normal tracking-normal not-italic', style: { fontFamily: '"UnifrakturMaguntia", "Old English Text MT", Georgia, serif' } },
  { id: 'arcade', name: 'Arcade', css: 'font-normal tracking-tight not-italic text-[10px]', style: { fontFamily: '"Press Start 2P", "VT323", "Courier New", monospace' } },
  { id: 'brush', name: 'Brush', css: 'font-bold italic tracking-normal text-sm', style: { fontFamily: '"Brush Script MT", "Segoe Script", cursive' } },
];

function hexToHsv(hex) {
  let clean = (hex || '#000000').replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { h: 120, s: 100, v: 50 };
  }
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;

  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
}

function hsvToHex(h, s, v) {
  const sat = s / 100;
  const val = v / 100;
  const c = val * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = val - c;

  let r1 = 0, g1 = 0, b1 = 0;
  if (h >= 0 && h < 60) { r1 = c; g1 = x; b1 = 0; }
  else if (h >= 60 && h < 120) { r1 = x; g1 = c; b1 = 0; }
  else if (h >= 120 && h < 180) { r1 = 0; g1 = c; b1 = x; }
  else if (h >= 180 && h < 240) { r1 = 0; g1 = x; b1 = c; }
  else if (h >= 240 && h < 300) { r1 = x; g1 = 0; b1 = c; }
  else { r1 = c; g1 = 0; b1 = x; }

  const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`.toUpperCase();
}

function MiniColorPicker({ value, onChange, label }) {
  const boxRef = useRef(null);
  const hueRef = useRef(null);
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [hexInput, setHexInput] = useState((value || '#000000').toUpperCase());
  const [draggingBox, setDraggingBox] = useState(false);
  const [draggingHue, setDraggingHue] = useState(false);

  const hsvRef = useRef(hsv);
  hsvRef.current = hsv;

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const upper = (value || '#000000').toUpperCase();
    setHexInput(upper);
    if (/^#[0-9A-F]{6}$/.test(upper)) {
      setHsv(prev => {
        if (hsvToHex(prev.h, prev.s, prev.v) === upper) return prev;
        return hexToHsv(upper);
      });
    }
  }, [value]);

  const updateFromBox = (clientX, clientY) => {
    if (!boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    const s = Math.round((x / rect.width) * 100);
    const v = Math.round((1 - y / rect.height) * 100);

    const next = { ...hsvRef.current, s, v };
    hsvRef.current = next;
    setHsv(next);

    const hex = hsvToHex(next.h, next.s, next.v);
    setHexInput(hex);
    onChangeRef.current(hex);
  };

  const updateFromHue = (clientX) => {
    if (!hueRef.current) return;
    const rect = hueRef.current.getBoundingClientRect();
    if (!rect.width) return;

    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const h = Math.round((x / rect.width) * 360);

    const next = { ...hsvRef.current, h };
    hsvRef.current = next;
    setHsv(next);

    const hex = hsvToHex(next.h, next.s, next.v);
    setHexInput(hex);
    onChangeRef.current(hex);
  };

  useEffect(() => {
    if (!draggingBox && !draggingHue) return;

    const handleMove = (e) => {
      if (e.cancelable) e.preventDefault();
      const point = e.touches && e.touches.length ? e.touches[0] : e;
      if (draggingBox) updateFromBox(point.clientX, point.clientY);
      if (draggingHue) updateFromHue(point.clientX);
    };

    const handleUp = () => {
      setDraggingBox(false);
      setDraggingHue(false);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [draggingBox, draggingHue]);

  const handleHexChange = (e) => {
    let val = e.target.value.toUpperCase();
    if (!val.startsWith('#')) val = '#' + val.replace('#', '');
    setHexInput(val);
    if (/^#[0-9A-F]{6}$/.test(val)) {
      const next = hexToHsv(val);
      hsvRef.current = next;
      setHsv(next);
      onChangeRef.current(val);
    }
  };

  const pureHueHex = hsvToHex(hsv.h, 100, 100);

  return (
    <div className="bg-zinc-950/90 border border-zinc-800 rounded-xl p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
          <Pipette size={12} className="text-green-400" /> {label}
        </span>

        <div className="flex items-center gap-1.5">
          <span
            className="w-5 h-5 rounded-md border border-zinc-600 shrink-0"
            style={{ backgroundColor: /^#[0-9A-F]{6}$/i.test(hexInput) ? hexInput : value }}
          />
          <input
            type="text"
            maxLength={7}
            value={hexInput}
            onChange={handleHexChange}
            placeholder="#84CC16"
            className="w-20 bg-zinc-900 border border-zinc-700 focus:border-green-500 rounded-md px-2 py-0.5 text-[11px] font-mono text-white uppercase outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-[1fr_84px] gap-2.5 items-center">
        {/* Quadro Sat / Valor */}
        <div
          ref={boxRef}
          onMouseDown={(e) => {
            e.preventDefault();
            setDraggingBox(true);
            updateFromBox(e.clientX, e.clientY);
          }}
          onTouchStart={(e) => {
            if (e.cancelable) e.preventDefault();
            setDraggingBox(true);
            const t = e.touches[0];
            updateFromBox(t.clientX, t.clientY);
          }}
          className="relative h-14 rounded-lg cursor-crosshair overflow-hidden border border-zinc-700 touch-none"
          style={{
            backgroundColor: pureHueHex,
            backgroundImage:
              'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
          }}
        >
          <div
            className="absolute w-3.5 h-3.5 rounded-full border-2 border-white shadow-[0_0_4px_rgba(0,0,0,0.9)] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: `${hsv.s}%`,
              top: `${100 - hsv.v}%`,
            }}
          />
        </div>

        {/* Barra de Matiz (Hue) */}
        <div className="space-y-1.5">
          <div
            ref={hueRef}
            onMouseDown={(e) => {
              e.preventDefault();
              setDraggingHue(true);
              updateFromHue(e.clientX);
            }}
            onTouchStart={(e) => {
              if (e.cancelable) e.preventDefault();
              setDraggingHue(true);
              const t = e.touches[0];
              updateFromHue(t.clientX);
            }}
            className="relative h-3.5 rounded-full cursor-pointer border border-zinc-700 touch-none"
            style={{
              background: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
            }}
          >
            <div
              className="absolute top-1/2 w-2.5 h-4 rounded-sm bg-white border border-black shadow-[0_0_2px_rgba(0,0,0,0.8)] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ left: `${(hsv.h / 360) * 100}%` }}
            />
          </div>

          <div className="text-[10px] font-mono text-zinc-500 text-center">
            H:{hsv.h}° S:{hsv.s}% V:{hsv.v}%
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Customizer({ flavor, initialData, isEditing, onBack, onSave }) {
  const [selectedFlavor, setSelectedFlavor] = useState(
    initialData?.flavorName
      ? FLAVORS.find(f => f.name === initialData.flavorName) || { name: initialData.flavorName, color: initialData.patternColor }
      : flavor || null
  );

  const [canColor, setCanColor] = useState(initialData ? initialData.canColor : '#121214');
  const [selectedPattern, setSelectedPattern] = useState(initialData ? initialData.selectedPattern : 'claws');
  const [patternColor, setPatternColor] = useState(initialData ? initialData.patternColor : '#84cc16');
  const [customName, setCustomName] = useState(initialData ? initialData.customName : 'O TEU NOME AQUI');
  const [fontStyle, setFontStyle] = useState(initialData?.fontStyle || 'impact');
  const [fontScale, setFontScale] = useState(initialData?.fontScale || 1);
  const [colorTarget, setColorTarget] = useState('can');

  const [activeTab, setActiveTab] = useState(!selectedFlavor ? 'flavor' : 'color');

  const handleSelectFlavor = (item) => {
    setSelectedFlavor(item);
    setPatternColor(item.color);
  };

  const decreaseFont = () => {
    setFontScale((prev) => Math.max(0.7, Number((prev - 0.1).toFixed(2))));
  };

  const increaseFont = () => {
    setFontScale((prev) => Math.min(1.4, Number((prev + 0.1).toFixed(2))));
  };

  const currentFont = FONTS.find(f => f.id === fontStyle);
  const activeSwatches = colorTarget === 'can' ? CAN_COLORS : PATTERN_COLORS;
  const activeColorValue = colorTarget === 'can' ? canColor : patternColor;
  const setActiveColorValue = colorTarget === 'can' ? setCanColor : setPatternColor;

  return (
    <div className="flex flex-col h-full justify-between bg-zinc-950 text-white select-none">
      
      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-900/90 backdrop-blur-md z-10">
        <button onClick={onBack} className="p-2 text-zinc-400 hover:text-white flex items-center gap-1 text-sm font-medium cursor-pointer">
          <ArrowLeft size={18} /> Voltar
        </button>
        
        <div className="text-center">
          <h2 className="text-sm font-bold tracking-wide">Monster Lab 3D</h2>
          <span className={`text-[10px] uppercase tracking-widest font-mono ${selectedFlavor ? 'text-green-400' : 'text-amber-400'}`}>
            {selectedFlavor ? selectedFlavor.name : 'Sem sabor selecionado'}
          </span>
        </div>

        <button 
          onClick={() => {
            if (!selectedFlavor) {
              alert('Escolhe primeiro um sabor na aba Sabores!');
              setActiveTab('flavor');
              return;
            }
            onSave({
              flavorName: selectedFlavor.name,
              canColor,
              patternColor,
              selectedPattern,
              fontStyle,
              fontScale,
              customName: customName || 'Edição Limitada',
              date: new Date().toLocaleDateString()
            });
          }}
          className={`text-xs font-bold px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors shadow-lg ${
            selectedFlavor 
              ? 'bg-green-500 hover:bg-green-400 text-black shadow-green-500/20' 
              : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
          }`}
        >
          {isEditing ? 'Guardar Alterações' : 'Guardar Lata'}
        </button>
      </div>

      {/* Área 3D */}
      <div className="flex-1 relative min-h-[260px]">
        <CanScene 
          canColor={canColor}
          patternColor={patternColor}
          selectedPattern={selectedPattern}
          customName={customName}
          flavorName={selectedFlavor ? selectedFlavor.name : 'ESCOLHE UM SABOR'}
          fontStyle={fontStyle}
          fontScale={fontScale}
        />
      </div>

      {/* Painel de Controlo Inferior */}
      <div className="bg-zinc-900 border-t border-zinc-800 p-4 rounded-t-3xl space-y-3.5 z-10">
        
        {/* Tabs de Navegação */}
        <div className="grid grid-cols-4 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800/80">
          <button
            onClick={() => setActiveTab('flavor')}
            className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
              activeTab === 'flavor' ? 'bg-green-500 text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Sparkles size={14} /> Sabores
            {!selectedFlavor && activeTab !== 'flavor' && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('color')}
            className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'color' ? 'bg-green-500 text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Palette size={14} /> Cores
          </button>

          <button
            onClick={() => setActiveTab('pattern')}
            className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'pattern' ? 'bg-green-500 text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Grid size={14} /> Padrão
          </button>

          <button
            onClick={() => setActiveTab('text')}
            className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'text' ? 'bg-green-500 text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Type size={14} /> Texto
          </button>
        </div>

        {/* Conteúdo das Tabs */}
        <div className="min-h-[155px] flex flex-col justify-center">
          
          {/* ABA 1: SABORES */}
          {activeTab === 'flavor' && (
            <div className="grid grid-cols-2 gap-2 max-h-[155px] overflow-y-auto pr-1">
              {FLAVORS.map((item) => {
                const isSelected = selectedFlavor?.name === item.name;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectFlavor(item)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-green-500/15 border-green-500 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="overflow-hidden pr-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-xs font-bold text-white truncate">{item.name}</span>
                      </div>
                      <p className="text-[10px] text-zinc-500 truncate mt-0.5">{item.description}</p>
                    </div>
                    {isSelected && <Check size={14} className="text-green-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* ABA 2: CORES */}
          {activeTab === 'color' && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setColorTarget('can')}
                  className={`py-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    colorTarget === 'can' ? 'bg-zinc-800 text-white border border-zinc-700' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full border border-white/40" style={{ backgroundColor: canColor }} />
                  Base da Lata
                </button>
                <button
                  type="button"
                  onClick={() => setColorTarget('pattern')}
                  className={`py-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    colorTarget === 'pattern' ? 'bg-zinc-800 text-white border border-zinc-700' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full border border-white/40" style={{ backgroundColor: patternColor }} />
                  Garras e Detalhes
                </button>
              </div>

              <div className="flex gap-1.5 overflow-x-auto py-0.5">
                {activeSwatches.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setActiveColorValue(c)}
                    className={`w-6 h-6 rounded-full border-2 shrink-0 cursor-pointer transition-transform ${
                      activeColorValue.toUpperCase() === c.toUpperCase()
                        ? 'border-green-400 scale-110'
                        : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>

              <MiniColorPicker
                label={colorTarget === 'can' ? 'Cor Personalizada (Base)' : 'Cor Personalizada (Garras)'}
                value={activeColorValue}
                onChange={setActiveColorValue}
              />
            </div>
          )}

          {/* ABA 3: PADRÃO */}
          {activeTab === 'pattern' && (
            <div className="grid grid-cols-2 gap-2 max-h-[155px] overflow-y-auto pr-1">
              {PATTERNS.map((pat) => (
                <button
                  key={pat.id}
                  onClick={() => setSelectedPattern(pat.id)}
                  className={`p-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider cursor-pointer transition-all ${
                    selectedPattern === pat.id
                      ? 'bg-green-500/20 border-green-500 text-green-400'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {pat.name}
                </button>
              ))}
            </div>
          )}

          {/* ABA 4: TEXTO, FONTE E TAMANHO */}
          {activeTab === 'text' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] text-zinc-400 uppercase font-semibold">
                  Nome da Edição
                </label>

                <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-0.5">
                  <button
                    type="button"
                    onClick={decreaseFont}
                    className="text-xs font-bold text-zinc-300 hover:text-green-400 px-1 cursor-pointer"
                    title="Diminuir letra"
                  >
                    A-
                  </button>
                  <span className="text-[10px] font-mono text-zinc-400 w-9 text-center">
                    {Math.round(fontScale * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={increaseFont}
                    className="text-xs font-bold text-zinc-300 hover:text-green-400 px-1 cursor-pointer"
                    title="Aumentar letra"
                  >
                    A+
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Ex: EDIÇÃO TOMÁS"
                style={{
                  ...currentFont?.style,
                  fontSize: `${Math.round(14 * fontScale)}px`,
                }}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-green-500 rounded-xl px-4 py-2 text-white outline-none uppercase"
              />

              <div>
                <span className="text-[11px] text-zinc-400 uppercase font-semibold block mb-1">
                  Fonte do Texto
                </span>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {FONTS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFontStyle(f.id)}
                      style={f.style}
                      className={`px-3 py-1.5 rounded-lg border text-xs shrink-0 cursor-pointer transition-all ${f.css} ${
                        fontStyle === f.id
                          ? 'bg-green-500/20 border-green-500 text-green-400'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}