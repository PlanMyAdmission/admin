import { redirect } from 'next/navigation';

import { GoogleButton } from '@/features/auth-google';
import { LoginForm } from '@/features/auth-login';
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_REDIRECT_URI,
  HOME_PATH,
} from '@/shared/config/site';
import { safeNext } from '@/shared/lib/safe-next';
import { signInJsonLd } from '@/shared/lib/seo';
import { verifySession } from '@/shared/session';
import { JsonLd } from '@/shared/ui/system/JsonLd';
import { AuthShell } from '@/widgets/auth-shell';

export async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const next = safeNext((await searchParams).next) ?? undefined;
  if (await verifySession()) redirect(next ?? HOME_PATH);

  return (
    <>
      <JsonLd data={signInJsonLd} />
      <AuthShell
        title="Sign in to the admin"
        lede="Use the account your team admin set up for you."
      >
        <GoogleButton
          clientId={GOOGLE_CLIENT_ID}
          redirectUri={GOOGLE_REDIRECT_URI}
          label="Continue with Google"
          next={next}
        />
        <LoginForm next={next} />
      </AuthShell>
    </>
  );
}
