export const enquiryService = (apiFetch) => ({
  list: (params) => {
    const qs = params
      ? "?" +
        new URLSearchParams(
          Object.fromEntries(
            Object.entries(params).filter(([, v]) => v != null && v !== ""),
          ),
        )
      : "";
    return apiFetch(`/enquiry${qs}`).then((r) => r.json());
  },
});
