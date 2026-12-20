# Journal de rêves

Application mobile pour noter ses rêves, les retrouver et repérer ce qui revient souvent. Les données restent dans le téléphone : il n'y a ni serveur ni compte à créer.

Projet individuel réalisé avec **Expo SDK 58**, **React Native** et **TypeScript**.

## 1. Lancement

### Prérequis

- Node.js LTS (22.13 ou plus, 24.3 ou plus, ou 26 et plus)
- Un smartphone avec **Expo Go** à jour, ou un émulateur Android
- Sur iPhone : le même compte Expo dans Expo Go et sur l'ordinateur (`npx expo login`)

### Installation

```bash
git clone https://github.com/Theo-Bourt/dream_forever_Bourt-Theo.git
cd dream_forever_Bourt-Theo
npm install
npx expo start
```

Il faut ensuite scanner le QR code avec Expo Go (Android) ou l'appareil photo (iPhone). La touche `a` ouvre l'émulateur Android et la touche `w` la version web.

### Vérifications

```bash
npx tsc --noEmit   # typage TypeScript
npx expo lint      # analyse du code
```

## 2. Structure et architecture

```
src/
├── app/                       écrans (un fichier = une route)
│   ├── _layout.tsx            ouvre la base SQLite, thème et pile de navigation
│   ├── (tabs)/
│   │   ├── _layout.tsx        barre d'onglets native
│   │   ├── index.tsx          onglet « Nouveau rêve »
│   │   ├── journal.tsx        onglet « Journal » : liste, recherche, filtres, partage
│   │   └── stats.tsx          onglet « Statistiques »
│   └── dream/[id].tsx         modification, partage et suppression d'un rêve
├── components/
│   ├── DateField.tsx          sélecteur de date (version web : DateField.web.tsx)
│   ├── DreamFilters.tsx       recherche et filtres du Journal
│   ├── DreamForm.tsx          formulaire, commun à la création et à la modification
│   ├── DreamList.tsx          liste des rêves
│   ├── Screen.tsx             conteneur commun des écrans
│   ├── StatBar.tsx            barre proportionnelle des statistiques
│   └── ThemeButton.tsx        bouton de thème : automatique, clair ou sombre
├── constants/theme.ts         couleurs des modes clair et sombre
├── data/
│   ├── database.ts            schéma de la base et migrations
│   └── dream-repository.ts    toutes les requêtes SQL
├── hooks/                     thème : préférence choisie, mode affiché et couleurs
├── lib/
│   ├── preference-storage.ts  enregistrement du thème choisi (version web : .web.ts)
│   ├── share.ts               mise en forme et partage des rêves
│   └── text.ts                normalisation des textes et dates
└── types/dream.ts             types Dream, DreamInput, Tag…
```

### Rôle de chaque partie

| Partie | Rôle |
| --- | --- |
| **Écrans** (`app/`) | Chargent les données, gèrent la navigation et assemblent les composants |
| **Composants** (`components/`) | Affichent les données reçues en props, sans savoir d'où elles viennent |
| **Repository** (`data/dream-repository.ts`) | Seul endroit qui lit et modifie les rêves en SQL |
| **Base** (`data/database.ts`) | Crée les tables au premier lancement, puis applique les migrations |

Un écran récupère la base avec `useSQLiteContext()` et la transmet à une fonction du repository, par exemple `searchDreams(db, filters)`.

### Schéma de la base

```mermaid
erDiagram
    dreams ||--o{ dream_tags : possède
    tags ||--o{ dream_tags : "est utilisé par"
    dreams {
        TEXT id PK
        TEXT text
        TEXT dream_date
        TEXT type
        TEXT tone
        INTEGER clarity
        TEXT characters "tableau JSON"
        TEXT search_text "texte normalisé"
        TEXT created_at
        TEXT updated_at
    }
    tags {
        TEXT id PK
        TEXT label
        TEXT normalized UK
    }
    dream_tags {
        TEXT dream_id PK, FK
        TEXT tag_id PK, FK
    }
```

`dream_tags` est la table de liaison : un rêve a plusieurs tags et un tag sert à plusieurs rêves.

## 3. Choix de conception et fonctionnalités

### Fonctionnalités obligatoires

- **Stockage SQLite** : les rêves sont conservés après la fermeture de l'application.
- **Modification et suppression** : toucher un rêve dans le Journal ouvre le formulaire pré-rempli.
- **Recherche et filtres** : mots-clés, type, tonalité et tag, combinables entre eux.

Un bouton en haut de chaque onglet permet aussi de choisir le thème : automatique (celui du téléphone), clair ou sombre. Ce choix est conservé.

### Bonus

- **Statistiques** : répartition par type et par tonalité, clarté moyenne, cinq tags les plus fréquents et part des rêves lucides sur les six derniers mois notés.
- **Export et partage** : un rêve, tout le Journal ou seulement le résultat des filtres, envoyé en texte vers une autre application.

### Choix techniques

| Choix | Justification |
| --- | --- |
| Tout le SQL dans le repository | Le stockage peut changer sans toucher aux écrans |
| Requêtes paramétrées (`?`) | Les valeurs saisies ne sont jamais ajoutées au texte SQL, ce qui évite les injections |
| Transactions à l'écriture | Un rêve n'est jamais enregistré sans ses tags |
| Colonne `normalized` unique | « Vol », « #vol » et « VOL » désignent un seul tag, et c'est la base qui le garantit |
| Colonne `search_text` sans accents | Chercher « lycee » trouve « lycée » |
| Sous-requête pour le filtre par tag | Filtrer directement sur la jointure ferait disparaître les autres tags du rêve affiché |
| Un seul `DreamForm` | Création et modification partagent les mêmes champs et la même validation |
| Suppression en deux appuis | `Alert.alert` n'a pas d'effet sur le web ; un second bouton fonctionne partout |
| Comptages avec `GROUP BY` | La base calcule les statistiques, sans charger tous les rêves en mémoire |
| Graphiques avec des `View` | Aucune bibliothèque à ajouter, et compatible avec Expo Go |
| Préférence de thème dans `kv-store` (`localStorage` sur le web) | C'est une simple valeur, sans lien avec les rêves : une table SQL serait inutile |
| API `Share` de React Native | Déjà incluse, elle ouvre le menu de partage du téléphone |

### Limites connues

- L'export est un texte à lire : il ne permet pas de réimporter les rêves.
- Sur le web, le partage dépend du navigateur. S'il n'est pas disponible, un message s'affiche.

### Difficultés rencontrées

- **Thème perdu au rechargement sur le web** : `kv-store` n'arrivait pas à rouvrir son fichier SQLite dans le navigateur. La version web enregistre donc ce choix dans `localStorage`, avec un fichier propre à la plateforme.
- **Filtre sur un tag qui n'existe plus** : si le dernier rêve d'un tag était supprimé pendant que ce tag était filtré, la liste restait vide. Le Journal retire maintenant ce filtre automatiquement.
- **Place sur l'écran de modification** : les boutons de partage et de suppression, fixes en bas, réduisaient la zone du formulaire. Ils défilent maintenant avec lui.

## 4. Captures d'écran

Captures prises dans la version web. Sur téléphone, les champs, les listes et les onglets prennent le style natif d'Android ou d'iOS.

**Formulaire (mode clair)**

![Formulaire de saisie d'un rêve](docs/captures/formulaire.jpg)

**Journal (mode clair)**

![Liste des rêves enregistrés](docs/captures/journal.jpg)

**Recherche et filtres** : « lycee » trouve « lycée », combiné au type « Lucide ». Le bouton de partage porte alors sur le résultat.

![Journal filtré par mot-clé et par type](docs/captures/filtres.jpg)

**Modification**, avec le partage d'un rêve

![Formulaire pré-rempli avec les boutons de partage et de suppression](docs/captures/modification.jpg)

**Suppression**, après le premier appui

![Bouton de confirmation de la suppression](docs/captures/suppression.jpg)

**Statistiques** (bonus)

![Répartition des rêves par type et par tonalité](docs/captures/statistiques.jpg)

**Mode sombre**

![Journal en mode sombre](docs/captures/mode-sombre.jpg)
