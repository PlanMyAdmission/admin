export const agentService = (apiFetch) => ({
  list: (params) =>
    apiFetch(
      `/agent/list${params ? "?" + new URLSearchParams(params) : ""}`,
    ).then((r) => r.json()),

  get: (id) => apiFetch(`/agent/${id}`).then((r) => r.json()),
});
