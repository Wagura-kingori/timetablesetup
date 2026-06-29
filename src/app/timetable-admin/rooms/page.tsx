'use client';
import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Plus, Trash2, AlertTriangle, DoorOpen } from 'lucide-react';
import { toast } from 'sonner';

interface Room {
  id: number;
  name: string;
  capacity: number;
  room_type: string;
  school: number;
}

export default function RoomsPage() {
  const { user, loading } = useCurrentUser();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', capacity: 30, room_type: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.is_admin) return;
    fetch('http://localhost:8000/api/timetable/rooms/', { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => setRooms(data))
      .catch(() => toast.error('Failed to load rooms'))
      .finally(() => setRoomsLoading(false));
  }, [user]);

  const handleAdd = async () => {
    if (!form.name.trim()) { toast.error('Room name is required'); return; }
    setSaving(true);
    try {
      const res = await fetch('http://localhost:8000/api/timetable/rooms/', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken') },
        body: JSON.stringify({ 
  ...form, 
  ...(user?.school?.id ? { school: user.school.id } : {}) 
}),
      });
      if (res.ok) {
        const newRoom = await res.json();
        setRooms((prev) => [...prev, newRoom]);
        setForm({ name: '', capacity: 30, room_type: '' });
        setShowForm(false);
        toast.success('Room added successfully');
      } else {
        toast.error('Failed to add room');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this room?')) return;
    try {
      await fetch(`http://localhost:8000/api/timetable/rooms/${id}/`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-CSRFToken': getCookie('csrftoken') },
      });
      setRooms((prev) => prev.filter((r) => r.id !== id));
      toast.success('Room deleted');
    } catch {
      toast.error('Failed to delete room');
    }
  };

  if (loading) return <AppLayout><div className="flex items-center justify-center min-h-[60vh]"><p className="text-muted-foreground text-sm">Loading...</p></div></AppLayout>;

  if (!user?.is_admin) return (
    <AppLayout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center space-y-4">
          <AlertTriangle size={24} className="text-red-600 mx-auto" />
          <h2 className="text-lg font-semibold">Access Denied</h2>
        </div>
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-700 text-foreground">Rooms</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage school venues and classrooms</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
            <Plus size={16} /> Add Room
          </button>
        </div>

        {/* Add Room Form */}
        {showForm && (
          <div className="section-card p-6 space-y-4">
            <h3 className="text-base font-600 text-foreground">New Room</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="label-base">Room Name *</label>
                <input
                  type="text"
                  className="input-base mt-1"
                  placeholder="e.g. Room 101"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label-base">Capacity</label>
                <input
                  type="number"
                  className="input-base mt-1"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="label-base">Room Type</label>
                <select
                  className="input-base mt-1"
                  value={form.room_type}
                  onChange={(e) => setForm({ ...form, room_type: e.target.value })}
                >
                  <option value="">— Select type —</option>
                  {['Classroom', 'Lab', 'Hall', 'Sports Ground', 'Library', 'Music Room', 'Art Studio'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={handleAdd} disabled={saving} className="btn-primary py-2 px-4 text-sm">
                {saving ? 'Saving...' : 'Save Room'}
              </button>
              <button onClick={() => setShowForm(false)} className="btn-secondary py-2 px-4 text-sm">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Rooms Table */}
        <div className="section-card overflow-hidden">
          {roomsLoading ? (
            <div className="p-8 text-center text-muted-foreground text-sm">Loading rooms...</div>
          ) : rooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-6">
              <DoorOpen size={32} className="text-muted-foreground mb-3 opacity-50" />
              <p className="text-sm font-600 text-foreground mb-1">No rooms yet</p>
              <p className="text-xs text-muted-foreground">Add your first room to get started.</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="table-header-cell text-left">Name</th>
                  <th className="table-header-cell text-left">Type</th>
                  <th className="table-header-cell text-left">Capacity</th>
                  <th className="table-header-cell text-center w-16">Remove</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((room, idx) => (
                  <tr key={room.id} className={`border-b border-border last:border-0 ${idx % 2 === 0 ? 'bg-card' : 'bg-muted/20'}`}>
                    <td className="table-cell font-500">{room.name}</td>
                    <td className="table-cell text-muted-foreground">{room.room_type || '—'}</td>
                    <td className="table-cell text-muted-foreground">{room.capacity}</td>
                    <td className="table-cell text-center">
                      <button
                        onClick={() => handleDelete(room.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors mx-auto"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function getCookie(name: string): string {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || '';
  return '';
}