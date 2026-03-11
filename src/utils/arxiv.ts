import type { Paper } from '../types/paper';

const COMPANY_KEYWORDS = [
  'Google', 'DeepMind', 'Meta', 'Microsoft', 'OpenAI', 'Anthropic',
  'Stanford', 'MIT', 'Berkeley', '百度', '阿里', '腾讯', '字节', '华为',
  'Amazon', 'Apple', 'NVIDIA', 'IBM', 'Intel', 'Tesla', 'XAI', 'Character AI',
  'Inflection', 'Cohere', 'Mistral', 'Claude', 'GPT', 'Gemini'
];

const CORE_KEYWORDS = [
  'llm', 'large language model', 'reinforcement learning', 'rl', 'agent',
  'gpt', 'transformer', 'multi-agent', 'chatgpt', 'gemini', 'claude',
  'gpt-4', 'gpt-4o', 'gpt-5', 'llama', 'mistral', 'qwen', 'reasoning',
  'chain-of-thought', 'self-consistency', 'tree-of-thought', 'RAG', 'retrieval-augmented',
  // VLM / 视觉语言模型
  'VLM', 'vision language model', 'multimodal', 'multimodal LLM', 'multimodal model',
  'GPT-4V', 'GPT-4 vision', 'Gemini vision', 'LLaVA', 'BLIP', 'Flamingo',
  'image understanding', 'image caption', 'visual reasoning', 'visual question answering',
  'VQA', 'visual instruction tuning', 'visual chat', 'visual dialogue',
  // Document parsing / 文档解析
  'document parsing', 'document understanding', 'document extraction', 'document analysis',
  'OCR', 'optical character recognition', 'text recognition',
  'table extraction', 'table recognition', 'table parsing',
  'key information extraction', 'KIE', 'information extraction',
  'layout understanding', 'layout analysis', 'document layout',
  'receipt', 'invoice', 'form recognition', 'form understanding',
  '结构化', '文档解析', '文档理解', '信息抽取', '表格识别', '表格提取',
  '文档布局', '版面分析', 'ceipt recognition', 'key-value extraction',
  '视觉语言模型', '多模态', '图文', '图像理解', '视觉问答'
];

export async function fetchPapers(): Promise<Paper[]> {
  const searchTerms = [
    'cat:cs.AI AND (llm OR "large language model" OR "reinforcement learning" OR agent OR transformer OR GPT OR "document" OR OCR OR "table extraction" OR "information extraction" OR multimodal OR "vision language")',
    'cat:cs.LG AND (llm OR "large language model" OR "reinforcement learning" OR agent OR transformer)',
    'cat:cs.CL AND (llm OR "large language model" OR agent OR "natural language" OR "text generation")',
    'cat:cs.CV AND (llm OR "large language model" OR "multimodal" OR "vision language" OR VLM OR vision OR agent OR OCR OR "document" OR "table" OR "layout" OR "image understanding")'
  ];

  const allPapers: Paper[] = [];
  const seenIds = new Set<string>();

  for (const searchTerm of searchTerms) {
    try {
      const papers = await fetchArxivPapers(searchTerm);
      for (const paper of papers) {
        if (!seenIds.has(paper.id)) {
          seenIds.add(paper.id);
          allPapers.push(paper);
        }
      }
    } catch (error) {
      console.error('Error fetching from arXiv:', error);
    }
  }

  return allPapers.sort((a, b) => new Date(b.published).getTime() - new Date(a.published).getTime());
}

async function fetchArxivPapers(searchTerm: string, maxResults = 30): Promise<Paper[]> {
  const baseUrl = 'http://export.arxiv.org/api/query';
  const encodedSearch = encodeURIComponent(searchTerm);
  const url = `${baseUrl}?search_query=${encodedSearch}&start=0&max_results=${maxResults}&sortBy=submittedDate&sortOrder=descending`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const text = await response.text();
  const parser = new DOMParser();
  const xml = parser.parseFromString(text, 'text/xml');

  const entries = xml.querySelectorAll('entry');
  const papers: Paper[] = [];

  entries.forEach((entry) => {
    try {
      const paper = parseArxivEntry(entry);
      if (paper && isRelevantPaper(paper)) {
        papers.push(paper);
      }
    } catch (e) {
      console.error('Error parsing entry:', e);
    }
  });

  return papers;
}

function parseArxivEntry(entry: Element): Paper | null {
  const id = entry.querySelector('id')?.textContent || '';
  const arxivId = id.split('/').pop() || '';

  const title = entry.querySelector('title')?.textContent?.replace(/\n/g, ' ').trim() || '';
  const abstract = entry.querySelector('summary')?.textContent?.replace(/\n/g, ' ').trim() || '';

  const authorElements = entry.querySelectorAll('author name');
  const authors = Array.from(authorElements).map(a => a.textContent || '');

  const published = entry.querySelector('published')?.textContent?.slice(0, 10) || '';
  const updated = entry.querySelector('updated')?.textContent?.slice(0, 10) || '';

  const categoryElements = entry.querySelectorAll('category');
  const categories = Array.from(categoryElements).map(c => c.getAttribute('term') || '');

  const pdfLink = entry.querySelector('link[title="pdf"]')?.getAttribute('href') || '';

  const detectedCompany = detectCompany(authors.join(' '));
  const matchedKeywords = matchKeywords(title + ' ' + abstract);

  return {
    id: arxivId,
    title,
    authors,
    abstract,
    published,
    updated,
    categories,
    pdfUrl: pdfLink,
    arxivUrl: id,
    isCompany: detectedCompany.isCompany,
    companyName: detectedCompany.companyName,
    recommendation: calculateRecommendation(detectedCompany.isCompany, matchedKeywords),
    keywords: matchedKeywords
  };
}

function detectCompany(authorText: string): { isCompany: boolean; companyName?: string } {
  for (const company of COMPANY_KEYWORDS) {
    if (authorText.toLowerCase().includes(company.toLowerCase())) {
      return { isCompany: true, companyName: company };
    }
  }
  return { isCompany: false };
}

function matchKeywords(text: string): string[] {
  const lowerText = text.toLowerCase();
  const matched: string[] = [];

  for (const keyword of CORE_KEYWORDS) {
    if (lowerText.includes(keyword.toLowerCase())) {
      matched.push(keyword);
    }
  }

  return [...new Set(matched)];
}

function isRelevantPaper(paper: Paper): boolean {
  const text = (paper.title + ' ' + paper.abstract).toLowerCase();

  return CORE_KEYWORDS.some(keyword =>
    text.includes(keyword.toLowerCase())
  );
}

function calculateRecommendation(isCompany: boolean, keywords: string[]): 'must-read' | 'recommended' | 'optional' {
  const coreCount = keywords.filter(k =>
    CORE_KEYWORDS.some(ck => ck.toLowerCase() === k.toLowerCase())
  ).length;

  if (isCompany && coreCount >= 2) {
    return 'must-read';
  } else if (coreCount >= 1) {
    return 'recommended';
  }
  return 'optional';
}

export function getPaperType(paper: Paper): 'llm' | 'rl' | 'agent' {
  const text = (paper.title + ' ' + paper.abstract).toLowerCase();

  if (text.includes('agent') || text.includes('multi-agent')) return 'agent';
  if (text.includes('reinforcement') || text.includes(' rl ')) return 'rl';
  return 'llm';
}
