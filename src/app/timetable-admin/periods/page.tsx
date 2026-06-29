'use client';
import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Plus, Trash2, AlertTriangle, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface Period {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  is_break: boolean;
  school: number;
}

interface School {
  id: number;
  name: string;
}

function getCookie(name: string): string {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || '';
  return '';
}

export default function PeriodsPage() {
  const { user, loading } = useCurrentUser();
  const [periods, setPeriods] = useState<Period[]>([]);
  const [periodsLoading, setPeriodsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: '',
    start_time: '',
    end_time: '',
    is_break: false,
  });

  // Set school from user on load
  useEffect(() => {
    if (!user) return;
    if (user.school?.id) {
      setSelectedSchoolId(user.school.id);
    }
  }, [user]);

  // Fetch schools for superadmin
  useEffect(() => {
    if (!user?.is_superadmin) return;
    fetch('http://localhost:8000/api/schools/', { credentials: 'include' })
      .then(r => r.json())
      .then(data => setSchools(data))
      .catch(() => toast.error('Failed to load schools'));
  }, [user]);

  // Fetch periods when school is selected
  useEffect(() => {
    if (!user?.is_admin || !selectedSchoolId) return;
    setPeriodsLoading(true);
    fetch(
      `http://localhost:8000/api/timetable/periods/?school_id=${selectedSchoolId}`,
      { credentials: 'include' }
    )
      .then(r => r.json())
      .then(data => setPeriods(data))
      .catch(() => toast.error('Failed to load periods'))
      .finally(() => setPeriodsLoading(false));
  }, [user, selectedSchoolId]);

  const handleAdd = async () => {
    if (!form.name.trim() || !form.start_time || !form.end_time) {
      toast.error('Name, start time and end time are required');
      return;
    }
    if (!selectedSchoolId) {
      toast.error('Please select a school first');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('http://localhost:8000/api/timetable/periods/', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        body: JSON.stringify({ ...form, school: selectedSchoolId }),
      });
      if (res.ok) {
        const newPeriod = await res.json();
        setPeriods(prev =>
          [...prev, newPeriod].sort((a, b) =>
            a.start_time.localeCompare(b.start_time)
          )
        );
        setForm({ name: '', start_time: '', end_time: '', is_break: false });
        setShowForm(false);
        toast.success('Period added successfully');
      } else {
        const err = await res.json();
        toast.error(err?.detail || JSON.stringify(err) || 'Failed to add period');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this period?')) return;
    try {
      await fetch(`http://localhost:8000/api/timetable/periods/${id}/`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-CSRFToken': getCookie('csrftoken') },
      });
      setPeriods(prev => prev.filter(p => p.id !== id));
      toast.success('Period deleted');
    } catch {
      toast.error('Failed to delete period');
    }
  };

  const duration = (start: string, end: string) => {
    if (!start || !end) return '';
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const mins = eh * 60 + em - (sh * 60 + sm);
    return mins > 0 ? `${mins} min` : '';
  };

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
          <AlertTriangle size={24} className="text-red-600 mx-auto" />
          <h2 className="text-lg font-semibold">Access Denied</h2>
          <p className="text-sm text-gray-500">You need admin rights to access this page.</p>
        </div>
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-700 text-foreground">Periods</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Define the daily period schedule for your school
            </p>
          </div>
          {selectedSchoolId && (
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary py-2 px-4 text-sm flex items-center gap-2"
            >
              <Plus size={16} /> Add Period
            </button>
          )}
        </div>

        {/* School selector for superadmins */}
        {user?.is_superadmin && (
          <div className="section-card p-5 flex items-center gap-4 flex-wrap">
            <label className="text-sm font-600 text-foreground whitespace-nowrap">
              Select School
            </label>
            <select
              className="input-base py-1.5 text-sm max-w-xs"
              value={selectedSchoolId || ''}
              onChange={(e) => {
                setSelectedSchoolId(Number(e.target.value));
                setPeriods([]);
                setShowForm(false);
              }}
            >
              <option value="">— Choose a school —</option>
              {schools.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {!selectedSchoolId && (
              <p className="text-xs text-amber-600">
                Please select a school to manage its periods.
              </p>
            )}
          </div>
        )}

        {/* No school selected */}
        {!selectedSchoolId && !user?.is_superadmin && (
          <div className="section-card p-6 flex items-center gap-4 border-l-4 border-amber-400 bg-amber-50">
            <AlertTriangle size={20} className="text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              No school assigned to your account. Contact your administrator.
            </p>
          </div>
        )}

        {/* Add Period Form */}
        {showForm && selectedSchoolId && (
          <div className="section-card p-6 space-y-4">
            <h3 className="text-base font-600 text-foreground">New Period</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="label-base">Period Name *</label>
                <input
                  type="text"
                  className="input-base mt-1"
                  placeholder="e.g. Period 1"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label-base">Start Time *</label>
                <input
                  type="time"
                  className="input-base mt-1"
                  value={form.start_time}
                  onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                />
              </div>
              <div>
                <label className="label-base">End Time *</label>
                <input
                  type="time"
                  className="input-base mt-1"
                  value={form.end_time}
                  onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                />
              </div>
              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 cursor-pointer mb-2">
                  <input
                    type="checkbox"
                    checked={form.is_break}
                    onChange={(e) => setForm({ ...form, is_break: e.target.checked })}
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm text-foreground">Is a break?</span>
                </label>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleAdd}
                disabled={saving}
                className="btn-primary py-2 px-4 text-sm"
              >
                {saving ? 'Saving...' : 'Save Period'}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="btn-secondary py-2 px-4 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Periods Table */}
        {selectedSchoolId && (
          <div className="section-card overflow-hidden">
            {periodsLoading ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                Loading periods...
              </div>
            ) : periods.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                <Clock size={32} className="text-muted-foreground mb-3 opacity-50" />
                <p className="text-sm font-600 text-foreground mb-1">No periods yet</p>
                <p className="text-xs text-muted-foreground mb-4">
                  Add your school's daily period schedule to get started.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="btn-primary py-1.5 px-3 text-xs"
                >
                  <Plus size={14} /> Add First Period
                </button>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/40 border-b border-border">
                    <th className="table-header-cell text-left">#</th>
                    <th className="table-header-cell text-left">Name</th>
                    <th className="table-header-cell text-left">Start</th>
                    <th className="table-header-cell text-left">End</th>
                    <th className="table-header-cell text-left">Duration</th>
                    <th className="table-header-cell text-center">Type</th>
                    <th className="table-header-cell text-center w-16">Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {periods.map((period, idx) => (
                    <tr
                      key={period.id}
                      className={`border-b border-border last:border-0 ${
                        period.is_break
                          ? 'bg-amber-50'
                          : idx % 2 === 0
                          ? 'bg-card'
                          : 'bg-muted/20'
                      }`}
                    >
                      <td className="table-cell text-muted-foreground">{idx + 1}</td>
                      <td className="table-cell font-500">{period.name}</td>
                      <td className="table-cell font-tabular text-muted-foreground">
                        {period.start_time.slice(0, 5)}
                      </td>
                      <td className="table-cell font-tabular text-muted-foreground">
                        {period.end_time.slice(0, 5)}
                      </td>
                      <td className="table-cell text-muted-foreground">
                        {duration(period.start_time, period.end_time)}
                      </td>
                      <td className="table-cell text-center">
                        {period.is_break ? (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-500">
                            Break
                          </span>
                        ) : (
                          <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-500">
                            Lesson
                          </span>
                        )}
                      </td>
                      <td className="table-cell text-center">
                        <button
                          onClick={() => handleDelete(period.id)}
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
        )}
      </div>
    </AppLayout>
  );
}