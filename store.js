
const etat = {
  comptes: [],
  utilisateurConnecte: null,
  food: null,
  produits: null,
  panier: []
};

export async function initStore() {
  try {
    const reponse = await fetch("data/users.json");
    const data = await reponse.json();
    etat.comptes = data.comptes || [];
  } catch (erreur) {
    console.warn("Impossible de charger data/users.json", erreur);
    etat.comptes = [];
  }

  try {
    const reponseFood = await fetch("data/food.json");
    etat.food = await reponseFood.json();
  } catch (erreur) {
    console.warn("Impossible de charger data/food.json", erreur);
  }

  try {
    const reponseProduits = await fetch("data/produits.json");
    etat.produits = await reponseProduits.json();
  } catch (erreur) {
    console.warn("Impossible de charger data/produits.json", erreur);
  }
}

export function getFoodData() { return etat.food; }

export function getProduitsCategorie(idCategorie) {
  if (!etat.produits) return [];
  return etat.produits[idCategorie] || [];
}

export function lireComptes() { return etat.comptes; }

export function trouverCompteParEmail(email) {
  return etat.comptes.find((c) => c.email === email) || null;
}

export function ajouterCompte(compte) { etat.comptes.push(compte); }

export function getUtilisateurConnecte() { return etat.utilisateurConnecte; }

export function setUtilisateurConnecte(compte) {
  etat.utilisateurConnecte = compte;
}

export function deconnecter() {
  etat.utilisateurConnecte = null;
}

export function getPanier() { return etat.panier; }

export function ajouterAuPanier(produit) {
  const existant = etat.panier.find(p => p.nom === produit.nom);
  if (existant) {
    existant.quantite += 1;
  } else {
    etat.panier.push({ ...produit, quantite: 1 });
  }
}

export function modifierQuantite(nom, delta) {
  const item = etat.panier.find(p => p.nom === nom);
  if (!item) return;
  item.quantite += delta;
  if (item.quantite <= 0) {
    etat.panier.splice(etat.panier.indexOf(item), 1);
  }
}

export function viderPanier() { etat.panier = []; }

export function getTotalPanier() {
  return etat.panier.reduce((total, p) => total + p.prix * p.quantite, 0);
}

export function getNombrePanier() {
  return etat.panier.reduce((total, p) => total + p.quantite, 0);
}

function cleNotifs() {
  const u = etat.utilisateurConnecte;
  return u ? `notifs_${u.email}` : null;
}

export function getNotifications() {
  const cle = cleNotifs();
  if (!cle) return [];
  const data = localStorage.getItem(cle);
  return data ? JSON.parse(data) : [];
}

export function ajouterNotification(message) {
  const cle = cleNotifs();
  if (!cle) return;
  const notifs = getNotifications();
  notifs.unshift({ message, lu: false, date: new Date().toLocaleTimeString() });
  localStorage.setItem(cle, JSON.stringify(notifs));
}

export function marquerToutLu() {
  const cle = cleNotifs();
  if (!cle) return;
  const notifs = getNotifications();
  notifs.forEach(n => n.lu = true);
  localStorage.setItem(cle, JSON.stringify(notifs));
}

export function getNombreNonLu() {
  return getNotifications().filter(n => !n.lu).length;
}

export function exporterComptesJSON() {
  const donnees = { comptes: etat.comptes };
  const texte = JSON.stringify(donnees, null, 2);
  const blob = new Blob([texte], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = "users.json";
  document.body.appendChild(lien);
  lien.click();
  document.body.removeChild(lien);
  URL.revokeObjectURL(url);
}

export function importerComptesJSON(fichier) {
  return new Promise((resoudre, rejeter) => {
    const lecteur = new FileReader();
    lecteur.onload = (evt) => {
      try {
        const donnees = JSON.parse(evt.target.result);
        etat.comptes = donnees.comptes || [];
        resoudre(etat.comptes);
      } catch (erreur) { rejeter(erreur); }
    };
    lecteur.onerror = rejeter;
    lecteur.readAsText(fichier);
  });
}

// npx json-server --watch db.json --port 3000
