const FENCE_START = /^```/;

const isHorizontalRule = (line: string): boolean => /^\s*([-*_])\1\1+\s*$/.test(line);

export const splitMarkdownIntoBlocks = (markdown: string): string[] => {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: string[] = [];
  let buffer: string[] = [];
  let inFence = false;

  const flush = (): void => {
    const joined = buffer.join('\n').trim();
    if (joined) {
      blocks.push(joined);
    }
    buffer = [];
  };

  for (const line of lines) {
    if (FENCE_START.test(line.trim())) {
      inFence = !inFence;
      buffer.push(line);
      continue;
    }

    if (!inFence && isHorizontalRule(line)) {
      flush();
      blocks.push(line.trim());
      continue;
    }

    if (!inFence && line.trim() === '') {
      flush();
      continue;
    }

    buffer.push(line);
  }

  flush();

  return blocks;
};
