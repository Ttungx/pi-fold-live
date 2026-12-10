/** Terminal control sequences and invisible formatting characters never reach a one-row label. */
const escapes = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)?|\x1b\[[0-?]*[ -/]*[@-~]/gu;
const formats = /[\x00-\x08\x0b-\x1f\x7f-\x9f]|\p{Cf}/gu;

export function stripControlSequences(value: string): string {
  return value.replace(escapes, "").replace(formats, " ");
}

const targetKeys = ["command", "path", "file_path", "pattern", "query", "url", "prompt"] as const;

/** The one argument a reader recognizes the action by, in the order the built-ins name it. */
export function compactToolTarget(args: Record<string, unknown> | null | undefined, strip = stripControlSequences): string {
  if (!args || typeof args !== "object") return "";
  for (const key of targetKeys) {
    const value = args[key];
    if (typeof value !== "string" || !value.trim()) continue;
    const target = strip(value.slice(0, 4096)).replace(/\s+/g, " ").trim();
    if (target) return target.slice(0, 120);
  }
  return "";
}
