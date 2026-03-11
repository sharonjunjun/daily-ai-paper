import type { Paper } from '../types/paper';
import { PaperCard } from './PaperCard';

interface FavoritesProps {
  favorites: Paper[];
  onToggleFavorite: (paper: Paper) => void;
}

export function Favorites({ favorites, onToggleFavorite }: FavoritesProps) {
  if (favorites.length === 0) return null;

  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
          <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
        收藏论文 ({favorites.length})
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {favorites.map(paper => (
          <PaperCard
            key={paper.id}
            paper={paper}
            isFavorite={true}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </div>
  );
}
