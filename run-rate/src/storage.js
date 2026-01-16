import { generateId, getWeekStart } from './calculations';

const STORAGE_KEY = 'runrate_data';

const DEFAULT_DATA = {
  visits: [],
  firstVisitDate: null,
  settings: {
    ratePerVisit: 80,
    dailyTarget: 9,
    weeklyTarget: 45
  }
};

// Validate data structure
function isValidData(data) {
  if (!data || typeof data !== 'object') return false;
  if (!Array.isArray(data.visits)) return false;
  if (!data.settings || typeof data.settings !== 'object') return false;

  // Validate each visit
  for (const visit of data.visits) {
    if (!visit.id || !visit.timestamp) return false;
    // Check if timestamp is valid
    const date = new Date(visit.timestamp);
    if (isNaN(date.getTime())) return false;
  }

  return true;
}

// Load data from localStorage
export function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { ...DEFAULT_DATA };

    const parsed = JSON.parse(stored);
    if (!isValidData(parsed)) {
      console.warn('Invalid data in localStorage, resetting...');
      return { ...DEFAULT_DATA };
    }

    return parsed;
  } catch (error) {
    console.error('Error loading data:', error);
    return { ...DEFAULT_DATA };
  }
}

// Save data to localStorage
export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Error saving data:', error);
    return false;
  }
}

// Add a new visit
export function addVisit(data) {
  const now = new Date();
  const weekStart = getWeekStart(now);

  const newVisit = {
    id: generateId(),
    timestamp: now.toISOString(),
    weekStart: weekStart.toISOString()
  };

  const newData = {
    ...data,
    visits: [...data.visits, newVisit],
    firstVisitDate: data.firstVisitDate || now.toISOString()
  };

  saveData(newData);
  return newData;
}

// Clear all data (for testing/reset)
export function clearData() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...DEFAULT_DATA };
}
