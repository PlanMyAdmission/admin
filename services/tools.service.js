export const toolsService = (apiFetch) => ({
  listRuns: (params) => {
    const qs = params
      ? "?" +
        new URLSearchParams(
          Object.fromEntries(
            Object.entries(params).filter(([, v]) => v != null && v !== ""),
          ),
        )
      : "";
    return apiFetch(`/tools/runs${qs}`).then((r) => r.json());
  },

  getRun: (runId) => apiFetch(`/tools/runs/${runId}`).then((r) => r.json()),
});
