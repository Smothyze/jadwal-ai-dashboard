import React, { useState, useEffect, useRef } from 'react'
import { useJadwalState } from '@/lib/state'

// Simple SVG Icons
const Icons = {
  wa: () => (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.007a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  ),
  send: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"></line>
      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
  ),
  close: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  mic: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
      <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
      <line x1="12" y1="19" x2="12" y2="23"></line>
      <line x1="8" y1="23" x2="16" y2="23"></line>
    </svg>
  ),
  pdf: () => (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  ),
  play: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <polygon points="5 3 19 12 5 21 5 3"></polygon>
    </svg>
  ),
  doubleCheck: () => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#34B7F1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 6 9 17 4 12"></polyline>
      <polyline points="22 6 14 17 9 12"></polyline>
    </svg>
  )
}

export const WhatsAppSimulator: React.FC = () => {
  const { karyawan, chatHistory, sendChatMessage, clearChat } = useJadwalState()
  
  const [isOpen, setIsOpen] = useState(false)
  const [senderId, setSenderId] = useState<string>('owner')
  const [inputText, setInputText] = useState('')
  const [unreadCount, setUnreadCount] = useState(0)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Track unread messages for badge
  useEffect(() => {
    if (!isOpen && chatHistory.length > 0) {
      const lastMsg = chatHistory[chatHistory.length - 1]
      if (lastMsg.isBot) {
        setUnreadCount(prev => prev + 1)
      }
    }
  }, [chatHistory])

  // Clear unread count when opening
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0)
    }
  }, [isOpen])

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chatHistory, isOpen])

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!inputText.trim()) return
    
    sendChatMessage(senderId, inputText.trim())
    setInputText('')
  }

  const handlePresetClick = (text: string) => {
    sendChatMessage(senderId, text)
  }

  const presets = senderId === 'owner' 
    ? [
        { label: '📊 Laporan Biaya', text: 'Berapa labor cost minggu ini?' },
        { label: '🗓️ Buat Jadwal AI', text: 'Tolong buatkan jadwal baru' },
        { label: '✅ Setujui Cuti', text: 'Setuju' },
        { label: '❌ Tolak Cuti', text: 'Tolak' }
      ]
    : [
        { label: '🌴 Request Cuti', text: 'Saya mau mengajukan cuti hari Rabu depan' },
        { label: '🔀 Tukar Shift', text: 'Bisa minta tukar shift dengan Agus hari Kamis?' },
        { label: '🤒 Izin Sakit', text: 'Saya hari ini izin sakit demam, tidak bisa masuk' }
      ]

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#128C4E] transition-all z-50 cursor-pointer"
        style={{ boxShadow: '0 4px 16px rgba(37, 211, 102, 0.4)' }}
      >
        <Icons.wa />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold border-2 border-white animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Simulator Panel */}
      <div
        className={`fixed right-6 bottom-24 w-[380px] h-[550px] bg-[#ece5dd] border border-gray-200 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden transition-all duration-300 transform origin-bottom-right ${
          isOpen ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-90 translate-y-4 pointer-events-none'
        }`}
      >
        {/* WhatsApp Header */}
        <div className="bg-[#075E54] text-white p-3 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-bold text-sm text-[#25D366] border border-white/20">
              JA
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight">Jadwal.ai Assistant</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 bg-[#25d366] rounded-full animate-pulse" />
                <span className="text-[10px] text-white/80 font-medium">WhatsApp Bot Aktif</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={clearChat}
              className="text-xs bg-white/10 hover:bg-white/20 px-2 py-1 rounded text-white/90 border border-white/10 font-semibold cursor-pointer"
            >
              Reset Chat
            </button>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <Icons.close />
            </button>
          </div>
        </div>

        {/* Sender Select Dropdown */}
        <div className="bg-[#128C4E] px-3 py-2 flex items-center gap-2 border-t border-[#075e54]">
          <span className="text-[11px] text-white/80 font-semibold whitespace-nowrap">Kirim Sebagai:</span>
          <select
            value={senderId}
            onChange={(e) => setSenderId(e.target.value)}
            className="flex-1 bg-[#075e54] text-white text-xs border border-white/20 rounded px-2 py-1 outline-none font-semibold cursor-pointer"
          >
            <option value="owner">Budi Santoso (Owner)</option>
            {karyawan.map(k => (
              <option key={k.id} value={k.ini}>{k.nama} ({k.role})</option>
            ))}
          </select>
        </div>

        {/* Chat History Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat bg-[size:100%] opacity-95">
          {chatHistory.length === 0 ? (
            <div className="bg-white/90 border border-gray-100 rounded-lg p-4 text-center my-auto max-w-[80%] mx-auto shadow-sm">
              <p className="text-xs text-gray-500 leading-relaxed">
                Belum ada percakapan. Mulai dengan mengirim pesan di bawah atau gunakan salah satu tombol pintas preset!
              </p>
            </div>
          ) : (
            chatHistory.map((msg) => {
              const isOwner = msg.sender === 'owner'
              const isMe = msg.sender === senderId
              const isBot = msg.isBot

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] rounded-lg p-2.5 shadow-sm text-xs relative ${
                    isBot
                      ? 'bg-white text-gray-800 self-start rounded-tl-none border-l-4 border-[#25D366]'
                      : 'bg-[#DCF8C6] text-gray-800 self-end rounded-tr-none'
                  }`}
                >
                  {/* Sender Name */}
                  <span className={`text-[10px] font-bold block mb-1 ${
                    isBot ? 'text-[#075E54]' : 'text-gray-500'
                  }`}>
                    {msg.senderName}
                  </span>

                  {/* Message Text */}
                  {msg.text && (
                    <p className="whitespace-pre-wrap leading-relaxed select-all">
                      {msg.text}
                    </p>
                  )}

                  {/* Document Card (e.g. Pay Slip) */}
                  {msg.docUrl && (
                    <div className="mt-2 flex items-center gap-2 bg-black/5 rounded p-2 border border-black/10">
                      <span className="text-[#DC2626]"><Icons.pdf /></span>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 truncate text-[11px]">{msg.docName || 'Slip_Gaji.pdf'}</p>
                        <p className="text-[9px] text-gray-500">PDF Document • 145 KB</p>
                      </div>
                      <a 
                        href="#preview-slip"
                        onClick={(e) => { e.preventDefault(); alert("Membuka pratinjau Slip Gaji...") }}
                        className="text-[10px] font-bold text-[#075E54] hover:underline"
                      >
                        Buka
                      </a>
                    </div>
                  )}

                  {/* Voice Note Mockup (Button Only as requested) */}
                  {msg.isVoiceNote && (
                    <div className="mt-2 flex items-center gap-3 bg-[#E8FBF0] rounded-lg p-2.5 border border-[#25D366]/30">
                      <button
                        onClick={() => alert("Pesan suara dimainkan (Mockup)")}
                        className="w-8 h-8 bg-[#25D366] text-white rounded-full flex items-center justify-center hover:bg-[#128C4E] transition-colors cursor-pointer shrink-0"
                      >
                        <Icons.play />
                      </button>
                      <div className="flex-1">
                        {/* Static voice note wave indicators */}
                        <div className="flex items-center gap-0.5 h-6">
                          <span className="w-1 h-3 bg-[#25D366] rounded-full"></span>
                          <span className="w-1 h-4 bg-[#25D366] rounded-full"></span>
                          <span className="w-1 h-2 bg-[#25D366] rounded-full"></span>
                          <span className="w-1 h-5 bg-[#25D366] rounded-full"></span>
                          <span className="w-1 h-3 bg-[#128C4E] rounded-full"></span>
                          <span className="w-1 h-1 bg-[#128C4E] rounded-full"></span>
                          <span className="w-1 h-4 bg-gray-300 rounded-full"></span>
                          <span className="w-1 h-2 bg-gray-300 rounded-full"></span>
                          <span className="w-1 h-5 bg-gray-300 rounded-full"></span>
                          <span className="w-1 h-3 bg-gray-300 rounded-full"></span>
                          <span className="w-1 h-4 bg-gray-300 rounded-full"></span>
                          <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] text-gray-500 mt-1">
                          <span>Voice report • 0:42</span>
                          <span className="font-mono">Play</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Time + Status */}
                  <div className="flex justify-end items-center gap-1 mt-1 text-[9px] text-gray-400">
                    <span>{msg.timestamp}</span>
                    {!isBot && <Icons.doubleCheck />}
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Presets Slider */}
        <div className="bg-white/95 px-3 py-2 border-t border-gray-200 overflow-x-auto whitespace-nowrap flex gap-1.5 select-none scrollbar-none">
          {presets.map((p, i) => (
            <button
              key={i}
              onClick={() => handlePresetClick(p.text)}
              className="inline-block text-[10px] font-semibold bg-gray-100 hover:bg-[#E8FBF0] hover:text-[#075E54] border border-gray-200 rounded-full px-2.5 py-1 transition-colors cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form 
          onSubmit={handleSend}
          className="bg-[#f0f0f0] p-2 flex items-center gap-2 border-t border-gray-200"
        >
          <input
            type="text"
            placeholder="Ketik pesan Anda..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-white rounded-full px-4 py-2 text-xs border border-gray-300 outline-none focus:ring-1 focus:ring-[#25D366] focus:border-[#25D366] transition-all"
          />
          <button
            type="submit"
            className="w-8 h-8 bg-[#075E54] text-white rounded-full flex items-center justify-center hover:bg-[#128C4E] transition-colors cursor-pointer shrink-0"
          >
            <Icons.send />
          </button>
        </form>
      </div>
    </>
  )
}
