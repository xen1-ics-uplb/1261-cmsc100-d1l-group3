/**
 * formatMoney
 * Formats an amount as Philippine pesos with two decimals, e.g. ₱1,240.00
 */
export function formatMoney(amount) {
  return "₱" + Number(amount || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}