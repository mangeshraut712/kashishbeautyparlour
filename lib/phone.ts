/**
 * Contact-form phone pattern. The browser anchors an HTML pattern itself, so
 * this string has no ^ or $. Ten digits are accepted plain, as 5-5 with a
 * space or dash, with a leading 0, or with +91. Letters still fail.
 */
export const contactPhonePattern = '(?:(?:\\+91|0)[\\s-]?)?[0-9]{5}[\\s-]?[0-9]{5}'

export function isContactPhone(value: string): boolean {
    return new RegExp(`^(?:${contactPhonePattern})$`).test(value)
}
