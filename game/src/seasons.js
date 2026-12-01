// seasons.js — the 28-day valley year: four 7-day seasons, daily weather,
// the on-screen calendar, and how weather moves soil moisture overnight.

export const SEASONS = [
  { id: 'spring', name: 'Spring', icon: '🌸', sky: '#bfe8ff', ground: '#8fce6e', demand: 'Pebble Pea & Cloudberry' },
  { id: 'summer', name: 'Summer', icon: '☀️', sky: '#aee3ff', ground: '#7cc45e', demand: 'Ember Pepper & Goldwheat' },
  { id: 'autumn', name: 'Autumn', icon: '🍂', sky: '#ffd9a8', ground: '#b8a05e', demand: 'Moonroot & Goldwheat' },
  { id: 'winter', name: 'Winter', icon: '❄️', sky: '#dfeaf5', ground: '#e8f1f2', demand: 'Frostmint' },
];

export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = DAYS_PER_SEASON * SEASONS.length;

/** Season object for an absolute day number (day 1 is Spring, day 1). */
export function seasonOfDay(day) {
  const idx = Math.floor(((day - 1) % DAYS_PER_YEAR) / DAYS_PER_SEASON);
  return SEASONS[idx];
}

/** Day within its season, 1..7. */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function yearOfDay(day) {
  return Math.floor((day - 1) / DAYS_PER_YEAR) + 1;
}

export const WEATHERS = {
  sunny:    { id: 'sunny',    name: 'Sunny',    icon: '☀️', moistureDelta: -22, growthBonus: 0.12 },
  cloudy:   { id: 'cloudy',   name: 'Cloudy',   icon: '☁️', moistureDelta: -12, growthBonus: 0 },
  rain:     { id: 'rain',     name: 'Rain',     icon: '🌧️', moistureDelta: 46,  growthBonus: 0.08 },
  heatwave: { id: 'heatwave', name: 'Heatwave', icon: '🔥', moistureDelta: -38, growthBonus: 0.2 },
  snow:     { id: 'snow',     name: 'Snow',     icon: '🌨️', moistureDelta: 10,  growthBonus: -0.25 },
};

/** Small deterministic hash so weather and prices are stable per day. */
export function dayHash(day, salt = 0) {
  let h = (day * 2654435761 + salt * 40503) >>> 0;
  h ^= h >> 13; h = (h * 0x5bd1e995) >>> 0; h ^= h >> 15;
  return (h % 1000) / 1000;
}

/** The weather rolled for a given day, weighted by its season. */
export function weatherOfDay(day) {
  const season = seasonOfDay(day).id;
  const r = dayHash(day, 7);
  if (season === 'winter') return r < 0.45 ? WEATHERS.snow : r < 0.75 ? WEATHERS.cloudy : WEATHERS.sunny;
  if (season === 'summer') return r < 0.2 ? WEATHERS.heatwave : r < 0.45 ? WEATHERS.sunny : r < 0.7 ? WEATHERS.cloudy : WEATHERS.rain;
  if (season === 'spring') return r < 0.35 ? WEATHERS.rain : r < 0.65 ? WEATHERS.sunny : WEATHERS.cloudy;
  return r < 0.3 ? WEATHERS.rain : r < 0.6 ? WEATHERS.cloudy : WEATHERS.sunny; // autumn
}

/** Calendar cells for the whole year, used by the on-screen season calendar. */
export function calendarCells(currentDay) {
  const cells = [];
  const yearStart = currentDay - ((currentDay - 1) % DAYS_PER_YEAR);
  for (let d = 0; d < DAYS_PER_YEAR; d++) {
    const day = yearStart + d;
    cells.push({
      day,
      season: seasonOfDay(day),
      dayInSeason: dayInSeason(day),
      weather: weatherOfDay(day),
      isToday: day === currentDay,
      isPast: day < currentDay,
    });
  }
  return cells;
}
