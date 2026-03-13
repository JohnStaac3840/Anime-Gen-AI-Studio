
import React, { useState } from 'react';
import { X, Layout, Zap, Box, Type, Palette, ShieldCheck, Sparkles, Layers, MessageSquareText } from 'lucide-react';
import { LogoDesignState } from '../types';

interface LogoDesignerProps {
  isOpen: boolean;
  onClose: () => void;
  onForge: (prompt: string) => void;
}

const CONCEPTS = [
  { id: 'shonen', label: 'Shōnen', desc: 'Bold, energetic, high-contrast colors' },
  { id: 'dark_fantasy', label: 'Dark Fantasy', desc: 'Gothic, weathered, grim atmosphere' },
  { id: 'legendary', label: 'Legendary', desc: 'Ancient, ornate, gold/silver filigree' },
  { id: 'mythical', label: 'Mythical', desc: 'Ethereal, glowing, cosmic energy' },
  { id: 'cinematic', label: 'Cinematic', desc: 'Realistic textures, dramatic lighting' }
];

const STRUCTURES = ['Emblem + Title', 'Symbol Only', 'Text Only'];
const LAYOUTS = ['Horizontal', 'Vertical', 'Stacked'];
const ELEMENTS = ['Fire', 'Water', 'Wind', 'Earth', 'Lightning', 'Shadow', 'Ice'];
const ANIMALS = ['Dragon', 'Wolf', 'Eagle', 'Serpent', 'Lion', 'Phoenix'];
const FOCUS = ['Fist', 'Hand', 'Eye', 'Claw', 'Crest', 'Sword'];
const TYPO_STYLES = ['Sharp Anime Serif', 'Brush-stroke Style', 'Forged Metal', 'Carved Stone'];
const TYPO_EFFECTS = ['Cracks', 'Inner Glow', 'Chrome', 'Beveled'];
const ACCENT_COLORS = ['Blood Red', 'Electric Blue', 'Crimson & Deep Blue', 'Deep Purple', 'Emerald Green', 'Golden Amber', 'Ash Grey'];
const BASE_COLORS = ['Pure Black', 'Dark Slate', 'Midnight Navy', 'Deep Charcoal'];
const GLOW_COLORS = ['Soft White', 'Cyan Neon', 'Vivid Red', 'Golden Sun'];

const LogoDesigner: React.FC<LogoDesignerProps> = ({ isOpen, onClose, onForge }) => {
  const [userCustomPrompt, setUserCustomPrompt] = useState('');
  const [design, setDesign] = useState<LogoDesignState & { glowColor: string }>({
    concept: 'shonen',
    structure: 'Emblem + Title',
    layout: 'Horizontal',
    elements: ['Fire'],
    animals: ['Dragon'],
    focus: 'Crest',
    typography: 'Sharp Anime Serif',
    typoEffects: ['Inner Glow'],
    baseColor: 'Pure Black',
    accentColor: 'Crimson & Deep Blue',
    glowColor: 'Soft White',
    glow: 75
  });

  if (!isOpen) return null;

  const handleToggleArray = (key: 'elements' | 'animals' | 'typoEffects', value: string) => {
    setDesign(prev => ({
      ...prev,
      [key]: prev[key].includes(value) 
        ? prev[key].filter(v => v !== value) 
        : [...prev[key], value]
    }));
  };

  const constructLogoPrompt = () => {
    let basePrompt = `Professional anime studio logo design sheet for an anime titled "The Wielder of Elements and Animals". 
    Concept Vibe: ${design.concept}. 
    Structure: ${design.structure} in ${design.layout} layout. 
    The emblem combines elements of ${design.elements.join(', ')} and features a ${design.animals.join(', ')} motif with a central ${design.focus}. 
    Typography: ${design.typography} with ${design.typoEffects.join(' and ')} effects. 
    Color Palette: ${design.baseColor} base background with ${design.accentColor} accents.
    Glow: ${design.glowColor} glow with ${design.glow}% intensity.
    Presentation: Display three variations on a clean studio grey background: 1. Primary full-color logo, 2. Symbol-only version, 3. Minimalist black-and-white silhouette. 
    Style rules: High readability, clean silhouette, cinematic lighting, dramatic shadows, professional vector-like quality.`;

    if (userCustomPrompt.trim()) {
      basePrompt += ` Additional studio instructions: ${userCustomPrompt.trim()}`;
    }

    return basePrompt;
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl w-full max-w-6xl h-[90vh] overflow-hidden flex flex-col shadow-[0_0_60px_rgba(79,70,229,0.2)]">
        
        {/* Header */}
        <div className="p-6 border-b border-indigo-500/20 flex items-center justify-between bg-gradient-to-r from-indigo-900/50 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/40">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight italic uppercase">Logo Designer Workspace</h2>
              <p className="text-[10px] text-indigo-300 uppercase font-bold tracking-[0.2em]">Anime Production Module v1.0</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors bg-slate-800/50 rounded-full">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Main Workspace Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-slate-950/30">
          
          {/* Custom Prompt Box at Top */}
          <div className="mb-8 p-6 bg-indigo-950/20 border border-indigo-500/10 rounded-3xl shadow-inner">
            <label className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-[0.2em] mb-3">
              <MessageSquareText className="w-4 h-4" />
              Additional Studio Instructions / Custom Details
            </label>
            <textarea
              value={userCustomPrompt}
              onChange={(e) => setUserCustomPrompt(e.target.value)}
              placeholder="e.g. 'Add subtle lightning cracks to the emblem, make the font look slightly weathered...'"
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-600 outline-none transition-all resize-none min-h-[100px]"
            />
            <p className="mt-2 text-[10px] text-slate-600 italic">This text will be synthesized with your configuration choices below for a final high-fidelity result.</p>
          </div>

          <div className="h-px bg-slate-800 mb-8" />

          {/* Grid of Configuration Boxes */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Box 1: Concept */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-2 uppercase tracking-widest">
                <Sparkles className="w-4 h-4" /> 1. Concept Vibe
              </h3>
              <div className="space-y-2">
                {CONCEPTS.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setDesign(prev => ({ ...prev, concept: c.id }))}
                    className={`w-full p-3 rounded-xl border text-left transition-all ${
                      design.concept === c.id 
                        ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-600/20' 
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-800/80'
                    }`}
                  >
                    <p className="text-sm font-bold">{c.label}</p>
                    <p className="text-[10px] opacity-70">{c.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Box 2: Structure */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-2 uppercase tracking-widest">
                  <Layout className="w-4 h-4" /> 2. Structure & Layout
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {STRUCTURES.map(s => (
                    <button
                      key={s}
                      onClick={() => setDesign(prev => ({ ...prev, structure: s }))}
                      className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                        design.structure === s ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-600/10' : 'bg-slate-800 border-slate-700 text-slate-500'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Orientation</p>
                <div className="flex gap-2">
                  {LAYOUTS.map(l => (
                    <button
                      key={l}
                      onClick={() => setDesign(prev => ({ ...prev, layout: l }))}
                      className={`flex-1 py-2 rounded-lg border text-[10px] font-bold transition-all ${
                        design.layout === l ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-600/10' : 'bg-slate-800 border-slate-700 text-slate-500'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Box 3: Symbol / Emblem */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-2 uppercase tracking-widest">
                <Box className="w-4 h-4" /> 3. Symbol / Emblem
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Elements</p>
                  <div className="flex flex-wrap gap-1">
                    {ELEMENTS.map(e => (
                      <button
                        key={e}
                        onClick={() => handleToggleArray('elements', e)}
                        className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                          design.elements.includes(e) ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Animal Motif</p>
                  <div className="flex flex-wrap gap-1">
                    {ANIMALS.map(a => (
                      <button
                        key={a}
                        onClick={() => handleToggleArray('animals', a)}
                        className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                          design.animals.includes(a) ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Central Focus</p>
                  <select 
                    value={design.focus}
                    onChange={(e) => setDesign(prev => ({ ...prev, focus: e.target.value }))}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500"
                  >
                    {FOCUS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Box 4: Typography */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-2 uppercase tracking-widest">
                <Type className="w-4 h-4" /> 4. Typography
              </h3>
              <div className="space-y-4">
                <select 
                  value={design.typography}
                  onChange={(e) => setDesign(prev => ({ ...prev, typography: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-300 rounded-lg p-2 text-xs font-bold focus:ring-1 focus:ring-indigo-500"
                >
                  {TYPO_STYLES.map(ts => <option key={ts} value={ts}>{ts}</option>)}
                </select>
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Text Effects</p>
                  <div className="grid grid-cols-2 gap-2">
                    {TYPO_EFFECTS.map(te => (
                      <button
                        key={te}
                        onClick={() => handleToggleArray('typoEffects', te)}
                        className={`py-2 rounded-lg border text-[10px] font-bold transition-all ${
                          design.typoEffects.includes(te) ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-600/20' : 'bg-slate-800 border-slate-700 text-slate-500'
                        }`}
                      >
                        {te}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Box 5: Color Palette */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-2 uppercase tracking-widest">
                <Palette className="w-4 h-4" /> 5. Color Palette
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Base Color</p>
                  <div className="grid grid-cols-2 gap-1 mb-4">
                    {BASE_COLORS.map(bc => (
                      <button
                        key={bc}
                        onClick={() => setDesign(prev => ({ ...prev, baseColor: bc }))}
                        className={`py-1 rounded text-[10px] font-bold transition-all ${
                          design.baseColor === bc ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {bc}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Accent Color</p>
                  <div className="grid grid-cols-2 gap-1 mb-4">
                    {ACCENT_COLORS.map(c => (
                      <button
                        key={c}
                        onClick={() => setDesign(prev => ({ ...prev, accentColor: c }))}
                        className={`py-1 rounded text-[10px] font-bold transition-all ${
                          design.accentColor === c ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Glow Color</p>
                  <div className="grid grid-cols-2 gap-1 mb-4">
                    {GLOW_COLORS.map(gc => (
                      <button
                        key={gc}
                        onClick={() => setDesign(prev => ({ ...prev, glowColor: gc }))}
                        className={`py-1 rounded text-[10px] font-bold transition-all ${
                          design.glowColor === gc ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {gc}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                    <span>Glow Intensity</span>
                    <span className="text-indigo-400">{design.glow}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="100" 
                    value={design.glow}
                    onChange={(e) => setDesign(prev => ({ ...prev, glow: parseInt(e.target.value) }))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Box 6: Rules */}
            <div className="bg-slate-900/50 border border-indigo-500/20 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-2 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4" /> 6. Studio Rules
              </h3>
              <div className="space-y-3">
                {[
                  'Enforcing High Readability',
                  'Optimizing Silhouette',
                  'Animation-Ready Geometry',
                  'Zero-Clutter Policy',
                  'High Contrast Grading'
                ].map(rule => (
                  <div key={rule} className="flex items-center gap-2 text-[10px] text-slate-400 font-bold bg-slate-800/50 p-2 rounded-lg border border-slate-700">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    {rule}
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t border-slate-800">
                 <p className="text-[9px] text-slate-600 italic">Rules are automatically injected into the Forge engine for studio-quality results.</p>
              </div>
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-indigo-500/20 bg-slate-900 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Final Design Prompt Preview</p>
            <p className="text-[10px] text-slate-500 max-w-xl truncate italic">"{constructLogoPrompt().substring(0, 150)}..."</p>
          </div>
          <button
            onClick={() => onForge(constructLogoPrompt())}
            className="w-full md:w-auto px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-[0_10px_30px_rgba(79,70,229,0.3)] hover:scale-[1.02] active:scale-[0.98]"
          >
            <Zap className="w-5 h-5 fill-current" />
            Forge Logo Sheet
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoDesigner;
