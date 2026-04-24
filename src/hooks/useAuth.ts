import { useState, useCallback } from 'react';
import { mockUsers, type MockUser } from '@/mocks/users';

export type AuthUser = MockUser;

const STORAGE_KEY = 'multishop_user_id';

function loadUserFromStorage(): AuthUser | null {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    if (!id) return null;
    return mockUsers.find((u) => u.id === id) ?? null;
  } catch {
    return null;
  }
}

let globalUser: AuthUser | null = loadUserFromStorage();
let listeners: Array<(u: AuthUser | null) => void> = [];

function setGlobalUser(u: AuthUser | null) {
  globalUser = u;
  try {
    if (u) localStorage.setItem(STORAGE_KEY, u.id);
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignore */ }
  listeners.forEach((fn) => fn(u));
}

export function useAuthState() {
  const [user, setUser] = useState<AuthUser | null>(globalUser);

  useState(() => {
    listeners.push(setUser);
    return () => {
      listeners = listeners.filter((fn) => fn !== setUser);
    };
  });

  const login = useCallback((email: string, password: string): boolean => {
    const found = mockUsers.find((u) => u.email === email);
    if (found && password === 'password123') {
      setGlobalUser(found);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setGlobalUser(null);
  }, []);

  return { user, login, logout };
}

export function getCurrentUser(): AuthUser | null {
  return globalUser;
}
