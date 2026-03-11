export interface Paper {
  id: string;
  title: string;
  authors: string[];
  institution?: string;
  abstract: string;
  published: string;
  updated: string;
  categories: string[];
  pdfUrl: string;
  arxivUrl: string;
  isCompany: boolean;
  companyName?: string;
  recommendation: 'must-read' | 'recommended' | 'optional';
  keywords: string[];
}

export type DateFilter = 'today' | 'week' | 'month' | 'all';
export type TypeFilter = 'all' | 'llm' | 'rl' | 'agent';
export type SourceFilter = 'all' | 'company' | 'academic';

export interface FilterState {
  date: DateFilter;
  type: TypeFilter;
  source: SourceFilter;
  search: string;
}
