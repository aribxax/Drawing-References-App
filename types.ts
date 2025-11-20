export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';
export type CategoryType = 'all' | 'object' | 'living' | 'landscape' | 'fantasy';

export interface DrawingIdea {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  category: string;
  visualPrompt: string;
  // We now store multiple references for 3D understanding
  referenceImages: {
    view: 'Perspective' | 'Front' | 'Side';
    url: string;
  }[]; 
  // The user's actual drawing
  userDrawingUrl?: string;
  createdAt: number;
}

export interface GeneratedContent {
  title: string;
  description: string;
  difficulty: Difficulty;
  category: string;
  visualPrompt: string; // Used to generate the image
}

export type AppView = 'generator' | 'gallery';