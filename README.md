# MatchBlast

A web-based matching pairs game styled for the TaskBlast arcade experience.

## Highlights

- 4x4 board by default (8 pairs) with Easy/Medium/Hard difficulty levels
- Space-control-panel visual language (dark navy/cyan, high contrast, layered gradients)
- HUD: level, score, moves, mistakes, elapsed time
- Restart and next-level flows with win/loss states
- Lightweight card flip/match/mismatch animations
- TaskBlast WebView bridge payloads for score and session completion
- Mobile + desktop responsive layout
- Optional sound cue hooks via browser events
- First-time tutorial overlay

## Tech Stack

- React 19 + TypeScript + Vite
- Vitest + Testing Library

## Project Structure

```txt
src/
  bridge/
    emitter.ts
    sanitizers.ts
    types.ts
  theme/
    tokens.ts
    applyTheme.ts
    theme.css
  components/
    GameCard.tsx
    Hud.tsx
    StatusBanner.tsx
    TutorialOverlay.tsx
  screens/
    MatchBlastScreen.tsx
  integration/
    constants.ts
    gameEngine.ts
    score.ts
    soundHooks.ts
    taskBlastBridge.ts
```

## TaskBlast Bridge Contract

The game emits stringified JSON payloads through:

1. `window.ReactNativeWebView.postMessage(...)` when available
2. fallback: `window.parent.postMessage(..., '*')`

### `scoreUpdate` payload

```json
{
  "type": "scoreUpdate",
  "score": 340,
  "rocks": 34,
  "level": 2,
  "elapsedTimeMs": 6840,
  "mistakes": 1,
  "source": "matchBlast",
  "status": "playing",
  "ts": 1760000000000
}
```

### `sessionEnd` payload

```json
{
  "type": "sessionEnd",
  "score": 680,
  "rocks": 68,
  "level": 2,
  "elapsedTimeMs": 13220,
  "mistakes": 2,
  "source": "matchBlast",
  "status": "won",
  "ts": 1760000001000
}
```

Rules:

- `source` is always `matchBlast`
- `status` is one of `playing`, `won`, `lost`
- numeric fields are sanitized to non-negative integers
- `rocks` is computed as `floor(score * 0.1)`
- `sessionEnd` is emitted once per completed run

## Deterministic Score Model

- Correct match: `BASE_MATCH_POINTS + speedBonus + streakBonus`
- Faster matches get higher `speedBonus`
- Consecutive matches increase `streakBonus`
- Mistakes apply a moderate fixed penalty
- Score is clamped at zero

Logic is implemented in `src/integration/score.ts`.

## Sound Hook Integration (Nice-to-Have)

The game dispatches optional sound cue events:

- Event: `matchblast:sound`
- Detail payload: `{ cue: 'flip' | 'match' | 'mismatch' | 'win' | 'loss' }`

Host apps can listen and play their own audio layer.

## Local Development

```bash
npm install
npm run dev
```

## Validation

```bash
npm run test
npm run build
npm run lint
```

## GitHub Pages Deployment

### Option A: Manual publish script

```bash
npm run deploy
```

This runs `predeploy` (`npm run build`) and publishes `dist/` to `gh-pages`.

### Option B: GitHub Actions (included)

Workflow file: `.github/workflows/deploy.yml`

On push to `main`, it:

1. installs dependencies
2. builds with `VITE_PUBLIC_BASE_PATH=/<repo-name>/`
3. deploys `dist/` to `gh-pages`

### Public URL guidance

Your Pages URL is typically:

`https://<github-username>.github.io/<repo-name>/`

For this repository, if repo name is `MatchBlast`, use:

`https://<github-username>.github.io/MatchBlast/`

## WebView Production Notes

- Build output is static and WebView-safe
- Bridge fallback preserves behavior in browser preview and iframe test harnesses
- No direct dependency on browser-only APIs beyond localStorage and postMessage

## Accessibility

- Key controls have explicit labels (`Difficulty`, `Restart mission`, board/HUD labels)
- High-contrast palette for readability on small screens
