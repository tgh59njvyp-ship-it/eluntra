import type { CustomEntry, CustomFormat, Identity } from "../types";

/**
 * カスタムプロバイダーの形式・クライアント識別（v8.1.0）。
 * 形式は OpenAI互換 / Responses / Anthropic互換 の3種。
 * 識別（User-Agent偽装）はブラウザでUAを変更できないため、x-ua 系ヘッダーで
 * カスタム専用中継（/api/custom-proxy）へ渡し、サーバー側で本物のUAとして付ける。
 */

export const CODEX_VERSION = "0.177.0";
export const CODEX_UA = `codex_cli_rs/${CODEX_VERSION} (Windows 10.0.19045; x86_64) WindowsTerminal`;
export const CLAUDE_UA = "claude-cli/2.0.0 (external, cli)";

export function customFormat(entry: CustomEntry): CustomFormat {
  return entry.format === "responses" || entry.format === "anthropic" ? entry.format : "openai";
}

export function customIdentity(entry: CustomEntry): Identity {
  return entry.identity === "codex" || entry.identity === "claude" || entry.identity === "custom"
    ? entry.identity
    : "none";
}

/** 識別設定から、実際に送るUser-Agentを決める（なしなら null） */
export function identityUa(entry: CustomEntry): string | null {
  const id = customIdentity(entry);
  if (id === "codex") return CODEX_UA;
  if (id === "claude") return CLAUDE_UA;
  if (id === "custom") {
    const ua = (entry.customUa || "").trim();
    return ua || null;
  }
  return null;
}

/** 中継サーバーへ渡す識別ヘッダー（サーバー側でUser-Agent等に変換される） */
export function identityHeaders(entry: CustomEntry | undefined): Record<string, string> {
  if (!entry) return {};
  const ua = identityUa(entry);
  if (!ua) return {};
  const h: Record<string, string> = { "x-ua": encodeURIComponent(ua) };
  if (customIdentity(entry) === "codex") {
    h["x-ua-originator"] = "codex_cli_rs";
    h["x-ua-version"] = CODEX_VERSION;
    // Sub2API系の codex_cli_only フィンガープリント判定（session-id / x-codex-window-id 必須）対策。
    // 実ヘッダーは中継サーバー側で付ける
    h["x-ua-codex-fingerprint"] = "1";
  }
  if (customIdentity(entry) === "claude") {
    h["x-ua-claude-fingerprint"] = "1";
  }
  return h;
}

/**
 * ベースURLをAPIルートに正規化する。
 * 例：https://api.example.com → https://api.example.com/v1
 *     https://api.example.com/v1/ → https://api.example.com/v1
 *     https://api.example.com/api → https://api.example.com/api
 * 不正なURLは null。
 */
export function normalizeCustomBase(raw: string): string | null {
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
  path = path.replace(/\/(chat\/completions|responses|messages|models)$/, "");
  if (!path) path = "/v1";
  return url.origin + path;
}

export function formatLabel(f: CustomFormat): string {
  return f === "responses" ? "Responses" : f === "anthropic" ? "Anthropic互換" : "OpenAI互換";
}

export function identityLabel(entry: CustomEntry): string {
  const id = customIdentity(entry);
  if (id === "codex") return "Codex CLI識別";
  if (id === "claude") return "Claude Code識別";
  if (id === "custom") return "カスタムUA";
  return "識別なし";
}

/** 追加時のプリセット（押すとその設定でカスタムが作られ、展開される） */
export interface CustomPreset {
  label: string;
  name: string;
  base: string;
  format: CustomFormat;
  identity: Identity;
  defModel?: string;
}

export const CUSTOM_PRESETS: CustomPreset[] = [
  { label: "Xingchi", name: "Xingchi", base: "https://api.xingchiapi.com/v1", format: "responses", identity: "codex", defModel: "gpt-6.1-sol" },
  { label: "OpenAI互換", name: "", base: "", format: "openai", identity: "none" },
  { label: "Responses", name: "", base: "", format: "responses", identity: "none" },
  { label: "Anthropic互換", name: "", base: "", format: "anthropic", identity: "none" },
];
