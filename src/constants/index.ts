export function fmt(n: number) {
  return n.toLocaleString('fr-FR').replace(/,/g, ' ') + ' F';
}

export function fmtQty(quantity: number, unit: 'piece' | 'kg') {
  const rounded = Math.round(quantity * 100) / 100;
  if (unit === 'kg') {
    return `${rounded} kg`;
  }
  return `${rounded} ${rounded === 1 ? 'pièce' : 'pièces'}`;
}
