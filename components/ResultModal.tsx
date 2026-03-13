
import React, { useState, useEffect, useRef } from 'react';
import { GenerationResult, ContentType } from '../types';
import { X, Download, Copy, Check, Wand2, ChevronRight, Palette, Eye, Sparkles, Loader2, Scissors, Sword, Gem, AlertCircle, Shirt, Film, Zap, Battery, Info, Eraser, Trash2, Brush, MousePointer2, BookOpen, Layers, RefreshCw, History, Save, Pencil } from 'lucide-react';
import { editImageContent, generateVideoContent } from '../services/geminiService';
import { WEAPONS, WEAPON_MATERIALS, HAIR_COLORS, HAIR_STYLES, EYE_COLORS, CLOTHING } from '../constants';
import Tooltip from './Tooltip';

interface ResultModalProps {
  result: GenerationResult | null;
  onClose: () => void;
  onUpdateResult?: (updatedContent: string, type?: ContentType) => void;
  onRetry?: () => void;
  onSaveResult?: (result: GenerationResult) => void;
  isSaved?: boolean;
}

const EDIT_CATEGORIES = [
  { id: 'hairColor', label: 'Hair Color', icon: <Palette className="w-4 h-4" />, options: HAIR_COLORS },
  { id: 'hairStyle', label: 'Hairstyle', icon: <Scissors className="w-4 h-4" />, options: HAIR_STYLES },
  { id: 'eyes', label: 'Eye Color', icon: <Eye className="w-4 h-4" />, options: EYE_COLORS },
  { id: 'clothing', label: 'Clothing', icon: <Shirt className="w-4 h-4" />, options: CLOTHING },
  { id: 'weapon', label: 'Weapon', icon: <Sword className="w-4 h-4" />, options: WEAPONS },
  { id: 'weaponMaterial', label: 'Material', icon: <Gem className="w-4 h-4" />, options: WEAPON_MATERIALS },
];

const QUICK_CLEANUPS = [
  { label: 'Electrical Lines', prompt: 'Cleanly remove all electrical lines and power lines from the background' },
  { label: 'Background NPCs', prompt: 'Remove any background characters or NPCs' },
  { label: 'Extra Limbs', prompt: 'Fix anatomical errors by removing extra limbs or fingers' },
  { label: 'UI Artifacts', prompt: 'Remove any text, logos, or UI artifacts' }
];

const DAILY_LIMIT = 1;

const ResultModal: React.FC<ResultModalProps> = ({ result, onClose, onUpdateResult, onRetry, onSaveResult, isSaved }) => {
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeEditCategory, setActiveEditCategory] = useState<string | null>(null);
  const [customEditInput, setCustomEditInput] = useState('');
  const [eraserInput, setEraserInput] = useState('');
  const [showEraser, setShowEraser] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  
  // Annotation States
  const [isAnnotating, setIsAnnotating] = useState(false);
  const [brushSize, setBrushSize] = useState(30);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const [veoCount, setVeoCount] = useState(0);
  const [isEditingText, setIsEditingText] = useState(false);
  const [editedText, setEditedText] = useState('');

  useEffect(() => {
    if (result && (result.type === ContentType.TEXT || result.type === ContentType.CODE)) {
      setEditedText(result.content);
    }
  }, [result]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('animeGen_veo_limit');
    if (saved) {
      try {
        const { date, count } = JSON.parse(saved);
        if (date === today) {
          setVeoCount(count);
        } else {
          localStorage.setItem('animeGen_veo_limit', JSON.stringify({ date: today, count: 0 }));
          setVeoCount(0);
        }
      } catch (e) {
        setVeoCount(0);
      }
    } else {
      localStorage.setItem('animeGen_veo_limit', JSON.stringify({ date: today, count: 0 }));
    }
  }, []);

  useEffect(() => {
    if (isAnnotating && canvasRef.current && imageRef.current) {
      const rect = imageRef.current.getBoundingClientRect();
      canvasRef.current.width = rect.width;
      canvasRef.current.height = rect.height;
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
        ctx.lineWidth = brushSize;
      }
    }
  }, [isAnnotating, result?.content, brushSize]);

  if (!result) return null;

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

  const updateVeoCount = () => {
    const today = new Date().toISOString().split('T')[0];
    const newCount = veoCount + 1;
    setVeoCount(newCount);
    localStorage.setItem('animeGen_veo_limit', JSON.stringify({ date: today, count: newCount }));
  };

  const handleApplyEdit = async (instruction: string, isCleanup = false) => {
    if (!result.content || result.type !== ContentType.IMAGE) return;
    setIsProcessing(true);
    setProcessingMessage(isCleanup ? 'Erasing object...' : 'Applying modifications...');
    
    const maskBase64 = getMaskData();
    let finalInstruction = isCleanup 
      ? `Cleanly remove ${instruction} from the image. Seamlessly fill the area to match the surrounding anime background style perfectly. No artifacts.`
      : instruction;

    if (maskBase64) {
      finalInstruction = `Focus the modification only on the area highlighted in red in the provided mask image. Instruction: ${finalInstruction}`;
    }

    try {
      const sources = maskBase64 ? [result.content, maskBase64] : result.content;
      const updatedImage = await editImageContent(sources, finalInstruction);
      onUpdateResult?.(updatedImage);
      setCustomEditInput('');
      setEraserInput('');
      setShowEraser(false);
      clearAnnotation();
      setIsAnnotating(false);
    } catch (error: any) { 
      console.error(error); 
      alert(`Edit failed: ${error.message}`);
    } finally { 
      setIsProcessing(false); 
      setProcessingMessage('');
    }
  };

  const handleMangaStyleConverter = async () => {
    if (!result.content || result.type !== ContentType.IMAGE) return;
    setIsProcessing(true);
    setProcessingMessage('Rendering Shōnen Manga style...');
    
    const instruction = `Transform this image into a professional modern cinematic shōnen manga illustration. 
    1. Convert to high-contrast black and white.
    2. Apply clean, confident manga line art (G-pen style).
    3. Use professional screentone shading for depth and dramatic lighting.
    4. Enhance expressive facial features and eyes with shōnen intensity.
    5. Simplify backgrounds with minimal details or use dynamic speed lines if appropriate.
    6. Ensure the result looks like a single high-quality manga panel.
    NO COLOR, NO WATERMARKS. Clean black-and-white inked finish only.`;

    try {
      const updatedImage = await editImageContent(result.content, instruction);
      onUpdateResult?.(updatedImage);
    } catch (error: any) { 
      console.error(error); 
      alert(`Manga conversion failed: ${error.message}`);
    } finally { 
      setIsProcessing(false); 
      setProcessingMessage('');
    }
  };

  const handleAnimate = async () => {
    if (veoCount >= DAILY_LIMIT) {
      alert("Daily cinematic forge limit reached (1/1). Come back tomorrow!");
      return;
    }

    const hasKey = await (window as any).aistudio?.hasSelectedApiKey();
    if (!hasKey) {
      const confirmKey = window.confirm(
        "Veo video generation requires a paid API key. Would you like to select one now?"
      );
      if (confirmKey) {
        await (window as any).aistudio?.openSelectKey();
        // Proceed as if successful due to race condition guidance
      } else {
        return;
      }
    }

    setIsProcessing(true);
    try {
      const videoUrl = await generateVideoContent(
        result.content, 
        customEditInput || "High quality 6-second anime cinematic animation with fluid movement",
        (msg) => setProcessingMessage(msg)
      );
      onUpdateResult?.(videoUrl, ContentType.VIDEO);
      updateVeoCount();
      setCustomEditInput('');
    } catch (error: any) {
      console.error(error);
      alert(`Animation failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  const handleSaveTextEdit = () => {
    onUpdateResult?.(editedText);
    setIsEditingText(false);
  };

  const handleCopy = () => {
    if (result.type === ContentType.TEXT || result.type === ContentType.CODE) {
      navigator.clipboard.writeText(result.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = result.content;
    link.download = `anime-gen-${Date.now()}.${result.type === ContentType.VIDEO ? 'mp4' : 'png'}`;
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-3xl max-w-4xl w-full flex flex-col md:flex-row shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh]">
        
        <div className="flex-1 bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden group">
          {result.loading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin"></div>
                <Sparkles className="w-6 h-6 text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-slate-600 dark:text-indigo-300 font-bold animate-pulse uppercase tracking-widest text-xs">
                {result.statusMessage || "Forging..."}
              </p>
            </div>
          ) : result.error ? (
            <div className="text-center p-8 flex flex-col items-center">
              <div className="bg-red-500/10 p-4 rounded-full inline-block mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Generation Failed</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs mb-6">{result.error}</p>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry Generation
                </button>
              )}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center relative select-none">
              {result.type === ContentType.IMAGE ? (
                <div className="relative max-w-full max-h-full">
                  <img 
                    ref={imageRef}
                    src={result.content} 
                    alt="Generated result" 
                    className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-in fade-in duration-500 block" 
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
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                    />
                  )}
                </div>
              ) : result.type === ContentType.VIDEO ? (
                <div className="w-full h-full flex items-center justify-center bg-black rounded-lg overflow-hidden shadow-2xl aspect-video">
                  <video src={result.content} controls autoPlay loop className="max-w-full max-h-full" />
                </div>
              ) : (
                <div className="w-full h-full overflow-auto bg-slate-50 dark:bg-slate-900 p-6 rounded-lg font-mono text-sm border border-slate-200 dark:border-indigo-900/30">
                  {isEditingText ? (
                    <textarea
                      value={editedText}
                      onChange={(e) => setEditedText(e.target.value)}
                      className="w-full h-full bg-transparent border-none outline-none resize-none dark:text-indigo-200 text-slate-800 font-mono"
                      autoFocus
                    />
                  ) : (
                    <pre className="whitespace-pre-wrap dark:text-indigo-200 text-slate-800">{result.content}</pre>
                  )}
                </div>
              )}
            </div>
          )}

          {isProcessing && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
              <div className="w-16 h-16 relative mb-6">
                <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                <Zap className="w-6 h-6 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <p className="text-white font-bold text-sm uppercase tracking-[0.2em] px-12 text-center animate-pulse drop-shadow-lg">
                {processingMessage}
              </p>
            </div>
          )}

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

        <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-slate-200 dark:border-indigo-900/40 flex flex-col bg-white dark:bg-slate-900 p-6 overflow-hidden">
          <div className="flex items-center justify-between mb-6 shrink-0">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-indigo-500" />
              Studio Editor
            </h3>
            <Tooltip content="Close Editor" position="left">
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </Tooltip>
          </div>

          {!result.loading && !result.error && (
            <div className="space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-1">
              {result.type === ContentType.IMAGE && (
                <div className="space-y-6">
                  {onRetry && (
                    <div className="p-4 bg-indigo-600/5 dark:bg-indigo-600/10 border border-indigo-500/20 rounded-2xl space-y-3">
                      <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                        <RefreshCw className="w-3 h-3" /> New Variation
                      </p>
                      <Tooltip content="Generate a new version with the same parameters" position="top">
                        <button
                          onClick={onRetry}
                          disabled={isProcessing}
                          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20 active:scale-95 disabled:opacity-50"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Regenerate Asset
                        </button>
                      </Tooltip>
                    </div>
                  )}

                  <Tooltip content="Draw directly on the image to guide AI modifications" position="top">
                    <button
                      onClick={() => setIsAnnotating(!isAnnotating)}
                      className={`w-full p-4 rounded-2xl border flex items-center justify-center gap-3 font-bold text-xs uppercase tracking-widest transition-all ${
                        isAnnotating 
                          ? 'bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-600/20' 
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-indigo-900/20 text-slate-700 dark:text-indigo-300'
                      }`}
                    >
                      {isAnnotating ? <MousePointer2 className="w-4 h-4" /> : <Brush className="w-4 h-4" />}
                      {isAnnotating ? 'Close Annotation' : 'Draw Annotation'}
                    </button>
                  </Tooltip>

                  <div className="p-4 bg-indigo-600/5 dark:bg-indigo-600/10 border border-indigo-500/20 rounded-2xl space-y-3">
                    <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                      <BookOpen className="w-3 h-3" /> Shōnen Converter
                    </p>
                    <Tooltip content="Convert image to high-contrast black & white manga style" position="top">
                      <button
                        onClick={handleMangaStyleConverter}
                        disabled={isProcessing}
                        className="w-full py-3 bg-slate-900 dark:bg-indigo-600 hover:opacity-90 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-50"
                      >
                        <Layers className="w-4 h-4" />
                        Manga Style (RCTO)
                      </button>
                    </Tooltip>
                  </div>

                  <div className={`p-4 rounded-2xl border transition-all ${showEraser ? 'bg-red-500/5 border-red-500/30' : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-indigo-900/20'}`}>
                    <button
                      onClick={() => setShowEraser(!showEraser)}
                      className={`w-full flex items-center justify-between font-bold text-xs uppercase tracking-widest transition-colors ${showEraser ? 'text-red-600' : 'text-slate-500 dark:text-indigo-400'}`}
                    >
                      <span className="flex items-center gap-2">
                        <Eraser className="w-4 h-4" />
                        Smart Object Eraser
                      </span>
                      <ChevronRight className={`w-4 h-4 transition-transform ${showEraser ? 'rotate-90' : ''}`} />
                    </button>
                    
                    {showEraser && (
                      <div className="mt-4 space-y-3 animate-in fade-in slide-in-from-top-2">
                        <input 
                          type="text" 
                          value={eraserInput}
                          onChange={(e) => setEraserInput(e.target.value)}
                          placeholder="What should be removed?"
                          className="w-full bg-white dark:bg-slate-900 border border-red-500/20 rounded-lg p-2.5 text-xs text-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-red-500"
                        />
                        <div className="flex flex-wrap gap-1">
                          {QUICK_CLEANUPS.map(item => (
                            <button
                              key={item.label}
                              onClick={() => handleApplyEdit(item.prompt, true)}
                              className="text-[9px] px-2 py-1 bg-red-500/10 text-red-600 border border-red-500/20 rounded-md hover:bg-red-500 hover:text-white transition-all"
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => handleApplyEdit(eraserInput, true)}
                          disabled={!eraserInput.trim()}
                          className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                        >
                          Execute Eraser
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="p-4 bg-indigo-600/5 dark:bg-indigo-600/10 border border-indigo-500/20 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                        <Film className="w-3 h-3" /> Cinematic Motion
                      </p>
                      <Tooltip content="Daily limit for video generation" position="left">
                        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 rounded-full border border-indigo-200 dark:border-indigo-900">
                          <Battery className={`w-3 h-3 ${veoCount >= DAILY_LIMIT ? 'text-red-500' : 'text-emerald-500'}`} />
                          <span className="text-[9px] font-bold dark:text-indigo-300">{DAILY_LIMIT - veoCount}/{DAILY_LIMIT}</span>
                        </div>
                      </Tooltip>
                    </div>
                    <Tooltip content="Animate this image using Veo AI (6s cinematic)" position="top">
                      <button
                        onClick={handleAnimate}
                        disabled={veoCount >= DAILY_LIMIT || isProcessing}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20 active:scale-95 disabled:opacity-50"
                      >
                        <Zap className="w-4 h-4 fill-current" />
                        Animate with Veo
                      </button>
                    </Tooltip>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-indigo-400/40 uppercase tracking-widest mb-3">Refinement Options</p>
                    <div className="grid grid-cols-1 gap-2">
                      {EDIT_CATEGORIES.map(cat => (
                        <div key={cat.id} className="space-y-1">
                          <button
                            onClick={() => setActiveEditCategory(activeEditCategory === cat.id ? null : cat.id)}
                            className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm transition-all ${
                              activeEditCategory === cat.id 
                                ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/20' 
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-indigo-900/20 text-slate-700 dark:text-indigo-200 hover:bg-slate-100 dark:hover:bg-indigo-900/20'
                            }`}
                          >
                            <span className="flex items-center gap-2">{cat.icon}{cat.label}</span>
                            <ChevronRight className={`w-4 h-4 transition-transform ${activeEditCategory === cat.id ? 'rotate-90' : ''}`} />
                          </button>
                          {activeEditCategory === cat.id && (
                            <div className="grid grid-cols-2 gap-1 p-2 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-indigo-500/10 mt-1 max-h-40 overflow-y-auto custom-scrollbar">
                              {cat.options.map(opt => (
                                <button
                                  key={opt}
                                  onClick={() => handleApplyEdit(`Change ${cat.label} to ${opt}`)}
                                  className="text-[10px] py-1.5 px-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-indigo-900/30 text-slate-600 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white transition-all text-left truncate"
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-indigo-400/40 uppercase tracking-widest mb-2">Custom Modification</p>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={customEditInput}
                        onChange={(e) => setCustomEditInput(e.target.value)}
                        placeholder="e.g. 'Add a red scarf'"
                        className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-indigo-900/20 rounded-lg p-2 text-xs text-slate-800 dark:text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                        onKeyDown={(e) => e.key === 'Enter' && handleApplyEdit(customEditInput)}
                      />
                      <button onClick={() => handleApplyEdit(customEditInput)} disabled={!customEditInput.trim()} className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-all">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {result.type === ContentType.VIDEO && (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mb-1">Animation Success</p>
                    <p className="text-[10px] text-slate-500 dark:text-indigo-300/60 leading-relaxed">Your cinematic asset has been forged.</p>
                  </div>
                </div>
              )}

              {(result.type === ContentType.TEXT || result.type === ContentType.CODE) && (
                <div className="space-y-3">
                  <button 
                    onClick={() => isEditingText ? handleSaveTextEdit() : setIsEditingText(true)} 
                    className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-bold transition-all hover:bg-indigo-700"
                  >
                    {isEditingText ? <Save className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                    {isEditingText ? 'Save Changes' : 'Edit Lore / Backstory'}
                  </button>
                  {isEditingText && (
                    <button 
                      onClick={() => { setIsEditingText(false); setEditedText(result.content); }} 
                      className="w-full flex items-center justify-center gap-2 py-2 text-slate-500 dark:text-slate-400 font-bold text-xs"
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button onClick={handleCopy} className="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 dark:bg-indigo-600/10 border border-slate-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-300 rounded-xl font-bold transition-all hover:bg-indigo-600 hover:text-white">
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied!' : 'Copy to Clipboard'}
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-indigo-900/40 shrink-0 space-y-3">
            {onSaveResult && (
              <Tooltip content={isSaved ? "Asset is already in your gallery" : "Save this result to your permanent gallery"} position="top">
                <button 
                  onClick={() => onSaveResult(result)} 
                  disabled={result.loading || !!result.error || isSaved} 
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all disabled:opacity-50 border ${
                    isSaved 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' 
                      : 'bg-indigo-600/10 border-indigo-500/30 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white'
                  }`}
                >
                  {isSaved ? <Check className="w-4 h-4" /> : <History className="w-4 h-4" />}
                  {isSaved ? 'Saved to Gallery' : 'Save to Gallery'}
                </button>
              </Tooltip>
            )}
            <Tooltip content="Download asset to your device" position="top">
              <button onClick={handleDownload} disabled={result.loading || !!result.error} className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50 shadow-xl">
                <Download className="w-4 h-4" />
                Download {result.type === ContentType.VIDEO ? 'Video' : 'Asset'}
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultModal;
