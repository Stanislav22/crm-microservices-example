/**
 * Make sure value is an array with numeric values
 *
 * @param  value
 * @return array
 */
function numericArray(value: any): number[] {
  return Array.isArray(value)
    ? value.map(val => (typeof val === 'number' ? val : Number(val))).filter(val => !isNaN(val))
    : [];
}

/**
 * Make sure value is an array with values that match the given set
 *
 * @param  value
 * @param enumArray
 * @return array
 */
function enumArray(value: any, enumArray: any[]): any[] {
  return Array.isArray(value) ? value.filter(v => enumArray.includes(v)) : [];
}

/**
 * Make sure value is an array with valid strings
 *
 * @param  value
 * @return array
 */
function stringularArray(value: any): string[] {
  return Array.isArray(value) ? value.filter(v => typeof v === 'string') : [];
}

/**
 * Make sure value is an array with valid boolean
 *
 * @param  value
 * @return array
 */
function booleanArray(value: any): boolean[] {
  return Array.isArray(value)
    ? value.map(v => v === 'true' || v === true || v === 1 || v === '1')
    : [];
}

/**
 * Make sure input is stringable
 *
 * @param  value
 * @return string
 */
function safeString(value: any): string {
  return typeof value === 'string' ? value : '';
}

/**
 * Make sure input is date
 *
 * @param  value
 * @param includeTime
 * @return string
 */
function safeDate(value: any, includeTime = true): string {
  let date = new Date(value);

  if (isNaN(date.getTime())) {
    date = new Date();
  }

  return includeTime ? date.toISOString() : date.toISOString().split('T')[0];
}

/**
 * Make sure input is good for like operator
 *
 * @param  value
 * @param starting
 * @return string
 */
function safePattern(value: any, starting = false): string {
  const string = safeString(value);

  return (starting ? '' : '%') + string.replace(/%/g, '\\%').replace(/_/g, '\\_') + '%';
}

/**
 * Convert input to boolean
 *
 * @param  value
 * @return bool
 */
function safeBoolean(value: any): boolean {
  return value === 'true' || value === true || value === 1 || value === '1';
}

/**
 * Convert input to numeric
 *
 * @param  value
 * @return mixed
 */
function safeNumeric(value: any): number {
  const number = Number(value);

  if (isNaN(number)) {
    return 0;
  }

  return isNaN(number) || typeof number !== 'number' ? 0 : number;
}

/**
 * Make sure value is valid sort order
 *
 * @param value
 * @return string
 */
function sortOrder(value: any): string {
  return value.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
}

/**
 * Make sure value is valid sort order, returns inverted order
 *
 * @param value
 * @return string
 */
function invertSortOrder(value: any): string {
  return value.toUpperCase() === 'DESC' ? 'ASC' : 'DESC';
}

export {
  numericArray,
  enumArray,
  stringularArray,
  safeString,
  safeDate,
  safePattern,
  safeBoolean,
  safeNumeric,
  sortOrder,
  invertSortOrder,
  booleanArray,
};
