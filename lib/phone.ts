/**
 * Contact-form phone pattern. Browsers compile HTML `pattern` with the `v`
 * flag, which rejects an unescaped hyphen in a character class, so separators
 * are an alternation. Ten digits are accepted plain, as 5-5 with a space or
 * dash, with a leading 0, or with +91. Letters still fail.
 */
export const contactPhonePattern = '(?:(?:\\+91|0)(?: |-)?)?[0-9]{5}(?: |-)?[0-9]{5}'

const contactPhoneExpression = /^(?:(?:\+91|0)(?: |-)?)?[0-9]{5}(?: |-)?[0-9]{5}$/

export function isContactPhone(value: string): boolean {
    return contactPhoneExpression.test(value)
}
