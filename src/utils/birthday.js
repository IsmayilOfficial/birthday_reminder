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

export const RELATIONSHIP_GROUPS = ['Family', 'Friends', 'Work', 'Other'];

export const GIFT_STATUSES = [
  { id: 'idea', label: 'Idea' },
  { id: 'purchased', label: 'Purchased' },
  { id: 'wrapped', label: 'Wrapped' },
];

export const REMINDER_LEAD_OPTIONS = [
  { value: 0, label: 'Same day (9:00 AM)' },
  { value: 1, label: '1 day before' },
  { value: 3, label: '3 days before' },
  { value: 7, label: '1 week before' },
  { value: 14, label: '2 weeks before' },
  { value: 30, label: '1 month before' },
];

export const CURRENCY_OPTIONS = [
  { value: '$', label: 'USD ($)' },
  { value: '€', label: 'EUR (€)' },
  { value: '£', label: 'GBP (£)' },
  { value: '¥', label: 'JPY (¥)' },
];

export const DEFAULT_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23E9E1FF'/%3E%3Cstop offset='100%25' stop-color='%23FFC7AA'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='80' height='80' rx='40' fill='url(%23g)'/%3E%3Ccircle cx='40' cy='31' r='13' fill='%237655D9'/%3E%3Cpath d='M16 68c0-13.255 10.745-22 24-22s24 8.745 24 22' fill='%237655D9'/%3E%3C/svg%3E";

const VALID_GROUP_SET = new Set(RELATIONSHIP_GROUPS);
const VALID_GIFT_STATUS_SET = new Set(GIFT_STATUSES.map((s) => s.id));
const VALID_LEAD_VALUES = new Set(REMINDER_LEAD_OPTIONS.map((o) => o.value));

export const getGroupKey = (groupName) => {
  const normalized = VALID_GROUP_SET.has(groupName) ? groupName : 'Friends';
  return normalized.toLowerCase();
};

export const getGroupCounts = (people = []) => {
  const counts = {
    all: 0,
    Family: 0,
    Friends: 0,
    Work: 0,
    Other: 0,
  };
  if (!Array.isArray(people)) return counts;
  people.forEach((person) => {
    if (!person) return;
    counts.all += 1;
    const group = VALID_GROUP_SET.has(person.group) ? person.group : 'Friends';
    counts[group] += 1;
  });
  return counts;
};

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

export const formatCurrency = (amount, symbol = '$') => {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const formatted = safeAmount.toLocaleString('en-US', {
    minimumFractionDigits: symbol === '¥' ? 0 : safeAmount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: symbol === '¥' ? 0 : 2,
  });
  return `${symbol}${formatted}`;
};

export const getReminderLeadLabel = (days) => {
  const num = Number(days);
  const found = REMINDER_LEAD_OPTIONS.find((opt) => opt.value === num);
  return found ? found.label : '1 week before';
};

export const resolveEffectiveLeadDays = (person, defaultLeadDays = 7) => {
  if (
    person &&
    person.reminderDays !== null &&
    person.reminderDays !== undefined &&
    person.reminderDays !== '' &&
    VALID_LEAD_VALUES.has(Number(person.reminderDays))
  ) {
    return Number(person.reminderDays);
  }
  return VALID_LEAD_VALUES.has(Number(defaultLeadDays))
    ? Number(defaultLeadDays)
    : 7;
};

export const isSafeWebUrl = (value) => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isSafeImageUrl = (value) => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) {
    return true;
  }
  return isSafeWebUrl(trimmed);
};

export const normalizeGiftStatus = (status) => {
  if (VALID_GIFT_STATUS_SET.has(status)) return status;
  if (status === 'bought') return 'purchased';
  if (status === 'given') return 'wrapped';
  return 'idea';
};

export const normalizeGift = (gift, fallbackId) => {
  if (!gift || typeof gift !== 'object') return null;
  const title = typeof gift.title === 'string' ? gift.title.trim() : '';
  if (!title) return null;

  const rawPrice = Number(gift.price);
  const price =
    Number.isFinite(rawPrice) && rawPrice >= 0
      ? Math.round(rawPrice * 100) / 100
      : 0;

  const status = normalizeGiftStatus(gift.status);
  const url = isSafeWebUrl(gift.url) ? gift.url.trim() : '';
  const id =
    (typeof gift.id === 'number' && Number.isFinite(gift.id)) ||
    (typeof gift.id === 'string' && gift.id.trim())
      ? gift.id
      : fallbackId;

  return { id, title, price, status, url };
};

export const getGiftSummary = (gifts = [], rawBudgetCap = null) => {
  const list = Array.isArray(gifts) ? gifts : [];
  let ideaCount = 0;
  let purchasedCount = 0;
  let wrappedCount = 0;
  let plannedBudget = 0;
  let spentAmount = 0;

  list.forEach((gift) => {
    const price = Number.isFinite(Number(gift.price)) && Number(gift.price) >= 0
      ? Number(gift.price)
      : 0;
    plannedBudget += price;

    const status = normalizeGiftStatus(gift.status);
    if (status === 'purchased') {
      purchasedCount += 1;
      spentAmount += price;
    } else if (status === 'wrapped') {
      wrappedCount += 1;
      spentAmount += price;
    } else {
      ideaCount += 1;
    }
  });

  const roundedPlanned = Math.round(plannedBudget * 100) / 100;
  const roundedSpent = Math.round(spentAmount * 100) / 100;
  const parsedCap =
    rawBudgetCap !== null &&
    rawBudgetCap !== undefined &&
    rawBudgetCap !== '' &&
    Number.isFinite(Number(rawBudgetCap)) &&
    Number(rawBudgetCap) >= 0
      ? Math.round(Number(rawBudgetCap) * 100) / 100
      : null;

  const totalItems = list.length;
  const acquiredCount = purchasedCount + wrappedCount;
  const hasCap = parsedCap !== null && parsedCap > 0;
  const remainingBudget = hasCap
    ? Math.round((parsedCap - roundedSpent) * 100) / 100
    : Math.max(0, Math.round((roundedPlanned - roundedSpent) * 100) / 100);
  const isOverBudget =
    hasCap && (roundedSpent > parsedCap || roundedPlanned > parsedCap);
  const overBudgetAmount = isOverBudget
    ? Math.round((Math.max(roundedSpent, roundedPlanned) - parsedCap) * 100) / 100
    : 0;
  const readinessPct =
    totalItems > 0 ? Math.round((acquiredCount / totalItems) * 100) : 0;
  const budgetPct = hasCap
    ? Math.min(100, Math.round((roundedSpent / parsedCap) * 100))
    : readinessPct;

  return {
    totalItems,
    ideaCount,
    purchasedCount,
    wrappedCount,
    acquiredCount,
    budgetCap: parsedCap,
    plannedBudget: roundedPlanned,
    spentAmount: roundedSpent,
    remainingBudget,
    isOverBudget,
    overBudgetAmount,
    readinessPct,
    budgetPct,
  };
};

export const calculateAge = (birthday, referenceDate = new Date()) => {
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

  const currentYear = referenceDate.getFullYear();
  if (birthYear >= currentYear) {
    return null;
  }

  let age = currentYear - birthYear;
  const currentMonth = referenceDate.getMonth() + 1;
  const currentDay = referenceDate.getDate();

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

export const getBirthdayInfo = (
  birthday,
  explicitAge = null,
  referenceDate = new Date()
) => {
  const parsed = parseBirthdayParts(birthday);
  if (!parsed) return null;

  const { monthIndex, day } = parsed;
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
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
      : calculateAge(birthday, referenceDate);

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

export const isWithinReminderWindow = (
  person,
  defaultLeadDays = 7,
  referenceDate = new Date()
) => {
  const info = getBirthdayInfo(person && person.birthday, person && person.age, referenceDate);
  if (!info) return false;
  const leadDays = resolveEffectiveLeadDays(person, defaultLeadDays);
  return info.daysLeft <= leadDays;
};

export const normalizePerson = (item, fallbackId = Date.now()) => {
  if (!item || typeof item !== 'object') return null;
  const name = typeof item.name === 'string' ? item.name.trim() : '';
  if (!name) return null;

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

  const group = VALID_GROUP_SET.has(item.group) ? item.group : 'Friends';
  const rawGifts = Array.isArray(item.gifts) ? item.gifts : [];
  const gifts = rawGifts
    .map((gift, idx) => normalizeGift(gift, `${fallbackId}-gift-${idx}`))
    .filter(Boolean);

  const reminderDays =
    item.reminderDays !== null &&
    item.reminderDays !== undefined &&
    item.reminderDays !== '' &&
    VALID_LEAD_VALUES.has(Number(item.reminderDays))
      ? Number(item.reminderDays)
      : null;

  const rawBudget = item.giftBudget;
  const giftBudget =
    rawBudget !== null &&
    rawBudget !== undefined &&
    rawBudget !== '' &&
    Number.isFinite(Number(rawBudget)) &&
    Number(rawBudget) >= 0
      ? Math.round(Number(rawBudget) * 100) / 100
      : null;

  return {
    id:
      (typeof item.id === 'number' && Number.isFinite(item.id)) ||
      (typeof item.id === 'string' && item.id.trim())
        ? item.id
        : fallbackId,
    name,
    age: normalizedAge,
    birthday: validBirthday,
    image: isSafeImageUrl(item.image) ? item.image.trim() : DEFAULT_AVATAR,
    notes: typeof item.notes === 'string' ? item.notes.trim() : '',
    favorite: Boolean(item.favorite),
    group,
    gifts,
    giftBudget,
    reminderDays,
  };
};

export const parseImportedBirthdays = (
  rawText,
  fallbackAvatar = DEFAULT_AVATAR
) => {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Invalid JSON file. Please choose a valid birthday export.');
  }

  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed && parsed.people)
      ? parsed.people
      : Array.isArray(parsed && parsed.birthdays)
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
    const entry = normalizePerson(item, baseId + index);
    if (!entry) return;
    if (!isSafeImageUrl(item.image)) {
      entry.image = fallbackAvatar;
    }

    let candidateId = entry.id;
    while (usedIds.has(candidateId)) {
      candidateId = `${baseId}-${index}-${usedIds.size}`;
    }
    entry.id = candidateId;
    usedIds.add(candidateId);
    normalized.push(entry);
  });

  if (normalized.length === 0) {
    throw new Error('No valid birthday entries found in the selected file.');
  }

  return normalized;
};

export const generateBirthdayGreeting = (person, tone = 'warm') => {
  const firstName = ((person && person.name) || 'Friend').trim().split(' ')[0];
  const info = getBirthdayInfo(
    person && person.birthday,
    person && person.age
  );
  const agePhrase =
    info && info.turningAge !== null && info.turningAge !== undefined
      ? ` on turning ${info.turningAge}`
      : '';
  const noteHint =
    person && person.notes
      ? ' Hope your day includes plenty of what you love!'
      : '';

  switch (tone) {
    case 'playful':
      return `Happy Birthday, ${firstName}! Wishing you an unforgettable celebration${agePhrase}, extra cake, and zero inbox notifications today.${noteHint}`;
    case 'classic':
      return `Warmest birthday wishes to you, ${(person && person.name) || firstName}${agePhrase}. May the year ahead bring you continued health, happiness, and fulfillment.`;
    case 'short':
      return `Happy Birthday, ${firstName}! Wishing you the brightest year ahead.`;
    case 'warm':
    default:
      return `Happy Birthday, ${firstName}! Wishing you a day filled with warmth, laughter, and the people who mean the most to you${agePhrase}.${noteHint}`;
  }
};
