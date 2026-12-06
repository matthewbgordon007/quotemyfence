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
  const length = Number(input.lengthFt);
  const low = Number(input.totalLow);
  const high = Number(input.totalHigh);
  const parts = [`Hi ${name}, thanks for pricing the fence${where}.`];
  if (Number.isFinite(length) && length > 0) {
    parts.push(`You mapped about ${Math.round(length)} ft.`);
  }
  if (input.style?.trim()) parts.push(`They chose ${input.style.trim()}.`);
  if (Number.isFinite(low) && Number.isFinite(high)) {
    parts.push(
      `The range on the quote was $${Math.round(low).toLocaleString('en-CA')} to $${Math.round(high).toLocaleString('en-CA')}.`
    );
  }
  parts.push('I can come by to confirm the property line and lock the number. What day works this week?');
  return parts.join(' ');
}

export function smsHref(phone: string, body: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  const encoded = encodeURIComponent(body);
  const ios =
    typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent);
  return ios ? `sms:${digits}&body=${encoded}` : `sms:${digits}?body=${encoded}`;
}
