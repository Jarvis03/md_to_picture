import { useMemo, useRef, useState } from 'react';
import MarkdownCard from './components/MarkdownCard';
import { exportPagesAsZip } from './lib/exportImages';
import { splitMarkdownIntoBlocks } from './lib/markdownBlocks';
import { paginateMarkdownBlocks } from './lib/pagination';
import { SAMPLE_MARKDOWN } from './lib/sampleMarkdown';
import { ExportOptions, RenderOptions } from './lib/types';

const BASE_OPTIONS: RenderOptions = {
  width: 1080,
  height: 1440,
  ratio: '3:4',
  theme: 'magazine',
  densityMode: 'dense',
  suggestedCount: 6
};

const EXPORT_OPTIONS: ExportOptions = {
  format: 'png',
  zipName: 'xhs-post-images.zip',
  fileNamePattern: '{index}.png',
  markdownFileName: 'source.md'
};

function App(): JSX.Element {
  const [markdown, setMarkdown] = useState<string>(SAMPLE_MARKDOWN);
  const [suggestedCount, setSuggestedCount] = useState<number>(BASE_OPTIONS.suggestedCount);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [progressText, setProgressText] = useState<string>('');
  const pageRefs = useRef<Array<HTMLDivElement | null>>([]);

  const pagination = useMemo(() => {
    const blocks = splitMarkdownIntoBlocks(markdown);

    return paginateMarkdownBlocks(blocks, {
      ...BASE_OPTIONS,
      suggestedCount
    });
  }, [markdown, suggestedCount]);

  const handleExport = async (): Promise<void> => {
    const nodes = pageRefs.current.filter((node): node is HTMLDivElement => Boolean(node));

    if (nodes.length === 0) {
      return;
    }

    try {
      setIsExporting(true);
      setProgressText(`正在导出 1/${nodes.length}...`);

      await exportPagesAsZip(nodes, EXPORT_OPTIONS, markdown, (current, total) => {
        setProgressText(`正在导出 ${current}/${total}...`);
      });

      setProgressText(`导出完成：共 ${nodes.length} 张 PNG`);
    } catch (error) {
      setProgressText(`导出失败：${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <main className="app-shell">
      <header className="top-bar">
        <h1>Markdown 转小红书图片</h1>
        <p>输入 Markdown，自动优化排版并导出 PNG 压缩包。</p>
      </header>

      <section className="controls">
        <label htmlFor="suggestedCount">
          建议张数
          <input
            id="suggestedCount"
            type="number"
            min={1}
            max={30}
            value={suggestedCount}
            onChange={(e) => setSuggestedCount(Number(e.target.value || 1))}
          />
        </label>

        <button type="button" onClick={handleExport} disabled={isExporting || pagination.actualCount === 0}>
          {isExporting ? '导出中...' : '一键导出 ZIP'}
        </button>

        <div className="meta">
          <span>实际生成：{pagination.actualCount} 张</span>
          <span>版式：{pagination.styleProfile.id === 'dense' ? '信息密度优先' : '平衡模式'}</span>
        </div>
      </section>

      {progressText && <p className="progress">{progressText}</p>}

      {pagination.overflowWarnings.length > 0 && (
        <section className="warnings">
          {pagination.overflowWarnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </section>
      )}

      <section className="workspace">
        <div className="editor-panel">
          <h2>Markdown 输入</h2>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="粘贴 Markdown 内容..."
          />
        </div>

        <div className="preview-panel">
          <h2>分页预览</h2>
          <div className="card-list">
            {pagination.pages.map((page, index) => (
              <div
                key={`page-${index}`}
                className="card-wrapper"
                ref={(el) => {
                  pageRefs.current[index] = el;
                }}
              >
                <MarkdownCard blocks={page.blocks} styleProfile={pagination.styleProfile} pageIndex={index + 1} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
