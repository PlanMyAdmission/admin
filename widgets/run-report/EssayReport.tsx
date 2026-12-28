import { MAX_TOTAL, type EssayRun } from '@/entities/tool-run';
import { Facts } from '@/shared/ui/data/Facts';
import { Meter, MeterList } from '@/shared/ui/data/Meter';
import { Band, BandHead } from '@/shared/ui/layout/Band';
import { Split } from '@/shared/ui/layout/Split';
import { Notes } from './Notes';
import { RunFile } from './RunFile';
import styles from './run-report.module.css';

const MAX_SCORE = 5;

const toneOf = (score: number) =>
  score > 3 ? 'positive' : score === 3 ? 'neutral' : 'negative';

export function EssayReport({
  run,
  input,
  result,
}: {
  run: EssayRun;
  input: NonNullable<EssayRun['input']>;
  result: NonNullable<EssayRun['result']>;
}) {
  return (
    <Split
      asideFirst
      aside={
        <>
          <Band>
            <BandHead label="Score by criterion" />
            <MeterList>
              {result.criteria.map((item) => (
                <Meter
                  key={item.key}
                  label={item.label}
                  share={item.score / MAX_SCORE}
                  value={`${item.score} / ${MAX_SCORE}`}
                  tone={toneOf(item.score)}
                />
              ))}
            </MeterList>
          </Band>
          <Band>
            <BandHead label="What they sent" />
            <Facts
              items={[
                { label: 'University', value: input.university },
                { label: 'Programme', value: input.programme },
                { label: 'Words', value: input.words },
              ]}
            />
          </Band>
        </>
      }
    >
      <Band>
        <div className={styles.summary}>
          <span className={styles.score}>
            {run.overall} / {MAX_TOTAL}
          </span>
          <p>{result.headline}</p>
        </div>
      </Band>
      <RunFile runId={run.id} document={run.document} text={input.text} />
      <Notes
        title="What to fix first"
        items={result.fixes.map((fix) => ({
          title: fix.label,
          quote: fix.quote,
          text: fix.suggestion,
        }))}
      />
      <Notes
        title="Why each score"
        items={result.criteria.map((item) => ({
          title: item.label,
          detail: `${item.score} of ${MAX_SCORE}`,
          text: item.reason,
        }))}
      />
      <Notes
        title="Strengths"
        items={result.strengths.map((text) => ({ text }))}
      />
      <Notes
        title="Comments on sentences"
        items={result.line_comments.map((item) => ({
          quote: item.quote,
          text: item.comment,
        }))}
      />
      <Notes
        title="Generic phrases"
        items={result.generic_phrases.map((item) => ({
          quote: item.quote,
          text: item.why,
        }))}
      />
      <Notes
        title="Paragraph by paragraph"
        items={result.structure.map((item) => ({
          title: item.part,
          text: `${item.covers} ${item.suggestion}`,
        }))}
      />
    </Split>
  );
}
