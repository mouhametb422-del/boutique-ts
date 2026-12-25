export function formatPrix(prix: number): string {
  return new Intl.NumberFormat("fr-SN", {
    style: "currency",
    currency: "XOF",
  }).format(prix);
}
export function estTriValeur(valeur: string): valeur is Tri {
  return (
    valeur === "ordre" ||
    valeur === "prix-asc" ||
    valeur === "prix-desc" ||
    valeur === "nom"
  );
}

export function trierProduits(
  produits: Produit[],
  tri: Tri,
): Produit[] {
  const copie = [...produits];

  switch (tri) {
    case "prix-asc":
      return copie.sort((a, b) => a.prix - b.prix);

    case "prix-desc":
      return copie.sort((a, b) => b.prix - a.prix);

    case "nom":
      return copie.sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

    default:
      return copie;
  }
}
import type { Produit, Tri } from "./types";