import { useState } from 'react'
import type { ShiftType, JadwalEntry } from '@/types'
import { I, C, HARI, TGLS, SHIFTS, JAM, SHIFT_CLS } from '@/data/constants'
import { jadwalData, karyawanData } from '@/data/mock'
import { Card, Btn, Icon, Avatar, BottomSheet } from '@/components/shared/primitives'
import { Badge } from '@/components/shared/badge'

type HariKey = typeof HARI[number]

export function JadwalPage() {
  const [jadwalStatus, setJadwalStatus] = useState<'draft'|'published'>('published')
  const [activeDay, setActiveDay] = useState<HariKey>('Sel')
  const [selected, setSelected] = useState<{hari:HariKey;shift:ShiftType;item:JadwalEntry}|null>(null)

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
        {(['pagi','sore','malam'] as const).map(k => (
          <span key={k} className={`text-[11px] font-semibold px-2.5 py-1 rounded-md capitalize ${SHIFT_CLS[k]}`}>{k}</span>
        ))}
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]">
          Konflik
        </span>
      </div>
    </div>
  )
}
