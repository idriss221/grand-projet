


import { trouverCompteParEmail, setUtilisateurConnecte } from "../data/store.js";
import { naviguerVers } from "../router.js";

const API_URL = "http://localhost:3000/comptes";

function verifierEmail(email) {
  return email.includes("@") && email.includes(".");
}

export function rendre(conteneur) {
  conteneur.innerHTML = `
    <div class="page-connexion"
    style="background: url('Image collée.png') center/cover no-repeat;">
      <div class="connect">
        <div class="wl">Connexion</div>
        <div class="con">
          <div class="sc">Se connecter</div>
          <form id="formConnexion" class="auth-form">
            <div class="mail">
              <input id="loginEmail" type="email" placeholder=" Adresse E-mail" required>
            </div>
            <div class="pass">
              <input id="loginPassword" type="password" placeholder="Mot de passe" required>
            </div>
            <div id="msgConnexion" class="msg-form"></div>
            <div class="let">
              <button id="btnConnexion" class="ht" type="submit">Se connecter</button>
            </div>
          </form>
          <div class="btcon">
            <div class="or">
              Pas encore de compte ?
              <button type="button" id="goToSignup" class="lien-switch">S'inscrire</button>
            </div>
            <div class="rs">
              <div class="fb"><i class="fa-brands fa-facebook" style="color:#AB4200;"></i></div>
              <div class="gg"><i class="fa-brands fa-google" style="color:#AB4200;"></i></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  conteneur.querySelector("#goToSignup").addEventListener("click", () => {
    naviguerVers("/inscription");
  });

  const formulaire = conteneur.querySelector("#formConnexion");
  const messageBox = conteneur.querySelector("#msgConnexion");

  formulaire.addEventListener("submit", async (e) => {
    e.preventDefault();

    messageBox.className = "msg-form";
    messageBox.textContent = "";

    const email = conteneur.querySelector("#loginEmail").value.trim().toLowerCase();
    const motDePasse = conteneur.querySelector("#loginPassword").value;

    if (email === "" || motDePasse === "") {
      messageBox.className = "msg-form error";
      messageBox.textContent = "Écrivez votre e-mail et votre mot de passe.";
      return;
    }

    if (!verifierEmail(email)) {
      messageBox.className = "msg-form error";
      messageBox.textContent = "L'e-mail doit contenir @ et un point.";
      return;
    }

    // Recherche dans json-server
    const response = await fetch(`${API_URL}?email=${encodeURIComponent(email)}`);
    const comptes = await response.json();

    const compte = comptes[0] || null;

    if (!compte) {
      messageBox.className = "msg-form error";
      messageBox.textContent = "Aucun compte trouvé.";
      return;
    }

    if (compte.mdp !== motDePasse) {
      messageBox.className = "msg-form error";
      messageBox.textContent = "Le mot de passe est faux.";
      return;
    }

    messageBox.className = "msg-form success";
    messageBox.textContent = "Connexion réussie. Redirection…";

    setUtilisateurConnecte(compte);

    setTimeout(() => {
      naviguerVers("/accueil");
    }, 1000);
  });
}

