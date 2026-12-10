import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { presentToolBlock, type ToolBlock } from "./src/omp19-rows.ts";

/** OMP 19 replaced upstream pi-tui, so its extensions are drawn by transcript presenters. */
const hasTranscriptPresenters = (pi: ExtensionAPI) =>
  typeof (pi as { registerTranscriptPresenter?: unknown }).registerTranscriptPresenter === "function";

type PresenterSetting = {
  isConfigured(scope: unknown): boolean;
  get(scope: unknown): boolean;
  override(scope: unknown, value: boolean): void;
};

/** OMP 19 draws tool blocks itself; a presenter folds each one into a single row. */
function registerOmpFold(pi: ExtensionAPI): void {
  const setting = (pi.pi as unknown as { cfgExtensionTranscriptPresenters?: PresenterSetting }).cfgExtensionTranscriptPresenters;
  const settings = (pi.pi as unknown as { settings?: unknown }).settings;
  if (!setting || settings === undefined) return;
  const current = () => setting.get(settings);
  // Pin the default this extension needs. A configured value, from the user or an overlay, always wins.
  if (!setting.isConfigured(settings)) setting.override(settings, true);
  pi.registerCommand("fold", {
    description: "Fold tool activity into one compact row per action: /fold [on|off|toggle|status]",
    handler: async (args, ctx) => {
      const action = (args ?? "").trim().toLowerCase();
      if (action === "on" || action === "off" || action === "toggle") setting.override(settings, action === "toggle" ? !current() : action === "on");
      else if (action && action !== "status") {
        ctx.ui.notify("Use /fold [on|off|toggle|status]", "info");
        return;
      }
      ctx.ui.notify(`Pi Fold: ${current() ? "on" : "off"} — one compact row per tool action`, "info");
    },
  });
  pi.registerTranscriptPresenter(block => presentToolBlock(block as ToolBlock));
}

export default async function piFold(pi: ExtensionAPI): Promise<void> {
  if (hasTranscriptPresenters(pi)) return registerOmpFold(pi);
  // A computed specifier keeps OMP 19's extension graph from collecting pi-tui modules it refuses,
  // and keeps Pi from resolving packages it does not ship.
  const legacyEntry = "./src/pi-entry.ts";
  const legacy = (await import(legacyEntry)) as { default: (api: ExtensionAPI) => Promise<void> };
  await legacy.default(pi);
}
