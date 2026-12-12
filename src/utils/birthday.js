const MONTH_NAMES = [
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
    countdownText,
  };
};
