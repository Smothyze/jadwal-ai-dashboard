import type { Page, ShiftType } from '@/types'

export const C = {
  brand:        '#25D366',
  brandDark:    '#16A34A',
  brandBg:      '#DCFCE7',
  bg:           '#F9FAFB',
  card:         '#FFFFFF',
  border:       '#E5E7EB',
  borderLight:  '#F3F4F6',
  text:         '#111827',
  textSub:      '#6B7280',
  textMuted:    '#9CA3AF',
  dangerBg:     '#FEE2E2',
  dangerText:   '#DC2626',
  warnBg:       '#FEF9C3',
  warnText:     '#CA8A04',
  blueBg:       '#DBEAFE',
  blueText:     '#1D4ED8',
} as const

export const STORE_NAME = 'Kopi Nusantara'
export const OWNER_NAME = 'Budi Santoso'
export const TODAY = 'Selasa, 15 Juli 2025'

export const I = {
  home:       'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z',
  calendar:   ['M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z'],
  users:      ['M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2','M23 21v-2a4 4 0 00-3-3.87','M16 3.13a4 4 0 010 7.75'],
  chart:      ['M18 20V10','M12 20V4','M6 20v-6'],
  check:      ['M20 6L9 17l-5-5'],
  checkCircle:['M22 11.08V12a10 10 0 11-5.93-9.14','M22 4L12 14.01l-3-3'],
  xCircle:    ['M15 9l-6 6M9 9l6 6','M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z'],
  clock:      ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M12 6v6l4 2'],
  bell:       ['M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9','M13.73 21a2 2 0 01-3.46 0'],
  trendUp:    ['M23 6l-9.5 9.5-5-5L1 18','M17 6h6v6'],
  trendDown:  ['M23 18l-9.5-9.5-5 5L1 6','M17 18h6v-6'],
  chevDown:   'M6 9l6 6 6-6',
  chevUp:     'M18 15l-6-6-6 6',
  search:     ['M21 21l-4.35-4.35','M17 11A6 6 0 115 11a6 6 0 0112 0z'],
  filter:     ['M22 3H2l8 9.46V19l4 2v-8.54L22 3z'],
  alertTri:   ['M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z','M12 9v4M12 17h.01'],
  whatsapp:   'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z',
  info:       ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M12 8h.01','M12 12v4'],
  arrowRight: 'M5 12h14M12 5l7 7-7 7',
  x:          'M18 6L6 18M6 6l12 12',
  minus:      'M5 12h14',
  bellOff:    ['M8.5 16.5a5 5 0 017 0M2 8.82a15 15 0 014.17-2.65M10.66 5c4.01-.36 8.14.9 11 3.66M16.5 8.5a5 5 0 00-7 0M13.73 21a2 2 0 01-3.46 0','M13.73 21a2 2 0 01-3.46 0'],
  logOut:     ['M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9'],
  user:       ['M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2','M12 11a4 4 0 100-8 4 4 0 000 8z'],
  building:   ['M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3'],
  helpCircle: ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01'],
  refreshCw:  ['M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15'],
} as const

export const NAV_ITEMS: { key: Page; label: string }[] = [
  { key:'overview',  label:'Overview' },
  { key:'jadwal',    label:'Jadwal' },
  { key:'karyawan',  label:'Karyawan' },
  { key:'laporan',   label:'Laporan Labor Cost' },
  { key:'approval',  label:'Approval' },
]

export const HARI   = ['Sen','Sel','Rab','Kam','Jum','Sab','Min'] as const
export const TGLS   = ['14','15','16','17','18','19','20'] as const
export const SHIFTS: ShiftType[] = ['pagi','sore','malam']
export const JAM    = { pagi:'07:00–15:00', sore:'12:00–20:00', malam:'17:00–00:00' }
export const SHIFT_CLS: Record<ShiftType, string> = {
  pagi:  'bg-[#FEF9C3] text-[#854D0E] border border-[#FDE68A]',
  sore:  'bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE]',
  malam: 'bg-[#EDE9FE] text-[#6D28D9] border border-[#DDD6FE]',
}
