import axios from 'axios';
import type { Employee, Schedule, ShiftRequirements, ConflictFlag, FairnessReport } from '../types';

const api = axios.create({ baseURL: '/api' });

// ===== Employees =====
export const fetchEmployees = () =>
  api.get<Employee[]>('/employees').then(r => r.data);

export const createEmployee = (data: { name: string; team: string; displayOrder?: number }) =>
  api.post<Employee>('/employees', data).then(r => r.data);

export const updateEmployee = (id: string, data: Partial<Employee>) =>
  api.put<Employee>(`/employees/${id}`, data).then(r => r.data);

export const deleteEmployee = (id: string) =>
  api.delete(`/employees/${id}`).then(r => r.data);

export const addConstraint = (employeeId: string, constraint: any) =>
  api.post<Employee>(`/employees/${employeeId}/constraints`, constraint).then(r => r.data);

export const removeConstraint = (employeeId: string, constraintId: string) =>
  api.delete<Employee>(`/employees/${employeeId}/constraints/${constraintId}`).then(r => r.data);

// ===== Schedule =====
export const fetchSchedule = (weekStart: string) =>
  api.get<{ schedule: Schedule | null; requirements: ShiftRequirements | null }>(`/schedule?weekStart=${weekStart}`).then(r => r.data);

export const generateSchedule = (weekStart: string, requirements: ShiftRequirements, employeeRequests?: any[]) =>
  api.post<{ schedule: Schedule; conflicts: ConflictFlag[]; fairnessReport: FairnessReport }>(
    '/schedule/generate',
    { weekStart, requirements, employeeRequests }
  ).then(r => r.data);

export const manualOverrideSlot = (weekStart: string, employeeId: string, dayIndex: number, shift: string, safetyWarning = false) =>
  api.put<Schedule>(`/schedule/${weekStart}/slot`, { employeeId, dayIndex, shift, safetyWarning }).then(r => r.data);

export const publishSchedule = (weekStart: string) =>
  api.put(`/schedule/${weekStart}/publish`).then(r => r.data);

// ===== Export =====
export const downloadWordExport = (weekStart: string) => {
  window.open(`/api/export/${weekStart}/word`, '_blank');
};
