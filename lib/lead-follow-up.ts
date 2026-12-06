export function leadFollowUpMessage(input: {
  firstName?: string | null;
  address?: string | null;
  lengthFt?: number | null;
  totalLow?: number | null;
  totalHigh?: number | null;
  style?: string | null;
}): string {
  const name = input.firstName?.trim() || 'there';
  const address = input.address?.trim();
  const where = address && address !== '—' ? ` at ${address}` : '';
  const feet =
    input.lengthFt != null && input.lengthFt > 0 ? ` You mapped about ${Math.round(input.lengthFt)} ft` : '';
  const style = input.style?.trim() ? ` of ${input.style.trim()}` : '';
  const measured = feet ? `${feet}${style}.` : style ? ` You picked ${input.style?.trim()}.` : '';
  let price = '';
  if (input.totalLow != null && input.totalHigh != null) {
    const lo = Math.round(input.totalLow).toLocaleString('en-CA');
    const hi = Math.round(input.totalHigh).toLocaleString('en-CA');
    price = ` The range on the quote was $${lo} to $${hi}.`;
  }
  return `Hi ${name}, thanks for pricing the fence${where}.${measured}${price} I can come by to confirm the property line and lock the number. What day works this week?`.replace(/\s+/g, ' ').trim();
}

export function smsHref(phone: string, body: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  return `sms:${digits}?&body=${encodeURIComponent(body)}`;
}
