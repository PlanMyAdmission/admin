'use client';

import { useState } from 'react';

import type { LeadStats } from '@/entities/lead';
import { Panel } from '@/shared/ui/layout/Panel';
import { FIGURES, changeText, figureText } from '../model/figures';
import { FigureChart } from './FigureChart';
import styles from './overview.module.css';

export function Figures({ stats }: { stats: LeadStats }) {
  const [shown, setShown] = useState(FIGURES[0]);

  return (
    <Panel label="Figures">
      <div className={styles.figures}>
        {FIGURES.map((figure) => (
          <button
            key={figure.key}
            type="button"
            aria-pressed={figure === shown}
            onClick={() => setShown(figure)}
          >
            {figure.label}
            <strong>{figureText(figure, stats[figure.key])}</strong>
            <span>{changeText(figure, stats) ?? '\u00a0'}</span>
          </button>
        ))}
      </div>
      <FigureChart figure={shown} series={stats.series} />
    </Panel>
  );
}
