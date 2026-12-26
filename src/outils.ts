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
import type { Produit, Tri, LignePanier } from "./types";
export function texteVersPanier(
  texte: string,
  catalogue: Produit[],
): LignePanier[] {
  try {
    const donnees: unknown = JSON.parse(texte);

    if (!Array.isArray(donnees)) return [];

    const panier: LignePanier[] = [];

    for (const entree of donnees) {
      if (
        typeof entree !== "object" ||
        entree === null ||
        !("id" in entree) ||
        !("quantite" in entree)
      ) continue;

      const { id, quantite } = entree;

      if (
        typeof id !== "number" ||
        typeof quantite !== "number" ||
        !Number.isInteger(quantite) ||
        quantite <= 0
      ) continue;

      const produit = catalogue.find((p) => p.id === id);

      if (!produit || produit.stock <= 0) continue;
      if (panier.some((ligne) => ligne.produit.id === id)) continue;

      panier.push({
        produit,
        quantite: Math.min(quantite, produit.stock),
      });
    }

    return panier;
  } catch {
    return [];
  }
}
