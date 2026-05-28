export const getPresetDateRange = (days) => {
  const to = new Date();
  const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return { from, to };
};

export const toDateTimeRange = ({ from, to }) => ({
  from: from.toISOString(),
  to: to.toISOString(),
});

export const toDateKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
