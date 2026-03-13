
import React, { useState } from 'react';
import { X, Sparkles, Zap, MessageSquareText, Image as ImageIcon, Type as TextIcon } from 'lucide-react';
import { ContentType } from '../types';

interface CustomPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (prompt: string, type: ContentType) => void;
}

const CustomPromptModal: React.FC<CustomPromptModalProps> = ({ isOpen, onClose, onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [type, setType] = useState<ContentType>(ContentType.IMAGE);

  if (!isOpen) return null;

  const handleForge = () => {
    if (!prompt.trim()) return;
    onGenerate(prompt.trim(), type);
    setPrompt('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-3xl w-full max-w-xl overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-300">
        
        <div className="p-6 border-b border-slate-100 dark:border-indigo-900/20 flex items-center justify-between bg-indigo-600 dark:bg-gradient-to-r dark:from-indigo-600 dark:to-indigo-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <MessageSquareText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Custom Prompt</h2>
              <p className="text-[10px] text-indigo-100 uppercase font-bold tracking-widest">Free-form Generation</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-white/70 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-700 dark:text-indigo-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Your Vision
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your character, item, or lore detail in full detail..."
              className="w-full h-40 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-indigo-900/40 rounded-2xl p-4 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none custom-scrollbar"
              autoFocus
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-700 dark:text-indigo-300">Output Type</label>
            <div className="flex gap-3">
              <button
                onClick={() => setType(ContentType.IMAGE)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border font-bold transition-all ${
                  type === ContentType.IMAGE 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                Image Asset
              </button>
              <button
                onClick={() => setType(ContentType.TEXT)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border font-bold transition-all ${
                  type === ContentType.TEXT 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                <TextIcon className="w-4 h-4" />
                Text/Lore
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 pt-0">
          <button
            onClick={handleForge}
            disabled={!prompt.trim()}
            className="w-full py-4 bg-slate-900 dark:bg-indigo-600 hover:opacity-90 disabled:opacity-50 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl"
          >
            <Zap className="w-5 h-5 fill-current" />
            Forge Asset
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomPromptModal;
