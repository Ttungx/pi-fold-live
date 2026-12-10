import { actionIntent } from "./action-intent.ts";
import { compactToolTarget, stripControlSequences } from "./compact-target.ts";

/** Built-ins whose result is plain text. Interactive cards keep the host's own rendering. */
export const compactToolNames: readonly string[] = ["read", "bash", "powershell", "grep", "glob", "find", "lsp", "eval", "web_search", "edit", "write", "apply_patch"];

/** One row per tool call is all a reader needs; a running action shows the newest lines only. */
const previewLines = 2;
const tailLimit = 8192;
const rowLimit = 240;

export type ToolBlock = {
  readonly type: "toolCall";
  readonly id: string;
  readonly toolName: string;
  readonly args: unknown;
  readonly result?: { readonly content: readonly unknown[]; readonly details?: unknown };
  readonly isError: boolean;
  readonly isPartial: boolean;
};

/** What a transcript presenter answers: OMP's own card, one compact row, or nothing. */
export type Presentation =
  | "full"
  | "hidden"
  | "compact"
  | { readonly compact: { readonly label?: string; readonly rows?: readonly string[] } }
  | undefined;

type Details = { exitCode?: unknown; truncated?: unknown; truncation?: { truncated?: unknown } };

const shortName = (name: string) => name.split("__").at(-1) || name;

const tailText = (block: ToolBlock): string => {
  const content = block.result?.content ?? [];
  const pieces: string[] = [];
  let length = 0;
  for (let index = content.length - 1; index >= 0 && length < tailLimit; index--) {
    const item = content[index] as { type?: unknown; text?: unknown } | null;
    if (!item || item.type !== "text" || typeof item.text !== "string") continue;
    const room = tailLimit - length;
    const piece = item.text.length > room ? item.text.slice(-room) : item.text;
    pieces.unshift(piece);
    length += piece.length;
  }
  return pieces.join("\n");
};

/** The window only shows the end of the output, in plain text: rows carry no escape sequences. */
function tailRows(block: ToolBlock): string[] {
  const lines = tailText(block).replace(/\r/g, "").split("\n");
  const rows: string[] = [];
  for (let index = lines.length - 1; index >= 0 && rows.length < previewLines; index--) {
    const row = stripControlSequences(lines[index]!.replace(/\t/g, "    ")).trimEnd();
    if (row.trim()) rows.unshift(row.slice(0, rowLimit));
  }
  return rows;
}

/** Structured failure signals only: never inferred from the output prose. */
export function toolRowState(block: ToolBlock): { failed: boolean; truncated: boolean } {
  const details = block.result?.details as Details | undefined;
  const exitCode = details?.exitCode;
  return {
    failed: block.isError === true || (typeof exitCode === "number" && exitCode !== 0),
    truncated: details?.truncation?.truncated === true || details?.truncated === true,
  };
}

/** The row that replaces a tool card: status, tool, and the argument a reader recognizes. */
export function compactToolRow(block: ToolBlock): string {
  const name = shortName(block.toolName);
  const target = compactToolTarget(block.args as Record<string, unknown> | undefined);
  const label = name + (target ? ` · ${target}` : ` · ${actionIntent(block.toolName, block.args)}`);
  if (!block.result) return `… ${label} · preparing`;
  if (block.isPartial) return `▾ ${label} · running`;
  const { failed, truncated } = toolRowState(block);
  return `${failed ? "✗" : "✓"} ${label}${failed ? " · failed" : ""}${truncated ? " · output truncated" : ""}`;
}

/** Compacts the plain built-ins; every other block defers to the host. */
export function presentToolBlock(block: ToolBlock): Presentation {
  if (!block || block.type !== "toolCall") return undefined;
  if (!compactToolNames.includes(shortName(block.toolName))) return undefined;
  return { compact: { label: compactToolRow(block), rows: block.isPartial ? tailRows(block) : undefined } };
}
