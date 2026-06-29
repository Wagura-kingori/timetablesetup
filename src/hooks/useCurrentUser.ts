import { useState, useEffect } from 'react';

export interface CurrentUser {
  authenticated: boolean;
  id?: number;
  name?: string;
  role?: string;
  is_admin?: boolean;
  is_superadmin?: boolean;
  school?: {
    id: number;
    name: string;
  } | null;
  classroom?: {
    id: number;
    name: string;
    class_grade: string;
    section: string;
  } | null;
}

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8000/api/me/', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => setUser(data))
      .catch(() => setUser({ authenticated: false }))
      .finally(() => setLoading(false));
  }, []);

  return { user, loading };
}