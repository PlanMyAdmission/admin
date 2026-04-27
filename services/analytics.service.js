const post = (apiFetch, path, body) =>
  apiFetch(path, { method: "POST", body: JSON.stringify(body) }).then((r) =>
    r.json(),
  );

export const analyticsService = (apiFetch) => ({
  summary: (agentId, body) =>
    post(apiFetch, `/analytics/${agentId}/summary`, body),

  series: (agentId, body) =>
    post(apiFetch, `/analytics/${agentId}/series`, body),

  listChats: (agentId, body) =>
    post(apiFetch, `/analytics/${agentId}/chats`, body),

  chatDetail: (agentId, chatId) =>
    post(apiFetch, `/analytics/${agentId}/chats/${chatId}`, {}),

  chatMessages: (agentId, chatId, body) =>
    post(
      apiFetch,
      `/analytics/${agentId}/chats/${chatId}/messages`,
      body ?? {},
    ),

  chatPerfEvents: (agentId, chatId, body) =>
    post(
      apiFetch,
      `/analytics/${agentId}/chats/${chatId}/perf-events`,
      body ?? {},
    ),
});
