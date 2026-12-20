// Daily puzzles. Puzzle #1 is EPOCH; each local calendar day adds one.
// Starter set only: until there is one entry per day, days cycle through
// the list. Add new days at the end, never reorder (numbers would shift).
//
// Fields: prompt, unit (shown beside the input), kind ("linear" | "log"),
// tol (see scoring.js), answer, min/max (allowed input), fact (shown after).

export const EPOCH = '2026-12-20';

export const PUZZLES = [
  [
    { prompt: 'In what year was the Eiffel Tower completed?', unit: 'year', kind: 'linear', tol: 60, answer: 1889, min: 1000, max: 2100,
      fact: 'It was finished in 1889 as the entrance arch of the Paris World’s Fair.' },
    { prompt: 'How many keys does a standard modern piano have?', unit: 'keys', kind: 'log', tol: 4, answer: 88, min: 1, max: 10000,
      fact: '88 keys: 52 white and 36 black.' },
    { prompt: 'On average, how far is the Moon from Earth?', unit: 'km', kind: 'log', tol: 10, answer: 384400, min: 1, max: 1e10,
      fact: 'About 384,400 km, roughly 30 Earth diameters.' },
    { prompt: 'How many bones are in a typical adult human skeleton?', unit: 'bones', kind: 'log', tol: 5, answer: 206, min: 1, max: 100000,
      fact: '206. Babies start with about 270; many fuse as they grow.' },
    { prompt: 'How tall is the Burj Khalifa in Dubai?', unit: 'metres', kind: 'log', tol: 4, answer: 828, min: 1, max: 100000,
      fact: '828 m. It has been the world’s tallest building since it opened in 2010.' },
  ],
  [
    { prompt: 'In what year did the Titanic sink?', unit: 'year', kind: 'linear', tol: 50, answer: 1912, min: 1000, max: 2100,
      fact: 'It sank on 15 April 1912, on its first voyage.' },
    { prompt: 'How long is a marathon, in metres?', unit: 'metres', kind: 'log', tol: 4, answer: 42195, min: 1, max: 1e8,
      fact: '42,195 m. The odd length comes from the 1908 London Olympics course.' },
    { prompt: 'How many member states does the United Nations have?', unit: 'countries', kind: 'log', tol: 4, answer: 193, min: 1, max: 10000,
      fact: '193. The newest, South Sudan, joined in 2011.' },
    { prompt: 'How tall is Mount Everest?', unit: 'metres', kind: 'log', tol: 4, answer: 8849, min: 1, max: 1e6,
      fact: '8,848.86 m, per the joint China–Nepal survey of 2020.' },
    { prompt: 'How many hearts does an octopus have?', unit: 'hearts', kind: 'log', tol: 5, answer: 3, min: 1, max: 1000,
      fact: 'Three: two pump blood through the gills, one through the body.' },
  ],
  [
    { prompt: 'In what year did people first land on the Moon?', unit: 'year', kind: 'linear', tol: 40, answer: 1969, min: 1000, max: 2100,
      fact: 'Apollo 11 landed on 20 July 1969.' },
    { prompt: 'How fast does sound travel through air at 20 °C?', unit: 'm/s', kind: 'log', tol: 5, answer: 343, min: 1, max: 1e7,
      fact: 'About 343 m/s, or roughly 1 km every 3 seconds.' },
    { prompt: 'How many chemical elements have been named?', unit: 'elements', kind: 'log', tol: 4, answer: 118, min: 1, max: 10000,
      fact: '118. The last four were named in 2016.' },
    { prompt: 'In what year did the first iPhone go on sale?', unit: 'year', kind: 'linear', tol: 20, answer: 2007, min: 1900, max: 2100,
      fact: 'It went on sale in the US on 29 June 2007.' },
    { prompt: 'How many teeth does an adult human usually have, wisdom teeth included?', unit: 'teeth', kind: 'log', tol: 4, answer: 32, min: 1, max: 10000,
      fact: '32, including four wisdom teeth.' },
  ],
  [
    { prompt: 'In what year was the Great Fire of London?', unit: 'year', kind: 'linear', tol: 150, answer: 1666, min: 1000, max: 2100,
      fact: 'It burned for four days in September 1666.' },
    { prompt: 'What is Earth’s average diameter?', unit: 'km', kind: 'log', tol: 10, answer: 12742, min: 1, max: 1e9,
      fact: 'About 12,742 km. It is slightly wider at the equator than pole to pole.' },
    { prompt: 'In what year did Wikipedia launch?', unit: 'year', kind: 'linear', tol: 20, answer: 2001, min: 1900, max: 2100,
      fact: 'It launched on 15 January 2001.' },
    { prompt: 'How fast does light travel in a vacuum?', unit: 'km per second', kind: 'log', tol: 10, answer: 299792, min: 1, max: 1e12,
      fact: '299,792.458 km/s, exactly, by definition of the metre.' },
    { prompt: 'At sea level, at what temperature does water boil in degrees Fahrenheit?', unit: '°F', kind: 'linear', tol: 150, answer: 212, min: -1000, max: 5000,
      fact: '212 °F, which is 100 °C.' },
  ],
];

const DAY = 86400000;
const utc = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return Date.UTC(y, m - 1, d); };

export function isDate(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(utc(s));
}

export function puzzleNumber(ymd) {
  return Math.round((utc(ymd) - utc(EPOCH)) / DAY) + 1;
}

export function puzzleFor(n) {
  const L = PUZZLES.length;
  return PUZZLES[(((n - 1) % L) + L) % L];
}

// What the browser may see before answering: no answers, no facts.
export function publicQuestions(qs) {
  return qs.map(({ prompt, unit, kind, min, max }) => ({ prompt, unit, kind, min, max }));
}

export function localDate(d = new Date()) {
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
