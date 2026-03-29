import { Router } from 'express';
import { getAllEmployees, getScheduleByWeek, saveSchedule, publishSchedule, getRequirements, saveRequirements } from '../services/db';
import { generateSchedule } from '../algorithm/greedyAssigner';

const router = Router();

// GET /api/schedule?weekStart=YYYY-MM-DD
router.get('/', (req, res) => {
  const { weekStart } = req.query;
  if (!weekStart || typeof weekStart !== 'string') {
    return res.status(400).json({ error: 'weekStart נדרש' });
  }
  const schedule = getScheduleByWeek(weekStart);
  const requirements = getRequirements(weekStart);
  res.json({ schedule, requirements });
});

// POST /api/schedule/generate
router.post('/generate', (req, res) => {
  const { weekStart, requirements, employeeRequests } = req.body;

  if (!weekStart) return res.status(400).json({ error: 'weekStart נדרש' });

  const { minBokker, minTzohorayim, minLayla, minMituemes } = requirements || {};
  if (
    minBokker === undefined || minBokker === null || minBokker < 1 ||
    minTzohorayim === undefined || minTzohorayim === null || minTzohorayim < 1 ||
    minLayla === undefined || minLayla === null || minLayla < 1 ||
    minMituemes === undefined || minMituemes === null || minMituemes < 1
  ) {
    return res.status(422).json({
      error: 'כל שדות הדרישות (בוקר, צהריים, לילה, מתואמת) חייבים להיות 1 לפחות',
    });
  }

  // Save requirements
  saveRequirements({ weekStart, ...requirements });

  const employees = getAllEmployees();

  try {
    const result = generateSchedule(employees, {
      weekStart,
      requirements: { minBokker, minTzohorayim, minLayla, minMituemes,
        dayNotes: requirements.dayNotes || {},
        dayOther: requirements.dayOther || {} },
      employeeRequests,
    });

    const saved = saveSchedule(result.schedule);
    res.json({ ...result, schedule: saved });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'שגיאה בעת יצירת הסידור' });
  }
});

// PUT /api/schedule/:weekStart/slot
// Manual override for a specific employee+day
router.put('/:weekStart/slot', (req, res) => {
  const { weekStart } = req.params;
  const { employeeId, dayIndex, shift, safetyWarning } = req.body;

  const schedule = getScheduleByWeek(weekStart);
  if (!schedule) return res.status(404).json({ error: 'סידור לא נמצא' });

  const day = schedule.days[dayIndex];
  if (!day) return res.status(400).json({ error: 'יום לא תקין' });

  const existing = day.assignments.find((a: any) => a.employeeId === employeeId);
  if (existing) {
    existing.shift = shift;
    existing.isManual = true;
    existing.safetyWarning = safetyWarning || false;
  } else {
    day.assignments.push({ employeeId, shift, isManual: true, safetyWarning: safetyWarning || false, isOnCall: false });
  }

  const saved = saveSchedule(schedule);
  res.json(saved);
});

// PUT /api/schedule/:weekStart/publish
router.put('/:weekStart/publish', (req, res) => {
  publishSchedule(req.params.weekStart);
  res.json({ success: true });
});

// GET /api/schedule/:weekStart/conflicts
router.get('/:weekStart/conflicts', (req, res) => {
  const schedule = getScheduleByWeek(req.params.weekStart);
  if (!schedule) return res.status(404).json({ error: 'סידור לא נמצא' });
  res.json(schedule.conflicts || []);
});

// GET /api/requirements/:weekStart
router.get('/requirements/:weekStart', (req, res) => {
  const req2 = getRequirements(req.params.weekStart);
  res.json(req2);
});

export default router;
