import type { Karyawan, LaborHarian, LaborMingguan, Aktivitas, ApprovalLogItem, NotifItem, JadwalEntry, ShiftType } from '@/types'
import { I } from '@/data/constants'

export const karyawanData: Karyawan[] = [
  { id:1, nama:'Rina Kusuma',    ini:'RK', role:'Barista', jamMinggu:40, rate:15000, status:'aktif', telat:0, bergabung:'Jan 2023' },
  { id:2, nama:'Dian Pratiwi',   ini:'DP', role:'Kasir',   jamMinggu:48, rate:14000, status:'aktif', telat:2, bergabung:'Mar 2023' },
  { id:3, nama:'Agus Setiawan',  ini:'AS', role:'Barista', jamMinggu:40, rate:15000, status:'aktif', telat:1, bergabung:'Jun 2022' },
  { id:4, nama:'Sari Wulandari', ini:'SW', role:'Pelayan', jamMinggu:0,  rate:13000, status:'cuti',  telat:0, bergabung:'Sep 2023' },
  { id:5, nama:'Benny Hasan',    ini:'BH', role:'Dapur',   jamMinggu:48, rate:14000, status:'aktif', telat:3, bergabung:'Feb 2022' },
  { id:6, nama:'Fitri Amalia',   ini:'FA', role:'Kasir',   jamMinggu:40, rate:14000, status:'aktif', telat:0, bergabung:'Apr 2024' },
  { id:7, nama:'Rudi Hartanto',  ini:'RH', role:'Pelayan', jamMinggu:32, rate:13000, status:'aktif', telat:1, bergabung:'Nov 2023' },
  { id:8, nama:'Maya Indah',     ini:'MI', role:'Barista', jamMinggu:40, rate:15000, status:'aktif', telat:0, bergabung:'Aug 2024' },
]

export const laborHarian: LaborHarian[] = [
  { hari:'Sen', mingguIni:420000, mingguLalu:380000 },
  { hari:'Sel', mingguIni:390000, mingguLalu:410000 },
  { hari:'Rab', mingguIni:450000, mingguLalu:420000 },
  { hari:'Kam', mingguIni:410000, mingguLalu:390000 },
  { hari:'Jum', mingguIni:480000, mingguLalu:460000 },
  { hari:'Sab', mingguIni:560000, mingguLalu:500000 },
  { hari:'Min', mingguIni:530000, mingguLalu:480000 },
]

export const laborMingguan: LaborMingguan[] = [
  { x:'M−7', v:2600000 }, { x:'M−6', v:2750000 }, { x:'M−5', v:2480000 },
  { x:'M−4', v:2900000 }, { x:'M−3', v:2650000 }, { x:'M−2', v:2820000 },
  { x:'M−1', v:3100000 }, { x:'Ini',  v:3240000 },
]

export const aktivitas: Aktivitas[] = [
  { id:1, pesan:'Rina Kusuma mengajukan tukar shift dengan Agus — Rabu 16 Jul', waktu:'2 jam lalu', type:'request' },
  { id:2, pesan:'Jadwal minggu depan (21–27 Jul) sudah dipublikasikan',          waktu:'4 jam lalu', type:'info'    },
  { id:3, pesan:'Sari Wulandari mengajukan cuti — 20–22 Juli 2025',              waktu:'5 jam lalu', type:'request' },
  { id:4, pesan:'Konflik jadwal terdeteksi: Kamis 17 Jul shift pagi kosong',     waktu:'Kemarin',    type:'warning' },
  { id:5, pesan:'Benny Hasan konfirmasi shift Sabtu via WhatsApp',               waktu:'Kemarin',    type:'info'    },
]

export const jadwalData: Record<string, Record<ShiftType, JadwalEntry[]>> = {
  Sen: { pagi:[{nama:'Rina Kusuma',ini:'RK'},{nama:'Fitri Amalia',ini:'FA'}], sore:[{nama:'Dian Pratiwi',ini:'DP'},{nama:'Rudi Hartanto',ini:'RH'}], malam:[{nama:'Benny Hasan',ini:'BH'}] },
  Sel: { pagi:[{nama:'Agus Setiawan',ini:'AS'},{nama:'Maya Indah',ini:'MI'}], sore:[{nama:'Dian Pratiwi',ini:'DP'},{nama:'Fitri Amalia',ini:'FA',konflik:true,catatan:'Overlap dengan shift Rina'}], malam:[{nama:'Benny Hasan',ini:'BH'}] },
  Rab: { pagi:[{nama:'Rina Kusuma',ini:'RK'}], sore:[{nama:'Agus Setiawan',ini:'AS'},{nama:'Rudi Hartanto',ini:'RH'}], malam:[] },
  Kam: { pagi:[], sore:[{nama:'Dian Pratiwi',ini:'DP'},{nama:'Maya Indah',ini:'MI'}], malam:[{nama:'Benny Hasan',ini:'BH',konflik:true,catatan:'Jadwal bentrok — perlu pengganti shift pagi'}] },
  Jum: { pagi:[{nama:'Rina Kusuma',ini:'RK'},{nama:'Agus Setiawan',ini:'AS'}], sore:[{nama:'Fitri Amalia',ini:'FA'},{nama:'Rudi Hartanto',ini:'RH'}], malam:[{nama:'Benny Hasan',ini:'BH'}] },
  Sab: { pagi:[{nama:'Maya Indah',ini:'MI'},{nama:'Agus Setiawan',ini:'AS'}], sore:[{nama:'Dian Pratiwi',ini:'DP'},{nama:'Rudi Hartanto',ini:'RH'}], malam:[] },
  Min: { pagi:[{nama:'Maya Indah',ini:'MI'}], sore:[{nama:'Fitri Amalia',ini:'FA'},{nama:'Dian Pratiwi',ini:'DP'}], malam:[{nama:'Benny Hasan',ini:'BH'}] },
}

export const approvalLog: ApprovalLogItem[] = [
  { id:1, tgl:'15 Jul 2025', nama:'Rina Kusuma',    ini:'RK', jenis:'Tukar Shift',   status:'pending',  diproses:'—',      waktu:'—' },
  { id:2, tgl:'15 Jul 2025', nama:'Sari Wulandari', ini:'SW', jenis:'Cuti Tahunan',  status:'pending',  diproses:'—',      waktu:'—' },
  { id:3, tgl:'14 Jul 2025', nama:'Dian Pratiwi',   ini:'DP', jenis:'Izin Sakit',    status:'approved', diproses:'Owner',  waktu:'14 Jul, 14:20' },
  { id:4, tgl:'13 Jul 2025', nama:'Benny Hasan',    ini:'BH', jenis:'Lembur',        status:'rejected', diproses:'Owner',  waktu:'13 Jul, 19:05' },
  { id:5, tgl:'12 Jul 2025', nama:'Agus Setiawan',  ini:'AS', jenis:'Izin Keluarga', status:'approved', diproses:'Owner',  waktu:'12 Jul, 09:30' },
  { id:6, tgl:'10 Jul 2025', nama:'Fitri Amalia',   ini:'FA', jenis:'Tukar Shift',   status:'approved', diproses:'Owner',  waktu:'11 Jul, 08:10' },
  { id:7, tgl:'08 Jul 2025', nama:'Rudi Hartanto',  ini:'RH', jenis:'Cuti Tahunan',  status:'rejected', diproses:'Owner',  waktu:'09 Jul, 11:45' },
  { id:8, tgl:'05 Jul 2025', nama:'Maya Indah',     ini:'MI', jenis:'Izin Sakit',    status:'approved', diproses:'Auto',   waktu:'05 Jul, 07:00' },
]

export const NOTIF_INIT: NotifItem[] = [
  { id:1, pesan:'Sari Wulandari mengajukan cuti — 22 Juli 2025', waktu:'2 jam lalu', dibaca:false, icon:I.calendar, quickAction:true },
  { id:2, pesan:'Jadwal minggu depan (21–27 Jul) sudah dipublikasikan', waktu:'4 jam lalu', dibaca:false, icon:I.checkCircle },
  { id:3, pesan:'Budi Santoso & Andi Kusuma mengajukan tukar shift — Sabtu 19 Jul', waktu:'5 jam lalu', dibaca:true, icon:I.refreshCw, quickAction:true },
  { id:4, pesan:'Reminder: 3 karyawan shift pagi besok (18 Jul)', waktu:'Kemarin', dibaca:true, icon:I.clock },
  { id:5, pesan:'Andi Kusuma mengajukan cuti — 20 Juli 2025', waktu:'Kemarin', dibaca:true, icon:I.calendar, quickAction:true },
]
