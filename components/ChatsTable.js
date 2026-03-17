'use client';

import { useState } from 'react';
import apiClient from '@/lib/api';

export default function ChatsTable({ chats: initialChats }) {
  const [chats, setChats] = useState(initialChats);
  const [isLoading, setIsLoading] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [selectedChat, setSelectedChat] = useState(null);
  const [transcript, setTranscript] = useState([]);
  const [transcriptLoading, setTranscriptLoading] = useState(false);

  const loadTranscript = async (chatId) => {
    setTranscriptLoading(true);
    try {
      const response = await apiClient.get(`/dashboard/chats/${chatId}/transcript`);
      setTranscript(response.data.data);
      setSelectedChat(chatId);
    } catch (error) {
      console.error('Failed to load transcript:', error);
    } finally {
      setTranscriptLoading(false);
    }
  };

  const handleLoadMore = async () => {
    if (!nextCursor) return;
    setIsLoading(true);
    try {
      const response = await apiClient.get('/dashboard/chats', {
        params: { cursor: nextCursor },
      });
      setChats([...chats, ...response.data.data]);
      setNextCursor(response.data.pagination.nextCursor);
    } catch (error) {
      console.error('Failed to load more chats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {selectedChat ? (
        <div>
          <button
            onClick={() => {
              setSelectedChat(null);
              setTranscript([]);
            }}
            className="mb-4 text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Back to Chats
          </button>

          {transcriptLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {transcript.length === 0 ? (
                <p className="text-center text-gray-500">No messages in this chat</p>
              ) : (
                transcript.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-blue-50 ml-8 border-l-4 border-blue-500'
                        : 'bg-gray-50 mr-8 border-l-4 border-gray-400'
                    }`}
                  >
                    <p className="text-xs font-semibold text-gray-600 mb-1 uppercase">{msg.role}</p>
                    <p className="text-sm text-gray-800">{msg.content}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(msg.created_at).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          {chats.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No chats found</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Title</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Agent</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Messages</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Duration</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chats.map((chat) => (
                      <tr key={chat.id} className="border-b hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{chat.title || 'Untitled'}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{chat.agent_id || 'N/A'}</td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                              chat.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : chat.status === 'active'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {chat.status || 'unknown'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{chat.message_count || 0}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {chat.duration ? Math.round(chat.duration / 60) : 0}m
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {chat.created_at ? new Date(chat.created_at).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <button
                            onClick={() => loadTranscript(chat.id)}
                            className="text-blue-600 hover:text-blue-700 font-medium"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {nextCursor && (
                <div className="text-center pt-4">
                  <button
                    onClick={handleLoadMore}
                    disabled={isLoading}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition"
                  >
                    {isLoading ? 'Loading...' : 'Load More'}
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
