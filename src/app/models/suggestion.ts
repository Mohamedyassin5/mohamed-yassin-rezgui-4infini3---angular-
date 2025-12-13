export interface Suggestion {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  status: string;
  nbLikes: number;
  likes?: number; 
  favorite?: boolean;
  isLiking?: boolean; // Pour gérer l'état de chargement lors du like
}
