import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoaderProps {
  text?: string;
}

export const Loader: React.FC<LoaderProps> = ({ text = "Thinking..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4 text-brand-600">
      <Loader2 className="w-12 h-12 animate-spin" />
      <p className="text-lg font-medium animate-pulse">{text}</p>
    </div>
  );
};
