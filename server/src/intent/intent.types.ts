/**
 * Intent Classification — PRD Section 8
 *
 * Daftar intent yang dikenali:
 * - REQUEST_LEAVE
 * - REQUEST_SHIFT_SWAP
 * - CHECK_SCHEDULE
 * - APPROVE_REQUEST / REJECT_REQUEST
 * - GENERATE_SCHEDULE
 * - UNKNOWN
 */

export type IntentType =
  | 'REQUEST_LEAVE'
  | 'REQUEST_SHIFT_SWAP'
  | 'CHECK_SCHEDULE'
  | 'APPROVE_REQUEST'
  | 'REJECT_REQUEST'
  | 'GENERATE_SCHEDULE'
  | 'UNKNOWN';

export interface IntentResult {
  intent: IntentType;
  confidence: number;
  extracted: {
    date?: string;
    reason?: string;
    employeeWhatsappNo?: string;
    targetEmployeeName?: string;
    shiftDay?: string;
  };
  needsClarification: boolean;
}
