import { useState, useEffect, useRef } from 'react'
import type { Page } from '@/types'
import { I, NAV_ITEMS, C } from '@/data/constants'
import { Icon } from '@/components/shared/primitives'
import { Badge } from '@/components/shared/badge'

export function NavDropdown({ page, pending, onSelect }: { page: Page; pending: number; onSelect: (p: Page) => void }) {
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
