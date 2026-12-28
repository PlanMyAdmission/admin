'use client';

import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

import styles from './Markdown.module.css';

const COMPONENTS: Components = {
  a: ({ href, children }) => (
    <a href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className={styles.table}>
      <table>{children}</table>
    </div>
  ),
};

const PLUGINS = [remarkGfm];
const BLOCKED = ['img'];

export function Markdown({ children }: { children: string }) {
  return (
    <div className={styles.markdown}>
      <ReactMarkdown
        components={COMPONENTS}
        disallowedElements={BLOCKED}
        remarkPlugins={PLUGINS}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
