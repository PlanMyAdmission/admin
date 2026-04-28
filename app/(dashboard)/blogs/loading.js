import s from "./loading.module.css";

export default function BlogsLoading() {
  return (
    <div className={s.page}>
      <div className={s.listTopbar}>
        <div className={s.sk} style={{ width: 100, height: 34 }} />
      </div>
      <div className={s.tableCard}>
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className={s.row}>
            <div className={s.sk} style={{ width: 110 }} />
            <div className={s.sk} style={{ width: 280 }} />
            <div className={s.sk} style={{ width: 160 }} />
            <div className={s.sk} style={{ width: 70 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
