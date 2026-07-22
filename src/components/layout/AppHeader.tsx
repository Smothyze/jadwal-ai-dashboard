import type { Page } from '@/types'
import { I, C, OWNER_NAME, STORE_NAME } from '@/data/constants'
import { Icon } from '@/components/shared/primitives'
import { NavDropdown } from '@/components/layout/NavDropdown'
import { NotifDropdown } from '@/components/notif-dropdown'
import { AccountDropdown } from '@/components/account-dropdown'

export function AppHeader({
  page, pending, unreadCount, notifOpen, accountOpen,
  onSelect, onNotifToggle, onAccountToggle,
}: {
  page: Page
  pending: number
  unreadCount: number
  notifOpen: boolean
  accountOpen: boolean
  onSelect: (p: Page) => void
  onNotifToggle: () => void
  onAccountToggle: () => void
}) {
  return (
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
          <NavDropdown page={page} pending={pending} onSelect={onSelect} />
        </div>

        {/* Right Controls */}
        <div className="flex items-center justify-end gap-2.5">
          <NotifDropdown open={notifOpen} onClose={onNotifToggle}>
            <button
              onClick={onNotifToggle}
              className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[#F3F4F6] active:bg-[#E5E7EB] transition-colors cursor-pointer min-h-[44px] sm:min-h-[36px]"
            >
              <Icon d={I.bell} size={17} stroke={C.textSub} />
              {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#F59E0B] rounded-full ring-2 ring-white" />}
            </button>
          </NotifDropdown>

          <div className="hidden md:block text-right">
            <p className="text-xs font-semibold text-[#111827] leading-tight">{OWNER_NAME}</p>
            <p className="text-[10px] text-[#9CA3AF]">{STORE_NAME}</p>
          </div>

          <AccountDropdown open={accountOpen} onClose={onAccountToggle} goTo={onSelect}>
            <div
              onClick={onAccountToggle}
              className="w-9 h-9 bg-[#F97316] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 cursor-pointer shadow-xs active:scale-95 transition-transform"
            >
              BS
            </div>
          </AccountDropdown>
        </div>

      </div>
    </header>
  )
}
