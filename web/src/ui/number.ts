// The digits 0 to 9 as Arabic, Persian and Hindi write them
const DIGIT_ZEROS = [0x0660, 0x06f0, 0x0966];

/**
 * The number a person typed, as their language writes it: Persian, Arabic or Hindi digits, a decimal comma or point
 * (also the Arabic ٫), and thousands separated by spaces, ٬, or the other of comma and point ("1.234,5" and
 * "1,234.5" are both 1234.5). One comma or point alone is the decimal separator. Null for nothing typed, NaN for
 * anything that is not a number.
 */
export function parseNumber(typed: string): number | null {
    let text = typed.trim().replace(/[٠-٩۰-۹०-९]/g, (digit) => {
        const code = digit.codePointAt(0)!;
        return String(code - DIGIT_ZEROS.find((zero) => code >= zero && code <= zero + 9)!);
    });
    if (text === "") return null;
    // Spaces (also the narrow and non-breaking ones) and ٬ only ever group thousands; ٫ and ، stand for a decimal comma
    text = text.replace(/[\s  ٬']/g, "").replace(/[٫،]/g, ",").replace(/^[−‒–]/, "-");
    const [comma, point] = [text.lastIndexOf(","), text.lastIndexOf(".")];
    const decimal = comma > point ? "," : ".";
    const grouping = decimal === "," ? "." : ",";
    // Both used: the last one is the decimal separator. One used several times groups thousands.
    if (comma >= 0 && point >= 0) text = text.replaceAll(grouping, "");
    else if (text.split(decimal).length > 2) text = text.replaceAll(decimal, "");
    text = text.replace(",", ".");
    return /^-?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
}
