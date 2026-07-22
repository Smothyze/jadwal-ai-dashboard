// ─── API Client for Jadwal.ai Backend ──────────────────────────────────────────

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error: string | null;
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      return {
        success: false,
        data: null as unknown as T,
        error: errData.error || `HTTP ${res.status}: ${res.statusText}`,
      };
    }
    return await res.json();
  } catch (err: any) {
    return {
      success: false,
      data: null as unknown as T,
      error: err.message || 'Network error — backend is unreachable',
    };
  }
}

export const api = {
  // Business
  getBusiness: (id: string) => request<any>(`/business/${id}`),

  // Employee
  getEmployees: (businessId: string) => request<any[]>(`/employee?businessId=${businessId}`),
  createEmployee: (data: any) => request<any>('/employee', { method: 'POST', body: JSON.stringify(data) }),
  updateEmployee: (id: string, data: any) => request<any>(`/employee/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deactivateEmployee: (id: string) => request<any>(`/employee/${id}/deactivate`, { method: 'PATCH' }),

  // Schedule
  getSchedule: (businessId: string, weekStartDate: string) => request<any[]>(`/schedule?businessId=${businessId}&weekStartDate=${weekStartDate}`),
  generateSchedule: (businessId: string, weekStartDate: string) => request<any>('/schedule/generate', { method: 'POST', body: JSON.stringify({ businessId, weekStartDate }) }),
  editShift: (id: string, data: any) => request<any>(`/schedule/${id}/edit`, { method: 'PATCH', body: JSON.stringify(data) }),
  publishSchedule: (businessId: string, weekStartDate: string) => request<any>('/schedule/publish', { method: 'POST', body: JSON.stringify({ businessId, weekStartDate }) }),

  // Leave Requests
  getLeaveRequests: (businessId: string) => request<any[]>(`/leave-request?businessId=${businessId}`),
  getPendingLeaves: (businessId: string) => request<any[]>(`/leave-request/pending?businessId=${businessId}`),
  createLeaveRequest: (data: any) => request<any>('/leave-request', { method: 'POST', body: JSON.stringify(data) }),
  decideLeaveRequest: (id: string, decision: 'approved' | 'rejected', decidedBy?: string) =>
    request<any>(`/leave-request/${id}/decide`, { method: 'PATCH', body: JSON.stringify({ decision, decidedBy }) }),

  // Shift Swaps
  getShiftSwaps: (businessId: string) => request<any[]>(`/shift-swap?businessId=${businessId}`),
  getPendingSwaps: (businessId: string) => request<any[]>(`/shift-swap/pending?businessId=${businessId}`),
  createShiftSwap: (data: any) => request<any>('/shift-swap', { method: 'POST', body: JSON.stringify(data) }),
  decideShiftSwap: (id: string, decision: 'approved' | 'rejected', decidedBy?: string) =>
    request<any>(`/shift-swap/${id}/decide`, { method: 'PATCH', body: JSON.stringify({ decision, decidedBy }) }),

  // Dashboard Summary & Activity
  getDashboardSummary: (businessId: string) => request<any>(`/dashboard/summary?businessId=${businessId}`),
  getRecentActivity: (businessId: string, limit = 10) => request<any[]>(`/dashboard/activity?businessId=${businessId}&limit=${limit}`),
  getApprovalLog: (businessId: string) => request<any>(`/dashboard/approvals?businessId=${businessId}`),
};
