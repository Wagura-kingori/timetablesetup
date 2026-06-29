'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import {
  CalendarDays,
  LayoutGrid,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Users,
  Bell,
  BookOpen,
  LayoutDashboard,
  DoorOpen,
  Clock,
  TableProperties,
} from 'lucide-react';
import { useCurrentUser } from '@/hooks/useCurrentUser';

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user } = useCurrentUser();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const isAdmin = user?.is_admin;

  const navGroups = [
    {
      label: 'Scheduling',
      items: [
        {
          key: 'nav-setup',
          href: '/',
          icon: CalendarDays,
          label: 'Timetable Setup',
          badge: null,
          adminOnly: false,
        },
        {
          key: 'nav-overview',
          href: '/timetable-overview',
          icon: LayoutGrid,
          label: 'Timetable Overview',
          badge: null,
          adminOnly: false,
        },
      ],
    },
    ...(isAdmin ? [{
      label: 'Admin',
      items: [
        {
          key: 'nav-admin-dashboard',
          href: '/timetable-admin',
          icon: LayoutDashboard,
          label: 'Admin Dashboard',
          badge: null,
          adminOnly: true,
        },
        {
          key: 'nav-admin-master',
          href: '/timetable-admin/master',
          icon: TableProperties,
          label: 'Master Timetable',
          badge: null,
          adminOnly: true,
        },
        {
          key: 'nav-admin-rooms',
          href: '/timetable-admin/rooms',
          icon: DoorOpen,
          label: 'Rooms',
          badge: null,
          adminOnly: true,
        },
        {
          key: 'nav-admin-periods',
          href: '/timetable-admin/periods',
          icon: Clock,
          label: 'Periods',
          badge: null,
          adminOnly: true,
        },
      ],
    }] : []),
    {
      label: 'Management',
      items: [
        { key: 'nav-subjects', href: '#', icon: BookOpen, label: 'Subjects & Rooms', badge: null, adminOnly: false },
        { key: 'nav-teachers', href: '#', icon: GraduationCap, label: 'Teachers', badge: null, adminOnly: false },
        { key: 'nav-classes', href: '#', icon: Users, label: 'Classes', badge: null, adminOnly: false },
      ],
    },
    {
      label: 'System',
      items: [
        { key: 'nav-notifications', href: '#', icon: Bell, label: 'Notifications', badge: 3, adminOnly: false },
        { key: 'nav-settings', href: '#', icon: Settings, label: 'Settings', badge: null, adminOnly: false },
      ],
    },
  ];

  // Get initials from name
  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <aside
      className={`relative flex flex-col bg-card border-r border-border sidebar-transition flex-shrink-0 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Logo */}
      <div className={`flex items-center border-b border-border h-16 px-4 ${collapsed ? 'justify-center' : 'gap-3'}`}>
        <AppLogo size={32} />
        {!collapsed && (
          <span className="font-700 text-base text-foreground tracking-tight truncate">
            TimetableSetup
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-4 px-2">
        {navGroups.map((group) => (
          <div key={`group-${group.label}`} className="mb-4">
            {!collapsed && (
              <p className="px-3 mb-1 text-[10px] font-600 uppercase tracking-widest text-muted-foreground">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-500 transition-all duration-150 group relative
                        ${active ? 'bg-secondary text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}
                        ${collapsed ? 'justify-center' : ''}
                      `}
                    >
                      <Icon size={18} className={`flex-shrink-0 ${active ? 'text-primary' : ''}`} />
                      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                      {!collapsed && item.badge !== null && (
                        <span className="badge-base bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5">
                          {item.badge}
                        </span>
                      )}
                      {collapsed && item.badge !== null && (
                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-border p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-muted transition-colors">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-700 text-primary-foreground">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-600 text-foreground truncate">{user?.name || 'Loading...'}</p>
              <p className="text-xs text-muted-foreground truncate capitalize">{user?.role || ''}</p>
            </div>
            
             <a href="http://localhost:8000/logout/"
              title="Logout"
              className="text-muted-foreground hover:text-red-500 transition-colors"
            >
              <LogOut size={15} />
            </a>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center cursor-pointer">
              <span className="text-xs font-700 text-primary-foreground">{initials}</span>
            </div>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center shadow-sm hover:bg-muted transition-colors z-10"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={12} className="text-muted-foreground" /> : <ChevronLeft size={12} className="text-muted-foreground" />}
      </button>
    </aside>
  );
}