/**
 * Machine-readable zone of an ID-1 card (ICAO 9303, format TD1: three lines of 30), with real check digits.
 * The issuer is UTO, "Utopia", the code the standard reserves for specimens: this card is not an official document.
 * The date of birth is left out, which the standard allows with fillers.
 */
const value = (c) => (c === '<' ? 0 : c >= 'A' ? c.charCodeAt(0) - 55 : Number(c));
const check = (s) => String([...s].reduce((sum, c, i) => sum + value(c) * [7, 3, 1][i % 3], 0) % 10);
const fill = (s, n) => s.toUpperCase().replace(/[^A-Z0-9<]/g, '<').padEnd(n, '<').slice(0, n);

export function mrz({ number, date, nationality, surname, given }) {
  const doc = fill(number, 9);
  const born = fill('', 6);
  const until = fill(date, 6);
  const upper = `${doc}${check(doc)}${fill('', 15)}`;
  const optional = fill('', 11);
  const total = check(`${upper}${born}${check(born)}${until}${check(until)}${optional}`);
  return [
    `I<UTO${upper}`,
    `${born}${check(born)}<${until}${check(until)}${fill(nationality, 3)}${optional}${total}`,
    fill(`${fill(surname, surname.length)}<<${given}`, 30),
  ];
}
