# AGENTS.md — RetroSki

Jeu de ski 2D rétro. Priorité : code **simple et concis**, **structure existante conservée**.

## Langue
Explications au propriétaire en **français** ; code, commentaires et messages de commit en **anglais**.

## 1. Stack et commandes
Angular 21 (standalone, OnPush), Excalibur 1.0.1, Dexie, PocketBase, rxjs, date-fns, Biome 1.9.4, Karma/Jasmine. Gestionnaire : `yarn`.

| Besoin | Commande |
|---|---|
| Dev / Build | `yarn start` / `yarn build` |
| Tests | `yarn test` (Chrome headless WebGL) |
| Lint (lecture seule) | `npx biome lint src` |
| Format (lecture seule) | `npx biome format src` |

Variantes qui **modifient les fichiers** : `yarn lint` (`biome lint --write src`), `yarn format` (`biome format --write src`). À n'utiliser que sur le périmètre de la tâche.

## 2. Structure
- `src/app/game/` : moteur Excalibur. `actors/`, `scenes/` (race, academy), `models/` (config, `Stockable*`), `utils/`, `config.ts`, `game.ts`.
- `src/app/common/` : partagé Angular. `components/`, `services/`, `db/` (Dexie), `models/`, `utils/`, `scss/`.
- `src/app/pages/` : un dossier par page routée (`*.component.ts/html/scss`), routes dans `app.routes.ts`.
- Un fichier par classe, kebab-case ; specs à côté du fichier testé.

## 3. Règles propres au projet
- **`Config`** : tout réglage de jeu (nombre, volume, throttling) est une constante `static` MAJUSCULES dans `game/config.ts`, jamais en dur dans un acteur.
- **Modèles `Stockable*`** : champs publics optionnels, constructeur positionnel, conversion via `toStockable()` / `TrackBuilder.buildTrack` (`game/models/stockable-ghost.ts`, `game/models/track.ts`).
- **Utilitaires** : classes à méthodes `static` (`game/utils/track-builder.ts`).
- **Game → Angular** : via `EventEmitter` de `Game` (`raceStarted`, `raceStopped`, `customEvents` typé `CustomGameEvent`) ; le jeu n'importe pas de composant (`game/game.ts`, `game/actors/gate.ts`).
- **Excalibur** : init dans `onInitialize`, composition par `addChild`, suppression par `kill()` (`game/actors/pole.ts`).
- **Throttling** : acteurs non critiques héritent de `ThrottledActor`, fréquences dans `Config.THROTTLING_*` (`game/actors/spectator.ts`).
- **Angular** : `inject()`, `signal`, `Destroyable` + `takeUntil(this.destroyed$)` (`pages/race/race.component.ts`) ; services Observable suffixés `$` (`common/services/track.service.ts`).
- **Commentaires** : rares, seulement pour un point non évident.
- **Interdit** : `console.log` de debug, code commenté, imports inutilisés, imports non triés dans les fichiers touchés.

## 4. Simple et concis (vérifiable)
- Pas d'abstraction, interface ou helper pour un seul usage.
- Pas de nouvelle dépendance.
- Fonctions courtes (une responsabilité, idéalement < 30 lignes).
- Pas de code mort, de paramètre ou d'export inutilisé.
- Réutiliser l'existant (`Config`, utils, services) avant de créer.

## 5. Tests
- Non-régression compacts : physique figée (`game/actors/skier.spec.ts`), TrackBuilder (`game/utils/track-builder.spec.ts`), format ghost (`game/models/stockable-ghost.spec.ts`), smoke (`game/game.smoke.spec.ts`).
- Ajouter un test seulement pour un comportement nouveau ou une régression.

## 6. Commits
`type(scope): message` en anglais, impératif, une ligne, un sujet par commit. Types : `feat`, `fix`, `refactor`.

## 7. Limites
- **Toujours** : appliquer la checklist (section 8) ; expliquer le plan et attendre validation avant d'implémenter.
- **Demander d'abord** : ajouter une dépendance ; bumper `Config.CURRENT_BUILDER_VERSION` ; changer la physique du skieur ou des valeurs de `Config` ; modifier un format `Stockable*`.
- **Jamais** : toucher `dist/`, `node_modules`, `.github/workflows` ; changer les valeurs figées des tests sans accord ; ouvrir une PR sans demande.

## 8. Checklist de relecture (après chaque itération)
1. `npx biome lint src` et `npx biome format src` sans erreur.
2. `yarn build` passe.
3. `yarn test` passe, valeurs figées intactes.
4. Section 4 respectée (simple, concis, pas de code mort).
5. Aucun changement hors périmètre.
6. Ghosts, pistes et records existants toujours lisibles ; impact sur `builderVersion` évalué.
7. Commit conforme à la section 6.
