import Link from "next/link";
import s from "./not-found.module.css";

export const metadata = {
  title: "404 — Page Not Found",
  description:
    "This page in DigiIQ Admin doesn't exist or has been moved. Head back to the dashboard to manage Mahindra Electric's AI assistant, review sessions and track enquiries.",
};

export default function NotFound() {
  return (
    <div className={s.root}>
      <div className={s.card}>
        <span className={s.code}>404</span>
        <h1 className={s.title}>Page not found</h1>
        <p className={s.desc}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link href="/dashboard" className={s.btn}>
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
