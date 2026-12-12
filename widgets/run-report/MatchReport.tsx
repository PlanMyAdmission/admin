import type { Band as MatchBand, MatchRun } from '@/entities/tool-run';
import { studyLevelLabel } from '@/entities/lead';
import { MARKETING_URL } from '@/shared/config/site';
import { Facts } from '@/shared/ui/data/Facts';
import { Band, BandHead } from '@/shared/ui/layout/Band';
import { Split } from '@/shared/ui/layout/Split';
import { Badge } from '@/shared/ui/status/Badge';
import { RunFile } from './RunFile';
import styles from './run-report.module.css';

const BANDS = {
  reach: { label: 'Reach', tone: 'danger' },
  target: { label: 'Target', tone: 'accent' },
  safe: { label: 'Safe', tone: 'success' },
} as const satisfies Record<MatchBand, object>;

const BUDGET_LABELS: Record<string, string> = {
  up_to_20: 'Up to ₹20 lakh a year',
  '20_to_35': '₹20 to 35 lakh a year',
  '35_to_50': '₹35 to 50 lakh a year',
  above_50: 'Above ₹50 lakh a year',
};

const SCALE_LABELS: Record<string, string> = {
  cgpa_10: 'out of 10',
  gpa_4: 'out of 4',
  percentage: 'percent',
};

export function MatchReport({
  run,
  input,
  result,
}: {
  run: MatchRun;
  input: NonNullable<MatchRun['input']>;
  result: NonNullable<MatchRun['result']>;
}) {
  return (
    <Split
      aside={
        <Band>
          <BandHead label="What they told us" />
          <Facts
            items={[
              { label: 'Level', value: studyLevelLabel(input.level) },
              { label: 'Field', value: input.field },
              { label: 'Countries', value: input.countries.join(', ') },
              { label: 'Intake', value: input.intake },
              {
                label: 'Marks',
                value: `${input.marks} ${SCALE_LABELS[input.marks_scale]}`,
              },
              {
                label: 'English',
                value:
                  input.english_test &&
                  `${input.english_test.toUpperCase()} ${input.english_score}`,
              },
              { label: 'Budget', value: BUDGET_LABELS[input.budget] },
              { label: 'About them', value: input.about },
            ]}
          />
        </Band>
      }
    >
      <Band>
        <BandHead
          label={`${result.matches.length} matches`}
          meta={result.summary}
        />
        <ul className={styles.matches}>
          {result.matches.map((match) => (
            <li key={match.university.id}>
              <div className={styles.matchHead}>
                <a
                  className={styles.university}
                  href={`${MARKETING_URL}/universities/${match.university.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {match.university.name}
                </a>
                <Badge tone={BANDS[match.band].tone}>
                  {BANDS[match.band].label}
                </Badge>
              </div>
              <span className={styles.place}>
                {[match.university.city, match.university.country]
                  .filter(Boolean)
                  .join(', ')}
              </span>
              <p>{match.reason}</p>
              <p>
                <span className={styles.term}>Look for: </span>
                {match.look_for}
              </p>
              <p>
                <span className={styles.term}>Check: </span>
                {match.check}
              </p>
            </li>
          ))}
        </ul>
      </Band>
      <RunFile runId={run.id} document={run.document} />
    </Split>
  );
}
