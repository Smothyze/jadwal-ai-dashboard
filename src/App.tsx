import { useState } from 'react'
import type { Page } from '@/types'
import { STORE_NAME, TODAY, NAV_ITEMS } from '@/data/constants'
import { NOTIF_INIT, approvalLog } from '@/data/mock'
import { AppHeader } from '@/components/layout/AppHeader'
import { BottomNav } from '@/components/layout/BottomNav'
import { OverviewPage } from '@/pages/OverviewPage'
import { JadwalPage } from '@/pages/JadwalPage'
import { KaryawanPage } from '@/pages/KaryawanPage'
import { LaporanPage } from '@/pages/LaporanPage'
import { ApprovalPage } from '@/pages/ApprovalPage'

export default function App() {
  const [page, setPage] = useState<Page>('overview')
  const [notifOpen, setNotifOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const pending = approvalLog.filter(a => a.status === 'pending').length
  const unreadCount = NOTIF_INIT.filter(n => !n.dibaca).length

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans pb-16 sm:pb-0">

      <AppHeader
        page={page}
        pending={pending}
        unreadCount={unreadCount}
        notifOpen={notifOpen}
        accountOpen={accountOpen}
        onSelect={setPage}
        onNotifToggle={() => { setNotifOpen(!notifOpen); setAccountOpen(false) }}
        onAccountToggle={() => { setAccountOpen(!accountOpen); setNotifOpen(false) }}
      />

      <div className="border-b border-[#E5E7EB] bg-white shadow-2xs">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-3">
          <p className="text-[10px] sm:text-[11px] text-[#9CA3AF] tracking-wide">{STORE_NAME} · {TODAY}</p>
          <h1 className="text-base sm:text-lg font-bold text-[#111827] leading-snug mt-0.5">
            {NAV_ITEMS.find(n => n.key === page)?.label}
          </h1>
        </div>
      </div>

      <main className="flex-1">
        <div className="max-w-screen-xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6">
          {page === 'overview' && <OverviewPage goTo={setPage} />}
          {page === 'jadwal'   && <JadwalPage />}
          {page === 'karyawan' && <KaryawanPage />}
          {page === 'laporan'  && <LaporanPage />}
          {page === 'approval' && <ApprovalPage />}
        </div>
      </main>

      <BottomNav page={page} pending={pending} onSelect={setPage} />

    </div>
  )
}
