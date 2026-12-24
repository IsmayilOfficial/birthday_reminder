import {
  parseBirthdayParts,
  resolveEffectiveLeadDays,
  getGiftSummary,
} from './birthday';

const pad2 = (value) => String(value).padStart(2, '0');

export const escapeIcsText = (value) => {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
};

export const formatIcsDate = (year, monthIndex, day) => {
  return `${year}${pad2(monthIndex + 1)}${pad2(day)}`;
};

export const formatIcsUtcTimestamp = (date = new Date()) => {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(
      date.getUTCDate()
    )}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(
      date.getUTCSeconds()
    )}Z`
  );
};

// RFC 5545 lines should not exceed 75 octets before CRLF folding
export const foldIcsLine = (line) => {
  if (line.length <= 75) return line;
  const chunks = [];
  let remaining = line;
  chunks.push(remaining.slice(0, 75));
  remaining = remaining.slice(75);
  while (remaining.length > 0) {
    chunks.push(` ${remaining.slice(0, 74)}`);
    remaining = remaining.slice(74);
  }
  return chunks.join('\r\n');
};

const getNextOccurrenceDate = (monthIndex, day, referenceDate = new Date()) => {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  let target = new Date(today.getFullYear(), monthIndex, day);
  if (target < today) {
    target = new Date(today.getFullYear() + 1, monthIndex, day);
  }
  return target;
};

const buildDescription = (person, leadDays) => {
  const parts = [];
  if (person.group) {
    parts.push(`Group: ${person.group}`);
  }
  if (person.notes) {
    parts.push(`Notes: ${person.notes}`);
  }
  if (Array.isArray(person.gifts) && person.gifts.length > 0) {
    const summary = getGiftSummary(person.gifts);
    const giftLines = person.gifts
      .slice(0, 6)
      .map((gift) => `- ${gift.title} (${gift.status})`)
      .join('\n');
    parts.push(
      `Gift checklist (${summary.acquiredCount}/${summary.totalItems} ready):\n${giftLines}`
    );
  }
  parts.push(
    leadDays === 0
      ? 'Reminder: Same day at 9:00 AM'
      : `Reminder: ${leadDays} ${leadDays === 1 ? 'day' : 'days'} before`
  );
  return parts.join('\n\n');
};

const buildEventLines = (person, defaultLeadDays, referenceDate) => {
  const parsed = parseBirthdayParts(person && person.birthday);
  if (!parsed) return null;

  const startDate = getNextOccurrenceDate(
    parsed.monthIndex,
    parsed.day,
    referenceDate
  );
  const endDate = new Date(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate() + 1
  );
  const leadDays = resolveEffectiveLeadDays(person, defaultLeadDays);
  const safeUidId = String(person.id || person.name)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-');

  const trigger = leadDays === 0 ? 'PT9H' : `-P${leadDays}D`;
  const alarmDescription =
    leadDays === 0
      ? `Today is ${person.name}'s birthday!`
      : `${person.name}'s birthday is in ${leadDays} ${
          leadDays === 1 ? 'day' : 'days'
        }.`;

  const lines = [
    'BEGIN:VEVENT',
    `UID:keepsake-${safeUidId}@birthday-reminder.local`,
    `DTSTAMP:${formatIcsUtcTimestamp(referenceDate)}`,
    `DTSTART;VALUE=DATE:${formatIcsDate(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate()
    )}`,
    `DTEND;VALUE=DATE:${formatIcsDate(
      endDate.getFullYear(),
      endDate.getMonth(),
      endDate.getDate()
    )}`,
    'RRULE:FREQ=YEARLY',
    `SUMMARY:${escapeIcsText(`${person.name}'s Birthday`)}`,
    `DESCRIPTION:${escapeIcsText(buildDescription(person, leadDays))}`,
    'CATEGORIES:Birthday,Keepsake',
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(alarmDescription)}`,
    `TRIGGER:${trigger}`,
    'END:VALARM',
    'END:VEVENT',
  ];

  return lines.map(foldIcsLine);
};

export const generateCalendarIcs = (
  people,
  defaultLeadDays = 7,
  referenceDate = new Date()
) => {
  const events = (Array.isArray(people) ? people : [])
    .map((person) => buildEventLines(person, defaultLeadDays, referenceDate))
    .filter(Boolean);

  if (events.length === 0) {
    return '';
  }

  const header = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Keepsake//Birthday Reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Keepsake Birthdays',
  ];

  const body = events.reduce((acc, lines) => acc.concat(lines), []);
  return [...header, ...body, 'END:VCALENDAR', ''].join('\r\n');
};

export const generatePersonIcs = (
  person,
  defaultLeadDays = 7,
  referenceDate = new Date()
) => {
  return generateCalendarIcs(person ? [person] : [], defaultLeadDays, referenceDate);
};

export const slugifyFilename = (name) => {
  return String(name || 'birthday')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'birthday';
};

export const downloadIcsFile = (content, filename = 'keepsake-birthdays.ics') => {
  if (!content) return false;
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
};
