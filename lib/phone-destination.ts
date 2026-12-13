// Shared by WhatsApp senders and destinations. Only destinations receive a country prefix.
export const normalizePhone = (value?: string | null) => {
    if (!value) return null;
    const withoutPrefix = value.replace(/^whatsapp:/i, '').trim();
    const cleaned = withoutPrefix.replace(/[^\d+]/g, '');
    return cleaned || null;
};

// Customers type Indian numbers as 98765 43210, 098765 43210, 91 98765 43210 or 0091 98765 43210.
// Only a bare national number may get +91 prepended; the other forms already carry the country code.
export const formatDestination = (value: string) => {
    const normalized = normalizePhone(value);
    if (!normalized) return null;
    if (normalized.startsWith('+')) return normalized;
    if (normalized.startsWith('00')) return `+${normalized.slice(2).replace(/^0+/, '')}`;
    const national = normalized.replace(/^0+/, '');
    if (/^91\d{10}$/.test(national)) return `+${national}`;
    return `+91${national}`;
};
