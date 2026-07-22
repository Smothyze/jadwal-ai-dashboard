import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { User, Building, Users, HelpCircle, LogOut } from 'lucide-react'
import { OWNER_NAME, STORE_NAME } from '@/data/constants'

// ─── Types ────────────────────────────────────────────────────────────────────

type Page = 'overview' | 'jadwal' | 'karyawan' | 'laporan' | 'approval'

// ─── Component ─────────────────────────────────────────────────────────────────

export function AccountDropdown({
  open,
  onClose,
  goTo,
  children,
}: {
  open: boolean
  onClose: () => void
  goTo: (p: Page) => void
  children: React.ReactNode
}) {
  const menuItems: {
    icon: React.ReactNode
    label: string
    action?: () => void
  }[] = [
    { icon: <User size={16} />, label: 'Profil Saya' },
    { icon: <Building size={16} />, label: 'Pengaturan Toko' },
    {
      icon: <Users size={16} />,
      label: 'Kelola Karyawan',
      action: () => {
        goTo('karyawan')
        onClose()
      },
    },
    { icon: <HelpCircle size={16} />, label: 'Bantuan' },
  ]

  return (
    <Popover open={open} onOpenChange={(newOpen) => { if (!newOpen) onClose() }}>
      <PopoverTrigger>
        {children}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[calc(100vw-32px)] max-w-xs sm:w-60 bg-white border border-border rounded-xl shadow-md z-50 overflow-hidden origin-top-right transition-all duration-200"
      >
        {/* Account header */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
          <div className="w-12 h-12 bg-[#F97316] rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0">
            BS
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground leading-tight">
              {OWNER_NAME}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{STORE_NAME}</p>
          </div>
        </div>

        {/* Menu list */}
        <div className="p-1.5">
          {menuItems.map(({ icon, label, action }) => (
            <button
              key={label}
              onClick={action ?? onClose}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-[#374151] hover:bg-muted cursor-pointer transition-colors text-left min-h-[36px]"
            >
              <span className="text-[var(--color-muted)] flex-shrink-0">
                {icon}
              </span>
              {label}
            </button>
          ))}

          {/* Separator */}
          <div className="my-1.5 border-t border-border" />

          {/* Logout — red */}
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-destructive hover:bg-[#FEF2F2] cursor-pointer transition-colors text-left min-h-[36px]">
            <LogOut size={16} className="flex-shrink-0" />
            Keluar
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
