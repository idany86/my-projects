import { LowSync } from 'lowdb';
import { JSONFileSync } from 'lowdb/node';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { Employee, EmployeeConstraint } from '../types/index';

// ============================
// DB Schema
// ============================
interface DbSchema {
  employees: Employee[];
  schedules: any[];
  requirements: any[];
}

const DB_PATH = path.join(__dirname, '../../data/scheduler.json');

// Ensure data directory exists
import fs from 'fs';
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const adapter = new JSONFileSync<DbSchema>(DB_PATH);
const db = new LowSync<DbSchema>(adapter, { employees: [], schedules: [], requirements: [] });

db.read();

// Seed if empty
if (db.data.employees.length === 0) {
  const detectives = [
    { name: 'יניב ושדי', order: 1 },
    { name: 'יאיר אלון', order: 2 },
    { name: 'ניר וייצמן', order: 3 },
    { name: 'יאסו ניסן', order: 4 },
    { name: 'סימני גטנט', order: 5 },
    { name: 'דני בהרני', order: 6 },
    { name: 'סהלו רפי', order: 7 },
  ];
  const morningTeam = [
    { name: 'עודד מזרחי', order: 8 },
    { name: 'אילת מזרחי', order: 9 },
    { name: 'תאיר אברהם', order: 10 },
    { name: 'ברוך סבתו', order: 11 },
  ];

  for (const d of detectives) {
    db.data.employees.push({ id: uuidv4(), name: d.name, team: 'detectives', active: true, displayOrder: d.order, constraints: [] });
  }
  for (const m of morningTeam) {
    db.data.employees.push({ id: uuidv4(), name: m.name, team: 'morning', active: true, displayOrder: m.order, constraints: [] });
  }
  db.write();
}

// ============================
// Employee helpers
// ============================

export function getAllEmployees(): Employee[] {
  db.read();
  return db.data.employees.filter(e => e.active).sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getEmployeeById(id: string): Employee | undefined {
  db.read();
  return db.data.employees.find(e => e.id === id);
}

export function createEmployee(data: Omit<Employee, 'id' | 'constraints'>): Employee {
  const emp: Employee = { ...data, id: uuidv4(), constraints: [] };
  db.data.employees.push(emp);
  db.write();
  return emp;
}

export function updateEmployee(id: string, data: Partial<Employee>): Employee | undefined {
  const idx = db.data.employees.findIndex(e => e.id === id);
  if (idx < 0) return undefined;
  db.data.employees[idx] = { ...db.data.employees[idx], ...data };
  db.write();
  return db.data.employees[idx];
}

export function deleteEmployee(id: string): boolean {
  const idx = db.data.employees.findIndex(e => e.id === id);
  if (idx < 0) return false;
  db.data.employees[idx].active = false;
  db.write();
  return true;
}

export function addConstraint(employeeId: string, constraint: Omit<EmployeeConstraint, 'id'>): Employee | undefined {
  const emp = db.data.employees.find(e => e.id === employeeId);
  if (!emp) return undefined;
  const newConstraint: EmployeeConstraint = { ...constraint, id: uuidv4() };
  emp.constraints.push(newConstraint);
  db.write();
  return emp;
}

export function removeConstraint(employeeId: string, constraintId: string): Employee | undefined {
  const emp = db.data.employees.find(e => e.id === employeeId);
  if (!emp) return undefined;
  emp.constraints = emp.constraints.filter(c => c.id !== constraintId);
  db.write();
  return emp;
}

// ============================
// Schedule helpers
// ============================

export function getScheduleByWeek(weekStart: string) {
  db.read();
  return db.data.schedules.find(s => s.weekStart === weekStart) || null;
}

export function saveSchedule(schedule: any) {
  db.read();
  const idx = db.data.schedules.findIndex(s => s.weekStart === schedule.weekStart);
  if (idx >= 0) {
    db.data.schedules[idx] = schedule;
  } else {
    db.data.schedules.push(schedule);
  }
  db.write();
  return schedule;
}

export function publishSchedule(weekStart: string) {
  db.read();
  const s = db.data.schedules.find(s => s.weekStart === weekStart);
  if (s) { s.status = 'published'; db.write(); }
}

// ============================
// Requirements helpers
// ============================

export function getRequirements(weekStart: string) {
  db.read();
  return db.data.requirements.find(r => r.weekStart === weekStart) || null;
}

export function saveRequirements(req: any) {
  db.read();
  const idx = db.data.requirements.findIndex(r => r.weekStart === req.weekStart);
  const record = { ...req, id: req.id || uuidv4() };
  if (idx >= 0) {
    db.data.requirements[idx] = record;
  } else {
    db.data.requirements.push(record);
  }
  db.write();
  return record;
}
