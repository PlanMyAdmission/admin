import styles from './ceronica.module.css';

const QUESTIONS = [
  'Which sources bring people who book?',
  'Who has waited longest for a call?',
  'Write a report for this week',
];

export function Starters({
  disabled,
  onPick,
}: {
  disabled: boolean;
  onPick: (question: string) => void;
}) {
  return (
    <div className={styles.starters}>
      <p>Ask anything about your leads and AI results.</p>
      {QUESTIONS.map((question) => (
        <button
          key={question}
          type="button"
          disabled={disabled}
          onClick={() => onPick(question)}
        >
          {question}
        </button>
      ))}
    </div>
  );
}
