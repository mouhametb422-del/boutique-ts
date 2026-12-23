import "./style.css";
import { catalogue } from "./catalogue";
import {
  ajouterAuPanier,
  nombreArticles,
  retirerDuPanier,
  totalPanier,
} from "./panier";
import { formatPrix } from "./outils";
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

let panier: LignePanier[] = [];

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

  if (produit.stock === 0) {
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else {
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
    });
  }

  article.append(titre, prix, bouton);
  return article;
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const element = document.createElement("li");

  const texte = document.createElement("span");
  texte.textContent =
    `${ligne.quantite} × ${ligne.produit.nom} : ` +
    formatPrix(ligne.produit.prix * ligne.quantite);

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Retirer";
  bouton.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });

  element.append(texte, bouton);
  return element;
}

function afficherPanier(): void {
  const lignes = panier.map(creerLignePanier);
  listePanier.replaceChildren(...lignes);
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
}

function afficherCatalogue(): void {
  const cartes = catalogue.map(creerCarte);
  zoneCatalogue.replaceChildren(...cartes);
}

void [champRecherche, filtreCategorie];

afficherCatalogue();
afficherPanier();