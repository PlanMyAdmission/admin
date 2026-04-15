export const DASHBOARD_ROUTES = {
  stats: "/dashboard/stats",
  analytics: "/dashboard/analytics",
  leads: "/dashboard/leads",
  chats: "/dashboard/chats",
  chatConversations: "/dashboard/chats/conversations",
  chatConversationsExport: "/dashboard/chats/conversations/export",
  chatMessages: "/dashboard/chats/messages",
  chatMessagesExport: "/dashboard/chats/messages/export",
  usage: "/dashboard/usage",
  usageSummary: "/dashboard/usage/summary",
  insights: "/dashboard/insights",
  keywords: "/dashboard/keywords",
  chatById: (chatId) => `/dashboard/chats/${chatId}`,
  chatTranscript: (chatId) => `/dashboard/chats/${chatId}/transcript`,
  chatTranscriptExport: (chatId) =>
    `/dashboard/chats/${chatId}/transcript/export`,
  chatLogs: (chatId) => `/dashboard/chats/${chatId}/logs`,
};
