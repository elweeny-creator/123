// Constants
export const RATE_PER_VISIT = 80;
export const DAILY_TARGET = 9;
export const WEEKLY_TARGET = 45;
export const WEEKLY_EARNINGS_TARGET = 3600;

// Get the start of the week (Monday 00:00:00 local time)
export function getWeekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

// Get the start of today (00:00:00 local time)
export function getTodayStart(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

// Get the day of week (0 = Monday, 4 = Friday, 5 = Saturday, 6 = Sunday)
export function getDayOfWeek(date = new Date()) {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1; // Convert Sunday=0 to Monday=0
}

// Check if a date is a workday (Monday-Friday)
export function isWorkday(date = new Date()) {
  const day = date.getDay();
  return day >= 1 && day <= 5;
}

// Get visits for today
export function getTodayVisits(visits, today = new Date()) {
  const todayStart = getTodayStart(today);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  return visits.filter(visit => {
    const visitDate = new Date(visit.timestamp);
    return visitDate >= todayStart && visitDate < todayEnd;
  }).length;
}

// Get visits for each day of the week [Mon, Tue, Wed, Thu, Fri]
export function getWeekVisits(visits, weekStart = getWeekStart()) {
  const weekStartDate = new Date(weekStart);
  const result = [0, 0, 0, 0, 0];

  visits.forEach(visit => {
    const visitDate = new Date(visit.timestamp);
    const visitWeekStart = getWeekStart(visitDate);

    // Check if visit is in the same week
    if (visitWeekStart.getTime() === weekStartDate.getTime()) {
      const dayOfWeek = getDayOfWeek(visitDate);
      if (dayOfWeek >= 0 && dayOfWeek <= 4) {
        result[dayOfWeek]++;
      }
    }
  });

  return result;
}

// Get total visits for a week
export function getWeekTotal(visits, weekStart = getWeekStart()) {
  const weekVisits = getWeekVisits(visits, weekStart);
  return weekVisits.reduce((sum, count) => sum + count, 0);
}

// Get total earnings for a week
export function getWeekEarnings(visits, weekStart = getWeekStart()) {
  return getWeekTotal(visits, weekStart) * RATE_PER_VISIT;
}

// Get current streak (consecutive workdays with 9+ visits)
export function getCurrentStreak(visits) {
  if (visits.length === 0) return 0;

  // Get all unique workdays with visits
  const workdaysWithVisits = new Map();

  visits.forEach(visit => {
    const visitDate = new Date(visit.timestamp);
    if (isWorkday(visitDate)) {
      const dayKey = getTodayStart(visitDate).toISOString();
      workdaysWithVisits.set(dayKey, (workdaysWithVisits.get(dayKey) || 0) + 1);
    }
  });

  // Sort days in descending order
  const sortedDays = Array.from(workdaysWithVisits.entries())
    .sort((a, b) => new Date(b[0]) - new Date(a[0]));

  if (sortedDays.length === 0) return 0;

  let streak = 0;
  let currentDate = getTodayStart();

  // If today is a weekend, start checking from Friday
  if (!isWorkday(currentDate)) {
    while (!isWorkday(currentDate)) {
      currentDate.setDate(currentDate.getDate() - 1);
    }
  }

  // Check consecutive workdays
  while (true) {
    const dayKey = currentDate.toISOString();
    const visitsOnDay = workdaysWithVisits.get(dayKey);

    if (visitsOnDay !== undefined && visitsOnDay >= DAILY_TARGET) {
      streak++;
    } else if (visitsOnDay !== undefined) {
      // Day exists but didn't hit target - break streak
      break;
    } else {
      // No visits on this day
      // If it's today and there are no visits yet, that's OK - continue checking
      const today = getTodayStart();
      if (currentDate.getTime() === today.getTime()) {
        // Today with no visits - don't count but don't break
      } else {
        // Past workday with no visits - break streak
        break;
      }
    }

    // Move to previous workday
    currentDate.setDate(currentDate.getDate() - 1);
    while (!isWorkday(currentDate)) {
      currentDate.setDate(currentDate.getDate() - 1);
    }

    // Safety limit
    if (streak > 365) break;
  }

  return streak;
}

// Get week earnings history for past N weeks
export function getWeekHistory(visits, numWeeks = 8) {
  const result = [];
  let weekStart = getWeekStart();

  for (let i = 0; i < numWeeks; i++) {
    result.unshift(getWeekEarnings(visits, weekStart));
    // Move to previous week
    weekStart = new Date(weekStart);
    weekStart.setDate(weekStart.getDate() - 7);
  }

  return result;
}

// Get comparison to last week (difference in visits)
export function getLastWeekDelta(visits) {
  const thisWeekStart = getWeekStart();
  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const thisWeekTotal = getWeekTotal(visits, thisWeekStart);
  const lastWeekTotal = getWeekTotal(visits, lastWeekStart);

  return thisWeekTotal - lastWeekTotal;
}

// Calculate money left on table today
export function getMoneyOnTable(todayVisits) {
  const remaining = DAILY_TARGET - todayVisits;
  return remaining > 0 ? remaining * RATE_PER_VISIT : 0;
}

// Format date as "JAN 16, 2025"
export function formatDateDisplay(date = new Date()) {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
                  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

// Format date for document reference "DOC.RR—0116"
export function formatDocRef(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `DOC.RR—${month}${day}`;
}

// Generate UUID
export function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
