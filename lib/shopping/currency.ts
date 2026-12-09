export function normalizeCurrencyCode(value: string | null | undefined) {
  const code = (value ?? "INR").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : "INR";
}

export function formatMoney(
  amount: number | null | undefined,
  currency: string | null | undefined,
  locale = "en-IN",
) {
  if (amount == null || Number.isNaN(amount)) return null;
  const code = normalizeCurrencyCode(currency);
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${code} ${amount.toFixed(0)}`;
  }
}

export function withinBudget(
  price: number | null | undefined,
  maxAmount: number | undefined,
) {
  if (maxAmount == null) return true;
  if (price == null) return true;
  return price <= maxAmount;
}
