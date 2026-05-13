export const chatService = (apiFetch) => ({
  listChats: (body) =>
    apiFetch("/chat/analytics/chats", {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),

  getChatDetail: (chatId) =>
    apiFetch(`/chat/analytics/chats/${chatId}`, {
      method: "POST",
      body: JSON.stringify({}),
    }).then((r) => r.json()),

  getChatMessages: (chatId, body) =>
    apiFetch(`/chat/analytics/chats/${chatId}/messages`, {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),
});
