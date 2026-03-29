import { Router } from 'express';
import {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  addConstraint,
  removeConstraint,
} from '../services/db';

const router = Router();

// GET /api/employees
router.get('/', (req, res) => {
  res.json(getAllEmployees());
});

// GET /api/employees/:id
router.get('/:id', (req, res) => {
  const emp = getEmployeeById(req.params.id);
  if (!emp) return res.status(404).json({ error: 'עובד לא נמצא' });
  res.json(emp);
});

// POST /api/employees
router.post('/', (req, res) => {
  const { name, team, displayOrder } = req.body;
  if (!name || !team) return res.status(400).json({ error: 'שם וצוות הם שדות חובה' });
  const emp = createEmployee({ name, team, active: true, displayOrder: displayOrder ?? 99 });
  res.status(201).json(emp);
});

// PUT /api/employees/:id
router.put('/:id', (req, res) => {
  const emp = updateEmployee(req.params.id, req.body);
  if (!emp) return res.status(404).json({ error: 'עובד לא נמצא' });
  res.json(emp);
});

// DELETE /api/employees/:id (soft delete)
router.delete('/:id', (req, res) => {
  const ok = deleteEmployee(req.params.id);
  if (!ok) return res.status(404).json({ error: 'עובד לא נמצא' });
  res.json({ success: true });
});

// POST /api/employees/:id/constraints
router.post('/:id/constraints', (req, res) => {
  const emp = addConstraint(req.params.id, { ...req.body, employeeId: req.params.id });
  if (!emp) return res.status(404).json({ error: 'עובד לא נמצא' });
  res.status(201).json(emp);
});

// DELETE /api/employees/:id/constraints/:constraintId
router.delete('/:id/constraints/:constraintId', (req, res) => {
  const emp = removeConstraint(req.params.id, req.params.constraintId);
  if (!emp) return res.status(404).json({ error: 'עובד לא נמצא' });
  res.json(emp);
});

export default router;
