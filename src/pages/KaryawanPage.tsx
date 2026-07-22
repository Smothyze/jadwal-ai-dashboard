import { useState } from 'react'
import type { Karyawan } from '@/types'
import { I, C } from '@/data/constants'
import { karyawanData, approvalLog } from '@/data/mock'
import { Card, Icon, Avatar, formatRp, BottomSheet } from '@/components/shared/primitives'
import { Badge } from '@/components/shared/badge'
import { ApprovalBadge } from '@/components/shared/primitives'

const roleBadge: Record<string, string> = {
  Barista: 'success', Kasir: 'info', Pelayan: 'neutral', Dapur: 'warning',
}

export function KaryawanPage() {
  const [search,     setSearch]     = useState('')
  const [roleFilter, setRoleFilter] = useState('Semua')
  const [selected,   setSelected]   = useState<Karyawan | null>(null)

  const roles = ['Semua', ...Array.from(new Set(karyawanData.map(k => k.role)))]

  const filtered = karyawanData.filter(k =>
    (roleFilter === 'Semua' || k.role === roleFilter) &&
    k.nama.toLowerCase().includes(search.toLowerCase())
  )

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
        <div className="flex-1 min-w-0">
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-left">Karyawan</th>
                    <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-left">Role</th>
                    <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-right">Jam Minggu Ini</th>
                    <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-left">Status</th>
                    <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-right">Telat Konfirmasi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((k, i) => (
                    <tr
                      key={k.id}
                      onClick={() => setSelected(selected?.id === k.id ? null : k)}
                      className={`cursor-pointer transition-colors ${selected?.id === k.id ? 'bg-[#F0FDF4]' : 'hover:bg-[#F9FAFB]'}`}
                    >
                      <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-[#111827]">
                        <div className="flex items-center gap-2.5">
                          <Avatar ini={k.ini} size={28} idx={i} />
                          <span className="font-medium">{k.nama}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-[#111827]">
                        <Badge variant={roleBadge[k.role] as any}>{k.role}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-right font-mono text-[#111827]">{k.jamMinggu > 0 ? `${k.jamMinggu}h` : '—'}</td>
                      <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-[#111827]">
                        <Badge variant={k.status === 'aktif' ? 'success' : 'warning'}>
                          {k.status === 'aktif' ? 'Aktif' : 'Cuti'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-right">
                        {k.telat > 0
                          ? <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[10px] font-bold">{k.telat}</span>
                          : <span className="text-[#9CA3AF]">—</span>
                        }
                      </td>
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
        </div>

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
            <button onClick={() => setSelected(null)} className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg px-3.5 py-2.5 min-h-[44px] sm:min-h-[36px] cursor-pointer transition-colors duration-100 select-none active:scale-[0.98] border border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB] active:bg-[#F3F4F6] w-full">
              Tutup
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
