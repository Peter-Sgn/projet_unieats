/**
 * UniEats — Logique applicative sans serveur (localStorage)
 * Architecture simple en 4 blocs :
 * 1. Données initiales & constantes métier (créneaux 15 min, plafond 40, délai 30 min)
 * 2. Gestion d'état et persistance navigateur (loadState / saveState)
 * 3. Règles métier pures (tarifs, stocks, créneaux, annulation)
 * 4. Rendu DOM et écouteurs d'événements
 */

(function () {
  "use strict";

  const STORAGE_KEY = "unieats_prototype_v1";
  const MAX_ORDERS_PER_SLOT = 40;
  const CANCEL_DEADLINE_MINUTES = 30;

  // Les 10 créneaux de 15 min entre 11h30 et 14h00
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

  // Jeu de données initial (menu du matin + quelques commandes de démo)
  function createInitialState() {
    return {
      space: "client", // "client" | "cafeteria"
      clientTab: "menu", // "menu" | "cart" | "confirmation" | "orders"
      cafeTab: "menu-admin", // "menu-admin" | "kitchen-orders"
      tariff: "student", // "student" | "staff"
      categoryFilter: "all",
      simulatedTime: "11:00",
      selectedSlotId: "12:15",
      lastConfirmedOrderId: null,
      kitchenSlotFilter: "12:15",
      nextDishSeq: 7,
      nextOrderSeq: 103,
      menu: [
        {
          id: "dish-1",
          name: "Bol Poulet Teriyaki & Riz",
          category: "Plat chaud",
          description: "Riz vinaigré tiède, poulet grillé sauce teriyaki, légumes croquants.",
          priceStudent: 5.5,
          priceStaff: 7.2,
          stock: 14,
          allergens: ["Soja", "Sésame", "Gluten"]
        },
        {
          id: "dish-2",
          name: "Lasagnes Végétariennes",
          category: "Plat chaud",
          description: "Courgettes, aubergines rôties, sauce tomate basilic et béchamel.",
          priceStudent: 5.2,
          priceStaff: 6.9,
          stock: 0, // Plat épuisé par défaut pour démontrer l'état d'erreur
          allergens: ["Gluten", "Lactose"]
        },
        {
          id: "dish-3",
          name: "Pâtes Pesto & Poulet Rôti",
          category: "Plat chaud",
          description: "Penne al dente, pesto vert maison, copeaux de fromage.",
          priceStudent: 4.9,
          priceStaff: 6.5,
          stock: 9,
          allergens: ["Gluten", "Lactose", "Fruits à coque"]
        },
        {
          id: "dish-4",
          name: "Sandwich Club Poulet Crudités",
          category: "Sandwich & Salade",
          description: "Pain complet, filet de poulet, salade, tomate, sauce légère.",
          priceStudent: 3.8,
          priceStaff: 4.9,
          stock: 18,
          allergens: ["Gluten", "Œufs"]
        },
        {
          id: "dish-5",
          name: "Salade Thaï Nouilles & Cacahuètes",
          category: "Sandwich & Salade",
          description: "Nouilles de riz, chou rouge, carottes, coriandre, éclats de cacahuètes.",
          priceStudent: 4.6,
          priceStaff: 5.9,
          stock: 6,
          allergens: ["Arachides", "Soja"]
        },
        {
          id: "dish-6",
          name: "Salade de Fruits Frais & Menthe",
          category: "Dessert & Boisson",
          description: "Pomme, ananas, kiwi et orange préparés le matin.",
          priceStudent: 2.2,
          priceStaff: 2.8,
          stock: 22,
          allergens: []
        }
      ],
      cart: [], // [{ dishId, qty }]
      orders: [
        {
          id: "UE-101",
          slotId: "12:15",
          tariff: "student",
          items: [
            { dishId: "dish-1", name: "Bol Poulet Teriyaki & Riz", qty: 1, unitPrice: 5.5 }
          ],
          total: 5.5,
          status: "Confirmée",
          createdAtTime: "10:45"
        },
        {
          id: "UE-102",
          slotId: "12:30",
          tariff: "staff",
          items: [
            { dishId: "dish-4", name: "Sandwich Club Poulet Crudités", qty: 1, unitPrice: 4.9 },
            { dishId: "dish-6", name: "Salade de Fruits Frais & Menthe", qty: 1, unitPrice: 2.8 }
          ],
          total: 7.7,
          status: "Confirmée",
          createdAtTime: "10:52"
        }
      ]
    };
  }

  // -------------------- 2. Persistance localStorage --------------------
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
      // Silencieux si le stockage privé du navigateur est bloqué
    }
  }

  let state = loadState();

  // -------------------- 3. Règles métier pures --------------------
  function parseTimeToMinutes(hhmm) {
    const parts = String(hhmm).split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
  }

  function formatEuro(amount) {
    return Number(amount).toFixed(2).replace(".", ",") + " €";
  }

  function getDishById(dishId) {
    return state.menu.find((d) => d.id === dishId) || null;
  }

  function getDishPrice(dish, tariff = state.tariff) {
    return tariff === "staff" ? dish.priceStaff : dish.priceStudent;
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

  // Calcule l'occupation réelle d'un créneau : réservations de base + commandes actives créées
  function getSlotOccupancy(slotId) {
    const def = SLOT_DEFINITIONS.find((s) => s.id === slotId);
    if (!def) return MAX_ORDERS_PER_SLOT;
    const activeOrdersCount = state.orders.filter(
      (o) => o.slotId === slotId && o.status !== "Annulée"
    ).length;
    return Math.min(MAX_ORDERS_PER_SLOT, def.baseReserved + activeOrdersCount);
  }

  function getSlotRemaining(slotId) {
    return Math.max(0, MAX_ORDERS_PER_SLOT - getSlotOccupancy(slotId));
  }

  function isSlotPast(slotDef) {
    const nowMin = parseTimeToMinutes(state.simulatedTime);
    return nowMin >= slotDef.startMinutes;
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

  // -------------------- Actions métier --------------------
  function showFeedback(type, message) {
    const banner = document.getElementById("feedback-banner");
    banner.className = "feedback-banner " + (type === "error" ? "is-error" : "is-success");
    banner.hidden = false;
    banner.innerHTML = "";

    const textSpan = document.createElement("span");
    textSpan.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "feedback-close";
    closeBtn.setAttribute("aria-label", "Fermer le message");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", clearFeedback);

    banner.appendChild(textSpan);
    banner.appendChild(closeBtn);
    banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function clearFeedback() {
    const banner = document.getElementById("feedback-banner");
    banner.hidden = true;
    banner.textContent = "";
  }

  function addToCart(dishId) {
    const dish = getDishById(dishId);
    if (!dish) return;

    if (dish.stock <= 0) {
      showFeedback("error", "Impossible d’ajouter « " + dish.name + " » : ce plat est épuisé (stock à 0).");
      return;
    }

    const currentQty = getCartQty(dishId);
    if (currentQty >= dish.stock) {
      showFeedback(
        "error",
        "Stock maximal atteint pour « " + dish.name + " » (" + dish.stock + " disponible(s))."
      );
      return;
    }

    const existing = state.cart.find((item) => item.dishId === dishId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ dishId, qty: 1 });
    }
    saveState();
    clearFeedback();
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
        "Le créneau " + slotDef.label + " est complet (40/40 commandes). Veuillez choisir un autre horaire."
      );
      return;
    }

    if (isSlotPast(slotDef)) {
      showFeedback(
        "error",
        "Le créneau " + slotDef.label + " est déjà commencé à " + state.simulatedTime + ". Choisissez un créneau ultérieur."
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
      showFeedback("error", "Votre panier est vide. Ajoutez au moins un plat avant de confirmer.");
      return;
    }

    // Vérifier que les stocks sont toujours suffisants
    for (const item of state.cart) {
      const dish = getDishById(item.dishId);
      if (!dish || dish.stock <= 0) {
        showFeedback(
          "error",
          "Le plat « " + (dish ? dish.name : item.dishId) + " » est désormais épuisé. Retirez-le du panier."
        );
        return;
      }
      if (item.qty > dish.stock) {
        showFeedback(
          "error",
          "Stock insuffisant pour « " + dish.name + " » (" + dish.stock + " restant(s)). Ajustez votre panier."
        );
        return;
      }
    }

    const slotDef = SLOT_DEFINITIONS.find((s) => s.id === state.selectedSlotId);
    if (!slotDef) {
      showFeedback("error", "Veuillez sélectionner un créneau de retrait entre 11h30 et 14h00.");
      return;
    }
    if (getSlotRemaining(slotDef.id) <= 0) {
      showFeedback(
        "error",
        "Le créneau " + slotDef.label + " est complet (40/40 commandes). Veuillez en choisir un autre."
      );
      return;
    }
    if (isSlotPast(slotDef)) {
      showFeedback(
        "error",
        "Le créneau " + slotDef.label + " est dépassé à " + state.simulatedTime + ". Veuillez en choisir un autre."
      );
      return;
    }

    // Décrémenter les stocks et enregistrer la commande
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
    state.clientTab = "confirmation";
    state.kitchenSlotFilter = slotDef.id;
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
    // Remettre les plats annulés en stock
    for (const line of order.items) {
      const dish = getDishById(line.dishId);
      if (dish) {
        dish.stock += line.qty;
      }
    }
    saveState();
    showFeedback("success", "Commande " + order.id + " annulée. Les plats et la place du créneau ont été libérés.");
    render();
  }

  function validatePickup(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order || order.status !== "Confirmée") return;
    order.status = "Retirée";
    saveState();
    showFeedback("success", "Retrait validé pour la commande " + order.id + ".");
    render();
  }

  function adjustDishStock(dishId, deltaOrZero) {
    const dish = getDishById(dishId);
    if (!dish) return;
    if (deltaOrZero === 0) {
      dish.stock = 0;
    } else {
      dish.stock = Math.max(0, dish.stock + deltaOrZero);
    }
    saveState();
    clearFeedback();
    render();
  }

  // -------------------- 4. Rendu DOM --------------------
  function render() {
    // Contrôles démo
    document.getElementById("simulated-time").value = state.simulatedTime;
    document.getElementById("cart-current-time").textContent = state.simulatedTime;

    // Bascule d'espace Client / Cafétéria
    const isClient = state.space === "client";
    document.getElementById("client-space").hidden = !isClient;
    document.getElementById("cafeteria-space").hidden = isClient;
    document.querySelectorAll(".space-btn").forEach((btn) => {
      const active = btn.dataset.space === state.space;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // Badges compteurs
    document.getElementById("cart-badge").textContent = String(getCartTotalCount());
    const activeClientOrders = state.orders.filter((o) => o.status === "Confirmée").length;
    document.getElementById("orders-badge").textContent = String(activeClientOrders);

    // Tarif
    document.querySelectorAll(".tariff-btn").forEach((btn) => {
      const active = btn.dataset.tariff === state.tariff;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // Onglets Client
    document.querySelectorAll("[data-client-tab]").forEach((btn) => {
      const active = btn.dataset.clientTab === state.clientTab;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    document.getElementById("tab-client-menu").hidden = state.clientTab !== "menu";
    document.getElementById("tab-client-cart").hidden = state.clientTab !== "cart";
    document.getElementById("tab-client-confirmation").hidden = state.clientTab !== "confirmation";
    document.getElementById("tab-client-orders").hidden = state.clientTab !== "orders";

    // Onglets Cafétéria
    document.querySelectorAll("[data-cafe-tab]").forEach((btn) => {
      const active = btn.dataset.cafeTab === state.cafeTab;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    document.getElementById("tab-cafe-menu-admin").hidden = state.cafeTab !== "menu-admin";
    document.getElementById("tab-cafe-kitchen-orders").hidden = state.cafeTab !== "kitchen-orders";

    // Filtres catégorie
    document.querySelectorAll(".filter-chip").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.category === state.categoryFilter);
    });

    renderMenu();
    renderCart();
    renderConfirmation();
    renderClientOrders();
    renderAdminMenu();
    renderKitchen();
  }

  function renderMenu() {
    const container = document.getElementById("menu-list");
    container.innerHTML = "";

    const dishes = state.menu.filter(
      (d) => state.categoryFilter === "all" || d.category === state.categoryFilter
    );

    if (dishes.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Aucun plat dans cette catégorie pour aujourd'hui.";
      container.appendChild(empty);
      return;
    }

    for (const dish of dishes) {
      const card = document.createElement("article");
      const soldOut = dish.stock <= 0;
      card.className = "dish-card" + (soldOut ? " is-sold-out" : "");

      const topBlock = document.createElement("div");
      const head = document.createElement("div");
      head.className = "dish-card__top";

      const titleWrap = document.createElement("div");
      const cat = document.createElement("span");
      cat.className = "dish-card__category";
      cat.textContent = dish.category;

      const title = document.createElement("h3");
      title.className = "dish-card__title";
      title.textContent = dish.name;

      titleWrap.appendChild(cat);
      titleWrap.appendChild(title);

      const price = document.createElement("span");
      price.className = "dish-card__price";
      price.textContent = formatEuro(getDishPrice(dish));

      head.appendChild(titleWrap);
      head.appendChild(price);
      topBlock.appendChild(head);

      if (dish.description) {
        const desc = document.createElement("p");
        desc.className = "dish-card__desc";
        desc.textContent = dish.description;
        topBlock.appendChild(desc);
      }

      // Allergènes toujours visibles sur la fiche
      const allergenList = document.createElement("div");
      allergenList.className = "allergen-list";
      if (dish.allergens && dish.allergens.length > 0) {
        for (const alg of dish.allergens) {
          const badge = document.createElement("span");
          badge.className = "allergen-badge";
          badge.textContent = "Allergène : " + alg;
          allergenList.appendChild(badge);
        }
      } else {
        const noneBadge = document.createElement("span");
        noneBadge.className = "allergen-badge allergen-badge--none";
        noneBadge.textContent = "Sans allergène déclaré";
        allergenList.appendChild(noneBadge);
      }
      topBlock.appendChild(allergenList);

      // Pied de carte : stock + bouton d'ajout
      const bottom = document.createElement("div");
      bottom.className = "dish-card__bottom";

      const stockPill = document.createElement("span");
      if (soldOut) {
        stockPill.className = "stock-pill is-empty";
        stockPill.textContent = "Épuisé";
      } else if (dish.stock <= 5) {
        stockPill.className = "stock-pill is-low";
        stockPill.textContent = dish.stock + " restant" + (dish.stock > 1 ? "s" : "");
      } else {
        stockPill.className = "stock-pill";
        stockPill.textContent = dish.stock + " disponibles";
      }
      bottom.appendChild(stockPill);

      const inCart = getCartQty(dish.id);
      if (soldOut) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-primary";
        btn.setAttribute("aria-disabled", "true");
        btn.textContent = "Épuisé";
        btn.addEventListener("click", () => addToCart(dish.id));
        bottom.appendChild(btn);
      } else if (inCart > 0) {
        const ctrl = document.createElement("div");
        ctrl.className = "qty-control";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "qty-btn";
        minusBtn.setAttribute("aria-label", "Retirer une portion de " + dish.name);
        minusBtn.textContent = "−";
        minusBtn.addEventListener("click", () => updateCartQty(dish.id, -1));

        const qtySpan = document.createElement("span");
        qtySpan.className = "qty-value";
        qtySpan.textContent = String(inCart);

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "qty-btn";
        plusBtn.setAttribute("aria-label", "Ajouter une portion de " + dish.name);
        if (inCart >= dish.stock) plusBtn.setAttribute("aria-disabled", "true");
        plusBtn.textContent = "+";
        plusBtn.addEventListener("click", () => updateCartQty(dish.id, 1));

        ctrl.appendChild(minusBtn);
        ctrl.appendChild(qtySpan);
        ctrl.appendChild(plusBtn);
        bottom.appendChild(ctrl);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-primary";
        btn.textContent = "+ Ajouter";
        btn.addEventListener("click", () => addToCart(dish.id));
        bottom.appendChild(btn);
      }

      card.appendChild(topBlock);
      card.appendChild(bottom);
      container.appendChild(card);
    }
  }

  function renderCart() {
    const itemsContainer = document.getElementById("cart-items-container");
    itemsContainer.innerHTML = "";

    if (state.cart.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Votre panier est vide. Ajoutez des plats depuis le menu du jour.";
      itemsContainer.appendChild(empty);
    } else {
      for (const item of state.cart) {
        const dish = getDishById(item.dishId);
        if (!dish) continue;

        const row = document.createElement("div");
        row.className = "cart-row";

        const info = document.createElement("div");
        info.className = "cart-row__info";
        const nameEl = document.createElement("div");
        nameEl.className = "cart-row__name";
        nameEl.textContent = dish.name;

        const metaEl = document.createElement("div");
        metaEl.className = "cart-row__meta";
        const unit = getDishPrice(dish);
        metaEl.textContent = formatEuro(unit) + " × " + item.qty + " = " + formatEuro(unit * item.qty);

        info.appendChild(nameEl);
        info.appendChild(metaEl);

        const ctrl = document.createElement("div");
        ctrl.className = "qty-control";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "qty-btn";
        minusBtn.setAttribute("aria-label", "Diminuer " + dish.name);
        minusBtn.textContent = "−";
        minusBtn.addEventListener("click", () => updateCartQty(dish.id, -1));

        const qtySpan = document.createElement("span");
        qtySpan.className = "qty-value";
        qtySpan.textContent = String(item.qty);

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "qty-btn";
        plusBtn.setAttribute("aria-label", "Augmenter " + dish.name);
        if (item.qty >= dish.stock) plusBtn.setAttribute("aria-disabled", "true");
        plusBtn.textContent = "+";
        plusBtn.addEventListener("click", () => updateCartQty(dish.id, 1));

        ctrl.appendChild(minusBtn);
        ctrl.appendChild(qtySpan);
        ctrl.appendChild(plusBtn);

        row.appendChild(info);
        row.appendChild(ctrl);
        itemsContainer.appendChild(row);
      }
    }

    // Créneaux 11h30 -> 14h00
    const slotsGrid = document.getElementById("slots-grid");
    slotsGrid.innerHTML = "";

    for (const slotDef of SLOT_DEFINITIONS) {
      const remaining = getSlotRemaining(slotDef.id);
      const isFull = remaining <= 0;
      const past = isSlotPast(slotDef);
      const selected = state.selectedSlotId === slotDef.id && !isFull && !past;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot-btn";
      if (selected) btn.classList.add("is-selected");
      if (isFull) btn.classList.add("is-full");
      if (past) btn.classList.add("is-past");

      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(selected));
      if (isFull || past) btn.setAttribute("aria-disabled", "true");

      const timeSpan = document.createElement("span");
      timeSpan.className = "slot-btn__time";
      timeSpan.textContent = slotDef.label;

      const placesSpan = document.createElement("span");
      placesSpan.className = "slot-btn__places";
      if (isFull) {
        placesSpan.textContent = "Complet (0/40)";
      } else if (past) {
        placesSpan.textContent = "Créneau passé";
      } else {
        placesSpan.textContent = remaining + " place" + (remaining > 1 ? "s" : "") + " restante" + (remaining > 1 ? "s" : "");
      }

      btn.appendChild(timeSpan);
      btn.appendChild(placesSpan);
      btn.addEventListener("click", () => selectSlot(slotDef.id));
      slotsGrid.appendChild(btn);
    }

    document.getElementById("summary-tariff-label").textContent =
      state.tariff === "staff" ? "Tarif Personnel" : "Tarif Étudiant";
    document.getElementById("cart-total-price").textContent = formatEuro(getCartTotalPrice());
  }

  function renderConfirmation() {
    const card = document.getElementById("confirmation-card");
    card.innerHTML = "";

    const order = state.orders.find((o) => o.id === state.lastConfirmedOrderId);
    if (!order) return;

    const slotDef = SLOT_DEFINITIONS.find((s) => s.id === order.slotId);
    const title = document.createElement("h2");
    title.className = "panel-title";
    title.textContent = "Commande confirmée !";

    const subtitle = document.createElement("p");
    subtitle.className = "panel-desc";
    subtitle.textContent = "Présentez ce numéro au comptoir de retrait sur votre créneau.";

    const numberBox = document.createElement("div");
    numberBox.className = "confirm-number";
    numberBox.textContent = order.id;

    const slotInfo = document.createElement("p");
    slotInfo.innerHTML =
      "Créneau de retrait : <strong>" + (slotDef ? slotDef.label : order.slotId) + "</strong> · Total : <strong>" + formatEuro(order.total) + "</strong>";

    const list = document.createElement("ul");
    list.className = "order-items-list";
    list.style.textAlign = "left";
    for (const line of order.items) {
      const li = document.createElement("li");
      li.textContent = line.qty + "× " + line.name + " (" + formatEuro(line.unitPrice * line.qty) + ")";
      list.appendChild(li);
    }

    const note = document.createElement("div");
    note.className = "confirm-note";
    note.textContent = "Paiement au comptoir lors du retrait (Version 1)";

    const actions = document.createElement("div");
    actions.className = "confirm-actions";

    const toOrdersBtn = document.createElement("button");
    toOrdersBtn.type = "button";
    toOrdersBtn.className = "btn-primary";
    toOrdersBtn.textContent = "Voir mes commandes";
    toOrdersBtn.addEventListener("click", () => {
      state.clientTab = "orders";
      saveState();
      render();
    });

    const toMenuBtn = document.createElement("button");
    toMenuBtn.type = "button";
    toMenuBtn.className = "btn-secondary";
    toMenuBtn.textContent = "Retour au menu";
    toMenuBtn.addEventListener("click", () => {
      state.clientTab = "menu";
      saveState();
      render();
    });

    actions.appendChild(toOrdersBtn);
    actions.appendChild(toMenuBtn);

    card.appendChild(title);
    card.appendChild(subtitle);
    card.appendChild(numberBox);
    card.appendChild(slotInfo);
    card.appendChild(list);
    card.appendChild(note);
    card.appendChild(actions);
  }

  function renderClientOrders() {
    const container = document.getElementById("client-orders-list");
    container.innerHTML = "";

    if (state.orders.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Aucune commande enregistrée pour l'instant.";
      container.appendChild(empty);
      return;
    }

    for (const order of state.orders) {
      const slotDef = SLOT_DEFINITIONS.find((s) => s.id === order.slotId);
      const card = document.createElement("article");
      card.className = "order-card";

      const head = document.createElement("div");
      head.className = "order-card__head";

      const code = document.createElement("span");
      code.className = "order-code";
      code.textContent = order.id + " · " + (slotDef ? slotDef.label : order.slotId);

      const badge = document.createElement("span");
      badge.className =
        "status-badge " +
        (order.status === "Confirmée"
          ? "status-badge--confirmed"
          : order.status === "Retirée"
          ? "status-badge--picked"
          : "status-badge--cancelled");
      badge.textContent = order.status;

      head.appendChild(code);
      head.appendChild(badge);

      const list = document.createElement("ul");
      list.className = "order-items-list";
      for (const line of order.items) {
        const li = document.createElement("li");
        li.textContent = line.qty + "× " + line.name + " — " + formatEuro(line.unitPrice * line.qty);
        list.appendChild(li);
      }

      const foot = document.createElement("div");
      foot.className = "order-card__foot";

      const totalInfo = document.createElement("span");
      totalInfo.innerHTML =
        "<strong>" +
        formatEuro(order.total) +
        "</strong> · " +
        (order.tariff === "staff" ? "Tarif Personnel" : "Tarif Étudiant") +
        " · Paiement comptoir";

      foot.appendChild(totalInfo);

      if (order.status === "Confirmée") {
        const cancelCheck = canCancelOrder(order);
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn-danger-outline";
        cancelBtn.textContent = "Annuler la commande";
        if (!cancelCheck.ok) {
          cancelBtn.setAttribute("aria-disabled", "true");
        }
        cancelBtn.addEventListener("click", () => cancelOrder(order.id));
        foot.appendChild(cancelBtn);
      }

      card.appendChild(head);
      card.appendChild(list);
      card.appendChild(foot);
      container.appendChild(card);
    }
  }

  function renderAdminMenu() {
    const container = document.getElementById("admin-menu-list");
    container.innerHTML = "";

    for (const dish of state.menu) {
      const row = document.createElement("div");
      row.className = "admin-stock-row";

      const info = document.createElement("div");
      const name = document.createElement("div");
      name.className = "cart-row__name";
      name.textContent = dish.name;

      const meta = document.createElement("div");
      meta.className = "cart-row__meta";
      meta.textContent =
        "Étudiant : " +
        formatEuro(dish.priceStudent) +
        " · Personnel : " +
        formatEuro(dish.priceStaff) +
        (dish.allergens.length ? " · Allergènes : " + dish.allergens.join(", ") : "");

      info.appendChild(name);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "qty-control";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "qty-btn";
      minusBtn.setAttribute("aria-label", "Diminuer le stock de " + dish.name);
      minusBtn.textContent = "−";
      minusBtn.addEventListener("click", () => adjustDishStock(dish.id, -1));

      const qtySpan = document.createElement("span");
      qtySpan.className = "qty-value";
      qtySpan.textContent = String(dish.stock);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "qty-btn";
      plusBtn.setAttribute("aria-label", "Augmenter le stock de " + dish.name);
      plusBtn.textContent = "+";
      plusBtn.addEventListener("click", () => adjustDishStock(dish.id, 1));

      const zeroBtn = document.createElement("button");
      zeroBtn.type = "button";
      zeroBtn.className = "btn-danger-outline";
      zeroBtn.textContent = "Épuiser (0)";
      zeroBtn.addEventListener("click", () => adjustDishStock(dish.id, 0));

      actions.appendChild(minusBtn);
      actions.appendChild(qtySpan);
      actions.appendChild(plusBtn);
      actions.appendChild(zeroBtn);

      row.appendChild(info);
      row.appendChild(actions);
      container.appendChild(row);
    }
  }

  function renderKitchen() {
    const slotSelect = document.getElementById("kitchen-slot-select");
    const statusFilter = document.getElementById("kitchen-status-filter").value;
    const searchQuery = document.getElementById("kitchen-search").value.trim().toLowerCase();

    // Remplir la liste déroulante des créneaux avec compteurs à jour
    slotSelect.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = "Tous les créneaux";
    slotSelect.appendChild(allOpt);

    for (const slotDef of SLOT_DEFINITIONS) {
      const occ = getSlotOccupancy(slotDef.id);
      const opt = document.createElement("option");
      opt.value = slotDef.id;
      opt.textContent = slotDef.label + " (" + occ + "/" + MAX_ORDERS_PER_SLOT + ")";
      slotSelect.appendChild(opt);
    }
    slotSelect.value = state.kitchenSlotFilter;

    // Filtrer les commandes visibles
    const matchingOrders = state.orders.filter((order) => {
      if (state.kitchenSlotFilter !== "all" && order.slotId !== state.kitchenSlotFilter) return false;
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (searchQuery && !order.id.toLowerCase().includes(searchQuery)) return false;
      return true;
    });

    // Résumé cuisine : quantités cumulées à préparer sur les commandes confirmées du filtre
    const summaryEl = document.getElementById("kitchen-summary");
    summaryEl.innerHTML = "";
    const summaryTitle = document.createElement("h2");
    summaryTitle.className = "panel-title";
    summaryTitle.textContent =
      state.kitchenSlotFilter === "all"
        ? "À préparer — Tous créneaux"
        : "À préparer — Créneau " + state.kitchenSlotFilter;
    summaryEl.appendChild(summaryTitle);

    const prepMap = {};
    for (const order of matchingOrders) {
      if (order.status !== "Confirmée") continue;
      for (const line of order.items) {
        prepMap[line.name] = (prepMap[line.name] || 0) + line.qty;
      }
    }

    const prepEntries = Object.entries(prepMap);
    if (prepEntries.length === 0) {
      const p = document.createElement("p");
      p.className = "panel-desc";
      p.textContent = "Aucun plat en attente de préparation sur ce filtre.";
      summaryEl.appendChild(p);
    } else {
      const chips = document.createElement("div");
      chips.className = "prep-chips";
      for (const [dishName, qty] of prepEntries) {
        const chip = document.createElement("span");
        chip.className = "prep-chip";
        chip.textContent = qty + "× " + dishName;
        chips.appendChild(chip);
      }
      summaryEl.appendChild(chips);
    }

    // Liste détaillée des commandes
    const listEl = document.getElementById("kitchen-orders-list");
    listEl.innerHTML = "";

    if (matchingOrders.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Aucune commande enregistrée sur ce créneau pour ces critères.";
      listEl.appendChild(empty);
      return;
    }

    for (const order of matchingOrders) {
      const slotDef = SLOT_DEFINITIONS.find((s) => s.id === order.slotId);
      const card = document.createElement("article");
      card.className = "order-card";

      const head = document.createElement("div");
      head.className = "order-card__head";

      const code = document.createElement("span");
      code.className = "order-code";
      code.textContent = order.id + " · " + (slotDef ? slotDef.label : order.slotId);

      const badge = document.createElement("span");
      badge.className =
        "status-badge " +
        (order.status === "Confirmée"
          ? "status-badge--confirmed"
          : order.status === "Retirée"
          ? "status-badge--picked"
          : "status-badge--cancelled");
      badge.textContent = order.status;

      head.appendChild(code);
      head.appendChild(badge);

      const list = document.createElement("ul");
      list.className = "order-items-list";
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
        formatEuro(order.total) +
        " (" +
        (order.tariff === "staff" ? "Personnel" : "Étudiant") +
        ")";
      foot.appendChild(meta);

      if (order.status === "Confirmée") {
        const pickupBtn = document.createElement("button");
        pickupBtn.type = "button";
        pickupBtn.className = "btn-primary";
        pickupBtn.textContent = "Valider le retrait";
        pickupBtn.addEventListener("click", () => validatePickup(order.id));
        foot.appendChild(pickupBtn);
      }

      card.appendChild(head);
      card.appendChild(list);
      card.appendChild(foot);
      listEl.appendChild(card);
    }
  }

  // -------------------- Écouteurs globaux --------------------
  function bindEvents() {
    // Bascule Client / Cafétéria
    document.querySelectorAll(".space-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.space = btn.dataset.space;
        clearFeedback();
        saveState();
        render();
      });
    });

    // Onglets Client
    document.querySelectorAll("[data-client-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.clientTab = btn.dataset.clientTab;
        clearFeedback();
        saveState();
        render();
      });
    });

    // Onglets Cafétéria
    document.querySelectorAll("[data-cafe-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cafeTab = btn.dataset.cafeTab;
        clearFeedback();
        saveState();
        render();
      });
    });

    // Tarif Étudiant / Personnel
    document.querySelectorAll(".tariff-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tariff = btn.dataset.tariff;
        saveState();
        render();
      });
    });

    // Filtre catégorie
    document.querySelectorAll(".filter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.categoryFilter = btn.dataset.category;
        saveState();
        renderMenu();
        document.querySelectorAll(".filter-chip").forEach((c) => {
          c.classList.toggle("is-active", c.dataset.category === state.categoryFilter);
        });
      });
    });

    // Heure simulée
    document.getElementById("simulated-time").addEventListener("change", (e) => {
      state.simulatedTime = e.target.value;
      clearFeedback();
      saveState();
      render();
    });

    // Réinitialisation démo
    document.getElementById("reset-demo-btn").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      saveState();
      showFeedback("success", "Données de démonstration réinitialisées.");
      render();
    });

    // Confirmer commande
    document.getElementById("confirm-order-btn").addEventListener("click", confirmOrder);

    // Publication d'un plat (Cafétéria)
    document.getElementById("publish-dish-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("dish-name");
      const categoryInput = document.getElementById("dish-category");
      const descInput = document.getElementById("dish-desc");
      const priceStudentInput = document.getElementById("dish-price-student");
      const priceStaffInput = document.getElementById("dish-price-staff");
      const stockInput = document.getElementById("dish-stock");

      const name = nameInput.value.trim();
      const priceStudent = parseFloat(priceStudentInput.value);
      const priceStaff = parseFloat(priceStaffInput.value);
      const stock = parseInt(stockInput.value, 10);

      if (!name || Number.isNaN(priceStudent) || priceStudent <= 0 || Number.isNaN(priceStaff) || priceStaff <= 0 || Number.isNaN(stock) || stock < 0) {
        showFeedback("error", "Veuillez renseigner un nom, des prix positifs et une quantité valide (≥ 0).");
        return;
      }

      const allergens = Array.from(
        document.querySelectorAll('#publish-dish-form input[name="allergen"]:checked')
      ).map((cb) => cb.value);

      state.menu.unshift({
        id: "dish-" + state.nextDishSeq,
        name,
        category: categoryInput.value,
        description: descInput.value.trim(),
        priceStudent,
        priceStaff,
        stock,
        allergens
      });
      state.nextDishSeq += 1;

      e.target.reset();
      stockInput.value = "20";
      saveState();
      showFeedback("success", "Le plat « " + name + " » a été publié au menu du jour (" + stock + " portions).");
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
  }

  bindEvents();
  render();
})();

