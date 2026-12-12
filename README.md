# FrAdministration — Frontend

Frontend Angular de gestion des associations et de leurs membres (ESIR S7, module Programmation Web).
Il fonctionne avec notre backend NestJS (`backend/projet`).

**Binôme :** Amine EL BIYADI, Mohamed EL MEKAOUI

## Fonctionnalités

L'application a trois profils :

- **Utilisateur** : toute personne qui a créé un compte.
- **Président** : l'utilisateur qui a créé une association (ou à qui la présidence a été transmise). Il gère **cette** association.
- **Administrateur** : un compte à part, créé par le backend au démarrage (il ne peut pas s'inscrire). Il gère tous les utilisateurs et toutes les associations.

### Pour tout le monde

| Fonctionnalité | Page |
|---|---|
| Créer un compte (l'identifiant de connexion est affiché à la fin) | `/register` |
| Se connecter comme utilisateur (id + mot de passe) ou comme administrateur (login + mot de passe) | `/login` |
| Se déconnecter | barre de navigation |
| Lister les associations avec leur président, trier, rechercher par id, nom ou président | `/associations` |
| Consulter une association : président, membres et leurs rôles | `/associations/:id` |

### Utilisateur

| Fonctionnalité | Page |
|---|---|
| Afficher seulement « Mes associations », avec mon rôle dans chacune | `/associations` |
| Rejoindre une association, la quitter | `/associations/:id` |
| Lire les procès-verbaux des associations dont on est membre | `/associations/:id` |
| Créer une association en 3 étapes (nom → membres → rôles) : on en devient président | `/associations/new` |
| Consulter et modifier son profil, changer son mot de passe (mot de passe actuel demandé) | `/profile` |

### Président (de son association) et administrateur

| Fonctionnalité | Page |
|---|---|
| Modifier le nom, ajouter des membres (recherche par id, prénom ou nom), en retirer | `/associations/:id/edit` |
| Donner ou changer les rôles des membres (trésorier, secrétaire…) | `/associations/:id/edit` |
| Transmettre la présidence à un autre membre | `/associations/:id` |
| Rédiger un procès-verbal : date de l'assemblée, contenu, votants choisis parmi les membres | `/associations/:id` |
| Supprimer l'association (avec confirmation) | `/associations/:id` |

### Administrateur seulement

| Fonctionnalité | Page |
|---|---|
| Lister tous les utilisateurs, les trier, les rechercher par id, nom ou âge | `/users` |
| Consulter la fiche d'un utilisateur (informations + associations, avec son rôle) | `/users/:id` |
| Ajouter un utilisateur | `/users/new` |
| Supprimer un utilisateur (refusé tant qu'il préside une association) | `/users/:id` |

Les boutons sont affichés selon le profil, mais c'est le **backend** qui vérifie les droits sur chaque requête.

## Prérequis

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 22 ou plus récent (npm inclus) — vérifier avec `node -v`
- Un navigateur récent (Firefox, Chrome…)

Angular CLI n'a pas besoin d'être installé globalement : les commandes ci-dessous utilisent `npx ng`.

## Installation et lancement

L'application est composée de **deux projets séparés** : le backend (API NestJS) et le frontend (Angular).
Il faut cloner les deux, puis les lancer **dans deux terminaux différents** : le backend d'abord, le frontend ensuite.

### 1. Cloner les deux projets

Dans un même dossier de travail :

```bash
mkdir fr-administration
cd fr-administration

git clone https://github.com/AmineElBiyadi/ProjetWeb-ESIR.git backend
git clone https://github.com/AmineElBiyadi/ProjetWeb-Frontend-ESIR.git frontend
```

On obtient :

```
fr-administration/
├── backend/    API NestJS  → http://localhost:3000
└── frontend/   Angular     → http://localhost:4200
```

### 2. Lancer le backend (terminal n°1)

```bash
cd fr-administration/backend
npm install
```

Créer le fichier de configuration à partir du modèle :

```bash
cp .env.example .env
```

Générer un secret pour signer les tokens JWT :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Ouvrir `.env`, coller la valeur générée et choisir le mot de passe de l'administrateur :

```env
JWT_SECRET=<coller la valeur générée ici>
JWT_EXPIRES_IN_SECONDS=3600
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<au moins 8 caractères>
```

> Le fichier `.env` contient des secrets : il n'est **jamais** commité (il est dans le `.gitignore`).
> Sans `JWT_SECRET`, le backend refuse de démarrer. Le compte administrateur est créé au premier
> démarrage à partir de `ADMIN_USERNAME` et `ADMIN_PASSWORD`.

Compiler puis lancer :

```bash
npm run build
node dist/main.js
```

Le backend est prêt quand le terminal affiche `Nest application successfully started`
(précédé, au premier lancement, de `Administrator account "admin" created.`).
**Laisser ce terminal ouvert.**

Vérification : la documentation Swagger de l'API est accessible sur http://localhost:3000/api.

### 3. Lancer le frontend (terminal n°2)

Dans un **nouveau** terminal :

```bash
cd fr-administration/frontend
npm install
npx ng serve --open
```

Le navigateur s'ouvre sur http://localhost:4200 et affiche la page de connexion.

> L'URL du backend est configurée dans `src/environments/environment.development.ts` (`base_url`).
> Le backend n'accepte que les requêtes venant de `http://localhost:4200` (CORS) :
> le frontend doit donc être lancé sur ce port.

### 4. Créer un compte et se connecter

L'identifiant de connexion est **l'id de l'utilisateur** (un nombre), avec son mot de passe.

1. Sur http://localhost:4200, cliquer sur **Create an account**.
2. Remplir le formulaire : prénom, nom, âge (18 ans minimum), mot de passe (8 caractères minimum).
3. Une fois le compte créé, la page affiche **l'identifiant de connexion** (par exemple `7`) : le noter.
4. Cliquer sur **Go to login** : l'identifiant est déjà rempli, il suffit de saisir le mot de passe.

Une fois connecté, on arrive sur la liste des associations : on peut en rejoindre une, ou en créer une
(**New association**) et en devenir président.

### 5. Se connecter comme administrateur

1. Sur la page de connexion, cliquer sur **Sign in as an administrator**.
2. Saisir `ADMIN_USERNAME` et `ADMIN_PASSWORD` du `.env` du backend.
3. Le menu **Users** apparaît : l'administrateur peut gérer tous les utilisateurs et toutes les associations.

### Arrêter l'application

`Ctrl + C` dans chacun des deux terminaux.

## Tests

```bash
npx ng test --watch=false
```

142 tests unitaires et d'intégration (Vitest), qui couvrent les services, les composants
(affichage selon le profil : utilisateur, membre, président, administrateur), les guards,
l'intercepteur HTTP et la configuration des routes.

## Bibliothèques

Dépendances ajoutées par rapport à un projet Angular par défaut :

| Bibliothèque | Utilisation |
|---|---|
| [`@angular/material`](https://material.angular.dev/) + `@angular/cdk` | Composants d'interface : tableaux (tri, filtre), formulaires, cartes, stepper, boîtes de dialogue, snackbars, barre d'outils, icônes |

Tout le reste (routage, formulaires, HTTP, signals) est fourni par Angular.

## Structure du projet

```
src/app/
├── models/           interfaces TypeScript (User, Association, Minute…)
├── services/         accès à l'API : api-helper, user, association, role, minute, token-storage
├── interceptors/     token.interceptor — ajoute le JWT, redirige vers /login en cas de 401
├── guards/           authGuard (connecté), guestGuard (login, inscription), adminGuard (/users), userGuard (/profile, création d'association)
├── layout/           cadre des pages connectées : barre de navigation + <router-outlet>
├── nav/              barre de navigation et déconnexion
├── shared/           composants réutilisables : user-form, confirm-dialog
├── login/ register/  connexion et création de compte
├── users-list/ user-detail/ user-create/
├── associations-list/ association-detail/ association-form/
├── minute-form/      formulaire d'un procès-verbal (date, votants, contenu), sur la page d'une association
├── profile/
└── testing/          fake-jwt — faux tokens utilisateur / administrateur pour les tests
```

## Sécurité

- Le JWT contient l'id et le profil (`user` ou `admin`). Le frontend le lit seulement pour adapter
  l'affichage (menus, boutons) : un utilisateur qui modifierait son token serait refusé par le backend,
  qui vérifie la signature et les droits à chaque requête.
- Les guards de routes améliorent seulement la navigation (un utilisateur n'ouvre pas `/users`,
  un administrateur n'ouvre pas `/profile`) : le vrai contrôle d'accès est fait par le backend.
- Un utilisateur ne voit que son propre compte ; pour ajouter des membres, il cherche des utilisateurs
  (id, prénom, nom) sans accéder à la liste complète.
- Le backend valide le corps de toutes les requêtes, ne renvoie jamais les mots de passe hachés,
  et ne permet à un utilisateur de changer que son propre mot de passe (mot de passe actuel requis).