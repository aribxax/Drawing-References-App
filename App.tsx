import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  LayoutGrid, 
  PenTool, 
  Dice5, 
  Check, 
  Search,
  Upload,
  Camera,
  X,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { DrawingIdea, AppView } from './types';
import { generateDrawingIdea, generateMultiViewReferences } from './services/geminiService';
import { IdeaCard } from './components/IdeaCard';
import { Loader } from './components/Loader';
import { GalleryGrid } from './components/GalleryGrid';

const QUICK_CATEGORIES = [
  'Animals', 'Portraits', 'Architecture', 'Vehicles', 'Objects', 'Plants', 'Fantasy'
];

export default function App() {
  const [view, setView] = useState<AppView>('generator');
  const [history, setHistory] = useState<DrawingIdea[]>([]);
  
  const [currentIdea, setCurrentIdea] = useState<DrawingIdea | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingText, setIsLoadingText] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Ref for file input
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('artspark_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history whenever it changes
  useEffect(() => {
    localStorage.setItem('artspark_history', JSON.stringify(history));
  }, [history]);

  const handleGenerate = useCallback(async (term: string) => {
    setError(null);
    setIsLoadingText(true);
    setCurrentIdea(null); // Clear current to show loader
    setShowUploadModal(false);
    setSearchQuery(term === 'random' ? '' : term);

    try {
      // 1. Generate Text Idea
      const ideaContent = await generateDrawingIdea(term);
      
      const newIdea: DrawingIdea = {
        id: crypto.randomUUID(),
        title: ideaContent.title,
        description: ideaContent.description,
        difficulty: ideaContent.difficulty,
        category: ideaContent.category,
        visualPrompt: ideaContent.visualPrompt,
        referenceImages: [], // Empty initially
        createdAt: Date.now(),
      };
      
      setCurrentIdea(newIdea);
      setIsLoadingText(false);
      setIsLoadingImage(true);

      // 2. Generate 3D Multi-View References
      const images = await generateMultiViewReferences(ideaContent.visualPrompt);
      
      setCurrentIdea(prev => prev ? { ...prev, referenceImages: images } : null);
    } catch (err) {
      console.error(err);
      setError("Failed to spark an idea. Please try again.");
    } finally {
      setIsLoadingText(false);
      setIsLoadingImage(false);
    }
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleGenerate(searchQuery);
  };

  const handleSurpriseMe = () => {
    setSearchQuery('');
    handleGenerate('random');
  };

  const handleDoneClick = () => {
    setShowUploadModal(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentIdea) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      saveDrawing(base64String);
    };
    reader.readAsDataURL(file);
  };

  const saveDrawing = (userDrawingUrl: string) => {
    if (!currentIdea) return;

    const finishedIdea = { ...currentIdea, userDrawingUrl };

    // Confetti effect
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#0ea5e9', '#6366f1', '#10b981']
    });

    setHistory(prev => [finishedIdea, ...prev]);
    setShowUploadModal(false);
    setCurrentIdea(null);
    setSearchQuery('');
    setView('gallery');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900 overflow-hidden font-sans">
      
      {/* Header */}
      <header className="flex-none bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between z-20 shadow-sm">
        <div className="flex items-center space-x-2">
          <div className="bg-brand-600 p-1.5 rounded-lg">
             <PenTool className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-800">ArtSpark</h1>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button 
            onClick={() => setView('generator')}
            className={`p-2 rounded-md transition-all ${view === 'generator' ? 'bg-white shadow-sm text-brand-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <PenTool size={20} />
          </button>
          <button 
            onClick={() => setView('gallery')}
            className={`p-2 rounded-md transition-all relative ${view === 'gallery' ? 'bg-white shadow-sm text-brand-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <LayoutGrid size={20} />
            {history.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-brand-500 rounded-full"></span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative w-full max-w-3xl mx-auto">
        {view === 'generator' ? (
          <div className="min-h-full flex flex-col p-4 pb-32">
            
            {/* Search / Control Bar */}
            {!currentIdea && (
            <div className="mb-8 mt-4 space-y-4 w-full max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <form onSubmit={handleSearchSubmit} className="relative group">
                 <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="I want to draw..." 
                    className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl shadow-sm border border-gray-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none transition-all text-lg"
                 />
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-500 transition-colors" size={24} />
                 <button type="submit" className="hidden" />
              </form>

              {/* Quick Categories */}
              <div className="flex flex-wrap gap-2 justify-center">
                {QUICK_CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => handleGenerate(cat)}
                    className="px-4 py-2 bg-white border border-gray-100 shadow-sm rounded-full text-sm font-medium text-gray-600 hover:bg-brand-50 hover:text-brand-600 hover:border-brand-200 transition-colors"
                  >
                    {cat}
                  </button>
                ))}
              </div>
              
              <div className="flex items-center justify-center py-2">
                  <span className="text-xs text-gray-400 font-medium px-2 uppercase tracking-widest">Or</span>
              </div>

              <button 
                onClick={handleSurpriseMe}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4 rounded-2xl font-bold text-lg shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
              >
                <Sparkles size={24} />
                <span>Inspire Me (Random)</span>
              </button>
            </div>
            )}

            {/* Content Area */}
            <div className="flex-1 flex flex-col items-center justify-center w-full">
              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-center max-w-sm">
                  <p>{error}</p>
                  <button onClick={() => setError(null)} className="text-sm underline mt-2">Dismiss</button>
                </div>
              )}

              {isLoadingText ? (
                <Loader text="Consulting the muse..." />
              ) : currentIdea ? (
                <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <IdeaCard idea={currentIdea} isLoadingImage={isLoadingImage} />
                </div>
              ) : (
                <div className="text-center p-8 opacity-60 mt-4">
                  <div className="w-32 h-32 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                    <PenTool size={48} className="text-gray-300" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-800 mb-2">Ready to Create?</h2>
                  <p className="text-gray-500">Pick a category or search for any object to get high-quality reference images.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <GalleryGrid items={history} onEmptyAction={() => setView('generator')} />
        )}
      </main>

      {/* Sticky Bottom Action Bar (Only visible in Generator view with active idea) */}
      {view === 'generator' && currentIdea && !showUploadModal && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-white/90 backdrop-blur-lg border-t border-gray-100 z-30 safe-area-pb">
          <div className="max-w-3xl mx-auto flex items-center space-x-3">
            <button 
                onClick={() => setCurrentIdea(null)}
                className="flex-1 flex items-center justify-center space-x-2 bg-white text-gray-700 border border-gray-200 p-4 rounded-2xl font-bold text-lg shadow-sm hover:bg-gray-50 active:scale-95 transition-all"
            >
                <X size={20} />
                <span>Cancel</span>
            </button>
            <button 
                onClick={handleDoneClick}
                disabled={isLoadingImage}
                className={`flex-[2] flex items-center justify-center space-x-2 text-white p-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-all ${isLoadingImage ? 'bg-gray-300 cursor-wait' : 'bg-green-600 hover:bg-green-700'}`}
            >
                <Check size={24} />
                <span>I Drew It!</span>
            </button>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Save your Masterpiece</h3>
                    <button onClick={() => setShowUploadModal(false)} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="space-y-4">
                    <input 
                        type="file" 
                        accept="image/*" 
                        capture="environment" 
                        ref={fileInputRef} 
                        onChange={handleFileUpload} 
                        className="hidden"
                    />
                    
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-8 border-2 border-dashed border-brand-300 bg-brand-50 rounded-2xl flex flex-col items-center justify-center gap-3 hover:bg-brand-100 transition-colors text-brand-700"
                    >
                        <Camera size={32} />
                        <span className="font-semibold">Take a Photo</span>
                    </button>

                    <p className="text-center text-sm text-gray-500">
                        Upload a photo of your drawing to save it to your personal gallery.
                    </p>
                </div>
            </div>
        </div>
      )}

    </div>
  );
}