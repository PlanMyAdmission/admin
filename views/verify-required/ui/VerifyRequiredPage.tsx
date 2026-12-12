import { ResendButton } from '@/features/auth-resend';
import { HOME_PATH, SUPPORT_EMAIL } from '@/shared/config/site';
import { SignOutLink } from '@/features/auth-logout';
import { requireViewer } from '@/shared/session';
import { AuthShell, StatusBadge } from '@/widgets/auth-shell';
import { redirect } from 'next/navigation';
import styles from './verify-required.module.css';

export async function VerifyRequiredPage() {
  const viewer = await requireViewer();
  if (viewer.verified) redirect(HOME_PATH);

  return (
    <AuthShell
      badge={<StatusBadge tone="warn" />}
      title="Verify your email"
      lede="The admin stays locked until your address is confirmed. We sent a link to:"
    >
      <span className={styles.address}>{viewer.email}</span>

      <div className={styles.actions}>
        <ResendButton />
      </div>

      <p className={styles.escape}>
        Wrong address? <SignOutLink label="Sign out" /> and ask an admin to fix
        it.
        {SUPPORT_EMAIL && (
          <>
            <br />
            Still stuck? <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </>
        )}
      </p>
    </AuthShell>
  );
}
