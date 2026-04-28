import s from "./loading.module.css";

export default function LeadsLoading() {
  return (
    <div className={s.page}>
      <div className={s.controls}>
        <div className={s.sk} style={{ width: 150, height: 36 }} />
      </div>
      <div className={s.tableCard}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className={s.row}>
            <div className={s.sk} style={{ width: 110 }} />
            <div className={s.sk} style={{ width: 100 }} />
            <div className={s.sk} style={{ width: 140 }} />
            <div className={s.sk} style={{ width: 90 }} />
            <div className={s.sk} style={{ width: 80 }} />
            <div className={s.sk} style={{ width: 80 }} />
            <div className={s.sk} style={{ width: 70 }} />
            <div className={s.sk} style={{ width: 40 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
