export const CARD_MARKS = [
  { id: 'nubank', pattern: /nubank/i, initials: 'NU' },
  { id: 'ourocard', pattern: /ourocard/i, initials: 'BB' },
] as const;

export function cardInitials(name: string) {
  const mark = CARD_MARKS.find((item) => item.pattern.test(name));

  if (mark) {
    return mark.initials;
  }

  const letters = name.replace(/[^\p{L}\p{N}]/gu, '');

  if (letters.length >= 2) {
    return letters.slice(0, 2).toUpperCase();
  }

  return (letters + '?').slice(0, 2).toUpperCase();
}
