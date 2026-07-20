import { useState, useEffect, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from 'recharts'
import { Badge } from '@/components/shared/badge'

// ─── Types ────────────────────────────────────────────────────────────────────

type Page = 'overview' | 'jadwal' | 'karyawan' | 'laporan' | 'approval'
type ApprovalStatus = 'approved' | 'rejected' | 'pending'
type ShiftType = 'pagi' | 'sore' | 'malam'
type SortDir = 'asc' | 'desc'

// ─── Design tokens ────────────────────────────────────────────────────────────

const C = {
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

// ─── Data ────────────────────────────────────────────────────────────────────

export const STORE_NAME = 'Kopi Nusantara'
export const OWNER_NAME = 'Budi Santoso'
const TODAY      = 'Selasa, 15 Juli 2025'

const karyawanData = [
  { id:1, nama:'Rina Kusuma',    ini:'RK', role:'Barista', jamMinggu:40, rate:15000, status:'aktif' as const, telat:0, bergabung:'Jan 2023' },
  { id:2, nama:'Dian Pratiwi',   ini:'DP', role:'Kasir',   jamMinggu:48, rate:14000, status:'aktif' as const, telat:2, bergabung:'Mar 2023' },
  { id:3, nama:'Agus Setiawan',  ini:'AS', role:'Barista', jamMinggu:40, rate:15000, status:'aktif' as const, telat:1, bergabung:'Jun 2022' },
  { id:4, nama:'Sari Wulandari', ini:'SW', role:'Pelayan', jamMinggu:0,  rate:13000, status:'cuti'  as const, telat:0, bergabung:'Sep 2023' },
  { id:5, nama:'Benny Hasan',    ini:'BH', role:'Dapur',   jamMinggu:48, rate:14000, status:'aktif' as const, telat:3, bergabung:'Feb 2022' },
  { id:6, nama:'Fitri Amalia',   ini:'FA', role:'Kasir',   jamMinggu:40, rate:14000, status:'aktif' as const, telat:0, bergabung:'Apr 2024' },
  { id:7, nama:'Rudi Hartanto',  ini:'RH', role:'Pelayan', jamMinggu:32, rate:13000, status:'aktif' as const, telat:1, bergabung:'Nov 2023' },
  { id:8, nama:'Maya Indah',     ini:'MI', role:'Barista', jamMinggu:40, rate:15000, status:'aktif' as const, telat:0, bergabung:'Aug 2024' },
]

const laborHarian = [
  { hari:'Sen', mingguIni:420000, mingguLalu:380000 },
  { hari:'Sel', mingguIni:390000, mingguLalu:410000 },
  { hari:'Rab', mingguIni:450000, mingguLalu:420000 },
  { hari:'Kam', mingguIni:410000, mingguLalu:390000 },
  { hari:'Jum', mingguIni:480000, mingguLalu:460000 },
  { hari:'Sab', mingguIni:560000, mingguLalu:500000 },
  { hari:'Min', mingguIni:530000, mingguLalu:480000 },
]

const laborMingguan = [
  { x:'M−7', v:2600000 }, { x:'M−6', v:2750000 }, { x:'M−5', v:2480000 },
  { x:'M−4', v:2900000 }, { x:'M−3', v:2650000 }, { x:'M−2', v:2820000 },
  { x:'M−1', v:3100000 }, { x:'Ini',  v:3240000 },
]

const aktivitas = [
  { id:1, pesan:'Rina Kusuma mengajukan tukar shift dengan Agus — Rabu 16 Jul', waktu:'2 jam lalu', type:'request' as const },
  { id:2, pesan:'Jadwal minggu depan (21–27 Jul) sudah dipublikasikan',          waktu:'4 jam lalu', type:'info'    as const },
  { id:3, pesan:'Sari Wulandari mengajukan cuti — 20–22 Juli 2025',              waktu:'5 jam lalu', type:'request' as const },
  { id:4, pesan:'Konflik jadwal terdeteksi: Kamis 17 Jul shift pagi kosong',     waktu:'Kemarin',    type:'warning' as const },
  { id:5, pesan:'Benny Hasan konfirmasi shift Sabtu via WhatsApp',               waktu:'Kemarin',    type:'info'    as const },
]

const jadwalData: Record<string, Record<ShiftType, { nama:string; ini:string; konflik?:boolean; catatan?:string }[]>> = {
  Sen: { pagi:[{nama:'Rina Kusuma',ini:'RK'},{nama:'Fitri Amalia',ini:'FA'}], sore:[{nama:'Dian Pratiwi',ini:'DP'},{nama:'Rudi Hartanto',ini:'RH'}], malam:[{nama:'Benny Hasan',ini:'BH'}] },
  Sel: { pagi:[{nama:'Agus Setiawan',ini:'AS'},{nama:'Maya Indah',ini:'MI'}], sore:[{nama:'Dian Pratiwi',ini:'DP'},{nama:'Fitri Amalia',ini:'FA',konflik:true,catatan:'Overlap dengan shift Rina'}], malam:[{nama:'Benny Hasan',ini:'BH'}] },
  Rab: { pagi:[{nama:'Rina Kusuma',ini:'RK'}], sore:[{nama:'Agus Setiawan',ini:'AS'},{nama:'Rudi Hartanto',ini:'RH'}], malam:[] },
  Kam: { pagi:[], sore:[{nama:'Dian Pratiwi',ini:'DP'},{nama:'Maya Indah',ini:'MI'}], malam:[{nama:'Benny Hasan',ini:'BH',konflik:true,catatan:'Jadwal bentrok — perlu pengganti shift pagi'}] },
  Jum: { pagi:[{nama:'Rina Kusuma',ini:'RK'},{nama:'Agus Setiawan',ini:'AS'}], sore:[{nama:'Fitri Amalia',ini:'FA'},{nama:'Rudi Hartanto',ini:'RH'}], malam:[{nama:'Benny Hasan',ini:'BH'}] },
  Sab: { pagi:[{nama:'Maya Indah',ini:'MI'},{nama:'Agus Setiawan',ini:'AS'}], sore:[{nama:'Dian Pratiwi',ini:'DP'},{nama:'Rudi Hartanto',ini:'RH'}], malam:[] },
  Min: { pagi:[{nama:'Maya Indah',ini:'MI'}], sore:[{nama:'Fitri Amalia',ini:'FA'},{nama:'Dian Pratiwi',ini:'DP'}], malam:[{nama:'Benny Hasan',ini:'BH'}] },
}

const approvalLog = [
  { id:1, tgl:'15 Jul 2025', nama:'Rina Kusuma',    ini:'RK', jenis:'Tukar Shift',   status:'pending'  as ApprovalStatus, diproses:'—',      waktu:'—' },
  { id:2, tgl:'15 Jul 2025', nama:'Sari Wulandari', ini:'SW', jenis:'Cuti Tahunan',  status:'pending'  as ApprovalStatus, diproses:'—',      waktu:'—' },
  { id:3, tgl:'14 Jul 2025', nama:'Dian Pratiwi',   ini:'DP', jenis:'Izin Sakit',    status:'approved' as ApprovalStatus, diproses:'Owner',  waktu:'14 Jul, 14:20' },
  { id:4, tgl:'13 Jul 2025', nama:'Benny Hasan',    ini:'BH', jenis:'Lembur',        status:'rejected' as ApprovalStatus, diproses:'Owner',  waktu:'13 Jul, 19:05' },
  { id:5, tgl:'12 Jul 2025', nama:'Agus Setiawan',  ini:'AS', jenis:'Izin Keluarga', status:'approved' as ApprovalStatus, diproses:'Owner',  waktu:'12 Jul, 09:30' },
  { id:6, tgl:'10 Jul 2025', nama:'Fitri Amalia',   ini:'FA', jenis:'Tukar Shift',   status:'approved' as ApprovalStatus, diproses:'Owner',  waktu:'11 Jul, 08:10' },
  { id:7, tgl:'08 Jul 2025', nama:'Rudi Hartanto',  ini:'RH', jenis:'Cuti Tahunan',  status:'rejected' as ApprovalStatus, diproses:'Owner',  waktu:'09 Jul, 11:45' },
  { id:8, tgl:'05 Jul 2025', nama:'Maya Indah',     ini:'MI', jenis:'Izin Sakit',    status:'approved' as ApprovalStatus, diproses:'Auto',   waktu:'05 Jul, 07:00' },
]

const NAV_ITEMS: { key: Page; label: string }[] = [
  { key:'overview',  label:'Overview' },
  { key:'jadwal',    label:'Jadwal' },
  { key:'karyawan',  label:'Karyawan' },
  { key:'laporan',   label:'Laporan Labor Cost' },
  { key:'approval',  label:'Approval' },
]

// ─── SVG Icons (Lucide-style) ────────────────────────────────────────────────

function Icon({ d, size = 16, stroke = C.textSub, className = '' }: { d: string | readonly string[] | readonly (readonly string[])[]; size?: number; stroke?: string; className?: string }) {
  const paths = Array.isArray(d) ? d : [d]
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className}>
      {paths.map((p, i) => <path key={i} d={p} />)}
    </svg>
  )
}

const I = {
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

// ─── Primitives ───────────────────────────────────────────────────────────────

function formatRp(n: number, decimals = 2) {
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(decimals).replace('.', ',')} jt`
  return `Rp ${n.toLocaleString('id-ID')}`
}

function Avatar({ ini, size = 32, idx = 0 }: { ini: string; size?: number; idx?: number }) {
  const COLORS = ['#25D366','#3B82F6','#8B5CF6','#F97316','#EC4899','#14B8A6','#EAB308','#6366F1']
  return (
    <div
      style={{
        width:size, height:size, borderRadius:'50%',
        background:COLORS[idx % COLORS.length], color:'#fff',
        fontSize:size * 0.35, fontWeight:700,
        display:'flex', alignItems:'center', justifyContent:'center',
        flexShrink:0, letterSpacing:'-0.5px', userSelect:'none',
      }}
    >
      {ini}
    </div>
  )
}

function Card({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={`bg-white border border-[#E5E7EB] rounded-xl shadow-xs ${className}`}>
      {children}
    </div>
  )
}

function SectionHeader({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4 mb-4">
      <div>
        <h2 className="text-sm font-semibold text-[#111827]">{title}</h2>
        {sub && <p className="text-xs text-[#6B7280] mt-0.5">{sub}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

function Btn({ children, variant = 'primary', onClick, className = '' }: {
  children: React.ReactNode
  variant?: 'primary' | 'outline' | 'ghost'
  onClick?: () => void
  className?: string
}) {
  const base = 'inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg px-3.5 py-2.5 min-h-[44px] sm:min-h-[36px] cursor-pointer transition-colors duration-100 select-none active:scale-[0.98]'
  const map = {
    primary: 'bg-[#25D366] text-white hover:bg-[#16A34A] active:bg-[#15803D]',
    outline: 'border border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB] active:bg-[#F3F4F6]',
    ghost:   'text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] active:bg-[#E5E7EB]',
  }
  return <button onClick={onClick} className={`${base} ${map[variant]} ${className}`}>{children}</button>
}

function BottomSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-h-[85vh] bg-white rounded-t-2xl p-5 shadow-2xl overflow-y-auto animate-in slide-in-from-bottom duration-300">
        <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4 cursor-pointer" onClick={onClose} />
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#E5E7EB]">
          <h3 className="text-base font-bold text-[#111827]">{title}</h3>
          <button onClick={onClose} className="p-2 text-[#9CA3AF] hover:text-[#111827] cursor-pointer rounded-lg hover:bg-gray-100 min-h-[44px] min-w-[44px] flex items-center justify-center">
            <Icon d={I.x} size={18} stroke="currentColor" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Th({ children, right = false, onClick, sorted }: { children: React.ReactNode; right?: boolean; onClick?: () => void; sorted?: SortDir }) {
  return (
    <th
      onClick={onClick}
      className={`px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] whitespace-nowrap ${right ? 'text-right' : 'text-left'} ${onClick ? 'cursor-pointer select-none hover:text-[#111827]' : ''}`}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        {onClick && sorted === 'desc' && <Icon d={I.chevDown} size={12} stroke="currentColor" />}
        {onClick && sorted === 'asc'  && <Icon d={I.chevUp}   size={12} stroke="currentColor" />}
      </span>
    </th>
  )
}

function Td({ children, right = false, mono = false, muted = false }: { children: React.ReactNode; right?: boolean; mono?: boolean; muted?: boolean }) {
  return (
    <td className={`px-4 py-3 text-sm border-b border-[#F3F4F6] ${right ? 'text-right' : ''} ${mono ? 'font-mono' : ''} ${muted ? 'text-[#6B7280]' : 'text-[#111827]'}`}>
      {children}
    </td>
  )
}

function ApprovalBadge({ s }: { s: ApprovalStatus }) {
  if (s === 'approved') return <Badge variant="success"><Icon d={I.check} size={10} stroke="#16A34A" /> Disetujui</Badge>
  if (s === 'rejected') return <Badge variant="danger"><Icon d={I.x}     size={10} stroke="#DC2626" /> Ditolak</Badge>
  return <Badge variant="warning"><Icon d={I.clock} size={10} stroke="#CA8A04" /> Menunggu</Badge>
}

// ─── Tooltip formatter ────────────────────────────────────────────────────────

const tooltipStyle = { borderRadius:8, border:`1px solid ${C.border}`, fontSize:12, fontFamily:'Plus Jakarta Sans,sans-serif', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }

function fmtTooltip(v: any) { return [formatRp(Number(v) || 0), 'Biaya'] as [string, string] }

// ─── Page: Overview ───────────────────────────────────────────────────────────

function OverviewPage({ goTo }: { goTo: (p: Page) => void }) {
  const [chartTab, setChartTab] = useState<'both' | 'ini'>('ini')
  const totalBiaya = laborHarian.reduce((s, d) => s + d.mingguIni, 0)
  const totalJam   = karyawanData.reduce((s, k) => s + k.jamMinggu, 0)
  const pending    = approvalLog.filter(a => a.status === 'pending').length

  const biayaLalu  = laborHarian.reduce((s, d) => s + d.mingguLalu, 0)
  const pctBiaya   = Math.round(((totalBiaya - biayaLalu) / biayaLalu) * 100)

  return (
    <div className="space-y-6 pb-4">
      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {[
          {
            label: 'Labor Cost Minggu Ini',
            value: formatRp(totalBiaya),
            delta: pctBiaya,
            deltaLabel: 'vs minggu lalu',
            icon: [I.chart],
          },
          {
            label: 'Total Jam Terjadwal',
            value: `${totalJam} jam`,
            delta: 5,
            deltaLabel: 'vs minggu lalu',
            icon: [I.clock],
          },
          {
            label: 'Request Pending',
            value: String(pending),
            delta: null,
            deltaLabel: 'butuh keputusan Anda',
            icon: [I.bell],
          },
        ].map(({ label, value, delta, deltaLabel, icon }) => (
          <Card key={label} className="p-4 sm:p-5">
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide">{label}</p>
              <div className="w-8 h-8 rounded-lg bg-[#F3F4F6] flex items-center justify-center">
                <Icon d={icon} size={15} stroke={C.textSub} />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-[#111827] leading-none mb-2">{value}</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              {delta !== null ? (
                <Badge variant={delta >= 0 ? 'danger' : 'success'}>
                  <Icon d={delta >= 0 ? I.trendUp : I.trendDown} size={10} stroke={delta >= 0 ? '#DC2626' : '#16A34A'} />
                  {Math.abs(delta)}%
                </Badge>
              ) : (
                <Badge variant={pending > 0 ? 'warning' : 'neutral'}>
                  <Icon d={I.clock} size={10} stroke={pending > 0 ? '#CA8A04' : '#6B7280'} />
                </Badge>
              )}
              <span className="text-[11px] text-[#9CA3AF]">{deltaLabel}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Bar chart */}
        <Card className="lg:col-span-3 p-4 sm:p-5">
          <SectionHeader
            title="Labor Cost per Hari"
            sub="Estimasi biaya harian minggu ini (Rp)"
            action={
              <div className="flex border border-[#E5E7EB] rounded-lg overflow-hidden self-start">
                {(['ini','both'] as const).map((t, i) => (
                  <button
                    key={t}
                    onClick={() => setChartTab(t)}
                    className={`text-[11px] font-semibold px-3 py-2 cursor-pointer min-h-[36px] transition-colors ${chartTab === t ? 'bg-[#111827] text-white' : 'text-[#6B7280] hover:bg-[#F9FAFB]'} ${i > 0 ? 'border-l border-[#E5E7EB]' : ''}`}
                  >
                    {t === 'ini' ? 'Minggu Ini' : 'Perbandingan'}
                  </button>
                ))}
              </div>
            }
          />
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={laborHarian} barSize={chartTab === 'both' ? 12 : 22} barGap={4}>
              <CartesianGrid vertical={false} stroke="#F3F4F6" />
              <XAxis dataKey="hari" axisLine={false} tickLine={false} tick={{ fontSize:12, fill:C.textMuted, fontFamily:'Plus Jakarta Sans' }} />
              <YAxis hide />
              <Tooltip formatter={fmtTooltip} contentStyle={tooltipStyle} cursor={{ fill:'#F9FAFB' }} />
              <Bar dataKey="mingguIni" name="Minggu Ini"  fill={C.brand}    radius={[4,4,0,0]} />
              {chartTab === 'both' && <Bar dataKey="mingguLalu" name="Minggu Lalu" fill="#E5E7EB" radius={[4,4,0,0]} />}
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Aktivitas */}
        <Card className="lg:col-span-2 p-4 sm:p-5">
          <SectionHeader
            title="Aktivitas Terbaru"
            sub="Log terbaru sistem & karyawan"
            action={
              <button onClick={() => goTo('approval')} className="text-[11px] font-semibold text-[#25D366] hover:underline cursor-pointer flex items-center gap-1 min-h-[36px] px-1">
                Semua <Icon d={I.arrowRight} size={12} stroke="#25D366" />
              </button>
            }
          />
          <div className="space-y-3.5">
            {aktivitas.map(item => {
              const iconMap = { request: I.bell, info: I.info, warning: I.alertTri }
              const colorMap = { request: C.brand, info: C.blueText, warning: C.warnText }
              return (
                <div key={item.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#F3F4F6] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon d={iconMap[item.type]} size={14} stroke={colorMap[item.type]} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm text-[#111827] leading-snug">{item.pesan}</p>
                    <p className="text-[11px] text-[#9CA3AF] mt-0.5">{item.waktu}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}

// ─── Page: Jadwal ─────────────────────────────────────────────────────────────

function JadwalPage() {
  const HARI   = ['Sen','Sel','Rab','Kam','Jum','Sab','Min']
  const TGLS   = ['14','15','16','17','18','19','20']
  const SHIFTS: ShiftType[] = ['pagi','sore','malam']
  const JAM    = { pagi:'07:00–15:00', sore:'12:00–20:00', malam:'17:00–00:00' }
  const SHIFT_CLS: Record<ShiftType, string> = {
    pagi:  'bg-[#FEF9C3] text-[#854D0E] border border-[#FDE68A]',
    sore:  'bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE]',
    malam: 'bg-[#EDE9FE] text-[#6D28D9] border border-[#DDD6FE]',
  }

  const [jadwalStatus, setJadwalStatus] = useState<'draft'|'published'>('published')
  const [activeDay, setActiveDay] = useState<string>('Sel')
  const [selected, setSelected] = useState<{hari:string;shift:ShiftType;item:{nama:string;ini:string;konflik?:boolean;catatan?:string}}|null>(null)

  return (
    <div className="space-y-4 pb-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#111827]">Jadwal Mingguan</h2>
          <p className="text-xs text-[#6B7280] mt-0.5">14–20 Juli 2025</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-[#E5E7EB] rounded-lg overflow-hidden">
            {(['draft','published'] as const).map((s, i) => (
              <button
                key={s}
                onClick={() => setJadwalStatus(s)}
                className={`text-[11px] font-semibold px-3 py-2 cursor-pointer transition-colors min-h-[44px] sm:min-h-[36px] flex items-center gap-1.5 ${jadwalStatus === s ? 'bg-[#111827] text-white' : 'text-[#6B7280] hover:bg-[#F9FAFB]'} ${i > 0 ? 'border-l border-[#E5E7EB]' : ''}`}
              >
                {s === 'draft' ? <Icon d={I.minus} size={12} stroke={jadwalStatus === s ? '#fff' : C.textSub} /> : <Icon d={I.check} size={12} stroke={jadwalStatus === s ? '#fff' : C.textSub} />}
                {s === 'draft' ? 'Draft' : 'Published'}
              </button>
            ))}
          </div>
          <Btn variant="primary" className="w-full sm:w-auto">
            <Icon d={I.calendar} size={14} stroke="#fff" />
            Generate Jadwal Minggu Depan
          </Btn>
        </div>
      </div>

      {jadwalStatus === 'draft' && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-[#FEF9C3] border border-[#FDE68A] rounded-xl">
          <Icon d={I.alertTri} size={16} stroke={C.warnText} className="shrink-0" />
          <p className="text-xs sm:text-sm text-[#92400E] font-medium leading-snug">Jadwal ini masih draft — belum dikirim ke karyawan via WhatsApp.</p>
        </div>
      )}

      {/* ─── Mobile Schedule View (<640px) ─── */}
      <div className="block sm:hidden space-y-4">
        {/* Horizontal Day Selector */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x">
          {HARI.map((h, i) => {
            const isActive = activeDay === h
            const hasConflict = SHIFTS.some(s => (jadwalData[h]?.[s] ?? []).some(e => e.konflik))
            return (
              <button
                key={h}
                onClick={() => setActiveDay(h)}
                className={`flex flex-col items-center justify-center min-w-[58px] py-2 px-2.5 rounded-xl border cursor-pointer transition-all snap-start min-h-[52px] relative ${
                  isActive
                    ? 'bg-[#111827] text-white border-[#111827] shadow-xs'
                    : 'bg-white text-[#374151] border-[#E5E7EB] hover:bg-[#F9FAFB]'
                }`}
              >
                <span className={`text-[10px] font-semibold uppercase ${isActive ? 'text-white/70' : 'text-[#9CA3AF]'}`}>{h}</span>
                <span className="text-sm font-bold mt-0.5">{TGLS[i]}</span>
                {hasConflict && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#DC2626]" />
                )}
              </button>
            )
          })}
        </div>

        {/* Selected Day Shift Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-[#111827] uppercase tracking-wide">
              {activeDay}, {TGLS[HARI.indexOf(activeDay)]} Juli 2025
            </span>
            <span className="text-[11px] text-[#9CA3AF]">
              {(jadwalData[activeDay]?.pagi.length || 0) + (jadwalData[activeDay]?.sore.length || 0) + (jadwalData[activeDay]?.malam.length || 0)} Karyawan
            </span>
          </div>

          {SHIFTS.map(shift => {
            const entries = jadwalData[activeDay]?.[shift] ?? []
            return (
              <Card key={shift} className="p-4">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#F3F4F6]">
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md capitalize ${SHIFT_CLS[shift]}`}>
                      {shift}
                    </span>
                    <span className="text-xs text-[#9CA3AF] font-mono">{JAM[shift]}</span>
                  </div>
                  <span className="text-xs text-[#6B7280] font-medium">{entries.length} orang</span>
                </div>

                {entries.length === 0 ? (
                  <p className="text-xs text-[#9CA3AF] italic py-2 text-center">Tidak ada karyawan pada shift ini</p>
                ) : (
                  <div className="space-y-2">
                    {entries.map((item, ei) => (
                      <div
                        key={ei}
                        onClick={() => setSelected({ hari: activeDay, shift, item })}
                        className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer active:scale-[0.99] transition-all ${
                          item.konflik ? 'bg-[#FFF1F2] border-[#FECACA]' : 'bg-[#F9FAFB] border-[#E5E7EB] hover:border-[#D1D5DB]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Avatar ini={item.ini} size={32} idx={karyawanData.findIndex(k => k.ini === item.ini)} />
                          <div>
                            <p className="text-xs font-semibold text-[#111827]">{item.nama}</p>
                            <p className="text-[10px] text-[#6B7280]">{karyawanData.find(k => k.ini === item.ini)?.role}</p>
                          </div>
                        </div>
                        {item.konflik ? (
                          <Badge variant="danger">
                            <Icon d={I.alertTri} size={10} stroke="#DC2626" /> Konflik
                          </Badge>
                        ) : (
                          <span className="text-[11px] font-medium text-[#25D366] underline">Detail</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </div>

      {/* ─── Desktop Schedule Matrix (≥640px) ─── */}
      <div className="hidden sm:flex gap-4 items-start">
        <div className="flex-1 min-w-0 overflow-x-auto">
          <Card className="overflow-hidden min-w-[640px]">
            {/* Header row */}
            <div className="grid grid-cols-8 bg-[#F9FAFB] border-b border-[#E5E7EB]">
              <div className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide">Shift</div>
              {HARI.map((h, i) => (
                <div key={h} className="px-2 py-3 text-center border-l border-[#E5E7EB]">
                  <p className="text-[11px] font-semibold text-[#111827] uppercase">{h}</p>
                  <p className="text-[10px] text-[#9CA3AF] mt-0.5">{TGLS[i]} Jul</p>
                </div>
              ))}
            </div>
            {SHIFTS.map(shift => (
              <div key={shift} className="grid grid-cols-8 border-b border-[#E5E7EB] last:border-0">
                <div className="px-4 py-3 border-r border-[#E5E7EB] flex flex-col justify-center">
                  <p className="text-xs font-semibold text-[#111827] capitalize">{shift}</p>
                  <p className="text-[10px] text-[#9CA3AF] font-mono mt-0.5">{JAM[shift]}</p>
                </div>
                {HARI.map(hari => {
                  const entries = jadwalData[hari]?.[shift] ?? []
                  const hasKonflik = entries.some(e => e.konflik)
                  return (
                    <div key={hari} className={`px-1.5 py-2 border-l border-[#E5E7EB] min-h-[68px] ${hasKonflik ? 'bg-[#FFF1F2]' : 'hover:bg-[#F9FAFB]'} transition-colors`}>
                      <div className="flex flex-col gap-1">
                        {entries.length === 0
                          ? <span className="text-[#E5E7EB] text-center block mt-2 text-base leading-none select-none">–</span>
                          : entries.map((item, ei) => (
                            <button
                              key={ei}
                              onClick={() => setSelected({ hari, shift, item })}
                              className={`w-full text-left px-1.5 py-1 rounded-md text-[10px] font-semibold cursor-pointer hover:opacity-80 transition-opacity leading-snug ${
                                item.konflik ? 'bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]' : SHIFT_CLS[shift]
                              }`}
                            >
                              {item.konflik && <Icon d={I.alertTri} size={9} stroke="#DC2626" className="inline mr-0.5 mb-0.5" />}
                              {item.ini}
                            </button>
                          ))
                        }
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </Card>
        </div>

        {/* Desktop Detail Panel */}
        {selected && (
          <Card className="w-64 shrink-0 p-4 sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-[#111827]">Detail Shift</p>
              <button onClick={() => setSelected(null)} className="text-[#9CA3AF] hover:text-[#111827] cursor-pointer p-1">
                <Icon d={I.x} size={16} stroke="currentColor" />
              </button>
            </div>
            <div className="flex items-center gap-2.5 mb-4">
              <Avatar ini={selected.item.ini} size={36} idx={karyawanData.findIndex(k => k.ini === selected.item.ini)} />
              <div>
                <p className="text-sm font-semibold text-[#111827]">{selected.item.nama}</p>
                <p className="text-[11px] text-[#9CA3AF]">{karyawanData.find(k => k.ini === selected.item.ini)?.role}</p>
              </div>
            </div>
            <div className="space-y-2 bg-[#F9FAFB] rounded-lg p-3">
              {[
                ['Hari',  `${selected.hari}, ${TGLS[HARI.indexOf(selected.hari)]} Jul`],
                ['Shift', selected.shift],
                ['Jam',   JAM[selected.shift]],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-xs">
                  <span className="text-[#9CA3AF]">{k}</span>
                  <span className="font-semibold text-[#111827] capitalize font-mono">{v}</span>
                </div>
              ))}
            </div>
            {selected.item.konflik && (
              <div className="flex gap-2 mt-3 p-3 bg-[#FFF1F2] border border-[#FECACA] rounded-lg">
                <Icon d={I.alertTri} size={14} stroke="#DC2626" className="shrink-0 mt-0.5" />
                <p className="text-xs text-[#DC2626] leading-snug">{selected.item.catatan}</p>
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Mobile Bottom Sheet for Shift Detail */}
      <BottomSheet open={!!selected} onClose={() => setSelected(null)} title="Detail Shift Karyawan">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar ini={selected.item.ini} size={44} idx={karyawanData.findIndex(k => k.ini === selected.item.ini)} />
              <div>
                <p className="text-base font-bold text-[#111827]">{selected.item.nama}</p>
                <Badge variant="info">{karyawanData.find(k => k.ini === selected.item.ini)?.role}</Badge>
              </div>
            </div>
            <div className="space-y-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-3.5">
              {[
                ['Hari & Tanggal', `${selected.hari}, ${TGLS[HARI.indexOf(selected.hari)]} Juli 2025`],
                ['Kategori Shift', selected.shift.toUpperCase()],
                ['Jam Kerja', JAM[selected.shift]],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-center text-xs">
                  <span className="text-[#6B7280]">{k}</span>
                  <span className="font-semibold text-[#111827] font-mono">{v}</span>
                </div>
              ))}
            </div>
            {selected.item.konflik && (
              <div className="flex gap-2.5 p-3.5 bg-[#FFF1F2] border border-[#FECACA] rounded-xl">
                <Icon d={I.alertTri} size={16} stroke="#DC2626" className="shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#DC2626]">Peringatan Konflik</p>
                  <p className="text-xs text-[#DC2626] mt-0.5">{selected.item.catatan}</p>
                </div>
              </div>
            )}
            <Btn variant="outline" onClick={() => setSelected(null)} className="w-full">
              Tutup
            </Btn>
          </div>
        )}
      </BottomSheet>

      {/* Legend */}
      <div className="flex items-center gap-2.5 flex-wrap pt-2">
        <span className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wide">Legenda:</span>
        {([['pagi','Pagi'],['sore','Sore'],['malam','Malam']] as const).map(([k, label]) => (
          <span key={k} className={`text-[11px] font-semibold px-2.5 py-1 rounded-md ${SHIFT_CLS[k]}`}>{label}</span>
        ))}
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]">
          Konflik
        </span>
      </div>
    </div>
  )
}

// ─── Page: Karyawan ───────────────────────────────────────────────────────────

function KaryawanPage() {
  const [search,     setSearch]     = useState('')
  const [roleFilter, setRoleFilter] = useState('Semua')
  const [selected,   setSelected]   = useState<typeof karyawanData[0] | null>(null)

  const roles = ['Semua', ...Array.from(new Set(karyawanData.map(k => k.role)))]

  const filtered = karyawanData.filter(k =>
    (roleFilter === 'Semua' || k.role === roleFilter) &&
    k.nama.toLowerCase().includes(search.toLowerCase())
  )

  const roleBadge: Record<string, string> = {
    Barista: 'success', Kasir: 'info', Pelayan: 'neutral', Dapur: 'warning',
  }

  return (
    <div className="space-y-4 pb-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2">
            <Icon d={I.search} size={15} stroke={C.textMuted} />
          </span>
          <input
            type="text"
            placeholder="Cari nama karyawan..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white border border-[#E5E7EB] rounded-lg pl-9 pr-3 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] outline-none focus:ring-2 focus:ring-[#25D366]/20 focus:border-[#25D366] transition-all min-h-[44px]"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {roles.map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`text-[11px] font-semibold px-3 py-2 rounded-lg cursor-pointer transition-colors whitespace-nowrap min-h-[44px] flex items-center ${
                roleFilter === r ? 'bg-[#111827] text-white' : 'border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Mobile Cards View (<640px) ─── */}
      <div className="block sm:hidden space-y-2.5">
        {filtered.map((k, i) => (
          <Card
            key={k.id}
            onClick={() => setSelected(k)}
            className={`p-3.5 cursor-pointer transition-colors active:scale-[0.99] ${selected?.id === k.id ? 'bg-[#F0FDF4] border-[#25D366]' : ''}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar ini={k.ini} size={36} idx={i} />
                <div>
                  <p className="text-sm font-semibold text-[#111827]">{k.nama}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge variant={roleBadge[k.role] as any}>{k.role}</Badge>
                    <Badge variant={k.status === 'aktif' ? 'success' : 'warning'}>
                      {k.status === 'aktif' ? 'Aktif' : 'Cuti'}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono font-bold text-[#111827]">{k.jamMinggu > 0 ? `${k.jamMinggu}h` : '—'}</p>
                <p className="text-[10px] text-[#9CA3AF] mt-0.5">{formatRp(k.jamMinggu * k.rate)}</p>
              </div>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-sm text-[#9CA3AF]">Karyawan tidak ditemukan</p>
          </Card>
        )}
      </div>

      {/* ─── Desktop Table View (≥640px) ─── */}
      <div className="hidden sm:flex gap-4 items-start">
        <Card className="flex-1 min-w-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <thead>
                <tr>
                  <Th>Karyawan</Th>
                  <Th>Role</Th>
                  <Th right>Jam Minggu Ini</Th>
                  <Th>Status</Th>
                  <Th right>Telat Konfirmasi</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((k, i) => (
                  <tr
                    key={k.id}
                    onClick={() => setSelected(selected?.id === k.id ? null : k)}
                    className={`cursor-pointer transition-colors ${selected?.id === k.id ? 'bg-[#F0FDF4]' : 'hover:bg-[#F9FAFB]'}`}
                  >
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <Avatar ini={k.ini} size={28} idx={i} />
                        <span className="font-medium">{k.nama}</span>
                      </div>
                    </Td>
                    <Td>
                      <Badge variant={roleBadge[k.role] as any}>{k.role}</Badge>
                    </Td>
                    <Td right mono>{k.jamMinggu > 0 ? `${k.jamMinggu}h` : '—'}</Td>
                    <Td>
                      <Badge variant={k.status === 'aktif' ? 'success' : 'warning'}>
                        {k.status === 'aktif' ? 'Aktif' : 'Cuti'}
                      </Badge>
                    </Td>
                    <Td right>
                      {k.telat > 0
                        ? <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[10px] font-bold">{k.telat}</span>
                        : <span className="text-[#9CA3AF]">—</span>
                      }
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#F3F4F6]">
            <p className="text-[11px] text-[#9CA3AF]">Menampilkan {filtered.length} dari {karyawanData.length} karyawan</p>
            <div className="flex gap-1">
              {['‹','›'].map(t => (
                <button key={t} className="w-8 h-8 text-xs border border-[#E5E7EB] rounded-lg text-[#6B7280] hover:bg-[#F9FAFB] cursor-pointer flex items-center justify-center font-semibold">{t}</button>
              ))}
            </div>
          </div>
        </Card>

        {/* Desktop Profile Panel */}
        {selected && (
          <Card className="w-64 shrink-0 p-4 sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-[#111827]">Profil Karyawan</p>
              <button onClick={() => setSelected(null)} className="text-[#9CA3AF] hover:text-[#111827] cursor-pointer p-1">
                <Icon d={I.x} size={16} stroke="currentColor" />
              </button>
            </div>
            <div className="flex items-center gap-2.5 mb-4">
              <Avatar ini={selected.ini} size={40} idx={karyawanData.indexOf(selected)} />
              <div>
                <p className="text-sm font-semibold text-[#111827]">{selected.nama}</p>
                <Badge variant={roleBadge[selected.role] as any}>{selected.role}</Badge>
              </div>
            </div>
            <div className="space-y-2 bg-[#F9FAFB] rounded-lg p-3 mb-4">
              {[
                ['Status',         selected.status === 'aktif' ? 'Aktif' : 'Cuti'],
                ['Jam Minggu Ini', `${selected.jamMinggu} jam`],
                ['Estimasi Biaya', formatRp(selected.jamMinggu * selected.rate)],
                ['Rate per Jam',   `Rp ${selected.rate.toLocaleString('id-ID')}`],
                ['Bergabung',      selected.bergabung],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-xs">
                  <span className="text-[#9CA3AF]">{k}</span>
                  <span className="font-semibold text-[#111827]">{v}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide mb-2">Riwayat Request</p>
            {approvalLog.filter(a => a.ini === selected.ini).slice(0,3).map(a => (
              <div key={a.id} className="flex items-center justify-between py-1.5 border-b border-[#F3F4F6] last:border-0">
                <p className="text-xs text-[#6B7280]">{a.jenis}</p>
                <ApprovalBadge s={a.status} />
              </div>
            ))}
          </Card>
        )}
      </div>

      {/* Mobile Bottom Sheet Profile */}
      <BottomSheet open={!!selected} onClose={() => setSelected(null)} title="Profil Karyawan">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar ini={selected.ini} size={48} idx={karyawanData.indexOf(selected)} />
              <div>
                <h4 className="text-base font-bold text-[#111827]">{selected.nama}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant={roleBadge[selected.role] as any}>{selected.role}</Badge>
                  <Badge variant={selected.status === 'aktif' ? 'success' : 'warning'}>
                    {selected.status === 'aktif' ? 'Aktif' : 'Cuti'}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="space-y-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-3.5">
              {[
                ['Total Jam Minggu Ini', `${selected.jamMinggu} jam`],
                ['Estimasi Biaya Labor', formatRp(selected.jamMinggu * selected.rate)],
                ['Hourly Rate', `Rp ${selected.rate.toLocaleString('id-ID')}`],
                ['Tanggal Bergabung', selected.bergabung],
                ['Telat Konfirmasi WA', selected.telat > 0 ? `${selected.telat} kali` : 'Tidak ada'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-center text-xs">
                  <span className="text-[#6B7280]">{k}</span>
                  <span className="font-semibold text-[#111827] font-mono">{v}</span>
                </div>
              ))}
            </div>
            <Btn variant="outline" onClick={() => setSelected(null)} className="w-full">
              Tutup
            </Btn>
          </div>
        )}
      </BottomSheet>
    </div>
  )
}

// ─── Page: Laporan ────────────────────────────────────────────────────────────

function LaporanPage() {
  const [periode, setPeriode] = useState<'mingguan'|'bulanan'>('mingguan')
  const [sortBy,  setSortBy]  = useState<'nama'|'jam'|'biaya'>('biaya')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const withCost = karyawanData.map(k => ({ ...k, biaya: k.jamMinggu * k.rate }))
  const totalBiaya = withCost.reduce((s, k) => s + k.biaya, 0)
  const totalJam   = withCost.reduce((s, k) => s + k.jamMinggu, 0)

  const sorted = [...withCost].sort((a, b) => {
    const m = sortDir === 'desc' ? -1 : 1
    if (sortBy === 'nama') return m * a.nama.localeCompare(b.nama)
    if (sortBy === 'jam')  return m * (a.jamMinggu - b.jamMinggu)
    return m * (a.biaya - b.biaya)
  })

  function toggleSort(col: typeof sortBy) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('desc') }
  }

  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#111827]">Laporan Labor Cost</h2>
          <p className="text-xs text-[#6B7280] mt-0.5">Tren dan breakdown biaya karyawan</p>
        </div>
        <div className="flex border border-[#E5E7EB] rounded-lg overflow-hidden self-start">
          {(['mingguan','bulanan'] as const).map((p, i) => (
            <button
              key={p}
              onClick={() => setPeriode(p)}
              className={`text-[11px] font-semibold px-3 py-2 cursor-pointer capitalize transition-colors min-h-[44px] sm:min-h-[36px] flex items-center ${periode === p ? 'bg-[#111827] text-white' : 'text-[#6B7280] hover:bg-[#F9FAFB]'} ${i > 0 ? 'border-l border-[#E5E7EB]' : ''}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Line chart */}
      <Card className="p-4 sm:p-5">
        <SectionHeader
          title="Tren Labor Cost"
          sub={`8 ${periode === 'mingguan' ? 'minggu' : 'bulan'} terakhir`}
        />
        <ResponsiveContainer width="100%" height={210}>
          <LineChart data={laborMingguan}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="x" axisLine={false} tickLine={false} tick={{ fontSize:12, fill:C.textMuted, fontFamily:'Plus Jakarta Sans' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize:11, fill:C.textMuted, fontFamily:'DM Mono,monospace' }} tickFormatter={v => `${(v/1_000_000).toFixed(1)}jt`} />
            <Tooltip formatter={fmtTooltip} contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="v" name="Labor Cost" stroke={C.brand} strokeWidth={2.5} dot={{ r:3.5, fill:C.brand, strokeWidth:0 }} activeDot={{ r:6 }} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Breakdown per Karyawan */}
      <Card className="overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[#111827]">Breakdown per Karyawan</p>
            <p className="text-xs text-[#6B7280] mt-0.5">Ringkasan estimasi total biaya</p>
          </div>
          <div className="flex gap-3 text-xs text-[#6B7280] flex-wrap">
            <span>Total jam: <span className="font-mono font-bold text-[#111827]">{totalJam}h</span></span>
            <span>Total biaya: <span className="font-mono font-bold text-[#25D366]">{formatRp(totalBiaya)}</span></span>
          </div>
        </div>

        {/* Mobile Breakdown Cards (<640px) */}
        <div className="block sm:hidden divide-y divide-[#F3F4F6]">
          {sorted.map((k) => (
            <div key={k.id} className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar ini={k.ini} size={32} idx={karyawanData.indexOf(k)} />
                <div>
                  <p className="text-xs font-semibold text-[#111827]">{k.nama}</p>
                  <p className="text-[10px] text-[#6B7280]">{k.role} · {k.jamMinggu} jam</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono font-bold text-[#111827]">{formatRp(k.biaya)}</p>
                <p className="text-[10px] text-[#9CA3AF]">Rp {k.rate.toLocaleString('id-ID')}/h</p>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Breakdown Table (≥640px) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr>
                <Th onClick={() => toggleSort('nama')} sorted={sortBy === 'nama' ? sortDir : undefined}>Nama</Th>
                <Th>Role</Th>
                <Th right onClick={() => toggleSort('jam')} sorted={sortBy === 'jam' ? sortDir : undefined}>Jam</Th>
                <Th right>Rate / Jam</Th>
                <Th right onClick={() => toggleSort('biaya')} sorted={sortBy === 'biaya' ? sortDir : undefined}>Estimasi Biaya</Th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((k) => (
                <tr key={k.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <Avatar ini={k.ini} size={28} idx={karyawanData.indexOf(k)} />
                      <span className="font-medium">{k.nama}</span>
                    </div>
                  </Td>
                  <Td><Badge variant={({Barista:'success',Kasir:'info',Pelayan:'neutral',Dapur:'warning'}[k.role] ?? 'neutral') as any}>{k.role}</Badge></Td>
                  <Td right mono>{k.jamMinggu}h</Td>
                  <Td right mono muted>Rp {k.rate.toLocaleString('id-ID')}</Td>
                  <Td right><span className="font-mono font-semibold">{formatRp(k.biaya)}</span></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 sm:px-5 py-3 bg-[#F9FAFB] border-t border-[#E5E7EB]">
          <p className="text-[11px] text-[#9CA3AF]">
            Estimasi berbasis jam kerja terjadwal × rate per jam. Belum termasuk potongan, pajak, BPJS, lembur, atau bonus.
          </p>
        </div>
      </Card>
    </div>
  )
}

// ─── Page: Approval ───────────────────────────────────────────────────────────

function ApprovalPage() {
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus | 'semua'>('semua')
  const [search, setSearch] = useState('')
  const [logState, setLogState] = useState(approvalLog)

  const filtered = logState.filter(a =>
    (statusFilter === 'semua' || a.status === statusFilter) &&
    a.nama.toLowerCase().includes(search.toLowerCase())
  )

  const counts = {
    semua:    logState.length,
    pending:  logState.filter(a => a.status === 'pending').length,
    approved: logState.filter(a => a.status === 'approved').length,
    rejected: logState.filter(a => a.status === 'rejected').length,
  }

  function handleAction(id: number, decision: ApprovalStatus) {
    setLogState(items => items.map(item => item.id === id ? { ...item, status: decision, diproses: 'Owner', waktu: 'Baru saja' } : item))
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2">
            <Icon d={I.search} size={15} stroke={C.textMuted} />
          </span>
          <input
            type="text"
            placeholder="Cari nama karyawan..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white border border-[#E5E7EB] rounded-lg pl-9 pr-3 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] outline-none focus:ring-2 focus:ring-[#25D366]/20 focus:border-[#25D366] transition-all min-h-[44px]"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {([
            { key:'semua',    label:'Semua' },
            { key:'pending',  label:'Menunggu' },
            { key:'approved', label:'Disetujui' },
            { key:'rejected', label:'Ditolak' },
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`text-[11px] font-semibold px-3 py-2 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap min-h-[44px] ${
                statusFilter === key ? 'bg-[#111827] text-white' : 'border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB]'
              }`}
            >
              {label}
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${statusFilter === key ? 'bg-white/20 text-white' : 'bg-[#F3F4F6] text-[#6B7280]'}`}>
                {counts[key]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ─── Mobile Approval Cards (<640px) ─── */}
      <div className="block sm:hidden space-y-2.5">
        {filtered.map(a => (
          <Card key={a.id} className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Avatar ini={a.ini} size={32} idx={karyawanData.findIndex(k => k.ini === a.ini)} />
                <div>
                  <p className="text-xs font-bold text-[#111827]">{a.nama}</p>
                  <p className="text-[10px] text-[#9CA3AF]">{a.tgl}</p>
                </div>
              </div>
              <ApprovalBadge s={a.status} />
            </div>
            <div className="bg-[#F9FAFB] p-2.5 rounded-lg flex justify-between items-center text-xs">
              <span className="text-[#6B7280]">Jenis Permohonan:</span>
              <span className="font-semibold text-[#111827]">{a.jenis}</span>
            </div>
            {a.status === 'pending' ? (
              <div className="flex gap-2 pt-1">
                <Btn variant="primary" onClick={() => handleAction(a.id, 'approved')} className="flex-1">
                  Setujui
                </Btn>
                <Btn variant="outline" onClick={() => handleAction(a.id, 'rejected')} className="flex-1">
                  Tolak
                </Btn>
              </div>
            ) : (
              <div className="text-[11px] text-[#9CA3AF] flex justify-between pt-1">
                <span>Diproses oleh: {a.diproses}</span>
                <span>{a.waktu}</span>
              </div>
            )}
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-sm text-[#9CA3AF]">Tidak ada data permohonan</p>
          </Card>
        )}
      </div>

      {/* ─── Desktop Approval Table (≥640px) ─── */}
      <Card className="hidden sm:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                <Th>Tanggal</Th>
                <Th>Karyawan</Th>
                <Th>Jenis</Th>
                <Th>Status</Th>
                <Th>Diproses Oleh</Th>
                <Th>Waktu Proses</Th>
                <Th right>Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <Td mono muted>{a.tgl}</Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar ini={a.ini} size={24} idx={karyawanData.findIndex(k => k.ini === a.ini)} />
                      <span className="font-medium">{a.nama}</span>
                    </div>
                  </Td>
                  <Td muted>{a.jenis}</Td>
                  <Td><ApprovalBadge s={a.status} /></Td>
                  <Td muted>{a.diproses}</Td>
                  <Td mono muted>{a.waktu}</Td>
                  <Td right>
                    {a.status === 'pending' ? (
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => handleAction(a.id, 'approved')} className="text-[11px] font-semibold px-2 py-1 bg-[#25D366] text-white rounded hover:bg-[#16A34A] cursor-pointer">
                          Setujui
                        </button>
                        <button onClick={() => handleAction(a.id, 'rejected')} className="text-[11px] font-semibold px-2 py-1 border border-[#E5E7EB] text-[#374151] rounded hover:bg-[#F9FAFB] cursor-pointer">
                          Tolak
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-[#9CA3AF]">—</span>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="flex items-center gap-3 p-4 border border-[#E5E7EB] rounded-xl bg-[#F0FDF4]">
        <div className="w-9 h-9 rounded-lg bg-[#25D366] flex items-center justify-center shrink-0">
          <Icon d={I.whatsapp} size={18} stroke="none" className="[&>path]:fill-white" />
        </div>
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#16A34A]">Approval cepat via WhatsApp</p>
          <p className="text-[11px] sm:text-xs text-[#6B7280] mt-0.5">
            Balas dengan <code className="bg-white border border-[#E5E7EB] px-1.5 py-0.5 rounded text-[11px] font-mono">SETUJU</code> atau <code className="bg-white border border-[#E5E7EB] px-1.5 py-0.5 rounded text-[11px] font-mono">TOLAK</code> di WhatsApp Jadwal.ai
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Desktop Header Nav Dropdown ──────────────────────────────────────────────

function NavDropdown({ page, pending, onSelect }: { page: Page; pending: number; onSelect: (p: Page) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const pageIcons: Record<Page, any> = {
    overview: I.home, jadwal: I.calendar, karyawan: I.users,
    laporan: I.chart, approval: I.checkCircle,
  }
  const active = NAV_ITEMS.find(n => n.key === page)!

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold cursor-pointer transition-colors min-h-[40px] ${
          open ? 'bg-[#F0FDF4] border-[#25D366] text-[#16A34A]' : 'bg-white border-[#E5E7EB] text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F9FAFB]'
        }`}
      >
        <Icon d={pageIcons[page]} size={15} stroke={open ? '#16A34A' : C.text} />
        <span>{active.label}</span>
        {pending > 0 && page !== 'approval' && (
          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
        )}
        <Icon d={I.chevDown} size={14} stroke={open ? '#16A34A' : C.textSub} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Panel */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 top-[calc(100%+6px)] w-64 bg-white border border-[#E5E7EB] rounded-xl shadow-lg z-50 overflow-hidden transition-all duration-150 origin-top ${
          open ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <div className="p-1.5">
          {NAV_ITEMS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => { onSelect(key); setOpen(false) }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm cursor-pointer transition-colors text-left min-h-[44px] ${
                page === key ? 'bg-[#F0FDF4] text-[#16A34A] font-semibold' : 'text-[#374151] font-medium hover:bg-[#F9FAFB]'
              }`}
            >
              <Icon d={pageIcons[key]} size={15} stroke={page === key ? '#16A34A' : C.textSub} />
              <span className="flex-1">{label}</span>
              {key === 'approval' && pending > 0 && (
                <Badge variant="warning">{pending}</Badge>
              )}
              {page === key && (
                <Icon d={I.check} size={13} stroke="#16A34A" />
              )}
            </button>
          ))}
        </div>
        <div className="mx-2 mb-2 flex items-center gap-2 px-3 py-2 bg-[#F0FDF4] rounded-lg border border-[#BBF7D0]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-pulse shrink-0" />
          <span className="text-[11px] font-semibold text-[#16A34A]">WhatsApp Bot Aktif</span>
        </div>
      </div>
    </div>
  )
}

// ─── Mobile Bottom Navigation Bar ─────────────────────────────────────────────

function BottomNav({ page, pending, onSelect }: { page: Page; pending: number; onSelect: (p: Page) => void }) {
  const pageIcons: Record<Page, any> = {
    overview: I.home,
    jadwal: I.calendar,
    karyawan: I.users,
    laporan: I.chart,
    approval: I.checkCircle,
  }

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E5E7EB] shadow-[0_-2px_12px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom,0px)]">
      <div className="grid grid-cols-5 h-16">
        {NAV_ITEMS.map(({ key, label }) => {
          const isActive = page === key
          return (
            <button
              key={key}
              onClick={() => onSelect(key)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer transition-colors relative ${
                isActive ? 'text-[#16A34A] font-bold' : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <div className="relative">
                <Icon d={pageIcons[key]} size={20} stroke={isActive ? '#16A34A' : '#6B7280'} />
                {key === 'approval' && pending > 0 && (
                  <span className="absolute -top-1 -right-2 bg-[#F59E0B] text-white text-[9px] font-bold px-1 py-0.2 rounded-full min-w-[14px] text-center">
                    {pending}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight leading-none">{label.split(' ')[0]}</span>
              {isActive && (
                <span className="absolute bottom-0 w-8 h-0.5 bg-[#25D366] rounded-full" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

// ─── Notif dropdown ───────────────────────────────────────────────────────────

interface NotifItem {
  id: number
  pesan: string
  waktu: string
  dibaca: boolean
  icon: string | readonly string[]
  quickAction?: boolean
}

const NOTIF_INIT: NotifItem[] = [
  { id:1, pesan:'Sari Wulandari mengajukan cuti — 22 Juli 2025', waktu:'2 jam lalu', dibaca:false, icon:I.calendar, quickAction:true },
  { id:2, pesan:'Jadwal minggu depan (21–27 Jul) sudah dipublikasikan', waktu:'4 jam lalu', dibaca:false, icon:I.checkCircle },
  { id:3, pesan:'Budi Santoso & Andi Kusuma mengajukan tukar shift — Sabtu 19 Jul', waktu:'5 jam lalu', dibaca:true, icon:I.refreshCw, quickAction:true },
  { id:4, pesan:'Reminder: 3 karyawan shift pagi besok (18 Jul)', waktu:'Kemarin', dibaca:true, icon:I.clock },
  { id:5, pesan:'Andi Kusuma mengajukan cuti — 20 Juli 2025', waktu:'Kemarin', dibaca:true, icon:I.calendar, quickAction:true },
]

function NotifDropdown({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [notifs, setNotifs] = useState<NotifItem[]>(NOTIF_INIT)
  const [quickDone, setQuickDone] = useState<Record<number, 'approved'|'rejected'|null>>({})
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, onClose])

  const unread = notifs.filter(n => !n.dibaca).length

  function markAllRead() {
    setNotifs(ns => ns.map(n => ({ ...n, dibaca: true })))
  }

  function handleQuick(id: number, decision: 'approved' | 'rejected') {
    setQuickDone(q => ({ ...q, [id]: decision }))
    setNotifs(ns => ns.map(n => n.id === id ? { ...n, dibaca: true } : n))
  }

  return (
    <div ref={ref} className="relative">
      <div
        className={`absolute right-0 top-[calc(100%+8px)] w-[calc(100vw-32px)] max-w-sm sm:w-96 bg-white border border-[#E5E7EB] rounded-xl shadow-lg z-50 flex flex-col overflow-hidden transition-all duration-200 origin-top-right ${
          open ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
        }`}
        style={{ maxHeight: 480 }}
      >
        {/* Panel header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E7EB] shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#111827]">Notifikasi</span>
            {unread > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#F0FDF4] text-[#16A34A] text-[10px] font-bold">{unread}</span>
            )}
          </div>
          {unread > 0 && (
            <button
              onClick={markAllRead}
              className="text-[11px] font-semibold text-[#25D366] hover:text-[#16A34A] cursor-pointer transition-colors"
            >
              Tandai semua dibaca
            </button>
          )}
        </div>

        {/* List */}
        {notifs.length > 0 ? (
          <div className="overflow-y-auto flex-1">
            {notifs.map((n) => {
              const done = quickDone[n.id]
              return (
                <div
                  key={n.id}
                  className={`flex gap-3 px-4 py-3 border-b border-[#F3F4F6] last:border-0 transition-colors ${
                    !n.dibaca ? 'bg-[#F0FDF4] hover:bg-[#E8FDF0]' : 'bg-white hover:bg-[#F9FAFB]'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${!n.dibaca ? 'bg-[#25D366]' : 'bg-transparent'}`} />
                    <div className="w-7 h-7 rounded-lg bg-[#F3F4F6] flex items-center justify-center">
                      <Icon d={n.icon} size={14} stroke={!n.dibaca ? C.brandDark : C.textSub} />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`text-xs sm:text-sm leading-snug ${n.dibaca ? 'text-[#6B7280]' : 'text-[#111827]'}`}>{n.pesan}</p>
                    <p className="text-[11px] text-[#9CA3AF] mt-1">{n.waktu}</p>

                    {n.quickAction && !done && (
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleQuick(n.id, 'approved')}
                          className="text-[11px] font-semibold px-3 py-1.5 bg-[#25D366] text-white rounded-lg hover:bg-[#16A34A] cursor-pointer transition-colors"
                        >
                          Setujui
                        </button>
                        <button
                          onClick={() => handleQuick(n.id, 'rejected')}
                          className="text-[11px] font-semibold px-3 py-1.5 border border-[#E5E7EB] text-[#374151] rounded-lg hover:bg-[#F9FAFB] cursor-pointer transition-colors"
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                    {n.quickAction && done && (
                      <div className="mt-2">
                        <Badge variant={done === 'approved' ? 'success' : 'danger'}>
                          {done === 'approved' ? <><Icon d={I.check} size={10} stroke="#16A34A" /> Disetujui</> : <><Icon d={I.x} size={10} stroke="#DC2626" /> Ditolak</>}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 px-4">
            <div className="w-12 h-12 flex items-center justify-center mb-3">
              <Icon d={I.bellOff} size={40} stroke="#D1D5DB" />
            </div>
            <p className="text-sm text-[#9CA3AF] text-center">Belum ada notifikasi baru</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Account dropdown ─────────────────────────────────────────────────────────

function AccountDropdown({ open, onClose, goTo }: { open: boolean; onClose: () => void; goTo: (p: Page) => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, onClose])

  const menuItems: { icon: string | readonly string[]; label: string; action?: () => void }[] = [
    { icon: I.user,       label: 'Profil Saya' },
    { icon: I.building,   label: 'Pengaturan Toko' },
    { icon: I.users,      label: 'Kelola Karyawan', action: () => { goTo('karyawan'); onClose() } },
    { icon: I.helpCircle, label: 'Bantuan' },
  ]

  return (
    <div ref={ref} className="relative">
      <div
        className={`absolute right-0 top-[calc(100%+8px)] w-[calc(100vw-32px)] max-w-xs sm:w-60 bg-white border border-[#E5E7EB] rounded-xl shadow-lg z-50 overflow-hidden transition-all duration-200 origin-top-right ${
          open ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3 px-4 py-4 border-b border-[#E5E7EB]">
          <div className="w-10 h-10 bg-[#F97316] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
            BS
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#111827] leading-tight">{OWNER_NAME}</p>
            <p className="text-[11px] text-[#9CA3AF] mt-0.5">{STORE_NAME}</p>
          </div>
        </div>

        <div className="p-1.5">
          {menuItems.map(({ icon, label, action }) => (
            <button
              key={label}
              onClick={action ?? onClose}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#374151] hover:bg-[#F9FAFB] cursor-pointer transition-colors text-left min-h-[44px] sm:min-h-[36px]"
            >
              <Icon d={icon} size={16} stroke={C.textSub} />
              {label}
            </button>
          ))}

          <div className="my-1.5 border-t border-[#E5E7EB]" />

          <button className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer transition-colors text-left min-h-[44px] sm:min-h-[36px]">
            <Icon d={I.logOut} size={16} stroke="#DC2626" />
            Keluar
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Root Application ─────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>('overview')
  const [notifOpen, setNotifOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const pending = approvalLog.filter(a => a.status === 'pending').length
  const unreadCount = NOTIF_INIT.filter(n => !n.dibaca).length

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans pb-16 sm:pb-0">

      {/* Top Header */}
      <header className="h-14 bg-white border-b border-[#E5E7EB] sticky top-0 z-40 shrink-0">
        <div className="h-full max-w-screen-xl mx-auto px-4 sm:px-6 flex items-center justify-between sm:grid sm:grid-cols-3">

          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#25D366] rounded-lg flex items-center justify-center shadow-xs">
              <Icon d={I.calendar} size={16} stroke="#fff" />
            </div>
            <span className="font-bold text-[#111827] text-base tracking-tight">
              Jadwal<span className="text-[#25D366]">.ai</span>
            </span>
          </div>

          {/* Desktop Navigation Dropdown */}
          <div className="hidden sm:flex justify-center">
            <NavDropdown page={page} pending={pending} onSelect={setPage} />
          </div>

          {/* Right Controls */}
          <div className="flex items-center justify-end gap-2.5">
            <div className="relative">
              <button
                onClick={() => { setNotifOpen(!notifOpen); setAccountOpen(false); }}
                className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[#F3F4F6] active:bg-[#E5E7EB] transition-colors cursor-pointer min-h-[44px] sm:min-h-[36px]"
              >
                <Icon d={I.bell} size={17} stroke={C.textSub} />
                {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#F59E0B] rounded-full ring-2 ring-white" />}
              </button>
              <NotifDropdown open={notifOpen} onClose={() => { setNotifOpen(false); setAccountOpen(false); }} />
            </div>

            <div className="hidden md:block text-right">
              <p className="text-xs font-semibold text-[#111827] leading-tight">{OWNER_NAME}</p>
              <p className="text-[10px] text-[#9CA3AF]">{STORE_NAME}</p>
            </div>

            <div className="relative">
              <div
                onClick={() => { setAccountOpen(!accountOpen); setNotifOpen(false); }}
                className="w-9 h-9 bg-[#F97316] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 cursor-pointer shadow-xs active:scale-95 transition-transform"
              >
                BS
              </div>
              <AccountDropdown open={accountOpen} onClose={() => { setNotifOpen(false); setAccountOpen(false); }} goTo={setPage} />
            </div>
          </div>

        </div>
      </header>

      {/* Mobile Page Title Bar */}
      <div className="border-b border-[#E5E7EB] bg-white shadow-2xs">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-3">
          <p className="text-[10px] sm:text-[11px] text-[#9CA3AF] tracking-wide">{STORE_NAME} · {TODAY}</p>
          <h1 className="text-base sm:text-lg font-bold text-[#111827] leading-snug mt-0.5">
            {NAV_ITEMS.find(n => n.key === page)?.label}
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        <div className="max-w-screen-xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6">
          {page === 'overview' && <OverviewPage goTo={setPage} />}
          {page === 'jadwal'   && <JadwalPage />}
          {page === 'karyawan' && <KaryawanPage />}
          {page === 'laporan'  && <LaporanPage />}
          {page === 'approval' && <ApprovalPage />}
        </div>
      </main>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <BottomNav page={page} pending={pending} onSelect={setPage} />

    </div>
  )
}
