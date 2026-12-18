/** Dates in Brazilian Portuguese. Takes "YYYY-MM-DD" (read as local noon) or a Date. */
const LOCALE = 'pt-BR';

const toDate = (d: string | Date) => (typeof d === 'string' ? new Date(d.slice(0, 10) + 'T12:00:00') : d);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Sexta-feira, 4 de dezembro" */
export const longDate = (d: string | Date) => cap(toDate(d).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' }));

/** "sex., 4 de dez." */
export const shortDate = (d: string | Date) => toDate(d).toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' });

/** "4 de dez." */
export const dayMonth = (d: string | Date) => toDate(d).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });

/** "04/12/2026, 18:30" */
export const dateTime = (d: string | number | Date) => new Date(d).toLocaleString(LOCALE, { dateStyle: 'short', timeStyle: 'short' });
