import React from 'react';
import { PromptItem, ContentType } from '../types';
import { Copy, Play, Image as ImageIcon, FileCode, Gamepad2, Film, Music, BookOpen, Settings2, Bookmark, Save, Pencil } from 'lucide-react';
import Tooltip from './Tooltip';

interface PromptCardProps {
  item: PromptItem;
  onGenerate: (item: PromptItem) => void;
  onEdit?: (item: PromptItem) => void;
  isGenerating: boolean;
  isSaved: boolean;
  onToggleSave: (item: PromptItem) => void;
}

const getIcon = (category: string) => {
  switch (category) {
    case 'Character': return <ImageIcon className="w-4 h-4" />;
    case 'Game Asset': return <Gamepad2 className="w-4 h-4" />;
    case 'Background': return <ImageIcon className="w-4 h-4" />;
    case 'Cinematic & Story': return <Film className="w-4 h-4" />;
    case 'Sound & Music': return <Music className="w-4 h-4" />;
    case 'Code': return <FileCode className="w-4 h-4" />;
    case 'Game Design': return <BookOpen className="w-4 h-4" />;
    default: return <ImageIcon className="w-4 h-4" />;
  }
};

const PromptCard: React.FC<PromptCardProps> = ({ item, onGenerate, onEdit, isGenerating, isSaved, onToggleSave }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(item.prompt);
  };

  const hasCustomization = item.customizationOptions && item.customizationOptions.length > 0;

  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-indigo-900/40 rounded-xl p-5 flex flex-col h-full hover:border-indigo-500 dark:hover:border-indigo-500/60 hover:shadow-xl dark:hover:shadow-[0_0_20px_rgba(79,70,229,0.1)] transition-all group relative">
      <div className="flex items-center justify-between mb-3">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-indigo-600 dark:text-indigo-300 uppercase bg-indigo-50 dark:bg-indigo-500/10 px-2 py-1 rounded">
          {getIcon(item.category)}
          {item.category}
        </span>
        <div className="flex gap-1 items-center">
          {isSaved && onEdit && (
            <Tooltip content="Edit Saved Character" position="left">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(item);
                }}
                className="p-1.5 text-slate-400 hover:text-indigo-500 dark:text-slate-600 dark:hover:text-indigo-400 transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </Tooltip>
          )}
          {item.type === ContentType.CODE && (
            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-indigo-300/60 px-1.5 py-0.5 rounded border border-slate-200 dark:border-indigo-800/30">Code</span>
          )}
          {item.type === ContentType.IMAGE && (
            <span className="text-[10px] bg-pink-100 dark:bg-pink-900/20 text-pink-600 dark:text-pink-300 px-1.5 py-0.5 rounded border border-pink-200 dark:border-pink-800/30">Image</span>
          )}
        </div>
      </div>

      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors pr-8">
        {item.title}
      </h3>
      <Tooltip content={isSaved ? "Remove from Saved" : "Save Prompt"} position="left">
        <button
          onClick={(e) => {
              e.stopPropagation();
              onToggleSave(item);
          }}
          className="absolute top-5 right-5 text-slate-400 dark:text-slate-600 hover:text-yellow-500 dark:hover:text-yellow-400 transition-colors"
        >
          <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-yellow-500 dark:fill-yellow-400 text-yellow-500 dark:text-yellow-400' : ''}`} />
        </button>
      </Tooltip>

      <p className="text-slate-500 dark:text-indigo-200/40 text-sm mb-4 line-clamp-2">
        {item.description}
      </p>

      <div className="bg-slate-50 dark:bg-darkBg/60 border border-slate-100 dark:border-indigo-950 rounded-lg p-3 mb-4 text-xs text-slate-400 dark:text-indigo-400/60 font-mono flex-grow overflow-hidden relative">
        <p className="line-clamp-4 opacity-80 italic">"{item.prompt}"</p>
      </div>

      <div className="flex gap-2 mt-auto">
        <Tooltip content="Copy Prompt Template" position="top">
          <button 
            onClick={handleCopy}
            className="p-2 text-slate-400 hover:text-slate-600 dark:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-100 dark:hover:bg-indigo-500/10 rounded-lg transition-colors"
          >
            <Copy className="w-5 h-5" />
          </button>
        </Tooltip>
        <Tooltip content={isSaved ? "Remove Prompt" : "Save Prompt"} position="top">
          <button 
            onClick={() => onToggleSave(item)}
            className={`p-2 rounded-lg transition-colors ${isSaved ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/10' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-indigo-500/10'}`}
          >
            <Save className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </Tooltip>
        <Tooltip content={hasCustomization ? "Customize parameters before generating" : "Generate asset immediately"} position="top">
          <button
            onClick={() => onGenerate(item)}
            disabled={isGenerating}
            className={`flex-1 flex items-center justify-center gap-2 font-semibold py-2 px-4 rounded-lg transition-all ${
              isGenerating
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                : 'bg-indigo-600 dark:bg-gradient-to-r dark:from-indigo-600 dark:to-violet-600 hover:bg-indigo-700 dark:hover:from-indigo-500 dark:hover:to-violet-500 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/10'
            }`}
          >
            {hasCustomization ? (
              <Settings2 className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            {isGenerating ? 'Forging...' : hasCustomization ? 'Customize' : 'Generate'}
          </button>
        </Tooltip>
      </div>
    </div>
  );
};

export default PromptCard;