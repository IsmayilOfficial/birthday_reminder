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

export const getDaysInMonth = (monthIndex, year = 2024) => {
  // Default year 2024 (leap year) allows selecting Feb 29 in month/day-only mode
  return new Date(year, monthIndex + 1, 0).getDate();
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

export const getBirthdayInfo = (birthday) => {
  if (!birthday) return null;

  const parts = birthday.split('-').map(Number);
  let monthIndex;
  let day;

  if (parts.length === 3) {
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

  let countdownText;
  if (daysLeft === 0) {
    countdownText = `${dateLabel} · Today!`;
  } else if (daysLeft === 1) {
    countdownText = `${dateLabel} · 1 day left`;
  } else {
    countdownText = `${dateLabel} · ${daysLeft} days left`;
  }

  return {
    daysLeft,
    dateLabel,
    countdownText,
  };
};

const isSafeImageUrl = (value) => {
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

export const parseImportedBirthdays = (rawText, fallbackAvatar) => {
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
    });
  });

  if (normalized.length === 0) {
    throw new Error('No valid birthday entries found in the selected file.');
  }

  return normalized;
};
