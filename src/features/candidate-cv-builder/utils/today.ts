// Today's date as `YYYY-MM-DD` in the user's time zone (the format of
// `<input type="date">`, so the strings compare in date order).
export function getTodayIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
