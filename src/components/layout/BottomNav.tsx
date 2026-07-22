import type { Page } from '@/types'
import { I, NAV_ITEMS } from '@/data/constants'
import { Icon } from '@/components/shared/primitives'

export function BottomNav({ page, pending, onSelect }: { page: Page; pending: number; onSelect: (p: Page) => void }) {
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
