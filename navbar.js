
import { getUtilisateurConnecte, deconnecter, getNombrePanier, getNombreNonLu, getNotifications, marquerToutLu } from "../data/store.js";
import { naviguerVers } from "../router.js";

export function navbarHTML() {
  const utilisateur = getUtilisateurConnecte();
  const prenom = utilisateur ? utilisateur.prenom : null;
  const nbPanier = getNombrePanier();
  const nbNotif = getNombreNonLu();

  return `
    <nav>
      <div><img src="ChatGPT Image 15 juin 2026, 10_07_25.png" alt="Logo MiamGo"></div>
      <div id="welcomeName" style="${prenom ? "" : "display:none;"}">Bonjour, ${prenom || ""}</div>
      <div id="profileInfo" class="profile-info" style="display:none;"></div>
      
      <div class="pn" id="panierBtn" style="cursor:pointer;position:relative;">
        <div><i class="fa-solid fa-cart-shopping" style="color:#0a0909;"></i></div>
        <div>Panier</div>
        ${nbPanier > 0 ? `<span class="badge-panier">${nbPanier}</span>` : ""}
      </div>
      <div class="pn" id="notifBtn" style="cursor:pointer;position:relative;">
        <div><i class="fa-solid fa-bell" style="color:#0a0909;"></i></div>
        <div>Boîte</div>
        ${nbNotif > 0 ? `<span class="badge-panier">${nbNotif}</span>` : ""}
      </div>
      <button id="profileBtn" class="profile-btn" type="button" aria-label="Profil utilisateur">
        <i class="fa-solid fa-user"></i>
      </button>
    </nav>
    <div id="panierModal" class="modal-panier" style="display:none;"></div>
    <div id="notifModal" class="modal-panier" style="display:none;"></div>
  `;
}

export function footerHTML() {
  return `<footer>LekiFy &copy; 2026</footer>`;
}

export function activerNavbar(conteneur) {
  const utilisateur = getUtilisateurConnecte();
  const boutonProfil = conteneur.querySelector("#profileBtn");
  const boutonPanier = conteneur.querySelector("#panierBtn");
  const boutonNotif = conteneur.querySelector("#notifBtn");
  const infoProfil = conteneur.querySelector("#profileInfo");
  const panierModal = conteneur.querySelector("#panierModal");
  const notifModal = conteneur.querySelector("#notifModal");

  // --- Profil ---
  boutonProfil.addEventListener("click", () => {
    if (!utilisateur) { naviguerVers("/connexion"); return; }
    if (infoProfil.style.display === "none") {
      infoProfil.innerHTML =
        `Prénom : ${utilisateur.prenom}<br>` +
        `Nom : ${utilisateur.nom}<br>` +
        `Email : ${utilisateur.email}<br>` +
        `Téléphone : ${utilisateur.telephone}<br>` +
        `<button id="btnDeconnexion" class="lien-switch" style="color:#ffd2ae;margin-top:6px;">Se déconnecter</button>`;
      infoProfil.style.display = "block";
      conteneur.querySelector("#btnDeconnexion").addEventListener("click", () => {
        deconnecter();
        naviguerVers("/");
      });
    } else {
      infoProfil.style.display = "none";
    }
  });

  // --- Panier ---
  boutonPanier.addEventListener("click", () => {
    if (!utilisateur) { naviguerVers("/connexion"); return; }
    notifModal.style.display = "none";
    if (panierModal.style.display === "none") {
      afficherPanier(conteneur, panierModal);
      panierModal.style.display = "block";
    } else {
      panierModal.style.display = "none";
    }
  });

  // --- Notifications ---
  boutonNotif.addEventListener("click", () => {
    if (!utilisateur) { naviguerVers("/connexion"); return; }
    panierModal.style.display = "none";
    if (notifModal.style.display === "none") {
      afficherNotifications(conteneur, notifModal);
      notifModal.style.display = "block";
    } else {
      notifModal.style.display = "none";
    }
  });
}

function afficherPanier(conteneur, modal) {
  const { getPanier, getTotalPanier, modifierQuantite, viderPanier, ajouterNotification, getNombrePanier } = window.__store__;

  const panier = getPanier();
  const FRAIS_LIVRAISON = 500;

  if (panier.length === 0) {
    modal.innerHTML = `<div class="modal-inner"><p>Votre panier est vide.</p></div>`;
    return;
  }

  const total = getTotalPanier();

  modal.innerHTML = `
    <div class="modal-inner">
      <h3>🛒 Mon Panier</h3>
      <div id="listePanier">
        ${panier.map(p => `
          <div class="item-panier">
            <span class="nom-item">${p.nom}</span>
            <div class="ctrl-qte">
              <button class="btn-qte" data-nom="${p.nom}" data-delta="-1">−</button>
              <span>${p.quantite}</span>
              <button class="btn-qte" data-nom="${p.nom}" data-delta="1">+</button>
            </div>
            <span class="prix-item">${(p.prix * p.quantite).toLocaleString("fr-FR")} F</span>
          </div>
        `).join("")}
      </div>
      <div class="total-panier">
        <div>Sous-total : ${total.toLocaleString("fr-FR")} F</div>
        <div>Livraison : ${FRAIS_LIVRAISON} F</div>
        <div><strong>Total : ${(total + FRAIS_LIVRAISON).toLocaleString("fr-FR")} F</strong></div>
      </div>
      <div class="btns-panier">
        <button id="btnAnnulerPanier" class="btn-annuler">Annuler</button>
        <button id="btnValiderPanier" class="btn-valider">Valider la commande</button>
      </div>
    </div>
  `;

  modal.querySelectorAll(".btn-qte").forEach(btn => {
    btn.addEventListener("click", () => {
      modifierQuantite(btn.dataset.nom, parseInt(btn.dataset.delta));
      afficherPanier(conteneur, modal);
      mettreAJourBadge(conteneur);
    });
  });

  modal.querySelector("#btnAnnulerPanier").addEventListener("click", () => {
    viderPanier();
    modal.style.display = "none";
    mettreAJourBadge(conteneur);
  });

  modal.querySelector("#btnValiderPanier").addEventListener("click", () => {
    afficherFormulaireLocalisation(conteneur, modal);
  });
}

function afficherFormulaireLocalisation(conteneur, modal) {
  const { getTotalPanier, viderPanier, ajouterNotification } = window.__store__;
  const FRAIS_LIVRAISON = 500;
  const total = getTotalPanier();

  modal.innerHTML = `
    <div class="modal-inner">
      <h3>📍 Localisation de livraison</h3>
      <p>Total à payer : <strong>${(total + FRAIS_LIVRAISON).toLocaleString("fr-FR")} F</strong></p>
      
      <!-- Liste déroulante avec votre identifiant d'origine -->
      <select id="inputLocalisation" style="width:100%;padding:10px;margin:10px 0;border-radius:8px;border:1px solid #ccc;background-color:white;">
        <option value="">-- Sélectionnez votre quartier à Dakar --</option>
        <option value="Almadies">Almadies</option>
        <option value="Amitié">Amitié</option>
        <option value="Bel-Air">Bel-Air</option>
        <option value="Colobane">Colobane</option>
        <option value="Dieuppeul / Derklé">Dieuppeul / Derklé</option>
        <option value="Fann Hock / Résidence">Fann Hock / Résidence</option>
        <option value="Fass">Fass</option>
        <option value="Grand Yoff">Grand Yoff</option>
        <option value="Guédiawaye">Guédiawaye</option>
        <option value="Gueule Tapée">Gueule Tapée</option>
        <option value="Hann / Maristes">Hann / Maristes</option>
        <option value="Liberté6">Liberté6</option>
        <option value="Médina">Médina</option>
        <option value="Mermoz">Mermoz</option>
        <option value="Ngor">Ngor</option>
        <option value="Ouakam">Ouakam</option>
        <option value="Parcelles Assainies">Parcelles Assainies</option>
        <option value="Patte d'Oie">Patte d'Oie</option>
        <option value="Pikine">Pikine</option>
        <option value="Dakar Plateau">Dakar Plateau</option>
        <option value="Point E">Point E</option>
        <option value="Rufisque">Rufisque</option>
        <option value="Sacré-Cœur">Sacré-Cœur</option>
        <option value="Yoff">Yoff</option>
      </select>

      <div id="msgLocalisation" style="color:red;font-size:13px;"></div>
      <div class="btns-panier">
        <button id="btnRetourPanier" class="btn-annuler">← Retour</button>
        <button id="btnConfirmerCommande" class="btn-valider">Confirmer</button>
      </div>
    </div>
  `;

  modal.querySelector("#btnRetourPanier").addEventListener("click", () => {
    afficherPanier(conteneur, modal);
  });

  modal.querySelector("#btnConfirmerCommande").addEventListener("click", () => {
    const adresse = modal.querySelector("#inputLocalisation").value.trim();
    if (!adresse) {
      modal.querySelector("#msgLocalisation").textContent = "Entrez votre adresse.";
      return;
    }

    ajouterNotification(`✅ Commande confirmée ! Livraison à : ${adresse}. Total payé : ${(total + FRAIS_LIVRAISON).toLocaleString("fr-FR")} F`);
    ajouterNotification(`🚴 Votre commande est en cours de préparation...`);


    viderPanier();
    modal.style.display = "none";
    mettreAJourBadge(conteneur);

    setTimeout(() => {
      ajouterNotification(`🏍️ Votre livreur est en route vers ${adresse} !`);
      mettreAJourBadge(conteneur);
    }, 9900);
  });
}

function afficherNotifications(conteneur, modal) {
  const { getNotifications, marquerToutLu } = window.__store__;
  const notifs = getNotifications();
  marquerToutLu();
  mettreAJourBadge(conteneur);

  modal.innerHTML = `
    <div class="modal-inner">
      <h3>🔔 Boîte de réception</h3>
      ${notifs.length === 0
        ? `<p>Aucune notification.</p>`
        : notifs.map(n => `
            <div class="item-notif">
              <span>${n.message}</span>
              <small>${n.date}</small>
            </div>
          `).join("")
      }
    </div>
  `;
}

function mettreAJourBadge(conteneur) {
  const { getNombrePanier, getNombreNonLu } = window.__store__;

  const panierBtn = conteneur.querySelector("#panierBtn");
  const notifBtn = conteneur.querySelector("#notifBtn");

  if (panierBtn) {
    const badge = panierBtn.querySelector(".badge-panier");
    const nb = getNombrePanier();
    if (badge) badge.textContent = nb > 0 ? nb : "";
    if (badge) badge.style.display = nb > 0 ? "flex" : "none";
  }

  if (notifBtn) {
    const badge = notifBtn.querySelector(".badge-panier");
    const nb = getNombreNonLu();
    if (badge) badge.textContent = nb > 0 ? nb : "";
    if (badge) badge.style.display = nb > 0 ? "flex" : "none";
  }
}