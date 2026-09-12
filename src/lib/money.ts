const maxIntegerDigits = 9;

export function sanitizeMoneyInput(input: string) {
  return input.replace(/[^\d.,]/g, '');
}

export function maskBRL(input: string) {
  const raw = input.replace(/[^\d,]/g, '');

  if (!raw) {
    return '';
  }

  const comma = raw.indexOf(',');
  const hasCents = comma !== -1;
  const integerDigits = (hasCents ? raw.slice(0, comma) : raw)
    .replace(/\D/g, '')
    .slice(0, maxIntegerDigits);
  const centsDigits = hasCents
    ? raw
        .slice(comma + 1)
        .replace(/\D/g, '')
        .slice(0, 2)
    : '';

  if (!integerDigits && !hasCents) {
    return '';
  }

  const formattedInteger = Number(integerDigits || '0').toLocaleString('pt-BR');

  if (!hasCents) {
    return formattedInteger;
  }

  return `${formattedInteger},${centsDigits}`;
}

export function completeBRL(input: string) {
  const cents = parseBRL(input);

  if (cents === undefined) {
    return input.trim() === '' ? '' : input;
  }

  return formatBRL(cents);
}

export function formatBRL(cents: number) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function parseBRL(input: string) {
  const trimmed = sanitizeMoneyInput(input).trim();

  if (!trimmed || trimmed === ',' || trimmed === '.') {
    return undefined;
  }

  const lastComma = trimmed.lastIndexOf(',');
  const lastDot = trimmed.lastIndexOf('.');
  let normalized: string;

  if (lastComma > lastDot) {
    normalized = trimmed.replace(/\./g, '').replace(',', '.');
  } else if (lastDot > lastComma) {
    const decimals = trimmed.length - lastDot - 1;

    normalized =
      decimals <= 2 ? trimmed.replace(/,/g, '') : trimmed.replace(/\./g, '');
  } else {
    normalized = trimmed;
  }

  const reais = Number(normalized);

  if (!Number.isFinite(reais) || reais < 0) {
    return undefined;
  }

  return Math.round(reais * 100);
}
