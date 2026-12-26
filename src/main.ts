import "./style.css";
import { catalogue } from "./catalogue";
import {
  ajouterAuPanier,
  changerQuantite,
  nombreArticles,
  retirerDuPanier,
  codeValide,
  resumeCommande,
} from "./panier";
import { estTriValeur, formatPrix, trierProduits, texteVersPanier } from "./outils";
import type { LignePanier, Produit } from "./types";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);

  if (element === null) {
    throw new Error(`Élément ${selecteur} introuvable ; vérifiez index.html.`);
  }

  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const messagePanierVide = trouver<HTMLParagraphElement>(
  "#message-panier-vide"
);
const formPromo = trouver<HTMLFormElement>("#form-promo");
const champPromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLElement>("#message-promo");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");

let codeApplique = "";
const filtreTri = trouver<HTMLSelectElement>("#tri");
const boutonViderPanier = trouver<HTMLButtonElement>(
  "#vider-panier"
);

const CLE_PANIER = "boutique-panier";

function chargerPanier(): LignePanier[] {
  try {
    const texte = localStorage.getItem(CLE_PANIER);
    return texte ? texteVersPanier(texte, catalogue) : [];
  } catch {
    return [];
  }
}

let panier: LignePanier[] = chargerPanier();

function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const bouton = document.createElement("button");
  bouton.type = "button";

  const quantite = panier.find(
    (ligne) => ligne.produit.id === produit.id,
  )?.quantite ?? 0;

  const limiteAtteinte = quantite >= produit.stock;

  bouton.disabled = limiteAtteinte;
  bouton.textContent =
    produit.stock === 0
      ? "Épuisé"
      : limiteAtteinte
        ? "Stock atteint"
        : "Ajouter au panier";

  bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    afficherPanier();
  });

  article.append(titre, prix, bouton);
  return article;
}
function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const element = document.createElement("li");

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "−";
  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
  });

  const texte = document.createElement("span");
  texte.textContent =
    `${ligne.quantite} × ${ligne.produit.nom} : ` +
    formatPrix(ligne.produit.prix * ligne.quantite);

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
  });

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });

  element.append(boutonMoins, texte, boutonPlus, boutonRetirer);
  return element;
}
function afficherPanier(): void {
  const lignes = panier.map(creerLignePanier);
  listePanier.replaceChildren(...lignes);

const resume = resumeCommande(panier, codeApplique);

zoneSousTotal.textContent = formatPrix(resume.sousTotal);
zoneRemise.textContent = formatPrix(resume.remise);
zoneLivraison.textContent =
  resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
zoneTotal.textContent = formatPrix(resume.total);
  compteur.textContent = String(nombreArticles(panier));

  messagePanierVide.hidden = panier.length > 0;
  boutonViderPanier.disabled = panier.length === 0;
  sauvegarderPanier();
}
function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  return catalogue.filter((produit) => {
    const correspondCategorie =
      categorie === "toutes" || produit.categorie === categorie;
    const correspondRecherche = produit.nom.toLowerCase().includes(recherche);

    return correspondCategorie && correspondRecherche;
  });
}

function afficherCatalogue(): void {
      const valeurTri = filtreTri.value;
    const tri = estTriValeur(valeurTri) ? valeurTri : "ordre";
    const produits = trierProduits(produitsAffiches(), tri);

  if (produits.length === 0) {
    zoneCatalogue.textContent =
      "Aucun produit ne correspond à votre recherche.";
    return;
  }

  const cartes = produits.map(creerCarte);
  zoneCatalogue.replaceChildren(...cartes);
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

afficherCatalogue();
afficherPanier();
boutonViderPanier.addEventListener("click", () => {
  panier = [];
  afficherPanier();
  afficherCatalogue();
});
filtreTri.addEventListener("change", afficherCatalogue);
formPromo.addEventListener("submit", (event) => {
  event.preventDefault();

  if (codeValide(champPromo.value)) {
    codeApplique = champPromo.value.trim().toUpperCase();
    messagePromo.textContent = "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    codeApplique = "";
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});
function sauvegarderPanier(): void {
  const donnees = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite,
  }));

  try {
    localStorage.setItem(CLE_PANIER, JSON.stringify(donnees));
  } catch {
    console.warn("Impossible de sauvegarder le panier.");
  }
}