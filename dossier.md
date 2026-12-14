# Dossier Projet Scrum — UniEats (TP INF1327)

> **Contexte** : La cafétéria universitaire subit une saturation critique entre 12 h et 13 h (30 à 45 minutes d’attente, ruptures de plats imprévues, gaspillage alimentaire).  
> **Client / Commanditaire** : M. Kossi (responsable de l’exploitation / commanditaire).  
> **Priorité absolue** : Faire disparaître la file d’attente avant la rentrée universitaire.

---

## 1. Équipe Scrum

> *Consigne : champs laissés vierges à compléter avec les vrais noms des membres de l’équipe.*

| Prénom & Nom | Rôle Scrum | Responsabilités principales | Disponibilité / Remarques |
| :--- | :--- | :--- | :--- |
| `[À compléter]` | **Product Owner (PO)** | Vision produit, gestion et priorisation du Product Backlog, validation des critères d’acceptation avec M. Kossi | `[À compléter]` |
| `[À compléter]` | **Scrum Master (SM)** | Facilitation des cérémonies, respect des timeboxes (25 min / journée, Daily 5 min), levée des obstacles, suivi du processus Scrum | `[À compléter]` |
| `[À compléter]` | **Développeur·se (UX / Front-end)** | Conception mobile-first, accessibilité, intégration HTML/CSS/JS, tests | `[À compléter]` |
| `[À compléter]` | **Développeur·se (Logique / Tests)** | Modèle de données, persistance navigateur, règles métier (créneaux, stocks, annulation), tests fonctionnels | `[À compléter]` |
| `[À compléter]` | **Développeur·se (Optionnel)** | `[À compléter]` | `[À compléter]` |

---

## 2. Vision du produit & Product Goal

### Vision (format de Geoffrey Moore)

- **Pour** les étudiants et les membres du personnel du campus, ainsi que l’équipe de la cafétéria (responsable, cuisiniers et caissiers),
- **Qui** subissent chaque midi entre 12 h et 13 h de longues files d’attente (30 à 45 minutes), des ruptures de plats non anticipées et du gaspillage alimentaire,
- **Notre produit est** **UniEats**, une application web mobile-first de précommande et de retrait rapide pour la cafétéria universitaire,
- **Qui** permet de consulter le menu du jour (prix, stocks en direct, allergènes), réserver un repas sur un créneau de 15 minutes et le retirer sans attendre, tout en donnant à la cuisine une vision claire des commandes par créneau,
- **Contrairement à** la file d’attente physique unique devant le comptoir et à la découverte des ruptures au moment de commander,
- **Notre produit** lisse l’affluence grâce à des créneaux plafonnés (40 commandes par tranche de 15 minutes entre 11 h 30 et 14 h), empêche la commande de plats épuisés et fluidifie le passage au comptoir grâce à un numéro de retrait.

### Product Goal (Objectif Produit mesurable)

> **Supprimer la file d’attente du déjeuner à la cafétéria avant la rentrée universitaire**, en ramenant le temps d’attente au comptoir lors du retrait à **moins de 2 minutes** (contre 30 à 45 minutes actuellement) grâce à la précommande en ligne sur des créneaux de 15 minutes (11 h 30 – 14 h, 40 commandes maximum par créneau) et au pilotage des stocks en temps réel.

**Indicateurs de succès mesurables** :
- **Temps moyen de retrait** au comptoir : **< 2 minutes** aux heures de pointe (12 h – 13 h).
- **Fiabilité des stocks** : **0 commande validée** sur un plat dont le stock est à 0.
- **Lissage de la charge** : **≤ 40 commandes** acceptées par créneau de 15 minutes.
- **Maîtrise des annulations** : **100 % des annulations** bloquées sous le seuil de 30 minutes avant le créneau.

---

## 3. Story Map

Le parcours utilisateur se lit **de gauche à droite**, suivant le cycle chronologique d’une journée de service (publication du matin → commande du client → suivi → préparation et retrait en cafétéria → évolutions futures). La ligne horizontale sépare le **MVP (version de rentrée)** des **itérations ultérieures**.

```text
PARCOURS :  [1. Publier menu] ---> [2. Découvrir menu] ---> [3. Faire panier] ---> [4. Choisir créneau] ---> [5. Confirmer] ---> [6. Suivre / Annuler] ---> [7. Servir en cuisine] ---> [8. Fidélité / Paiement / Stats]
                  (Matin)                (Avant midi)              (Client)               (11h30-14h)            (Comptoir V1)           (Client)               (Cuisinier/Caissier)               (Plus tard)
========================================================================================================================================================================================================================
MVP         | Publier plats &     | Voir menu, prix &      | Ajouter/retirer &    | Créneaux 15 min        | Valider avec n°     | Mes commandes        | Liste des commandes        | (Hors MVP)
(Rentrée)   | quantités du jour   | stock restant          | bloquer si stock = 0 | (max 40) + complet     | unique (comptoir)   | & annulation ≥30 min | par créneau                |
            |                     | Afficher allergènes    |                      |                        |                     |                      | Valider le retrait         |
            |                     | Tarif Étudiant/Perso   |                      |                        |                     |                      |                            |
------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
LIGNE DU MVP  ==========================================================================================================================================================================================================
------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
ITÉRATION 2 | Ajuster stock en    | Filtrer par catégorie  | Sauvegarde panier    | Recommander le         | Récapitulatif       | Notification de      | Statut « En préparation »  | Paiement carte / mobile
& PLUS TARD | direct (réassort)   | ou sans allergène      | local                | créneau le moins plein | grand format / QR   | confirmation         | Recherche par n° commande  | Invendus -50 % fin service
            | Dupliquer menu J-1  | Favoris & profil       |                      |                        |                     |                      |                            | Points de fidélité
            |                     |                        |                      |                        |                     |                      |                            | Statistiques gaspillage
```

### Détail des 8 épopées

| Code | Épopée | Utilisateur principal | Au-dessus de la ligne (MVP) | En dessous de la ligne (Post-MVP) |
| :--- | :--- | :--- | :--- | :--- |
| **E1** | Gestion du menu du jour | Responsable cafétéria | Publier les plats et quantités du matin (`US-01`) | Ajuster les stocks en service (`US-12`), dupliquer un menu (`US-14`) |
| **E2** | Découverte & consultation du menu | Étudiant, Personnel | Consulter le menu et les stocks (`US-02`), allergènes (`US-03`), tarif Étudiant/Personnel (`US-04`) | Filtrer par catégorie/allergène (`US-11`), favoris persistants (`US-22`) |
| **E3** | Constitution du panier | Étudiant, Personnel | Ajouter/modifier les quantités, blocage si stock à 0 (`US-05`) | — |
| **E4** | Planification du retrait (créneaux) | Étudiant, Personnel | Choix créneau 15 min (11h30–14h, max 40), blocage si complet (`US-06`) | Recommandation du créneau le moins chargé (`US-19`) |
| **E5** | Validation de commande & paiement V1 | Étudiant, Personnel | Confirmation avec numéro unique, paiement au comptoir V1 (`US-07`) | Récapitulatif grand format / QR simulé (`US-16`) |
| **E6** | Suivi & annulation de commande | Étudiant, Personnel | Consulter « Mes commandes » (`US-08`), annuler ≥ 30 min avant le créneau (`US-09`) | — |
| **E7** | Préparation & service par créneau | Cuisinier / Caissier | Liste des commandes par créneau et validation du retrait (`US-10`) | Recherche par n° (`US-13`), statut « En préparation » (`US-15`) |
| **E8** | Paiement en ligne, fidélité & anti-gaspillage | Client, M. Kossi | — | Paiement carte/mobile (`US-17`), invendus -50 % (`US-18`), fidélité (`US-20`), stats (`US-21`) |

---

## 4. Product Backlog

> **Story de référence** : **`US-03` (2 points)** — *Afficher les allergènes sur chaque plat*.  
> **Note sur les estimations** : Les points ci-dessous sont une **proposition initiale à confirmer en équipe par Planning Poker** (aucun vote n’est inventé).  
> **Justification de l’ordre du backlog** : Le backlog est ordonné par priorité de valeur pour supprimer la file d’attente avant la rentrée, en livrant d’abord la boucle complète de commande sur créneau et de retrait en cuisine (MVP `Must`), puis le confort de service (`Should`), puis les extensions financières et anti-gaspillage (`Could` / `Won't`).

### Répartition MoSCoW (vérification de l’équilibre)

| Priorité MoSCoW | Nombre de stories | Points totaux | Part de l’effort total |
| :--- | :---: | :---: | :---: |
| **Must** | 10 | 29 pts | **32,2 %** (≤ 60 % respecté) |
| **Should** | 6 | 19 pts | 21,1 % |
| **Could** | 3 | 16 pts | 17,8 % |
| **Won't** | 3 | 26 pts | 28,9 % |
| **Total** | **22** | **90 pts** | **100 %** |

*(Échelle utilisée : `1, 2, 3, 5, 8, 13` — aucune story ≥ 20 points. Toutes les stories respectent les critères INVEST : Indépendantes, Négociables, Créatrices de valeur, Estimables, Suffisamment petites, Testables.)*

### Liste ordonnée des User Stories

| ID | Épopée | User Story (En tant que…, je veux…, afin de…) | Points *(à confirmer)* | MoSCoW | Hypothèses / Notes |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **US-01** | E1 | En tant que **responsable cafétéria**, je veux **publier le menu du jour avec les quantités disponibles pour chaque plat**, afin de **rendre l’offre du matin commandable en ligne sans dépasser les stocks réels**. | 2 | **Must** | Initialisation quotidienne des plats et portions. |
| **US-02** | E2 | En tant qu’**étudiant ou membre du personnel**, je veux **consulter le menu du jour avec les prix et les quantités restantes**, afin de **choisir mon repas rapidement avant de me déplacer**. | 3 | **Must** | Affichage mobile-first lisible. |
| **US-03** | E2 | En tant qu’**étudiant ou membre du personnel**, je veux **voir clairement les allergènes de chaque plat (arachides, gluten, etc.)**, afin de **commander en toute sécurité pour ma santé**. | **2** *(Réf.)* | **Must** | **Story de référence = 2 points**. |
| **US-05** | E3 | En tant qu’**étudiant ou membre du personnel**, je veux **ajouter des plats à mon panier, ajuster les quantités et être bloqué si un plat atteint 0**, afin de **préparer ma commande sans réserver un plat épuisé**. | 3 | **Must** | **À valider avec M. Kossi** : plat à 0 affiché avec badge « Épuisé » vs masqué de la liste. |
| **US-06** | E4 | En tant qu’**étudiant ou membre du personnel**, je veux **choisir un créneau de retrait de 15 minutes entre 11 h 30 et 14 h en voyant les places restantes (max 40)**, afin de **retirer mon repas à l’heure souhaitée sans faire la queue**. | 3 | **Must** | Créneau à 40 commandes = marqué « Complet » et non sélectionnable. |
| **US-07** | E5 | En tant qu’**étudiant ou membre du personnel**, je veux **valider ma commande et recevoir un numéro de retrait unique**, afin de **récupérer mon repas rapidement et régler sur place au comptoir**. | 2 | **Must** | **À valider avec M. Kossi** : paiement au comptoir maintenu pour la V1. |
| **US-04** | E2 | En tant que **membre du personnel ou étudiant**, je veux **sélectionner mon statut tarifaire (Étudiant / Personnel)**, afin de **visualiser et payer le tarif correspondant à ma situation**. | 2 | **Must** | Tarifs parfois différenciés entre étudiants et personnel. |
| **US-08** | E6 | En tant qu’**étudiant ou membre du personnel**, je veux **consulter la liste « Mes commandes » avec le créneau, les plats et le statut**, afin de **retrouver facilement mon numéro de retrait le jour J**. | 2 | **Must** | Statuts : Confirmée / Retirée / Annulée. |
| **US-09** | E6 | En tant qu’**étudiant ou membre du personnel**, je veux **annuler ma commande au moins 30 minutes avant le début du créneau**, afin de **libérer le plat et la place si j’ai un empêchement, tout en empêchant le gaspillage tardif**. | 5 | **Must** | Annulation refusée à moins de 30 min du créneau ; remise en stock automatique si acceptée. |
| **US-10** | E7 | En tant que **cuisinier ou caissier**, je veux **consulter la liste des commandes classées par créneau de 15 minutes et valider le retrait d’une commande**, afin de **préparer les bonnes quantités au bon moment et fluidifier le passage au comptoir**. | 5 | **Must** | Vue cuisine + action « Valider le retrait ». |
| **US-12** | E1 | En tant que **responsable cafétéria**, je veux **modifier en cours de service la quantité restante d’un plat**, afin de **gérer un réassort ou une rupture imprévue en cuisine**. | 2 | **Should** | Mise à jour immédiate côté client. |
| **US-11** | E2 | En tant qu’**étudiant ou membre du personnel**, je veux **filtrer le menu par catégorie ou exclure certains allergènes**, afin de **trouver un plat adapté en quelques secondes**. | 3 | **Should** | Améliore la rapidité de navigation. |
| **US-13** | E7 | En tant que **caissier**, je veux **rechercher une commande par son numéro de retrait**, afin de **valider le retrait encore plus vite lorsqu’un client se présente au comptoir**. | 1 | **Should** | Gain de temps au guichet. |
| **US-14** | E1 | En tant que **responsable cafétéria**, je veux **dupliquer le menu d’une journée précédente puis ajuster les quantités**, afin de **gagner du temps lors de la publication matinale**. | 3 | **Should** | Réduit la saisie répétitive. |
| **US-15** | E7 | En tant que **cuisinier**, je veux **marquer une commande comme « En préparation » avant « Retirée »**, afin de **coordonner l’équipe en cuisine pendant le coup de feu**. | 5 | **Should** | Suivi d’état intermédiaire. |
| **US-16** | E5 | En tant qu’**étudiant ou membre du personnel**, je veux **afficher un ticket de retrait grand format avec QR code simulé**, afin de **faciliter la lecture par le caissier au comptoir**. | 5 | **Should** | Ergonomie de comptoir. |
| **US-19** | E4 | En tant qu’**étudiant**, je veux **voir une indication sur le créneau le moins chargé**, afin de **choisir un horaire encore plus fluide**. | 3 | **Could** | Optimisation de l’étalement des arrivées. |
| **US-18** | E8 | En tant qu’**étudiant ou membre du personnel**, je veux **commander les plats invendus à moitié prix en fin de service**, afin de **bénéficier d’un tarif réduit tout en évitant le gaspillage alimentaire**. | 5 | **Could** | Prévu « plus tard » dans le cahier des charges. |
| **US-17** | E8 | En tant qu’**étudiant ou membre du personnel**, je veux **payer ma commande directement dans l’application (carte bancaire ou paiement mobile)**, afin de **ne plus passer par l’étape d’encaissement au comptoir**. | 8 | **Could** | Prévu « plus tard » (V2+). |
| **US-22** | E2 | En tant qu’**étudiant ou membre du personnel**, je veux **sauvegarder mes allergies et plats favoris sur un compte personnel**, afin de **ne pas reconfigurer mes préférences à chaque visite**. | 5 | **Won't** | Nécessite authentification/serveur (hors V1). |
| **US-20** | E8 | En tant qu’**étudiant**, je veux **cumuler des points de fidélité à chaque commande retirée**, afin d’**obtenir des réductions ou repas gratuits**. | 8 | **Won't** | Prévu « plus tard ». |
| **US-21** | E8 | En tant que **M. Kossi (responsable)**, je veux **consulter des statistiques sur les ventes par créneau et les invendus**, afin d’**ajuster les approvisionnements d’une semaine à l’autre**. | 13 | **Won't** | Prévu « plus tard » (nécessite historique consolidé). |

---

## 5. Critères d’acceptation (format Gherkin)

Critères rédigés pour les **10 stories prioritaires (`Must`)** :

### `US-01` — Publication du menu et des quantités
- **Scénario 1 (Nominal)** :  
  **Étant donné** que je suis sur l’écran Cafétéria « Publication du menu »,  
  **quand** je saisis un plat avec son prix étudiant, son prix personnel, ses allergènes et une quantité de `25` puis que j’enregistre,  
  **alors** le plat apparaît immédiatement dans le menu étudiant avec un stock disponible de `25`.
- **Scénario 2 (Stock à 0 à la publication)** :  
  **Étant donné** qu’un plat est publié ou mis à jour avec une quantité égale à `0`,  
  **quand** le menu est affiché côté client,  
  **alors** le plat est marqué « Épuisé » et ne peut pas être ajouté au panier.

### `US-02` — Consultation du menu du jour
- **Scénario 1 (Nominal)** :  
  **Étant donné** que des plats sont publiés pour le service du jour,  
  **quand** j’ouvre l’écran « Menu »,  
  **alors** je vois pour chaque plat son nom, sa description courte, son prix selon mon profil actif et son nombre de portions restantes.

### `US-03` — Affichage des allergènes
- **Scénario 1 (Nominal)** :  
  **Étant donné** qu’un plat contient des allergènes renseignés (ex. `Arachides`, `Gluten`, `Lactose`),  
  **quand** sa carte est affichée dans le menu,  
  **alors** chaque allergène apparaît sous forme de badge lisible directement sur la fiche du plat (sans avoir à ouvrir un sous-menu caché).

### `US-04` — Tarif Étudiant / Personnel
- **Scénario 1 (Bascule de profil)** :  
  **Étant donné** que je suis sur l’écran Menu avec le profil « Étudiant » actif,  
  **quand** je sélectionne le profil « Personnel »,  
  **alors** tous les prix affichés sur le menu et dans mon panier sont immédiatement recalculés au tarif « Personnel ».

### `US-05` — Panier et blocage des plats épuisés
- **Scénario 1 (Plat épuisé — état d’erreur)** :  
  **Étant donné** qu’un plat a une quantité restante égale à `0`,  
  **quand** j’essaie de l’ajouter au panier,  
  **alors** l’ajout est bloqué, le bouton est désactivé avec la mention « Épuisé » et un message explicite m’informe de l’indisponibilité *(comportement « badge Épuisé » vs masquage à valider avec M. Kossi)*.
- **Scénario 2 (Plafond de stock dans le panier)** :  
  **Étant donné** qu’il ne reste que `2` portions d’un plat et que j’en ai déjà `2` dans mon panier,  
  **quand** j’appuie sur le bouton `+`,  
  **alors** la quantité reste à `2` et un message indique que le stock maximal disponible est atteint.

### `US-06` — Choix du créneau de 15 min et limite à 40 commandes
- **Scénario 1 (Créneaux disponibles)** :  
  **Étant donné** que mon panier contient au moins un plat,  
  **quand** j’accède au choix du créneau,  
  **alors** je vois les créneaux de 15 min entre `11h30` et `14h00` (10 créneaux) avec le nombre exact de places restantes sur 40.
- **Scénario 2 (Créneau complet — état d’erreur)** :  
  **Étant donné** qu’un créneau a déjà atteint `40` commandes actives,  
  **quand** j’essaie de le sélectionner,  
  **alors** le créneau est affiché « Complet (0/40) », sa sélection est bloquée et un message d’erreur m’invite à choisir un autre créneau.

### `US-07` — Confirmation de commande et numéro de retrait
- **Scénario 1 (Nominal)** :  
  **Étant donné** que mon panier est non vide et qu’un créneau valide (< 40 commandes) est sélectionné,  
  **quand** je clique sur « Confirmer ma commande »,  
  **alors** un écran de confirmation s’affiche avec un numéro de commande unique (ex. `UE-104`), le récapitulatif, le créneau choisi, la mention « Paiement au comptoir lors du retrait », le stock des plats commandés est décrémenté et le compteur du créneau augmente de `1`.

### `US-08` — Consultation de « Mes commandes »
- **Scénario 1 (Nominal)** :  
  **Étant donné** que j’ai passé au moins une commande,  
  **quand** j’ouvre l’onglet « Mes commandes »,  
  **alors** je retrouve chaque commande avec son numéro, son créneau horaire, le détail des plats, le montant total et son statut (`Confirmée`, `Retirée` ou `Annulée`).

### `US-09` — Annulation ≥ 30 min avant le créneau
- **Scénario 1 (Annulation autorisée)** :  
  **Étant donné** que ma commande est confirmée pour le créneau `12h30 - 12h45` et qu’il est `11h50` (40 minutes avant le début du créneau),  
  **quand** je clique sur « Annuler la commande »,  
  **alors** la commande passe au statut `Annulée`, la place sur le créneau est libérée (`-1` commande) et les quantités des plats sont remises en stock.
- **Scénario 2 (Annulation trop tardive — état d’erreur)** :  
  **Étant donné** que ma commande est confirmée pour le créneau `12h30 - 12h45` et qu’il est `12h10` (20 minutes avant le début du créneau, donc < 30 min),  
  **quand** je clique sur « Annuler la commande »,  
  **alors** l’annulation est refusée, la commande reste `Confirmée` et un message d’erreur clair explique que l’annulation n’est plus possible moins de 30 minutes avant le créneau.

### `US-10` — Commandes par créneau et validation du retrait (Cafétéria)
- **Scénario 1 (Liste par créneau)** :  
  **Étant donné** que je suis sur la vue Cafétéria « Commandes par créneau »,  
  **quand** je sélectionne le créneau `12h15 - 12h30`,  
  **alors** je vois uniquement les commandes de ce créneau avec leur numéro, les plats/quantités à préparer et le nombre de commandes actives sur 40.
- **Scénario 2 (Validation du retrait)** :  
  **Étant donné** qu’une commande est au statut `Confirmée` dans la vue cuisine,  
  **quand** le caissier clique sur « Valider le retrait »,  
  **alors** la commande passe au statut `Retirée` (y compris dans la vue « Mes commandes » du client).

---

## 6. Definition of Ready (DoR) & Definition of Done (DoD)

### Definition of Ready (DoR) — 6 critères
Une User Story ne peut entrer en Sprint que si :
1. Elle est rédigée au format « En tant que…, je veux…, afin de… » et rattachée à une épopée.
2. Ses critères d’acceptation Gherkin (« Étant donné…, quand…, alors… ») sont rédigés et couvrent les cas d’erreur.
3. Elle a été estimée collectivement par l’équipe en points de story (< 20 pts, idéalement ≤ 5 pts pour entrer en sprint).
4. Les dépendances techniques ou métier bloquantes sont identifiées (et les hypothèses à valider auprès du client sont notées).
5. La maquette ou le comportement d’interface mobile-first attendu est clarifié.
6. La story est suffisamment petite pour être terminée et testée dans un seul sprint.

### Definition of Done (DoD) — 7 critères
Une User Story (ou tâche) n’est déclarée « Terminée » que si :
1. Le code HTML, CSS et JavaScript respecte la structure convenue et fonctionne sans serveur dans le navigateur (`localStorage`).
2. Tous les critères d’acceptation Gherkin de la story ont été **testés manuellement** et sont **réussis**.
3. L’interface est utilisable sur écran mobile (360 px de large) sans débordement horizontal.
4. Les règles d’accessibilité de base sont vérifiées : contrastes suffisants, libellés explicites, états d’erreur textuels (pas uniquement par la couleur).
5. Aucune régression ni erreur console bloquante n’est présente après intégration.
6. Le code est lisible, commenté sur les parties métier non triviales et compris par les membres pour la soutenance.
7. La fonctionnalité est prête à être démontrée en Sprint Review.

---

## 7. Sprint Planning (Sprint 1)

### Sprint Goal (en une phrase)
> **Permettre au responsable de publier le menu du jour et à un étudiant de consulter les plats avec allergènes, constituer un panier sans plat épuisé, réserver un créneau de 15 minutes plafonné à 40 commandes et recevoir son numéro de retrait.**

### Stories retenues (15 points maximum)

| ID | Story | Points | Priorité | Justification dans le Sprint 1 |
| :--- | :--- | :---: | :---: | :--- |
| **US-01** | Publication du menu du jour et quantités | 2 | Must | Alimente le catalogue de base sans lequel rien n’est commandable. |
| **US-02** | Consultation du menu du jour (prix, stocks) | 3 | Must | Cœur de l’écran d’accueil client. |
| **US-03** | Affichage des allergènes | 2 | Must | Exigence de sécurité alimentaire obligatoire dès le MVP. |
| **US-05** | Panier & blocage plat épuisé (`0`) | 3 | Must | Sécurise la sélection et matérialise la règle « stock à 0 ». |
| **US-06** | Choix du créneau 15 min (max 40) & état complet | 3 | Must | Cœur de la suppression de la file d’attente. |
| **US-07** | Confirmation de commande & numéro unique | 2 | Must | Boucle le parcours complet jusqu’au retrait comptoir V1. |
| **Total** | **6 stories** | **15 pts** | — | **Plafond exact de 15 points respecté.** |

*(Note : les autres stories `Must` — `US-04`, `US-08`, `US-09`, `US-10` — constituent le cœur planifié du Sprint 2 dans le cadre d’une vélocité de 15 pts/sprint. Toutefois, dans le cadre pédagogique du TP, le prototype cliquable final livré au client M. Kossi intègre l’ensemble des écrans demandés au § 5 du cahier des charges.)*

### Découpage en tâches (25 minutes maximum par tâche)

| Story | ID Tâche | Description de la tâche | Durée estimée | Responsable |
| :--- | :--- | :--- | :---: | :--- |
| **Transverse** | T-00 | Initialiser la structure `index.html`, `styles.css`, `app.js` et le jeu de données initial `localStorage` | 20 min | `[À attribuer]` |
| **US-01** | T-01a | Créer le formulaire Cafétéria d’ajout/modification de plat et quantité | 20 min | `[À attribuer]` |
| **US-01** | T-01b | Brancher la sauvegarde du menu et le recalcul immédiat dans `localStorage` | 15 min | `[À attribuer]` |
| **US-02** | T-02a | Construire la grille mobile-first des cartes plats (nom, description, prix, stock) | 25 min | `[À attribuer]` |
| **US-02** | T-02b | Connecter le rendu dynamique du menu au modèle de données | 15 min | `[À attribuer]` |
| **US-03** | T-03a | Intégrer les badges d’allergènes accessibles sur chaque carte plat | 15 min | `[À attribuer]` |
| **US-05** | T-05a | Implémenter le panier (ajout, `+`, `-`, suppression, sous-total) | 25 min | `[À attribuer]` |
| **US-05** | T-05b | Ajouter le blocage « Épuisé » (`stock === 0`) et le plafond de quantité en stock | 15 min | `[À attribuer]` |
| **US-06** | T-06a | Générer les 10 créneaux (11h30–14h00) avec compteur `X / 40` et état « Complet » | 20 min | `[À attribuer]` |
| **US-06** | T-06b | Gérer la sélection du créneau et le message d’erreur si créneau complet | 15 min | `[À attribuer]` |
| **US-07** | T-07a | Implémenter la validation finale : génération numéro `#UE-XXX`, décrémentation stock & incrémentation créneau | 20 min | `[À attribuer]` |
| **US-07** | T-07b | Créer l’écran de confirmation avec récapitulatif et mention « Paiement au comptoir » | 15 min | `[À attribuer]` |
| **Tests** | T-99 | Exécuter et consigner les tests de tous les critères d’acceptation du Sprint 1 | 20 min | `[À attribuer]` |

---

## 8. Plan du Sprint (3 journées de 25 minutes)

Chaque journée suit strictement le découpage imposé : **Daily Scrum (5 min)** + **Travail d’équipe (20 min)**.

| Journée | Timebox | Activité | Objectif visé |
| :--- | :---: | :--- | :--- |
| **Jour 1** | 00–05 min | **Daily Scrum #1** | Lancer le sprint : qui prend `T-00`, `T-01a/b`, `T-02a` ? Identifier tout blocage initial. |
| **Jour 1** | 05–25 min | Réalisation | Socle technique (`T-00`), publication menu (`US-01`) et maquette HTML/CSS du menu (`T-02a`). |
| **Jour 2** | 00–05 min | **Daily Scrum #2** | Qu’ai-je terminé hier ? Que fais-je aujourd’hui ? Quels obstacles ? Focus sur `US-02`, `US-03`, `US-05`. |
| **Jour 2** | 05–25 min | Réalisation | Rendu menu + allergènes (`US-02`, `US-03`) et panier avec gestion du stock à 0 (`US-05`). |
| **Jour 3** | 00–05 min | **Daily Scrum #3** | Vérifier l’atterrissage du Sprint Goal : finaliser créneaux (`US-06`), confirmation (`US-07`) et tests (`T-99`). |
| **Jour 3** | 05–25 min | Réalisation & Tests | Créneaux 15 min, confirmation avec numéro, recette complète selon la DoD, préparation Review. |

### Tableau Kanban du Sprint 1 (état initial au démarrage)

> *À mettre à jour en temps réel pendant les 3 journées du sprint.*

| À faire | En cours | En test | Terminé |
| :--- | :--- | :--- | :--- |
| `T-00` Socle HTML/CSS/JS + `localStorage` | *(vide au lancement)* | *(vide au lancement)* | *(vide au lancement)* |
| `T-01a` Formulaire publication menu | | | |
| `T-01b` Persistance menu du jour | | | |
| `T-02a` Cartes plats mobile-first | | | |
| `T-02b` Rendu dynamique du menu | | | |
| `T-03a` Badges allergènes | | | |
| `T-05a` Logique panier (`+`/`-`) | | | |
| `T-05b` Blocage plat épuisé (`0`) | | | |
| `T-06a` Grille des 10 créneaux (max 40) | | | |
| `T-06b` Blocage créneau complet | | | |
| `T-07a` Validation commande & décrémentation | | | |
| `T-07b` Écran confirmation numéro | | | |
| `T-99` Recette critères d’acceptation | | | |

---

## 9. Modèles à remplir par l’équipe (sans données inventées)

### 9.1 Burndown Chart (Sprint 1 — 15 points)

| Instant | Reste à faire idéal | Reste à faire réel *(À remplir)* | Stories terminées (DoD validée) | Commentaire / Écart |
| :--- | :---: | :---: | :--- | :--- |
| **Début Jour 1** | 15 pts | `[   ] pts` | `[Aucune]` | Lancement Sprint 1 |
| **Fin Jour 1** | 10 pts | `[   ] pts` | `[À compléter]` | `[À compléter]` |
| **Fin Jour 2** | 5 pts | `[   ] pts` | `[À compléter]` | `[À compléter]` |
| **Fin Jour 3 (Review)** | 0 pt | `[   ] pts` | `[À compléter]` | `[À compléter]` |

### 9.2 Suivi d’imprévu en cours de sprint

> *Règle Scrum : en cas d’imprévu (panne, absence, demande urgente de M. Kossi), l’équipe protège le Sprint Goal sans dépasser sa capacité.*

| Date / Moment | Nature de l’imprévu constaté | Décision prise | Qui a décidé ? | Pourquoi / Impact sur le Sprint Goal |
| :--- | :--- | :--- | :--- | :--- |
| `[Jour X, HH:MM]` | `[À compléter en séance]` | `[Ex. : reporter une tâche, simplifier, solliciter le PO]` | `[PO / SM / Équipe]` | `[À compléter]` |
| `[Jour X, HH:MM]` | `[À compléter en séance]` | `[À compléter]` | `[À compléter]` | `[À compléter]` |

### 9.3 Retours de la Sprint Review (M. Kossi & parties prenantes)

| Élément démontré | Retour positif | Point à améliorer / Question ouverte | Décision pour le Product Backlog |
| :--- | :--- | :--- | :--- |
| **Menu, allergènes & profil tarifaire** | `[À remplir pendant la Review]` | `[À remplir]` | `[À remplir]` |
| **Gestion plat épuisé (badge vs masquage)** | `[À remplir — valider choix client]` | `[À remplir]` | `[À remplir]` |
| **Créneaux 15 min / 40 places** | `[À remplir]` | `[À remplir]` | `[À remplir]` |
| **Paiement au comptoir V1** | `[À remplir — valider choix client]` | `[À remplir]` | `[À remplir]` |
| **Vue Cuisine & validation retrait** | `[À remplir]` | `[À remplir]` | `[À remplir]` |

### 9.4 Rétrospective (Start / Stop / Continue) & Plan d’actions

| Catégorie | Constats de l’équipe *(À remplir ensemble après la Review)* |
| :--- | :--- |
| **START** *(Ce que nous devons commencer à faire)* | - `[À compléter]`<br>- `[À compléter]` |
| **STOP** *(Ce que nous devons arrêter de faire)* | - `[À compléter]`<br>- `[À compléter]` |
| **CONTINUE** *(Ce qui a bien fonctionné et qu’il faut garder)* | - `[À compléter]`<br>- `[À compléter]` |

**Plan d’actions d’amélioration (prochain sprint)** :

| # | Action concrète décidée | Responsable | Échéance / Critère de succès |
| :---: | :--- | :--- | :--- |
| 1 | `[À compléter]` | `[À compléter]` | `[À compléter]` |
| 2 | `[À compléter]` | `[À compléter]` | `[À compléter]` |

---

## 10. Script de Sprint Review (7 minutes)

> **Objectif de la cérémonie** : Démontrer l’incrément utilisable à M. Kossi, valider les deux hypothèses ouvertes et adapter le Product Backlog selon ses retours.

| Temps | Séquence | Orateur | Contenu & actions à l’écran |
| :---: | :--- | :--- | :--- |
| **0:00 – 1:00** | **Introduction & Sprint Goal** | PO | Accueil de M. Kossi. Rappel du problème (file de 30–45 min entre 12 h et 13 h) et du Sprint Goal. Annonce de ce qui est terminé selon la DoD (et transparence sur ce qui ne l’est pas le cas échéant). |
| **1:00 – 3:30** | **Démo Client (parcours nominal + erreurs)** | Dev 1 | 1. Afficher le menu sur mobile : montrer les prix (bascule Étudiant / Personnel), les quantités restantes et les **allergènes**.<br>2. Tenter d’ajouter un plat à stock `0` → montrer le blocage **« Épuisé »**.<br>3. Ajouter un plat disponible, ouvrir le panier, montrer les créneaux de 15 min (`11h30–14h`) et tenter un créneau à `40/40` → montrer l’état **« Complet »**.<br>4. Choisir un créneau libre et confirmer → afficher le **numéro de commande** et la mention « Paiement au comptoir ». |
| **3:30 – 5:15** | **Démo Suivi, Annulation & Vue Cafétéria** | Dev 2 | 1. Aller dans « Mes commandes » : simuler un horaire à `< 30 min` → montrer le blocage **« Annulation trop tardive »**, puis simuler `≥ 30 min` → montrer l’annulation réussie et la remise en stock.<br>2. Basculer vers l’espace **Cafétéria** : montrer la publication/mise à jour d’un plat, la liste des commandes filtrée par créneau et cliquer sur **« Valider le retrait »**. |
| **5:15 – 7:00** | **Questions client & adaptation Backlog** | PO & M. Kossi | Recueillir les retours de M. Kossi. Poser explicitement les **2 questions d’hypothèse** :<br>1) *« Confirmez-vous le paiement au comptoir pour le lancement de la rentrée ? »*<br>2) *« Pour un plat épuisé (`0`), préférez-vous qu’il reste visible avec le badge "Épuisé" ou qu’il disparaisse complètement du menu ? »*<br>Noter les réponses dans la fiche Review (§ 9.3) et ajuster l’ordre du backlog. |

---

## Auto-vérification avec la grille d’évaluation

| Critère | Barème | Couverture dans ce dossier |
| :--- | :---: | :--- |
| **Vision et Product Goal** | 2 pts | Format Geoffrey Moore complet + Product Goal SMART chiffré (§ 2). |
| **Story Map** | 2 pts | 8 épopées de gauche à droite + ligne claire du MVP (§ 3). |
| **User Stories** | 4 pts | 22 stories « En tant que…, je veux…, afin de… », INVEST, ordonnées avec justification en 1 phrase + hypothèses signalées (§ 4). |
| **Critères d’acceptation** | 2 pts | Format Gherkin pour 10 stories prioritaires, cas nominaux + erreurs (§ 5). |
| **DoR et DoD** | 2 pts | 6 critères DoR et 7 critères DoD actionnables (§ 6). |
| **Estimation et priorisation** | 2 pts | Échelle `{1,2,3,5,8,13}`, story réf. à 2 pts (`US-03`), aucune ≥ 20, MoSCoW avec `Must` = 32,2 % ≤ 60 %, votes à confirmer en équipe (§ 4). |
| **Suivi du sprint** | 2 pts | Sprint Goal 1 phrase, 15 pts max, tâches ≤ 25 min, 3 jours × 25 min avec Daily 5 min, Kanban, burndown vierge (§ 7–9). |
| **Réaction à l’imprévu** | 1 pt | Tableau d’imprévu vierge (décision, qui, pourquoi) + règle Scrum (§ 9.2). |
| **Sprint Review** | 2 pts | Script minuté 7 min + fiche de retours vierge (§ 9.3, § 10). |
| **Rétrospective** | 1 pt | Grille vierge Start / Stop / Continue + plan d’actions (§ 9.4). |
| **Total couvert** | **20 pts** | **Tous les critères vérifiés.** |

