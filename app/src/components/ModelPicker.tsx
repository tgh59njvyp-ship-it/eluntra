import { useEffect, useMemo, useRef, useState } from "react";
import { resolveAuto } from "../lib/auto";
import { brandOf } from "../lib/brands";
import { fetchModels, testModel } from "../lib/providers/chat";
import {
  allProviders, getState, hasCredentials, isCustomId, keyStateLabel, keyStateOf, modelListOf, providerDefOf, selectedModel, toggleFavorite, update, useStore,
} from "../lib/store";
import type { ProviderDef } from "../lib/types";
import { Icon, ProviderTile } from "./icons";

interface Props {
  /** 表示中かどうか（true になったタイミングでカスタムの一覧を自動取得する） */
  active: boolean;
  toast: (msg: string) => void;
  /** モデルを選んだ直後に呼ばれる（シートを閉じる／トーストを出す等） */
  onChoose?: (pid: string, model: string) => void;
  /**
   * switch: モデル切替シート用。チェック済みのモデルだけを出し、タップで使うモデルを選ぶ。
   * manage: 設定のモデルタブ用。チェックで「モデル切替に出すモデル」を選ぶ。
   */
  mode?: "switch" | "manage";
}

interface ModelEntry {
  key: string;
  pid: string;
  provider: ProviderDef;
  model: string;
  free: boolean;
  fav: boolean;
  ready: boolean;
  selected: boolean;
  order: number;
}

const MAX_ROWS = 300;

function isFreeModel(model: string, flag: string | undefined): boolean {
  if (flag === "free") return true;
  if (model.endsWith(":free")) return true;
  return /(^|[/_-])free([/_-]|$)/i.test(model);
}

/**
 * モデル選択の本体。モデル選択シートと設定のモデルタブで共用する。
 * プロバイダーから選ぶのではなく、全プロバイダーのモデルをフラットに並べ、
 * 各モデルの下にAPIの会社（接続先）を表示する。メジャーなモデルには
 * モデル名の先頭から判定した開発元のロゴ画像を付ける。
 * 選んだモデルは conf に保存され、上部のモデル切替（ピル）にそのまま反映される。
 */
export function ModelPicker({ active, toast, onChoose, mode = "switch" }: Props) {
  const manage = mode === "manage";
  const conf = useStore((s) => s.conf);
  const customs = useStore((s) => s.customs);
  void customs;
  const fetchedModels = useStore((s) => s.fetchedModels);
  void fetchedModels;
  const modelFlags = useStore((s) => s.modelFlags);
  const favorites = useStore((s) => s.favorites);
  const switcherModels = useStore((s) => s.switcherModels);
  const [query, setQuery] = useState("");
  const [onlyReady, setOnlyReady] = useState(false);
  const [onlyFree, setOnlyFree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState("");
  const [testingKey, setTestingKey] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { ok: boolean; msg: string }>>({});

  /** モデル単体の接続テスト（実際に小さなメッセージを送る） */
  const doTestModel = async (e: ModelEntry) => {
    if (testingKey) return;
    setTestingKey(e.key);
    setTestResults((prev) => {
      const next = { ...prev };
      delete next[e.key];
      return next;
    });
    try {
      const r = await testModel(e.provider, e.model);
      setTestResults((prev) => ({ ...prev, [e.key]: r }));
    } finally {
      setTestingKey(null);
    }
  };
  const [manualPid, setManualPid] = useState<string>("");

  useEffect(() => {
    if (active) setQuery("");
  }, [active]);

  /* カスタムは開くたびに最新の一覧を自動取得する（失敗時は静かに失敗し、手動更新で再試行できる） */
  const autoFetching = useRef(false);
  useEffect(() => {
    if (!active || autoFetching.current) return;
    const targets = allProviders().filter((p) => isCustomId(p.id) && hasCredentials(p.id));
    if (!targets.length) return;
    autoFetching.current = true;
    void (async () => {
      for (const p of targets) {
        try {
          await fetchModels(p);
        } catch {
          /* 自動取得の失敗は画面に出さない。「一覧を更新」ボタンで理由を確認できる */
        }
      }
      autoFetching.current = false;
    })();
  }, [active]);

  const isAuto = conf.provider === "auto";
  const autoChoice = isAuto ? resolveAuto("") : null;
  const currentDef = isAuto ? autoChoice?.provider : providerDefOf(conf.provider);
  const currentModel = isAuto
    ? autoChoice
      ? selectedModel(autoChoice.provider.id)
      : ""
    : selectedModel(conf.provider);

  const entries = useMemo<ModelEntry[]>(() => {
    const list: ModelEntry[] = [];
    allProviders().forEach((p, order) => {
      const models = new Set(modelListOf(p.id));
      const chosen = conf.models[p.id];
      if (chosen) models.add(chosen);
      const flags = modelFlags[p.id] || {};
      const favs = favorites[p.id] || [];
      const ready = keyStateOf(p.id) !== "none";
      models.forEach((model) => {
        list.push({
          key: `${p.id}|${model}`,
          pid: p.id,
          provider: p,
          model,
          free: isFreeModel(model, flags[model]),
          fav: favs.includes(model),
          ready,
          selected: !isAuto && conf.provider === p.id && conf.models[p.id] === model,
          order,
        });
      });
    });
    list.sort((a, b) => {
      if (a.selected !== b.selected) return a.selected ? -1 : 1;
      if (a.fav !== b.fav) return a.fav ? -1 : 1;
      if (a.ready !== b.ready) return a.ready ? -1 : 1;
      const byModel = a.model.toLowerCase().localeCompare(b.model.toLowerCase());
      if (byModel !== 0) return byModel;
      return a.order - b.order;
    });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conf, favorites, modelFlags, fetchedModels, customs]);

  const checkedSet = useMemo(
    () => (switcherModels === null ? null : new Set(switcherModels)),
    [switcherModels],
  );
  const isChecked = (e: ModelEntry) => checkedSet === null || checkedSet.has(e.key);
  const checkedCount = entries.filter(isChecked).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      // 切替シートでは、チェックしたモデルだけを出す（今使っているモデルは常に出す）
      if (!manage && checkedSet !== null && !checkedSet.has(e.key) && !e.selected) return false;
      if (onlyReady && !e.ready) return false;
      if (onlyFree && !e.free) return false;
      if (!q) return true;
      const brand = brandOf(e.model, e.provider);
      return (
        e.model.toLowerCase().includes(q) ||
        e.provider.name.toLowerCase().includes(q) ||
        brand.name.toLowerCase().includes(q)
      );
    });
  }, [entries, query, onlyReady, onlyFree, manage, checkedSet]);

  const visible = filtered.slice(0, MAX_ROWS);
  const freeCount = entries.filter((e) => e.free).length;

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
    onChoose?.("auto", "");
  };

  /** モデル切替に出す／出さないを切り替える */
  const toggleChecked = (e: ModelEntry) => {
    const all = entries.map((x) => x.key);
    const cur = new Set(switcherModels ?? all);
    if (cur.has(e.key)) cur.delete(e.key);
    else cur.add(e.key);
    update({ switcherModels: [...cur] });
  };
  const checkAll = () => update({ switcherModels: null });
  const uncheckAll = () => update({ switcherModels: [] });

  /** 接続済みプロバイダーのモデル一覧をまとめて更新する */
  const doRefreshAll = async () => {
    const targets = allProviders().filter((p) => hasCredentials(p.id) && p.modelsMode !== "none");
    if (!targets.length) {
      toast("接続済みのプロバイダーがありません。先に設定でキーを保存してください");
      return;
    }
    setBusy(true);
    let ok = 0;
    let total = 0;
    for (const p of targets) {
      try {
        const ids = await fetchModels(p);
        ok += 1;
        total += ids.length;
      } catch {
        /* 失敗した会社は飛ばす */
      }
    }
    setBusy(false);
    toast(ok ? `${ok}社のモデル一覧を更新しました（合計${total}件）` : "モデル一覧を取得できませんでした。キーと接続を確認してください");
  };

  const manualProviderId = manualPid || (isAuto ? "gemini" : conf.provider);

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

      {manage && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          <span style={{ fontSize: 13, color: "var(--text-2)" }}>
            モデル切替に出るモデル：<strong>{checkedCount}件</strong> / 全{entries.length}件
          </span>
          <span style={{ flex: 1 }} />
          <button type="button" className="btn secondary sm" onClick={checkAll}>全部チェック</button>
          <button type="button" className="btn secondary sm" onClick={uncheckAll}>全部外す</button>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <input
          className="search-input"
          placeholder="モデル・会社を検索"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="モデルを検索"
        />
        <button type="button" className="btn secondary sm" onClick={doRefreshAll} disabled={busy} style={{ flex: "none", alignSelf: "center" }}>
          {busy ? "更新中…" : "一覧を更新"}
        </button>
      </div>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 10 }}>
        <label className="tool-toggle" style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} />
          無料モデルのみ{freeCount ? `（${freeCount}件）` : ""}
        </label>
        <label className="tool-toggle" style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={onlyReady} onChange={(e) => setOnlyReady(e.target.checked)} />
          接続済みのみ表示
        </label>
      </div>

      <div>
        <div className="model-row" style={{ cursor: manage ? "default" : "pointer" }} onClick={manage ? undefined : chooseAuto}>
          <ProviderTile mono="Au" color="#2563eb" />
          <span className="model-row-main">
            <span className="mid">Eluntra Auto</span>
            <span className="model-sub">
              質問に合わせて自動選択{manage ? "（常に表示）" : autoChoice ? `（目安：${autoChoice.provider.name}）` : ""}
            </span>
          </span>
          {isAuto && (
            <span className="chk">
              <Icon name="check" className="ic sm" />
            </span>
          )}
        </div>

        {visible.map((e) => {
          const brand = brandOf(e.model, e.provider);
          const result = testResults[e.key];
          return (
            <div key={e.key}>
            <div
              className="model-row"
              style={{ cursor: "pointer", opacity: manage && !isChecked(e) ? 0.55 : 1 }}
              onClick={() => (manage ? toggleChecked(e) : choose(e.pid, e.model))}
            >
              {manage && (
                <input
                  type="checkbox"
                  checked={isChecked(e)}
                  onChange={() => toggleChecked(e)}
                  onClick={(ev) => ev.stopPropagation()}
                  aria-label={`${e.model} をモデル切替に出す`}
                  style={{ width: 20, height: 20, flex: "none", accentColor: "var(--accent)" }}
                />
              )}
              <ProviderTile pid={brand.logoId} mono={brand.mono} color={brand.color} />
              <span className="model-row-main">
                <span className="mid">{e.model}</span>
                <span className="model-sub">
                  {e.provider.name}
                  {brand.name !== e.provider.name ? ` ・ ${brand.name}` : ""}
                  {e.ready ? "" : ` ・ ${keyStateLabel(e.pid)}`}
                </span>
              </span>
              {e.free && <span className="free-badge">無料</span>}
              {manage && !e.selected && (
                <button
                  type="button"
                  className="btn secondary sm"
                  style={{ flex: "none" }}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    choose(e.pid, e.model);
                  }}
                >
                  使う
                </button>
              )}
              <button
                type="button"
                className="btn secondary sm"
                style={{ flex: "none" }}
                disabled={testingKey !== null}
                onClick={(ev) => {
                  ev.stopPropagation();
                  void doTestModel(e);
                }}
              >
                {testingKey === e.key ? "確認中…" : "テスト"}
              </button>
              <button
                type="button"
                className={`star${e.fav ? " on" : ""}`}
                aria-label="お気に入り"
                onClick={(ev) => {
                  ev.stopPropagation();
                  toggleFavorite(e.pid, e.model);
                }}
              >
                <Icon name="star" className="ic sm" />
              </button>
              {e.selected && (
                <span className="chk">
                  <Icon name="check" className="ic sm" />
                </span>
              )}
            </div>
            {result && (
              <p
                style={{
                  margin: "0 8px 10px",
                  fontSize: 12.5,
                  lineHeight: 1.5,
                  color: result.ok ? "var(--success)" : "var(--danger, #c0392b)",
                }}
              >
                {result.ok ? "○ " : "× "}{result.msg}
              </p>
            )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="set-desc">
            {!manage && checkedSet !== null && checkedSet.size === 0
              ? "モデル切替に出すモデルが選ばれていません。設定のモデルタブでチェックしてください。"
              : onlyFree
                ? "無料モデルが見つかりません。「一覧を更新」で各社の最新モデルを読み取るか、無料モデルのみを外してください。"
                : "モデルが見つかりません。検索を変えるか、「一覧を更新」で各社の最新モデルを読み取ってください。"}
          </p>
        )}
        {filtered.length > MAX_ROWS && (
          <p className="set-desc">
            {filtered.length}件中{MAX_ROWS}件を表示しています。検索で絞り込んでください。
          </p>
        )}
      </div>

      {!manage && (
      <details style={{ marginTop: 14 }}>
        <summary style={{ fontSize: 13, color: "var(--text-2)", cursor: "pointer", padding: "4px 0" }}>
          モデルIDを直接入力する
        </summary>
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <select
            className="text-input"
            style={{ flex: "0 1 42%" }}
            value={manualProviderId}
            onChange={(e) => setManualPid(e.target.value)}
            aria-label="接続先の会社"
          >
            {allProviders().map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            className="text-input"
            placeholder="モデルID（Azureはデプロイ名）"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
          />
        </div>
        <div className="rowbtns">
          <button
            type="button"
            className="btn secondary sm"
            onClick={() => {
              if (manual.trim()) choose(manualProviderId, manual.trim());
            }}
          >
            このモデルを使う
          </button>
        </div>
      </details>
      )}
    </div>
  );
}
