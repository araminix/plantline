import { describe, expect, it } from "vitest";
import { parseNumber } from "./number";

describe("a typed number", () => {
    it("reads a decimal point or a decimal comma", () => {
        expect(parseNumber("33")).toBe(33);
        expect(parseNumber(" 12.5 ")).toBe(12.5);
        expect(parseNumber("12,5")).toBe(12.5);
        expect(parseNumber(".5")).toBe(0.5);
        expect(parseNumber("-7,25")).toBe(-7.25);
    });

    it("reads Persian, Arabic and Hindi digits with their separators", () => {
        expect(parseNumber("۳۴٫۵")).toBe(34.5);
        expect(parseNumber("۱٬۲۳۴٫۵")).toBe(1234.5);
        expect(parseNumber("٣٤٫٥")).toBe(34.5);
        expect(parseNumber("१२.५")).toBe(12.5);
        expect(parseNumber("۳۴.۵")).toBe(34.5);
    });

    it("reads thousands grouped either way", () => {
        expect(parseNumber("1.234,5")).toBe(1234.5);
        expect(parseNumber("1,234.5")).toBe(1234.5);
        expect(parseNumber("1 234,5")).toBe(1234.5);
        expect(parseNumber("1,234,567")).toBe(1234567);
        expect(parseNumber("1.234.567")).toBe(1234567);
    });

    it("is null for nothing and not a number for anything else", () => {
        expect(parseNumber("  ")).toBeNull();
        for (const text of ["abc", "12kV", "1e5", "--3", "1.2.3,4,5", "Infinity", "0x10"]) expect(parseNumber(text)).toBeNaN();
    });
});
