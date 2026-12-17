import type { CustomProviderDef, Provider } from "./types";

/**
 * カスタムプロバイダー（v5.1）。
 * ベースURL・API形式（OpenAI互換 / Responses / Anthropic互換）・
 * クライアント識別（User-Agent偽装）を自由に設定できる接続先。
 * 識別はブラウザでUAを変えられないため、中継サーバー側で付ける。
 */

export const CODEX_VERSION = "0.177.0";
export const CODEX_UA = `codex_cli_rs/${CODEX_VERSION} (Windows 10.0.19045; x86_64) WindowsTerminal`;
export const CLAUDE_UA = "claude-cli/2.0.0 (external, cli)";

/** 識別設定から、実際に送るUser-Agentを決める（なしなら null） */
export function identityUa(c: CustomProviderDef): string | null {
  if (c.identity === "codex") return CODEX_UA;
  if (c.identity === "claude") return CLAUDE_UA;
  if (c.identity === "custom") {
    const ua = (c.customUa || "").trim();
    return ua || null;
  }
  return null;
}

/**
 * ベースURLをAPIルートに正規化する。
 * 例：https://api.example.com → https://api.example.com/v1
 *     https://api.example.com/v1/ → https://api.example.com/v1
 *     https://api.example.com/api → https://api.example.com/api
 * 不正なURLは null。
 */
export function normalizeBase(raw: string): string | null {
  let url: URL;
  try {
    url = new URL((raw || "").trim());
  } catch {
    return null;
  }
  if (url.username || url.password || url.search || url.hash) return null;
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return null;
  let path = url.pathname.replace(/\/+$/, "");
  // 末尾にエンドポイントが付いていたら取り除く（貼り間違い吸収）
  path = path.replace(/\/(chat\/completions|responses|messages|models)$/, "");
  if (!path) path = "/v1";
  return url.origin + path;
}

const FORMAT_LABEL: Record<CustomProviderDef["format"], string> = {
  openai: "OpenAI互換",
  responses: "Responses",
  anthropic: "Anthropic互換",
};

export function formatLabel(f: CustomProviderDef["format"]): string {
  return FORMAT_LABEL[f];
}

export function identityLabel(c: CustomProviderDef): string {
  if (c.identity === "codex") return "Codex CLI識別";
  if (c.identity === "claude") return "Claude Code識別";
  if (c.identity === "custom") return "カスタムUA";
  return "識別なし";
}

/** カスタム定義を通常のProviderとして扱える形に変換する */
export function customAsProvider(c: CustomProviderDef): Provider {
  const base = normalizeBase(c.base) || c.base.replace(/\/$/, "");
  const mono = (c.name.trim().slice(0, 2) || "Cu").replace(/^(.)/, (m) => m.toUpperCase());
  return {
    id: c.id,
    name: c.name,
    mono,
    color: "#6B7280",
    type: c.format === "anthropic" ? "anthropic" : c.format === "responses" ? "responses" : "openai",
    base,
    getKeyUrl: "",
    keyHint: "この接続先のAPIキー",
    models: c.defModel ? [c.defModel] : [],
    def: c.defModel || "",
    note: `${base}（${formatLabel(c.format)}・${identityLabel(c)}）`,
    custom: c,
  };
}

/** 追加フォームのプリセット（押すとフォームに値が入る） */
export interface CustomPreset {
  label: string;
  name: string;
  base: string;
  format: CustomProviderDef["format"];
  identity: CustomProviderDef["identity"];
  defModel: string;
}

export const CUSTOM_PRESETS: CustomPreset[] = [
  { label: "Xingchi", name: "Xingchi", base: "https://api.xingchiapi.com/v1", format: "responses", identity: "codex", defModel: "" },
  { label: "OpenAI互換", name: "", base: "", format: "openai", identity: "none", defModel: "" },
  { label: "Responses", name: "", base: "", format: "responses", identity: "none", defModel: "" },
  { label: "Anthropic互換", name: "", base: "", format: "anthropic", identity: "none", defModel: "" },
];
