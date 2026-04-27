const LOCALE = "en-GB";
const DASH = "—";

function safeDate(val) {
  if (val == null) return null;
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

export function fmtDateTime(val, opts) {
  const d = safeDate(val);
  if (!d) return DASH;
  return d.toLocaleString(
    LOCALE,
    opts ?? {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );
}

export function fmtDate(val, opts) {
  const d = safeDate(val);
  if (!d) return DASH;
  return d.toLocaleDateString(
    LOCALE,
    opts ?? { day: "numeric", month: "short" },
  );
}

export function fmtTime(val, opts) {
  const d = safeDate(val);
  if (!d) return DASH;
  return d.toLocaleTimeString(LOCALE, opts);
}

export function fmtMs(ms) {
  if (ms == null) return DASH;
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.round(ms)}ms`;
}
