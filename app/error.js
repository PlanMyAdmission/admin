"use client";

import { useEffect } from "react";
import s from "./error.module.css";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={s.root}>
      <div className={s.card}>
        <span className={s.code}>500</span>
        <h1 className={s.title}>Something went wrong</h1>
        <p className={s.desc}>
          {error?.message ?? "An unexpected error occurred. Please try again."}
        </p>
        <div className={s.actions}>
          <button className={s.btn} onClick={reset}>
            Try again
          </button>
          <a className={s.btnGhost} href="/dashboard">
            Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
