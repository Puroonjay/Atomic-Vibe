export enum ViewMode {
  QUANTUM = 'QUANTUM',
  BOHR = 'BOHR'
}

export interface ElementData {
  atomicNumber: number;
  symbol: string;
  name: string;
  neutrons: number;
  configuration: number[]; // e.g. [2, 4] for Carbon
  description: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ElectronProps {
  viewMode: ViewMode;
  shellIndex: number; // Which shell (0 = inner)
  electronIndex: number; // Index within that shell
  totalInShell: number;
  speed: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // index
  explanation: string;
}
