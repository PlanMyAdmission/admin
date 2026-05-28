export const chatService = (apiFetch) => ({
  listChats: (body) =>
    apiFetch("/chat-admin/analytics/chats", {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),

  getChatDetail: (chatId) =>
    apiFetch(`/chat-admin/analytics/chats/${chatId}`, {
      method: "POST",
      body: JSON.stringify({}),
    }).then((r) => r.json()),

  getChatMessages: (chatId, body) =>
    apiFetch(`/chat-admin/analytics/chats/${chatId}/messages`, {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),

  getChatPerfEvents: (chatId, body) =>
    apiFetch(`/chat-admin/analytics/chats/${chatId}/perf-events`, {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),
});
