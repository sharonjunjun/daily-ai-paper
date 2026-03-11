import { useState } from 'react';
import type { Paper } from '../types/paper';

interface PaperCardProps {
  paper: Paper;
  isFavorite: boolean;
  onToggleFavorite: (paper: Paper) => void;
}

export function PaperCard({ paper, isFavorite, onToggleFavorite }: PaperCardProps) {
  const [expanded, setExpanded] = useState(false);

  const recommendationColors = {
    'must-read': 'bg-red-100 text-red-700 border-red-200',
    'recommended': 'bg-amber-100 text-amber-700 border-amber-200',
    'optional': 'bg-gray-100 text-gray-600 border-gray-200'
  };

  const recommendationLabels = {
    'must-read': '⭐⭐⭐ 必读',
    'recommended': '⭐⭐ 推荐',
    'optional': '⭐ 可选'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-lg font-semibold text-gray-900 leading-tight flex-1">
          {paper.title}
        </h3>
        <button
          onClick={() => onToggleFavorite(paper)}
          className={`p-1.5 rounded-lg transition-colors ${isFavorite ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}
          title={isFavorite ? '取消收藏' : '收藏'}
        >
          <svg className="w-5 h-5" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-3">
        {paper.isCompany && paper.companyName && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200">
            🏢 {paper.companyName}
          </span>
        )}
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${recommendationColors[paper.recommendation]}`}>
          {recommendationLabels[paper.recommendation]}
        </span>
        {paper.categories.slice(0, 2).map(cat => (
          <span key={cat} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            {cat}
          </span>
        ))}
      </div>

      {/* Authors */}
      <p className="text-sm text-gray-600 mb-2">
        <span className="font-medium text-gray-700">作者:</span>{' '}
        {paper.authors.slice(0, 5).join(', ')}{paper.authors.length > 5 ? '...' : ''}
      </p>

      {/* Date */}
      <p className="text-xs text-gray-500 mb-3">
        发布: {paper.published}
      </p>

      {/* Abstract */}
      <div className="mb-4">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
        >
          {expanded ? '收起摘要' : '展开摘要'}
          <svg className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {expanded && (
          <p className="text-sm text-gray-600 mt-2 leading-relaxed">
            {paper.abstract}
          </p>
        )}
      </div>

      {/* Keywords */}
      {paper.keywords.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-4">
          {paper.keywords.slice(0, 6).map(keyword => (
            <span key={keyword} className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded">
              {keyword}
            </span>
          ))}
        </div>
      )}

      {/* Links */}
      <div className="flex gap-3 pt-3 border-t border-gray-100">
        <a
          href={paper.arxivUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          arXiv
        </a>
        {paper.pdfUrl && (
          <a
            href={paper.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            PDF
          </a>
        )}
      </div>
    </div>
  );
}
