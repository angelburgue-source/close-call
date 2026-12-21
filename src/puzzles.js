// Daily puzzles. Puzzle #1 is EPOCH; each local calendar day adds one.
// 20 days are written. After day 20 the list starts over, so keep adding
// days. Add new days at the end, never reorder (numbers would shift).
//
// Fields: prompt, unit (shown beside the input), kind ("linear" | "log"),
// tol (see scoring.js), answer, min/max (allowed input), fact (shown after).

import { EPOCH } from '../public/scoring.js';
export { EPOCH };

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
  [
    { prompt: 'In what year did the Berlin Wall fall?', unit: 'year', kind: 'linear', tol: 40, answer: 1989, min: 1000, max: 2100, fact: 'It opened on 9 November 1989.' },
    { prompt: 'How many squares are on a chessboard?', unit: 'squares', kind: 'log', tol: 4, answer: 64, min: 1, max: 1e9, fact: '64: eight rows of eight.' },
    { prompt: 'How many minutes are in a week?', unit: 'minutes', kind: 'log', tol: 4, answer: 10080, min: 1, max: 1e9, fact: '7 × 24 × 60 = 10,080.' },
    { prompt: 'In what year did Charles Darwin publish On the Origin of Species?', unit: 'year', kind: 'linear', tol: 80, answer: 1859, min: 1000, max: 2100, fact: 'It came out in November 1859.' },
    { prompt: 'On average, how far is Earth from the Sun?', unit: 'km', kind: 'log', tol: 10, answer: 149600000, min: 1, max: 10000e9, fact: 'About 149.6 million km. Light covers it in about 8 minutes.' },
  ],
  [
    { prompt: 'In what year was the US Declaration of Independence adopted?', unit: 'year', kind: 'linear', tol: 100, answer: 1776, min: 1000, max: 2100, fact: 'It was adopted on 4 July 1776.' },
    { prompt: 'How many countries are there in Africa?', unit: 'countries', kind: 'log', tol: 4, answer: 54, min: 1, max: 1e9, fact: '54 countries are UN members.' },
    { prompt: 'How many cards are in a standard deck, without jokers?', unit: 'cards', kind: 'log', tol: 4, answer: 52, min: 1, max: 1e9, fact: '52: four suits of 13.' },
    { prompt: 'In what year did Yuri Gagarin become the first person in space?', unit: 'year', kind: 'linear', tol: 40, answer: 1961, min: 1000, max: 2100, fact: 'He orbited Earth on 12 April 1961.' },
    { prompt: 'How tall is Mount Kilimanjaro?', unit: 'metres', kind: 'log', tol: 4, answer: 5895, min: 1, max: 1000000, fact: '5,895 m, the highest point in Africa.' },
  ],
  [
    { prompt: 'In what year were the first modern Olympic Games held?', unit: 'year', kind: 'linear', tol: 60, answer: 1896, min: 1000, max: 2100, fact: 'They were held in Athens in 1896.' },
    { prompt: 'How many senators sit in the US Senate?', unit: 'senators', kind: 'log', tol: 4, answer: 100, min: 1, max: 1e9, fact: '100: two for each of the 50 states.' },
    { prompt: 'How many stripes are on the US flag?', unit: 'stripes', kind: 'log', tol: 4, answer: 13, min: 1, max: 1e9, fact: '13, for the original 13 colonies.' },
    { prompt: 'In what year did the Wright brothers make the first powered aeroplane flight?', unit: 'year', kind: 'linear', tol: 50, answer: 1903, min: 1000, max: 2100, fact: 'It flew at Kitty Hawk on 17 December 1903.' },
    { prompt: 'How long is the Panama Canal?', unit: 'km', kind: 'log', tol: 5, answer: 82, min: 1, max: 1000000, fact: 'About 82 km from ocean to ocean.' },
  ],
  [
    { prompt: 'In what year did Columbus first reach the Americas?', unit: 'year', kind: 'linear', tol: 150, answer: 1492, min: 1000, max: 2100, fact: 'He landed in the Bahamas in October 1492.' },
    { prompt: 'How many dots are there on a standard six-sided die, in total?', unit: 'dots', kind: 'log', tol: 4, answer: 21, min: 1, max: 1e9, fact: '1 + 2 + 3 + 4 + 5 + 6 = 21.' },
    { prompt: 'How many players does a rugby union team have on the field?', unit: 'players', kind: 'log', tol: 4, answer: 15, min: 1, max: 1e9, fact: '15 a side.' },
    { prompt: 'In what year did Alexander Graham Bell patent the telephone?', unit: 'year', kind: 'linear', tol: 60, answer: 1876, min: 1000, max: 2100, fact: 'The patent was granted in March 1876.' },
    { prompt: 'How wide is the Strait of Dover, the narrowest part of the English Channel?', unit: 'km', kind: 'log', tol: 5, answer: 33, min: 1, max: 1000000, fact: 'About 33 km between Dover and Cap Gris-Nez.' },
  ],
  [
    { prompt: 'In what year did the storming of the Bastille start the French Revolution?', unit: 'year', kind: 'linear', tol: 100, answer: 1789, min: 1000, max: 2100, fact: 'It fell on 14 July 1789.' },
    { prompt: 'How many hours are in a non-leap year?', unit: 'hours', kind: 'log', tol: 4, answer: 8760, min: 1, max: 1e9, fact: '365 × 24 = 8,760.' },
    { prompt: 'How many legs does a lobster have, claws included?', unit: 'legs', kind: 'log', tol: 4, answer: 10, min: 1, max: 1e9, fact: 'Ten. Lobsters are decapods; the front pair carry the claws.' },
    { prompt: 'In what year did Alexander Fleming discover penicillin?', unit: 'year', kind: 'linear', tol: 50, answer: 1928, min: 1000, max: 2100, fact: 'He noticed the mould in his lab in 1928.' },
    { prompt: 'How long is an Olympic swimming pool?', unit: 'metres', kind: 'log', tol: 4, answer: 50, min: 1, max: 1000000, fact: '50 m.' },
  ],
  [
    { prompt: 'In what year was the Magna Carta sealed?', unit: 'year', kind: 'linear', tol: 200, answer: 1215, min: 500, max: 2100, fact: 'King John sealed it at Runnymede in June 1215.' },
    { prompt: 'How many seconds are in a day?', unit: 'seconds', kind: 'log', tol: 4, answer: 86400, min: 1, max: 1e9, fact: '24 × 60 × 60 = 86,400.' },
    { prompt: 'How many chromosomes are in a typical human cell?', unit: 'chromosomes', kind: 'log', tol: 4, answer: 46, min: 1, max: 1e9, fact: '46, in 23 pairs.' },
    { prompt: 'In what year did the first Harry Potter book come out?', unit: 'year', kind: 'linear', tol: 20, answer: 1997, min: 1900, max: 2100, fact: 'It was published in June 1997.' },
    { prompt: 'How many strings does a concert pedal harp have?', unit: 'strings', kind: 'log', tol: 4, answer: 47, min: 1, max: 1e9, fact: '47.' },
  ],
  [
    { prompt: 'In what year did the Soviet Union launch Sputnik, the first artificial satellite?', unit: 'year', kind: 'linear', tol: 40, answer: 1957, min: 1000, max: 2100, fact: 'It launched on 4 October 1957.' },
    { prompt: 'How many moons does Mars have?', unit: 'moons', kind: 'linear', tol: 5, answer: 2, min: 0, max: 1000, fact: 'Two: Phobos and Deimos.' },
    { prompt: 'How many symphonies did Beethoven complete?', unit: 'symphonies', kind: 'log', tol: 4, answer: 9, min: 1, max: 1e9, fact: 'Nine. The Ninth ends with the “Ode to Joy”.' },
    { prompt: 'In what year did the Chernobyl nuclear disaster happen?', unit: 'year', kind: 'linear', tol: 30, answer: 1986, min: 1900, max: 2100, fact: 'The reactor exploded on 26 April 1986.' },
    { prompt: 'What is the Moon’s diameter?', unit: 'km', kind: 'log', tol: 10, answer: 3474, min: 1, max: 1e9, fact: 'About 3,474 km, a little over a quarter of Earth’s.' },
  ],
  [
    { prompt: 'In what year did World War II end?', unit: 'year', kind: 'linear', tol: 40, answer: 1945, min: 1000, max: 2100, fact: 'It ended in 1945: in Europe in May, in Asia in September.' },
    { prompt: 'How many people have walked on the Moon?', unit: 'people', kind: 'log', tol: 4, answer: 12, min: 1, max: 1e9, fact: '12, all on Apollo missions between 1969 and 1972.' },
    { prompt: 'How many eyes do most spiders have?', unit: 'eyes', kind: 'log', tol: 4, answer: 8, min: 1, max: 1e9, fact: 'Most have eight, though some have six or fewer.' },
    { prompt: 'In what year was Google founded?', unit: 'year', kind: 'linear', tol: 20, answer: 1998, min: 1900, max: 2100, fact: 'It was founded in September 1998.' },
    { prompt: 'What is the Sun’s diameter?', unit: 'km', kind: 'log', tol: 10, answer: 1391000, min: 1, max: 1000e9, fact: 'About 1.39 million km, roughly 109 Earths across.' },
  ],
  [
    { prompt: 'In what year was the Battle of Waterloo?', unit: 'year', kind: 'linear', tol: 80, answer: 1815, min: 1000, max: 2100, fact: 'Napoleon was defeated on 18 June 1815.' },
    { prompt: 'How long does sunlight take to reach Earth?', unit: 'seconds', kind: 'log', tol: 5, answer: 499, min: 1, max: 1e9, fact: 'About 499 seconds: 8 minutes 19 seconds.' },
    { prompt: 'How many countries are in the European Union?', unit: 'countries', kind: 'log', tol: 4, answer: 27, min: 1, max: 1e9, fact: '27, since the UK left in 2020.' },
    { prompt: 'In what year did Facebook launch?', unit: 'year', kind: 'linear', tol: 20, answer: 2004, min: 1900, max: 2100, fact: 'It launched in February 2004.' },
    { prompt: 'How many coloured stickers are on a standard Rubik’s Cube?', unit: 'stickers', kind: 'log', tol: 4, answer: 54, min: 1, max: 1e9, fact: '54: nine on each of six faces.' },
  ],
  [
    { prompt: 'In what year was the first Star Wars film released?', unit: 'year', kind: 'linear', tol: 25, answer: 1977, min: 1900, max: 2100, fact: 'It opened in May 1977.' },
    { prompt: 'How many official languages does the United Nations have?', unit: 'languages', kind: 'log', tol: 4, answer: 6, min: 1, max: 1e9, fact: 'Six: Arabic, Chinese, English, French, Russian and Spanish.' },
    { prompt: 'How many bones are in one human hand?', unit: 'bones', kind: 'log', tol: 4, answer: 27, min: 1, max: 1e9, fact: '27, counting the wrist.' },
    { prompt: 'In what year was the Hubble Space Telescope launched?', unit: 'year', kind: 'linear', tol: 30, answer: 1990, min: 1900, max: 2100, fact: 'It went up on the Space Shuttle in April 1990.' },
    { prompt: 'How tall is the Elizabeth Tower in London, which holds Big Ben?', unit: 'metres', kind: 'log', tol: 4, answer: 96, min: 1, max: 1000000, fact: 'About 96 m.' },
  ],
  [
    { prompt: 'In what year were the first Nobel Prizes awarded?', unit: 'year', kind: 'linear', tol: 50, answer: 1901, min: 1000, max: 2100, fact: 'The first were awarded in 1901.' },
    { prompt: 'How many squares are on a Scrabble board?', unit: 'squares', kind: 'log', tol: 4, answer: 225, min: 1, max: 1e9, fact: '225: a 15 × 15 grid.' },
    { prompt: 'How many tiles are in an English Scrabble set?', unit: 'tiles', kind: 'log', tol: 4, answer: 100, min: 1, max: 1e9, fact: '100, including two blanks.' },
    { prompt: 'In what year did the Beatles release their first single, “Love Me Do”?', unit: 'year', kind: 'linear', tol: 25, answer: 1962, min: 1900, max: 2100, fact: 'It came out in October 1962.' },
    { prompt: 'How long is the Golden Gate Bridge, end to end?', unit: 'metres', kind: 'log', tol: 4, answer: 2737, min: 1, max: 10000000, fact: 'About 2,737 m, or 1.7 miles.' },
  ],
  [
    { prompt: 'In what year was the Statue of Liberty dedicated?', unit: 'year', kind: 'linear', tol: 60, answer: 1886, min: 1000, max: 2100, fact: 'It was dedicated on 28 October 1886.' },
    { prompt: 'How many tiles are in a double-six set of dominoes?', unit: 'tiles', kind: 'log', tol: 4, answer: 28, min: 1, max: 1e9, fact: '28.' },
    { prompt: 'What is the highest possible break in snooker, without fouls?', unit: 'points', kind: 'log', tol: 4, answer: 147, min: 1, max: 1e9, fact: '147: all 15 reds with blacks, then the colours.' },
    { prompt: 'In what year did the eruption of Mount Vesuvius bury Pompeii?', unit: 'year', kind: 'linear', tol: 300, answer: 79, min: -3000, max: 2100, fact: 'It erupted in AD 79.' },
    { prompt: 'How deep is Lake Baikal, the world’s deepest lake?', unit: 'metres', kind: 'log', tol: 5, answer: 1642, min: 1, max: 1000000, fact: 'About 1,642 m at its deepest.' },
  ],
  [
    { prompt: 'In what year did Nelson Mandela become president of South Africa?', unit: 'year', kind: 'linear', tol: 30, answer: 1994, min: 1900, max: 2100, fact: 'He took office in May 1994.' },
    { prompt: 'What is a perfect score in ten-pin bowling?', unit: 'points', kind: 'log', tol: 4, answer: 300, min: 1, max: 1e9, fact: '300: twelve strikes in a row.' },
    { prompt: 'How far is it around Earth at the equator?', unit: 'km', kind: 'log', tol: 10, answer: 40075, min: 1, max: 1e9, fact: 'About 40,075 km.' },
    { prompt: 'In what year did the Sydney Opera House open?', unit: 'year', kind: 'linear', tol: 40, answer: 1973, min: 1000, max: 2100, fact: 'It opened in October 1973.' },
    { prompt: 'How many characters could the first tweets have?', unit: 'characters', kind: 'log', tol: 4, answer: 140, min: 1, max: 1e9, fact: '140, until the limit doubled to 280 in 2017.' },
  ],
  [
    { prompt: 'In what year did the Golden Gate Bridge open?', unit: 'year', kind: 'linear', tol: 50, answer: 1937, min: 1000, max: 2100, fact: 'It opened in May 1937.' },
    { prompt: 'How many letters are in the Greek alphabet?', unit: 'letters', kind: 'log', tol: 4, answer: 24, min: 1, max: 1e9, fact: '24, from alpha to omega.' },
    { prompt: 'How many countries share a land border with Germany?', unit: 'countries', kind: 'log', tol: 4, answer: 9, min: 1, max: 1e9, fact: 'Nine, more than any other European country except Russia.' },
    { prompt: 'In what year did euro notes and coins come into use?', unit: 'year', kind: 'linear', tol: 25, answer: 2002, min: 1900, max: 2100, fact: 'They came into use on 1 January 2002.' },
    { prompt: 'How long is a cricket pitch?', unit: 'yards', kind: 'log', tol: 4, answer: 22, min: 1, max: 1000000, fact: '22 yards, about 20 m.' },
  ],
  [
    { prompt: 'In what year was the Empire State Building completed?', unit: 'year', kind: 'linear', tol: 50, answer: 1931, min: 1000, max: 2100, fact: 'It opened in May 1931.' },
    { prompt: 'How many provinces does Canada have?', unit: 'provinces', kind: 'log', tol: 4, answer: 10, min: 1, max: 1e9, fact: 'Ten, plus three territories.' },
    { prompt: 'How many time zones does Russia span?', unit: 'time zones', kind: 'log', tol: 4, answer: 11, min: 1, max: 1e9, fact: '11.' },
    { prompt: 'In what year did the American Civil War begin?', unit: 'year', kind: 'linear', tol: 60, answer: 1861, min: 1000, max: 2100, fact: 'It began in April 1861.' },
    { prompt: 'How high is a regulation basketball hoop?', unit: 'feet', kind: 'log', tol: 4, answer: 10, min: 1, max: 1000000, fact: '10 feet, about 3.05 m.' },
  ],
  [
    { prompt: 'In what year did Constantinople fall to the Ottoman Empire?', unit: 'year', kind: 'linear', tol: 200, answer: 1453, min: 500, max: 2100, fact: 'It fell on 29 May 1453.' },
    { prompt: 'How many holes are on a standard golf course?', unit: 'holes', kind: 'log', tol: 4, answer: 18, min: 1, max: 1e9, fact: '18.' },
    { prompt: 'How long is the Channel Tunnel between England and France?', unit: 'km', kind: 'log', tol: 4, answer: 50, min: 1, max: 1000000, fact: 'About 50 km, with about 38 km of it under the sea.' },
    { prompt: 'In what year was the first YouTube video uploaded?', unit: 'year', kind: 'linear', tol: 20, answer: 2005, min: 1900, max: 2100, fact: '“Me at the zoo” went up on 23 April 2005.' },
    { prompt: 'How many crewed Apollo missions landed on the Moon?', unit: 'landings', kind: 'log', tol: 4, answer: 6, min: 1, max: 1e9, fact: 'Six, from Apollo 11 to Apollo 17, skipping Apollo 13.' },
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
