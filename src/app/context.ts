import { createContext, useContext } from 'react';
import type { Language } from '../registry/schema';

export const Preferences = createContext<{lang:Language; theme:string; say:(en:string,zh:string)=>string}>({
  lang:'zh', theme:'dark', say:(_,zh)=>zh,
});
export const usePreferences = () => useContext(Preferences);
