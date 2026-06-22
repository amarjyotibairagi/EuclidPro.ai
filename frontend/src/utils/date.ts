/**
 * Returns the current date in YYYY-MM-DD format.
 */
export function todayIsoDate(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * Adds a specified number of days to the current date and returns YYYY-MM-DD.
 */
export function addDaysIsoDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

/**
 * Formats a date and time as YYYY-MM-DD HH:MM for activity logging.
 */
export function formatDateTimeForActivity(dateInput?: Date | string): string {
  const date = dateInput ? new Date(dateInput) : new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}
