import { Oswald, Space_Grotesk } from "next/font/google";
import { AuthProvider } from "@/lib/auth-context";
import "./globals.css";

const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-oswald",
  weight: ["400", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["300", "400", "500", "600"],
});

const ADMIN_DESCRIPTION =
  "DigiIQ Admin for Mahindra Electric — manage the AI assistant, review live chat and voice sessions, track enquiries and monitor real-time performance analytics from a single dashboard.";

export const metadata = {
  title: {
    template: "%s — DigiIQ Admin",
    default: "DigiIQ Admin — Mahindra Electric",
  },
  description: ADMIN_DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: {
    siteName: "DigiIQ Admin",
    title: "DigiIQ Admin — Mahindra Electric",
    description: ADMIN_DESCRIPTION,
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${oswald.variable} ${spaceGrotesk.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
