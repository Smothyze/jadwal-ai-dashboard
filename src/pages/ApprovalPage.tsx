import { useState } from 'react'
import type { ApprovalStatus } from '@/types'
import { I, C } from '@/data/constants'
import { karyawanData, approvalLog } from '@/data/mock'
import { Card, Icon, Avatar, Btn } from '@/components/shared/primitives'
import { ApprovalBadge } from '@/components/shared/primitives'

export function ApprovalPage() {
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
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-left">Tanggal</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-left">Karyawan</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-left">Jenis</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-left">Status</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-left">Diproses Oleh</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-left">Waktu Proses</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide bg-[#F9FAFB] border-b border-[#E5E7EB] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] font-mono text-[#6B7280]">{a.tgl}</td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-[#111827]">
                    <div className="flex items-center gap-2">
                      <Avatar ini={a.ini} size={24} idx={karyawanData.findIndex(k => k.ini === a.ini)} />
                      <span className="font-medium">{a.nama}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-[#6B7280]">{a.jenis}</td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-[#111827]"><ApprovalBadge s={a.status} /></td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-[#6B7280]">{a.diproses}</td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] font-mono text-[#6B7280]">{a.waktu}</td>
                  <td className="px-4 py-3 text-sm border-b border-[#F3F4F6] text-right">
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
                  </td>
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
