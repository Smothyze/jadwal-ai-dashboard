import React, { createContext, useContext, useState, useEffect } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

export type Page = 'overview' | 'jadwal' | 'karyawan' | 'laporan' | 'approval'
export type ApprovalStatus = 'approved' | 'rejected' | 'pending'
export type ShiftType = 'pagi' | 'sore' | 'malam'
export type RoleType = 'Barista' | 'Kasir' | 'Pelayan' | 'Dapur'

export interface Karyawan {
  id: number
  nama: string
  ini: string
  role: RoleType
  jamMinggu: number
  rate: number
  status: 'aktif' | 'cuti'
  telat: number
  bergabung: string
  telp: string
}

export interface ApprovalItem {
  id: number
  tgl: string
  nama: string
  ini: string
  jenis: string
  status: ApprovalStatus
  diproses: string
  waktu: string
  detail?: string
}

export interface AktivitasItem {
  id: number
  pesan: string
  waktu: string
  type: 'request' | 'info' | 'warning'
}

export interface ChatMessage {
  id: number
  sender: 'owner' | 'bot' | string // 'RK', 'DP', etc.
  senderName: string
  text: string
  timestamp: string
  isBot: boolean
  isVoiceNote?: boolean
  docUrl?: string
  docName?: string
}

export interface DailyLabor {
  hari: string
  mingguIni: number
  mingguLalu: number
  revenue: number
}

export interface WeeklyLaborTrend {
  x: string
  v: number
  revenue: number
}

export interface JadwalShift {
  nama: string
  ini: string
  konflik?: boolean
  catatan?: string
}

export type JadwalData = Record<string, Record<ShiftType, JadwalShift[]>>

export interface PayrollItem {
  id: number
  karyawanId: number
  nama: string
  ini: string
  role: RoleType
  jamKerja: number
  rate: number
  lembur: number // jam lembur
  potongan: number // nominal potongan (Rp)
}

interface JadwalContextType {
  karyawan: Karyawan[]
  jadwal: JadwalData
  approvalLog: ApprovalItem[]
  aktivitas: AktivitasItem[]
  chatHistory: ChatMessage[]
  payrollList: PayrollItem[]
  dailyLabor: DailyLabor[]
  weeklyLabor: WeeklyLaborTrend[]
  
  // Karyawan Actions
  addKaryawan: (k: Omit<Karyawan, 'id' | 'jamMinggu' | 'telat'>) => void
  updateKaryawan: (id: number, k: Partial<Karyawan>) => void
  deleteKaryawan: (id: number) => void
  
  // Jadwal Actions
  assignShift: (hari: string, shift: ShiftType, karyawanIni: string) => void
  unassignShift: (hari: string, shift: ShiftType, karyawanIni: string) => void
  setJadwalDataDirectly: (data: JadwalData) => void
  triggerAiGenerate: () => Promise<void>
  
  // Approval Actions
  approveRequest: (id: number, reviewer?: string) => void
  rejectRequest: (id: number, reviewer?: string) => void
  
  // Payroll Actions
  updatePayroll: (id: number, lembur: number, potongan: number) => void
  
  // Chat Actions
  sendChatMessage: (senderId: string, text: string) => void
  clearChat: () => void
}

const JadwalContext = createContext<JadwalContextType | undefined>(undefined)

// ─── Initial Mock Data ────────────────────────────────────────────────────────

const INITIAL_KARYAWAN: Karyawan[] = [
  { id: 1, nama: 'Rina Kusuma', ini: 'RK', role: 'Barista', jamMinggu: 40, rate: 15000, status: 'aktif', telat: 0, bergabung: 'Jan 2023', telp: '081234567801' },
  { id: 2, nama: 'Dian Pratiwi', ini: 'DP', role: 'Kasir', jamMinggu: 48, rate: 14000, status: 'aktif', telat: 2, bergabung: 'Mar 2023', telp: '081234567802' },
  { id: 3, nama: 'Agus Setiawan', ini: 'AS', role: 'Barista', jamMinggu: 40, rate: 15000, status: 'aktif', telat: 1, bergabung: 'Jun 2022', telp: '081234567803' },
  { id: 4, nama: 'Sari Wulandari', ini: 'SW', role: 'Pelayan', jamMinggu: 0, rate: 13000, status: 'cuti', telat: 0, bergabung: 'Sep 2023', telp: '081234567804' },
  { id: 5, nama: 'Benny Hasan', ini: 'BH', role: 'Dapur', jamMinggu: 48, rate: 14000, status: 'aktif', telat: 3, bergabung: 'Feb 2022', telp: '081234567805' },
  { id: 6, nama: 'Fitri Amalia', ini: 'FA', role: 'Kasir', jamMinggu: 40, rate: 14000, status: 'aktif', telat: 0, bergabung: 'Apr 2024', telp: '081234567806' },
  { id: 7, nama: 'Rudi Hartanto', ini: 'RH', role: 'Pelayan', jamMinggu: 32, rate: 13000, status: 'aktif', telat: 1, bergabung: 'Nov 2023', telp: '081234567807' },
  { id: 8, nama: 'Maya Indah', ini: 'MI', role: 'Barista', jamMinggu: 40, rate: 15000, status: 'aktif', telat: 0, bergabung: 'Aug 2024', telp: '081234567808' },
]

const INITIAL_JADWAL: JadwalData = {
  Sen: { pagi: [{ nama: 'Rina Kusuma', ini: 'RK' }, { nama: 'Fitri Amalia', ini: 'FA' }], sore: [{ nama: 'Dian Pratiwi', ini: 'DP' }, { nama: 'Rudi Hartanto', ini: 'RH' }], malam: [{ nama: 'Benny Hasan', ini: 'BH' }] },
  Sel: { pagi: [{ nama: 'Agus Setiawan', ini: 'AS' }, { nama: 'Maya Indah', ini: 'MI' }], sore: [{ nama: 'Dian Pratiwi', ini: 'DP' }, { nama: 'Fitri Amalia', ini: 'FA', konflik: true, catatan: 'Overlap dengan shift Rina' }], malam: [{ nama: 'Benny Hasan', ini: 'BH' }] },
  Rab: { pagi: [{ nama: 'Rina Kusuma', ini: 'RK' }], sore: [{ nama: 'Agus Setiawan', ini: 'AS' }, { nama: 'Rudi Hartanto', ini: 'RH' }], malam: [] },
  Kam: { pagi: [], sore: [{ nama: 'Dian Pratiwi', ini: 'DP' }, { nama: 'Maya Indah', ini: 'MI' }], malam: [{ nama: 'Benny Hasan', ini: 'BH', konflik: true, catatan: 'Jadwal bentrok — perlu pengganti shift pagi' }] },
  Jum: { pagi: [{ nama: 'Rina Kusuma', ini: 'RK' }, { nama: 'Agus Setiawan', ini: 'AS' }], sore: [{ nama: 'Fitri Amalia', ini: 'FA' }, { nama: 'Rudi Hartanto', ini: 'RH' }], malam: [{ nama: 'Benny Hasan', ini: 'BH' }] },
  Sab: { pagi: [{ nama: 'Maya Indah', ini: 'MI' }, { nama: 'Agus Setiawan', ini: 'AS' }], sore: [{ nama: 'Dian Pratiwi', ini: 'DP' }, { nama: 'Rudi Hartanto', ini: 'RH' }], malam: [] },
  Min: { pagi: [{ nama: 'Maya Indah', ini: 'MI' }], sore: [{ nama: 'Fitri Amalia', ini: 'FA' }, { nama: 'Dian Pratiwi', ini: 'DP' }], malam: [{ nama: 'Benny Hasan', ini: 'BH' }] },
}

const INITIAL_APPROVALS: ApprovalItem[] = [
  { id: 1, tgl: '15 Jul 2025', nama: 'Rina Kusuma', ini: 'RK', jenis: 'Tukar Shift', status: 'pending', diproses: '—', waktu: '—', detail: 'Tukar shift dengan Agus — Rabu 16 Jul' },
  { id: 2, tgl: '15 Jul 2025', nama: 'Sari Wulandari', ini: 'SW', jenis: 'Cuti Tahunan', status: 'pending', diproses: '—', waktu: '—', detail: 'Cuti Tahunan — 20–22 Juli 2025' },
  { id: 3, tgl: '14 Jul 2025', nama: 'Dian Pratiwi', ini: 'DP', jenis: 'Izin Sakit', status: 'approved', diproses: 'Owner', waktu: '14 Jul, 14:20', detail: 'Izin Sakit dengan Surat Dokter' },
  { id: 4, tgl: '13 Jul 2025', nama: 'Benny Hasan', ini: 'BH', jenis: 'Lembur', status: 'rejected', diproses: 'Owner', waktu: '13 Jul, 19:05', detail: 'Lembur 3 jam weekend' },
  { id: 5, tgl: '12 Jul 2025', nama: 'Agus Setiawan', ini: 'AS', jenis: 'Izin Keluarga', status: 'approved', diproses: 'Owner', waktu: '12 Jul, 09:30', detail: 'Izin pernikahan keluarga' },
  { id: 6, tgl: '10 Jul 2025', nama: 'Fitri Amalia', ini: 'FA', jenis: 'Tukar Shift', status: 'approved', diproses: 'Owner', waktu: '11 Jul, 08:10', detail: 'Tukar shift Kamis sore dengan Rudi' },
  { id: 7, tgl: '08 Jul 2025', nama: 'Rudi Hartanto', ini: 'RH', jenis: 'Cuti Tahunan', status: 'rejected', diproses: 'Owner', waktu: '09 Jul, 11:45', detail: 'Cuti Tahunan 5 hari kerja' },
  { id: 8, tgl: '05 Jul 2025', nama: 'Maya Indah', ini: 'MI', jenis: 'Izin Sakit', status: 'approved', diproses: 'Auto', waktu: '05 Jul, 07:00', detail: 'Izin demam biasa' },
]

const INITIAL_AKTIVITAS: AktivitasItem[] = [
  { id: 1, pesan: 'Rina Kusuma mengajukan tukar shift dengan Agus — Rabu 16 Jul', waktu: '2 jam lalu', type: 'request' },
  { id: 2, pesan: 'Jadwal minggu depan (21–27 Jul) sudah dipublikasikan', waktu: '4 jam lalu', type: 'info' },
  { id: 3, pesan: 'Sari Wulandari mengajukan cuti — 20–22 Juli 2025', waktu: '5 jam lalu', type: 'request' },
  { id: 4, pesan: 'Konflik jadwal terdeteksi: Kamis 17 Jul shift pagi kosong', waktu: 'Kemarin', type: 'warning' },
  { id: 5, pesan: 'Benny Hasan konfirmasi shift Sabtu via WhatsApp', waktu: 'Kemarin', type: 'info' },
]

const INITIAL_LABOR_HARIAN: DailyLabor[] = [
  { hari: 'Sen', mingguIni: 420000, mingguLalu: 380000, revenue: 1850000 },
  { hari: 'Sel', mingguIni: 390000, mingguLalu: 410000, revenue: 1620000 },
  { hari: 'Rab', mingguIni: 450000, mingguLalu: 420000, revenue: 1980000 },
  { hari: 'Kam', mingguIni: 410000, mingguLalu: 390000, revenue: 1750000 },
  { hari: 'Jum', mingguIni: 480000, mingguLalu: 460000, revenue: 2100000 },
  { hari: 'Sab', mingguIni: 560000, mingguLalu: 500000, revenue: 2750000 },
  { hari: 'Min', mingguIni: 530000, mingguLalu: 480000, revenue: 2450000 },
]

const INITIAL_LABOR_MINGGUAN: WeeklyLaborTrend[] = [
  { x: 'M−7', v: 2600000, revenue: 11200000 },
  { x: 'M−6', v: 2750000, revenue: 11800000 },
  { x: 'M−5', v: 2480000, revenue: 10900000 },
  { x: 'M−4', v: 2900000, revenue: 12500000 },
  { x: 'M−3', v: 2650000, revenue: 11400000 },
  { x: 'M−2', v: 2820000, revenue: 12100000 },
  { x: 'M−1', v: 3100000, revenue: 13200000 },
  { x: 'Ini',  v: 3240000, revenue: 14450000 },
]

const INITIAL_CHAT_HISTORY: ChatMessage[] = [
  { id: 1, sender: 'RK', senderName: 'Rina Kusuma', text: 'Halo Jadwal.ai, saya Rina. Saya mau mengajukan tukar shift hari Rabu dengan Agus.', timestamp: '15 Jul, 10:15', isBot: false },
  { id: 2, sender: 'bot', senderName: 'Jadwal.ai Assistant', text: 'Halo Rina! Pengajuan tukar shift Anda untuk hari Rabu (16 Juli) dengan Agus Setiawan telah diterima dan sedang menunggu persetujuan dari Owner Budi Santoso.', timestamp: '15 Jul, 10:15', isBot: true },
  { id: 3, sender: 'owner', senderName: 'Budi Santoso', text: 'Berapa labor cost toko saya minggu ini?', timestamp: '15 Jul, 11:30', isBot: false },
  { id: 4, sender: 'bot', senderName: 'Jadwal.ai Assistant', text: 'Halo Pak Budi! Berikut adalah ringkasan labor cost toko Anda:\n\n• Total Labor Cost: Rp 3.240.000\n• Total Revenue (Estimasi): Rp 14.450.000\n• Rasio Labor Cost: 22,4% (Kategori: SEHAT < 25%)\n\nAnda dapat mendengarkan detail laporan visual dan suara melalui pesan suara berikut.', timestamp: '15 Jul, 11:31', isBot: true, isVoiceNote: true },
]

// ─── Provider Component ───────────────────────────────────────────────────────

export const StateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [karyawan, setKaryawan] = useState<Karyawan[]>(() => {
    const saved = localStorage.getItem('ja_karyawan')
    return saved ? JSON.parse(saved) : INITIAL_KARYAWAN
  })

  const [jadwal, setJadwal] = useState<JadwalData>(() => {
    const saved = localStorage.getItem('ja_jadwal')
    return saved ? JSON.parse(saved) : INITIAL_JADWAL
  })

  const [approvalLog, setApprovalLog] = useState<ApprovalItem[]>(() => {
    const saved = localStorage.getItem('ja_approvals')
    return saved ? JSON.parse(saved) : INITIAL_APPROVALS
  })

  const [aktivitas, setAktivitas] = useState<AktivitasItem[]>(() => {
    const saved = localStorage.getItem('ja_aktivitas')
    return saved ? JSON.parse(saved) : INITIAL_AKTIVITAS
  })

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('ja_chathistory')
    return saved ? JSON.parse(saved) : INITIAL_CHAT_HISTORY
  })

  const [payrollList, setPayrollList] = useState<PayrollItem[]>(() => {
    const saved = localStorage.getItem('ja_payroll')
    if (saved) return JSON.parse(saved)
    // Map initial karyawan to payroll
    return INITIAL_KARYAWAN.map(k => ({
      id: k.id,
      karyawanId: k.id,
      nama: k.nama,
      ini: k.ini,
      role: k.role,
      jamKerja: k.jamMinggu,
      rate: k.rate,
      lembur: 0,
      potongan: k.telat * 20000 // Potongan telat Rp 20.000 per kejadian
    }))
  })

  // Synchronize localStorage
  useEffect(() => {
    localStorage.setItem('ja_karyawan', JSON.stringify(karyawan))
    // Recalculate employee hours when schedule changes
    const updatedKaryawan = karyawan.map(k => {
      let hours = 0
      Object.keys(jadwal).forEach(hari => {
        Object.keys(jadwal[hari]).forEach(shift => {
          const list = jadwal[hari][shift as ShiftType]
          if (list.some(s => s.ini === k.ini)) {
            hours += 8 // Each shift is 8 hours
          }
        })
      })
      return { ...k, jamMinggu: hours }
    })
    
    // Check if hours actually changed to avoid loop
    const hoursChanged = updatedKaryawan.some((k, i) => k.jamMinggu !== karyawan[i]?.jamMinggu)
    if (hoursChanged) {
      setKaryawan(updatedKaryawan)
      // also update payroll hours
      setPayrollList(prev => prev.map(p => {
        const emp = updatedKaryawan.find(e => e.id === p.karyawanId)
        return emp ? { ...p, jamKerja: emp.jamMinggu } : p
      }))
    }
  }, [jadwal])

  useEffect(() => {
    localStorage.setItem('ja_karyawan', JSON.stringify(karyawan))
  }, [karyawan])

  useEffect(() => {
    localStorage.setItem('ja_jadwal', JSON.stringify(jadwal))
  }, [jadwal])

  useEffect(() => {
    localStorage.setItem('ja_approvals', JSON.stringify(approvalLog))
  }, [approvalLog])

  useEffect(() => {
    localStorage.setItem('ja_aktivitas', JSON.stringify(aktivitas))
  }, [aktivitas])

  useEffect(() => {
    localStorage.setItem('ja_chathistory', JSON.stringify(chatHistory))
  }, [chatHistory])

  useEffect(() => {
    localStorage.setItem('ja_payroll', JSON.stringify(payrollList))
  }, [payrollList])

  // Helper: Add new activity
  const addAktivitas = (pesan: string, type: 'info' | 'request' | 'warning' = 'info') => {
    setAktivitas(prev => [
      { id: Date.now(), pesan, waktu: 'Baru saja', type },
      ...prev.slice(0, 15) // Keep last 15
    ])
  }

  // ─── CRUD Karyawan ──────────────────────────────────────────────────────────

  const addKaryawan = (k: Omit<Karyawan, 'id' | 'jamMinggu' | 'telat'>) => {
    const newId = karyawan.length > 0 ? Math.max(...karyawan.map(e => e.id)) + 1 : 1
    const newKaryawan: Karyawan = {
      ...k,
      id: newId,
      jamMinggu: 0,
      telat: 0
    }
    setKaryawan(prev => [...prev, newKaryawan])
    setPayrollList(prev => [...prev, {
      id: newId,
      karyawanId: newId,
      nama: k.nama,
      ini: k.ini,
      role: k.role,
      jamKerja: 0,
      rate: k.rate,
      lembur: 0,
      potongan: 0
    }])
    addAktivitas(`Karyawan baru bergabung: ${k.nama} (${k.role})`, 'info')
  }

  const updateKaryawan = (id: number, fields: Partial<Karyawan>) => {
    setKaryawan(prev => prev.map(k => k.id === id ? { ...k, ...fields } : k))
    setPayrollList(prev => prev.map(p => {
      if (p.karyawanId === id) {
        return {
          ...p,
          nama: fields.nama ?? p.nama,
          ini: fields.ini ?? p.ini,
          role: fields.role ?? p.role,
          rate: fields.rate ?? p.rate,
        }
      }
      return p
    }))
    const emp = karyawan.find(k => k.id === id)
    if (emp) {
      addAktivitas(`Profil karyawan ${emp.nama} diperbarui`, 'info')
    }
  }

  const deleteKaryawan = (id: number) => {
    const emp = karyawan.find(k => k.id === id)
    if (!emp) return
    
    // Remove from state
    setKaryawan(prev => prev.filter(k => k.id !== id))
    setPayrollList(prev => prev.filter(p => p.karyawanId !== id))
    
    // Clean scheduled shifts for this employee
    setJadwal(prev => {
      const updated = { ...prev }
      Object.keys(updated).forEach(hari => {
        Object.keys(updated[hari]).forEach(shift => {
          updated[hari][shift as ShiftType] = updated[hari][shift as ShiftType].filter(s => s.ini !== emp.ini)
        })
      })
      return updated
    })

    addAktivitas(`Karyawan dinonaktifkan: ${emp.nama}`, 'warning')
  }

  // ─── CRUD Jadwal ────────────────────────────────────────────────────────────

  const assignShift = (hari: string, shift: ShiftType, karyawanIni: string) => {
    const emp = karyawan.find(k => k.ini === karyawanIni)
    if (!emp) return

    setJadwal(prev => {
      const dayData = prev[hari] ? { ...prev[hari] } : { pagi: [], sore: [], malam: [] }
      const shiftList = dayData[shift] ? [...dayData[shift]] : []
      
      // Check if already assigned
      if (shiftList.some(s => s.ini === karyawanIni)) return prev

      // Check conflict (e.g. employee already assigned to another shift on same day)
      let konflik = false
      let catatan = ''
      
      Object.keys(dayData).forEach(sKey => {
        if (sKey !== shift && dayData[sKey as ShiftType].some(s => s.ini === karyawanIni)) {
          konflik = true
          catatan = `Overlap shift: ${karyawanIni} bertugas di ${sKey} & ${shift}`
        }
      })

      const newEntry: JadwalShift = {
        nama: emp.nama,
        ini: emp.ini,
        ...(konflik ? { konflik, catatan } : {})
      }

      const updated = {
        ...prev,
        [hari]: {
          ...dayData,
          [shift]: [...shiftList, newEntry]
        }
      }
      return updated
    })

    addAktivitas(`Menugaskan ${emp.nama} ke shift ${shift} hari ${hari}`, 'info')
  }

  const unassignShift = (hari: string, shift: ShiftType, karyawanIni: string) => {
    setJadwal(prev => {
      if (!prev[hari] || !prev[hari][shift]) return prev
      const updated = {
        ...prev,
        [hari]: {
          ...prev[hari],
          [shift]: prev[hari][shift].filter(s => s.ini !== karyawanIni)
        }
      }
      return updated
    })
    
    const emp = karyawan.find(k => k.ini === karyawanIni)
    if (emp) {
      addAktivitas(`Menghapus ${emp.nama} dari shift ${shift} hari ${hari}`, 'info')
    }
  }

  const setJadwalDataDirectly = (data: JadwalData) => {
    setJadwal(data)
  }

  const triggerAiGenerate = async () => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Auto-generate optimal shifts
    // Rules: Assign 1-2 people per shift based on active state and role balance
    const activeKaryawan = karyawan.filter(k => k.status === 'aktif')
    if (activeKaryawan.length === 0) return

    const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
    const SHIFTS: ShiftType[] = ['pagi', 'sore', 'malam']
    
    const newJadwal: JadwalData = {} as JadwalData

    HARI.forEach((hari) => {
      newJadwal[hari] = { pagi: [], sore: [], malam: [] }
      
      SHIFTS.forEach((shift) => {
        // Simple assignment logic: pick 1-2 random employees depending on day
        const isWeekend = hari === 'Sab' || hari === 'Min'
        const slotsNeeded = isWeekend ? 2 : 1
        
        // Filter by role preference if possible
        let candidates = [...activeKaryawan]
        if (shift === 'pagi') {
          // Kasir & Barista prefer pagi/sore
          candidates = activeKaryawan.filter(k => k.role === 'Kasir' || k.role === 'Barista')
        } else if (shift === 'malam') {
          // Dapur/Barista prefer malam
          candidates = activeKaryawan.filter(k => k.role === 'Dapur' || k.role === 'Barista')
        }
        if (candidates.length === 0) candidates = [...activeKaryawan]

        // Shuffle candidates
        candidates.sort(() => Math.random() - 0.5)

        const selected = candidates.slice(0, slotsNeeded)
        newJadwal[hari][shift] = selected.map(k => ({
          nama: k.nama,
          ini: k.ini
        }))
      })
    })

    setJadwal(newJadwal)
    addAktivitas('AI berhasil men-generate jadwal shift optimal untuk minggu depan!', 'info')
  }

  // ─── Approval Actions ───────────────────────────────────────────────────────

  const approveRequest = (id: number, reviewer = 'Owner') => {
    let requestItem: ApprovalItem | undefined
    
    setApprovalLog(prev => prev.map(a => {
      if (a.id === id) {
        requestItem = a
        const now = new Date()
        const waktuStr = `${now.getDate()} ${now.toLocaleString('id-ID', { month: 'short' })}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
        return { ...a, status: 'approved', diproses: reviewer, waktu: waktuStr }
      }
      return a
    }))

    if (requestItem) {
      addAktivitas(`Request ${requestItem.jenis} dari ${requestItem.nama} DISETUJUI oleh ${reviewer}`, 'info')
      
      // Execute the request side effects:
      if (requestItem.jenis === 'Cuti Tahunan' || requestItem.jenis.includes('Cuti')) {
        // Change status to cuti
        setKaryawan(prev => prev.map(k => k.ini === requestItem!.ini ? { ...k, status: 'cuti' } : k))
      } else if (requestItem.jenis === 'Tukar Shift') {
        // If it's a shift swap, we can swap some shifts or clear conflict
        addAktivitas(`Jadwal shift ${requestItem.nama} telah ditukar dan disesuaikan`, 'info')
      }
    }
  }

  const rejectRequest = (id: number, reviewer = 'Owner') => {
    let requestItem: ApprovalItem | undefined

    setApprovalLog(prev => prev.map(a => {
      if (a.id === id) {
        requestItem = a
        const now = new Date()
        const waktuStr = `${now.getDate()} ${now.toLocaleString('id-ID', { month: 'short' })}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
        return { ...a, status: 'rejected', diproses: reviewer, waktu: waktuStr }
      }
      return a
    }))

    if (requestItem) {
      addAktivitas(`Request ${requestItem.jenis} dari ${requestItem.nama} DITOLAK oleh ${reviewer}`, 'warning')
    }
  }

  // ─── Payroll Actions ────────────────────────────────────────────────────────

  const updatePayroll = (id: number, lembur: number, potongan: number) => {
    setPayrollList(prev => prev.map(p => p.id === id ? { ...p, lembur, potongan } : p))
  }

  // ─── WhatsApp Chatbot Logic ──────────────────────────────────────────────────

  const sendChatMessage = (senderId: string, text: string) => {
    const now = new Date()
    const timestamp = `${now.getDate()} ${now.toLocaleString('id-ID', { month: 'short' })}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    
    let senderName = 'Unknown'
    if (senderId === 'owner') {
      senderName = 'Budi Santoso (Owner)'
    } else {
      const emp = karyawan.find(k => k.ini === senderId)
      senderName = emp ? emp.nama : senderId
    }

    const newUserMsg: ChatMessage = {
      id: Date.now(),
      sender: senderId,
      senderName,
      text,
      timestamp,
      isBot: false
    }

    setChatHistory(prev => [...prev, newUserMsg])

    // Trigger AI bot response
    setTimeout(() => {
      const botResponse = generateBotReply(senderId, senderName, text)
      setChatHistory(prev => [...prev, botResponse])
    }, 1200)
  }

  const generateBotReply = (senderId: string, senderName: string, text: string): ChatMessage => {
    const now = new Date()
    const timestamp = `${now.getDate()} ${now.toLocaleString('id-ID', { month: 'short' })}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    const lower = text.toLowerCase()
    
    const botMsg: ChatMessage = {
      id: Date.now() + 1,
      sender: 'bot',
      senderName: 'Jadwal.ai Assistant',
      text: '',
      timestamp,
      isBot: true
    }

    // 1. OWNER CONTEXT
    if (senderId === 'owner') {
      // 1a. Labor Cost Report request
      if (lower.includes('labor') || lower.includes('cost') || lower.includes('laporan') || lower.includes('biaya') || lower.includes('revenue')) {
        // Calculate dynamic cost vs revenue
        const totalCost = payrollList.reduce((s, p) => s + (p.jamKerja * p.rate) + (p.lembur * p.rate * 1.5) - p.potongan, 0)
        const totalRevenue = INITIAL_LABOR_HARIAN.reduce((s, d) => s + d.revenue, 0)
        const ratio = ((totalCost / totalRevenue) * 100).toFixed(1)
        
        botMsg.text = `Halo Pak Budi! Berikut adalah ringkasan laporan labor cost toko Anda minggu ini:\n\n` +
          `• Total Labor Cost: Rp ${totalCost.toLocaleString('id-ID')}\n` +
          `• Estimasi Revenue: Rp ${totalRevenue.toLocaleString('id-ID')}\n` +
          `• Rasio Labor Cost: ${ratio}% (${Number(ratio) < 25 ? 'SEHAT < 25%' : 'PERLU PERHATIAN > 25%'})\n\n` +
          `Silakan klik tombol Laporan Labor Cost di dashboard Anda untuk melihat analisis per hari.\n\n` +
          `Anda juga dapat mendengarkan rekaman ringkasan suara melalui tombol voice note di bawah.`
        botMsg.isVoiceNote = true
        return botMsg
      }

      // 1b. Generate Schedule request
      if (lower.includes('generate') || lower.includes('buat jadwal') || lower.includes('jadwal baru')) {
        botMsg.text = `Baik Pak Budi, saya sedang memproses *Auto-Generate Jadwal Shift Optimal* untuk minggu depan.\n\n` +
          `Sistem akan menganalisis histori traffic POS dan ketersediaan karyawan...\n\n` +
          `Jadwal baru berhasil dibuat dan disimpan sebagai *Draft*. Silakan periksa tab Jadwal di dashboard untuk review.`
        
        // Trigger auto-schedule in dashboard
        setTimeout(() => {
          triggerAiGenerate()
        }, 500)
        return botMsg
      }

      // 1c. Approve / Reject dynamic via chat
      if (lower.startsWith('setuju') || lower.startsWith('terima') || lower.startsWith('approve')) {
        const pending = approvalLog.find(a => a.status === 'pending')
        if (pending) {
          approveRequest(pending.id, 'Owner (via WA)')
          botMsg.text = `Baik Pak Budi, request *${pending.jenis}* dari *${pending.nama}* telah berhasil **DISETUJUI**.\n\nJadwal kerja di dashboard telah diperbarui otomatis.`
        } else {
          botMsg.text = `Saat ini tidak ada pengajuan pending yang perlu disetujui, Pak Budi.`
        }
        return botMsg
      }

      if (lower.startsWith('tolak') || lower.startsWith('reject')) {
        const pending = approvalLog.find(a => a.status === 'pending')
        if (pending) {
          rejectRequest(pending.id, 'Owner (via WA)')
          botMsg.text = `Baik Pak Budi, request *${pending.jenis}* dari *${pending.nama}* telah **DITOLAK**.\n\nSistem telah mengirimkan notifikasi penolakan ke karyawan.`
        } else {
          botMsg.text = `Saat ini tidak ada pengajuan pending yang perlu ditolak.`
        }
        return botMsg
      }

      // Default Owner reply
      botMsg.text = `Halo Pak Budi! Saya Asisten AI Jadwal.ai Anda. Anda bisa meminta laporan labor cost, meminta saya membuat jadwal baru ("generate jadwal"), atau memproses pengajuan cuti staff dengan membalas "SETUJU" atau "TOLAK".`
      return botMsg
    }

    // 2. EMPLOYEE CONTEXT (e.g. RK, DP, AS, SW, etc.)
    const emp = karyawan.find(k => k.ini === senderId)
    const empName = emp ? emp.nama : senderName

    // 2a. Request Cuti (Leave)
    if (lower.includes('cuti') || lower.includes('libur') || lower.includes('izin') || lower.includes('sakit')) {
      const typeStr = lower.includes('sakit') ? 'Izin Sakit' : 'Cuti Tahunan'
      const detailStr = text.length > 50 ? text : `Pengajuan ${typeStr} via Chat`
      
      const newApproval: ApprovalItem = {
        id: Date.now(),
        tgl: `${now.getDate()} ${now.toLocaleString('id-ID', { month: 'short' })} ${now.getFullYear()}`,
        nama: empName,
        ini: senderId,
        jenis: typeStr,
        status: 'pending',
        diproses: '—',
        waktu: '—',
        detail: detailStr
      }

      setApprovalLog(prev => [newApproval, ...prev])
      addAktivitas(`${empName} mengajukan ${typeStr} via WhatsApp`, 'request')

      botMsg.text = `Halo ${empName}, pengajuan *${typeStr}* Anda telah berhasil diajukan ke Owner Pak Budi Santoso.\n\nStatus pengajuan saat ini: *Menunggu Persetujuan*.\n\nKami akan mengabari Anda segera setelah keputusan dibuat.`
      return botMsg
    }

    // 2b. Request Swap Shift
    if (lower.includes('tukar') || lower.includes('ganti') || lower.includes('swap')) {
      const newApproval: ApprovalItem = {
        id: Date.now(),
        tgl: `${now.getDate()} ${now.toLocaleString('id-ID', { month: 'short' })} ${now.getFullYear()}`,
        nama: empName,
        ini: senderId,
        jenis: 'Tukar Shift',
        status: 'pending',
        diproses: '—',
        waktu: '—',
        detail: `Request tukar shift via chat: "${text}"`
      }

      setApprovalLog(prev => [newApproval, ...prev])
      addAktivitas(`${empName} mengajukan Tukar Shift via WhatsApp`, 'request')

      botMsg.text = `Halo ${empName}, permintaan *Tukar Shift* Anda sudah dicatat di sistem dan diajukan ke Pak Budi Santoso.\n\nMohon tunggu konfirmasi persetujuan dari Owner.`
      return botMsg
    }

    // Default Employee reply
    botMsg.text = `Halo ${empName}! Saya Asisten AI Jadwal.ai.\n\nAnda dapat mengajukan cuti atau izin langsung lewat chat ini. Contoh:\n• "Saya mau cuti tanggal 20-22 Juli karena urusan keluarga"\n• "Tolong ganti shift saya hari Kamis sore dengan Rina"\n• "Saya hari ini izin sakit demam"`
    return botMsg
  }

  const clearChat = () => {
    setChatHistory([])
  }

  return (
    <JadwalContext.Provider value={{
      karyawan,
      jadwal,
      approvalLog,
      aktivitas,
      chatHistory,
      payrollList,
      dailyLabor: INITIAL_LABOR_HARIAN,
      weeklyLabor: INITIAL_LABOR_MINGGUAN,
      addKaryawan,
      updateKaryawan,
      deleteKaryawan,
      assignShift,
      unassignShift,
      setJadwalDataDirectly,
      triggerAiGenerate,
      approveRequest,
      rejectRequest,
      updatePayroll,
      sendChatMessage,
      clearChat
    }}>
      {children}
    </JadwalContext.Provider>
  )
}

export const useJadwalState = () => {
  const context = useContext(JadwalContext)
  if (context === undefined) {
    throw new Error('useJadwalState must be used within a StateProvider')
  }
  return context
}
