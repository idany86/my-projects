import { create } from 'zustand';
import type { Employee, Schedule, ConflictFlag, ShiftRequirements, FairnessReport } from '../types';
import * as api from '../api/client';
import dayjs from 'dayjs';

interface AppState {
  // Employees
  employees: Employee[];
  loadingEmployees: boolean;
  fetchEmployees: () => Promise<void>;
  addEmployee: (data: { name: string; team: string }) => Promise<void>;
  removeEmployee: (id: string) => Promise<void>;
  addConstraint: (employeeId: string, constraint: any) => Promise<void>;
  removeConstraint: (employeeId: string, constraintId: string) => Promise<void>;

  // Schedule
  currentWeekStart: string;
  schedule: Schedule | null;
  requirements: ShiftRequirements;
  conflicts: ConflictFlag[];
  fairnessReport: FairnessReport | null;
  loadingSchedule: boolean;
  previewMode: boolean;

  setWeekStart: (date: string) => void;
  setRequirements: (r: Partial<ShiftRequirements>) => void;
  fetchSchedule: () => Promise<void>;
  generateSchedule: () => Promise<void>;
  previewSchedule: () => Promise<void>;
  overrideSlot: (employeeId: string, dayIndex: number, shift: string, safetyWarning?: boolean) => Promise<void>;
  publishSchedule: () => Promise<void>;
  downloadWord: () => void;
}

function getThisSunday(): string {
  const today = dayjs();
  const dayOfWeek = today.day(); // 0=Sun
  return today.subtract(dayOfWeek, 'day').format('YYYY-MM-DD');
}

const defaultRequirements: ShiftRequirements = {
  minBokker: 0,
  minTzohorayim: 0,
  minLayla: 0,
  minMituemes: 0,
  dayNotes: {},
  dayOther: {},
};

export const useStore = create<AppState>((set, get) => ({
  // Employees
  employees: [],
  loadingEmployees: false,

  fetchEmployees: async () => {
    set({ loadingEmployees: true });
    try {
      const employees = await api.fetchEmployees();
      set({ employees });
    } finally {
      set({ loadingEmployees: false });
    }
  },

  addEmployee: async (data) => {
    const employees = get().employees;
    const maxOrder = employees.length > 0 ? Math.max(...employees.map(e => e.displayOrder)) + 1 : 1;
    const emp = await api.createEmployee({ ...data, displayOrder: maxOrder });
    set({ employees: [...employees, emp] });
  },

  removeEmployee: async (id) => {
    await api.deleteEmployee(id);
    set({ employees: get().employees.filter(e => e.id !== id) });
  },

  addConstraint: async (employeeId, constraint) => {
    const updated = await api.addConstraint(employeeId, constraint);
    set({ employees: get().employees.map(e => e.id === employeeId ? updated : e) });
  },

  removeConstraint: async (employeeId, constraintId) => {
    const updated = await api.removeConstraint(employeeId, constraintId);
    set({ employees: get().employees.map(e => e.id === employeeId ? updated : e) });
  },

  // Schedule
  currentWeekStart: getThisSunday(),
  schedule: null,
  requirements: defaultRequirements,
  conflicts: [],
  fairnessReport: null,
  loadingSchedule: false,
  previewMode: false,

  setWeekStart: (date) => {
    set({ currentWeekStart: date, schedule: null, conflicts: [] });
    get().fetchSchedule();
  },

  setRequirements: (r) => {
    set({ requirements: { ...get().requirements, ...r } });
  },

  fetchSchedule: async () => {
    const { currentWeekStart } = get();
    set({ loadingSchedule: true });
    try {
      const data = await api.fetchSchedule(currentWeekStart);
      set({
        schedule: data.schedule,
        requirements: data.requirements
          ? { ...defaultRequirements, ...data.requirements }
          : defaultRequirements,
        conflicts: data.schedule?.conflicts || [],
      });
    } catch {
      set({ schedule: null });
    } finally {
      set({ loadingSchedule: false });
    }
  },

  generateSchedule: async () => {
    const { currentWeekStart, requirements } = get();
    set({ loadingSchedule: true, previewMode: false });
    try {
      const result = await api.generateSchedule(currentWeekStart, requirements);
      set({
        schedule: result.schedule,
        conflicts: result.conflicts,
        fairnessReport: result.fairnessReport,
      });
    } finally {
      set({ loadingSchedule: false });
    }
  },

  previewSchedule: async () => {
    const { currentWeekStart, requirements } = get();
    set({ loadingSchedule: true, previewMode: true });
    try {
      const result = await api.generateSchedule(currentWeekStart, requirements);
      set({
        schedule: result.schedule,
        conflicts: result.conflicts,
        fairnessReport: result.fairnessReport,
      });
    } finally {
      set({ loadingSchedule: false });
    }
  },

  overrideSlot: async (employeeId, dayIndex, shift, safetyWarning = false) => {
    const { currentWeekStart } = get();
    const updated = await api.manualOverrideSlot(currentWeekStart, employeeId, dayIndex, shift, safetyWarning);
    set({ schedule: updated });
  },

  publishSchedule: async () => {
    const { currentWeekStart, schedule } = get();
    if (!schedule) return;
    await api.publishSchedule(currentWeekStart);
    set({ schedule: { ...schedule, status: 'published' } });
  },

  downloadWord: () => {
    api.downloadWordExport(get().currentWeekStart);
  },
}));
