

import { 
  initStore, getPanier, getTotalPanier, modifierQuantite, viderPanier, 
  ajouterNotification, getNotifications, marquerToutLu, getNombrePanier, 
  getNombreNonLu, ajouterAuPanier
} from "./data/store.js";
import { ajouterRoute, demarrerRouteur } from "./router.js";

import { rendre as renderConnexion } from "./pages/connexion.js";
import { rendre as renderInscription } from "./pages/inscription.js";
import { rendre as renderAccueil } from "./pages/accueil.js";
import { rendre as renderCategorie } from "./pages/categorie.js";

window.__store__ = {
  getPanier, getTotalPanier, modifierQuantite, viderPanier,
  ajouterNotification, getNotifications, marquerToutLu,
  getNombrePanier, getNombreNonLu, ajouterAuPanier
};

async function demarrer() {
  await initStore();

  ajouterRoute("/connexion", renderConnexion);
  ajouterRoute("/inscription", renderInscription);
  ajouterRoute("/accueil", renderAccueil);
  ajouterRoute("/categorie/:id", renderCategorie);

  demarrerRouteur();
}

demarrer();
