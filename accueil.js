

import { getFoodData, getUtilisateurConnecte } from "../data/store.js";
import { navbarHTML, footerHTML, activerNavbar } from "../components/navbar.js";
import { naviguerVers } from "../router.js";

function urlImage(nom) {
  if (!nom) return "";
  if (nom.startsWith("http")) return nom;
  return "assets/" + encodeURIComponent(nom);
}

export function rendre(conteneur) {
  const food = getFoodData();

  const titre = food ? `${food.restaurant} - ${food.slogan}` : "MiamGo";
  const intro = food && food.intro ? food.intro : "";
  const categories = food && food.categories ? food.categories : [];

  const c = categories;

  conteneur.innerHTML = `
    <div class="page page-accueil">
      ${navbarHTML()}
      <div class="mai">
        <div class="decr">
          <div class="decr1">
            <div class="decr11">Vos envies, livrées, en un clic</div>
            <div class="decr12">${intro}</div>
          </div>
        </div>
        <div class="grid1">
          <div class="gd1" data-cat="${c[0]?.id || ""}">${c[0]?.name || "Patisserie"}</div>
          <div class="gd2" data-cat="${c[1]?.id || ""}">${c[1]?.name || "Glace"}</div>
          <div class="gd3" data-cat="${c[0]?.id || ""}" style="background-image:url('8b12aae60649dab7513729ff83c1561f.jpg');"></div>
          <div class="gd4" data-cat="${c[1]?.id || ""}" style="background-image:url('Image collée (6).png');"></div>
          <div class="gd5" data-cat="${c[2]?.id || ""}">${c[2]?.name || "Pizzeria"}</div>
          <div class="gd6" data-cat="${c[3]?.id || ""}">${c[3]?.name || "Fast food"}</div>
          <div class="gd7" data-cat="${c[2]?.id || ""}" style="background-image:url('Image collée (7).png');"></div>
          <div class="gd8" data-cat="${c[3]?.id || ""}" style="background-image:url('Image collée (5).png');"></div>
          <div class="gd9" data-cat="${c[4]?.id || ""}">${c[4]?.name || "Traiteur"}</div>
          <div class="gd10" data-cat="${c[4]?.id || ""}" style="background-image:url('${urlImage(c[4]?.image)}');"></div>
        </div>
      </div>
      ${footerHTML()}
    </div>
  `;

  activerNavbar(conteneur);

  if (food) {
    conteneur.querySelector(".decr11").textContent = titre;
  }

  conteneur.querySelectorAll("[data-cat]").forEach((tuile) => {
    tuile.addEventListener("click", () => {
      const idCat = tuile.dataset.cat;
      if (!idCat) return;

      if (!getUtilisateurConnecte()) {
        naviguerVers("/connexion");
        return;
      }

      naviguerVers(`/categorie/${idCat}`);
    });
  });
}