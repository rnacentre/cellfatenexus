import { useEffect, useState } from 'react';

function readTheme() {
  try {
    return localStorage.getItem('nexus-theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function useNexusTheme() {
  const [theme, setTheme] = useState(readTheme);
  useEffect(() => {
    const sync = () => setTheme(readTheme());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  return theme;
}
