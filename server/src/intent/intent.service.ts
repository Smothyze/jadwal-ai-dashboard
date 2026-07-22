import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IntentResult, IntentType } from './intent.types';

/**
 * Intent Classification Service — PRD Section 8
 *
 * Strategy:
 *  1. Gemini Flash — fast classification for clear intents
 *  2. Claude fallback — for ambiguous/complex reasoning
 *  3. Rule-based fallback — if no AI keys configured
 *
 * Output: structured JSON with intent, confidence, extracted entities
 * If confidence < 0.6 or missing required fields → needsClarification: true
 */
@Injectable()
export class IntentService {
  private readonly logger = new Logger(IntentService.name);

  constructor(private config: ConfigService) {}

  /**
   * Classify user message into structured intent
   */
  async classify(message: string, senderWhatsappNo: string, isOwner: boolean): Promise<IntentResult> {
    const geminiKey = this.config.get<string>('GEMINI_API_KEY');
    const claudeKey = this.config.get<string>('CLAUDE_API_KEY');

    // Try Gemini Flash first
    if (geminiKey) {
      try {
        const result = await this.classifyWithGemini(message, senderWhatsappNo, isOwner, geminiKey);
        if (result.confidence >= 0.6) return result;

        // Low confidence → try Claude
        if (claudeKey) {
          return this.classifyWithClaude(message, senderWhatsappNo, isOwner, claudeKey);
        }
        return result;
      } catch (err) {
        this.logger.warn('Gemini classification failed, trying fallback', err);
      }
    }

    // Claude direct if no Gemini key
    if (claudeKey) {
      try {
        return await this.classifyWithClaude(message, senderWhatsappNo, isOwner, claudeKey);
      } catch (err) {
        this.logger.warn('Claude classification failed, using rule-based fallback', err);
      }
    }

    // Rule-based fallback (no API keys)
    return this.classifyRuleBased(message, senderWhatsappNo, isOwner);
  }

  // ─── Gemini Flash ────────────────────────────────────────────────────────────

  private async classifyWithGemini(
    message: string, senderWhatsappNo: string, isOwner: boolean, apiKey: string,
  ): Promise<IntentResult> {
    const prompt = this.buildClassificationPrompt(message, isOwner);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      },
    );

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty Gemini response');

    const parsed = JSON.parse(text) as IntentResult;
    parsed.extracted.employeeWhatsappNo = senderWhatsappNo;
    return this.validateResult(parsed);
  }

  // ─── Claude Fallback ─────────────────────────────────────────────────────────

  private async classifyWithClaude(
    message: string, senderWhatsappNo: string, isOwner: boolean, apiKey: string,
  ): Promise<IntentResult> {
    const prompt = this.buildClassificationPrompt(message, isOwner);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 512,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await response.json();
    const text = data?.content?.[0]?.text;
    if (!text) throw new Error('Empty Claude response');

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in Claude response');

    const parsed = JSON.parse(jsonMatch[0]) as IntentResult;
    parsed.extracted.employeeWhatsappNo = senderWhatsappNo;
    return this.validateResult(parsed);
  }

  // ─── Rule-based Fallback ─────────────────────────────────────────────────────

  private classifyRuleBased(message: string, senderWhatsappNo: string, isOwner: boolean): IntentResult {
    const lower = message.toLowerCase().trim();

    // Owner-specific intents
    if (isOwner) {
      if (/\b(oke|setuju|boleh|approve|acc|sip|lanjut|ya)\b/.test(lower)) {
        return this.makeResult('APPROVE_REQUEST', 0.75, { employeeWhatsappNo: senderWhatsappNo });
      }
      if (/\b(tolak|tidak|gak\s*bisa|reject|no|jangan)\b/.test(lower)) {
        return this.makeResult('REJECT_REQUEST', 0.75, { employeeWhatsappNo: senderWhatsappNo });
      }
      if (/\b(buat(kan)?|generate|jadwal\s*(minggu|depan))\b/.test(lower)) {
        return this.makeResult('GENERATE_SCHEDULE', 0.8, { employeeWhatsappNo: senderWhatsappNo });
      }
    }

    // Leave request
    if (/\b(izin|cuti|libur|sakit|off)\b/.test(lower)) {
      const dateMatch = this.extractDate(lower);
      const reason = this.extractReason(lower);
      return this.makeResult('REQUEST_LEAVE', dateMatch ? 0.8 : 0.5, {
        date: dateMatch ?? undefined,
        reason: reason ?? undefined,
        employeeWhatsappNo: senderWhatsappNo,
      }, !dateMatch);
    }

    // Shift swap
    if (/\b(tukar|swap|ganti|pindah)\s*(shift)?\b/.test(lower)) {
      return this.makeResult('REQUEST_SHIFT_SWAP', 0.7, {
        employeeWhatsappNo: senderWhatsappNo,
      });
    }

    // Check schedule
    if (/\b(jadwal|shift|kerja)\s*(aku|saya|ku|gua|gue|minggu\s*ini)?\b/.test(lower)) {
      return this.makeResult('CHECK_SCHEDULE', 0.75, {
        employeeWhatsappNo: senderWhatsappNo,
      });
    }

    // Unknown
    return this.makeResult('UNKNOWN', 0.3, {
      employeeWhatsappNo: senderWhatsappNo,
    }, true);
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  private buildClassificationPrompt(message: string, isOwner: boolean): string {
    return `Kamu adalah intent classifier untuk sistem penjadwalan staff. Klasifikasikan pesan WhatsApp berikut.

Konteks: Pengirim adalah ${isOwner ? 'OWNER (pemilik bisnis)' : 'KARYAWAN'}.

Pesan: "${message}"

Daftar intent yang valid:
- REQUEST_LEAVE: karyawan mau izin/cuti
- REQUEST_SHIFT_SWAP: karyawan mau tukar shift
- CHECK_SCHEDULE: cek jadwal
- APPROVE_REQUEST: owner menyetujui (hanya jika isOwner)
- REJECT_REQUEST: owner menolak (hanya jika isOwner)
- GENERATE_SCHEDULE: owner minta buatkan jadwal (hanya jika isOwner)
- UNKNOWN: tidak cocok kategori manapun

Keluarkan JSON TANPA markdown, TANPA penjelasan:
{
  "intent": "...",
  "confidence": 0.0-1.0,
  "extracted": {
    "date": "YYYY-MM-DD or null",
    "reason": "string or null",
    "targetEmployeeName": "string or null",
    "shiftDay": "string or null"
  },
  "needsClarification": true/false
}

Jika confidence < 0.6 atau tanggal ambigu (misal "bulan depan" tanpa tanggal jelas), set needsClarification: true.`;
  }

  private validateResult(result: IntentResult): IntentResult {
    // Force clarification for low confidence
    if (result.confidence < 0.6) {
      result.needsClarification = true;
    }

    // For REQUEST_LEAVE, date is required
    if (result.intent === 'REQUEST_LEAVE' && !result.extracted.date) {
      result.needsClarification = true;
    }

    return result;
  }

  private makeResult(
    intent: IntentType,
    confidence: number,
    extracted: IntentResult['extracted'],
    needsClarification = false,
  ): IntentResult {
    return { intent, confidence, extracted, needsClarification };
  }

  private extractDate(text: string): string | null {
    // Try to match common date patterns
    const today = new Date();

    if (/\b(besok|bsk)\b/.test(text)) {
      const tmr = new Date(today);
      tmr.setDate(tmr.getDate() + 1);
      return tmr.toISOString().split('T')[0];
    }

    if (/\b(lusa)\b/.test(text)) {
      const d = new Date(today);
      d.setDate(d.getDate() + 2);
      return d.toISOString().split('T')[0];
    }

    // Match "tanggal DD" or "tgl DD"
    const tglMatch = text.match(/\b(?:tanggal|tgl)\s*(\d{1,2})\b/);
    if (tglMatch) {
      const day = parseInt(tglMatch[1], 10);
      const d = new Date(today.getFullYear(), today.getMonth(), day);
      if (d < today) d.setMonth(d.getMonth() + 1); // assume next month if past
      return d.toISOString().split('T')[0];
    }

    // Match "DD juli/agustus/etc"
    const months: Record<string, number> = {
      januari: 0, februari: 1, maret: 2, april: 3, mei: 4, juni: 5,
      juli: 6, agustus: 7, september: 8, oktober: 9, november: 10, desember: 11,
    };
    const bulanMatch = text.match(/\b(\d{1,2})\s*(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\b/i);
    if (bulanMatch) {
      const day = parseInt(bulanMatch[1], 10);
      const month = months[bulanMatch[2].toLowerCase()];
      const year = today.getFullYear();
      return new Date(year, month, day).toISOString().split('T')[0];
    }

    return null;
  }

  private extractReason(text: string): string | null {
    // Try to extract reason after common markers
    const markers = ['karena', 'soalnya', 'alasan', 'krn', 'gara-gara', 'untuk'];
    for (const marker of markers) {
      const idx = text.indexOf(marker);
      if (idx >= 0) {
        return text.substring(idx + marker.length).trim();
      }
    }
    return null;
  }
}
