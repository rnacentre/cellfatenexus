import React from 'react';
import { Vitessce } from '@vitessce/all';
import { useNexusTheme } from './_use-nexus-theme.js';

export default function ThemedVitessce(props) {
  return <Vitessce theme={useNexusTheme() === 'dark' ? 'dark' : 'light2'} {...props} />;
}
