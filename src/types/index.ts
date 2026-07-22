export type Page = 'overview' | 'jadwal' | 'karyawan' | 'laporan' | 'approval'
export type ApprovalStatus = 'approved' | 'rejected' | 'pending'
export type ShiftType = 'pagi' | 'sore' | 'malam'
export type SortDir = 'asc' | 'desc'

export interface NotifItem {
  id: number
  pesan: string
  waktu: string
  dibaca: boolean
  icon: string | readonly string[]
  quickAction?: boolean
}

export interface JadwalEntry {
  nama: string
  ini: string
  konflik?: boolean
  catatan?: string
}

export interface Karyawan {
  id: number
  nama: string
  ini: string
  role: string
  jamMinggu: number
  rate: number
  status: 'aktif' | 'cuti'
  telat: number
  bergabung: string
}

export interface LaborHarian {
  hari: string
  mingguIni: number
  mingguLalu: number
}

export interface LaborMingguan {
  x: string
  v: number
}

export interface Aktivitas {
  id: number
  pesan: string
  waktu: string
  type: 'request' | 'info' | 'warning'
}

export interface ApprovalLogItem {
  id: number
  tgl: string
  nama: string
  ini: string
  jenis: string
  status: ApprovalStatus
  diproses: string
  waktu: string
}
