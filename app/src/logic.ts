// small helpers with no screens in them, so they're easy to test.
// see logic.test.ts

// turns text like 2026-12-06 into a date (local time, so it never shifts a day)
export function parseDate(text: string) {
  const [year, month, day] = text.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// turns a date into text like 2026-12-06
export function isoDate(d: Date) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// how many days from today until the date. 0 is today, -1 was yesterday.
// tests pass their own "today" so the answer doesn't depend on the real date
export function daysLeft(expiry: string, today = new Date()) {
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  return Math.round((parseDate(expiry).getTime() - start.getTime()) / 86400000);
}

// the chip text, and how worried we should be about the item
export function freshness(expiry: string | null, today = new Date()) {
  if (!expiry) return { text: "No date", level: "none" };

  const days = daysLeft(expiry, today);
  if (days < 0) return { text: `Expired ${-days}d ago`, level: "urgent" };
  if (days === 0) return { text: "Today", level: "urgent" };
  if (days === 1) return { text: "Tomorrow", level: "urgent" };
  if (days <= 3) return { text: `${days} days`, level: "soon" };
  if (days < 30) return { text: `${days} days`, level: "fine" };
  if (days < 365) {
    const months = Math.floor(days / 30);
    return {
      text: months === 1 ? "1 month" : `${months} months`,
      level: "fine",
    };
  }
  const years = Math.floor(days / 365);
  return { text: years === 1 ? "1 year" : `${years} years`, level: "fine" };
}

// keeps only a sensible number: digits, one dot, no extra zeros in front.
// the length is already limited by maxLength, so this rarely changes anything
export function cleanQuantity(text: string) {
  let clean = text.replace(",", ".").replace(/[^0-9.]/g, "");
  const firstDot = clean.indexOf(".");
  if (firstDot !== -1) {
    clean =
      clean.slice(0, firstDot + 1) +
      clean.slice(firstDot + 1).replace(/\./g, "");
  }
  return clean.replace(/^0+(?=\d)/, "");
}
