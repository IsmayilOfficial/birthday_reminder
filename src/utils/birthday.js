export const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const FULL_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const DEFAULT_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23E9E1FF'/%3E%3Cstop offset='100%25' stop-color='%23FFC7AA'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='80' height='80' rx='40' fill='url(%23g)'/%3E%3Ccircle cx='40' cy='31' r='13' fill='%237655D9'/%3E%3Cpath d='M16 68c0-13.255 10.745-22 24-22s24 8.745 24 22' fill='%237655D9'/%3E%3C/svg%3E";

export const getDaysInMonth = (monthIndex, year = 2024) => {
  return new Date(year, monthIndex + 1, 0).getDate();
};

export const getTodayDateString = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export const getGreetingByHour = (hour = new Date().getHours()) => {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const calculateAge = (birthday) => {
  if (!birthday) return null;
  const parts = birthday.split('-').map(Number);
  if (parts.length !== 3) return null;

  const [birthYear, birthMonth, birthDay] = parts;
  if (
    Number.isNaN(birthYear) ||
    Number.isNaN(birthMonth) ||
    Number.isNaN(birthDay)
  ) {
    return null;
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  if (birthYear >= currentYear) {
    return null;
  }

  let age = currentYear - birthYear;
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  if (
    currentMonth < birthMonth ||
    (currentMonth === birthMonth && currentDay < birthDay)
  ) {
    age -= 1;
  }

  return age >= 0 ? age : null;
};

export const parseBirthdayParts = (birthday) => {
  if (!birthday || typeof birthday !== 'string') return null;
  const parts = birthday.trim().split('-').map(Number);
  let birthYear = null;
  let monthIndex;
  let day;

  if (parts.length === 3) {
    birthYear = parts[0];
    monthIndex = parts[1] - 1;
    day = parts[2];
  } else if (parts.length === 2) {
    monthIndex = parts[0] - 1;
    day = parts[1];
  } else {
    return null;
  }

  if (
    Number.isNaN(monthIndex) ||
    Number.isNaN(day) ||
    monthIndex < 0 ||
    monthIndex > 11 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  return { birthYear, monthIndex, day };
};

export const getBirthdayInfo = (birthday, explicitAge = null) => {
  const parsed = parseBirthdayParts(birthday);
  if (!parsed) return null;

  const { monthIndex, day } = parsed;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextBirthday = new Date(today.getFullYear(), monthIndex, day);

  if (nextBirthday < today) {
    nextBirthday = new Date(today.getFullYear() + 1, monthIndex, day);
  }

  const daysLeft = Math.round(
    (nextBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  const dateLabel = `${MONTH_NAMES[monthIndex]} ${day}`;
  const fullDateLabel = `${FULL_MONTH_NAMES[monthIndex]} ${day}`;

  let status = 'future';
  let statusLabel = 'Upcoming';
  let countdownText = `${daysLeft} days left`;

  if (daysLeft === 0) {
    status = 'today';
    statusLabel = 'Birthday today';
    countdownText = 'Today';
  } else if (daysLeft === 1) {
    status = 'tomorrow';
    statusLabel = 'Tomorrow';
    countdownText = '1 day left';
  } else if (daysLeft <= 14) {
    status = 'soon';
    statusLabel = 'Coming soon';
    countdownText = `${daysLeft} days left`;
  }

  const resolvedAge =
    explicitAge !== null && explicitAge !== undefined
      ? explicitAge
      : calculateAge(birthday);

  const turningAge =
    resolvedAge !== null && resolvedAge !== undefined
      ? daysLeft === 0
        ? resolvedAge
        : resolvedAge + 1
      : null;

  return {
    monthIndex,
    day,
    daysLeft,
    status,
    statusLabel,
    dateLabel,
    fullDateLabel,
    countdownText,
    resolvedAge,
    turningAge,
    isCurrentMonth: monthIndex === today.getMonth(),
  };
};

export const isSafeImageUrl = (value) => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const parseImportedBirthdays = (rawText, fallbackAvatar = DEFAULT_AVATAR) => {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Invalid JSON file. Please choose a valid birthday export.');
  }

  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.people)
      ? parsed.people
      : Array.isArray(parsed?.birthdays)
        ? parsed.birthdays
        : null;

  if (!list) {
    throw new Error(
      'JSON must contain an array of birthday entries (or a "people" list).'
    );
  }

  const usedIds = new Set();
  const baseId = Date.now();
  const normalized = [];

  list.forEach((item, index) => {
    if (!item || typeof item !== 'object') return;
    if (typeof item.name !== 'string' || !item.name.trim()) return;

    const rawBirthday =
      typeof item.birthday === 'string'
        ? item.birthday.trim()
        : typeof item.birthDate === 'string'
          ? item.birthDate.trim()
          : '';
    const validBirthday = getBirthdayInfo(rawBirthday) ? rawBirthday : '';

    let normalizedAge = null;
    if (
      typeof item.age === 'number' &&
      Number.isFinite(item.age) &&
      item.age >= 0 &&
      item.age <= 150
    ) {
      normalizedAge = Math.floor(item.age);
    } else if (
      typeof item.age === 'string' &&
      item.age.trim() !== '' &&
      !Number.isNaN(Number(item.age))
    ) {
      const parsedAge = Number(item.age);
      if (parsedAge >= 0 && parsedAge <= 150) {
        normalizedAge = Math.floor(parsedAge);
      }
    } else if (validBirthday) {
      normalizedAge = calculateAge(validBirthday);
    }

    let id =
      (typeof item.id === 'number' && Number.isFinite(item.id)) ||
      (typeof item.id === 'string' && item.id.trim())
        ? item.id
        : baseId + index;
    while (usedIds.has(id)) {
      id = `${baseId}-${index}-${usedIds.size}`;
    }
    usedIds.add(id);

    normalized.push({
      id,
      name: item.name.trim(),
      age: normalizedAge,
      birthday: validBirthday,
      image: isSafeImageUrl(item.image) ? item.image.trim() : fallbackAvatar,
      notes: typeof item.notes === 'string' ? item.notes.trim() : '',
      favorite: Boolean(item.favorite),
    });
  });

  if (normalized.length === 0) {
    throw new Error('No valid birthday entries found in the selected file.');
  }

  return normalized;
};

export const generateBirthdayGreeting = (person, tone = 'warm') => {
  const firstName = (person?.name || 'Friend').trim().split(' ')[0];
  const info = getBirthdayInfo(person?.birthday, person?.age);
  const agePhrase =
    info?.turningAge !== null && info?.turningAge !== undefined
      ? ` on turning ${info.turningAge}`
      : '';
  const noteHint = person?.notes
    ? ` Hope your day includes plenty of what you love!`
    : '';

  switch (tone) {
    case 'playful':
      return `Happy Birthday, ${firstName}! 🎉 Wishing you an unforgettable celebration${agePhrase}, extra cake, and zero inbox notifications today.${noteHint}`;
    case 'classic':
      return `Warmest birthday wishes to you, ${person?.name || firstName}${agePhrase}. May the year ahead bring you continued health, happiness, and fulfillment.`;
    case 'short':
      return `Happy Birthday, ${firstName}! Wishing you the brightest year ahead.`;
    case 'warm':
    default:
      return `Happy Birthday, ${firstName}! Wishing you a day filled with warmth, laughter, and the people who mean the most to you${agePhrase}.${noteHint}`;
  }
};
