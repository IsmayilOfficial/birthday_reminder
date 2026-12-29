import {
  calculateAge,
  formatCurrency,
  generateBirthdayGreeting,
  getBirthdayInfo,
  getGiftSummary,
  getGroupCounts,
  getGroupKey,
  isSafeImageUrl,
  isSafeWebUrl,
  isWithinReminderWindow,
  normalizePerson,
  parseImportedBirthdays,
} from './birthday';

describe('birthday utilities', () => {
  const refDate = new Date(2026, 4, 15); // May 15, 2026

  describe('calculateAge', () => {
    test('calculates age accurately before and after birthday in the year', () => {
      expect(calculateAge('1996-05-15', refDate)).toBe(30);
      expect(calculateAge('1996-05-14', refDate)).toBe(30);
      expect(calculateAge('1996-05-16', refDate)).toBe(29);
    });

    test('returns null for missing, month-day only, or current/future years', () => {
      expect(calculateAge('', refDate)).toBeNull();
      expect(calculateAge('05-15', refDate)).toBeNull();
      expect(calculateAge('2026-05-15', refDate)).toBeNull();
    });
  });

  describe('getBirthdayInfo', () => {
    test('identifies birthday today with zero days left', () => {
      const info = getBirthdayInfo('1996-05-15', null, refDate);
      expect(info.daysLeft).toBe(0);
      expect(info.status).toBe('today');
      expect(info.countdownText).toBe('Today');
      expect(info.turningAge).toBe(30);
      expect(info.isCurrentMonth).toBe(true);
    });

    test('identifies birthday tomorrow and coming soon', () => {
      const tomorrow = getBirthdayInfo('1996-05-16', null, refDate);
      expect(tomorrow.daysLeft).toBe(1);
      expect(tomorrow.status).toBe('tomorrow');
      expect(tomorrow.turningAge).toBe(30);

      const soon = getBirthdayInfo('05-25', null, refDate);
      expect(soon.daysLeft).toBe(10);
      expect(soon.status).toBe('soon');
      expect(soon.resolvedAge).toBeNull();
      expect(soon.turningAge).toBeNull();
    });

    test('rolls past dates to next year', () => {
      const past = getBirthdayInfo('1995-05-10', null, refDate);
      expect(past.daysLeft).toBe(360);
      expect(past.status).toBe('future');
      expect(past.turningAge).toBe(32);
    });
  });

  describe('getGiftSummary & formatCurrency', () => {
    test('calculates planned budget, spent amount, remaining, and readiness for Idea/Purchased/Wrapped', () => {
      const summary = getGiftSummary([
        { id: '1', title: 'Book', price: 24.5, status: 'idea', url: '' },
        { id: '2', title: 'Mug', price: 18, status: 'purchased', url: '' },
        { id: '3', title: 'Scarf', price: 42.5, status: 'wrapped', url: '' },
        { id: '4', title: 'Card', price: 5, status: 'given', url: '' },
      ]);

      expect(summary.totalItems).toBe(4);
      expect(summary.ideaCount).toBe(1);
      expect(summary.purchasedCount).toBe(1);
      expect(summary.wrappedCount).toBe(2);
      expect(summary.acquiredCount).toBe(3);
      expect(summary.plannedBudget).toBe(90);
      expect(summary.spentAmount).toBe(65.5);
      expect(summary.remainingBudget).toBe(24.5);
      expect(summary.isOverBudget).toBe(false);
      expect(summary.readinessPct).toBe(75);
    });

    test('detects over-budget state when target budget cap is exceeded', () => {
      const summary = getGiftSummary(
        [
          { id: '1', title: 'Headphones', price: 85, status: 'purchased', url: '' },
          { id: '2', title: 'Case', price: 25, status: 'idea', url: '' },
        ],
        100
      );

      expect(summary.budgetCap).toBe(100);
      expect(summary.plannedBudget).toBe(110);
      expect(summary.spentAmount).toBe(85);
      expect(summary.remainingBudget).toBe(15);
      expect(summary.isOverBudget).toBe(true);
      expect(summary.overBudgetAmount).toBe(10);
      expect(summary.budgetPct).toBe(85);
    });

    test('formats currency amounts cleanly', () => {
      expect(formatCurrency(40, '$')).toBe('$40');
      expect(formatCurrency(42.5, '€')).toBe('€42.50');
      expect(formatCurrency(1200, '¥')).toBe('¥1,200');
    });
  });

  describe('isWithinReminderWindow', () => {
    test('uses per-person lead days when provided and falls back to default', () => {
      const soonPerson = { birthday: '05-20', reminderDays: null };
      expect(isWithinReminderWindow(soonPerson, 7, refDate)).toBe(true);
      expect(isWithinReminderWindow(soonPerson, 3, refDate)).toBe(false);

      const customPerson = { birthday: '05-25', reminderDays: 14 };
      expect(isWithinReminderWindow(customPerson, 3, refDate)).toBe(true);
    });
  });

  describe('URL validation', () => {
    test('allows safe http/https URLs and rejects unsafe schemes', () => {
      expect(isSafeWebUrl('https://example.com/item')).toBe(true);
      expect(isSafeWebUrl('http://example.com')).toBe(true);
      expect(isSafeWebUrl('javascript:alert(1)')).toBe(false);
      expect(isSafeImageUrl('data:image/png;base64,abc')).toBe(true);
      expect(isSafeImageUrl('ftp://example.com/photo.jpg')).toBe(false);
    });
  });

  describe('normalizePerson & parseImportedBirthdays', () => {
    test('migrates legacy entries missing group, gifts, and reminderDays', () => {
      const normalized = normalizePerson(
        {
          id: 42,
          name: 'Sam Rivera',
          age: 28,
          birthday: '06-12',
          image: 'javascript:bad()',
          notes: 'Likes tea',
        },
        99
      );

      expect(normalized.id).toBe(42);
      expect(normalized.group).toBe('Friends');
      expect(normalized.gifts).toEqual([]);
      expect(normalized.reminderDays).toBeNull();
      expect(normalized.image.startsWith('data:image/svg+xml')).toBe(true);
    });

    test('imports JSON arrays and sanitizes invalid gift links and duplicate ids', () => {
      const payload = JSON.stringify([
        {
          id: 'dup-1',
          name: 'Maya Lin',
          birthday: '1994-07-04',
          group: 'Family',
          reminderDays: 14,
          gifts: [
            {
              title: 'Tea set',
              price: 45,
              status: 'bought',
              url: 'https://example.com/tea',
            },
            {
              title: 'Sketchbook',
              price: -10,
              status: 'invalid',
              url: 'javascript:nope',
            },
          ],
        },
        {
          id: 'dup-1',
          name: 'Leo Park',
          birthday: '08-20',
          group: 'UnknownGroup',
        },
      ]);

      const result = parseImportedBirthdays(payload);
      expect(result).toHaveLength(2);
      expect(result[0].id).not.toBe(result[1].id);
      expect(result[0].group).toBe('Family');
      expect(result[0].reminderDays).toBe(14);
      expect(result[0].gifts[0].status).toBe('purchased');
      expect(result[0].gifts[0].url).toBe('https://example.com/tea');
      expect(result[0].gifts[1].price).toBe(0);
      expect(result[0].gifts[1].status).toBe('idea');
      expect(result[0].gifts[1].url).toBe('');
      expect(result[1].group).toBe('Friends');
    });

    test('throws descriptive error for invalid JSON', () => {
      expect(() => parseImportedBirthdays('{not-valid')).toThrow(
        /Invalid JSON file/i
      );
      expect(() => parseImportedBirthdays('{"foo":"bar"}')).toThrow(
        /array of birthday entries/i
      );
    });
  });

  describe('getGroupKey & getGroupCounts', () => {
    test('normalizes known and unknown relationship groups', () => {
      expect(getGroupKey('Family')).toBe('family');
      expect(getGroupKey('Work')).toBe('work');
      expect(getGroupKey('Other')).toBe('other');
      expect(getGroupKey('Unknown')).toBe('friends');
      expect(getGroupKey(undefined)).toBe('friends');
    });

    test('counts members accurately across groups and defaults missing groups to Friends', () => {
      const counts = getGroupCounts([
        { id: 1, group: 'Family' },
        { id: 2, group: 'Family' },
        { id: 3, group: 'Work' },
        { id: 4, group: 'Other' },
        { id: 5 },
      ]);
      expect(counts).toEqual({
        all: 5,
        Family: 2,
        Friends: 1,
        Work: 1,
        Other: 1,
      });
    });
  });

  describe('generateBirthdayGreeting', () => {
    test('produces personalized copy for each tone', () => {
      const person = { name: 'Clara Vance', birthday: '05-15', age: 29, notes: 'Jazz' };
      expect(generateBirthdayGreeting(person, 'warm')).toContain('Clara');
      expect(generateBirthdayGreeting(person, 'playful')).toContain('cake');
      expect(generateBirthdayGreeting(person, 'classic')).toContain('Clara Vance');
      expect(generateBirthdayGreeting(person, 'short')).toContain('brightest year');
    });
  });
});
