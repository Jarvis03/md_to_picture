import { PageBlock, PaginationResult, RenderOptions, StyleProfile } from './types';

const STYLE_PROFILES: StyleProfile[] = [
  {
    id: 'dense',
    bodyFontSize: 28,
    lineHeight: 1.45,
    paragraphGap: 14,
    headingScale: 1.22,
    blockGap: 16,
    pagePadding: 78,
    estimatedPageCapacity: 1260
  },
  {
    id: 'balanced',
    bodyFontSize: 30,
    lineHeight: 1.52,
    paragraphGap: 18,
    headingScale: 1.3,
    blockGap: 20,
    pagePadding: 92,
    estimatedPageCapacity: 1110
  }
];

const getBlockWeight = (block: string, style: StyleProfile): number => {
  const trimmed = block.trim();
  const plainChars = trimmed.replace(/[#>*_`\-]/g, '').length;
  const lineCount = trimmed.split('\n').length;
  const headingMatch = trimmed.match(/^(#{1,6})\s/m);
  const hasImage = /!\[[^\]]*\]\([^)]*\)/.test(trimmed);
  const hasCodeFence = /^```/m.test(trimmed);
  const isList = /^\s*([-*+] |\d+\. )/m.test(trimmed);

  let weight = Math.max(60, plainChars * 0.85 + lineCount * 24);

  if (headingMatch) {
    const level = headingMatch[1].length;
    const multiplier = 1.1 + (7 - level) * 0.05;
    weight *= multiplier * style.headingScale;
  }

  if (hasCodeFence) {
    weight += lineCount * 16 + 100;
  }

  if (hasImage) {
    weight += 360;
  }

  if (isList) {
    weight += lineCount * 10;
  }

  weight += style.blockGap + style.paragraphGap;

  return weight;
};

const packPages = (blocks: string[], style: StyleProfile): PageBlock[] => {
  const pages: PageBlock[] = [];
  const pageCapacity = style.estimatedPageCapacity;

  let current: string[] = [];
  let currentWeight = 0;

  for (const block of blocks) {
    const blockWeight = getBlockWeight(block, style);

    if (current.length > 0 && currentWeight + blockWeight > pageCapacity) {
      pages.push({ blocks: current });
      current = [block];
      currentWeight = blockWeight;
      continue;
    }

    current.push(block);
    currentWeight += blockWeight;
  }

  if (current.length > 0) {
    pages.push({ blocks: current });
  }

  return pages;
};

const pickBestProfile = (
  blocks: string[],
  suggestedCount: number,
  densityMode: RenderOptions['densityMode']
): { profile: StyleProfile; pages: PageBlock[] } => {
  const candidates = STYLE_PROFILES.map((profile) => ({
    profile,
    pages: packPages(blocks, profile)
  }));

  candidates.sort((a, b) => {
    const da = Math.abs(a.pages.length - suggestedCount);
    const db = Math.abs(b.pages.length - suggestedCount);

    if (da !== db) {
      return da - db;
    }

    if (densityMode === 'dense') {
      return a.profile.id === 'dense' ? -1 : 1;
    }

    return a.profile.id === 'balanced' ? -1 : 1;
  });

  return candidates[0];
};

export const paginateMarkdownBlocks = (
  blocks: string[],
  options: RenderOptions
): PaginationResult => {
  const safeSuggested = Math.max(1, Math.min(30, Math.round(options.suggestedCount || 1)));
  const picked = pickBestProfile(blocks, safeSuggested, options.densityMode);
  const warnings: string[] = [];

  if (picked.pages.length > safeSuggested + 1) {
    warnings.push(
      `内容偏多，建议张数 ${safeSuggested} 下最终生成 ${picked.pages.length} 张。可提升建议张数或精简内容。`
    );
  }

  if (picked.pages.length < safeSuggested - 1) {
    warnings.push(
      `内容偏少，建议张数 ${safeSuggested} 下最终生成 ${picked.pages.length} 张。可降低建议张数或补充内容。`
    );
  }

  if (blocks.length === 0) {
    warnings.push('当前内容为空，请先输入 Markdown。');
  }

  return {
    pages: picked.pages,
    actualCount: picked.pages.length,
    overflowWarnings: warnings,
    styleProfile: picked.profile
  };
};
