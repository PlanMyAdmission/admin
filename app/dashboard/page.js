'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/lib/api';
import { getUser, logout } from '@/lib/auth';
import { useAuth } from '@/lib/useAuth';
import Header from '@/components/Header';
import Stats from '@/components/Stats';
import LeadsTable from '@/components/LeadsTable';
import ChatsTable from '@/components/ChatsTable';

export default function Dashboard() {
  const router = useRouter();
  const { isLoading } = useAuth();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const currentUser = getUser();
    setUser(currentUser);
  }, []);

  useEffect(() => {
    if (!isLoading && user) {
      loadDashboardData();
    }
  }, [isLoading, user]);

  const loadDashboardData = async () => {
    try {
      setStatsLoading(true);
      const [statsRes, leadsRes, chatsRes] = await Promise.all([
        apiClient.get('/dashboard/stats'),
        apiClient.get('/dashboard/leads'),
        apiClient.get('/dashboard/chats'),
      ]);

      setStats(statsRes.data.data);
      setLeads(leadsRes.data.data || []);
      setChats(chatsRes.data.data || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} onLogout={handleLogout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's your bot activity overview.</p>
        </div>

        {statsLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : (
          <>
            {stats && <Stats stats={stats} />}

            <div className="mt-8 bg-white rounded-lg shadow">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6" role="tablist">
                  {['stats', 'leads', 'chats'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                        activeTab === tab
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'stats' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Overall Statistics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <p className="text-gray-600 text-sm">Total Chats</p>
                        <p className="text-2xl font-bold text-blue-600">{stats?.total_chats || 0}</p>
                      </div>
                      <div className="p-4 bg-green-50 rounded-lg">
                        <p className="text-gray-600 text-sm">Total Agents</p>
                        <p className="text-2xl font-bold text-green-600">{stats?.total_agents || 0}</p>
                      </div>
                      <div className="p-4 bg-purple-50 rounded-lg">
                        <p className="text-gray-600 text-sm">Total Messages</p>
                        <p className="text-2xl font-bold text-purple-600">{stats?.total_messages || 0}</p>
                      </div>
                      <div className="p-4 bg-orange-50 rounded-lg">
                        <p className="text-gray-600 text-sm">Avg Duration (sec)</p>
                        <p className="text-2xl font-bold text-orange-600">
                          {stats?.avg_duration_seconds ? Math.round(stats.avg_duration_seconds) : 0}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'leads' && <LeadsTable leads={leads} />}
                {activeTab === 'chats' && <ChatsTable chats={chats} />}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
