/**
 * UniEats — Application complète sans serveur (localStorage)
 * Design System unifié IFRI : Menu, Détail plat, Panier & Créneaux,
 * Confirmation, Mes commandes (annulation 30 min), Espace Cafétéria.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "unieats_ifri_v2";
  const MAX_ORDERS_PER_SLOT = 40;
  const CANCEL_DEADLINE_MINUTES = 30;
  const LOW_STOCK_THRESHOLD = 5;

  // Les 10 créneaux de 15 minutes entre 11 h 30 et 14 h 00
  const SLOT_DEFINITIONS = [
    { id: "11:30", label: "11:30 - 11:45", startMinutes: 11 * 60 + 30, baseReserved: 12 },
    { id: "11:45", label: "11:45 - 12:00", startMinutes: 11 * 60 + 45, baseReserved: 24 },
    { id: "12:00", label: "12:00 - 12:15", startMinutes: 12 * 60 + 0, baseReserved: 40 }, // Créneau complet pour démo
    { id: "12:15", label: "12:15 - 12:30", startMinutes: 12 * 60 + 15, baseReserved: 34 },
    { id: "12:30", label: "12:30 - 12:45", startMinutes: 12 * 60 + 30, baseReserved: 27 },
    { id: "12:45", label: "12:45 - 13:00", startMinutes: 12 * 60 + 45, baseReserved: 18 },
    { id: "13:00", label: "13:00 - 13:15", startMinutes: 13 * 60 + 0, baseReserved: 9 },
    { id: "13:15", label: "13:15 - 13:30", startMinutes: 13 * 60 + 15, baseReserved: 6 },
    { id: "13:30", label: "13:30 - 13:45", startMinutes: 13 * 60 + 30, baseReserved: 4 },
    { id: "13:45", label: "13:45 - 14:00", startMinutes: 13 * 60 + 45, baseReserved: 2 }
  ];

  function createInitialState() {
    return {
      currentPage: "menu", // "menu" | "detail" | "cart" | "confirmation" | "orders" | "cafeteria"
      cafeTab: "menu-admin", // "menu-admin" | "kitchen"
      tariff: "student", // "student" | "staff"
      statusFilter: "all", // "all" | "available" | "low" | "soldout"
      searchQuery: "",
      simulatedTime: "11:00",
      selectedDishId: "dish-1",
      detailQty: 1,
      selectedSlotId: "12:15",
      lastConfirmedOrderId: null,
      kitchenSlotFilter: "12:15",
      nextDishSeq: 7,
      nextOrderSeq: 103,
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
      ],
      cart: [], // [{ dishId, qty }]
      orders: [
        {
          id: "UE-101",
          slotId: "12:15",
          tariff: "student",
          items: [
            { dishId: "dish-1", name: "Penne à la tomate", qty: 1, unitPrice: 1300 }
          ],
          total: 1300,
          status: "Confirmée",
          createdAtTime: "10:45"
        },
        {
          id: "UE-102",
          slotId: "12:30",
          tariff: "staff",
          items: [
            { dishId: "dish-4", name: "Poulet rôti et légumes", qty: 1, unitPrice: 1900 },
            { dishId: "dish-6", name: "Salade de fruits frais", qty: 1, unitPrice: 900 }
          ],
          total: 2800,
          status: "Confirmée",
          createdAtTime: "10:52"
        }
      ]
    };
  }

  let state = loadState();

  // -------------------- Persistance localStorage --------------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.menu) || !Array.isArray(parsed.orders)) {
        return createInitialState();
      }
      return Object.assign(createInitialState(), parsed);
    } catch (_err) {
      return createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Silencieux si stockage privé bloqué
    }
  }

  // -------------------- Règles métier pures --------------------
  function formatFcfa(amount) {
    return Number(amount).toLocaleString("fr-FR") + " FCFA";
  }

  function parseTimeToMinutes(hhmm) {
    const parts = String(hhmm).split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
  }

  function getDishById(dishId) {
    return state.menu.find((d) => d.id === dishId) || null;
  }

  function getDishPrice(dish, tariff = state.tariff) {
    return tariff === "staff" ? dish.priceStaff : dish.priceStudent;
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

  function getCartQty(dishId) {
    const line = state.cart.find((item) => item.dishId === dishId);
    return line ? line.qty : 0;
  }

  function getCartTotalCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartTotalPrice() {
    return state.cart.reduce((sum, item) => {
      const dish = getDishById(item.dishId);
      if (!dish) return sum;
      return sum + getDishPrice(dish) * item.qty;
    }, 0);
  }

  function getSlotOccupancy(slotId) {
    const def = SLOT_DEFINITIONS.find((s) => s.id === slotId);
    if (!def) return MAX_ORDERS_PER_SLOT;
    const activeOrders = state.orders.filter(
      (o) => o.slotId === slotId && o.status !== "Annulée"
    ).length;
    return Math.min(MAX_ORDERS_PER_SLOT, def.baseReserved + activeOrders);
  }

  function getSlotRemaining(slotId) {
    return Math.max(0, MAX_ORDERS_PER_SLOT - getSlotOccupancy(slotId));
  }

  function isSlotPast(slotDef) {
    return parseTimeToMinutes(state.simulatedTime) >= slotDef.startMinutes;
  }

  function canCancelOrder(order) {
    if (!order || order.status !== "Confirmée") {
      return { ok: false, reason: "Seule une commande confirmée peut être annulée." };
    }
    const slotDef = SLOT_DEFINITIONS.find((s) => s.id === order.slotId);
    if (!slotDef) {
      return { ok: false, reason: "Créneau introuvable." };
    }
    const nowMin = parseTimeToMinutes(state.simulatedTime);
    const diffMin = slotDef.startMinutes - nowMin;
    if (diffMin < CANCEL_DEADLINE_MINUTES) {
      return {
        ok: false,
        reason:
          "Annulation impossible pour " +
          order.id +
          " : à " +
          state.simulatedTime +
          ", il reste moins de 30 min avant le créneau " +
          slotDef.label +
          "."
      };
    }
    return { ok: true, reason: "" };
  }

  // -------------------- Feedback & Actions --------------------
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
    closeBtn.addEventListener("click", clearFeedback);

    banner.appendChild(msgSpan);
    banner.appendChild(closeBtn);
    banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function clearFeedback() {
    const banner = document.getElementById("feedback-banner");
    banner.hidden = true;
    banner.textContent = "";
  }

  function navigateTo(page) {
    state.currentPage = page;
    clearFeedback();
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openDishDetail(dishId) {
    const dish = getDishById(dishId);
    if (!dish) return;
    if (dish.stock <= 0) {
      showFeedback("error", "Le plat « " + dish.name + " » est épuisé (0 portion restante).");
      return;
    }
    state.selectedDishId = dishId;
    state.detailQty = 1;
    navigateTo("detail");
  }

  function addDishToCart(dishId, qtyToAdd) {
    const dish = getDishById(dishId);
    if (!dish) return;
    if (dish.stock <= 0) {
      showFeedback("error", "Impossible d’ajouter « " + dish.name + " » : ce plat est épuisé.");
      return;
    }

    const currentQty = getCartQty(dishId);
    if (currentQty + qtyToAdd > dish.stock) {
      showFeedback(
        "error",
        "Stock maximal atteint pour « " + dish.name + " » (" + dish.stock + " portion(s) disponible(s))."
      );
      return;
    }

    const existing = state.cart.find((item) => item.dishId === dishId);
    if (existing) {
      existing.qty += qtyToAdd;
    } else {
      state.cart.push({ dishId, qty: qtyToAdd });
    }
    saveState();
    showFeedback("info", qtyToAdd + "× « " + dish.name + " » ajouté au panier.");
    render();
  }

  function updateCartQty(dishId, delta) {
    const dish = getDishById(dishId);
    const existing = state.cart.find((item) => item.dishId === dishId);
    if (!existing) return;

    const nextQty = existing.qty + delta;
    if (nextQty <= 0) {
      state.cart = state.cart.filter((item) => item.dishId !== dishId);
      saveState();
      clearFeedback();
      render();
      return;
    }

    if (dish && nextQty > dish.stock) {
      showFeedback(
        "error",
        "Stock maximal atteint pour « " + dish.name + " » (" + dish.stock + " disponible(s))."
      );
      return;
    }

    existing.qty = nextQty;
    saveState();
    clearFeedback();
    render();
  }

  function selectSlot(slotId) {
    const slotDef = SLOT_DEFINITIONS.find((s) => s.id === slotId);
    if (!slotDef) return;

    if (getSlotRemaining(slotId) <= 0) {
      showFeedback(
        "error",
        "Le créneau " + slotDef.label + " est complet (40/40 commandes). Choisissez un autre horaire."
      );
      return;
    }
    if (isSlotPast(slotDef)) {
      showFeedback(
        "error",
        "Le créneau " + slotDef.label + " est déjà commencé à " + state.simulatedTime + "."
      );
      return;
    }

    state.selectedSlotId = slotId;
    saveState();
    clearFeedback();
    render();
  }

  function confirmOrder() {
    if (state.cart.length === 0) {
      showFeedback("error", "Votre panier est vide. Ajoutez au moins un plat depuis le menu.");
      return;
    }

    for (const item of state.cart) {
      const dish = getDishById(item.dishId);
      if (!dish || dish.stock <= 0) {
        showFeedback("error", "Le plat « " + (dish ? dish.name : item.dishId) + " » est désormais épuisé.");
        return;
      }
      if (item.qty > dish.stock) {
        showFeedback(
          "error",
          "Stock insuffisant pour « " + dish.name + " » (" + dish.stock + " restante(s))."
        );
        return;
      }
    }

    const slotDef = SLOT_DEFINITIONS.find((s) => s.id === state.selectedSlotId);
    if (!slotDef) {
      showFeedback("error", "Veuillez sélectionner un créneau de retrait.");
      return;
    }
    if (getSlotRemaining(slotDef.id) <= 0) {
      showFeedback("error", "Le créneau " + slotDef.label + " est complet (40/40 commandes).");
      return;
    }
    if (isSlotPast(slotDef)) {
      showFeedback("error", "Le créneau " + slotDef.label + " est dépassé à " + state.simulatedTime + ".");
      return;
    }

    const orderItems = state.cart.map((item) => {
      const dish = getDishById(item.dishId);
      dish.stock -= item.qty;
      const unitPrice = getDishPrice(dish);
      return {
        dishId: dish.id,
        name: dish.name,
        qty: item.qty,
        unitPrice
      };
    });

    const total = orderItems.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
    const orderId = "UE-" + state.nextOrderSeq;
    state.nextOrderSeq += 1;

    state.orders.unshift({
      id: orderId,
      slotId: slotDef.id,
      tariff: state.tariff,
      items: orderItems,
      total,
      status: "Confirmée",
      createdAtTime: state.simulatedTime
    });

    state.cart = [];
    state.lastConfirmedOrderId = orderId;
    state.kitchenSlotFilter = slotDef.id;
    state.currentPage = "confirmation";
    saveState();
    clearFeedback();
    render();
  }

  function cancelOrder(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    const check = canCancelOrder(order);
    if (!check.ok) {
      showFeedback("error", check.reason);
      return;
    }

    order.status = "Annulée";
    for (const line of order.items) {
      const dish = getDishById(line.dishId);
      if (dish) dish.stock += line.qty;
    }
    saveState();
    showFeedback("info", "Commande " + order.id + " annulée. Les portions et la place du créneau ont été libérées.");
    render();
  }

  function validatePickup(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order || order.status !== "Confirmée") return;
    order.status = "Retirée";
    saveState();
    showFeedback("info", "Retrait validé pour la commande " + order.id + ".");
    render();
  }

  function adjustDishStock(dishId, deltaOrZero) {
    const dish = getDishById(dishId);
    if (!dish) return;
    if (deltaOrZero === 0) dish.stock = 0;
    else dish.stock = Math.max(0, dish.stock + deltaOrZero);
    saveState();
    clearFeedback();
    render();
  }

  // -------------------- Rendu global --------------------
  function render() {
    // Navigation active
    document.querySelectorAll(".nav-link").forEach((btn) => {
      const navTarget = btn.dataset.nav;
      const isActive =
        state.currentPage === navTarget ||
        (navTarget === "menu" && state.currentPage === "detail") ||
        (navTarget === "cart" && state.currentPage === "confirmation");
      btn.classList.toggle("is-active", isActive);
      if (isActive) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    document.getElementById("cart-badge").textContent = String(getCartTotalCount());
    document.getElementById("simulated-time").value = state.simulatedTime;
    document.getElementById("cart-sim-time").textContent = state.simulatedTime;

    // Affichage exclusif de la page active
    document.getElementById("page-menu").hidden = state.currentPage !== "menu";
    document.getElementById("page-detail").hidden = state.currentPage !== "detail";
    document.getElementById("page-cart").hidden = state.currentPage !== "cart";
    document.getElementById("page-confirmation").hidden = state.currentPage !== "confirmation";
    document.getElementById("page-orders").hidden = state.currentPage !== "orders";
    document.getElementById("page-cafeteria").hidden = state.currentPage !== "cafeteria";

    // Tarifs et filtres
    document.querySelectorAll(".filter-pill[data-status-filter]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.statusFilter === state.statusFilter);
    });
    document.querySelectorAll(".tariff-pill").forEach((btn) => {
      const active = btn.dataset.tariff === state.tariff;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    document.getElementById("menu-search").value = state.searchQuery;

    // Onglets cafétéria
    document.querySelectorAll("[data-cafe-tab]").forEach((btn) => {
      const active = btn.dataset.cafeTab === state.cafeTab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.getElementById("cafe-panel-menu-admin").hidden = state.cafeTab !== "menu-admin";
    document.getElementById("cafe-panel-kitchen").hidden = state.cafeTab !== "kitchen";

    renderCarousel();
    renderMenuGrid();
    renderDishDetail();
    renderCart();
    renderConfirmation();
    renderOrders();
    renderAdminStocks();
    renderKitchen();
  }

  // -------------------- Carte réutilisable (Menu & Carrousel) --------------------
  function createDishCard(dish) {
    const status = getDishStatus(dish);
    const soldOut = status.key === "soldout";

    const card = document.createElement("article");
    card.className = "dish-card" + (soldOut ? " is-sold-out" : "");

    const media = document.createElement("div");
    media.className = "dish-card__media";
    const img = document.createElement("img");
    img.className = "dish-card__img";
    img.src = dish.image;
    img.alt = dish.name;
    img.loading = "lazy";
    media.appendChild(img);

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

    const specs = document.createElement("div");
    specs.className = "dish-card__specs";

    const algRow = document.createElement("div");
    algRow.className = "spec-row";
    const algLabel = document.createElement("span");
    algLabel.className = "spec-row__label";
    algLabel.textContent = "Allergènes";
    const algVal = document.createElement("span");
    algVal.className = "spec-row__value";
    algVal.textContent = dish.allergens.length > 0 ? dish.allergens.join(", ") : "Aucun allergène déclaré";
    algRow.appendChild(algLabel);
    algRow.appendChild(algVal);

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

    specs.appendChild(algRow);
    specs.appendChild(stockRow);

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(price);
    body.appendChild(badge);
    body.appendChild(specs);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-orange" + (soldOut ? " is-disabled" : "");
    if (soldOut) {
      btn.setAttribute("aria-disabled", "true");
      btn.textContent = "Indisponible";
      btn.addEventListener("click", () => openDishDetail(dish.id));
    } else {
      btn.textContent = "Voir le plat";
      btn.addEventListener("click", () => openDishDetail(dish.id));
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
    featured.forEach((dish) => track.appendChild(createDishCard(dish)));

    featured.forEach((dish, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot" + (index === 0 ? " is-active" : "");
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Aller à " + dish.name);
      dot.addEventListener("click", () => {
        const card = track.children[index];
        if (card) track.scrollTo({ left: card.offsetLeft, behavior: "smooth" });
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

  // -------------------- Détail d'un plat --------------------
  function renderDishDetail() {
    const container = document.getElementById("dish-detail-container");
    container.innerHTML = "";
    const dish = getDishById(state.selectedDishId);
    if (!dish) return;

    const status = getDishStatus(dish);
    const soldOut = status.key === "soldout";

    const media = document.createElement("div");
    media.className = "detail-card__media";
    const img = document.createElement("img");
    img.className = "detail-card__img";
    img.src = dish.image;
    img.alt = dish.name;
    media.appendChild(img);

    const body = document.createElement("div");
    body.className = "detail-card__body";

    const badge = document.createElement("span");
    badge.className = "status-pill " + status.css;
    badge.textContent = status.label;

    const title = document.createElement("h1");
    title.className = "detail-card__title";
    title.textContent = dish.name;

    const desc = document.createElement("p");
    desc.className = "detail-card__desc";
    desc.textContent = dish.description;

    const price = document.createElement("div");
    price.className = "detail-card__price";
    price.textContent =
      formatFcfa(getDishPrice(dish)) +
      " (" +
      (state.tariff === "staff" ? "Tarif Personnel" : "Tarif Étudiant") +
      ")";

    const specs = document.createElement("div");
    specs.className = "dish-card__specs";

    const algRow = document.createElement("div");
    algRow.className = "spec-row";
    algRow.innerHTML =
      '<span class="spec-row__label">Allergènes</span><span class="spec-row__value">' +
      (dish.allergens.length > 0 ? dish.allergens.join(", ") : "Aucun allergène déclaré") +
      "</span>";

    const stockRow = document.createElement("div");
    stockRow.className = "spec-row";
    stockRow.innerHTML =
      '<span class="spec-row__label">Stock disponible</span><span class="spec-row__value">' +
      dish.stock +
      (dish.stock > 1 ? " portions" : " portion") +
      "</span>";

    const inCartRow = document.createElement("div");
    inCartRow.className = "spec-row";
    inCartRow.innerHTML =
      '<span class="spec-row__label">Déjà dans votre panier</span><span class="spec-row__value">' +
      getCartQty(dish.id) +
      "</span>";

    specs.appendChild(algRow);
    specs.appendChild(stockRow);
    specs.appendChild(inCartRow);

    const actions = document.createElement("div");
    actions.className = "detail-actions";

    const maxAddable = Math.max(0, dish.stock - getCartQty(dish.id));
    if (state.detailQty > maxAddable && maxAddable > 0) state.detailQty = maxAddable;

    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "qty-btn";
    minusBtn.setAttribute("aria-label", "Diminuer la quantité");
    minusBtn.textContent = "−";
    minusBtn.addEventListener("click", () => {
      if (state.detailQty > 1) {
        state.detailQty -= 1;
        renderDishDetail();
      }
    });

    const qtyVal = document.createElement("span");
    qtyVal.className = "qty-value";
    qtyVal.textContent = String(state.detailQty);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "qty-btn";
    plusBtn.setAttribute("aria-label", "Augmenter la quantité");
    if (state.detailQty >= maxAddable) plusBtn.classList.add("is-disabled");
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", () => {
      if (state.detailQty < maxAddable) {
        state.detailQty += 1;
        renderDishDetail();
      } else {
        showFeedback("error", "Stock maximal disponible atteint (" + dish.stock + " portion(s)).");
      }
    });

    stepper.appendChild(minusBtn);
    stepper.appendChild(qtyVal);
    stepper.appendChild(plusBtn);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-orange" + (soldOut || maxAddable === 0 ? " is-disabled" : "");
    if (soldOut) {
      addBtn.setAttribute("aria-disabled", "true");
      addBtn.textContent = "Indisponible";
    } else if (maxAddable === 0) {
      addBtn.setAttribute("aria-disabled", "true");
      addBtn.textContent = "Stock max déjà au panier";
    } else {
      addBtn.textContent = "Ajouter au panier · " + formatFcfa(getDishPrice(dish) * state.detailQty);
    }
    addBtn.addEventListener("click", () => addDishToCart(dish.id, state.detailQty));

    actions.appendChild(stepper);
    actions.appendChild(addBtn);

    body.appendChild(badge);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(price);
    body.appendChild(specs);
    body.appendChild(actions);

    container.appendChild(media);
    container.appendChild(body);
  }

  // -------------------- Panier & Créneaux --------------------
  function renderCart() {
    const listEl = document.getElementById("cart-items-list");
    listEl.innerHTML = "";

    if (state.cart.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "Votre panier est vide. Sélectionnez un plat depuis le menu du jour.";
      listEl.appendChild(empty);
    } else {
      for (const item of state.cart) {
        const dish = getDishById(item.dishId);
        if (!dish) continue;

        const row = document.createElement("div");
        row.className = "cart-item";

        const thumb = document.createElement("img");
        thumb.className = "cart-item__thumb";
        thumb.src = dish.image;
        thumb.alt = dish.name;

        const info = document.createElement("div");
        info.className = "cart-item__info";
        const unit = getDishPrice(dish);
        info.innerHTML =
          '<div class="cart-item__name">' +
          dish.name +
          '</div><div class="cart-item__meta">' +
          formatFcfa(unit) +
          " × " +
          item.qty +
          " = <strong>" +
          formatFcfa(unit * item.qty) +
          "</strong></div>";

        const stepper = document.createElement("div");
        stepper.className = "qty-stepper";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "qty-btn";
        minusBtn.setAttribute("aria-label", "Retirer 1 " + dish.name);
        minusBtn.textContent = "−";
        minusBtn.addEventListener("click", () => updateCartQty(dish.id, -1));

        const qtySpan = document.createElement("span");
        qtySpan.className = "qty-value";
        qtySpan.textContent = String(item.qty);

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "qty-btn";
        plusBtn.setAttribute("aria-label", "Ajouter 1 " + dish.name);
        if (item.qty >= dish.stock) plusBtn.classList.add("is-disabled");
        plusBtn.textContent = "+";
        plusBtn.addEventListener("click", () => updateCartQty(dish.id, 1));

        stepper.appendChild(minusBtn);
        stepper.appendChild(qtySpan);
        stepper.appendChild(plusBtn);

        row.appendChild(thumb);
        row.appendChild(info);
        row.appendChild(stepper);
        listEl.appendChild(row);
      }
    }

    const slotsGrid = document.getElementById("slots-grid");
    slotsGrid.innerHTML = "";

    for (const slotDef of SLOT_DEFINITIONS) {
      const remaining = getSlotRemaining(slotDef.id);
      const isFull = remaining <= 0;
      const past = isSlotPast(slotDef);
      const selected = state.selectedSlotId === slotDef.id && !isFull && !past;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot-card";
      if (selected) btn.classList.add("is-selected");
      if (isFull) btn.classList.add("is-full");
      if (past) btn.classList.add("is-past");

      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(selected));
      if (isFull || past) btn.setAttribute("aria-disabled", "true");

      const timeSpan = document.createElement("span");
      timeSpan.className = "slot-card__time";
      timeSpan.textContent = slotDef.label;

      const metaSpan = document.createElement("span");
      metaSpan.className = "slot-card__meta";
      if (isFull) metaSpan.textContent = "Complet (0/40)";
      else if (past) metaSpan.textContent = "Créneau passé";
      else metaSpan.textContent = remaining + " place" + (remaining > 1 ? "s" : "") + " restante" + (remaining > 1 ? "s" : "");

      btn.appendChild(timeSpan);
      btn.appendChild(metaSpan);
      btn.addEventListener("click", () => selectSlot(slotDef.id));
      slotsGrid.appendChild(btn);
    }

    document.getElementById("summary-tariff-label").textContent =
      state.tariff === "staff" ? "Personnel" : "Étudiant";
    document.getElementById("cart-total-fcfa").textContent = formatFcfa(getCartTotalPrice());
  }

  // -------------------- Confirmation --------------------
  function renderConfirmation() {
    const card = document.getElementById("confirmation-card");
    card.innerHTML = "";

    const order = state.orders.find((o) => o.id === state.lastConfirmedOrderId);
    if (!order) return;

    const slotDef = SLOT_DEFINITIONS.find((s) => s.id === order.slotId);

    const icon = document.createElement("div");
    icon.className = "confirm-icon";
    icon.innerHTML =
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

    const title = document.createElement("h1");
    title.className = "section-title";
    title.textContent = "Commande confirmée !";

    const sub = document.createElement("p");
    sub.className = "dish-card__desc";
    sub.textContent = "Présentez ce numéro au comptoir lors de votre créneau.";

    const code = document.createElement("div");
    code.className = "confirm-code";
    code.textContent = order.id;

    const info = document.createElement("p");
    info.innerHTML =
      "Créneau : <strong>" +
      (slotDef ? slotDef.label : order.slotId) +
      "</strong> · Total : <strong>" +
      formatFcfa(order.total) +
      "</strong>";

    const list = document.createElement("ul");
    list.className = "order-card__items";
    list.style.textAlign = "left";
    for (const line of order.items) {
      const li = document.createElement("li");
      li.textContent = line.qty + "× " + line.name + " (" + formatFcfa(line.unitPrice * line.qty) + ")";
      list.appendChild(li);
    }

    const notice = document.createElement("div");
    notice.className = "confirm-notice";
    notice.textContent = "Paiement au comptoir lors du retrait (Version 1)";

    const actions = document.createElement("div");
    actions.className = "confirm-actions";

    const toOrders = document.createElement("button");
    toOrders.type = "button";
    toOrders.className = "btn-orange";
    toOrders.style.width = "auto";
    toOrders.textContent = "Voir mes commandes";
    toOrders.addEventListener("click", () => navigateTo("orders"));

    const toMenu = document.createElement("button");
    toMenu.type = "button";
    toMenu.className = "btn-outline-pill";
    toMenu.textContent = "Retour au menu";
    toMenu.addEventListener("click", () => navigateTo("menu"));

    actions.appendChild(toOrders);
    actions.appendChild(toMenu);

    card.appendChild(icon);
    card.appendChild(title);
    card.appendChild(sub);
    card.appendChild(code);
    card.appendChild(info);
    card.appendChild(list);
    card.appendChild(notice);
    card.appendChild(actions);
  }

  // -------------------- Mes commandes --------------------
  function renderOrders() {
    const listEl = document.getElementById("orders-list");
    listEl.innerHTML = "";

    if (state.orders.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "Vous n'avez aucune commande pour le moment.";
      listEl.appendChild(empty);
      return;
    }

    for (const order of state.orders) {
      const slotDef = SLOT_DEFINITIONS.find((s) => s.id === order.slotId);
      const card = document.createElement("article");
      card.className = "order-card";

      const head = document.createElement("div");
      head.className = "order-card__head";

      const code = document.createElement("span");
      code.className = "order-card__code";
      code.textContent = order.id + " · " + (slotDef ? slotDef.label : order.slotId);

      const badge = document.createElement("span");
      badge.className =
        "status-pill " +
        (order.status === "Confirmée"
          ? "status-pill--ok"
          : order.status === "Retirée"
          ? "status-pill--low"
          : "status-pill--empty");
      badge.textContent = order.status;

      head.appendChild(code);
      head.appendChild(badge);

      const list = document.createElement("ul");
      list.className = "order-card__items";
      for (const line of order.items) {
        const li = document.createElement("li");
        li.textContent = line.qty + "× " + line.name + " — " + formatFcfa(line.unitPrice * line.qty);
        list.appendChild(li);
      }

      const foot = document.createElement("div");
      foot.className = "order-card__foot";

      const total = document.createElement("span");
      total.innerHTML =
        "<strong>" +
        formatFcfa(order.total) +
        "</strong> · " +
        (order.tariff === "staff" ? "Tarif Personnel" : "Tarif Étudiant");
      foot.appendChild(total);

      if (order.status === "Confirmée") {
        const check = canCancelOrder(order);
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn-danger-pill";
        cancelBtn.textContent = "Annuler la commande";
        if (!check.ok) cancelBtn.setAttribute("aria-disabled", "true");
        cancelBtn.addEventListener("click", () => cancelOrder(order.id));
        foot.appendChild(cancelBtn);
      }

      card.appendChild(head);
      card.appendChild(list);
      card.appendChild(foot);
      listEl.appendChild(card);
    }
  }

  // -------------------- Cafétéria : Stocks & Cuisine --------------------
  function renderAdminStocks() {
    const container = document.getElementById("admin-stock-list");
    container.innerHTML = "";

    for (const dish of state.menu) {
      const row = document.createElement("div");
      row.className = "admin-dish-row";

      const info = document.createElement("div");
      info.innerHTML =
        '<div class="cart-item__name">' +
        dish.name +
        '</div><div class="cart-item__meta">Étudiant : ' +
        formatFcfa(dish.priceStudent) +
        " · Personnel : " +
        formatFcfa(dish.priceStaff) +
        "</div>";

      const controls = document.createElement("div");
      controls.className = "demo-utility-bar__group";

      const stepper = document.createElement("div");
      stepper.className = "qty-stepper";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "qty-btn";
      minusBtn.setAttribute("aria-label", "Diminuer stock " + dish.name);
      minusBtn.textContent = "−";
      minusBtn.addEventListener("click", () => adjustDishStock(dish.id, -1));

      const qtySpan = document.createElement("span");
      qtySpan.className = "qty-value";
      qtySpan.textContent = String(dish.stock);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "qty-btn";
      plusBtn.setAttribute("aria-label", "Augmenter stock " + dish.name);
      plusBtn.textContent = "+";
      plusBtn.addEventListener("click", () => adjustDishStock(dish.id, 1));

      stepper.appendChild(minusBtn);
      stepper.appendChild(qtySpan);
      stepper.appendChild(plusBtn);

      const zeroBtn = document.createElement("button");
      zeroBtn.type = "button";
      zeroBtn.className = "btn-danger-pill";
      zeroBtn.textContent = "Épuiser (0)";
      zeroBtn.addEventListener("click", () => adjustDishStock(dish.id, 0));

      controls.appendChild(stepper);
      controls.appendChild(zeroBtn);

      row.appendChild(info);
      row.appendChild(controls);
      container.appendChild(row);
    }
  }

  function renderKitchen() {
    const slotSelect = document.getElementById("kitchen-slot-select");
    const statusFilter = document.getElementById("kitchen-status-filter").value || "all";
    const searchQuery = document.getElementById("kitchen-search").value.trim().toLowerCase();

    slotSelect.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = "Tous les créneaux";
    slotSelect.appendChild(allOpt);

    for (const slotDef of SLOT_DEFINITIONS) {
      const opt = document.createElement("option");
      opt.value = slotDef.id;
      opt.textContent = slotDef.label + " (" + getSlotOccupancy(slotDef.id) + "/" + MAX_ORDERS_PER_SLOT + ")";
      slotSelect.appendChild(opt);
    }
    slotSelect.value = state.kitchenSlotFilter;

    const matching = state.orders.filter((order) => {
      if (state.kitchenSlotFilter !== "all" && order.slotId !== state.kitchenSlotFilter) return false;
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (searchQuery && !order.id.toLowerCase().includes(searchQuery)) return false;
      return true;
    });

    const prepSummary = document.getElementById("kitchen-prep-summary");
    prepSummary.innerHTML = "";
    const prepTitle = document.createElement("h2");
    prepTitle.className = "section-title";
    prepTitle.textContent =
      state.kitchenSlotFilter === "all"
        ? "À préparer — Tous les créneaux"
        : "À préparer — Créneau " + state.kitchenSlotFilter;
    prepSummary.appendChild(prepTitle);

    const prepMap = {};
    for (const order of matching) {
      if (order.status !== "Confirmée") continue;
      for (const line of order.items) {
        prepMap[line.name] = (prepMap[line.name] || 0) + line.qty;
      }
    }

    const entries = Object.entries(prepMap);
    if (entries.length === 0) {
      const p = document.createElement("p");
      p.className = "dish-card__desc";
      p.textContent = "Aucun plat en attente de préparation sur ce filtre.";
      prepSummary.appendChild(p);
    } else {
      const chips = document.createElement("div");
      chips.className = "prep-chips";
      for (const [name, qty] of entries) {
        const chip = document.createElement("span");
        chip.className = "prep-chip";
        chip.textContent = qty + "× " + name;
        chips.appendChild(chip);
      }
      prepSummary.appendChild(chips);
    }

    const listEl = document.getElementById("kitchen-orders-list");
    listEl.innerHTML = "";

    if (matching.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "Aucune commande pour ces critères.";
      listEl.appendChild(empty);
      return;
    }

    for (const order of matching) {
      const slotDef = SLOT_DEFINITIONS.find((s) => s.id === order.slotId);
      const card = document.createElement("article");
      card.className = "order-card";

      const head = document.createElement("div");
      head.className = "order-card__head";

      const code = document.createElement("span");
      code.className = "order-card__code";
      code.textContent = order.id + " · " + (slotDef ? slotDef.label : order.slotId);

      const badge = document.createElement("span");
      badge.className =
        "status-pill " +
        (order.status === "Confirmée"
          ? "status-pill--ok"
          : order.status === "Retirée"
          ? "status-pill--low"
          : "status-pill--empty");
      badge.textContent = order.status;

      head.appendChild(code);
      head.appendChild(badge);

      const list = document.createElement("ul");
      list.className = "order-card__items";
      for (const line of order.items) {
        const li = document.createElement("li");
        li.textContent = line.qty + "× " + line.name;
        list.appendChild(li);
      }

      const foot = document.createElement("div");
      foot.className = "order-card__foot";

      const meta = document.createElement("span");
      meta.textContent =
        "À encaisser : " +
        formatFcfa(order.total) +
        " (" +
        (order.tariff === "staff" ? "Personnel" : "Étudiant") +
        ")";
      foot.appendChild(meta);

      if (order.status === "Confirmée") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-orange";
        btn.style.width = "auto";
        btn.textContent = "Valider le retrait";
        btn.addEventListener("click", () => validatePickup(order.id));
        foot.appendChild(btn);
      }

      card.appendChild(head);
      card.appendChild(list);
      card.appendChild(foot);
      listEl.appendChild(card);
    }
  }

  // -------------------- Écouteurs d'événements --------------------
  function bindEvents() {
    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.nav));
    });

    document.getElementById("detail-back-btn").addEventListener("click", () => navigateTo("menu"));

    document.getElementById("menu-search").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      saveState();
      renderMenuGrid();
    });

    document.querySelectorAll(".filter-pill[data-status-filter]").forEach((btn) => {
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

    // Carrousel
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

    // Commande
    document.getElementById("confirm-order-btn").addEventListener("click", confirmOrder);

    // Onglets Cafétéria
    document.querySelectorAll("[data-cafe-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cafeTab = btn.dataset.cafeTab;
        clearFeedback();
        saveState();
        render();
      });
    });

    // Publication plat
    document.getElementById("publish-dish-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("dish-name").value.trim();
      const desc = document.getElementById("dish-desc").value.trim();
      const priceStudent = parseInt(document.getElementById("dish-price-student").value, 10);
      const priceStaff = parseInt(document.getElementById("dish-price-staff").value, 10);
      const stock = parseInt(document.getElementById("dish-stock").value, 10);
      const image = document.getElementById("dish-image").value;

      if (!name || Number.isNaN(priceStudent) || priceStudent <= 0 || Number.isNaN(priceStaff) || priceStaff <= 0 || Number.isNaN(stock) || stock < 0) {
        showFeedback("error", "Veuillez saisir un nom, des prix FCFA positifs et une quantité valide (≥ 0).");
        return;
      }

      const allergens = Array.from(
        document.querySelectorAll('#publish-dish-form input[name="allergen"]:checked')
      ).map((cb) => cb.value);

      state.menu.unshift({
        id: "dish-" + state.nextDishSeq,
        name,
        description: desc || "Préparé le matin à la cafétéria IFRI.",
        priceStudent,
        priceStaff,
        stock,
        allergens,
        image,
        featured: false
      });
      state.nextDishSeq += 1;

      e.target.reset();
      document.getElementById("dish-stock").value = "20";
      saveState();
      showFeedback("info", "Le plat « " + name + " » a été publié au menu du jour (" + stock + " portions).");
      render();
    });

    // Filtres cuisine
    document.getElementById("kitchen-slot-select").addEventListener("change", (e) => {
      state.kitchenSlotFilter = e.target.value;
      saveState();
      renderKitchen();
    });
    document.getElementById("kitchen-status-filter").addEventListener("change", renderKitchen);
    document.getElementById("kitchen-search").addEventListener("input", renderKitchen);

    // Heure simulée & Reset démo
    document.getElementById("simulated-time").addEventListener("change", (e) => {
      state.simulatedTime = e.target.value;
      clearFeedback();
      saveState();
      render();
    });
    document.getElementById("reset-demo-btn").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      saveState();
      showFeedback("info", "Données de démonstration réinitialisées.");
      render();
    });
  }

  bindEvents();
  render();
})();
