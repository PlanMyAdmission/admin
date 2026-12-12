import { Download, ExternalLink } from 'lucide-react';

import { documentHref, type RunDocument } from '@/entities/tool-run';
import { Band, BandHead } from '@/shared/ui/layout/Band';
import styles from './run-report.module.css';

const PDF = 'application/pdf';

export function RunFile({
  runId,
  document,
  text,
}: {
  runId: string;
  document: RunDocument | null;
  text?: string;
}) {
  if (!document && !text) return null;
  const isPdf = document?.mime_type === PDF;

  return (
    <Band>
      <BandHead
        label={document ? document.filename : 'Pasted text'}
        meta={
          document
            ? isPdf
              ? 'The file the student uploaded'
              : 'The Word file the student uploaded. Download it to see the original.'
            : 'The student pasted this in'
        }
        action={
          document && (
            <span className={styles.fileActions}>
              {isPdf && (
                <a
                  className={styles.fileLink}
                  href={documentHref(runId)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  Open
                </a>
              )}
              <a className={styles.fileLink} href={documentHref(runId, true)}>
                <Download size={16} aria-hidden="true" />
                Download
              </a>
            </span>
          )
        }
      />
      {isPdf ? (
        <iframe
          className={styles.viewer}
          src={`${documentHref(runId)}#navpanes=0`}
          title={document.filename}
          loading="lazy"
        />
      ) : (
        text && <div className={styles.document}>{text}</div>
      )}
    </Band>
  );
}
