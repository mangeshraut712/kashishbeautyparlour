// Convert decimal rupees without rounding a caller's price to a different amount.
export function toPaise(amount: unknown): number | null {
    if (typeof amount !== 'number' && typeof amount !== 'string') return null;
    const value = String(amount).trim();
    if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return null;
    const [rupees, fraction = ''] = value.split('.');
    const paise = Number(rupees + fraction.padEnd(2, '0'));
    return Number.isSafeInteger(paise) && paise > 0 ? paise : null;
}
