import { useState, useEffect, useCallback } from 'react';
import type { Paper, FilterState } from '../types/paper';
import { fetchPapers } from '../utils/arxiv';
import { filterPapers } from '../utils/filter';

export function usePapers() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [filteredPapers, setFilteredPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    date: 'week',
    type: 'all',
    source: 'all',
    search: ''
  });

  const loadPapers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPapers();
      setPapers(data);
      setFilteredPapers(filterPapers(data, filters));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch papers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPapers();
  }, []);

  useEffect(() => {
    setFilteredPapers(filterPapers(papers, filters));
  }, [papers, filters]);

  const updateFilters = (newFilters: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  return {
    papers: filteredPapers,
    allPapers: papers,
    loading,
    error,
    filters,
    updateFilters,
    refresh: loadPapers
  };
}
