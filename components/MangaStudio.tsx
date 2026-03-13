
import { X, Layout, Zap, Image as ImageIcon, MessageSquareText, Sparkles, BookOpen, Layers, Type, Paintbrush, Quote, ArrowLeftRight, Navigation, Maximize2, Plus, GripVertical, Trash2, LayoutGrid, LayoutTemplate, Columns, Rows, Move } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';

interface MangaStudioProps {
  isOpen: boolean;
  onClose: () => void;
  onForge: (prompt: string, sourceImages: string[]) => void;
}

interface PanelLayout {
  id: string;
  label: string;
  panels: number;
  icon: React.ReactNode;
  description: string;
}

const PANEL_LAYOUTS: PanelLayout[] = [
  { id: 'single', label: 'Splash Page', panels: 1, description: 'One high-impact cinematic panel', icon: <div className="w-8 h-10 border-2 border-current rounded-sm flex items-center justify-center"><div className="w-6 h-8 bg-current/20"></div></div> },
  { id: 'split-v', label: 'Vertical Split', panels: 2, description: 'Classic 2-panel vertical sequence', icon: <div className="w-8 h-10 border-2 border-current rounded-sm flex"><div className="flex-1 border-r border-current bg-current/10"></div><div className="flex-1 bg-current/20"></div></div> },
  { id: 'split-h', label: 'Horizontal Split', panels: 2, description: 'Dynamic 2-panel horizontal stack', icon: <div className="w-8 h-10 border-2 border-current rounded-sm flex flex-col"><div className="flex-1 border-b border-current bg-current/10"></div><div className="flex-1 bg-current/20"></div></div> },
  { id: 'triple-t', label: 'Triple Tier', panels: 3, description: 'Three horizontal narrative tiers', icon: <div className="w-8 h-10 border-2 border-current rounded-sm flex flex-col"><div className="flex-1 border-b border-current bg-current/5"></div><div className="flex-1 border-b border-current bg-current/15"></div><div className="flex-1 bg-current/25"></div></div> },
  { id: 'grid-4', label: '4-Panel Grid', panels: 4, description: 'Traditional yonkoma or 4-panel grid', icon: <div className="w-8 h-10 border-2 border-current rounded-sm grid grid-cols-2 grid-rows-2"><div className="border-r border-b border-current bg-current/5"></div><div className="border-b border-current bg-current/10"></div><div className="border-r border-current bg-current/15"></div><div className="bg-current/20"></div></div> },
  { id: 'dynamic-3', label: 'Dynamic Action', panels: 3, description: 'Diagonal cinematic action cuts', icon: <div className="w-8 h-10 border-2 border-current rounded-sm relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1/2 border-b border-current bg-current/5"></div><div className="absolute bottom-0 left-0 w-1/2 h-1/2 border-r border-current bg-current/15"></div><div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-current/25"></div></div> }
];

const MANGA_STYLES = [
  'Classic 90s Inked', 
  'Modern Seinen (High Detail)', 
  'Sketchy Shonen', 
  'Clean Lineart', 
  'Heavy Contrast / Noir', 
  'Water-ink Wash'
];

const MangaStudio: React.FC<MangaStudioProps> = ({ isOpen, onClose, onForge }) => {
  const [sourceImages, setSourceImages] = useState<string[]>([]);
  const [panelAssignments, setPanelAssignments] = useState<(number | null)[]>([null]);
  const [selectedLayout, setSelectedLayout] = useState<string>('single');
  const [activePanelIndex, setActivePanelIndex] = useState<number | null>(0);
  
  const [customPrompt, setCustomPrompt] = useState('');
  const [mangaText, setMangaText] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('Modern Seinen (High Detail)');
  const [readingDirection, setReadingDirection] = useState<'RTL' | 'LTR' | 'Single'>('RTL');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const layout = PANEL_LAYOUTS.find(l => l.id === selectedLayout);
    if (layout) {
      const newAssignments = Array(layout.panels).fill(null);
      // Try to preserve previous assignments if possible
      panelAssignments.forEach((val, idx) => {
        if (idx < layout.panels) newAssignments[idx] = val;
      });
      setPanelAssignments(newAssignments);
      setActivePanelIndex(0);
    }
  }, [selectedLayout]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const readers = Array.from(files).map((file: File) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target?.result as string);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readers).then(results => {
      setSourceImages(prev => [...prev, ...results]);
    });
  };

  const assignImageToPanel = (imageIndex: number) => {
    if (activePanelIndex === null) return;
    const newAssignments = [...panelAssignments];
    newAssignments[activePanelIndex] = imageIndex;
    setPanelAssignments(newAssignments);
    
    // Auto-advance to next empty panel
    const nextEmpty = newAssignments.findIndex(a => a === null);
    if (nextEmpty !== -1) {
      setActivePanelIndex(nextEmpty);
    }
  };

  const removeImage = (index: number) => {
    setSourceImages(prev => prev.filter((_, i) => i !== index));
    setPanelAssignments(prev => prev.map(val => {
      if (val === index) return null;
      if (val !== null && val > index) return val - 1;
      return val;
    }));
  };

  const handleForgeClick = () => {
    if (sourceImages.length === 0) return;

    const assignedImages = panelAssignments
      .map(idx => idx !== null ? sourceImages[idx] : null)
      .filter((img): img is string => img !== null);

    if (assignedImages.length === 0) return;

    const layout = PANEL_LAYOUTS.find(l => l.id === selectedLayout);
    let directionText = '';
    if (readingDirection === 'RTL') directionText = 'Traditional Japanese Right-to-Left (RTL)';
    else if (readingDirection === 'LTR') directionText = 'Western Left-to-Right (LTR)';
    else directionText = 'Single Page Layout (Poster/Splash style, no sequential flow)';

    const personaInstruction = `ROLE: You are an expert AI manga artist and panel illustrator specialized in shōnen style. You understand modern cinematic shōnen aesthetics: dramatic angles, clean line art, dynamic expressions, motion lines, and black-and-white paneling.`;

    const basePrompt = `${personaInstruction}

TASK: Take the reference images and synthesize them into a unified, high-fidelity shōnen manga page.
    
Page Details:
- Total Panels: ${layout?.panels || 1}.
- Layout Structure: ${layout?.label} (${layout?.description}).
- Reading Flow: ${directionText}.
- Art Aesthetic: ${selectedStyle}.

Source Context: Provided ${assignedImages.length} reference images.

Composition Rules:
- Transform source images into a professional modern cinematic shōnen manga illustration.
- Maintain dramatic expressions and dynamic poses from references while adapting them to shōnen proportions.
- Apply high-contrast black and white inked line art (G-pen style) with professional screentone shading for depth.
- Add manga-style visual effects: speed lines, motion lines, intensity lines, and gutter spacing.
- Logic: Panels must flow logically based on the selected ${readingDirection} reading direction.
    
Typesetting & Text:
${mangaText ? `- Integrate the text: "${mangaText}".
- Use clean Montserrat-style lettering in speech balloons or narration boxes.
- Balloons: Oval with clear tails pointing to speakers. Legible, bold for emphasis.
- Position balloons to avoid covering key visual elements.` : 'No dialogue balloons requested.'}

Constraints: 
- NO WATERMARKS, NO LOGOS, NO SIGNATURES.
- Clean black-and-white inked finish only, NO COLOR.
${customPrompt ? `\nAdditional Scene Direction: ${customPrompt}` : ''}`;

    onForge(basePrompt, assignedImages);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl animate-in fade-in duration-500">
      <div className="bg-slate-900 border border-indigo-500/30 rounded-[2.5rem] w-full max-w-[1400px] h-[92vh] overflow-hidden flex flex-col shadow-[0_0_80px_rgba(79,70,229,0.15)] ring-1 ring-white/10">
        
        <div className="p-7 border-b border-indigo-500/20 flex items-center justify-between bg-slate-900/80 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-600/30">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight italic uppercase">Manga Studio <span className="text-indigo-500 not-italic">Pro</span></h2>
              <p className="text-[10px] text-indigo-400/60 uppercase font-bold tracking-[0.3em] flex items-center gap-2">
                <Sparkles className="w-3 h-3" /> Sequential Narrative Engine v2.0
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex bg-slate-950/50 p-1.5 rounded-2xl border border-indigo-500/10">
              {(['RTL', 'LTR', 'Single'] as const).map(dir => (
                <button
                  key={dir}
                  onClick={() => setReadingDirection(dir)}
                  className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${
                    readingDirection === dir ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {dir}
                </button>
              ))}
            </div>
            <button onClick={onClose} className="p-3 text-slate-400 hover:text-white transition-colors bg-slate-800/50 rounded-2xl border border-white/5">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row custom-scrollbar">
          <div className="w-full lg:w-[380px] border-r border-indigo-500/10 flex flex-col bg-slate-900/20 shrink-0">
            <div className="flex-1 flex flex-col p-6 min-h-[400px] lg:min-h-0">
              <div className="flex items-center justify-between mb-4">
                <label className="text-[11px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> Asset Library
                </label>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all border border-indigo-500/20"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-950/40 rounded-3xl border border-indigo-500/5 p-4">
                {sourceImages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40 p-6">
                    <div className="p-6 bg-indigo-500/5 rounded-full mb-4">
                      <ImageIcon className="w-12 h-12 text-indigo-400/40" />
                    </div>
                    <p className="text-xs font-bold text-slate-500">Import assets to begin sequencing</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {sourceImages.map((img, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => assignImageToPanel(idx)}
                        className={`group relative aspect-square rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${
                          panelAssignments.includes(idx) ? 'border-indigo-500 shadow-lg shadow-indigo-600/20' : 'border-transparent hover:border-indigo-500/50'
                        }`}
                      >
                        <img src={img} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                          <Plus className="w-6 h-6 text-white" />
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeImage(idx); }}
                          className="absolute top-2 right-2 p-1.5 bg-red-600/80 text-white rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-indigo-500/10 bg-slate-900/40">
              <label className="text-[11px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                <LayoutTemplate className="w-4 h-4" /> Sequential Layouts
              </label>
              <div className="grid grid-cols-3 gap-3">
                {PANEL_LAYOUTS.map(layout => (
                  <button
                    key={layout.id}
                    onClick={() => setSelectedLayout(layout.id)}
                    className={`aspect-square flex flex-col items-center justify-center gap-2 rounded-2xl border transition-all ${
                      selectedLayout === layout.id 
                        ? 'bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-600/20 scale-105' 
                        : 'bg-slate-800/50 border-white/5 text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {layout.icon}
                    <span className="text-[8px] font-black tracking-tighter uppercase">{layout.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex-1 bg-slate-950 p-6 lg:p-10 flex items-center justify-center overflow-auto relative custom-scrollbar min-h-[500px] lg:min-h-0">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/graphy.png')]"></div>
            
            <div className={`bg-white rounded-lg shadow-2xl p-4 flex flex-col gap-3 w-full lg:w-auto min-w-[300px] sm:min-w-[500px] max-w-full aspect-[2/3] transition-all transform scale-100 ${
              readingDirection === 'RTL' ? 'rtl' : 'ltr'
            }`}>
              <div className="absolute -top-12 left-0 right-0 flex justify-center">
                <div className="bg-slate-800 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-2">
                  <Navigation className={`w-3 h-3 ${readingDirection === 'RTL' ? 'rotate-[270deg]' : 'rotate-[90deg]'}`} />
                  Reading Flow: {readingDirection}
                </div>
              </div>

              <div className={`flex-1 grid gap-4 ${
                selectedLayout === 'single' ? 'grid-cols-1 grid-rows-1' :
                selectedLayout === 'split-v' ? 'grid-cols-2 grid-rows-1' :
                selectedLayout === 'split-h' ? 'grid-cols-1 grid-rows-2' :
                selectedLayout === 'triple-t' ? 'grid-cols-1 grid-rows-3' :
                selectedLayout === 'grid-4' ? 'grid-cols-2 grid-rows-2' :
                selectedLayout === 'dynamic-3' ? 'grid-cols-2 grid-rows-2' : ''
              }`}>
                {panelAssignments.map((imageIdx, pIdx) => {
                  const isLarge = selectedLayout === 'dynamic-3' && pIdx === 0;
                  const panelSpan = isLarge ? 'col-span-2' : '';
                  
                  return (
                    <div 
                      key={pIdx}
                      onClick={() => setActivePanelIndex(pIdx)}
                      className={`relative rounded-sm border-2 overflow-hidden transition-all group ${
                        activePanelIndex === pIdx ? 'border-indigo-600 ring-4 ring-indigo-500/20' : 'border-slate-100 hover:border-indigo-200'
                      } ${panelSpan} bg-slate-50/50`}
                    >
                      {imageIdx !== null ? (
                        <div className="w-full h-full relative group">
                          <img src={sourceImages[imageIdx]} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                            <div className="flex gap-2">
                              <button 
                                onClick={(e) => { e.stopPropagation(); setPanelAssignments(prev => prev.map((v, i) => i === pIdx ? null : v)); }}
                                className="p-2 bg-white text-red-600 rounded-lg shadow-xl"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 opacity-20 group-hover:opacity-100 transition-all text-slate-400">
                          <ImageIcon className="w-8 h-8" />
                          <p className="text-[10px] font-black uppercase">Panel {pIdx + 1}</p>
                        </div>
                      )}
                      
                      <div className="absolute top-3 left-3 flex items-center justify-center w-6 h-6 rounded-full bg-slate-900/10 text-slate-400 text-[10px] font-bold">
                        {pIdx + 1}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="w-full lg:w-[420px] border-l border-indigo-500/10 bg-slate-900/40 p-8 flex flex-col gap-8 lg:overflow-y-auto custom-scrollbar shrink-0 lg:shrink">
            <div className="sm:hidden space-y-4">
              <label className="flex items-center gap-2 text-[11px] font-black text-indigo-400 uppercase tracking-widest">
                <ArrowLeftRight className="w-4 h-4" /> Reading Flow
              </label>
              <div className="flex bg-slate-950/50 p-1.5 rounded-2xl border border-indigo-500/10">
                {(['RTL', 'LTR', 'Single'] as const).map(dir => (
                  <button
                    key={dir}
                    onClick={() => setReadingDirection(dir)}
                    className={`flex-1 px-3 py-2 rounded-xl text-[9px] font-black tracking-widest transition-all ${
                      readingDirection === dir ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-2 text-[11px] font-black text-indigo-400 uppercase tracking-widest">
                <Paintbrush className="w-4 h-4" /> Narrative Aesthetic
              </label>
              <div className="grid grid-cols-1 gap-2">
                {MANGA_STYLES.map(style => (
                  <button
                    key={style}
                    onClick={() => setSelectedStyle(style)}
                    className={`px-5 py-3 rounded-2xl border text-left text-xs font-bold transition-all ${
                      selectedStyle === style 
                        ? 'bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-600/20' 
                        : 'bg-slate-800/50 border-white/5 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-2 text-[11px] font-black text-indigo-400 uppercase tracking-widest">
                <Quote className="w-4 h-4" /> Dialogue & Lettering
              </label>
              <textarea
                value={mangaText}
                onChange={(e) => setMangaText(e.target.value)}
                placeholder="Typeset dialogue or narrative captions..."
                className="w-full bg-slate-950/80 border border-white/5 rounded-3xl p-5 text-sm text-slate-200 placeholder:text-slate-700 focus:ring-2 focus:ring-indigo-600 outline-none transition-all resize-none min-h-[120px] shadow-inner"
              />
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-2 text-[11px] font-black text-indigo-400 uppercase tracking-widest">
                <MessageSquareText className="w-4 h-4" /> Scene Direction
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Additional artistic guidance (e.g. 'heavy rain', 'dramatic lighting', 'action speedlines')..."
                className="w-full bg-slate-950/80 border border-white/5 rounded-3xl p-5 text-sm text-slate-200 placeholder:text-slate-700 focus:ring-2 focus:ring-indigo-600 outline-none transition-all resize-none min-h-[100px] shadow-inner"
              />
            </div>

            <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-3xl flex gap-4">
              <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
              <p className="text-[11px] text-slate-400 leading-relaxed italic">
                Expert persona enabled: Engine will synthesize assets into a professional sequential flow with authentic shōnen aesthetics.
              </p>
            </div>
          </div>
        </div>

        <div className="p-8 border-t border-indigo-500/20 bg-slate-900/80 backdrop-blur-md flex items-center justify-between shrink-0">
          <div className="hidden sm:block">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sequenced Panels</p>
            <div className="flex gap-1 mt-2">
              {panelAssignments.map((a, i) => (
                <div key={i} className={`w-3 h-3 rounded-full ${a !== null ? 'bg-indigo-500' : 'bg-slate-800'}`}></div>
              ))}
            </div>
          </div>
          
          <div className="flex gap-4 w-full sm:w-auto">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              multiple 
              className="hidden" 
            />
            <button
              onClick={handleForgeClick}
              disabled={sourceImages.length === 0}
              className="flex-1 sm:flex-none px-12 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:grayscale text-white rounded-[1.25rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-[0_15px_40px_rgba(79,70,229,0.4)] hover:scale-[1.03] active:scale-[0.97]"
            >
              <Zap className="w-5 h-5 fill-current" />
              Forge Manga Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MangaStudio;
