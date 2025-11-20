import React, { useState } from 'react';
import { DrawingIdea } from '../types';
import { Box, Eye, Layers, Info } from 'lucide-react';

interface IdeaCardProps {
  idea: DrawingIdea;
  isLoadingImage: boolean;
}

export const IdeaCard: React.FC<IdeaCardProps> = ({ idea, isLoadingImage }) => {
  const [activeViewIndex, setActiveViewIndex] = useState(0);

  // Default placeholder if references aren't loaded yet
  const currentImage = idea.referenceImages?.[activeViewIndex]?.url;
  const currentViewName = idea.referenceImages?.[activeViewIndex]?.view || 'Loading...';

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col h-full max-h-[75vh]">
      
      {/* Header Info */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-2">
             <div className="flex gap-2">
               <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm
                  ${idea.difficulty === 'Easy' ? 'bg-green-100 text-green-800' : 
                    idea.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-red-100 text-red-800'}`}>
                  {idea.difficulty}
               </span>
               <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
                  {idea.category}
               </span>
             </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 leading-tight">{idea.title}</h2>
      </div>

      {/* Image Section (Carousel) */}
      <div className="relative w-full aspect-square bg-gray-100 flex items-center justify-center overflow-hidden group">
        {isLoadingImage ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-50">
             <div className="w-full h-full animate-pulse bg-brand-100 absolute inset-0"></div>
             <div className="z-10 flex flex-col items-center space-y-2">
                <Layers className="animate-bounce text-brand-500" />
                <span className="bg-white/80 px-4 py-2 rounded-full text-sm font-medium text-brand-800 backdrop-blur-sm">
                  Generating Technical Views...
                </span>
             </div>
          </div>
        ) : (
          <>
            <img 
              src={currentImage} 
              alt={`${idea.title} - ${currentViewName}`}
              className="w-full h-full object-contain bg-gray-50 transition-all duration-500"
            />
            
            {/* View Selector overlay */}
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-20">
              {idea.referenceImages?.map((ref, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveViewIndex(idx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md border transition-all flex items-center gap-1
                    ${activeViewIndex === idx 
                      ? 'bg-brand-600/90 text-white border-brand-500 shadow-lg scale-105' 
                      : 'bg-white/60 text-gray-700 border-gray-200 hover:bg-white/80'}`}
                >
                  {ref.view === 'Perspective' && <Box size={12} />}
                  {ref.view === 'Front' && <Eye size={12} />}
                  {ref.view === 'Side' && <Layers size={12} />}
                  {ref.view}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Text Content */}
      <div className="p-6 flex-1 flex flex-col overflow-y-auto bg-white relative">
        <p className="text-gray-600 text-base leading-relaxed">{idea.description}</p>
        <div className="mt-4 pt-4 border-t border-gray-100 bg-blue-50/50 p-3 rounded-xl">
            <div className="flex items-start gap-2">
                <Info size={16} className="text-brand-500 mt-0.5 shrink-0" />
                <p className="text-xs text-brand-700">
                    Use the <strong>Side</strong> view for anatomy and structure, and the <strong>Front</strong> view for proportion.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};