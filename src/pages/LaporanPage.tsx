import { useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import type { SortDir } from '@/types'
import { I, C } from '@/data/constants'
import { karyawanData, laborMingguan } from '@/data/mock'
import { Card, SectionHeader, Icon, Avatar, formatRp, tooltipStyle, fmtTooltip } from '@/components/shared/primitives'
import { Badge } from '@/components/shared/badge'

export function LaporanPage() {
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
            <XAxis dataKey="x" axisLine={false} tickLine={false} tick={{ fontSize:12, fill:C.textMuted, fontFamily:'Plus Jakarta Sans,sans-serif' }} />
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
                <ThCol onClick={() => toggleSort('nama')} sorted={sortBy === 'nama' ? sortDir : undefined}>Nama</ThCol>
                <ThCol>Role</ThCol>
                <ThCol right onClick={() => toggleSort('jam')} sorted={sortBy === 'jam' ? sortDir : undefined}>Jam</ThCol>
                <ThCol right>Rate / Jam</ThCol>
                <ThCol right onClick={() => toggleSort('biaya')} sorted={sortBy === 'biaya' ? sortDir : undefined}>Estimasi Biaya</ThCol>
              </tr>
            </thead>
            <tbody>
              {sorted.map((k) => (
                <tr key={k.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-[#111827]">
                    <div className="flex items-center gap-2.5">
                      <Avatar ini={k.ini} size={28} idx={karyawanData.indexOf(k)} />
                      <span className="font-medium">{k.nama}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-[#111827]">
                    <Badge variant={(roleBadge as any)[k.role] ?? 'neutral'}>{k.role}</Badge>
                  </td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-right font-mono text-[#111827]">{k.jamMinggu}h</td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-right font-mono text-[#6B7280]">Rp {k.rate.toLocaleString('id-ID')}</td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-right">
                    <span className="font-mono font-semibold text-[#111827]">{formatRp(k.biaya)}</span>
                  </td>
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

const roleBadge: Record<string, string> = {
  Barista: 'success', Kasir: 'info', Pelayan: 'neutral', Dapur: 'warning',
}

function ThCol({ children, right = false, onClick, sorted }: { children: React.ReactNode; right?: boolean; onClick?: () => void; sorted?: SortDir }) {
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
