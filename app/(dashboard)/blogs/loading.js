import s from "./loading.module.css";

export default function BlogsLoading() {
  return (
    <div className={s.page}>
      <div className={s.tableCard}>
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className={s.row}>
            <div className={s.sk} style={{ width: 130 }} />
            <div className={s.sk} style={{ width: 280 }} />
            <div className={s.sk} style={{ width: 60 }} />
            <div className={s.sk} style={{ width: 60 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
