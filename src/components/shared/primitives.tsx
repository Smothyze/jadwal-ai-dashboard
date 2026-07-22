import type { SortDir, ApprovalStatus } from '@/types'
import { C } from '@/data/constants'
import { I } from '@/data/constants'
import { Badge } from '@/components/shared/badge'

export function Icon({ d, size = 16, stroke = C.textSub, className = '' }: { d: string | readonly string[] | readonly (readonly string[])[]; size?: number; stroke?: string; className?: string }) {
  const paths = Array.isArray(d) ? d : [d]
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className}>
      {paths.map((p, i) => <path key={i} d={p as string} />)}
    </svg>
  )
}

export function formatRp(n: number, decimals = 2) {
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(decimals).replace('.', ',')} jt`
  return `Rp ${n.toLocaleString('id-ID')}`
}

const AVATAR_COLORS = ['#25D366','#3B82F6','#8B5CF6','#F97316','#EC4899','#14B8A6','#EAB308','#6366F1']

export function Avatar({ ini, size = 32, idx = 0 }: { ini: string; size?: number; idx?: number }) {
  return (
    <div
      style={{
        width:size, height:size, borderRadius:'50%',
        background: AVATAR_COLORS[idx % AVATAR_COLORS.length], color:'#fff',
        fontSize:size * 0.35, fontWeight:700,
        display:'flex', alignItems:'center', justifyContent:'center',
        flexShrink:0, letterSpacing:'-0.5px', userSelect:'none',
      }}
    >
      {ini}
    </div>
  )
}

export function Card({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={`bg-white border border-[#E5E7EB] rounded-xl shadow-xs ${className}`}>
      {children}
    </div>
  )
}

export function SectionHeader({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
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

export function Btn({ children, variant = 'primary', onClick, className = '' }: {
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

export function BottomSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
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

export function Th({ children, right = false, onClick, sorted }: { children: React.ReactNode; right?: boolean; onClick?: () => void; sorted?: SortDir }) {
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

export function Td({ children, right = false, mono = false, muted = false }: { children: React.ReactNode; right?: boolean; mono?: boolean; muted?: boolean }) {
  return (
    <td className={`px-4 py-3 text-sm border-b border-[#F3F4F6] ${right ? 'text-right' : ''} ${mono ? 'font-mono' : ''} ${muted ? 'text-[#6B7280]' : 'text-[#111827]'}`}>
      {children}
    </td>
  )
}

export function ApprovalBadge({ s }: { s: ApprovalStatus }) {
  if (s === 'approved') return <Badge variant="success"><Icon d={I.check} size={10} stroke="#16A34A" /> Disetujui</Badge>
  if (s === 'rejected') return <Badge variant="danger"><Icon d={I.x}     size={10} stroke="#DC2626" /> Ditolak</Badge>
  return <Badge variant="warning"><Icon d={I.clock} size={10} stroke="#CA8A04" /> Menunggu</Badge>
}

export const tooltipStyle = { borderRadius:8, border:`1px solid ${C.border}`, fontSize:12, fontFamily:'Plus Jakarta Sans,sans-serif', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }

export function fmtTooltip(v: any) { return [formatRp(Number(v) || 0), 'Biaya'] as [string, string] }
