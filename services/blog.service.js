export const blogService = (apiFetch) => ({
  list: (params) => {
    const qs = params
      ? "?" +
        new URLSearchParams(
          Object.fromEntries(
            Object.entries(params).filter(([, v]) => v != null && v !== ""),
          ),
        )
      : "";
    return apiFetch(`/blog/admin/list${qs}`).then((r) => r.json());
  },

  getById: (id) => apiFetch(`/blog/${id}`).then((r) => r.json()),

  create: (body) =>
    apiFetch("/blog", {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),

  update: (id, body) =>
    apiFetch(`/blog/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }).then((r) => r.json()),

  remove: (id) =>
    apiFetch(`/blog/${id}`, { method: "DELETE" }).then((r) => r.json()),
});
