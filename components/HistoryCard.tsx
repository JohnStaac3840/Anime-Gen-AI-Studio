
import React from 'react';
import { GenerationResult, ContentType } from '../types';
import { Trash2, Eye, Clock, Image as ImageIcon, Film, FileText, Code, Download, ExternalLink } from 'lucide-react';
import Tooltip from './Tooltip';

interface HistoryCardProps {
  result: GenerationResult;
  onDelete: (id: string) => void;
  onView: (result: GenerationResult) => void;
  onDownload: (result: GenerationResult) => void;
}

const HistoryCard: React.FC<HistoryCardProps> = ({ result, onDelete, onView, onDownload }) => {
  const getIcon = (type: ContentType) => {
    switch (type) {
      case ContentType.IMAGE: return <ImageIcon className="w-4 h-4" />;
      case ContentType.VIDEO: return <Film className="w-4 h-4" />;
      case ContentType.CODE: return <Code className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-900/20 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-indigo-500/30 transition-all flex flex-col animate-in fade-in zoom-in-95 duration-300">
      <div className="aspect-video bg-slate-100 dark:bg-slate-950 relative overflow-hidden">
        {result.type === ContentType.IMAGE ? (
          <img src={result.content} alt="Generated" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
        ) : result.type === ContentType.VIDEO ? (
          <video src={result.content} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-6 bg-indigo-600/5">
            <p className="text-[10px] text-slate-500 dark:text-indigo-400/60 font-mono line-clamp-6 leading-relaxed">
              {result.content}
            </p>
          </div>
        )}
        
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <Tooltip content="View in Studio" position="top">
            <button 
              onClick={() => onView(result)}
              className="p-2.5 bg-white text-slate-900 rounded-xl hover:bg-indigo-600 hover:text-white transition-all transform hover:scale-110 active:scale-95 shadow-lg"
            >
              <Eye className="w-5 h-5" />
            </button>
          </Tooltip>
          <Tooltip content="Download Asset" position="top">
            <button 
              onClick={() => onDownload(result)}
              className="p-2.5 bg-white text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all transform hover:scale-110 active:scale-95 shadow-lg"
            >
              <Download className="w-5 h-5" />
            </button>
          </Tooltip>
          <Tooltip content="Remove from History" position="top">
            <button 
              onClick={() => onDelete(result.id)}
              className="p-2.5 bg-white text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all transform hover:scale-110 active:scale-95 shadow-lg"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </Tooltip>
        </div>

        <div className="absolute top-3 left-3 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[9px] font-bold text-white uppercase tracking-widest flex items-center gap-1.5 border border-white/10">
          {getIcon(result.type)}
          {result.type}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-indigo-400/40 font-bold uppercase tracking-widest">
            <Clock className="w-3 h-3" />
            {formatDate(result.timestamp)}
          </div>
          <div className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">
            {result.promptId === -1 ? 'Custom' : 'Studio'}
          </div>
        </div>
        
        <p className="text-xs text-slate-600 dark:text-indigo-200/60 line-clamp-2 font-medium leading-relaxed">
          {result.metadata?.prompt || 'Generated Asset'}
        </p>
        
        <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-100 dark:border-indigo-900/20">
           <button 
             onClick={() => onView(result)}
             className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1 hover:underline"
           >
             Open in Studio <ExternalLink className="w-2.5 h-2.5" />
           </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryCard;
