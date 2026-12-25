import type { LignePanier, Produit, Resume } from "./types";

export function ajouterAuPanier(
  panier: LignePanier[],
  produit: Produit,
): LignePanier[] {
  const ligneExistante = panier.find(
    (ligne) => ligne.produit.id === produit.id,
  );

  const quantite = ligneExistante?.quantite ?? 0;

  if (quantite >= produit.stock) {
    return panier;
  }

  if (ligneExistante) {
    return panier.map((ligne) =>
      ligne.produit.id === produit.id
        ? { ...ligne, quantite: ligne.quantite + 1 }
        : ligne,
    );
  }

  return [...panier, { produit, quantite: 1 }];
}

export function retirerDuPanier(
  panier: LignePanier[],
  produitId: number,
): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== produitId);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0,
  );
}
export function changerQuantite(
  panier: LignePanier[],
  idProduit: number,
  ecart: number,
): LignePanier[] {
  return panier
    .map((ligne) => {
      if (ligne.produit.id !== idProduit) {
        return ligne;
      }

      const quantite = Math.max(
        0,
        Math.min(ligne.quantite + ecart, ligne.produit.stock),
      );

      return { ...ligne, quantite };
    })
    .filter((ligne) => ligne.quantite > 0);
}
export const CODE_PROMO = "TERANGA10";
export const TAUX_REMISE = 0.1;
export const SEUIL_LIVRAISON = 30000;
export const FRAIS_LIVRAISON = 2000;

export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

export function resumeCommande(
  panier: LignePanier[],
  code: string,
): Resume {
  const sousTotal = totalPanier(panier);

  const remise = codeValide(code)
    ? Math.round(sousTotal * TAUX_REMISE)
    : 0;

  const montantRemise = sousTotal - remise;

  const livraison =
    sousTotal === 0 || montantRemise >= SEUIL_LIVRAISON
      ? 0
      : FRAIS_LIVRAISON;

  return {
    sousTotal,
    remise,
    livraison,
    total: montantRemise + livraison,
  };
}