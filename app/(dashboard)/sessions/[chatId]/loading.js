import s from "../loading.module.css";

export default function ChatDetailLoading() {
  return (
    <div className={s.page}>
      <div className={s.controls}>
        <div className={s.sk} style={{ width: 90, height: 36 }} />
        <div className={s.sk} style={{ width: 60, height: 22 }} />
        <div className={s.sk} style={{ width: 140, height: 14 }} />
      </div>
      <div className={s.tabs}>
        {[80, 100, 90].map((w, i) => (
          <div key={i} className={s.sk} style={{ width: w, height: 32 }} />
        ))}
      </div>
      <div className={s.messages}>
        {[260, 180, 320, 150, 300, 200].map((w, i) => (
          <div key={i} className={i % 2 === 0 ? s.right : s.left}>
            <div
              className={s.sk}
              style={{ width: w, height: 56, borderRadius: 10 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
