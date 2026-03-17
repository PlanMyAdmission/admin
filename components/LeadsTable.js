'use client';

import { useState } from 'react';
import apiClient from '@/lib/api';

export default function LeadsTable({ leads: initialLeads }) {
  const [leads, setLeads] = useState(initialLeads);
  const [isLoading, setIsLoading] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const handleLoadMore = async () => {
    if (!nextCursor) return;
    setIsLoading(true);
    try {
      const response = await apiClient.get('/dashboard/leads', {
        params: {
          cursor: nextCursor,
          search,
          status: status || undefined,
        },
      });
      setLeads([...leads, ...response.data.data]);
      setNextCursor(response.data.pagination.nextCursor);
    } catch (error) {
      console.error('Failed to load more leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/dashboard/leads', {
        params: {
          search,
          status: status || undefined,
        },
      });
      setLeads(response.data.data);
      setNextCursor(response.data.pagination.nextCursor);
    } catch (error) {
      console.error('Failed to search leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4 flex-wrap">
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="converted">Converted</option>
          <option value="lost">Lost</option>
        </select>
        <button
          onClick={handleSearch}
          disabled={isLoading}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition"
        >
          Search
        </button>
      </div>

      {leads.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No leads found</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Phone</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{lead.customer_name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{lead.customer_email || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{lead.customer_phone || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          lead.lead_status === 'converted'
                            ? 'bg-green-100 text-green-800'
                            : lead.lead_status === 'qualified'
                            ? 'bg-blue-100 text-blue-800'
                            : lead.lead_status === 'contacted'
                            ? 'bg-yellow-100 text-yellow-800'
                            : lead.lead_status === 'lost'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {lead.lead_status || 'new'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'N/A'}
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
    </div>
  );
}
