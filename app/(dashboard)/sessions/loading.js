import s from "./loading.module.css";

export default function SessionsLoading() {
  return (
    <div className={s.page}>
      <div className={s.controls}>
        <div className={s.sk} style={{ width: 180, height: 36 }} />
        <div className={s.sk} style={{ width: 140, height: 36 }} />
      </div>
      <div className={s.tableCard}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className={s.row}>
            <div className={s.sk} style={{ width: 110 }} />
            <div className={s.sk} style={{ width: 60 }} />
            <div className={s.sk} style={{ width: 30 }} />
            <div className={s.sk} style={{ width: 70 }} />
            <div className={s.sk} style={{ width: 140 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
