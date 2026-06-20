import { startOfWeek, endOfWeek, getISOWeek, getISOWeeksInYear, format } from 'date-fns';

/**
 * Returns the ISO Week string for a given date in format YYYY-Www
 */
export function getIsoWeekString(dateInput: Date | string): string {
    const d = new Date(dateInput);
    if (isNaN(d.valueOf())) {
        throw new Error("Invalid date input for ISO Week computation.");
    }
    const year = format(d, 'I');  // 'I' gives ISO-8601 week-numbering year
    const week = format(d, 'Iww'); // 'Iww' gives the ISO week number zero-padded
    return `${year}-${week}`;
}

/**
 * Returns the Start and End dates for a given ISO Week string (e.g. "2026-W11")
 */
export function getDatesFromIsoWeek(isoWeek: string): { start: Date; end: Date } {
    const match = isoWeek.match(/^(\\d{4})-W(\\d{2})$/);
    if (!match) {
        throw new Error("Invalid ISO week format. Expected YYYY-Www, got: " + isoWeek);
    }
    const year = parseInt(match[1], 10);
    const week = parseInt(match[2], 10);

    // Get simple date that falls into the correct ISO year
    // January 4th is always in ISO week 1.
    const jan4 = new Date(year, 0, 4);

    // Calculate the start of the required week
    const targetDate = new Date(jan4.getTime() + (week - 1) * 7 * 24 * 60 * 60 * 1000);

    const start = startOfWeek(targetDate, { weekStartsOn: 1 }); // Monday
    const end = endOfWeek(targetDate, { weekStartsOn: 1 });     // Sunday

    return { start, end };
}
