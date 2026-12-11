# AGENTS.md — RetroSki

Jeu de ski 2D rétro. Normes déduites de l'analyse du code existant : les respecter, ne pas en inventer.
Priorité : code **simple et concis**, **structure existante conservée**.

## 1. Stack et commandes

Angular 21 (standalone, OnPush), Excalibur 1.0.1, Dexie (IndexedDB), PocketBase, rxjs, date-fns, Biome 1.9.4, Karma/Jasmine. Gestionnaire : `yarn`.

| Besoin | Commande |
|---|---|
| Dev | `yarn start` |
| Build | `yarn build` |
| Tests | `yarn test` (Chrome headless WebGL, cf. `karma.conf.js`) |
| Lint | `yarn lint` (`biome lint --write src` : modifie les fichiers) |
| Format | `yarn format` (`biome format --write src`) |

## 2. Structure

- `src/app/game/` : moteur de jeu Excalibur, indépendant des pages.
  `actors/` (acteurs), `scenes/` (race, academy), `models/` (config, `Stockable*`), `utils/` (builders, managers), `config.ts`, `game.ts`, `resources.ts`.
- `src/app/common/` : partagé côté Angular. `components/`, `services/`, `db/` (Dexie), `models/` (modèles serveur/appli), `utils/`, `scss/`.
- `src/app/pages/` : un dossier par page routée (`*.component.ts/html/scss`), routes dans `app.routes.ts`.
- Un fichier par classe, nom en kebab-case (`gate-detector.ts`, `track.service.ts`, `home.component.ts`). Specs à côté du fichier testé (`*.spec.ts`).

## 3. Normes de code observées

- **Format (Biome)** : 4 espaces, 120 colonnes, quotes simples, pas de virgule finale, `arrowParentheses: asNeeded` (`biome.json`).
- **TypeScript strict** : `strict`, `noImplicitOverride`, `noImplicitReturns` (`tsconfig.json`). `override` obligatoire (`actors/throttled-actor.ts`). `!` autorisé, `any` seulement avec `biome-ignore` justifié (`actors/skier.spec.ts`).
- **Typage** : types de retour explicites sur les méthodes publiques ; `import type` pour les types seuls ; modificateurs `public/private/protected` explicites (`models/stockable-ghost.ts`).
- **Classes et statiques** : classes de classe-utilitaire avec méthodes `static` (`utils/track-builder.ts`) ; enums dans `*.enum.ts` (`models/track-styles.enum.ts`).
- **Constantes via `Config`** : tout nombre/réglage de jeu va dans `Config`, `static`, `MAJUSCULES_SNAKE`, regroupé par sections commentées (`game/config.ts`). Pas de valeur magique dans les acteurs.
- **Modèles `Stockable*`** : classes de persistance/échange, champs publics optionnels, constructeur positionnel, `static duplicate`, conversion via `toStockable()` / `TrackBuilder.buildTrack` (`models/stockable-ghost.ts`, `models/track.ts`).
- **Événements Game ↔ Angular** : le jeu expose des `EventEmitter` (`raceStarted`, `raceStopped`, `customEvents` typé `CustomGameEvent`) ; les acteurs/scènes émettent, les composants s'abonnent (`game/game.ts`, `scenes/race.ts`, `actors/gate.ts`). Le jeu ne dépend pas des composants.
- **Excalibur (acteurs/scènes)** : init dans `onInitialize`, composition via `addChild`, suppression via `kill()`, scènes avec `onActivate/onDeactivate/onPreUpdate` (`actors/pole.ts`, `scenes/race.ts`). Accès au jeu par `(this.scene?.engine as Game)`.
- **Throttling** : acteurs non critiques héritent de `ThrottledActor` (`throttledUpdate`) ; fréquences dans `Config.THROTTLING_*` (`actors/spectator.ts`, `actors/skier.ts`). Les positions de ghost sont échantillonnées (`scenes/race.ts`).
- **Angular** : composants `standalone: true` + `ChangeDetectionStrategy.OnPush`, DI par `inject()`, `signal` pour l'état local, `Destroyable` + `takeUntil(this.destroyed$)` pour les abonnements (`pages/race/race.component.ts`, `common/components/destroyable/`).
- **Services** : `@Injectable({ providedIn: 'root' })`, méthodes Observable suffixées `$`, local vs en ligne via un `type: TrackType` (`common/services/track.service.ts`).
- **Commentaires** : rares ; uniquement pour clarifier un point non évident (`actors/skier.spec.ts`). Pas de JSDoc systématique.
- **Imports** : chemins relatifs (pas d'alias), `excalibur` et `@angular/*` en premier fréquemment ; supprimer les imports inutilisés.

## 4. Normes de tests

- Jasmine/Karma, specs à côté du code. Peu de tests, compacts, orientés non-régression.
- **Physique figée** : valeurs attendues du skieur gelées pour chaque style/scénario, comparées avec `toBeCloseTo(_, 6)` (`actors/skier.spec.ts`). Ne jamais changer ces valeurs pour « faire passer » un test sans validation explicite du propriétaire.
- **TrackBuilder** : cohérence des pistes générées, aller-retour (`toStockable` → `buildTrack`), lecture des pistes legacy (`utils/track-builder.spec.ts`).
- **Format ghost** : compatibilité des données existantes (`models/stockable-ghost.spec.ts`).
- **Smoke** : chargement du jeu, scène de course, skieur qui descend (`game/game.smoke.spec.ts`).
- Ajouter un test seulement pour un comportement nouveau ou une régression ; pas de test redondant.

## 5. Commits

Historique Git : `type(scope): message` en anglais, impératif, une ligne. Types : `feat`, `fix`, `refactor` (principaux). Exemples : `feat(track): add average incline…`, `fix(skier): fix skier graphics update`, `refactor(race): Throttle ghost positions…`. Un commit = un sujet.

## 6. Checklist de relecture (après chaque itération)

1. `yarn lint` et `yarn format` : aucun diff résiduel ni erreur Biome.
2. `yarn build` passe (budgets Angular inclus).
3. `yarn test` passe, sans modifier les valeurs figées sans accord.
4. Simplicité : solution la plus simple, pas de sur-ingénierie ni abstraction inutile.
5. Pas de code mort, d'import inutilisé, de `console.log` de debug ni de code commenté.
6. Aucun changement hors périmètre (pas de refactor/format de fichiers non concernés).
7. Constantes dans `Config`, nommage et structure de dossiers conformes à ce document.
8. Compatibilité des données : formats `Stockable*` (ghosts, pistes, records) rétrocompatibles ; si la génération de piste change, évaluer `Config.CURRENT_BUILDER_VERSION` et la lecture des anciennes pistes.
9. Excalibur : acteurs correctement `kill()`és, pas de coût inutile par frame (throttling si pertinent).
10. Message de commit conforme à la section 5.

## 7. Collaboration

Avant toute implémentation : **expliquer le plan** (approche, fichiers touchés, risques) puis **attendre la validation** du propriétaire. Après implémentation : appliquer la checklist section 6 et en rendre compte brièvement. Ne pas ouvrir de PR ni ajouter de dépendance sans demande.
