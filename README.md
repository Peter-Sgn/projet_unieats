# UniEats — Prototype Cliquable (TP Scrum INF1327)

Application web **mobile-first**, sans serveur, destinée à supprimer la file d’attente du déjeuner à la cafétéria universitaire avant la rentrée.

## Livrables du dépôt
- [dossier.md](dossier.md) : Dossier Scrum complet (Vision Geoffrey Moore, Product Goal, Story Map, 22 User Stories, critères d’acceptation Gherkin, DoR/DoD, Sprint Planning à 15 pts, plan sur 3 journées, modèles vierges à remplir, script de Sprint Review de 7 min).
- [index.html](index.html), [styles.css](styles.css), [app.js](app.js) : Prototype cliquable autonome (HTML/CSS/JS pur + `localStorage`).

## Lancer le prototype
Ouvrir directement `index.html` dans un navigateur (Chrome, Edge, Firefox) — aucun serveur ni installation requise.

## Architecture simple du code (pour la soutenance)
Le code JavaScript (`app.js`) est structuré en 4 blocs faciles à présenter :
1. **Constantes & données initiales** : les 10 créneaux de 15 min (`11h30` à `14h00`, plafond `MAX_ORDERS_PER_SLOT = 40`), le délai d’annulation (`CANCEL_DEADLINE_MINUTES = 30`) et le menu de départ (`createInitialState()`).
2. **Persistance navigateur (`loadState` / `saveState`)** : toutes les actions (ajout au panier, nouvelle commande, annulation, publication de plat, validation du retrait) sont sauvegardées dans `localStorage` sous la clé `unieats_prototype_v1`. Le bouton **« Réinitialiser la démo »** restaure l’état initial.
3. **Règles métier pures** :
   - `getDishPrice` : adapte le prix selon le profil actif (`Étudiant` ou `Personnel`).
   - `getSlotOccupancy` / `getSlotRemaining` : calcule les places restantes sur 40 (réservations existantes + commandes actives non annulées).
   - `canCancelOrder` : compare l’heure simulée au début du créneau et refuse sous `30` minutes.
4. **Rendu DOM (`render`)** : met à jour la vue **Client** (Menu, Panier/Créneaux, Confirmation, Mes commandes) et la vue **Cafétéria** (Publication/Stocks, Commandes par créneau et validation du retrait).

