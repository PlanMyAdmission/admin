"use client";

import s from "./DateRangeControls.module.css";

const PRESETS = [
  { label: "7d", days: 7 },
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
];

function buildPresetRange(days) {
  const now = Date.now();
  return {
    from: toDateInput(new Date(now - days * 24 * 60 * 60 * 1000)),
    to: toDateInput(new Date(now)),
  };
}

export default function DateRangeControls({ preset, from, to, onChange }) {
  const handlePreset = (days) => {
    const { from: f, to: t } = buildPresetRange(days);
    onChange({ preset: days, from: f, to: t });
  };

  const handleCustom = (field, value) => {
    onChange({ preset: null, from, to, [field]: value });
  };

  return (
    <div className={s.root}>
      <div className={s.presets}>
        {PRESETS.map((p) => (
          <button
            key={p.days}
            type="button"
            className={`${s.presetBtn}${preset === p.days ? " " + s.presetActive : ""}`}
            onClick={() => handlePreset(p.days)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className={s.custom}>
        <input
          type="date"
          className={s.dateInput}
          value={from}
          onChange={(e) => handleCustom("from", e.target.value)}
        />
        <span className={s.sep}>–</span>
        <input
          type="date"
          className={s.dateInput}
          value={to}
          onChange={(e) => handleCustom("to", e.target.value)}
        />
      </div>
    </div>
  );
}

function toDateInput(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
