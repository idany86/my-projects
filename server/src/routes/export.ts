import { Router } from 'express';
import {
  Document, Paragraph, Table, TableRow, TableCell,
  TextRun, AlignmentType, WidthType, BorderStyle,
  HeadingLevel, PageOrientation, SectionType,
} from 'docx';
import { getScheduleByWeek, getAllEmployees } from '../services/db';
import { OFF_SHIFTS } from '../types/index';
import type { ShiftType } from '../types/index';

const router = Router();

const DAYS_HE = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

const SHIFT_COLORS: Record<string, string> = {
  'בוקר': 'DCE6F1',
  'צהריים': 'FFF2CC',
  'לילה': 'D6E4BC',
  'מתואמת': 'E2EFDA',
  'קורס': 'FCE4D6',
  'תגבור': 'FDE9D9',
  'מפקדה': 'DDEBF7',
  'אבטחת סוכן': 'F4CCCC',
  'פגרה': 'F2F2F2',
  'ח"ש': 'F2F2F2',
  'אישי': 'F2F2F2',
  'מחלה': 'FFE6E6',
};

// GET /api/export/:weekStart/word
router.get('/:weekStart/word', async (req, res) => {
  const { weekStart } = req.params;

  const schedule = getScheduleByWeek(weekStart);
  if (!schedule) return res.status(404).json({ error: 'סידור לא נמצא' });

  const employees = getAllEmployees();
  const empMap = new Map(employees.map(e => [e.id, e]));

  // Build header row: blank + 7 day columns
  const headerCells = [
    new TableCell({
      children: [new Paragraph({ children: [new TextRun({ text: 'שם', bold: true, size: 20 })], alignment: AlignmentType.CENTER })],
      width: { size: 15, type: WidthType.PERCENTAGE },
      shading: { fill: '4472C4', color: 'FFFFFF' },
    }),
    ...schedule.days.map((day: any, i: number) => {
      const dateStr = new Date(day.date).toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' });
      return new TableCell({
        children: [new Paragraph({
          children: [new TextRun({ text: `${DAYS_HE[i]}\n${dateStr}`, bold: true, size: 18, color: 'FFFFFF' })],
          alignment: AlignmentType.CENTER,
        })],
        width: { size: 12, type: WidthType.PERCENTAGE },
        shading: { fill: '4472C4', color: 'FFFFFF' },
      });
    }),
  ];

  const rows: TableRow[] = [new TableRow({ children: headerCells, tableHeader: true })];

  // Employee rows – detectives first, then morning
  const sortedEmployees = [...employees].sort((a, b) => a.displayOrder - b.displayOrder);

  for (const emp of sortedEmployees) {
    const cells = [
      new TableCell({
        children: [new Paragraph({
          children: [new TextRun({ text: emp.name, bold: emp.team === 'detectives', size: 18 })],
          alignment: AlignmentType.RIGHT,
        })],
        shading: { fill: emp.team === 'detectives' ? 'EBF3FB' : 'F9F9F9' },
      }),
      ...schedule.days.map((day: any) => {
        const assignment = day.assignments?.find((a: any) => a.employeeId === emp.id);
        const shift: ShiftType = assignment?.shift || 'פגרה';
        const isManual = assignment?.isManual;
        const isSafety = assignment?.safetyWarning;
        const isOnCall = assignment?.isOnCall;

        let displayText = shift;
        if (isOnCall) displayText += ' ★';
        if (isSafety) displayText += ' ⚠';

        const color = SHIFT_COLORS[shift] || 'FFFFFF';

        return new TableCell({
          children: [new Paragraph({
            children: [new TextRun({
              text: displayText,
              size: 18,
              bold: isManual,
              color: isSafety ? 'FF0000' : '000000',
            })],
            alignment: AlignmentType.CENTER,
          })],
          shading: { fill: color },
        });
      }),
    ];

    rows.push(new TableRow({ children: cells }));
  }

  // On-call row
  const onCallCells = [
    new TableCell({
      children: [new Paragraph({ children: [new TextRun({ text: 'כוננים', bold: true, size: 18 })], alignment: AlignmentType.RIGHT })],
      shading: { fill: 'FFF2CC' },
    }),
    ...schedule.days.map((day: any) => {
      const names = (day.onCallEmployeeIds || [])
        .map((id: string) => empMap.get(id)?.name || '')
        .filter(Boolean)
        .join(', ');
      return new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: names, size: 16 })], alignment: AlignmentType.CENTER })],
        shading: { fill: 'FFF2CC' },
      });
    }),
  ];
  rows.push(new TableRow({ children: onCallCells }));

  // Notes row
  const notesCells = [
    new TableCell({
      children: [new Paragraph({ children: [new TextRun({ text: 'הערות', bold: true, size: 18 })], alignment: AlignmentType.RIGHT })],
      shading: { fill: 'EDEDED' },
    }),
    ...schedule.days.map((day: any, i: number) => {
      const notes = (day.notes || '').replace(/\./g, '\n');
      return new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: notes, size: 16 })], alignment: AlignmentType.RIGHT })],
        shading: { fill: 'EDEDED' },
      });
    }),
  ];
  rows.push(new TableRow({ children: notesCells }));

  // Other row
  const otherCells = [
    new TableCell({
      children: [new Paragraph({ children: [new TextRun({ text: 'אחר', bold: true, size: 18 })], alignment: AlignmentType.RIGHT })],
      shading: { fill: 'F9F9F9' },
    }),
    ...schedule.days.map((day: any) => {
      const other = (day.other || '').replace(/\./g, '\n');
      return new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: other, size: 16 })], alignment: AlignmentType.RIGHT })],
        shading: { fill: 'F9F9F9' },
      });
    }),
  ];
  rows.push(new TableRow({ children: otherCells }));

  const startDateStr = new Date(weekStart).toLocaleDateString('he-IL');

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          size: { orientation: PageOrientation.LANDSCAPE },
        },
      },
      children: [
        new Paragraph({
          children: [new TextRun({ text: `סידור עבודה – שבוע ${startDateStr}`, bold: true, size: 28 })],
          alignment: AlignmentType.CENTER,
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 300 },
        }),
        new Table({
          rows,
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 1, color: 'AAAAAA' },
            bottom: { style: BorderStyle.SINGLE, size: 1, color: 'AAAAAA' },
            left: { style: BorderStyle.SINGLE, size: 1, color: 'AAAAAA' },
            right: { style: BorderStyle.SINGLE, size: 1, color: 'AAAAAA' },
            insideH: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
            insideV: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
          },
        }),
      ],
    }],
  });

  const { Packer } = await import('docx');
  const buffer = await Packer.toBuffer(doc);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  res.setHeader('Content-Disposition', `attachment; filename="schedule-${weekStart}.docx"`);
  res.send(buffer);
});

export default router;
