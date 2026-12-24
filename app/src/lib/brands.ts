import type { ProviderDef } from "./types";

/**
 * モデルIDの先頭（gpt / claude / gemini 等）から開発元の会社を判定する。
 * メジャーなモデルには会社のロゴ画像を付けるための対応表。
 * ロゴは public/logos/<logoId>.svg に同梱されているものだけ使う。
 */
export interface Brand {
  name: string;
  /** ロゴ画像のID（ProviderTile の pid として渡す）。なければモノグラム表示 */
  logoId?: string;
  mono: string;
  color: string;
}

const BRANDS: Record<string, Brand> = {
  openai: { name: "OpenAI", logoId: "openai", mono: "OA", color: "#191919" },
  anthropic: { name: "Anthropic", logoId: "anthropic", mono: "An", color: "#B45A2D" },
  google: { name: "Google", logoId: "gemini", mono: "Go", color: "#1A56DB" },
  meta: { name: "Meta", mono: "Me", color: "#0082FB" },
  mistral: { name: "Mistral AI", logoId: "mistral", mono: "Mi", color: "#E85D04" },
  deepseek: { name: "DeepSeek", logoId: "deepseek", mono: "De", color: "#2B4BFF" },
  xai: { name: "xAI", logoId: "xai", mono: "xA", color: "#111111" },
  qwen: { name: "Qwen（Alibaba）", mono: "Qw", color: "#6C3CE9" },
  cohere: { name: "Cohere", logoId: "cohere", mono: "Co", color: "#0F4C3A" },
  perplexity: { name: "Perplexity", logoId: "perplexity", mono: "Px", color: "#0E6E6E" },
  microsoft: { name: "Microsoft", mono: "Ms", color: "#0F5FA8" },
  nvidia: { name: "NVIDIA", logoId: "nvidia", mono: "Nv", color: "#4A7A0F" },
  ai21: { name: "AI21 Labs", logoId: "ai21", mono: "A2", color: "#5B3A8A" },
  alephalpha: { name: "Aleph Alpha", logoId: "alephalpha", mono: "AA", color: "#3D5A45" },
  zhipu: { name: "Zhipu AI（GLM）", mono: "Gl", color: "#3859FF" },
  moonshot: { name: "Moonshot AI（Kimi）", mono: "Ki", color: "#16161A" },
  minimax: { name: "MiniMax", mono: "MM", color: "#E73562" },
  baidu: { name: "Baidu（ERNIE）", mono: "Er", color: "#2932E1" },
  tencent: { name: "Tencent（Hunyuan）", mono: "Hu", color: "#0052D9" },
  bytedance: { name: "ByteDance（Doubao）", mono: "Do", color: "#325AB4" },
  yi: { name: "01.AI（Yi）", mono: "Yi", color: "#003425" },
  upstage: { name: "Upstage（Solar）", mono: "So", color: "#5B4BC4" },
  reka: { name: "Reka", mono: "Re", color: "#7A3B69" },
  falcon: { name: "TII（Falcon）", mono: "Fa", color: "#0C4A8A" },
  amazon: { name: "Amazon", logoId: "bedrock", mono: "Am", color: "#8A5A00" },
  ibm: { name: "IBM（Granite）", mono: "Gr", color: "#0F62FE" },
  snowflake: { name: "Snowflake（Arctic）", mono: "Ar", color: "#29B5E8" },
  databricks: { name: "Databricks（DBRX）", mono: "Db", color: "#FF3621" },
  nous: { name: "Nous Research", mono: "No", color: "#5A4632" },
  openchat: { name: "OpenChat", mono: "Oc", color: "#3D5A45" },
};

/** モデルIDのベンダー接頭辞（openai/gpt-… の openai 部分）→ ブランド */
const VENDOR_PREFIX: Record<string, string> = {
  openai: "openai",
  anthropic: "anthropic",
  google: "google",
  "meta-llama": "meta",
  meta: "meta",
  mistralai: "mistral",
  mistral: "mistral",
  deepseek: "deepseek",
  "x-ai": "xai",
  xai: "xai",
  qwen: "qwen",
  alibaba: "qwen",
  cohere: "cohere",
  perplexity: "perplexity",
  microsoft: "microsoft",
  nvidia: "nvidia",
  ai21: "ai21",
  "ai21labs": "ai21",
  thudm: "zhipu",
  zhipuai: "zhipu",
  moonshotai: "moonshot",
  moonshot: "moonshot",
  minimax: "minimax",
  baidu: "baidu",
  tencent: "tencent",
  bytedance: "bytedance",
  "01-ai": "yi",
  upstage: "upstage",
  rekaai: "reka",
  reka: "reka",
  tiiuae: "falcon",
  amazon: "amazon",
  ibm: "ibm",
  ibmgranite: "ibm",
  snowflake: "snowflake",
  databricks: "databricks",
  nousresearch: "nous",
};

/** モデル名の先頭パターン → ブランドキー */
const NAME_PATTERNS: Array<[RegExp, string]> = [
  [/^(gpt|chatgpt|o1|o3|o4|dall-e|whisper|tts|text-embedding|codex)/, "openai"],
  [/^claude/, "anthropic"],
  [/^(gemini|gemma|learnlm)/, "google"],
  [/^grok/, "xai"],
  [/^llama/, "meta"],
  [/^(mistral|mixtral|ministral|codestral|pixtral|magistral|voxtral|devstral)/, "mistral"],
  [/^deepseek/, "deepseek"],
  [/^(qwen|qwq|qvq)/, "qwen"],
  [/^(command|embed-(english|multilingual)|rerank)/, "cohere"],
  [/^sonar/, "perplexity"],
  [/^phi/, "microsoft"],
  [/^jamba/, "ai21"],
  [/^luminous/, "alephalpha"],
  [/^nemotron/, "nvidia"],
  [/^(glm|chatglm|cogview|cogvideo)/, "zhipu"],
  [/^(kimi|moonshot)/, "moonshot"],
  [/^(minimax|abab)/, "minimax"],
  [/^ernie/, "baidu"],
  [/^hunyuan/, "tencent"],
  [/^doubao/, "bytedance"],
  [/^yi/, "yi"],
  [/^solar/, "upstage"],
  [/^reka/, "reka"],
  [/^falcon/, "falcon"],
  [/^(nova|titan)/, "amazon"],
  [/^granite/, "ibm"],
  [/^arctic/, "snowflake"],
  [/^dbrx/, "databricks"],
  [/^hermes/, "nous"],
  [/^openchat/, "openchat"],
];

/**
 * モデルIDから開発元ブランドを判定する。
 * 判定できない場合は接続先プロバイダー自身のタイルにフォールバックする。
 */
export function brandOf(modelId: string, provider: ProviderDef): Brand {
  const id = (modelId || "").trim().toLowerCase();
  // "openai/gpt-6-astra" のようなベンダー接頭辞を優先
  const slash = id.indexOf("/");
  if (slash > 0) {
    const vendor = VENDOR_PREFIX[id.slice(0, slash)];
    if (vendor) return BRANDS[vendor];
  }
  const name = slash > 0 ? id.slice(id.lastIndexOf("/") + 1) : id;
  // Bedrock形式 "anthropic.claude-…" / "meta.llama-…" のドット接頭辞
  const dot = name.indexOf(".");
  if (dot > 0) {
    const vendor = VENDOR_PREFIX[name.slice(0, dot)];
    if (vendor) return BRANDS[vendor];
  }
  for (const [re, key] of NAME_PATTERNS) {
    if (re.test(name)) return BRANDS[key];
  }
  return { name: provider.name, logoId: provider.id, mono: provider.mono, color: provider.color };
}
