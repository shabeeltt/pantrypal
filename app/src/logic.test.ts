import { describe, expect, test } from "@jest/globals";
import {
  cleanQuantity,
  daysLeft,
  freshness,
  isoDate,
  parseDate,
} from "./logic";

// every test pretends today is 11 Dec 2026, in the afternoon
const today = new Date(2026, 11, 11, 15, 30);

describe("dates", () => {
  test("parseDate and isoDate go back and forth", () => {
    expect(isoDate(parseDate("2026-03-05"))).toBe("2026-03-05");
  });

  test("isoDate adds the leading zeros", () => {
    expect(isoDate(new Date(2026, 0, 7))).toBe("2026-01-07");
  });
});

describe("daysLeft", () => {
  test("today is 0, even late in the day", () => {
    expect(daysLeft("2026-12-11", today)).toBe(0);
  });

  test("counts forward and backward", () => {
    expect(daysLeft("2026-12-12", today)).toBe(1);
    expect(daysLeft("2026-12-10", today)).toBe(-1);
    expect(daysLeft("2027-01-11", today)).toBe(31);
  });
});

describe("freshness", () => {
  test("no date", () => {
    expect(freshness(null, today)).toEqual({ text: "No date", level: "none" });
  });

  test("expired, today and tomorrow are urgent", () => {
    expect(freshness("2026-12-10", today)).toEqual({
      text: "Expired 1d ago",
      level: "urgent",
    });
    expect(freshness("2026-12-11", today)).toEqual({
      text: "Today",
      level: "urgent",
    });
    expect(freshness("2026-12-12", today)).toEqual({
      text: "Tomorrow",
      level: "urgent",
    });
  });

  test("2 to 3 days is soon", () => {
    expect(freshness("2026-12-13", today)).toEqual({
      text: "2 days",
      level: "soon",
    });
    expect(freshness("2026-12-14", today)).toEqual({
      text: "3 days",
      level: "soon",
    });
  });

  test("further away is fine, in days, months or years", () => {
    expect(freshness("2026-12-15", today)).toEqual({
      text: "4 days",
      level: "fine",
    });
    expect(freshness("2027-01-25", today)).toEqual({
      text: "1 month",
      level: "fine",
    });
    expect(freshness("2027-06-11", today)).toEqual({
      text: "6 months",
      level: "fine",
    });
    expect(freshness("2028-12-11", today)).toEqual({
      text: "2 years",
      level: "fine",
    });
  });
});

describe("cleanQuantity", () => {
  test("keeps normal numbers as they are", () => {
    expect(cleanQuantity("12")).toBe("12");
    expect(cleanQuantity("1.5")).toBe("1.5");
    expect(cleanQuantity("0.5")).toBe("0.5");
  });

  test("removes zeros in front", () => {
    expect(cleanQuantity("0007")).toBe("7");
  });

  test("keeps only the first dot", () => {
    expect(cleanQuantity("1.5.5")).toBe("1.55");
  });

  test("turns a comma into a dot and drops anything else", () => {
    expect(cleanQuantity("2,5")).toBe("2.5");
    expect(cleanQuantity("3 kg")).toBe("3");
  });
});
