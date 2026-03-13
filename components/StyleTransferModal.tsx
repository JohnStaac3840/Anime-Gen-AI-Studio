
import React, { useState, useRef } from 'react';
import { X, Upload, Wand2, Image as ImageIcon, ArrowRight, Sparkles } from 'lucide-react';

interface StyleTransferModalProps {
  onClose: () => void;
  onGenerate: (styleImage: string, contentImage: string, instruction: string) => void;
}

const StyleTransferModal: React.FC<StyleTransferModalProps> = ({ onClose, onGenerate }) => {
  const [styleImage, setStyleImage] = useState<string | null>(null);
  const [contentImage, setContentImage] = useState<string | null>(null);
  const [instruction, setInstruction] = useState('');
  
  const styleInputRef = useRef<HTMLInputElement>(null);
  const contentInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'style' | 'content') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (type === 'style') setStyleImage(base64);
      else setContentImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = () => {
    if (!styleImage || !contentImage) return;
    onGenerate(styleImage, contentImage, instruction);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-2xl w-full flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh]">
        
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 dark:bg-indigo-600/20 p-2 rounded-lg">
              <Wand2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tighter">AI Style Transfer</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Apply artistic styles from one image to another</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar bg-slate-50/50 dark:bg-slate-950/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Style Image Upload */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-500" />
                1. Style Reference
              </label>
              <div 
                onClick={() => styleInputRef.current?.click()}
                className={`aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative group ${
                  styleImage ? 'border-indigo-500' : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400'
                }`}
              >
                {styleImage ? (
                  <>
                    <img src={styleImage} alt="Style" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Upload className="w-8 h-8 text-white" />
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4">
                    <ImageIcon className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-500">Upload Style Image</p>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase">The aesthetic to copy</p>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={styleInputRef} 
                  onChange={(e) => handleImageUpload(e, 'style')} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>

            {/* Content Image Upload */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                <ImageIcon className="w-4 h-4 text-blue-500" />
                2. Target Content
              </label>
              <div 
                onClick={() => contentInputRef.current?.click()}
                className={`aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative group ${
                  contentImage ? 'border-indigo-500' : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400'
                }`}
              >
                {contentImage ? (
                  <>
                    <img src={contentImage} alt="Content" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Upload className="w-8 h-8 text-white" />
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4">
                    <ImageIcon className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-500">Upload Content Image</p>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase">The subject to style</p>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={contentInputRef} 
                  onChange={(e) => handleImageUpload(e, 'content')} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>
          </div>

          {/* Instruction Textarea */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              3. Refinement (Optional)
            </label>
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="e.g. 'Keep the face details sharp', 'Use more of the blue tones from the style image'..."
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all min-h-[80px] text-sm resize-none"
            />
          </div>
        </div>

        <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-white dark:bg-slate-950 rounded-b-2xl shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-sm font-bold uppercase tracking-wider"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={!styleImage || !contentImage}
            className={`flex items-center gap-2 px-8 py-2.5 rounded-xl transition-all shadow-lg font-bold uppercase tracking-widest text-sm ${
              styleImage && contentImage 
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            Transfer Style <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StyleTransferModal;
