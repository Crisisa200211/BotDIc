import { atom } from 'jotai';

export const globalLoaderCountAtom = atom(0);

export const globalLoaderOpenAtom = atom((get) => get(globalLoaderCountAtom) > 0);
