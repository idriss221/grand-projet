

import { lireComptes, ajouterCompte, exporterComptesJSON } from "../data/store.js";
import { naviguerVers } from "../router.js";

const API_URL = "http://localhost:3000/comptes";

function verifierEmail(email) {
  return email.includes("@") && email.includes(".");
}

export function rendre(conteneur) {
  conteneur.innerHTML = `
    <div class="page-inscription"
        style="background: url('Image collée (3).png') center/cover no-repeat;">
      <div class="connect2">
        <div class="wl2" style="font-size: 11vh;">Bienvenue !!!</div>
        <div class="con2">
          <div class="sc2">S'inscrire</div>
          <form id="formInscription" class="auth-form2">
            <div class="mail2">
              <input id="insPrenom" type="text" placeholder="Prénom" required>
              <input id="insNom" type="text" placeholder="Nom" required>
              <input id="insEmail" type="email" placeholder="Adresse e-mail" required>
              <input id="insPhone" type="tel" placeholder="Numéro de téléphone" required>
            </div>
            <div class="pass2">
              <input id="insPassword" type="password" placeholder="Mot de passe" required>
            </div>
            <div id="msgInscription" class="msg-form"></div>
            <div class="let2">
              <button id="btnInscription" class="ht2" type="submit">S'inscrire</button>
            </div>
          </form>
          <div class="btcon2">
            <div class="or2">
              Vous avez déjà un compte ?
              <button type="button" id="goToLogin" class="lien-switch">Se connecter</button>
            </div>
            <div class="rs2">
              <div class="fb2"><i class="fa-brands fa-facebook" style="color:#AB4200;"></i></div>
              <div class="gg2"><i class="fa-brands fa-google" style="color:#AB4200;"></i></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  conteneur.querySelector("#goToLogin").addEventListener("click", () => {
    naviguerVers("/connexion");
  });

  const formulaire = conteneur.querySelector("#formInscription");
  const messageBox = conteneur.querySelector("#msgInscription");

  formulaire.addEventListener("submit", async (e) => {
    e.preventDefault();

    messageBox.className = "msg-form";
    messageBox.textContent = "";

    const prenom = conteneur.querySelector("#insPrenom").value.trim();
    const nom = conteneur.querySelector("#insNom").value.trim();
    const email = conteneur.querySelector("#insEmail").value.trim().toLowerCase();
    const telephone = conteneur.querySelector("#insPhone").value.trim();
    const motDePasse = conteneur.querySelector("#insPassword").value;

    if (!prenom || !nom || !email || !telephone || !motDePasse) {
      messageBox.className = "msg-form error";
      messageBox.textContent = "Remplissez tous les champs.";
      return;
    }

    if (!verifierEmail(email)) {
      messageBox.className = "msg-form error";
      messageBox.textContent = "L'e-mail doit contenir @ et un point.";
      return;
    }

    // Vérifier email doublon dans json-server
    const check = await fetch(`${API_URL}?email=${encodeURIComponent(email)}`);
    const comptesExistants = await check.json();
    const emailDejaUtilise = comptesExistants.length > 0;

    if (emailDejaUtilise) {
      messageBox.className = "msg-form error";
      messageBox.textContent = "Cet e-mail existe déjà.";
      return;
    }

    // Sauvegarder dans json-server
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prenom, nom, email, telephone, mdp: motDePasse }),
    });

    // Garder aussi l'ancien store si utilisé ailleurs dans l'app
    ajouterCompte({ prenom, nom, email, telephone, mdp: motDePasse });

    messageBox.className = "msg-form success";
    messageBox.innerHTML =
      `Compte créé avec succès ! ` +
      `<button type="button" id="btnGoConnexion" class="lien-switch" style="color:#e6ffe8;">Se connecter</button>`;

    conteneur.querySelector("#btnGoConnexion").addEventListener("click", () => {
      naviguerVers("/connexion");
    });

    formulaire.reset();
  });
}
