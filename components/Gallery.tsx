
import React from 'react';
import { GenerationResult, ContentType } from '../types';
import { X, Trash2, Eye, Clock, Image as ImageIcon, Film, FileText, Code, Pencil, Download, Upload, DownloadCloud } from 'lucide-react';
import Tooltip from './Tooltip';

interface GalleryProps {
  savedResults: GenerationResult[];
  onClose: () => void;
  onDelete: (id: string) => void;
  onEdit: (result: GenerationResult) => void;
  onImport: (results: GenerationResult[]) => void;
}

const Gallery: React.FC<GalleryProps> = ({ savedResults, onClose, onDelete, onEdit, onImport }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const getIcon = (type: ContentType) => {
    switch (type) {
      case ContentType.IMAGE: return <ImageIcon className="w-4 h-4" />;
      case ContentType.VIDEO: return <Film className="w-4 h-4" />;
      case ContentType.CODE: return <Code className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(savedResults, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `anime-studio-gallery-${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          onImport(imported);
        }
      } catch (err) {
        alert('Invalid gallery file');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownloadItem = (result: GenerationResult) => {
    if (result.type === ContentType.IMAGE || result.type === ContentType.VIDEO) {
      const link = document.createElement('a');
      link.href = result.content;
      link.download = `anime-studio-${result.type.toLowerCase()}-${result.id}.${result.type === ContentType.IMAGE ? 'png' : 'mp4'}`;
      link.click();
    } else {
      const blob = new Blob([result.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `anime-studio-lore-${result.id}.txt`;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-4xl w-full flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh]">
        
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 dark:bg-indigo-600/20 p-2 rounded-lg">
              <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tighter">Studio Gallery</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Your saved characters, lore, and assets</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImport} 
              accept=".json" 
              className="hidden" 
            />
            <Tooltip content="Import previously exported gallery JSON" position="bottom">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-all text-[10px] font-bold uppercase tracking-wider"
              >
                <Upload className="w-3 h-3" />
                Import
              </button>
            </Tooltip>
            <Tooltip content="Export your entire gallery to a JSON file" position="bottom">
              <button 
                onClick={handleExport}
                className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all text-[10px] font-bold uppercase tracking-wider"
              >
                <DownloadCloud className="w-3 h-3" />
                Export
              </button>
            </Tooltip>
            <Tooltip content="Close Gallery" position="bottom">
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </Tooltip>
          </div>
        </div>

        <div className="p-6 flex-1 overflow-y-auto custom-scrollbar bg-slate-50/50 dark:bg-slate-950/50">
          {savedResults.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12">
              <div className="bg-slate-200 dark:bg-slate-800 p-6 rounded-full mb-4">
                <ImageIcon className="w-12 h-12 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Gallery is Empty</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">
                Generate something amazing and save it to your gallery to see it here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedResults.map((result) => (
                <div 
                  key={result.id} 
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="aspect-video bg-slate-100 dark:bg-slate-950 relative overflow-hidden">
                    {result.type === ContentType.IMAGE ? (
                      <img src={result.content} alt="Saved" className="w-full h-full object-cover" />
                    ) : result.type === ContentType.VIDEO ? (
                      <video src={result.content} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-4">
                        <p className="text-[10px] text-slate-500 dark:text-indigo-400/60 font-mono line-clamp-6">
                          {result.content}
                        </p>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Tooltip content="View Asset" position="top">
                        <button 
                          onClick={() => onEdit(result)}
                          className="p-2 bg-white text-slate-900 rounded-lg hover:bg-slate-100 transition-all"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Edit Asset" position="top">
                        <button 
                          onClick={() => onEdit(result)}
                          className="p-2 bg-white text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Download Asset" position="top">
                        <button 
                          onClick={() => handleDownloadItem(result)}
                          className="p-2 bg-white text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Delete Asset" position="top">
                        <button 
                          onClick={() => onDelete(result.id)}
                          className="p-2 bg-white text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    </div>
                    <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-[9px] font-bold text-white uppercase tracking-widest flex items-center gap-1">
                      {getIcon(result.type)}
                      {result.type}
                    </div>
                  </div>
                  <div className="p-3 flex items-center justify-between">
                    <div className="truncate">
                      <p className="text-[10px] text-slate-400 dark:text-indigo-400/40 font-bold uppercase tracking-widest">
                        {new Date(result.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-white dark:bg-slate-950 rounded-b-2xl shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl transition-colors text-sm font-bold uppercase tracking-wider"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default Gallery;
