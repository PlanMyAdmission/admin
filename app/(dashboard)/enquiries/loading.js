import s from "./loading.module.css";

export default function EnquiriesLoading() {
  return (
    <div className={s.page}>
      <div className={s.controls}>
        <div className={s.sk} style={{ width: 150, height: 36 }} />
      </div>
      <div className={s.tableCard}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className={s.row}>
            <div className={s.sk} style={{ width: 130 }} />
            <div className={s.sk} style={{ width: 90 }} />
            <div className={s.sk} style={{ width: 90 }} />
            <div className={s.sk} style={{ width: 40 }} />
            <div className={s.sk} style={{ width: 180 }} />
            <div className={s.sk} style={{ width: 60 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
