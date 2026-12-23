export function parseRupiah(text) {
  const match = /^(?:Rp[ \t]*)?([0-9]+|[1-9][0-9]{0,2}(?:\.[0-9]{3})+)$/i.exec(text.trim());
  if (!match) return null;
  const value = Number(match[1].replaceAll(".", ""));
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export function calculate(salary, expense) {
  if (![salary, expense].every(v => Number.isSafeInteger(v) && v > 0)) return null;
  const net = salary - expense;
  return { label: net < 0 ? "Defisit" : net === 0 ? "Impas" : "Sisa", amount: Math.abs(net) };
}

const digits = new Intl.NumberFormat("id-ID");
export const rupiah = n => "Rp" + digits.format(n);
