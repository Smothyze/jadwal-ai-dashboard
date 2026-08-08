import { useState, useEffect, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from 'recharts'
import { Badge } from '@/components/shared/badge'
import { 
  useJadwalState, 
  Page, 
  ShiftType, 
  ApprovalStatus, 
  Karyawan, 
  ApprovalItem, 
  RoleType 
} from '@/lib/state'
import { WhatsAppSimulator } from '@/components/whatsapp-simulator'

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

// ─── Constants ───────────────────────────────────────────────────────────────

export const STORE_NAME = 'Kopi Nusantara'
export const OWNER_NAME = 'Budi Santoso'
const TODAY      = 'Selasa, 15 Juli 1945'

const NAV_ITEMS: { key: Page; label: string }[] = [
  { key:'overview',  label:'Overview' },
  { key:'jadwal',    label:'Jadwal' },
  { key:'karyawan',  label:'Karyawan' },
  { key:'laporan',   label:'Laporan & Payroll' },
  { key:'approval',  label:'Riwayat Approval' },
]

// ─── SVG Icons ────────────────────────────────────────────────────────────────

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
  plus:       'M12 5v14M5 12h14',
  trash:      ['M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6'],
  edit:       ['M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 113 3L12 15l-4 1 1-4z'],
  printer:    ['M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z'],
  download:   ['M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3'],
} as const

// ─── Helpers ─────────────────────────────────────────────────────────────────

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

function formatRp(n: number, decimals = 2) {
  if (n >= 1_000_000) {
    const val = n / 1_000_000
    return `Rp ${val.toFixed(decimals).replace('.', ',')} jt`
  }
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

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-[#E5E7EB] rounded-lg ${className}`}>
      {children}
    </div>
  )
}

function SectionHeader({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        <h2 className="text-sm font-semibold text-[#111827]">{title}</h2>
        {sub && <p className="text-xs text-[#6B7280] mt-0.5">{sub}</p>}
      </div>
      {action}
    </div>
  )
}

function Btn({ children, variant = 'primary', onClick, className = '', type = 'button', disabled = false }: {
  children: React.ReactNode
  variant?: 'primary' | 'outline' | 'ghost' | 'danger'
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  const base = 'inline-flex items-center gap-1.5 text-xs font-semibold rounded-md px-3 py-2 cursor-pointer transition-colors duration-100 disabled:opacity-50 disabled:cursor-not-allowed'
  const map = {
    primary: 'bg-[#25D366] text-white hover:bg-[#16A34A]',
    outline: 'border border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]',
    ghost:   'text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]',
    danger:  'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100',
  }
  return <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${map[variant]} ${className}`}>{children}</button>
}

function Th({ children, right = false, onClick, sorted }: { children: React.ReactNode; right?: boolean; onClick?: () => void; sorted?: SortDir }) {
  type SortDir = 'asc' | 'desc'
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

type SortDir = 'asc' | 'desc'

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

const tooltipStyle = { borderRadius:8, border:`1px solid ${C.border}`, fontSize:12, fontFamily:'Plus Jakarta Sans,sans-serif', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }

function fmtTooltip(v: number) { return [formatRp(v), 'Biaya'] as [string, string] }

// ─── Page: Overview ───────────────────────────────────────────────────────────

function OverviewPage({ goTo }: { goTo: (p: Page) => void }) {
  const { karyawan, dailyLabor, approvalLog, aktivitas } = useJadwalState()
  const [chartTab, setChartTab] = useState<'both' | 'ini'>('ini')

  // Calculate actual costs based on dynamic karyawan
  const totalBiaya = karyawan.reduce((s, k) => s + (k.jamMinggu * k.rate), 0)
  const totalJam   = karyawan.reduce((s, k) => s + k.jamMinggu, 0)
  const pending    = approvalLog.filter(a => a.status === 'pending').length

  const biayaLalu  = dailyLabor.reduce((s, d) => s + d.mingguLalu, 0)
  const pctBiaya   = biayaLalu > 0 ? Math.round(((totalBiaya - biayaLalu) / biayaLalu) * 100) : 0

  return (
    <div className="space-y-6 animate-[fadeIn_0.2s_ease-out]">
      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: 'Labor Cost Minggu Ini (Est)',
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
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide">{label}</p>
              <div className="w-7 h-7 rounded-md bg-[#F3F4F6] flex items-center justify-center">
                <Icon d={icon} size={14} stroke={C.textSub} />
              </div>
            </div>
            <p className="text-2xl font-bold text-[#111827] leading-none mb-2">{value}</p>
            <div className="flex items-center gap-1.5">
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
        <Card className="lg:col-span-3 p-5">
          <SectionHeader
            title="Labor Cost per Hari"
            sub="Estimasi biaya harian minggu ini (Rp)"
            action={
              <div className="flex border border-[#E5E7EB] rounded-md overflow-hidden">
                {(['ini','both'] as const).map((t, i) => (
                  <button
                    key={t}
                    onClick={() => setChartTab(t)}
                    className={`text-[11px] font-semibold px-3 py-1.5 cursor-pointer transition-colors ${chartTab === t ? 'bg-[#111827] text-white' : 'text-[#6B7280] hover:bg-[#F9FAFB]'} ${i > 0 ? 'border-l border-[#E5E7EB]' : ''}`}
                  >
                    {t === 'ini' ? 'Minggu Ini' : 'Perbandingan'}
                  </button>
                ))}
              </div>
            }
          />
          <ResponsiveContainer width="100%" height={196}>
            <BarChart data={dailyLabor} barSize={chartTab === 'both' ? 14 : 26} barGap={4}>
              <CartesianGrid vertical={false} stroke="#F3F4F6" />
              <XAxis dataKey="hari" axisLine={false} tickLine={false} tick={{ fontSize:12, fill:C.textMuted, fontFamily:'Plus Jakarta Sans' }} />
              <YAxis hide />
              <Tooltip formatter={fmtTooltip} contentStyle={tooltipStyle} cursor={{ fill:'#F9FAFB' }} />
              {/* Scale mingguIni to map closer to current karyawan size if it changed */}
              <Bar dataKey="mingguIni" name="Minggu Ini"  fill={C.brand}    radius={[4,4,0,0]} />
              {chartTab === 'both' && <Bar dataKey="mingguLalu" name="Minggu Lalu" fill="#E5E7EB" radius={[4,4,0,0]} />}
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Aktivitas */}
        <Card className="lg:col-span-2 p-5">
          <SectionHeader
            title="Aktivitas Terbaru"
            sub="Log terbaru sistem & karyawan"
            action={
              <button onClick={() => goTo('approval')} className="text-[11px] font-semibold text-[#25D366] hover:underline cursor-pointer flex items-center gap-0.5">
                Semua <Icon d={I.arrowRight} size={12} stroke="#25D366" />
              </button>
            }
          />
          <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
            {aktivitas.map(item => {
              const iconMap = { request: I.bell, info: I.info, warning: I.alertTri }
              const colorMap = { request: C.brand, info: C.blueText, warning: C.warnText }
              return (
                <div key={item.id} className="flex gap-3">
                  <div className="w-7 h-7 rounded-md bg-[#F3F4F6] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon d={iconMap[item.type]} size={13} stroke={colorMap[item.type]} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#111827] leading-snug">{item.pesan}</p>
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
  const { karyawan, jadwal, assignShift, unassignShift, triggerAiGenerate } = useJadwalState()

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
  const [selected, setSelected] = useState<{hari:string; shift:ShiftType; item:any} | null>(null)
  
  // States for AI loader
  const [isAiGenerating, setIsAiGenerating] = useState(false)
  const [aiStep, setAiStep] = useState(0)

  // States for scheduling edits
  const [addStaffOpen, setAddStaffOpen] = useState(false)
  const [selectedAddIni, setSelectedAddIni] = useState('')

  const handleAiScheduler = async () => {
    setIsAiGenerating(true)
    setAiStep(1)
    
    // Cycle through visual steps
    const timer1 = setTimeout(() => setAiStep(2), 500)
    const timer2 = setTimeout(() => setAiStep(3), 1000)
    const timer3 = setTimeout(() => setAiStep(4), 1600)
    
    await triggerAiGenerate()
    
    clearTimeout(timer1)
    clearTimeout(timer2)
    clearTimeout(timer3)
    setIsAiGenerating(false)
    setJadwalStatus('draft') // Put as draft first
  }

  // Active employees to assign
  const activeKaryawan = karyawan.filter(k => k.status === 'aktif')

  return (
    <div className="space-y-4 animate-[fadeIn_0.2s_ease-out] relative">
      
      {/* AI Schedule Generating Overlay Screen */}
      {isAiGenerating && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 transition-opacity duration-300">
          <div className="bg-white rounded-xl p-8 max-w-sm w-full mx-4 shadow-2xl flex flex-col items-center">
            {/* Spinning Green Loading Ring */}
            <div className="w-16 h-16 border-4 border-[#25D366]/20 border-t-[#25D366] rounded-full animate-spin mb-6"></div>
            
            <h3 className="font-bold text-base text-gray-900 mb-4 text-center">AI Staff Scheduler</h3>
            
            <div className="w-full space-y-3.5 text-xs">
              {[
                'Menganalisis traffic penjualan POS (Airon)...',
                'Menentukan kebutuhan staf optimal per hari...',
                'Meminimalkan konflik jadwal & over-time...',
                'Mendistribusikan draft jadwal baru...'
              ].map((step, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    aiStep > idx 
                      ? 'bg-[#E8FBF0] text-[#16A34A]' 
                      : aiStep === idx + 1
                        ? 'bg-[#FEF9C3] text-[#CA8A04] animate-pulse'
                        : 'bg-gray-100 text-gray-400'
                  }`}>
                    {aiStep > idx ? '✓' : idx + 1}
                  </div>
                  <span className={`font-medium ${
                    aiStep > idx 
                      ? 'text-gray-900' 
                      : aiStep === idx + 1
                        ? 'text-[#CA8A04] font-semibold'
                        : 'text-gray-400'
                  }`}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#111827]">Jadwal Mingguan</h2>
          <p className="text-xs text-[#6B7280] mt-0.5">14–20 Juli 2025</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex border border-[#E5E7EB] rounded-md overflow-hidden bg-white">
            {(['draft','published'] as const).map((s, i) => (
              <button
                key={s}
                onClick={() => setJadwalStatus(s)}
                className={`text-[11px] font-semibold px-3 py-2 cursor-pointer transition-colors flex items-center gap-1.5 ${jadwalStatus === s ? 'bg-[#111827] text-white' : 'text-[#6B7280] hover:bg-[#F9FAFB]'} ${i > 0 ? 'border-l border-[#E5E7EB]' : ''}`}
              >
                {s === 'draft' ? <Icon d={I.minus} size={12} stroke={jadwalStatus === s ? '#fff' : C.textSub} /> : <Icon d={I.check} size={12} stroke={jadwalStatus === s ? '#fff' : C.textSub} />}
                {s === 'draft' ? 'Draft' : 'Published'}
              </button>
            ))}
          </div>
          <Btn onClick={handleAiScheduler} variant="primary">
            <Icon d={I.refreshCw} size={13} stroke="#fff" className="animate-spin-slow" />
            AI Auto-Schedule
          </Btn>
        </div>
      </div>

      {jadwalStatus === 'draft' && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-[#FEF9C3] border border-[#FDE68A] rounded-lg">
          <Icon d={I.alertTri} size={15} stroke={C.warnText} />
          <p className="text-sm text-[#92400E] font-medium">Jadwal ini masih draft — belum dikirim ke karyawan via WhatsApp.</p>
        </div>
      )}

      <div className="flex gap-4 items-start">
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
            
            {/* Shifts list */}
            {SHIFTS.map(shift => (
              <div key={shift} className="grid grid-cols-8 border-b border-[#E5E7EB] last:border-0">
                <div className="px-4 py-3 border-r border-[#E5E7EB] flex flex-col justify-center bg-gray-50/50">
                  <p className="text-xs font-semibold text-[#111827] capitalize">{shift}</p>
                  <p className="text-[10px] text-[#9CA3AF] font-mono mt-0.5">{JAM[shift]}</p>
                </div>
                {HARI.map(hari => {
                  const entries = jadwal[hari]?.[shift] ?? []
                  const hasKonflik = entries.some(e => e.konflik)
                  return (
                    <div key={hari} className={`px-1.5 py-2 border-l border-[#E5E7EB] min-h-[72px] ${hasKonflik ? 'bg-[#FFF1F2]' : 'hover:bg-[#F9FAFB]'} transition-colors`}>
                      <div className="flex flex-col gap-1 h-full">
                        {entries.map((item, ei) => (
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
                        ))}
                        {/* Quick Empty Cell Plus Icon for inline assignment */}
                        <button
                          onClick={() => {
                            setSelected({ hari, shift, item: null })
                            setAddStaffOpen(true)
                          }}
                          className="mt-auto w-full border border-dashed border-gray-200 hover:border-gray-400 hover:bg-white text-gray-400 text-center py-0.5 rounded text-[10px] flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                        >
                          + Tambah
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </Card>
        </div>

        {/* Dynamic Detail & CRUD Shift Panel */}
        {selected && (
          <Card className="w-60 shrink-0 p-4 sticky top-4 animate-[slideIn_0.2s_ease-out]">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-[#111827]">Kelola Shift</p>
              <button onClick={() => { setSelected(null); setAddStaffOpen(false); }} className="text-[#9CA3AF] hover:text-[#111827] cursor-pointer">
                <Icon d={I.x} size={16} stroke="currentColor" />
              </button>
            </div>

            <div className="space-y-2 bg-[#F9FAFB] rounded-md p-3 mb-4">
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

            {selected.item ? (
              // Option to remove staff currently on shift
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <Avatar ini={selected.item.ini} size={36} idx={karyawan.findIndex(k => k.ini === selected.item.ini)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#111827] truncate">{selected.item.nama}</p>
                    <p className="text-[11px] text-[#9CA3AF]">{karyawan.find(k => k.ini === selected.item.ini)?.role}</p>
                  </div>
                  <button
                    onClick={() => {
                      unassignShift(selected.hari, selected.shift, selected.item.ini)
                      setSelected(null)
                    }}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                    title="Hapus dari shift"
                  >
                    <Icon d={I.trash} size={14} stroke="currentColor" />
                  </button>
                </div>
                
                {selected.item.konflik && (
                  <div className="flex gap-2 p-3 bg-[#FFF1F2] border border-[#FECACA] rounded-md">
                    <Icon d={I.alertTri} size={14} stroke="#DC2626" className="shrink-0 mt-0.5" />
                    <p className="text-xs text-[#DC2626] leading-snug">{selected.item.catatan}</p>
                  </div>
                )}
              </div>
            ) : (
              // Add Staff form directly inside Panel
              <div className="space-y-3">
                <p className="text-xs font-semibold text-gray-500">Tambah Staff ke Shift ini:</p>
                <div className="flex gap-1">
                  <select
                    value={selectedAddIni}
                    onChange={(e) => setSelectedAddIni(e.target.value)}
                    className="flex-1 bg-white border border-gray-200 text-xs rounded px-2.5 py-2 outline-none focus:border-[#25D366]"
                  >
                    <option value="">Pilih Karyawan</option>
                    {activeKaryawan
                      .filter(k => !(jadwal[selected.hari]?.[selected.shift] || []).some(s => s.ini === k.ini))
                      .map(k => (
                        <option key={k.id} value={k.ini}>{k.nama} ({k.ini})</option>
                      ))
                    }
                  </select>
                  <Btn 
                    disabled={!selectedAddIni}
                    onClick={() => {
                      assignShift(selected.hari, selected.shift, selectedAddIni)
                      setSelectedAddIni('')
                      setSelected(null)
                    }}
                    variant="primary"
                    className="h-9"
                  >
                    Tambah
                  </Btn>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wide">Legenda</span>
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
  const { karyawan, addKaryawan, updateKaryawan, deleteKaryawan, approvalLog } = useJadwalState()

  const [search,     setSearch]     = useState('')
  const [roleFilter, setRoleFilter] = useState('Semua')
  const [selected,   setSelected]   = useState<Karyawan | null>(null)
  
  // Add Employee Form Modal State
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [newEmp, setNewEmp] = useState({ nama: '', role: 'Barista' as RoleType, rate: 15000, telp: '' })

  // Edit Form State
  const [isEditing, setIsEditing] = useState(false)
  const [editFields, setEditFields] = useState<Partial<Karyawan>>({})

  const roles = ['Semua', 'Barista', 'Kasir', 'Pelayan', 'Dapur']

  const filtered = karyawan.filter(k =>
    (roleFilter === 'Semua' || k.role === roleFilter) &&
    k.nama.toLowerCase().includes(search.toLowerCase())
  )

  const roleBadge: Record<string, string> = {
    Barista: 'success', Kasir: 'info', Pelayan: 'neutral', Dapur: 'warning',
  }

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newEmp.nama || !newEmp.telp) return

    // Derive initials e.g. "Rina Kusuma" -> "RK"
    const ini = newEmp.nama.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 3)
    
    addKaryawan({
      nama: newEmp.nama,
      ini,
      role: newEmp.role,
      rate: Number(newEmp.rate),
      status: 'aktif',
      bergabung: new Date().toLocaleString('id-ID', { month: 'short', year: 'numeric' }),
      telp: newEmp.telp
    })

    setNewEmp({ nama: '', role: 'Barista', rate: 15000, telp: '' })
    setAddModalOpen(false)
  }

  const startEditing = () => {
    if (!selected) return
    setIsEditing(true)
    setEditFields({
      nama: selected.nama,
      role: selected.role,
      rate: selected.rate,
      status: selected.status,
      telp: selected.telp
    })
  }

  const saveEdit = () => {
    if (!selected) return
    updateKaryawan(selected.id, editFields)
    setSelected(prev => prev ? { ...prev, ...editFields } as Karyawan : null)
    setIsEditing(false)
  }

  return (
    <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]">
      
      {/* ADD EMPLOYEE MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-5 max-w-sm w-full mx-4 shadow-xl border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm text-[#111827]">Tambah Karyawan Baru</h3>
              <button onClick={() => setAddModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Icon d={I.x} size={18} stroke="currentColor" />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={newEmp.nama}
                  onChange={(e) => setNewEmp({ ...newEmp, nama: e.target.value })}
                  placeholder="Contoh: Andi Kusuma"
                  className="w-full bg-white border border-gray-200 rounded px-2.5 py-1.5 text-xs outline-none focus:border-[#25D366]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-1">Nomor WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={newEmp.telp}
                  onChange={(e) => setNewEmp({ ...newEmp, telp: e.target.value })}
                  placeholder="Contoh: 08123456789"
                  className="w-full bg-white border border-gray-200 rounded px-2.5 py-1.5 text-xs outline-none focus:border-[#25D366]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">Peran (Role)</label>
                  <select
                    value={newEmp.role}
                    onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value as RoleType })}
                    className="w-full bg-white border border-gray-200 rounded px-2.5 py-1.5 text-xs outline-none focus:border-[#25D366]"
                  >
                    <option value="Barista">Barista</option>
                    <option value="Kasir">Kasir</option>
                    <option value="Pelayan">Pelayan</option>
                    <option value="Dapur">Dapur</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">Rate per Jam (Rp)</label>
                  <input
                    type="number"
                    required
                    value={newEmp.rate}
                    onChange={(e) => setNewEmp({ ...newEmp, rate: Number(e.target.value) })}
                    className="w-full bg-white border border-gray-200 rounded px-2.5 py-1.5 text-xs outline-none focus:border-[#25D366]"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Btn onClick={() => setAddModalOpen(false)} variant="outline" className="flex-1">Batal</Btn>
                <Btn type="submit" variant="primary" className="flex-1">Simpan</Btn>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Controls / Filter row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-48">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2">
              <Icon d={I.search} size={14} stroke={C.textMuted} />
            </span>
            <input
              type="text"
              placeholder="Cari nama karyawan..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white border border-[#E5E7EB] rounded-md pl-9 pr-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] outline-none focus:ring-2 focus:ring-[#25D366]/20 focus:border-[#25D366] transition-all"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto">
            {roles.map(r => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`text-[11px] font-semibold px-3 py-2 rounded-md cursor-pointer transition-colors ${
                  roleFilter === r ? 'bg-[#111827] text-white' : 'border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <Btn onClick={() => setAddModalOpen(true)} variant="primary">
          <Icon d={I.plus} size={13} stroke="#fff" />
          Tambah Karyawan
        </Btn>
      </div>

      <div className="flex gap-4 items-start">
        <Card className="flex-1 min-w-0 overflow-hidden bg-white">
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
                    onClick={() => {
                      setSelected(selected?.id === k.id ? null : k)
                      setIsEditing(false)
                    }}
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
                    <Td right mono>{k.jamMinggu > 0 ? `${k.jamMinggu} jam` : '—'}</Td>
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
            <p className="text-[11px] text-[#9CA3AF]">Menampilkan {filtered.length} dari {karyawan.length} karyawan</p>
            <div className="flex gap-1">
              {['‹','›'].map(t => (
                <button key={t} className="w-7 h-7 text-xs border border-[#E5E7EB] rounded-md text-[#6B7280] hover:bg-[#F9FAFB] cursor-pointer flex items-center justify-center font-semibold">{t}</button>
              ))}
            </div>
          </div>
        </Card>

        {/* Profile Panel & EDIT/DELETE Form */}
        {selected && (
          <Card className="w-60 shrink-0 p-4 sticky top-4 animate-[slideIn_0.2s_ease-out]">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-[#111827]">Detail Profil</p>
              <button onClick={() => { setSelected(null); setIsEditing(false); }} className="text-[#9CA3AF] hover:text-[#111827] cursor-pointer">
                <Icon d={I.x} size={16} stroke="currentColor" />
              </button>
            </div>

            {isEditing ? (
              // EDIT STATE FORM
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Nama</label>
                  <input
                    type="text"
                    value={editFields.nama || ''}
                    onChange={(e) => setEditFields({ ...editFields, nama: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-xs outline-none focus:border-[#25D366]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">WhatsApp</label>
                  <input
                    type="tel"
                    value={editFields.telp || ''}
                    onChange={(e) => setEditFields({ ...editFields, telp: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-xs outline-none focus:border-[#25D366]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Role</label>
                    <select
                      value={editFields.role}
                      onChange={(e) => setEditFields({ ...editFields, role: e.target.value as RoleType })}
                      className="w-full bg-white border border-gray-200 rounded px-1.5 py-1 text-xs outline-none focus:border-[#25D366]"
                    >
                      <option value="Barista">Barista</option>
                      <option value="Kasir">Kasir</option>
                      <option value="Pelayan">Pelayan</option>
                      <option value="Dapur">Dapur</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Status</label>
                    <select
                      value={editFields.status}
                      onChange={(e) => setEditFields({ ...editFields, status: e.target.value as 'aktif' | 'cuti' })}
                      className="w-full bg-white border border-gray-200 rounded px-1.5 py-1 text-xs outline-none focus:border-[#25D366]"
                    >
                      <option value="aktif">Aktif</option>
                      <option value="cuti">Cuti</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Rate per Jam (Rp)</label>
                  <input
                    type="number"
                    value={editFields.rate || 0}
                    onChange={(e) => setEditFields({ ...editFields, rate: Number(e.target.value) })}
                    className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-xs outline-none focus:border-[#25D366]"
                  />
                </div>

                <div className="flex gap-1.5 pt-2">
                  <Btn onClick={() => setIsEditing(false)} variant="outline" className="flex-1">Batal</Btn>
                  <Btn onClick={saveEdit} variant="primary" className="flex-1">Simpan</Btn>
                </div>
              </div>
            ) : (
              // VIEW STATE PANEL
              <>
                <div className="flex items-center gap-2.5 mb-4">
                  <Avatar ini={selected.ini} size={40} idx={karyawan.indexOf(selected)} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111827] truncate">{selected.nama}</p>
                    <Badge variant={roleBadge[selected.role] as any}>{selected.role}</Badge>
                  </div>
                </div>

                <div className="space-y-2 bg-[#F9FAFB] rounded-md p-3 mb-4">
                  {[
                    ['Status',         selected.status === 'aktif' ? 'Aktif' : 'Cuti'],
                    ['No WhatsApp',    selected.telp],
                    ['Jam Minggu Ini', `${selected.jamMinggu} jam`],
                    ['Rate per Jam',   `Rp ${selected.rate.toLocaleString('id-ID')}`],
                    ['Bergabung',      selected.bergabung],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-xs">
                      <span className="text-[#9CA3AF]">{k}</span>
                      <span className="font-semibold text-[#111827] truncate ml-2">{v}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-1.5 mb-4">
                  <Btn onClick={startEditing} variant="outline" className="flex-1 justify-center py-1.5">
                    <Icon d={I.edit} size={12} stroke="currentColor" /> Edit
                  </Btn>
                  <Btn 
                    onClick={() => {
                      if (confirm(`Apakah Anda yakin ingin menonaktifkan ${selected.nama}?`)) {
                        deleteKaryawan(selected.id)
                        setSelected(null)
                      }
                    }} 
                    variant="danger" 
                    className="flex-1 justify-center py-1.5"
                  >
                    <Icon d={I.trash} size={12} stroke="currentColor" /> Hapus
                  </Btn>
                </div>

                <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide mb-2">Riwayat Request</p>
                {approvalLog.filter(a => a.ini === selected.ini).slice(0,3).map(a => (
                  <div key={a.id} className="flex items-center justify-between py-1.5 border-b border-[#F3F4F6] last:border-0">
                    <p className="text-xs text-[#6B7280]">{a.jenis}</p>
                    <ApprovalBadge s={a.status} />
                  </div>
                ))}
                {approvalLog.filter(a => a.ini === selected.ini).length === 0 && (
                  <p className="text-xs text-[#9CA3AF]">Tidak ada riwayat</p>
                )}
              </>
            )}
          </Card>
        )}
      </div>
    </div>
  )
}

// ─── Page: Laporan & Payroll ──────────────────────────────────────────────────

function LaporanPage() {
  const { karyawan, weeklyLabor, payrollList, updatePayroll, chatHistory, sendChatMessage } = useJadwalState()

  const [periode, setPeriode] = useState<'mingguan'|'bulanan'>('mingguan')
  const [subTab, setSubTab] = useState<'laporan' | 'payroll'>('laporan')
  
  // Payroll sorting
  const [sortBy,  setSortBy]  = useState<'nama'|'jam'|'biaya'>('biaya')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  // Selected Employee for Salary Slip Modal
  const [slipEmployee, setSlipEmployee] = useState<any | null>(null)

  const withCost = payrollList.map(p => {
    const gross = (p.jamKerja * p.rate) + (p.lembur * p.rate * 1.5) - p.potongan
    return { ...p, biaya: gross }
  })
  
  const totalBiaya = withCost.reduce((s, k) => s + k.biaya, 0)
  const totalJam   = withCost.reduce((s, k) => s + k.jamKerja, 0)

  const sortedPayroll = [...withCost].sort((a, b) => {
    const m = sortDir === 'desc' ? -1 : 1
    if (sortBy === 'nama') return m * a.nama.localeCompare(b.nama)
    if (sortBy === 'jam')  return m * (a.jamKerja - b.jamKerja)
    return m * (a.biaya - b.biaya)
  })

  function toggleSort(col: typeof sortBy) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('desc') }
  }

  // Trigger Send Salary Slip via WhatsApp to Chatbot Simulator
  const handleSendSlipViaWA = (p: any) => {
    // Construct message to simulate chatbot receiving/dispatching document
    const slipName = `Slip_Gaji_${p.ini}_Juli_2025.pdf`
    
    // Set mock PDF url and name directly into the message dispatch helper
    const now = new Date()
    const timestamp = `${now.getDate()} ${now.toLocaleString('id-ID', { month: 'short' })}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    const botMessageWithDoc = {
      id: Date.now(),
      sender: 'bot',
      senderName: 'Jadwal.ai Assistant',
      text: `Halo ${p.nama}, berikut adalah Slip Gaji digital Anda untuk periode Juli 2025.\n\n` +
        `• Total Kerja: ${p.jamKerja} jam\n` +
        `• Total Lembur: ${p.lembur} jam\n` +
        `• Potongan: Rp ${p.potongan.toLocaleString('id-ID')}\n` +
        `• Gaji Bersih: Rp ${p.biaya.toLocaleString('id-ID')}`,
      timestamp,
      isBot: true,
      docUrl: '#pdf-slip',
      docName: slipName
    }

    // Direct insert into chatbot history (requires custom trigger, we can send command)
    sendChatMessage('owner', `Tolong kirim slip gaji ke ${p.nama}`)
    
    alert(`Slip Gaji ${p.nama} berhasil dikirim ke bot WhatsApp! Silakan periksa tab Simulator WhatsApp di pojok kanan bawah.`)
    setSlipEmployee(null)
  }

  return (
    <div className="space-y-6 animate-[fadeIn_0.2s_ease-out]">
      
      {/* SLIP GAJI PREMIUM MODAL */}
      {slipEmployee && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl border border-gray-200 relative">
            <button 
              onClick={() => setSlipEmployee(null)} 
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <Icon d={I.x} size={18} stroke="currentColor" />
            </button>
            
            {/* Pay Slip Content (Printable styling) */}
            <div className="border border-gray-100 rounded-md p-4 bg-gray-50/50 mb-4" id="salary-slip-printable">
              <div className="flex justify-between items-start border-b border-gray-200 pb-3 mb-3">
                <div>
                  <h4 className="font-bold text-sm text-gray-900">{STORE_NAME}</h4>
                  <p className="text-[10px] text-gray-500">Retail & F&B Assistant</p>
                </div>
                <div className="text-right">
                  <span className="bg-[#DCFCE7] text-[#16A34A] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    LUNAS
                  </span>
                  <p className="text-[9px] text-gray-500 mt-1">Ref: SG/15/07/{slipEmployee.id}</p>
                </div>
              </div>

              <h3 className="text-center font-bold text-xs text-gray-800 uppercase tracking-widest mb-4">
                SLIP GAJI KARYAWAN
              </h3>

              <div className="grid grid-cols-2 gap-y-2 text-xs border-b border-gray-100 pb-3 mb-3">
                <div>
                  <p className="text-gray-400">Nama Staf</p>
                  <p className="font-semibold text-gray-800">{slipEmployee.nama} ({slipEmployee.ini})</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400">Peran (Role)</p>
                  <p className="font-semibold text-gray-800">{slipEmployee.role}</p>
                </div>
                <div className="mt-1">
                  <p className="text-gray-400">Periode</p>
                  <p className="font-semibold text-gray-800">14 - 20 Juli 2025</p>
                </div>
                <div className="text-right mt-1">
                  <p className="text-gray-400">Tanggal Cetak</p>
                  <p className="font-semibold text-gray-800">15 Juli 2025</p>
                </div>
              </div>

              {/* Earnings & Deductions Details */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-dashed border-gray-100">
                  <span className="text-gray-600">Gaji Pokok ({slipEmployee.jamKerja} jam × Rp {slipEmployee.rate.toLocaleString('id-ID')})</span>
                  <span className="font-mono text-gray-800">Rp {(slipEmployee.jamKerja * slipEmployee.rate).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-dashed border-gray-100">
                  <span className="text-gray-600">Lembur ({slipEmployee.lembur} jam × Rp {(slipEmployee.rate * 1.5).toLocaleString('id-ID')})</span>
                  <span className="font-mono text-gray-800">Rp {(slipEmployee.lembur * slipEmployee.rate * 1.5).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-dashed border-gray-100 text-red-600">
                  <span>Potongan Keterlambatan</span>
                  <span className="font-mono">- Rp {slipEmployee.potongan.toLocaleString('id-ID')}</span>
                </div>
                
                <div className="flex justify-between pt-2 border-t border-gray-200 text-sm font-bold text-gray-900">
                  <span>Gaji Bersih (Take Home Pay)</span>
                  <span className="font-mono text-[#16A34A]">Rp {slipEmployee.biaya.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-2 text-xs">
              <button 
                onClick={() => alert("Mencetak slip gaji...")}
                className="flex-1 border border-gray-200 hover:bg-gray-50 py-2 rounded-md font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon d={I.printer} size={14} stroke="#4B5563" /> Cetak
              </button>
              <button 
                onClick={() => handleSendSlipViaWA(slipEmployee)}
                className="flex-1 bg-[#25D366] text-white hover:bg-[#16A34A] py-2 rounded-md font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Icon d={I.whatsapp} size={14} stroke="none" className="[&>path]:fill-white" /> Kirim WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Page Subnav tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex bg-gray-100 border border-gray-200 p-0.5 rounded-lg">
          <button
            onClick={() => setSubTab('laporan')}
            className={`text-xs font-semibold px-4 py-1.5 rounded-md cursor-pointer transition-colors ${subTab === 'laporan' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'}`}
          >
            Laporan Labor Cost
          </button>
          <button
            onClick={() => setSubTab('payroll')}
            className={`text-xs font-semibold px-4 py-1.5 rounded-md cursor-pointer transition-colors ${subTab === 'payroll' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'}`}
          >
            Payroll & Slip Gaji
          </button>
        </div>

        {subTab === 'laporan' && (
          <div className="flex border border-[#E5E7EB] rounded-md overflow-hidden bg-white">
            {(['mingguan','bulanan'] as const).map((p, i) => (
              <button
                key={p}
                onClick={() => setPeriode(p)}
                className={`text-[11px] font-semibold px-3 py-2 cursor-pointer capitalize transition-colors ${periode === p ? 'bg-[#111827] text-white' : 'text-[#6B7280] hover:bg-[#F9FAFB]'} ${i > 0 ? 'border-l border-[#E5E7EB]' : ''}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {subTab === 'laporan' ? (
        /* TAB 1: LABOR COST CHART & ORIGINAL DETAILS */
        <>
          {/* Line chart */}
          <Card className="p-5 bg-white">
            <SectionHeader
              title="Tren Labor Cost vs Revenue"
              sub={`8 ${periode === 'mingguan' ? 'minggu' : 'bulan'} terakhir (Rp)`}
            />
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={weeklyLabor}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="x" axisLine={false} tickLine={false} tick={{ fontSize:12, fill:C.textMuted, fontFamily:'Plus Jakarta Sans' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize:11, fill:C.textMuted, fontFamily:'DM Mono,monospace' }} tickFormatter={v => `${(v/1_000_000).toFixed(1)}jt`} />
                <Tooltip formatter={fmtTooltip} contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="v" name="Labor Cost" stroke={C.brand} strokeWidth={2} dot={{ r:3, fill:C.brand, strokeWidth:0 }} activeDot={{ r:5 }} />
                <Line type="monotone" dataKey="revenue" name="Estimasi Revenue" stroke="#3B82F6" strokeWidth={1.5} strokeDasharray="4 4" dot={{ r:2, fill:'#3B82F6' }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Breakdown table */}
          <Card className="overflow-hidden bg-white">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="text-sm font-semibold text-[#111827]">Breakdown per Karyawan</p>
                <p className="text-xs text-[#6B7280] mt-0.5">Klik header kolom untuk mengurutkan</p>
              </div>
              <div className="flex gap-4 text-xs text-[#6B7280]">
                <span>Total jam: <span className="font-mono font-bold text-[#111827]">{totalJam} jam</span></span>
                <span>Total biaya: <span className="font-mono font-bold text-[#25D366]">{formatRp(totalBiaya)}</span></span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr>
                    <Th onClick={() => toggleSort('nama')} sorted={sortBy === 'nama' ? sortDir : undefined}>Nama</Th>
                    <Th>Role</Th>
                    <Th right onClick={() => toggleSort('jam')} sorted={sortBy === 'jam' ? sortDir : undefined}>Jam Kerja</Th>
                    <Th right>Rate / Jam</Th>
                    <Th right onClick={() => toggleSort('biaya')} sorted={sortBy === 'biaya' ? sortDir : undefined}>Total Biaya</Th>
                  </tr>
                </thead>
                <tbody>
                  {sortedPayroll.map((k, i) => (
                    <tr key={k.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <Avatar ini={k.ini} size={28} idx={karyawan.findIndex(e => e.ini === k.ini)} />
                          <span className="font-medium">{k.nama}</span>
                        </div>
                      </Td>
                      <Td><Badge variant={({Barista:'success',Kasir:'info',Pelayan:'neutral',Dapur:'warning'}[k.role] ?? 'neutral') as any}>{k.role}</Badge></Td>
                      <Td right mono>{k.jamKerja} jam</Td>
                      <Td right mono muted>Rp {k.rate.toLocaleString('id-ID')}</Td>
                      <Td right><span className="font-mono font-semibold">{formatRp(k.biaya)}</span></Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : (
        /* TAB 2: INTERACTIVE PAYROLL ASSISTANT & SLIP GENERATOR */
        <Card className="overflow-hidden bg-white">
          <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between flex-wrap gap-2 bg-gray-50/50">
            <div>
              <p className="text-sm font-semibold text-[#111827]">Asisten Payroll & Lembur Toko</p>
              <p className="text-xs text-[#6B7280] mt-0.5">Kelola lembur, denda potongan, dan buat slip gaji otomatis.</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Estimasi Total Payroll</p>
              <p className="text-lg font-extrabold text-[#16A34A] font-mono">{formatRp(totalBiaya)}</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Staf</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600">Jam Kerja</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600">Rate / Jam</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-600 w-32">Lembur (Jam)</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-600 w-40">Potongan Telat (Rp)</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600">Gaji Bersih</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-600 w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {withCost.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    {/* Employee Profile */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar ini={p.ini} size={28} idx={karyawan.findIndex(e => e.ini === p.ini)} />
                        <div>
                          <p className="font-semibold text-gray-900">{p.nama}</p>
                          <p className="text-[10px] text-gray-400">{p.role}</p>
                        </div>
                      </div>
                    </td>
                    {/* Hours */}
                    <td className="px-4 py-3.5 text-right font-mono text-gray-900 font-medium">
                      {p.jamKerja} jam
                    </td>
                    {/* Rate */}
                    <td className="px-4 py-3.5 text-right font-mono text-gray-500">
                      Rp {p.rate.toLocaleString('id-ID')}
                    </td>
                    {/* Lembur Input (Interactive) */}
                    <td className="px-4 py-3.5 text-center">
                      <input
                        type="number"
                        min="0"
                        max="40"
                        value={p.lembur}
                        onChange={(e) => updatePayroll(p.karyawanId, Number(e.target.value), p.potongan)}
                        className="w-16 bg-white border border-gray-200 rounded px-2 py-1 text-center font-mono text-xs focus:border-[#25D366] outline-none"
                      />
                    </td>
                    {/* Potongan Input (Interactive) */}
                    <td className="px-4 py-3.5 text-center">
                      <div className="relative inline-block">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-[10px]">Rp</span>
                        <input
                          type="number"
                          min="0"
                          step="5000"
                          value={p.potongan}
                          onChange={(e) => updatePayroll(p.karyawanId, p.lembur, Number(e.target.value))}
                          className="w-32 bg-white border border-gray-200 rounded pl-7 pr-2 py-1 font-mono text-xs focus:border-[#25D366] outline-none"
                        />
                      </div>
                    </td>
                    {/* Total Pay */}
                    <td className="px-4 py-3.5 text-right font-mono text-gray-900 font-bold">
                      Rp {p.biaya.toLocaleString('id-ID')}
                    </td>
                    {/* Actions button */}
                    <td className="px-4 py-3.5 text-center">
                      <button
                        onClick={() => setSlipEmployee(p)}
                        className="bg-gray-100 hover:bg-[#E8FBF0] hover:text-[#16A34A] text-gray-700 text-xs px-2.5 py-1.5 rounded-md font-semibold cursor-pointer transition-colors"
                      >
                        Slip Gaji
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

// ─── Page: Approval ───────────────────────────────────────────────────────────

function ApprovalPage() {
  const { approvalLog, approveRequest, rejectRequest } = useJadwalState()

  const [statusFilter, setStatusFilter] = useState<ApprovalStatus | 'semua'>('semua')
  const [search, setSearch] = useState('')

  const filtered = approvalLog.filter(a =>
    (statusFilter === 'semua' || a.status === statusFilter) &&
    a.nama.toLowerCase().includes(search.toLowerCase())
  )

  const counts = {
    semua:    approvalLog.length,
    pending:  approvalLog.filter(a => a.status === 'pending').length,
    approved: approvalLog.filter(a => a.status === 'approved').length,
    rejected: approvalLog.filter(a => a.status === 'rejected').length,
  }

  return (
    <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-48">
          <span className="absolute left-3 top-1/2 -translate-y-1/2">
            <Icon d={I.search} size={14} stroke={C.textMuted} />
          </span>
          <input
            type="text"
            placeholder="Cari nama karyawan..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white border border-[#E5E7EB] rounded-md pl-9 pr-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] outline-none focus:ring-2 focus:ring-[#25D366]/20 focus:border-[#25D366] transition-all"
          />
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {([
            { key:'semua',    label:'Semua' },
            { key:'pending',  label:'Menunggu' },
            { key:'approved', label:'Disetujui' },
            { key:'rejected', label:'Ditolak' },
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`text-[11px] font-semibold px-3 py-2 rounded-md cursor-pointer transition-colors flex items-center gap-1.5 ${
                statusFilter === key ? 'bg-[#111827] text-white' : 'border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB]'
              }`}
            >
              {label}
              <span className={`text-[10px] font-mono px-1 rounded ${statusFilter === key ? 'bg-white/20 text-white' : 'bg-[#F3F4F6] text-[#6B7280]'}`}>
                {counts[key]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                <Th>Tanggal Pengajuan</Th>
                <Th>Karyawan</Th>
                <Th>Jenis</Th>
                <Th>Detail Permintaan</Th>
                <Th>Status</Th>
                <Th>Diproses Oleh</Th>
                <Th right>Aksi Dashboard</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <Td mono muted>{a.tgl}</Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar ini={a.ini} size={24} idx={karyawan.findIndex(k => k.ini === a.ini)} />
                      <span className="font-medium">{a.nama}</span>
                    </div>
                  </Td>
                  <Td muted>{a.jenis}</Td>
                  <Td muted>{a.detail || '—'}</Td>
                  <Td><ApprovalBadge s={a.status} /></Td>
                  <Td muted>{a.diproses}</Td>
                  <Td right>
                    {a.status === 'pending' ? (
                      <div className="flex gap-1 justify-end">
                        <button
                          onClick={() => approveRequest(a.id, 'Owner')}
                          className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 p-1.5 rounded transition-colors cursor-pointer"
                          title="Setujui Pengajuan"
                        >
                          <Icon d={I.check} size={14} stroke="currentColor" />
                        </button>
                        <button
                          onClick={() => rejectRequest(a.id, 'Owner')}
                          className="bg-red-50 text-red-600 hover:bg-red-100 p-1.5 rounded transition-colors cursor-pointer"
                          title="Tolak Pengajuan"
                        >
                          <Icon d={I.x} size={14} stroke="currentColor" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-mono italic">Selesai ({a.waktu})</span>
                    )}
                  </Td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-16 text-center border-b border-[#F3F4F6]">
                    <Icon d={I.filter} size={24} stroke={C.textMuted} className="mx-auto mb-2" />
                    <p className="text-sm text-[#9CA3AF]">Tidak ada data untuk filter ini</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="flex items-center gap-3 p-4 border border-[#E5E7EB] rounded-lg bg-[#F0FDF4]">
        <div className="w-8 h-8 rounded-md bg-[#25D366] flex items-center justify-center shrink-0">
          <Icon d={I.whatsapp} size={16} stroke="none" className="[&>path]:fill-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#16A34A]">Approval sinkron otomatis via WhatsApp</p>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Balas dengan <code className="bg-white border border-[#E5E7EB] px-1 rounded text-[11px]">SETUJU</code> atau <code className="bg-white border border-[#E5E7EB] px-1 rounded text-[11px]">TOLAK</code> di chat Jadwal.ai untuk memproses secara instan.
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Nav dropdown ─────────────────────────────────────────────────────────────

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

  const pageIcons: Record<Page, string[]> = {
    overview: [I.home], jadwal: I.calendar, karyawan: [I.users],
    laporan: [I.chart], approval: [I.checkCircle],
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
        className={`absolute left-1/2 -translate-x-1/2 top-[calc(100%+6px)] w-64 bg-white border border-[#E5E7EB] rounded-lg shadow-lg z-50 overflow-hidden transition-all duration-150 origin-top ${
          open ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <div className="p-1.5">
          {NAV_ITEMS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => { onSelect(key); setOpen(false) }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm cursor-pointer transition-colors text-left min-h-[44px] ${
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
        <div className="mx-2 mb-2 flex items-center gap-2 px-3 py-2 bg-[#F0FDF4] rounded-md border border-[#BBF7D0]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-pulse shrink-0" />
          <span className="text-[11px] font-semibold text-[#16A34A]">WhatsApp Bot Aktif</span>
        </div>
      </div>
    </div>
  )
}

// ─── Notif dropdown ───────────────────────────────────────────────────────────

function NotifDropdown({ open, onClose, onSelectPage }: { open: boolean; onClose: () => void; onSelectPage: (p: Page) => void }) {
  const { approvalLog, approveRequest, rejectRequest } = useJadwalState()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, onClose])

  const pendingList = approvalLog.filter(n => n.status === 'pending')

  return (
    <div ref={ref} className="relative">
      <div
        className={`absolute right-0 top-[calc(100%+8px)] w-96 bg-white border border-[#E5E7EB] rounded-lg shadow-md z-50 flex flex-col overflow-hidden transition-all duration-200 origin-top-right ${
          open ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
        }`}
        style={{ maxHeight: 480 }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E7EB] shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#111827]">Request Menunggu</span>
            {pendingList.length > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#F0FDF4] text-[#16A34A] text-[10px] font-bold">{pendingList.length}</span>
            )}
          </div>
        </div>

        {pendingList.length > 0 ? (
          <div className="overflow-y-auto flex-1 divide-y divide-gray-100">
            {pendingList.map((n) => (
              <div key={n.id} className="flex gap-3 px-4 py-3 bg-[#F0FDF4] hover:bg-[#E8FDF0] transition-colors">
                <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
                  <div className="w-7 h-7 rounded-md bg-white border border-gray-100 flex items-center justify-center">
                    <Icon d={I.bell} size={14} stroke={C.brandDark} />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900">{n.nama}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{n.jenis}: {n.detail}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{n.tgl}</p>

                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => {
                        approveRequest(n.id)
                        onClose()
                      }}
                      className="text-[10px] font-semibold px-2.5 py-1.5 bg-[#25D366] text-white rounded hover:bg-[#16A34A] cursor-pointer transition-colors"
                    >
                      Setujui
                    </button>
                    <button
                      onClick={() => {
                        rejectRequest(n.id)
                        onClose()
                      }}
                      className="text-[10px] font-semibold px-2.5 py-1.5 border border-gray-200 text-gray-700 bg-white rounded hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 px-4">
            <div className="w-12 h-12 flex items-center justify-center mb-3">
              <Icon d={I.bellOff} size={40} stroke="#D1D5DB" />
            </div>
            <p className="text-xs text-[#9CA3AF] text-center">Belum ada pengajuan baru</p>
          </div>
        )}

        <div className="border-t border-[#E5E7EB] shrink-0">
          <button 
            onClick={() => { onSelectPage('approval'); onClose(); }}
            className="w-full py-3 text-[11px] font-semibold text-[#25D366] hover:text-[#16A34A] hover:bg-[#F9FAFB] transition-colors cursor-pointer"
          >
            Lihat semua di dashboard
          </button>
        </div>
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

  const menuItems: { icon: string | string[]; label: string; action?: () => void }[] = [
    { icon: I.user,       label: 'Profil Saya' },
    { icon: I.building,   label: 'Pengaturan Toko' },
    { icon: I.users,      label: 'Kelola Karyawan', action: () => { goTo('karyawan'); onClose() } },
    { icon: I.helpCircle, label: 'Bantuan' },
  ]

  return (
    <div ref={ref} className="relative">
      <div
        className={`absolute right-0 top-[calc(100%+8px)] w-60 bg-white border border-[#E5E7EB] rounded-lg shadow-md z-50 overflow-hidden transition-all duration-200 origin-top-right ${
          open ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3 px-4 py-4 border-b border-[#E5E7EB]">
          <div className="w-12 h-12 bg-[#F97316] rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0">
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
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-[#374151] hover:bg-[#F9FAFB] cursor-pointer transition-colors text-left min-h-[36px]"
            >
              <Icon d={icon} size={16} stroke={C.textSub} />
              {label}
            </button>
          ))}

          <div className="my-1.5 border-t border-[#E5E7EB]" />

          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer transition-colors text-left min-h-[36px]">
            <Icon d={I.logOut} size={16} stroke="#DC2626" />
            Keluar
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>('overview')
  const [notifOpen, setNotifOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  
  const { approvalLog } = useJadwalState()
  
  const pendingCount = approvalLog.filter(a => a.status === 'pending').length

  return (
    <div className="min-h-screen bg-[#F7F9F8] flex flex-col font-sans">

      {/* Header */}
      <header className="h-14 bg-white border-b border-[#E5E7EB] sticky top-0 z-40 shrink-0">
        <div className="h-full max-w-screen-xl mx-auto px-6 grid grid-cols-3 items-center">

          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#25D366] rounded-md flex items-center justify-center">
              <Icon d={I.calendar} size={14} stroke="#fff" />
            </div>
            <span className="font-bold text-[#111827] text-sm tracking-tight">
              Jadwal<span className="text-[#25D366]">.ai</span>
            </span>
          </div>

          {/* Nav dropdown — centered */}
          <div className="flex justify-center">
            <NavDropdown page={page} pending={pendingCount} onSelect={setPage} />
          </div>

          {/* Right: bell + owner */}
          <div className="flex items-center justify-end gap-3">
            <div className="relative">
              <button onClick={() => { setNotifOpen(!notifOpen); setAccountOpen(false); }} className="relative w-8 h-8 flex items-center justify-center rounded-md hover:bg-[#F3F4F6] transition-colors cursor-pointer bg-gray-50 border border-gray-100">
                <Icon d={I.bell} size={16} stroke={C.textSub} />
                {pendingCount > 0 && <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />}
              </button>
              <NotifDropdown open={notifOpen} onClose={() => { setNotifOpen(false); }} onSelectPage={setPage} />
            </div>
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-[#111827] leading-tight">{OWNER_NAME}</p>
              <p className="text-[10px] text-[#9CA3AF]">{STORE_NAME}</p>
            </div>
            <div className="relative">
              <div onClick={() => { setAccountOpen(!accountOpen); setNotifOpen(false); }} className="w-8 h-8 bg-[#F97316] rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 cursor-pointer">
                BS
              </div>
              <AccountDropdown open={accountOpen} onClose={() => { setNotifOpen(false); setAccountOpen(false); }} goTo={setPage} />
            </div>
          </div>

        </div>
      </header>

      {/* Page title bar */}
      <div className="border-b border-[#E5E7EB] bg-white">
        <div className="max-w-screen-xl mx-auto px-6 py-3">
          <p className="text-[11px] text-[#9CA3AF]">{STORE_NAME} · {TODAY}</p>
          <h1 className="text-base font-bold text-[#111827] leading-snug mt-0.5">
            {NAV_ITEMS.find(n => n.key === page)?.label}
          </h1>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1">
        <div className="max-w-screen-xl mx-auto px-6 py-6">
          {page === 'overview' && <OverviewPage goTo={setPage} />}
          {page === 'jadwal'   && <JadwalPage />}
          {page === 'karyawan' && <KaryawanPage />}
          {page === 'laporan'  && <LaporanPage />}
          {page === 'approval' && <ApprovalPage />}
        </div>
      </main>

      {/* Interactive Floating WhatsApp Simulator Widget */}
      <WhatsAppSimulator />

    </div>
  )
}
