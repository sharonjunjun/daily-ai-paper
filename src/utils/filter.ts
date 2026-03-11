import type { Paper, FilterState, DateFilter } from '../types/paper';

export function filterPapers(papers: Paper[], filters: FilterState): Paper[] {
  return papers.filter(paper => {
    if (!passDateFilter(paper.published, filters.date)) return false;
    if (!passTypeFilter(paper, filters.type)) return false;
    if (!passSourceFilter(paper, filters.source)) return false;
    if (!passSearchFilter(paper, filters.search)) return false;
    return true;
  });
}

function passDateFilter(published: string, dateFilter: DateFilter): boolean {
  if (dateFilter === 'all') return true;

  const paperDate = new Date(published);
  const now = new Date();

  switch (dateFilter) {
    case 'today':
      return isSameDay(paperDate, now);
    case 'week':
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return paperDate >= weekAgo;
    case 'month':
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      return paperDate >= monthAgo;
    default:
      return true;
  }
}

function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate();
}

function passTypeFilter(paper: Paper, typeFilter: FilterState['type']): boolean {
  if (typeFilter === 'all') return true;

  const text = (paper.title + ' ' + paper.abstract).toLowerCase();

  switch (typeFilter) {
    case 'llm':
      return text.includes('llm') || text.includes('large language model') ||
        text.includes('gpt') || text.includes('transformer') || text.includes('language model');
    case 'rl':
      return text.includes('reinforcement') || text.includes(' rl ') || text.includes('policy');
    case 'agent':
      return text.includes('agent') || text.includes('multi-agent') || text.includes('tool');
    default:
      return true;
  }
}

function passSourceFilter(paper: Paper, sourceFilter: FilterState['source']): boolean {
  if (sourceFilter === 'all') return true;

  switch (sourceFilter) {
    case 'company':
      return paper.isCompany;
    case 'academic':
      return !paper.isCompany;
    default:
      return true;
  }
}

function passSearchFilter(paper: Paper, search: string): boolean {
  if (!search.trim()) return true;

  const searchLower = search.toLowerCase();
  return paper.title.toLowerCase().includes(searchLower) ||
    paper.authors.some(a => a.toLowerCase().includes(searchLower)) ||
    paper.keywords.some(k => k.toLowerCase().includes(searchLower));
}
