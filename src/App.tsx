import { useState } from 'react';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { PaperCard } from './components/PaperCard';
import { Favorites } from './components/Favorites';
import { usePapers } from './hooks/usePapers';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Paper } from './types/paper';

function App() {
  const { papers, loading, error, filters, updateFilters, refresh } = usePapers();
  const [favorites, setFavorites] = useLocalStorage<Paper[]>('favorites', []);
  const [showFavorites, setShowFavorites] = useState(false);

  const toggleFavorite = (paper: Paper) => {
    const isFavorite = favorites.some(f => f.id === paper.id);
    if (isFavorite) {
      setFavorites(favorites.filter(f => f.id !== paper.id));
    } else {
      setFavorites([...favorites, paper]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onRefresh={refresh} loading={loading} />

      <main className="max-w-6xl mx-auto px-4 py-6">
        <FilterBar filters={filters} onFilterChange={updateFilters} />

        {/* Stats */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">
            共找到 <span className="font-semibold text-gray-900">{papers.length}</span> 篇论文
          </p>
          <button
            onClick={() => setShowFavorites(!showFavorites)}
            className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
              showFavorites
                ? 'bg-red-100 text-red-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {showFavorites ? '隐藏收藏' : `显示收藏 (${favorites.length})`}
          </button>
        </div>

        {/* Favorites Section */}
        {showFavorites && favorites.length > 0 && (
          <Favorites favorites={favorites} onToggleFavorite={toggleFavorite} />
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-medium">加载失败</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              <p className="text-gray-600">正在从 arXiv 获取最新论文...</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && papers.length === 0 && !error && (
          <div className="text-center py-20">
            <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-gray-600">暂无符合条件的论文</p>
            <p className="text-sm text-gray-500 mt-1">尝试调整筛选条件</p>
          </div>
        )}

        {/* Papers Grid */}
        {!loading && papers.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {papers.map(paper => (
              <PaperCard
                key={paper.id}
                paper={paper}
                isFavorite={favorites.some(f => f.id === paper.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          数据来源 <a href="https://arxiv.org" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">arXiv</a> ·
          每日更新
        </div>
      </footer>
    </div>
  );
}

export default App;
