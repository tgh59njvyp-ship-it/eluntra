import { useEffect, useMemo, useRef, useState } from "react";
import { resolveAuto } from "../lib/auto";
import { fetchModels } from "../lib/providers/chat";
import { UserError } from "../lib/providers/transport";
import {
  allProviders, getState, hasCredentials, isCustomId, keyStateLabel, keyStateOf, modelListOf, providerDefOf, selectedModel, toggleFavorite, update, useStore,
} from "../lib/store";
import { Icon, ProviderTile } from "./icons";

interface Props {
  /** 表示中かどうか（true になったタイミングで選択状態を現在値へ寄せ、カスタムの一覧を自動取得する） */
  active: boolean;
  toast: (msg: string) => void;
  /** モデルを選んだ直後に呼ばれる（シートを閉じる／トーストを出す等） */
  onChoose?: (pid: string, model: string) => void;
}

/**
 * プロバイダー＋モデル選択の本体。モデル選択シートと設定のモデルタブで共用する。
 * 選んだモデルは conf に保存され、上部のモデル切替（ピル）にそのまま反映される。
 */
export function ModelPicker({ active, toast, onChoose }: Props) {
  const conf = useStore((s) => s.conf);
  const customs = useStore((s) => s.customs);
  void customs;
  const fetchedModels = useStore((s) => s.fetchedModels);
  const modelMeta = useStore((s) => s.modelMeta);
  const modelFlags = useStore((s) => s.modelFlags);
  const favorites = useStore((s) => s.favorites);
  void fetchedModels;
  const [providerId, setProviderId] = useState<string>("gemini");
  const [query, setQuery] = useState("");
  const [onlyReady, setOnlyReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState("");
  const [pvOpen, setPvOpen] = useState(false);

  useEffect(() => {
    if (active) {
      setProviderId(conf.provider === "auto" ? "gemini" : conf.provider);
      setQuery("");
      setPvOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  /* カスタムは開くたびに最新の一覧を自動取得する（失敗時は静かに失敗し、手動ボタンで再試行できる） */
  const autoFetching = useRef(false);
  useEffect(() => {
    if (!active || !isCustomId(providerId) || autoFetching.current) return;
    if (!hasCredentials(providerId)) return;
    const def = providerDefOf(providerId);
    if (!def) return;
    autoFetching.current = true;
    setBusy(true);
    void (async () => {
      try {
        await fetchModels(def);
      } catch {
        /* 自動取得の失敗は画面に出さない。「一覧を取得」ボタンで理由を確認できる */
      } finally {
        autoFetching.current = false;
        setBusy(false);
      }
    })();
  }, [active, providerId]);

  const isAuto = conf.provider === "auto";
  const provider = providerDefOf(providerId) ?? providerDefOf("gemini")!;
  const models = modelListOf(providerId);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = models.filter((m) => !q || m.toLowerCase().includes(q));
    // お気に入りを先に
    const favs = favorites[providerId] || [];
    return [...list.filter((m) => favs.includes(m)), ...list.filter((m) => !favs.includes(m))];
  }, [models, query, favorites, providerId]);

  const choose = (pid: string, model: string) => {
    const st = getState();
    update({
      conf: {
        ...st.conf,
        provider: pid,
        models: { ...st.conf.models, [pid]: model },
      },
    });
    onChoose?.(pid, model);
  };

  const chooseAuto = () => {
    const st = getState();
    update({ conf: { ...st.conf, provider: "auto" } });
    setPvOpen(false);
  };

  const applyProvider = (pid: string) => {
    const st = getState();
    update({ conf: { ...st.conf, provider: pid } });
    setProviderId(pid);
    setPvOpen(false);
  };

  const autoChoice = isAuto ? resolveAuto("") : null;
  const currentDef = isAuto ? autoChoice?.provider : providerDefOf(conf.provider);
  const currentModel = isAuto
    ? autoChoice
      ? selectedModel(autoChoice.provider.id)
      : ""
    : selectedModel(conf.provider);

  const doFetch = async () => {
    setBusy(true);
    try {
      const ids = await fetchModels(provider);
      toast(`${provider.name}のモデルを${ids.length}件取得しました`);
    } catch (e) {
      toast(e instanceof UserError || e instanceof Error ? e.message : "取得に失敗しました");
    } finally {
      setBusy(false);
    }
  };

  const meta = modelMeta[providerId];
  const flags = modelFlags[providerId] || {};
  const freeModels = filtered.filter((m) => flags[m] === "free");
  const grouped = freeModels.length > 0;
  const paidModels = grouped ? filtered.filter((m) => flags[m] !== "free") : filtered;

  const renderModelRow = (m: string) => {
    const selected = !isAuto && conf.provider === providerId && conf.models[providerId] === m;
    const fav = (favorites[providerId] || []).includes(m);
    return (
      <div key={m} className="model-row" style={{ cursor: "pointer" }} onClick={() => choose(providerId, m)}>
        <span className="mid">{m}</span>
        {flags[m] === "free" && <span className="free-badge">無料</span>}
        <button
          type="button"
          className={`star${fav ? " on" : ""}`}
          aria-label="お気に入り"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(providerId, m);
          }}
        >
          <Icon name="star" className="ic sm" />
        </button>
        {selected && (
          <span className="chk">
            <Icon name="check" className="ic sm" />
          </span>
        )}
      </div>
    );
  };
  const visibleProviders = allProviders().filter((p) => !onlyReady || keyStateOf(p.id) !== "none");

  return (
    <div>
      <div className="set-model-current">
        {currentDef ? (
          <ProviderTile pid={currentDef.id} mono={currentDef.mono} color={currentDef.color} />
        ) : (
          <ProviderTile mono="Au" color="#2563eb" />
        )}
        <span>
          <span className="smc-label">モデル切替の現在値</span>
          <br />
          <span className="smc-value">
            {isAuto ? `Eluntra Auto${currentDef ? `（${currentDef.name}）` : ""}` : currentDef?.name ?? "（未設定）"}
            {currentModel ? ` ・ ${currentModel}` : " ・ モデル未選択"}
          </span>
        </span>
      </div>

      <label className="tool-toggle" style={{ marginBottom: 12, cursor: "pointer" }}>
        <input type="checkbox" checked={onlyReady} onChange={(e) => setOnlyReady(e.target.checked)} />
        接続済みのみ表示
      </label>

      <div className="pv-select">
        <button
          type="button"
          className="pv-box"
          aria-expanded={pvOpen}
          aria-label="プロバイダーを選ぶ"
          onClick={() => setPvOpen(!pvOpen)}
        >
          {isAuto ? (
            <ProviderTile mono="Au" color="#2563eb" lg />
          ) : (
            <ProviderTile pid={provider.id} mono={provider.mono} color={provider.color} lg />
          )}
          <span className="pv-box-main">
            <span className="nm">{isAuto ? "Eluntra Auto" : provider.name}</span>
            <span className="st">
              {isAuto
                ? autoChoice
                  ? `質問に合わせて自動選択（目安：${autoChoice.provider.name}）`
                  : "質問に合わせて自動選択"
                : keyStateLabel(providerId)}
            </span>
          </span>
          <span className={`pv-box-chev${pvOpen ? " open" : ""}`}>
            <Icon name="chevron" className="ic sm" />
          </span>
        </button>
        {pvOpen && (
          <div className="pv-list" role="listbox" aria-label="プロバイダー一覧">
            <button type="button" className={`pv-row${isAuto ? " on" : ""}`} onClick={chooseAuto}>
              <ProviderTile mono="Au" color="#2563eb" />
              <span className="pv-row-main">
                <span className="nm">Eluntra Auto</span>
                <span className="st">質問に合わせて自動選択</span>
              </span>
              {isAuto && (
                <span className="chk"><Icon name="check" className="ic sm" /></span>
              )}
            </button>
            {visibleProviders.map((p) => {
              const selected = !isAuto && conf.provider === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`pv-row${selected ? " on" : ""}`}
                  onClick={() => applyProvider(p.id)}
                >
                  <ProviderTile pid={p.id} mono={p.mono} color={p.color} />
                  <span className="pv-row-main">
                    <span className="nm">{p.name}</span>
                    <span className="st">{keyStateLabel(p.id)}</span>
                  </span>
                  {selected && (
                    <span className="chk"><Icon name="check" className="ic sm" /></span>
                  )}
                </button>
              );
            })}
            {visibleProviders.length === 0 && (
              <p className="set-desc" style={{ padding: "10px 12px" }}>
                接続済みのプロバイダーがありません。「接続済みのみ表示」を外すか、設定でキーを保存してください。
              </p>
            )}
          </div>
        )}
      </div>

      <div className="set-sec" style={{ marginTop: 4 }}>
        {provider.name} のモデル
        {meta?.fetchedAt ? `（取得：${new Date(meta.fetchedAt).toLocaleString("ja-JP")}）` : ""}
      </div>
      {(provider.modelsNote || meta?.note) && (
        <p className="set-desc">{provider.modelsNote || meta?.note}</p>
      )}
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <input
          className="search-input"
          placeholder="モデルを検索"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="モデルを検索"
        />
        <button type="button" className="btn secondary sm" onClick={doFetch} disabled={busy} style={{ flex: "none", alignSelf: "center" }}>
          {busy ? "取得中…" : "一覧を取得"}
        </button>
      </div>

      <div>
        {grouped ? (
          <>
            <div className="set-sec">無料モデル</div>
            {freeModels.map(renderModelRow)}
            <div className="set-sec">通常モデル</div>
            {paidModels.map(renderModelRow)}
            {paidModels.length === 0 && <p className="set-desc">通常モデルはありません。</p>}
          </>
        ) : (
          filtered.map(renderModelRow)
        )}
        {filtered.length === 0 && (
          <p className="set-desc">
            モデルがありません。「一覧を取得」であなたのキーで使えるモデルを読み取るか、下の欄にモデルID（Azureはデプロイ名）を直接入力してください。
          </p>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <input
          className="text-input"
          placeholder="モデルIDを直接入力"
          value={manual}
          onChange={(e) => setManual(e.target.value)}
        />
        <button
          type="button"
          className="btn secondary sm"
          style={{ flex: "none", alignSelf: "center" }}
          onClick={() => {
            if (manual.trim()) choose(providerId, manual.trim());
          }}
        >
          このモデルを使う
        </button>
      </div>
    </div>
  );
}
