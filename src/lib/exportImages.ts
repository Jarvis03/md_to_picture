import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { ExportOptions } from './types';

const padIndex = (value: number): string => String(value).padStart(2, '0');

const dataUrlToBlob = async (dataUrl: string): Promise<Blob> => {
  const res = await fetch(dataUrl);
  return res.blob();
};

export const exportPagesAsZip = async (
  pageElements: HTMLElement[],
  options: ExportOptions,
  sourceMarkdown: string,
  onProgress?: (current: number, total: number) => void
): Promise<void> => {
  const zip = new JSZip();
  const total = pageElements.length;

  if (options.markdownFileName && sourceMarkdown.trim()) {
    zip.file(options.markdownFileName, sourceMarkdown);
  }

  for (let i = 0; i < pageElements.length; i += 1) {
    const node = pageElements[i];
    onProgress?.(i + 1, total);

    const dataUrl = await toPng(node, {
      cacheBust: true,
      pixelRatio: 2,
      width: 1080,
      height: 1440,
      backgroundColor: '#f6f3ed',
      style: {
        width: '1080px',
        height: '1440px',
        transform: 'scale(1)',
        transformOrigin: 'top left'
      }
    });

    const blob = await dataUrlToBlob(dataUrl);
    const fileName = options.fileNamePattern.replace('{index}', padIndex(i + 1));
    zip.file(fileName, blob);
  }

  const output = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(output);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = options.zipName;
  anchor.click();
  URL.revokeObjectURL(url);
};
