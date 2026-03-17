'use client';

import {
  MessageSquare,
  Bot,
  TrendingUp,
  Mail,
} from 'lucide-react';

export default function Stats({ stats }) {
  const statCards = [
    {
      title: 'Total Chats',
      value: stats?.total_chats || 0,
      icon: MessageSquare,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Total Agents',
      value: stats?.total_agents || 0,
      icon: Bot,
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      title: 'Last 30 Days',
      value: stats?.chats_last_30_days || 0,
      icon: TrendingUp,
      iconBg: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
    {
      title: 'Total Messages',
      value: stats?.total_messages || 0,
      icon: Mail,
      iconBg: 'bg-orange-50',
      iconColor: 'text-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className="bg-white border border-[#e5e5e5] rounded-xl p-6 shadow-none hover:border-[#d5d5d5] transition"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[#888888] text-sm font-medium">{card.title}</p>
                <p className="text-3xl font-bold text-[#111111] mt-3">
                  {card.value}
                </p>
              </div>
              <div className={`${card.iconBg} ${card.iconColor} rounded-lg p-3`}>
                <Icon size={20} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
