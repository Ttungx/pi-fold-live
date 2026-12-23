# Release notes

Fork releases only. Upstream `@notrico/pi-fold` history is archived in [docs/upstream-changelog.md](docs/upstream-changelog.md).

## 1.11.0.2

- Add preview screenshots rendered from the Pi 1.11.0 TUI and a Simplified Chinese README (`README_zh.md`), with language links between both READMEs.
- Remove fork framing from the opening README text and keep upstream notes at the end.

## 1.11.0.1

- Adapt to Pi 1.11.0: modern Pi handles image placements under fullscreen overlays natively, so the legacy image guard applies only before Pi 1.6; padded OSC 133 prompt markers are still stripped.
- Keep follow-window output sanitization and bound its scan to the newest output before stripping, so large results do not rescan every frame.
- Update the development and compatibility runtime to Pi 1.11.0, cover Pi 1.11 notice settings in the reload fixture, and run the missing-export startup check with Node's native TypeScript stripping.
- Versioning: the plugin version mirrors the supported Pi version plus a fourth plugin revision (`1.11.0.1`), with `piCompatibility` metadata recording the matching Pi version.

## 1.2.1

- Sanitize the follow live window before rendering: strip terminal escape sequences and remove binary control characters from tool output, matching Pi's native shell renderer so raw binary or colored output cannot leave garbage around the editor.

## 1.2.0

- OMP 19 support: OMP now rejects extensions importing upstream `@earendil-works/pi-tui`, which stopped this package from loading. The entrypoint probes `registerTranscriptPresenter`; when it exists, a transcript presenter folds each tool call into one row (`✓ read · src/main.ts`, `✗ bash · npm test · failed`) with the newest two output lines while it runs. The Pi implementation stays unchanged and is loaded only on hosts that still provide the old TUI.
- `/fold on|off|toggle|status` switches `extensionRenderers.transcriptPresenters`, which the presenter needs. The extension pins it on only when nothing else configures it.
- On OMP 19 the work strip, thinking folding, subagent cards, follow window and prompt/skill folding are unavailable: the host no longer exposes the seams they patch. Everything else is unchanged on Pi and on OMP 18.

## 1.1.1

- Remove the `Ctrl+Alt+W` shortcut registration and the `/fold shortcut` menu so other extensions can own that key without a conflict warning. `/fold collapse`, `/fold expand`, and `/fold on|off` are unchanged.
- OMP 18 support: the package declares `omp.extensions`, and plain-text and diff built-ins render as compact action rows through OMP's guarded renderer registry and component seams. Same-tool successful runs fold together; errors and images remain separate.
- Startup compatibility notices are Pi-only. OMP intentionally lacks most Pi-only seams, so its expected partial report no longer warns on every session start; `/fold status` still lists the active OMP adapters and missing Pi interfaces.
- OMP disclosures now target an individual action or same-tool group, not Ctrl+O's global expansion state. Invalid and disposed-row links are ignored. Native TSP uses the host's own per-card toggle routing and retains stock tool bodies; plain-terminal links still depend on OMP's opt-in link delivery. No mouse settings are changed; Herdr click/Shift+wheel acceptance remains unverified.
- OMP thinking now streams the newest recorded line in one row and folds when finished. Native sections retain full bodies and toggle controls; final replies and recorded messages are unchanged. Unknown/image-containing ANSI layouts stay native. `/fold off` and disposal restore stock rendering, and `/fold status` names the active OMP adapters separately from missing Pi-only interfaces.
- OMP runtime checks: `scripts/omp-runtime-smoke.mjs` exercises actual installed OMP classes through its legacy extension loader, including both ANSI rows and native TSP descriptions. The row renderer still bounds result scans to the tail 8 KiB (`scripts/omp-rows-ablation.mjs`).

## 1.0.0 — fork of @notrico/pi-fold 3.1.0

- Final replies render natively: no `toolPendingBg` fill, no added padding rows, no gutter change. The work strip still projects the reply row and still folds its leading thinking.
- New `/fold follow on|off` (default on). The newest tool call renders as a fixed-height live window: one heading plus the last three output lines, scrolling in place. A finished action keeps its window until the next action starts and then folds into the work group, so nothing inflates and collapses the instant a command completes. A click opens the full pane; Ctrl+O expansion outranks the window.
- Follow shows thinking as one row whose label streams the newest recorded line. A thinking phase no longer folds and reopens between segments; it folds only when the next action starts.
- Fix the two upstream checks that only passed on POSIX hosts, so `npm test` runs on Windows too.
- Distributed as a git package only (`pi install git:github.com/Ttungx/pi-fold-live`); this fork is not published to npm.
