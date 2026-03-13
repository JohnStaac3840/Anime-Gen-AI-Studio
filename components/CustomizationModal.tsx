
import React, { useState } from 'react';
import { PromptItem } from '../types';
import { X, Sparkles, Zap, Check, Bookmark, MessageSquareText } from 'lucide-react';
import Tooltip from './Tooltip';

interface CustomizationModalProps {
  item: PromptItem;
  onClose: () => void;
  onGenerate: (finalPrompt: string, selections: Record<string, string | string[]>) => void;
  onSavePreset: (item: PromptItem, selections: Record<string, string | string[]>) => void;
  isEditMode?: boolean;
}

const CustomizationModal: React.FC<CustomizationModalProps> = ({ item, onClose, onGenerate, onSavePreset, isEditMode }) => {
  const [userCustomPrompt, setUserCustomPrompt] = useState('');
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDescription, setEditDescription] = useState(item.description);
  const [selections, setSelections] = useState<Record<string, string | string[]>>(() => {
    const initial: Record<string, string | string[]> = {};
    item.customizationOptions?.forEach(opt => {
      // Ensure we only store string or string[] even if opt.defaultValue is stale/incorrect
      if (Array.isArray(opt.defaultValue)) {
        initial[opt.id] = opt.defaultValue;
      } else if (typeof opt.defaultValue === 'string') {
        initial[opt.id] = opt.defaultValue;
      } else {
        // Fallback for unexpected types (like number from previous version)
        initial[opt.id] = String(opt.defaultValue || '');
      }
    });
    return initial;
  });

  const handleChange = (id: string, value: string) => {
    setSelections(prev => ({ ...prev, [id]: value }));
  };

  const handleMultiChange = (id: string, value: string) => {
    setSelections(prev => {
      const current = prev[id];
      if (!Array.isArray(current)) {
        // If it was somehow stored as a string, convert to array or start fresh
        return { ...prev, [id]: [value] };
      }
      
      if (current.includes(value)) {
        return { ...prev, [id]: current.filter(v => v !== value) };
      } else {
        return { ...prev, [id]: [...current, value] };
      }
    });
  };

  const constructPrompt = () => {
    let finalPrompt = item.prompt;
    Object.entries(selections).forEach(([key, value]) => {
      if (key === 'aspectRatio' || key === 'imageSize') return;

      let replacement = '';
      if (Array.isArray(value)) {
        replacement = value.length > 0 ? value.join(' and ') : 'no specific powers';
      } else {
        replacement = value as string;
        // Handle 'None' and 'No Weapon' to avoid awkward grammar
        if (replacement === 'None' || replacement === 'No Weapon') {
          replacement = '';
        }
      }
      finalPrompt = finalPrompt.replace(new RegExp(`{${key}}`, 'g'), replacement);
    });
    
    // Clean-up for empty strings in the middle of sentences
    let cleanedPrompt = finalPrompt
      .replace(/wielding a \s?crafted from \s?/g, 'without any weapons ')
      .replace(/wielding a \s?made of \s?/g, 'without any weapons ')
      .replace(/crafted from\s?,/g, ',')
      .replace(/made of\s?,/g, ',')
      .replace(/adorned with a unique \s?,/g, 'no charm,')
      .replace(/carrying a \s?made of \s?/g, 'carrying no items ')
      .replace(/\s\s+/g, ' ')
      .replace(/,\s?,/g, ',')
      .trim();

    // Append user's custom prompt if provided
    if (userCustomPrompt.trim()) {
      cleanedPrompt += `. Additional instructions: ${userCustomPrompt.trim()}`;
    }

    return cleanedPrompt;
  }

  const handleGenerate = () => {
    onGenerate(constructPrompt(), selections);
  };
  
  const handleSave = () => {
      onSavePreset({
        ...item,
        title: editTitle,
        description: editDescription
      }, selections);
      onClose();
  };

  if (!item.customizationOptions) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh]">
        
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 dark:bg-indigo-600/20 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Customize Generator</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">{item.title}</p>
            </div>
          </div>
          <Tooltip content="Close Customizer" position="left">
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </Tooltip>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar bg-slate-50/50 dark:bg-slate-950/50">
          {isEditMode && (
            <div className="space-y-4 p-4 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Character Name / Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2 px-3 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Backstory / Description</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2 px-3 focus:ring-2 focus:ring-indigo-500 outline-none text-sm min-h-[60px] resize-none"
                />
              </div>
            </div>
          )}

          {/* Custom Prompt Textarea */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              <MessageSquareText className="w-4 h-4 text-indigo-500" />
              Custom Prompt / Additional Instructions
            </label>
            <textarea
              value={userCustomPrompt}
              onChange={(e) => setUserCustomPrompt(e.target.value)}
              placeholder="e.g. 'Add a red scarf and make the lighting dramatic...'"
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all min-h-[100px] text-sm resize-none"
            />
            <p className="text-[10px] text-slate-400 dark:text-indigo-400/40 italic">This will be added to the generated prompt for more precise control.</p>
          </div>

          <div className="h-px bg-slate-200 dark:bg-slate-800 my-4" />

          {item.customizationOptions.map((option) => (
            <div key={option.id} className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                {option.label} {option.allowMultiple && <span className="text-slate-500 text-xs font-normal">(Multi-select)</span>}
              </label>
              
              {option.allowMultiple ? (
                <div className="grid grid-cols-2 gap-2">
                  {option.options?.map((opt) => {
                    const isSelected = (selections[option.id] as string[]).includes(opt);
                    return (
                      <button
                        key={opt}
                        onClick={() => handleMultiChange(option.id, opt)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all border ${
                          isSelected
                            ? 'bg-indigo-100 dark:bg-indigo-600/20 border-indigo-300 dark:border-indigo-500 text-indigo-700 dark:text-indigo-200'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                           isSelected ? 'bg-indigo-600 border-indigo-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                        }`}>
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="relative">
                  <select
                    value={selections[option.id] as string}
                    onChange={(e) => handleChange(option.id, e.target.value)}
                    className="w-full appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    {option.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-white dark:bg-slate-950 rounded-b-2xl shrink-0">
          <Tooltip content="Save these parameters as a new custom preset" position="top">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 rounded-lg transition-colors text-sm font-semibold border border-indigo-100 dark:border-indigo-900/50"
            >
              <Bookmark className="w-4 h-4" /> {isEditMode ? 'Update Preset' : 'Save Preset'}
            </button>
          </Tooltip>
          <Tooltip content="Generate asset with current parameters" position="top">
            <button
              onClick={handleGenerate}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all shadow-lg font-bold"
            >
              <Zap className="w-4 h-4 fill-current" /> Forge Asset
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
};

export default CustomizationModal;
