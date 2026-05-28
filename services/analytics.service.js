export const analyticsService = (apiFetch) => ({
  getSummary: (body) =>
    apiFetch("/chat-admin/analytics/summary", {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),

  getSeries: (body) =>
    apiFetch("/chat-admin/analytics/series", {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),

  getActiveSessions: () =>
    apiFetch("/chat-admin/analytics/active-sessions").then((r) => r.json()),
});
