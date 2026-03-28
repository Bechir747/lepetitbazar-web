/**
 * Format a numeric amount as Tunisian Dinar.
 * @param {number} amount
 * @returns {string} e.g. "DT 125.500"
 */
export function formatCurrency(amount) {
  const value = Number(amount) || 0
  return `DT ${value.toFixed(3)}`
}
