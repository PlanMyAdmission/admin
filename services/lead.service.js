export const leadService = (apiFetch) => ({
  list: (params) => {
    const qs = params
      ? "?" +
        new URLSearchParams(
          Object.fromEntries(
            Object.entries(params).filter(([, v]) => v != null && v !== ""),
          ),
        )
      : "";
    return apiFetch(`/lead${qs}`).then((r) => r.json());
  },
});
