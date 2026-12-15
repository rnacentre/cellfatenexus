import React, { useEffect } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useLocation } from '@docusaurus/router';
import { useNexusTheme } from '../pages/_use-nexus-theme.js';

function getPageClass(pathname) {
  if (pathname === '/' || pathname === '') return 'page-home';
  if (pathname.startsWith('/examples')) return 'page-examples';
  if (pathname.startsWith('/docs')) return 'page-docs';
  if (pathname.startsWith('/blog')) return 'page-blog';
  return 'page-other';
}

export default function Root({ children }) {
  const { pathname } = useLocation();
  const base = useBaseUrl('/');
  const theme = useNexusTheme();

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('vitessce-local');
    document.body.classList.add('vitessce-local');
    const relative = pathname.startsWith(base) ? '/' + pathname.slice(base.length) : pathname;
    const pageClass = getPageClass(relative);
    document.body.classList.add(pageClass);
    return () => document.body.classList.remove(pageClass);
  }, [pathname, base]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('nexus-embedded', window.parent !== window);
    html.dataset.nexusTheme = theme;
  }, [theme]);

  return children;
}
