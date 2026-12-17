/* Eluntra v6 共通型定義（新規設計）
   保存データの形は旧版と互換：localStorage の JSON 構造をそのまま読み書きする。 */

/** アダプターの種類。openai = OpenAI互換 Chat Completions を使う会社 */
export type AdapterKind =
  | "openai"
  | "responses"
  | "gemini"
  | "anthropic"
  | "cohere"
  | "perplexity"
  | "github"
  | "replicate"
  | "bedrock"
  | "azure"
  | "vertex";

/** キー入力欄（複数欄対応） */
export interface KeyFieldDef {
  id: string;
  label: string;
  secret?: boolean;
  /** true なら空欄でも入力完了とみなす（カスタムのAPIキーなど） */
  optional?: boolean;
  placeholder: string;
  hint?: string;
}

export interface ProviderDef {
  id: string;
  name: string;
  /** ロゴ代わりの2文字タイル（公式ロゴ画像は使わず文字＋色で表す） */
  mono: string;
  color: string;
  kind: AdapterKind;
  /** APIベースURL。{account} は Cloudflare の Account ID に置換される */
  base: string;
  keyUrl: string;
  keyHint: string;
  /** 1欄キーでない会社だけ指定。保存時は "::" 区切りでこの順に結合（旧版と同一形式） */
  fields?: KeyFieldDef[];
  /** 初期モデル（実在が確認できるIDのみ。一覧取得で実データに置き換わる） */
  models: string[];
  defaultModel: string;
  /** チャットパスの上書き（Perplexity 等） */
  chatPath?: string;
  /** 一覧取得の扱い: "none" = 一覧APIなし */
  modelsMode?: "standard" | "none" | "catalog" | "deployments" | "foundation" | "tags";
  modelsUrl?: string;
  local?: boolean;
  /** カスタムプロバイダー用：Vercelバックエンド（/api/custom-proxy）経由で通信し、CORS制限を回避する */
  backendProxy?: boolean;
  /** カスタムプロバイダーの場合、その定義（形式・識別） */
  custom?: CustomEntry;
  noKey?: boolean;
  vision?: boolean;
  reasoning?: boolean;
  note?: string;
  modelsNote?: string;
}

export type Role = "user" | "assistant";

export interface Attachment {
  name: string;
  kind: "text" | "image";
  text?: string;
  dataUrl?: string;
  mime?: string;
}

export interface SourceLink {
  title: string;
  url: string;
}

export interface ChatMessage {
  role: Role;
  content: string;
  model?: string;
  pending?: boolean;
  steps?: string[];
  sources?: SourceLink[];
  attachments?: Attachment[];
  metaNote?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  provider: string;
  model: string;
  messages: ChatMessage[];
  created: number;
  providerAtSend?: string;
  kind?: "chat" | "code";
}

export interface Note {
  id: string;
  title: string;
  content: string;
  created: number;
}

export type Effort = "low" | "medium" | "high" | "super";

export interface AppConfig {
  provider: string;
  models: Record<string, string>;
  system: string;
  temp: number;
  agent: boolean;
  /** 検索ピル：ONのとき送信はエージェント経由で、まずWeb検索してから回答する */
  webSearch: boolean;
  /** v8.0.0 でコードモードは廃止しチャット一本化した。旧データ互換のため "code" の値は
     読み込み時に "chat" へ寄せる（store.ts の initialState）。型は互換のため残す。 */
  mode: "chat" | "code";
  effort: Effort;
  proxyOn: boolean;
}

export interface ModelMeta {
  fetchedAt?: number;
  note?: string;
}

/** カスタムプロバイダーのAPI形式 */
export type CustomFormat = "openai" | "responses" | "anthropic";
/** クライアント識別（User-Agent偽装の種類） */
export type Identity = "none" | "codex" | "claude" | "custom";

/** ユーザーが自分で作るカスタムプロバイダー（キーを含む。ログイン中はアカウント同期の対象） */
export interface CustomEntry {
  id: string;
  name: string;
  base: string;
  key: string;
  /** API形式（省略時は openai。旧データ互換） */
  format?: CustomFormat;
  /** クライアント識別（省略時は none。旧データ互換） */
  identity?: Identity;
  /** identity が custom のときに送るUser-Agent */
  customUa?: string;
  /** 初期モデルID（任意。一覧取得で更新できる） */
  defModel?: string;
}

export interface TestResult {
  ok: boolean;
  msg: string;
}

export type KeyState = "ok" | "set" | "none";
