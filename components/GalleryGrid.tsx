import React from 'react';
import { DrawingIdea } from '../types';
import { Calendar, Image as ImageIcon } from 'lucide-react';

interface GalleryGridProps {
  items: DrawingIdea[];
  onEmptyAction: () => void;
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({ items, onEmptyAction }) => {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6 text-gray-400">
            <ImageIcon size={48} />
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Your Portfolio is Empty</h3>
        <p className="text-gray-500 mb-6 max-w-xs">Search for anything, draw it, and upload your creation to build your gallery.</p>
        <button 
            onClick={onEmptyAction}
            className="px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-colors"
        >
            Start Creating
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 pb-24">
      {items.map((item) => (
        <div key={item.id} className="group relative aspect-square bg-gray-50 rounded-xl overflow-hidden shadow-sm border border-gray-100 cursor-pointer">
          {/* Prefer showing user drawing, fallback to main reference */}
          <img 
            src={item.userDrawingUrl || item.referenceImages?.[0]?.url} 
            alt={item.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          
          {/* Overlay Info */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
            <div className="flex justify-between items-end">
              <p className="text-white font-semibold text-sm truncate flex-1 pr-2">{item.title}</p>
              <span className="text-[9px] bg-white/20 backdrop-blur-sm text-white px-1.5 py-0.5 rounded uppercase tracking-wider">
                {item.category || 'Misc'}
              </span>
            </div>
            <div className="flex items-center justify-between mt-1">
                <div className="flex items-center text-white/80 text-xs">
                    <Calendar size={10} className="mr-1"/>
                    {new Date(item.createdAt).toLocaleDateString()}
                </div>
                {item.userDrawingUrl && (
                     <span className="bg-green-500/20 border border-green-500/50 text-green-200 text-[10px] px-1.5 py-0.5 rounded">My Art</span>
                )}
            </div>
          </div>

          {/* Hover effect: Show reference if showing user art, vice versa */}
          {item.userDrawingUrl && item.referenceImages?.[0] && (
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white z-10">
                 <img src={item.referenceImages[0].url} className="w-full h-full object-cover opacity-50" alt="ref" />
                 <div className="absolute inset-0 flex items-center justify-center">
                    <span className="bg-black/70 text-white px-2 py-1 rounded text-xs font-bold">Reference</span>
                 </div>
            </div>
          )}

        </div>
      ))}
    </div>
  );
};