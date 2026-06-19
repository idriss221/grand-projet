


const conteneur = document.getElementById("app");

const routes = [];

export function ajouterRoute(chemin, rendre) {
  routes.push({ chemin, rendre });
}

function segments(chemin) {
  return chemin.split("/").filter((s) => s.length > 0);
}

function trouverRoute(cheminActuel) {
  const segActuel = segments(cheminActuel);

  for (const route of routes) {
    const segRoute = segments(route.chemin);
    if (segRoute.length !== segActuel.length) continue;

    const params = {};
    let correspond = true;

    for (let i = 0; i < segRoute.length; i++) {
      if (segRoute[i].startsWith(":")) {
        params[segRoute[i].slice(1)] = segActuel[i];
      } else if (segRoute[i] !== segActuel[i]) {
        correspond = false;
        break;
      }
    }

    if (correspond) return { route, params };
  }

  return null;
}

async function gererNavigation() {
  let chemin = window.location.hash.replace(/^#/, "");

  if (chemin === "" || chemin === "/") {
    window.location.hash = "#/connexion";
    return;
  }

  const resultat = trouverRoute(chemin);

  if (!resultat) {
    conteneur.innerHTML = "<p style='color:red;padding:20px;'>Page introuvable : " + chemin + "</p>";
    return;
  }

  conteneur.innerHTML = "";
  await resultat.route.rendre(conteneur, resultat.params);
}

export function naviguerVers(chemin) {
  window.location.hash = "#" + chemin;
}

export function demarrerRouteur() {
  window.addEventListener("hashchange", gererNavigation);
  gererNavigation();
}
