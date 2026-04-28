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
  "PlanMyAdmission Admin — manage leads, review AI sessions, track blogs, and monitor real-time analytics from a single dashboard.";

export const metadata = {
  title: {
    template: "%s — PMA Admin",
    default: "PMA Admin — PlanMyAdmission",
  },
  description: ADMIN_DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: {
    siteName: "PMA Admin",
    title: "PMA Admin — PlanMyAdmission",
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
