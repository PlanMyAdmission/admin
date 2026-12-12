'use client';

import type { Element, Root } from 'hast';
import { createContext, useContext, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';

import styles from './Markdown.module.css';

const TRAIL = 'dataTrail';

const Trailing = createContext<ReactNode>(null);

function trailLastParagraph() {
  return (tree: Root) => {
    const last = tree.children
      .filter((node): node is Element => node.type === 'element')
      .at(-1);
    if (last?.tagName === 'p') {
      last.properties[TRAIL] = true;
      return;
    }
    tree.children.push({
      type: 'element',
      tagName: 'p',
      properties: { [TRAIL]: true },
      children: [],
    });
  };
}

const COMPONENTS: Components = {
  a: ({ href, children }) => (
    <a href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  ),
  p: function Paragraph({ node, children }) {
    const trailing = useContext(Trailing);
    return (
      <p>
        {children}
        {node?.properties[TRAIL] ? trailing : null}
      </p>
    );
  },
};

const DOCUMENT_PLUGINS = [remarkGfm];
const MESSAGE_PLUGINS = [remarkGfm, remarkBreaks];
const TRAILED = [trailLastParagraph];

export function Markdown({
  children,
  variant = 'document',
  trailing,
}: {
  children: string;
  variant?: 'document' | 'message';
  trailing?: ReactNode;
}) {
  const message = variant === 'message';
  return (
    <div className={styles.markdown} data-variant={variant}>
      <Trailing value={trailing ?? null}>
        <ReactMarkdown
          components={COMPONENTS}
          remarkPlugins={message ? MESSAGE_PLUGINS : DOCUMENT_PLUGINS}
          rehypePlugins={trailing ? TRAILED : undefined}
        >
          {children}
        </ReactMarkdown>
      </Trailing>
    </div>
  );
}
