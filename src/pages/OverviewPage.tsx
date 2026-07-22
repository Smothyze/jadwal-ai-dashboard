import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts'
import type { Page } from '@/types'
import { I, C } from '@/data/constants'
import { laborHarian, aktivitas } from '@/data/mock'
import { Card, SectionHeader, Icon, formatRp, tooltipStyle, fmtTooltip } from '@/components/shared/primitives'
import { Badge } from '@/components/shared/badge'
import { approvalLog, karyawanData } from '@/data/mock'

export function OverviewPage({ goTo }: { goTo: (p: Page) => void }) {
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
              <XAxis dataKey="hari" axisLine={false} tickLine={false} tick={{ fontSize:12, fill:C.textMuted, fontFamily:'Plus Jakarta Sans,sans-serif' }} />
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
