export type ThemeName = 'magazine';

export type DensityMode = 'dense' | 'balanced';

export interface RenderOptions {
  width: number;
  height: number;
  ratio: '3:4';
  theme: ThemeName;
  densityMode: DensityMode;
  suggestedCount: number;
}

export interface PageBlock {
  blocks: string[];
}

export interface PaginationResult {
  pages: PageBlock[];
  actualCount: number;
  overflowWarnings: string[];
  styleProfile: StyleProfile;
}

export interface StyleProfile {
  id: string;
  bodyFontSize: number;
  lineHeight: number;
  paragraphGap: number;
  headingScale: number;
  blockGap: number;
  pagePadding: number;
  estimatedPageCapacity: number;
}

export interface ExportOptions {
  format: 'png';
  zipName: string;
  fileNamePattern: string;
  markdownFileName?: string;
}
