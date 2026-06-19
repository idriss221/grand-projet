

import { getProduitsCategorie, getFoodData, getUtilisateurConnecte, ajouterAuPanier } from "../data/store.js";
import { navbarHTML, footerHTML, activerNavbar } from "../components/navbar.js";
import { naviguerVers } from "../router.js";

function urlImage(nom) {
  if (!nom) return "";
  if (nom.startsWith("http")) return nom;
  return "assets/" + encodeURIComponent(nom);
}

export function rendre(conteneur, params) {
  const idCategorie = params.id;
  const produits = getProduitsCategorie(idCategorie);

  const food = getFoodData();
  const categorieInfo = food?.categories?.find((c) => c.id === idCategorie);
  const nomCategorie = categorieInfo ? categorieInfo.name : idCategorie;

  const produitsHTML = produits.length
    ? produits.map((p) => `
        <div class="carte-produit">
          <div class="image-produit" style="background-image:url('${urlImage(p.image)}');"></div>
          <div class="infos-produit">
            <div class="nom-produit">${p.nom}</div>
            <div class="prix-produit">${p.prix.toLocaleString("fr-FR")} F</div>
            <button class="btn-ajouter" type="button" data-nom="${p.nom}" data-prix="${p.prix}">Ajouter +</button>
          </div>
        </div>
      `).join("")
    : `<p style="color:#fff;">Aucun produit disponible.</p>`;

  conteneur.innerHTML = `
    <div class="page page-categorie">
      ${navbarHTML()}
      <div class="mai0">
        <div class="decr10">
          <div class="decr110">${nomCategorie}</div>
        </div>
        <button class="retour-btn" type="button" id="btnRetour">&larr; Retour à l'accueil</button>
        <div class="grid-produits">
          ${produitsHTML}
        </div>
      </div>
      ${footerHTML()}
    </div>
  `;

  activerNavbar(conteneur);

  conteneur.querySelector("#btnRetour").addEventListener("click", () => {
    naviguerVers("/accueil");
  });

  conteneur.querySelectorAll(".btn-ajouter").forEach((bouton) => {
    bouton.addEventListener("click", () => {
      if (!getUtilisateurConnecte()) {
        naviguerVers("/connexion");
        return;
      }

      ajouterAuPanier({
        nom: bouton.dataset.nom,
        prix: parseInt(bouton.dataset.prix)
      });

      bouton.textContent = "Ajouté ✓";
      setTimeout(() => { bouton.textContent = "Ajouter +"; }, 1000);

      // Met à jour le badge panier dans la navbar
      const badge = conteneur.querySelector("#panierBtn .badge-panier");
      const nb = window.__store__.getNombrePanier();
      if (badge) {
        badge.textContent = nb;
        badge.style.display = "flex";
      } else {
        const panierBtn = conteneur.querySelector("#panierBtn");
        if (panierBtn) {
          const span = document.createElement("span");
          span.className = "badge-panier";
          span.textContent = nb;
          panierBtn.appendChild(span);
        }
      }
    });
  });
}