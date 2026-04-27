import s from "./loading.module.css";

export default function DashboardLoading() {
  return (
    <div className={s.page}>
      <div className={s.controls}>
        <div className={s.sk} style={{ width: 180, height: 36 }} />
        <div className={s.sk} style={{ width: 120, height: 36 }} />
      </div>
      <div className={s.grid4}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={s.card}>
            <div className={s.sk} style={{ width: 80, height: 11 }} />
            <div className={s.sk} style={{ width: 60, height: 26 }} />
          </div>
        ))}
      </div>
      <div className={s.grid2}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={s.card}>
            <div
              className={s.sk}
              style={{ width: 120, height: 11, marginBottom: 14 }}
            />
            <div className={s.sk} style={{ width: "100%", height: 220 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
