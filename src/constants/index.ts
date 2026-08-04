export function fmt(n: number) {
  return n.toLocaleString('fr-FR').replace(/,/g, ' ') + ' F';
}

/**
 * atomicUnit est un libellé libre ("pièce", "kg", "verre"...) — seul 'kg'
 * (insensible à la casse) déclenche l'affichage kilogramme, tout le reste
 * suit la pluralisation "pièce(s)" historique.
 */
export function fmtQty(quantity: number, atomicUnit: string) {
  const rounded = Math.round(quantity * 100) / 100;
  if (atomicUnit.toLowerCase() === 'kg') {
    return `${rounded} kg`;
  }
  return `${rounded} ${rounded === 1 ? 'pièce' : 'pièces'}`;
}
