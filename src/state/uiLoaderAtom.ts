import { atom } from 'jotai';

export const globalLoaderCountAtom = atom(0);
export const routeLoaderOpenAtom = atom(false);

export const globalLoaderOpenAtom = atom(
  (get) => get(globalLoaderCountAtom) > 0 || get(routeLoaderOpenAtom)
);
