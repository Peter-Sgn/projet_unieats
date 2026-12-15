/**
 * UniEats — Page Menu (Direction Artistique IFRI)
 * Étape 1 : Menu du jour, carrousel tactile, filtres, recherche et tarifs en FCFA.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "unieats_da_v1";
  const LOW_STOCK_THRESHOLD = 5;

  function createInitialState() {
    return {
      tariff: "student", // "student" | "staff"
      statusFilter: "all", // "all" | "available" | "low" | "soldout"
      searchQuery: "",
      cart: [],
      menu: [
        {
          id: "dish-1",
          name: "Penne à la tomate",
          description: "Pâtes penne sautées, sauce tomate, poivrons et basilic frais.",
          priceStudent: 1300,
          priceStaff: 1600,
          stock: 22,
          allergens: ["Gluten"],
          image: "assets/dishes/penne-tomate.jpg",
          featured: true
        },
        {
          id: "dish-2",
          name: "Spaghetti à la viande",
          description: "Spaghetti et sauce tomate mijotée à la viande hachée.",
          priceStudent: 1200,
          priceStaff: 1500,
          stock: 0,
          allergens: ["Gluten", "Œufs"],
          image: "assets/dishes/spaghetti-viande.jpg",
          featured: true
        },
        {
          id: "dish-3",
          name: "Poisson frit",
          description: "Poisson entier frit, croustillant, servi avec citron et herbes.",
          priceStudent: 1800,
          priceStaff: 2200,
          stock: 3,
          allergens: ["Poisson"],
          image: "assets/dishes/poisson-frit.jpg",
          featured: true
        },
        {
          id: "dish-4",
          name: "Poulet rôti et légumes",
          description: "Poulet rôti, pommes de terre, carottes, brocoli et petits pois.",
          priceStudent: 1500,
          priceStaff: 1900,
          stock: 14,
          allergens: [],
          image: "assets/dishes/poulet-roti.jpg",
          featured: true
        },
        {
          id: "dish-5",
          name: "Bol riz poulet teriyaki",
          description: "Riz parfumé, poulet grillé laqué, légumes croquants et sésame.",
          priceStudent: 1600,
          priceStaff: 2000,
          stock: 11,
          allergens: ["Soja", "Sésame"],
          image: "assets/dishes/riz-teriyaki.jpg",
          featured: true
        },
        {
          id: "dish-6",
          name: "Salade de fruits frais",
          description: "Mangue, ananas, kiwi et fraises préparés le matin avec menthe fraîche.",
          priceStudent: 700,
          priceStaff: 900,
          stock: 16,
          allergens: [],
          image: "assets/dishes/salade-fruits.jpg",
          featured: true
        }
      ]
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      return Object.assign(createInitialState(), parsed);
    } catch (_err) {
      return createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Silencieux si stockage bloqué
    }
  }

  function formatFcfa(amount) {
    return Number(amount).toLocaleString("fr-FR") + " FCFA";
  }

  function getDishPrice(dish) {
    return state.tariff === "staff" ? dish.priceStaff : dish.priceStudent;
  }

  function getDishStatus(dish) {
    if (dish.stock <= 0) {
      return { key: "soldout", label: "Épuisé", css: "status-pill--empty" };
    }
    if (dish.stock <= LOW_STOCK_THRESHOLD) {
      return { key: "low", label: "Stock faible", css: "status-pill--low" };
    }
    return { key: "available", label: "Disponible", css: "status-pill--ok" };
  }

  function showFeedback(type, message) {
    const banner = document.getElementById("feedback-banner");
    banner.className = "feedback-banner " + (type === "error" ? "is-error" : "is-info");
    banner.hidden = false;
    banner.innerHTML = "";

    const msgSpan = document.createElement("span");
    msgSpan.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "feedback-close";
    closeBtn.setAttribute("aria-label", "Fermer");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", () => {
      banner.hidden = true;
    });

    banner.appendChild(msgSpan);
    banner.appendChild(closeBtn);
  }

  // Construit une carte plat réutilisable (Grille 4 colonnes ET Carrousel)
  function createDishCard(dish) {
    const status = getDishStatus(dish);
    const soldOut = status.key === "soldout";

    const card = document.createElement("article");
    card.className = "dish-card" + (soldOut ? " is-sold-out" : "");

    // Photo en haut aux coins arrondis
    const media = document.createElement("div");
    media.className = "dish-card__media";
    const img = document.createElement("img");
    img.className = "dish-card__img";
    img.src = dish.image;
    img.alt = dish.name;
    img.loading = "lazy";
    media.appendChild(img);

    // Corps de carte
    const body = document.createElement("div");
    body.className = "dish-card__body";

    const title = document.createElement("h3");
    title.className = "dish-card__title";
    title.textContent = dish.name;

    const desc = document.createElement("p");
    desc.className = "dish-card__desc";
    desc.textContent = dish.description;

    const price = document.createElement("div");
    price.className = "dish-card__price";
    price.textContent = formatFcfa(getDishPrice(dish));

    const badge = document.createElement("span");
    badge.className = "status-pill " + status.css;
    badge.textContent = status.label;

    // Lignes Allergènes & Stock séparées par de fins traits
    const specs = document.createElement("div");
    specs.className = "dish-card__specs";

    const allergenRow = document.createElement("div");
    allergenRow.className = "spec-row";
    const algLabel = document.createElement("span");
    algLabel.className = "spec-row__label";
    algLabel.textContent = "Allergènes";
    const algVal = document.createElement("span");
    algVal.className = "spec-row__value";
    algVal.textContent = dish.allergens.length > 0 ? dish.allergens.join(", ") : "Aucun allergène déclaré";
    allergenRow.appendChild(algLabel);
    allergenRow.appendChild(algVal);

    const stockRow = document.createElement("div");
    stockRow.className = "spec-row";
    const stockLabel = document.createElement("span");
    stockLabel.className = "spec-row__label";
    stockLabel.textContent = "Stock";
    const stockVal = document.createElement("span");
    stockVal.className = "spec-row__value";
    stockVal.textContent = dish.stock + (dish.stock > 1 ? " portions" : " portion");
    stockRow.appendChild(stockLabel);
    stockRow.appendChild(stockVal);

    specs.appendChild(allergenRow);
    specs.appendChild(stockRow);

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(price);
    body.appendChild(badge);
    body.appendChild(specs);

    // Bouton pleine largeur
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-orange" + (soldOut ? " is-disabled" : "");
    if (soldOut) {
      btn.disabled = true;
      btn.textContent = "Indisponible";
    } else {
      btn.textContent = "Voir le plat";
      btn.addEventListener("click", () => {
        showFeedback(
          "info",
          "Plat sélectionné : " + dish.name + " (" + formatFcfa(getDishPrice(dish)) + "). La page détail du plat sera activée à l'étape suivante après validation du Menu."
        );
      });
    }

    card.appendChild(media);
    card.appendChild(body);
    card.appendChild(btn);
    return card;
  }

  function renderCarousel() {
    const track = document.getElementById("featured-carousel");
    const dotsWrap = document.getElementById("carousel-dots");
    track.innerHTML = "";
    dotsWrap.innerHTML = "";

    const featured = state.menu.filter((d) => d.featured);
    featured.forEach((dish) => {
      track.appendChild(createDishCard(dish));
    });

    featured.forEach((dish, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot" + (index === 0 ? " is-active" : "");
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Aller à " + dish.name);
      dot.addEventListener("click", () => {
        const card = track.children[index];
        if (card) {
          track.scrollTo({ left: card.offsetLeft, behavior: "smooth" });
        }
      });
      dotsWrap.appendChild(dot);
    });
  }

  function syncCarouselDots() {
    const track = document.getElementById("featured-carousel");
    const dots = document.querySelectorAll("#carousel-dots .carousel-dot");
    if (!track || dots.length === 0 || track.children.length === 0) return;

    const cardWidth = track.children[0].offsetWidth + 18;
    const activeIndex = Math.min(
      dots.length - 1,
      Math.max(0, Math.round(track.scrollLeft / Math.max(1, cardWidth)))
    );
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === activeIndex));
  }

  function renderMenuGrid() {
    const grid = document.getElementById("menu-grid");
    const countLabel = document.getElementById("dishes-count");
    grid.innerHTML = "";

    const query = state.searchQuery.trim().toLowerCase();
    const filtered = state.menu.filter((dish) => {
      const status = getDishStatus(dish).key;
      if (state.statusFilter !== "all" && status !== state.statusFilter) return false;
      if (query) {
        const hay = (dish.name + " " + dish.description + " " + dish.allergens.join(" ")).toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    countLabel.textContent = filtered.length + (filtered.length > 1 ? " plats" : " plat");

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "Aucun plat ne correspond à votre recherche ou filtre actuel.";
      grid.appendChild(empty);
      return;
    }

    for (const dish of filtered) {
      grid.appendChild(createDishCard(dish));
    }
  }

  function render() {
    document.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.statusFilter === state.statusFilter);
    });
    document.querySelectorAll(".tariff-pill").forEach((btn) => {
      const active = btn.dataset.tariff === state.tariff;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    document.getElementById("menu-search").value = state.searchQuery;
    document.getElementById("cart-badge").textContent = String(state.cart.length);

    renderCarousel();
    renderMenuGrid();
  }

  function bindEvents() {
    document.getElementById("menu-search").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      saveState();
      renderMenuGrid();
    });

    document.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.statusFilter = btn.dataset.statusFilter;
        saveState();
        render();
      });
    });

    document.querySelectorAll(".tariff-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tariff = btn.dataset.tariff;
        saveState();
        render();
      });
    });

    // Flèches du carrousel
    const track = document.getElementById("featured-carousel");
    document.getElementById("carousel-prev").addEventListener("click", () => {
      const step = track.children[0] ? track.children[0].offsetWidth + 18 : 300;
      track.scrollBy({ left: -step, behavior: "smooth" });
    });
    document.getElementById("carousel-next").addEventListener("click", () => {
      const step = track.children[0] ? track.children[0].offsetWidth + 18 : 300;
      track.scrollBy({ left: step, behavior: "smooth" });
    });
    track.addEventListener("scroll", syncCarouselDots, { passive: true });

    // Liens de navigation en attente de la validation du Menu
    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.nav;
        if (target === "menu") return;
        showFeedback(
          "info",
          "Aperçu en cours : je vous présente d'abord la page Menu pour validation avant d'appliquer ce style aux autres pages (Détail, Panier, Commandes, Cafétéria)."
        );
      });
    });
  }

  bindEvents();
  render();
})();
