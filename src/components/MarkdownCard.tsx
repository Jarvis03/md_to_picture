import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import rehypeRaw from 'rehype-raw';
import { StyleProfile } from '../lib/types';

interface MarkdownCardProps {
  blocks: string[];
  styleProfile: StyleProfile;
  pageIndex: number;
}

const MarkdownCard = ({ blocks, styleProfile, pageIndex }: MarkdownCardProps): JSX.Element => {
  return (
    <article
      className="md-card"
      style={
        {
          '--body-font-size': `${styleProfile.bodyFontSize}px`,
          '--body-line-height': String(styleProfile.lineHeight),
          '--paragraph-gap': `${styleProfile.paragraphGap}px`,
          '--page-padding': `${styleProfile.pagePadding}px`
        } as React.CSSProperties
      }
      data-page-index={pageIndex}
    >
      <div className="card-frame">
        {blocks.map((block, idx) => (
          <section key={`${pageIndex}-${idx}`} className="md-block">
            <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} rehypePlugins={[rehypeRaw]}>
              {block}
            </ReactMarkdown>
          </section>
        ))}
      </div>
    </article>
  );
};

export default MarkdownCard;
