'use client';
import React from 'react';
import AppLayout from '@/components/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { LayoutDashboard, TableProperties, DoorOpen, Clock, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const { user, loading } = useCurrentUser();

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    </AppLayout>
  );

  if (!user?.is_admin) return (
    <AppLayout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
            <AlertTriangle size={24} className="text-red-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Access Denied</h2>
          <p className="text-sm text-gray-500">You need admin rights to access this page.</p>
        </div>
      </div>
    </AppLayout>
  );

  const cards = [
    {
      title: 'Master Timetable',
      description: 'Build the school-wide timetable. Assign teachers, subjects and rooms to periods.',
      href: '/timetable-admin/master',
      icon: TableProperties,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Rooms',
      description: 'Manage classrooms, labs, halls and other venues available in the school.',
      href: '/timetable-admin/rooms',
      icon: DoorOpen,
      color: 'bg-green-50 text-green-600',
    },
    {
      title: 'Periods',
      description: 'Define the daily period schedule — start times, end times and breaks.',
      href: '/timetable-admin/periods',
      icon: Clock,
      color: 'bg-purple-50 text-purple-600',
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-700 text-foreground">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {user.is_superadmin ? 'Super Admin — full access across all schools' : `School Admin — ${user.school?.name}`}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="section-card p-6 hover:shadow-md transition-shadow cursor-pointer group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${card.color}`}>
                  <Icon size={20} />
                </div>
                <h3 className="text-base font-600 text-foreground mb-1 group-hover:text-primary transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{card.description}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}