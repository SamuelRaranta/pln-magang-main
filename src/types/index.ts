// Database Types
export type UserRole = 'ADMIN' | 'USER';
export type StatusMB = 'LANCAR' | 'BERMASALAH';
export type EventStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type NotificationType = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';

export interface Profile {
  id: string;
  email: string;
  username: string;
  full_name: string;
  role: UserRole;
  status: 'pending' | 'approved' | 'rejected';
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Mitra {
  id: string;
  unit_induk: string;
  nama: string;
  no_id_mitra: string;
  status_mb: StatusMB;
  unit: string;
  saldo_piutang: number;
  klasifikasi_mitra?: string;
  dokumen_checklist: DokumenChecklist;
  link_dokumen?: string;
  maps_link?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface DokumenChecklist {
  spk: boolean;
  sph: boolean;
  formB: boolean;
  aktaKematian: boolean;
  ktpAhliWaris: boolean;
  kkAhliWaris: boolean;
  suratKeteranganLurah: boolean;
  ahliWarisTidakBersedia: boolean;
  formE: boolean;
  formC: boolean;
  a2: boolean;
  ktp: boolean;
  a1: boolean;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  location: string;
  status: EventStatus;
  link_dokumen?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  message: string;
  is_read: boolean;
  meta?: any;
  created_at: string;
}

// UI State Types
export interface AuthState {
  user: Profile | null;
  session: any | null;
  loading: boolean;
}

export interface AppState {
  auth: AuthState;
  darkMode: boolean;
  sidebarCollapsed: boolean;
  notifications: Notification[];
}