import { atom } from 'jotai';

export type AdminInfo = {
  id: number;
  nombre: string;
  correo: string;
};

export type AdminSession = {
  admin: AdminInfo;
  message: string;
};

export const adminSessionStorageKey = 'adminSession';

export const adminSessionAtom = atom<AdminSession | null>(null);
