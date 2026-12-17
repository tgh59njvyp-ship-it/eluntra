import type { Provider } from "./types";

/**
 * 対応プロバイダー30社の定義（v5.0）。
 * 初期モデル一覧は「実在が確認できるIDだけ」を置く。実際に使えるモデルは
 * キーで各社の一覧APIから取得して更新する（一覧APIが無い会社は modelsNote で明示）。
 */
export const PROVIDERS: Provider[] = [
  {
    id: "openai", name: "OpenAI", mono: "OA", color: "#191919", type: "openai",
    base: "https://api.openai.com/v1",
    getKeyUrl: "https://platform.openai.com/api-keys", keyHint: "sk-… で始まるキー",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4.1", "gpt-4.1-mini", "gpt-4.1-nano", "o4-mini"],
    def: "gpt-4o-mini", caps: { vision: true, tools: true, reasoning: true },
  },
  {
    id: "gemini", name: "Google Gemini", mono: "Ge", color: "#1A56DB", type: "gemini",
    base: "https://generativelanguage.googleapis.com/v1beta",
    getKeyUrl: "https://aistudio.google.com/apikey", keyHint: "Google AI Studioで無料取得できます",
    models: ["gemini-3.5-flash-lite", "gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash", "gemini-2.0-flash-lite"],
    def: "gemini-3.5-flash-lite", caps: { vision: true, tools: true, reasoning: true },
  },
  {
    id: "anthropic", name: "Anthropic", mono: "An", color: "#B45A2D", type: "anthropic",
    base: "https://api.anthropic.com/v1",
    getKeyUrl: "https://console.anthropic.com/settings/keys", keyHint: "sk-ant-… で始まるキー",
    models: ["claude-sonnet-4-20250514", "claude-3-7-sonnet-20250224", "claude-3-5-sonnet-20241022", "claude-3-5-haiku-20241022"],
    def: "claude-sonnet-4-20250514", caps: { vision: true, tools: true, reasoning: true },
  },
  {
    id: "mistral", name: "Mistral AI", mono: "Mi", color: "#E85D04", type: "openai",
    base: "https://api.mistral.ai/v1",
    getKeyUrl: "https://console.mistral.ai/api-keys", keyHint: "MistralコンソールのAPIキー",
    models: ["mistral-large-latest", "mistral-medium-latest", "mistral-small-latest", "open-mistral-nemo", "codestral-latest"],
    def: "mistral-small-latest", caps: { tools: true },
  },
  {
    id: "groq", name: "Groq", mono: "Gr", color: "#3A3A3A", type: "openai",
    base: "https://api.groq.com/openai/v1",
    getKeyUrl: "https://console.groq.com/keys", keyHint: "gsk_… で始まるキー（無料枠あり）",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3-32b"],
    def: "llama-3.3-70b-versatile", caps: { tools: true },
    note: "2026-11-07確認：Groqの無料枠にLlamaのチャットモデルは無くなっています（gpt-oss等が無料枠の対象）。一覧はキーで取得したものが正確です。",
  },
  {
    id: "openrouter", name: "OpenRouter", mono: "OR", color: "#5B4BC4", type: "openai",
    base: "https://openrouter.ai/api/v1",
    getKeyUrl: "https://openrouter.ai/settings/keys", keyHint: "sk-or-… で始まるキー（無料モデルあり）",
    models: ["openai/gpt-4o-mini", "anthropic/claude-3.5-sonnet", "google/gemini-2.0-flash-001", "meta-llama/llama-3.3-70b-instruct", "deepseek/deepseek-chat", "qwen/qwen-2.5-72b-instruct"],
    def: "openai/gpt-4o-mini", caps: { vision: true, tools: true },
  },
  {
    id: "cohere", name: "Cohere", mono: "Co", color: "#0F4C3A", type: "cohere",
    base: "https://api.cohere.com",
    getKeyUrl: "https://dashboard.cohere.com/api-keys", keyHint: "Cohereダッシュボードのキー（試用キーあり）",
    models: ["command-a-03-2025", "command-r7b-12-2024", "command-r-plus-08-2024", "command-r-08-2024"],
    def: "command-a-03-2025", caps: { tools: true },
  },
  {
    id: "cloudflare", name: "Cloudflare Workers AI", mono: "CF", color: "#F38020", type: "openai",
    base: "https://api.cloudflare.com/client/v4/accounts/{account}/ai/v1",
    getKeyUrl: "https://dash.cloudflare.com/profile/api-tokens", keyHint: "APIトークン",
    models: ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/meta/llama-3.1-8b-instruct", "@cf/qwen/qwen1.5-14b-chat", "@cf/mistral/mistral-7b-instruct-v0.2"],
    def: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    dualKey: true,
    keyFields: [
      { id: "acct", label: "Account ID", placeholder: "Account ID", hint: "Cloudflareダッシュボードで確認できます" },
      { id: "token", label: "APIトークン", secret: true, placeholder: "APIトークン" },
    ],
  },
  {
    id: "sambanova", name: "SambaNova Cloud", mono: "SN", color: "#EE7624", type: "openai",
    base: "https://api.sambanova.ai/v1",
    getKeyUrl: "https://cloud.sambanova.ai/apis", keyHint: "SambaNova CloudのAPIキー",
    models: ["Meta-Llama-3.3-70B-Instruct", "Meta-Llama-3.1-8B-Instruct", "DeepSeek-R1", "Qwen2.5-72B-Instruct"],
    def: "Meta-Llama-3.3-70B-Instruct", caps: { tools: true },
    note: "ブラウザから直接つなげないため、サーバー経由（設定の「接続」）がオンのときだけ使えます。",
  },
  {
    id: "deepseek", name: "DeepSeek", mono: "De", color: "#2B4BFF", type: "openai",
    base: "https://api.deepseek.com/v1",
    getKeyUrl: "https://platform.deepseek.com/api_keys", keyHint: "sk-… で始まるキー",
    models: ["deepseek-chat", "deepseek-reasoner"],
    def: "deepseek-chat", caps: { reasoning: true, tools: true },
  },
  {
    id: "xai", name: "xAI", mono: "xA", color: "#000000", type: "openai",
    base: "https://api.x.ai/v1",
    getKeyUrl: "https://console.x.ai/", keyHint: "xai-… で始まるキー",
    models: ["grok-4", "grok-3", "grok-3-mini", "grok-code-fast-1"],
    def: "grok-3-mini", caps: { vision: true, tools: true, reasoning: true },
  },
  {
    id: "together", name: "Together AI", mono: "To", color: "#0C6FFF", type: "openai",
    base: "https://api.together.xyz/v1",
    getKeyUrl: "https://api.together.xyz/settings/api-keys", keyHint: "TogetherのAPIキー",
    models: ["meta-llama/Llama-3.3-70B-Instruct-Turbo", "deepseek-ai/DeepSeek-V3", "Qwen/Qwen2.5-72B-Instruct-Turbo", "mistralai/Mixtral-8x22B-Instruct-v0.1"],
    def: "meta-llama/Llama-3.3-70B-Instruct-Turbo", caps: { tools: true },
  },
  {
    id: "fireworks", name: "Fireworks AI", mono: "Fw", color: "#5019C5", type: "openai",
    base: "https://api.fireworks.ai/inference/v1",
    getKeyUrl: "https://fireworks.ai/account/api-keys", keyHint: "FireworksのAPIキー",
    models: ["accounts/fireworks/models/llama-v3p3-70b-instruct", "accounts/fireworks/models/deepseek-v3", "accounts/fireworks/models/qwen2p5-72b-instruct"],
    def: "accounts/fireworks/models/llama-v3p3-70b-instruct", caps: { tools: true },
  },
  {
    id: "cerebras", name: "Cerebras", mono: "Ce", color: "#F15A29", type: "openai",
    base: "https://api.cerebras.ai/v1",
    getKeyUrl: "https://cloud.cerebras.ai/platform/", keyHint: "csk-… で始まるキー（無料枠あり）",
    models: ["llama-3.3-70b", "llama3.1-8b", "qwen-3-32b"],
    def: "llama-3.3-70b", caps: { tools: true },
  },
  {
    id: "perplexity", name: "Perplexity", mono: "Px", color: "#20808D", type: "openai",
    base: "https://api.perplexity.ai",
    chatPath: "/chat/completions",
    modelsPath: "none",
    getKeyUrl: "https://www.perplexity.ai/settings/api", keyHint: "pplx-… で始まるキー",
    models: ["sonar", "sonar-pro", "sonar-reasoning-pro", "sonar-deep-research"],
    def: "sonar", caps: { vision: true, reasoning: true },
    modelsNote: "Perplexityにはモデル一覧APIがありません（公式仕様）。一覧は公式ドキュメント記載のモデルです。回答には検索の引用（citations）が付く場合があり、その場合は出典として表示します。",
  },
  {
    id: "nvidia", name: "NVIDIA NIM", mono: "NV", color: "#76B900", type: "openai",
    base: "https://integrate.api.nvidia.com/v1",
    getKeyUrl: "https://build.nvidia.com/explore/discover", keyHint: "nvapi-… で始まるキー（無料枠あり）",
    models: ["meta/llama-3.3-70b-instruct", "deepseek-ai/deepseek-r1", "nvidia/llama-3.1-nemotron-70b-instruct", "mistralai/mixtral-8x7b-instruct-v0.1"],
    def: "meta/llama-3.3-70b-instruct", caps: { tools: true },
  },
  {
    id: "huggingface", name: "Hugging Face", mono: "HF", color: "#FFD21E", type: "openai",
    base: "https://router.huggingface.co/v1",
    getKeyUrl: "https://huggingface.co/settings/tokens", keyHint: "hf_… で始まるトークン（読み取り権限）",
    models: ["meta-llama/Llama-3.3-70B-Instruct", "deepseek-ai/DeepSeek-R1", "Qwen/Qwen2.5-72B-Instruct"],
    def: "meta-llama/Llama-3.3-70B-Instruct", caps: { tools: true },
    note: "Inference Providers経由のルーターです。使えるモデルは契約しているプロバイダー側の状況で変わります。",
  },
  {
    id: "replicate", name: "Replicate", mono: "Re", color: "#191919", type: "replicate",
    base: "https://api.replicate.com/v1",
    getKeyUrl: "https://replicate.com/account/api-tokens", keyHint: "r8_… で始まるトークン",
    models: ["meta/meta-llama-3.1-405b-instruct", "meta/meta-llama-3-70b-instruct", "meta/meta-llama-3-8b-instruct", "mistralai/mixtral-8x7b-instruct-v0.1"],
    def: "meta/meta-llama-3-70b-instruct",
    modelsNote: "ReplicateにはLLM専用のモデル一覧APIがないため、公式の言語モデルを初期値として表示しています。チャットは Predictions API（非ストリーミング、完了まで待つ方式）で実行します。実キーでの動作は未検証です。",
  },
  {
    id: "bedrock", name: "Amazon Bedrock", mono: "Be", color: "#FF9900", type: "bedrock",
    base: "https://bedrock-runtime.us-east-1.amazonaws.com",
    getKeyUrl: "https://console.aws.amazon.com/iam/home#/security_credentials", keyHint: "AWSアクセスキー",
    models: ["anthropic.claude-3-5-sonnet-20241022-v2:0", "anthropic.claude-3-haiku-20240307-v1:0", "meta.llama3-3-70b-instruct-v1:0", "amazon.nova-pro-v1:0", "amazon.nova-lite-v1:0"],
    def: "anthropic.claude-3-5-sonnet-20241022-v2:0", caps: { vision: true, tools: true },
    keyFields: [
      { id: "accessKey", label: "アクセスキーID", placeholder: "AKIA…" },
      { id: "secret", label: "シークレットアクセスキー", secret: true, placeholder: "シークレットキー" },
      { id: "region", label: "リージョン", placeholder: "us-east-1", hint: "例：us-east-1 / ap-northeast-1。モデルごとに有効なリージョンが違います" },
    ],
    modelsNote: "モデル取得は Bedrock の foundation-models API（SigV4署名つき）で行います。チャットは Converse API（非ストリーミング）です。ブラウザ／中継のCORSやIAM権限で失敗する場合があり、実キーでの動作は未検証です。",
    note: "AWS SigV4署名をブラウザ内で生成して送信します。キーは端末内にのみ保存されます。",
  },
  {
    id: "azure", name: "Azure AI Foundry", mono: "Az", color: "#0078D4", type: "azure",
    base: "",
    getKeyUrl: "https://ai.azure.com/", keyHint: "Azure OpenAIのキー",
    models: ["gpt-4o", "gpt-4o-mini"],
    def: "gpt-4o",
    keyFields: [
      { id: "endpoint", label: "エンドポイントURL", placeholder: "https://（リソース名）.openai.azure.com", hint: "Azureポータルの「キーとエンドポイント」にあります" },
      { id: "key", label: "APIキー", secret: true, placeholder: "APIキー（api-keyヘッダーで送信）" },
    ],
    modelsNote: "モデル名はAzure側の「デプロイ名」です。一覧取得はデプロイ一覧APIを試みます（権限がない場合は失敗し、初期値のままになります）。実キーでの動作は未検証です。",
    note: "エンドポイントはリソースごとに異なります。モデル選択で選ぶ名前がそのままデプロイ名として使われます。",
  },
  {
    id: "vertex", name: "Google Vertex AI", mono: "Vx", color: "#4285F4", type: "vertex",
    base: "",
    getKeyUrl: "https://console.cloud.google.com/apis/credentials", keyHint: "gcloudで取得するアクセストークン",
    models: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],
    def: "gemini-2.5-flash", caps: { vision: true, reasoning: true },
    keyFields: [
      { id: "project", label: "プロジェクトID", placeholder: "my-project-id" },
      { id: "location", label: "ロケーション", placeholder: "us-central1", hint: "例：us-central1 / asia-northeast1" },
      { id: "token", label: "アクセストークン", secret: true, placeholder: "ya29.… など", hint: "アクセストークンは約1時間で失効します。期限切れのときは新しいトークンを貼り直してください（gcloud auth print-access-token で取得）" },
    ],
    modelsNote: "Vertex AIにはこの用途の一覧APIを使わないため、Vertexで実在するGeminiのIDを初期値として表示しています。実キー（トークン）での動作は未検証です。",
  },
  {
    id: "githubmodels", name: "GitHub Models", mono: "GM", color: "#24292F", type: "openai",
    base: "https://models.github.ai/inference",
    modelsUrl: "https://models.github.ai/catalog/models",
    getKeyUrl: "https://github.com/settings/tokens", keyHint: "GitHubのPAT（Modelsの権限つき）",
    models: ["openai/gpt-4.1", "openai/gpt-4o", "openai/gpt-4o-mini", "meta/llama-3.3-70b-instruct"],
    def: "openai/gpt-4o-mini", caps: { vision: true, tools: true },
    note: "認証はGitHubのパーソナルアクセストークンです。モデルIDは publisher/model 形式です。",
  },
  {
    id: "ai21", name: "AI21 Labs", mono: "A2", color: "#7C3AED", type: "openai",
    base: "https://api.ai21.com/studio/v1",
    chatPath: "/chat/completions",
    getKeyUrl: "https://studio.ai21.com/account/api-key", keyHint: "AI21 StudioのAPIキー",
    models: ["jamba-large", "jamba-mini"],
    def: "jamba-mini",
    modelsNote: "AI21には一覧APIが確認できないため、取得に失敗した場合は公式のJamba系モデル（jamba-large / jamba-mini）を初期値として案内します。",
  },
  {
    id: "alephalpha", name: "Aleph Alpha", mono: "AA", color: "#000000", type: "openai",
    base: "https://api.aleph-alpha.com",
    chatPath: "/chat/completions",
    getKeyUrl: "https://app.aleph-alpha.com/", keyHint: "Aleph AlphaのAPIトークン",
    models: ["luminous-extended", "luminous-base", "luminous-supreme"],
    def: "luminous-extended",
    modelsNote: "Aleph Alphaの本来のAPIは独自形式（/complete等）で、OpenAI互換のチャット形式とは異なります。本実装は互換形式での送信を試みるもので、実キーでの動作は未検証です。失敗する場合はその旨のエラーが表示されます。",
  },
  {
    id: "novita", name: "Novita AI", mono: "No", color: "#6366F1", type: "openai",
    base: "https://api.novita.ai/v3/openai",
    getKeyUrl: "https://novita.ai/settings/key-management", keyHint: "sk-… で始まるキー",
    models: ["meta-llama/llama-3.3-70b-instruct", "deepseek/deepseek-v3", "qwen/qwen2.5-72b-instruct"],
    def: "meta-llama/llama-3.3-70b-instruct", caps: { tools: true },
  },
  {
    id: "hyperbolic", name: "Hyperbolic", mono: "Hy", color: "#C1F32D", type: "openai",
    base: "https://api.hyperbolic.xyz/v1",
    getKeyUrl: "https://app.hyperbolic.xyz/settings", keyHint: "HyperbolicのAPIキー",
    models: ["meta-llama/Meta-Llama-3.1-70B-Instruct", "Qwen/Qwen2.5-72B-Instruct", "deepseek-ai/DeepSeek-V2.5"],
    def: "meta-llama/Meta-Llama-3.1-70B-Instruct", caps: { tools: true },
  },
  {
    id: "siliconflow", name: "SiliconFlow", mono: "Si", color: "#6E29F6", type: "openai",
    base: "https://api.siliconflow.cn/v1",
    getKeyUrl: "https://cloud.siliconflow.cn/account/ak", keyHint: "sk-… で始まるキー",
    models: ["deepseek-ai/DeepSeek-V3", "Qwen/Qwen2.5-72B-Instruct", "meta-llama/Meta-Llama-3.1-70B-Instruct"],
    def: "deepseek-ai/DeepSeek-V3", caps: { tools: true },
  },
  {
    id: "ollama", name: "Ollama（ローカル）", mono: "Ol", color: "#000000", type: "openai",
    base: "http://localhost:11434/v1",
    getKeyUrl: "https://ollama.com/download", keyHint: "キー不要（空欄で接続テストできます）",
    models: ["llama3.3", "llama3.2", "qwen2.5", "gemma3", "phi4"],
    def: "llama3.2", local: true, noKey: true, caps: { tools: true },
    keyFields: [
      { id: "base", label: "ベースURL", placeholder: "http://localhost:11434/v1", hint: "スマホからは自分のPCのlocalhostには届きません。使えるのは、Ollamaが動いている同じ端末のブラウザ、または同一ネットワークで到達できるアドレスを指定した場合のみです" },
    ],
    modelsNote: "モデル一覧は /v1/models、失敗した場合は /api/tags から取得します。導入済みモデルだけが返ります。",
  },
  {
    id: "lmstudio", name: "LM Studio（ローカル）", mono: "LM", color: "#0000FF", type: "openai",
    base: "http://localhost:1234/v1",
    getKeyUrl: "https://lmstudio.ai/", keyHint: "キー不要（空欄で接続テストできます）",
    models: ["local-model"],
    def: "local-model", local: true, noKey: true,
    keyFields: [
      { id: "base", label: "ベースURL", placeholder: "http://localhost:1234/v1", hint: "LM Studioでローカルサーバーを起動し、モデルを読み込んでから使ってください。スマホからは自分のPCのlocalhostには届きません（同一端末／同一ネットワークで到達できる場合のみ）" },
    ],
    modelsNote: "初期値の local-model は仮の名前です。「一覧を取得」で、読み込み済みモデルの実際のIDに更新してください。",
  },
  {
    id: "llamacpp", name: "llama.cpp（ローカル）", mono: "Lc", color: "#8B5E3C", type: "openai",
    base: "http://localhost:8080/v1",
    getKeyUrl: "https://github.com/ggml-org/llama.cpp", keyHint: "キー不要（空欄で接続テストできます）",
    models: ["local-model"],
    def: "local-model", local: true, noKey: true,
    keyFields: [
      { id: "base", label: "ベースURL", placeholder: "http://localhost:8080/v1", hint: "llama-server が動いているアドレスを指定してください。スマホからは自分のPCのlocalhostには届きません（同一端末／同一ネットワークで到達できる場合のみ）" },
    ],
    modelsNote: "初期値の local-model は仮の名前です。「一覧を取得」で、サーバーが返す実際のモデルIDに更新してください。",
  },
];

/* ---------- カスタムプロバイダーの登録（state.ts が起動時と変更時に渡す） ---------- */

let customProviders: Provider[] = [];

export function setCustomProviders(list: Provider[]): void {
  customProviders = list;
}

/** 内蔵30社＋カスタム（追加順） */
export function allProviders(): Provider[] {
  return [...PROVIDERS, ...customProviders];
}

export function findProviderSafe(id: string): Provider | undefined {
  return PROVIDERS.find((x) => x.id === id) ?? customProviders.find((x) => x.id === id);
}

export function findProvider(id: string): Provider {
  const p = findProviderSafe(id);
  if (!p) throw new Error(`未知のプロバイダー: ${id}`);
  return p;
}
