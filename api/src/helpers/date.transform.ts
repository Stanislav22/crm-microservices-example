import { DateTime } from 'luxon';

export default function dateTransform(dateToTransform){
    if (dateToTransform) {
        let data = dateToTransform.replace(/\./g, '-');
        let transformed = data.split('-').reverse().join('-')
        let makeItDate = new Date(transformed)
        return makeItDate
    }
    return null
}

export function dateInDotsFormat(inputDate) {
    if (!inputDate) {
        return inputDate
    }

    const date = new Date(inputDate);

    // Get day, month, and year components
    const day = date.getDate();
    const month = date.getMonth() + 1; // Months are zero-indexed
    const year = date.getFullYear();

    // Ensure day and month have leading zeros if needed
    const formattedDay = day < 10 ? `0${day}` : day;
    const formattedMonth = month < 10 ? `0${month}` : month;

    // Construct the formatted date string
    const formattedDate = `${formattedDay}.${formattedMonth}.${year}`;

    return formattedDate;
}

export function dateTimeFormat(date: string | number | Date) {
    if (!date) {
        return date
    }

    const dateObj = new Date(date)
    const day = dateObj.getDate()
    const month = dateObj.getMonth() + 1
    const year = dateObj.getFullYear()
    const hours = dateObj.getHours()
    const minutes = dateObj.getMinutes()
    const seconds = dateObj.getSeconds();

    const formattedDay = day < 10 ? `0${day}` : day
    const formattedMonth = month < 10 ? `0${month}` : month
    const formattedHours = hours < 10 ? `0${hours}` : hours
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes
    const formattedSeconds = seconds < 10 ? `0${seconds}` : seconds

    return `${year}-${formattedMonth}-${formattedDay} ${formattedHours}:${formattedMinutes}:${formattedSeconds}`
}

export function dateFormat(date: string | number | Date) {
    if (!date) {
        return date
    }

    const dateObj = new Date(date)
    const day = dateObj.getUTCDate()
    const month = dateObj.getUTCMonth() + 1
    const year = dateObj.getUTCFullYear()

    const formattedDay = day < 10 ? `0${day}` : day
    const formattedMonth = month < 10 ? `0${month}` : month

    return `${formattedDay}.${formattedMonth}.${year}`
}

export function startOfDay(date: Date) {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const day = date.getUTCDate();

    return new Date(Date.UTC(year, month, day));
}

export function startOfNextDay(date: Date) {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const day = date.getUTCDate();

    const nextDay = new Date(Date.UTC(year, month, day + 1));

    return startOfDay(nextDay);
}

export function endOfDay(date: Date) {
    const utcDate = new Date(date.getTime());
    utcDate.setUTCHours(23, 59, 59, 999);

    return utcDate;
}

/**
 * Parsing string format "DD.MM.YYYY" in Luxon DateTime.
 * @param value Attribute string.
 * @returns DateTime object or null if the date is invalid.
 */
export function parseDate(value: string): DateTime | null {
  const date = DateTime.fromFormat(value, 'dd.MM.yyyy', { zone: 'Europe/Kiev' });

  return date.isValid ? date : null;
}
