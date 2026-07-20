import { useState } from 'react'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { BellOff, Check, X, Calendar, RefreshCw, Clock, CheckCircle } from 'lucide-react'
import { Badge } from '@/components/shared/badge'

// ─── Types ────────────────────────────────────────────────────────────────────

interface NotifItem {
  id: number
  pesan: string
  waktu: string
  dibaca: boolean
  icon: React.ReactNode
  quickAction?: boolean
}

// ─── Data ─────────────────────────────────────────────────────────────────────

export const NOTIF_INIT: NotifItem[] = [
  {
    id: 1,
    pesan: 'Sari Wulandari mengajukan cuti — 22 Juli 2025',
    waktu: '2 jam lalu',
    dibaca: false,
    icon: <Calendar size={14} />,
    quickAction: true,
  },
  {
    id: 2,
    pesan: 'Jadwal minggu depan (21–27 Jul) sudah dipublikasikan',
    waktu: '4 jam lalu',
    dibaca: false,
    icon: <CheckCircle size={14} />,
  },
  {
    id: 3,
    pesan: 'Budi Santoso & Andi Kusuma mengajukan tukar shift — Sabtu 19 Jul',
    waktu: '5 jam lalu',
    dibaca: true,
    icon: <RefreshCw size={14} />,
    quickAction: true,
  },
  {
    id: 4,
    pesan: 'Reminder: 3 karyawan shift pagi besok (18 Jul)',
    waktu: 'Kemarin',
    dibaca: true,
    icon: <Clock size={14} />,
  },
  {
    id: 5,
    pesan: 'Andi Kusuma mengajukan cuti — 20 Juli 2025',
    waktu: 'Kemarin',
    dibaca: true,
    icon: <Calendar size={14} />,
    quickAction: true,
  },
]

// ─── Component ─────────────────────────────────────────────────────────────────

export function NotifDropdown({
  open,
  onClose,
  children,
}: {
  open: boolean
  onClose: () => void
  children: React.ReactNode
}) {
  const [notifs, setNotifs] = useState<NotifItem[]>(NOTIF_INIT)
  const [quickDone, setQuickDone] = useState<
    Record<number, 'approved' | 'rejected' | null>
  >({})

  const unread = notifs.filter(n => !n.dibaca).length

  function markAllRead() {
    setNotifs(ns => ns.map(n => ({ ...n, dibaca: true })))
  }

  function handleQuick(id: number, decision: 'approved' | 'rejected') {
    setQuickDone(q => ({ ...q, [id]: decision }))
    setNotifs(ns => ns.map(n => (n.id === id ? { ...n, dibaca: true } : n)))
  }

  return (
    <Popover open={open} onOpenChange={(newOpen) => { if (!newOpen) onClose() }}>
      <PopoverTrigger>
        {children}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[calc(100vw-32px)] max-w-sm sm:w-96 bg-white border border-border rounded-xl shadow-md z-50 flex flex-col overflow-hidden origin-top-right transition-all duration-200"
        style={{ maxHeight: 480 }}
      >
        {/* Panel header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              Notifikasi
            </span>
            {unread > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[var(--color-unread-bg)] text-[#16A34A] text-[10px] font-bold">
                {unread}
              </span>
            )}
          </div>
          {unread > 0 && (
            <button
              onClick={markAllRead}
              className="text-[11px] font-semibold text-primary hover:text-[#16A34A] cursor-pointer transition-colors"
            >
              Tandai semua dibaca
            </button>
          )}
        </div>

        {/* List */}
        {notifs.length > 0 ? (
          <div className="overflow-y-auto flex-1">
            {notifs.map((n) => {
              const done = quickDone[n.id]
              return (
                <div
                  key={n.id}
                  className={`flex gap-3 px-4 py-3 border-b border-border last:border-0 transition-colors ${
                    !n.dibaca
                      ? 'bg-[var(--color-unread-bg)] hover:bg-[#E8FDF0]'
                      : 'bg-white hover:bg-muted'
                  }`}
                >
                  {/* Unread dot + icon */}
                  <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        !n.dibaca ? 'bg-primary' : 'bg-transparent'
                      }`}
                    />
                    <div className="w-7 h-7 rounded-md bg-muted flex items-center justify-center text-[var(--color-muted)]">
                      {n.icon}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm leading-snug ${
                        n.dibaca
                          ? 'text-muted-foreground'
                          : 'text-foreground'
                      }`}
                    >
                      {n.pesan}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-1">{n.waktu}</p>

                    {/* Quick action buttons */}
                    {n.quickAction && !done && (
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleQuick(n.id, 'approved')}
                          className="text-[11px] font-semibold px-3 py-1.5 bg-primary text-white rounded-md hover:bg-[#16A34A] cursor-pointer transition-colors"
                        >
                          Setujui
                        </button>
                        <button
                          onClick={() => handleQuick(n.id, 'rejected')}
                          className="text-[11px] font-semibold px-3 py-1.5 border border-border text-[#374151] rounded-md hover:bg-muted cursor-pointer transition-colors"
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                    {n.quickAction && done && (
                      <div className="mt-2">
                        <Badge
                          variant={done === 'approved' ? 'success' : 'danger'}
                        >
                          {done === 'approved' ? (
                            <>
                              <Check size={10} /> Disetujui
                            </>
                          ) : (
                            <>
                              <X size={10} /> Ditolak
                            </>
                          )}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-10 px-4">
            <div className="w-12 h-12 flex items-center justify-center mb-3 text-[#D1D5DB]">
              <BellOff size={40} />
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Belum ada notifikasi baru
            </p>
          </div>
        )}

        {/* Footer */}
        {notifs.length > 0 && (
          <div className="border-t border-border shrink-0">
            <button className="w-full py-3 text-[12px] font-semibold text-primary hover:text-[#16A34A] hover:bg-muted transition-colors cursor-pointer">
              Lihat semua notifikasi
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
