
import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Zap, Sparkles, MessageSquareText, Image as ImageIcon, Film, Battery, Info, Eraser, Brush, Trash2, MousePointer2, BookOpen } from 'lucide-react';

interface ImportPromptModalProps {
  image: string;
  onClose: () => void;
  onProcess: (prompt: string, mask?: string) => void;
  onAnimate: (prompt: string) => void;
  onImportOriginal: () => void;
}

const DAILY_LIMIT = 1;

const ImportPromptModal: React.FC<ImportPromptModalProps> = ({ image, onClose, onProcess, onAnimate, onImportOriginal }) => {
  const [prompt, setPrompt] = useState('');
  const [veoCount, setVeoCount] = useState(0);

  // Annotation States
  const [isAnnotating, setIsAnnotating] = useState(false);
  const [brushSize, setBrushSize] = useState(30);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('animeGen_veo_limit');
    if (saved) {
      const { date, count } = JSON.parse(saved);
      if (date === today) {
        setVeoCount(count);
      } else {
        localStorage.setItem('animeGen_veo_limit', JSON.stringify({ date: today, count: 0 }));
        setVeoCount(0);
      }
    } else {
      localStorage.setItem('animeGen_veo_limit', JSON.stringify({ date: today, count: 0 }));
    }
  }, []);

  // Sync canvas size with image display size
  useEffect(() => {
    if (isAnnotating && canvasRef.current && imageRef.current) {
      const rect = imageRef.current.getBoundingClientRect();
      canvasRef.current.width = rect.width;
      canvasRef.current.height = rect.height;
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)'; // Red mask
        ctx.lineWidth = brushSize;
      }
    }
  }, [isAnnotating, image]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top;

    ctx.lineWidth = brushSize;
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearAnnotation = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const getMaskData = (): string | null => {
    if (!canvasRef.current) return null;
    const ctx = canvasRef.current.getContext('2d');
    const pixelData = ctx?.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height).data;
    if (pixelData) {
      const hasDrawing = Array.from(pixelData).some(val => val !== 0);
      if (!hasDrawing) return null;
    }
    return canvasRef.current.toDataURL('image/png');
  };

  const handleProcess = () => {
    if (!prompt.trim()) {
      onImportOriginal();
      return;
    }
    const mask = getMaskData();
    let finalPrompt = prompt.trim();
    if (mask) {
      finalPrompt = `Focus the modification only on the area highlighted in red in the provided mask image. Instruction: ${finalPrompt}`;
    }
    onProcess(finalPrompt, mask || undefined);
  };

  const handleMangaShortcut = () => {
    const mask = getMaskData();
    const baseMangaPrompt = `Transform this image into a professional modern cinematic shōnen manga illustration. Convert to high-contrast black and white, apply clean inked line art, use screentone shading for depth, and ensure the result looks like a high-quality manga panel. Clean black-and-white inked finish only, no color.`;
    
    let finalPrompt = prompt.trim() ? `${baseMangaPrompt} User Instruction: ${prompt.trim()}` : baseMangaPrompt;
    
    if (mask) {
      finalPrompt = `Focus the manga transformation only on the area highlighted in red in the provided mask image. Instruction: ${finalPrompt}`;
    }
    onProcess(finalPrompt, mask || undefined);
  };

  const handleEraserShortcut = () => {
    if (!prompt.trim()) {
      alert("Please specify what to remove in the instruction box first (e.g. 'electrical lines')");
      return;
    }
    const mask = getMaskData();
    let finalPrompt = `Cleanly remove ${prompt.trim()} from the image and seamlessly fill the area to match the anime background perfectly.`;
    if (mask) {
      finalPrompt = `Focus the removal only on the area highlighted in red in the provided mask image. Instruction: ${finalPrompt}`;
    }
    onProcess(finalPrompt, mask || undefined);
  };

  const handleAnimateClick = () => {
    if (veoCount >= DAILY_LIMIT) {
      alert("Daily cinematic forge limit reached (1/1). Come back tomorrow!");
      return;
    }
    onAnimate(prompt.trim() || "High quality 6-second anime cinematic animation with fluid movement");
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-3xl w-full max-w-5xl overflow-hidden flex flex-col md:flex-row shadow-2xl animate-in zoom-in-95 duration-300 max-h-[90vh]">
        
        {/* Image Preview Area */}
        <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-200 dark:border-indigo-900/20 relative group overflow-hidden">
          <div className="relative max-w-full max-h-full flex items-center justify-center select-none">
            <img 
              ref={imageRef}
              src={image} 
              alt="Imported preview" 
              className="max-w-full max-h-full object-contain rounded-xl shadow-lg ring-1 ring-white/10 block" 
            />
            {isAnnotating && (
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full cursor-crosshair z-10 touch-none"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchEnd={stopDrawing}
                onTouchMove={draw}
              />
            )}
            <div className="absolute top-4 left-4 bg-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest shadow-lg pointer-events-none">Source Asset</div>
          </div>

          {/* Annotation Toolbar */}
          {isAnnotating && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 p-3 rounded-2xl shadow-2xl z-20 animate-in slide-in-from-bottom-4">
              <div className="flex items-center gap-2 px-3 border-r border-white/10">
                <Brush className="w-4 h-4 text-white" />
                <input 
                  type="range" 
                  min="5" max="100" 
                  value={brushSize} 
                  onChange={(e) => setBrushSize(parseInt(e.target.value))}
                  className="w-24 accent-indigo-500" 
                />
              </div>
              <button onClick={clearAnnotation} className="p-2 text-white hover:bg-white/10 rounded-xl transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
              <button onClick={() => setIsAnnotating(false)} className="px-4 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500">
                Done
              </button>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="w-full md:w-[450px] flex flex-col p-8 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between mb-6 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-600/20 rounded-lg">
                <Upload className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Import Studio</h2>
                <p className="text-[10px] text-indigo-600 dark:text-indigo-400/60 uppercase font-bold tracking-widest">Asset Modification</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto custom-scrollbar pr-1">
            {/* Annotation Trigger */}
            <button
              onClick={() => setIsAnnotating(!isAnnotating)}
              className={`w-full p-4 rounded-2xl border flex items-center justify-center gap-3 font-bold text-xs uppercase tracking-widest transition-all ${
                isAnnotating 
                  ? 'bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-600/20' 
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-indigo-900/20 text-slate-700 dark:text-indigo-300'
              }`}
            >
              {isAnnotating ? <MousePointer2 className="w-4 h-4" /> : <Brush className="w-4 h-4" />}
              {isAnnotating ? 'Close Annotation' : 'Annotate Region'}
            </button>

            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700 dark:text-indigo-300 flex items-center gap-2">
                <MessageSquareText className="w-4 h-4" />
                Forge Instructions
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. 'remove electrical lines' or describe modifications..."
                className="w-full h-32 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-indigo-900/40 rounded-2xl p-4 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none custom-scrollbar placeholder:text-slate-400 dark:placeholder:text-slate-600"
                autoFocus
              />
              {isAnnotating && (
                 <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider animate-pulse italic">Draw on the image to highlight a specific area.</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
               <button 
                onClick={handleMangaShortcut}
                className="flex items-center justify-center gap-2 py-3 bg-slate-900 dark:bg-indigo-600/20 text-slate-100 dark:text-indigo-300 border border-slate-800 dark:border-indigo-500/20 rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-indigo-600 transition-all"
              >
                <BookOpen className="w-4 h-4" />
                Shōnen Style
              </button>
              <button 
                onClick={handleEraserShortcut}
                className="flex items-center justify-center gap-2 py-3 bg-red-500/10 text-red-600 border border-red-500/20 rounded-xl text-xs font-bold hover:bg-red-600 hover:text-white transition-all"
              >
                <Eraser className="w-4 h-4" />
                Quick Erase
              </button>
            </div>

            <div className="p-4 bg-indigo-600/5 dark:bg-indigo-600/10 border border-indigo-500/20 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                  <Film className="w-3 h-3" /> Cinematic Animation
                </p>
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 rounded-full border border-indigo-200 dark:border-indigo-900">
                  <Battery className={`w-3 h-3 ${veoCount >= DAILY_LIMIT ? 'text-red-500' : 'text-emerald-500'}`} />
                  <span className="text-[9px] font-bold dark:text-indigo-300">{DAILY_LIMIT - veoCount}/{DAILY_LIMIT}</span>
                </div>
              </div>
              <button onClick={handleAnimateClick} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center justify-center gap-3 transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98]">
                <Zap className="w-5 h-5 fill-current" />
                Animate with Veo
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-indigo-900/20 space-y-3 shrink-0">
            <button onClick={handleProcess} className="w-full py-4 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl active:scale-[0.98]">
              {prompt.trim() ? <><Sparkles className="w-5 h-5" />Forge Modification</> : <><ImageIcon className="w-5 h-5" />Import Original</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportPromptModal;
