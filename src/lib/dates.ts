export const monthNames = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export function addMonths(from: Date, months: number) {
  return new Date(from.getFullYear(), from.getMonth() + months, 1);
}

export const monthShortNames = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

export function formatMonthYear(date: Date) {
  return `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
}
