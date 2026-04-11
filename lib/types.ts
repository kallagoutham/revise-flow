export type Flashcard = {
  id: string;
  question: string;
  answer: string;
};

export type SessionState = {
  sessionId: string;
  title: string;
  pdfName: string;
  flashcards: Flashcard[];
};

// Water sort game types
export type Tube = {
  id: number;
  layers: string[]; // color strings, bottom to top, max 4
};

export type GameState = {
  tubes: Tube[];
  selected: number | null;
  moves: number;
  solved: boolean;
  level: number;
};
