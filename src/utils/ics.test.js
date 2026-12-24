import {
  escapeIcsText,
  foldIcsLine,
  formatIcsDate,
  generateCalendarIcs,
  generatePersonIcs,
  slugifyFilename,
} from './ics';

describe('ics calendar export utilities', () => {
  const refDate = new Date(2026, 4, 15, 10, 30, 0); // May 15, 2026

  test('escapes special RFC 5545 characters and newlines', () => {
    expect(escapeIcsText('Tea, cake; coffee\nNext line\\end')).toBe(
      'Tea\\, cake\\; coffee\\nNext line\\\\end'
    );
  });

  test('folds lines longer than 75 characters using CRLF and leading space', () => {
    const longLine = `DESCRIPTION:${'A'.repeat(100)}`;
    const folded = foldIcsLine(longLine);
    const parts = folded.split('\r\n');
    expect(parts.length).toBeGreaterThan(1);
    expect(parts[0].length).toBeLessThanOrEqual(75);
    expect(parts[1].startsWith(' ')).toBe(true);
  });

  test('formats ICS dates with zero padding', () => {
    expect(formatIcsDate(2026, 0, 5)).toBe('20260105');
    expect(formatIcsDate(2026, 11, 31)).toBe('20261231');
  });

  test('generates yearly recurring VEVENT with VALARM lead trigger and gift notes', () => {
    const person = {
      id: 'alice-1',
      name: 'Alice, Jr.',
      birthday: '1992-06-02',
      group: 'Family',
      reminderDays: 7,
      notes: 'Loves espresso; prefers quiet dinners',
      gifts: [{ id: 'g1', title: 'Pour-over kettle', price: 65, status: 'idea', url: '' }],
    };

    const ics = generatePersonIcs(person, 3, refDate);
    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('BEGIN:VEVENT\r\n');
    expect(ics).toContain('DTSTART;VALUE=DATE:20260602\r\n');
    expect(ics).toContain('DTEND;VALUE=DATE:20260603\r\n');
    expect(ics).toContain('RRULE:FREQ=YEARLY\r\n');
    expect(ics).toContain("SUMMARY:Alice\\, Jr.'s Birthday\r\n");
    expect(ics).toContain('TRIGGER:-P7D\r\n');
    expect(ics).toContain('Pour-over kettle');
    expect(ics).toContain('END:VCALENDAR\r\n');
  });

  test('uses PT9H alarm trigger when lead time is 0 days and rolls past birthdays to next year', () => {
    const person = {
      id: 99,
      name: 'Marcus Bell',
      birthday: '1990-02-10',
      reminderDays: 0,
      gifts: [],
    };

    const ics = generatePersonIcs(person, 7, refDate);
    expect(ics).toContain('DTSTART;VALUE=DATE:20270210\r\n');
    expect(ics).toContain('TRIGGER:PT9H\r\n');
  });

  test('returns empty string when no valid birthday dates exist', () => {
    expect(generateCalendarIcs([], 7, refDate)).toBe('');
    expect(generateCalendarIcs([{ id: 1, name: 'No Date', birthday: '' }], 7, refDate)).toBe('');
  });

  test('slugifies filenames safely', () => {
    expect(slugifyFilename('Clara Vance!')).toBe('clara-vance');
    expect(slugifyFilename('')).toBe('birthday');
  });
});
