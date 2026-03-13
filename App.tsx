
import React, { useState, useEffect, useRef } from 'react';
import { Category, PromptItem, ContentType, GenerationResult } from './types';
import { PROMPT_DATA } from './constants';
import CategoryFilter from './components/CategoryFilter';
import PromptCard from './components/PromptCard';
import ResultModal from './components/ResultModal';
import CustomizationModal from './components/CustomizationModal';
import CustomPromptModal from './components/CustomPromptModal';
import ImportPromptModal from './components/ImportPromptModal';
import LogoDesigner from './components/LogoDesigner';
import MangaStudio from './components/MangaStudio';
import StyleTransferModal from './components/StyleTransferModal';
import Gallery from './components/Gallery';
import HistoryCard from './components/HistoryCard';
import ChatBot from './components/ChatBot';
import LiveSession from './components/LiveSession';
import Tooltip from './components/Tooltip';
import { generateImageContent, generateTextContent, editImageContent, generateVideoContent, styleTransferContent } from './services/geminiService';
import { Zap, Moon, Sun, Upload, Mic, MessageSquarePlus, Palette, BookOpen, Wand2, History } from 'lucide-react';

const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<Category | 'All' | 'Saved' | 'History'>('All');
  const [currentResult, setCurrentResult] = useState<GenerationResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLiveOpen, setIsLiveOpen] = useState(false);
  const [isCustomPromptOpen, setIsCustomPromptOpen] = useState(false);
  const [isLogoDesignerOpen, setIsLogoDesignerOpen] = useState(false);
  const [isMangaStudioOpen, setIsMangaStudioOpen] = useState(false);
  const [isStyleTransferOpen, setIsStyleTransferOpen] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<PromptItem | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [importingImage, setImportingImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const lastRequestParams = useRef<{
    item: PromptItem | null;
    finalPrompt: string;
    customizations?: Record<string, string | string[]>;
    type?: ContentType;
    sourceImage?: string | string[];
  } | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('animeGen_theme');
    return (saved as 'light' | 'dark') || 'dark';
  });
  
  const [savedPrompts, setSavedPrompts] = useState<PromptItem[]>(() => {
    try {
      const saved = localStorage.getItem('animeGen_savedPrompts');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [savedResults, setSavedResults] = useState<GenerationResult[]>(() => {
    try {
      const saved = localStorage.getItem('animeGen_savedResults');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [history, setHistory] = useState<GenerationResult[]>(() => {
    try {
      const saved = localStorage.getItem('animeGen_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  useEffect(() => {
    const root = window.document.documentElement;
    theme === 'dark' ? root.classList.add('dark') : root.classList.remove('dark');
    localStorage.setItem('animeGen_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('animeGen_savedPrompts', JSON.stringify(savedPrompts));
  }, [savedPrompts]);

  useEffect(() => {
    localStorage.setItem('animeGen_savedResults', JSON.stringify(savedResults));
  }, [savedResults]);

  useEffect(() => {
    localStorage.setItem('animeGen_history', JSON.stringify(history));
  }, [history]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const handleImportImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setImportingImage(base64);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateRequest = async (
    item: PromptItem | null, 
    finalPrompt: string, 
    customizations?: Record<string, string | string[]>, 
    type?: ContentType,
    sourceImage?: string | string[]
  ) => {
    // Save params for retry
    lastRequestParams.current = { item, finalPrompt, customizations, type, sourceImage };

    setCustomizingItem(null);
    setIsLogoDesignerOpen(false);
    setIsMangaStudioOpen(false);
    setImportingImage(null);
    setIsModalOpen(true);
    
    const targetType = type || item?.type || ContentType.IMAGE;

    setCurrentResult({
      id: Date.now().toString(),
      promptId: item?.id || -1,
      content: '',
      type: targetType,
      timestamp: Date.now(),
      loading: true,
      statusMessage: sourceImage ? (targetType === ContentType.VIDEO ? 'Initializing Veo...' : 'Processing Asset...') : 'Generating...',
      metadata: customizations 
    });

    try {
      let content = '';

      if (sourceImage) {
        if (targetType === ContentType.VIDEO) {
          content = await generateVideoContent(Array.isArray(sourceImage) ? sourceImage[0] : sourceImage, finalPrompt, (msg) => {
            setCurrentResult(prev => prev ? { ...prev, statusMessage: msg } : null);
          });
          
          // Increment Veo limit counter if successful
          const today = new Date().toISOString().split('T')[0];
          const saved = localStorage.getItem('animeGen_veo_limit');
          if (saved) {
            const { date, count } = JSON.parse(saved);
            localStorage.setItem('animeGen_veo_limit', JSON.stringify({ 
              date: today, 
              count: (date === today ? count + 1 : 1) 
            }));
          } else {
            localStorage.setItem('animeGen_veo_limit', JSON.stringify({ date: today, count: 1 }));
          }
        } else {
          // Pass array or single image to edit/transform service
          content = await editImageContent(sourceImage, finalPrompt);
        }
      } else if (targetType === ContentType.IMAGE) {
        content = await generateImageContent(finalPrompt);
      } else {
        const res = await generateTextContent(finalPrompt);
        content = res.text;
      }
      
      const newResult: GenerationResult = {
        id: Date.now().toString(),
        promptId: item?.id || -1,
        content,
        type: targetType,
        timestamp: Date.now(),
        loading: false,
        statusMessage: '',
        metadata: { ...customizations, prompt: finalPrompt }
      };

      setCurrentResult(newResult);
      setHistory(prev => [newResult, ...prev].slice(0, 50)); // Keep last 50
    } catch (error: any) {
      setCurrentResult(prev => prev ? { ...prev, error: error.message || "Operation failed", loading: false } : null);
    }
  };

  const handleStyleTransferRequest = async (styleImage: string, contentImage: string, instruction: string) => {
    setIsStyleTransferOpen(false);
    setIsModalOpen(true);
    
    setCurrentResult({
      id: Date.now().toString(),
      promptId: -1,
      content: '',
      type: ContentType.IMAGE,
      timestamp: Date.now(),
      loading: true,
      statusMessage: 'Analyzing styles and transferring...',
    });

    try {
      const content = await styleTransferContent(styleImage, contentImage, instruction);
      const newResult: GenerationResult = {
        id: Date.now().toString(),
        promptId: -1,
        content,
        type: ContentType.IMAGE,
        timestamp: Date.now(),
        loading: false,
        statusMessage: '',
        metadata: { prompt: instruction }
      };
      setCurrentResult(newResult);
      setHistory(prev => [newResult, ...prev].slice(0, 50));
    } catch (error: any) {
      setCurrentResult(prev => prev ? { ...prev, error: error.message || "Style transfer failed", loading: false } : null);
    }
  };

  const handleSaveResult = (result: GenerationResult) => {
    setSavedResults(prev => {
      const exists = prev.some(r => r.id === result.id);
      if (exists) {
        return prev.map(r => r.id === result.id ? result : r);
      }
      return [result, ...prev];
    });
  };

  const handleDeleteSavedResult = (id: string) => {
    setSavedResults(prev => prev.filter(r => r.id !== id));
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(r => r.id !== id));
  };

  const handleImportGallery = (importedResults: GenerationResult[]) => {
    setSavedResults(prev => {
      // Merge and avoid duplicates by ID
      const existingIds = new Set(prev.map(r => r.id));
      const newResults = importedResults.filter(r => !existingIds.has(r.id));
      return [...newResults, ...prev];
    });
  };

  const handleRetry = () => {
    if (lastRequestParams.current) {
      const { item, finalPrompt, customizations, type, sourceImage } = lastRequestParams.current;
      handleGenerateRequest(item, finalPrompt, customizations, type, sourceImage);
    }
  };

  const handleSavePreset = (item: PromptItem, selections: Record<string, string | string[]>) => {
    const newItem: PromptItem = {
      ...item,
      id: isEditMode ? item.id : Date.now(),
      title: isEditMode ? item.title : `Custom: ${item.title}`,
      customizationOptions: item.customizationOptions?.map(opt => ({
        ...opt,
        defaultValue: selections[opt.id] ?? opt.defaultValue
      }))
    };
    
    if (isEditMode) {
      setSavedPrompts(prev => prev.map(p => p.id === item.id ? newItem : p));
    } else {
      setSavedPrompts(prev => [...prev, newItem]);
    }
    
    setCustomizingItem(null);
    setIsEditMode(false);
  };

  const handleUpdateResult = (updatedContent: string, type?: ContentType) => {
    setCurrentResult(prev => {
      if (!prev) return null;
      const updated = { ...prev, content: updatedContent, type: type || prev.type };
      
      // If this result is already in savedResults or history, update it there too
      setSavedResults(saved => saved.map(r => r.id === updated.id ? updated : r));
      setHistory(h => h.map(r => r.id === updated.id ? updated : r));
      
      return updated;
    });
  };

  return (
    <div className="min-h-screen transition-colors duration-300 dark:bg-darkBg pb-20">
      <header className="bg-white/80 dark:bg-darkBg/80 backdrop-blur-md border-b border-slate-200 dark:border-indigo-900/40 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tighter">Anime Studio</h1>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImportImage} 
              accept="image/*" 
              className="hidden" 
            />
            <Tooltip content="Upload an image to edit or animate" position="bottom">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all font-semibold text-xs"
              >
                <Upload className="w-4 h-4" />
                <span className="hidden lg:inline">Import</span>
              </button>
            </Tooltip>

            <Tooltip content="Generate multi-panel manga layouts" position="bottom">
              <button
                onClick={() => setIsMangaStudioOpen(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 dark:bg-indigo-900/40 text-white dark:text-indigo-100 hover:bg-black dark:hover:bg-indigo-900/60 transition-all font-bold text-xs shadow-lg"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden lg:inline">Manga</span>
              </button>
            </Tooltip>

            <Tooltip content="Transfer styles between images" position="bottom">
              <button
                onClick={() => setIsStyleTransferOpen(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500 text-white hover:bg-amber-600 transition-all font-bold text-xs shadow-lg shadow-amber-500/20"
              >
                <Wand2 className="w-4 h-4" />
                <span className="hidden lg:inline">Style Transfer</span>
              </button>
            </Tooltip>

            <Tooltip content="View your saved assets and characters" position="bottom">
              <button
                onClick={() => setIsGalleryOpen(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all font-semibold text-xs"
              >
                <History className="w-4 h-4" />
                <span className="hidden lg:inline">Gallery</span>
              </button>
            </Tooltip>

            <Tooltip content="Design professional anime logos" position="bottom">
              <button
                onClick={() => setIsLogoDesignerOpen(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-50 transition-all font-bold text-xs shadow-lg shadow-indigo-500/20"
              >
                <Palette className="w-4 h-4" />
                <span className="hidden lg:inline">Logo Designer</span>
              </button>
            </Tooltip>

            <Tooltip content="Voice-controlled AI session" position="bottom">
              <button
                onClick={() => setIsLiveOpen(true)}
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-all font-semibold text-sm"
              >
                <Mic className="w-4 h-4" />
                Vocal
              </button>
            </Tooltip>

            <Tooltip content="Write your own custom AI prompt" position="bottom">
              <button
                onClick={() => setIsCustomPromptOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-all font-semibold text-sm"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span className="hidden sm:inline">Custom</span>
              </button>
            </Tooltip>

            <Tooltip content={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"} position="bottom">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-slate-100 dark:bg-indigo-950/50 text-slate-600 dark:text-indigo-300 border border-slate-200 dark:border-indigo-900/20"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </Tooltip>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-10 text-center">
          <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight">Anime Character Generator</h2>
          <p className="text-slate-600 dark:text-indigo-200/60 max-w-2xl mx-auto text-lg">
            Create custom anime character concepts and backstories with unlimited generations.
          </p>
        </div>

        <CategoryFilter activeCategory={activeCategory} onSelectCategory={setActiveCategory} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeCategory === 'History' ? (
            history.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
                <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-full mb-4">
                  <History className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Generation History</h3>
                <p className="text-slate-500 dark:text-indigo-200/60 max-w-xs">
                  Your recent creations will appear here automatically.
                </p>
              </div>
            ) : (
              history.map(result => (
                <HistoryCard
                  key={result.id}
                  result={result}
                  onDelete={handleDeleteHistoryItem}
                  onView={(res) => {
                    setCurrentResult(res);
                    setIsModalOpen(true);
                  }}
                  onDownload={(res) => {
                    const link = document.createElement('a');
                    link.href = res.content;
                    link.download = `anime-gen-${res.id}.${res.type === ContentType.VIDEO ? 'mp4' : 'png'}`;
                    link.click();
                  }}
                />
              ))
            )
          ) : (
            (activeCategory === 'All' ? PROMPT_DATA : activeCategory === 'Saved' ? savedPrompts : PROMPT_DATA.filter(p => p.category === activeCategory)).map(item => (
              <PromptCard
                key={item.id}
                item={item}
                onGenerate={() => {
                  setIsEditMode(false);
                  item.customizationOptions ? setCustomizingItem(item) : handleGenerateRequest(item, item.prompt);
                }}
                onEdit={(p) => {
                  setIsEditMode(true);
                  setCustomizingItem(p);
                }}
                isGenerating={currentResult?.loading === true && currentResult?.promptId === item.id}
                isSaved={savedPrompts.some(p => p.id === item.id)}
                onToggleSave={(p) => setSavedPrompts(prev => prev.some(x => x.id === p.id) ? prev.filter(x => x.id !== p.id) : [...prev, p])}
              />
            ))
          )}
        </div>
      </main>

      {customizingItem && (
        <CustomizationModal
          item={customizingItem}
          onClose={() => {
            setCustomizingItem(null);
            setIsEditMode(false);
          }}
          onGenerate={(p, sel) => handleGenerateRequest(customizingItem, p, sel)}
          onSavePreset={handleSavePreset}
          isEditMode={isEditMode}
        />
      )}

      {importingImage && (
        <ImportPromptModal 
          image={importingImage}
          onClose={() => setImportingImage(null)}
          onProcess={(p, mask) => handleGenerateRequest(null, p, undefined, ContentType.IMAGE, mask ? [importingImage, mask] : importingImage)}
          onAnimate={(p) => handleGenerateRequest(null, p, undefined, ContentType.VIDEO, importingImage)}
          onImportOriginal={() => {
            setCurrentResult({
              id: `import-${Date.now()}`,
              promptId: -1, 
              content: importingImage,
              type: ContentType.IMAGE,
              timestamp: Date.now(),
              loading: false,
              statusMessage: 'Imported Original Asset',
            });
            setIsModalOpen(true);
            setImportingImage(null);
          }}
        />
      )}

      <CustomPromptModal 
        isOpen={isCustomPromptOpen} 
        onClose={() => setIsCustomPromptOpen(false)} 
        onGenerate={(p, type) => handleGenerateRequest(null, p, undefined, type)}
      />

      <LogoDesigner 
        isOpen={isLogoDesignerOpen} 
        onClose={() => setIsLogoDesignerOpen(false)}
        onForge={(p) => handleGenerateRequest(null, p, undefined, ContentType.IMAGE)}
      />

      <MangaStudio
        isOpen={isMangaStudioOpen}
        onClose={() => setIsMangaStudioOpen(false)}
        onForge={(p, imgs) => handleGenerateRequest(null, p, undefined, ContentType.IMAGE, imgs)}
      />

      {isStyleTransferOpen && (
        <StyleTransferModal 
          onClose={() => setIsStyleTransferOpen(false)}
          onGenerate={handleStyleTransferRequest}
        />
      )}

      {isModalOpen && (
        <ResultModal 
          result={currentResult} 
          onClose={() => { setIsModalOpen(false); setCurrentResult(null); }} 
          onUpdateResult={handleUpdateResult}
          onRetry={handleRetry}
          onSaveResult={handleSaveResult}
          isSaved={currentResult ? savedResults.some(r => r.id === currentResult.id) : false}
        />
      )}

      {isGalleryOpen && (
        <Gallery 
          savedResults={savedResults}
          onClose={() => setIsGalleryOpen(false)}
          onDelete={handleDeleteSavedResult}
          onEdit={(res) => {
            setCurrentResult(res);
            setIsModalOpen(true);
          }}
          onImport={handleImportGallery}
        />
      )}

      <LiveSession isOpen={isLiveOpen} onClose={() => setIsLiveOpen(false)} />

      <ChatBot />
      
      <footer className="border-t border-slate-200 dark:border-indigo-900/30 bg-slate-50 dark:bg-darkBg py-8">
         <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 dark:text-indigo-400/40 text-xs">
           <p>© {new Date().getFullYear()} Anime Studio.</p>
         </div>
      </footer>
    </div>
  );
};

export default App;
