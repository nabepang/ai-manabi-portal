import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Send,
  ShieldAlert,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import type { PromptSixElements } from '../../types';
import { assemblePromptText, runPromptSimulation } from '../../utils/aiClient';
import { detectPotentialPII } from '../../utils/piiGuard';

interface StudentPromptBuilderProps {
  initialTemplateId?: string;
  onFinishBack: () => void;
}

const EMPTY_ELEMENTS: PromptSixElements = {
  purpose: '',
  request: '',
  role: '',
  material: '',
  constraints: '答えや完成文は書かず、考えるヒントと構成案だけを教えてください。',
  outputFormat: '番号付きの箇条書き（3つまで）と、次への問いかけ1つ',
};

const QUICK_CHIPS = {
  purpose: [
    '調べ学習のテーマを整理するため',
    '感想文やレポートを見直すため',
    '3分間発表の組み立てを考えるため',
  ],
  request: [
    '考える視点やヒントを3つ教えてほしい',
    '自分の下書きの良い点と直すヒントを教えてほしい',
    '発表の骨組み（順番）を一緒に考えてほしい',
  ],
  role: [
    'やさしい図書館の司書さん',
    'ほめて伸ばしてくれる国語の先生',
    'ゆっくり分かりやすく話す支援員さん',
  ],
  constraints: [
    '答えや完成文は絶対に書かず、ヒントと問いかけだけにしてください。',
    'むずかしい漢字は減らし、短い文でわかりやすく教えてください。',
  ],
  outputFormat: [
    '箇条書き3つ＋最後の質問1つ',
    '3ステップの構成案メモ',
  ],
};

export function StudentPromptBuilder({
  initialTemplateId,
  onFinishBack,
}: StudentPromptBuilderProps) {
  const { state, recordPromptBuilderActivity } = usePortal();

  // 教員が確認承認したプロンプト集のみ表示
  const verifiedTemplates = state.promptTemplates.filter(
    (t) => t.teacherVerified
  );

  const initialTpl = verifiedTemplates.find((t) => t.id === initialTemplateId);

  const [selectedScene, setSelectedScene] = useState<string>('すべて');
  const [elements, setElements] = useState<PromptSixElements>(
    initialTpl ? { ...initialTpl.elements } : EMPTY_ELEMENTS
  );
  const [activeTitle, setActiveTitle] = useState<string>(
    initialTpl ? initialTpl.title : '6要素マイプロンプト'
  );
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<{
    reply: string;
    isDemo: boolean;
    errorMessage?: string;
  } | null>(null);
  const [reflection, setReflection] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const scenes = ['すべて', '調べ学習', '文章見直し', '発表・プレゼン', '探究・ルール', 'やさしい整理'];
  const filteredTemplates =
    selectedScene === 'すべて'
      ? verifiedTemplates
      : verifiedTemplates.filter((t) => t.scene === selectedScene);

  // リアルタイム個人情報（PII）検知
  const piiDetected = useMemo(() => {
    const combined = [
      elements.purpose,
      elements.request,
      elements.role,
      elements.material,
      elements.constraints,
      elements.outputFormat,
      reflection,
    ].join('\n');
    return detectPotentialPII(combined);
  }, [elements, reflection]);

  const assembledPrompt = useMemo(() => assemblePromptText(elements), [elements]);

  const handleLoadTemplate = (tplId: string) => {
    const tpl = verifiedTemplates.find((t) => t.id === tplId);
    if (!tpl) return;
    setElements({ ...tpl.elements });
    setActiveTitle(tpl.title);
    setAiResponse(null);
    setSavedNotice(false);
  };

  const handleRunSimulation = async () => {
    if (piiDetected.length > 0) return;
    setLoading(true);
    setSavedNotice(false);
    const result = await runPromptSimulation(elements, state.aiSettings);
    setAiResponse(result);
    setLoading(false);
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (piiDetected.length > 0) return;
    recordPromptBuilderActivity(activeTitle, reflection);
    setSavedNotice(true);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onFinishBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          ホームにもどる
        </button>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          {state.aiSettings.mode === 'demo'
            ? 'デモ（オフライン）思考支援モード'
            : '安全ルール付きAI連携モード'}
        </span>
      </div>

      {/* 場面別「考えさせる」プロンプト集 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              場面別「考えさせる」プロンプト集（先生確認済）
            </h2>
            <p className="text-xs text-slate-600">
              答えそのものを書かせず、ヒントや構成案をもらうためのお手本です。クリックすると下のビルダーに読み込めます。
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {scenes.map((sc) => (
            <button
              key={sc}
              type="button"
              onClick={() => setSelectedScene(sc)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                selectedScene === sc
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {sc}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleLoadTemplate(tpl.id)}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left transition hover:border-emerald-400 hover:bg-emerald-50/40"
            >
              <div>
                <span className="inline-block rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                  {tpl.scene}
                </span>
                <div className="mt-1.5 text-sm font-bold text-slate-900">
                  {tpl.title}
                </div>
                <p className="mt-1 text-xs text-slate-600">{tpl.summary}</p>
              </div>
              <span className="mt-2.5 text-xs font-bold text-emerald-700">
                このお手本をビルダーに読み込む →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* PII検知警告 */}
      {piiDetected.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border-2 border-rose-400 bg-rose-50 p-4 text-rose-950 shadow-sm"
        >
          <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
          <div className="text-sm">
            <div className="font-extrabold">
              ちょっとまって！個人情報らしい言葉が見つかりました（{piiDetected.join('・')}）
            </div>
            <p className="mt-1 text-xs">
              安全のため、実名・住所・電話番号・メールアドレス・生年月日などを消してから「相談する」や「保存」を押してください。
            </p>
          </div>
        </div>
      )}

      {/* 6要素プロンプトビルダー */}
      <section className="rounded-2xl border-2 border-emerald-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Wand2 className="h-5 w-5 text-emerald-600" />
              6要素プロンプト学習ビルダー
            </h3>
            <p className="text-xs text-slate-600">
              6つの枠をうめると、AIに「自分で考えるためのヒント」だけを上手にお願いできます。
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setElements(EMPTY_ELEMENTS);
              setActiveTitle('6要素マイプロンプト');
              setAiResponse(null);
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            入力をクリア
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {/* 1. 目的 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <label className="block text-xs font-extrabold text-slate-800">
              1. 目的（なんのために使う？）
              <input
                type="text"
                value={elements.purpose}
                onChange={(e) =>
                  setElements({ ...elements, purpose: e.target.value })
                }
                placeholder="例：調べ学習のテーマをしぼるため"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-1">
              {QUICK_CHIPS.purpose.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setElements({ ...elements, purpose: chip })}
                  className="rounded bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>

          {/* 2. 頼みたいこと */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <label className="block text-xs font-extrabold text-slate-800">
              2. 頼みたいこと（AIに何をしてほしい？）
              <input
                type="text"
                value={elements.request}
                onChange={(e) =>
                  setElements({ ...elements, request: e.target.value })
                }
                placeholder="例：調べる切り口を3つ提案してほしい"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-1">
              {QUICK_CHIPS.request.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setElements({ ...elements, request: chip })}
                  className="rounded bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>

          {/* 3. 役割 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <label className="block text-xs font-extrabold text-slate-800">
              3. AIの役割（どんな先生・相談相手になってもらう？）
              <input
                type="text"
                value={elements.role}
                onChange={(e) =>
                  setElements({ ...elements, role: e.target.value })
                }
                placeholder="例：やさしい図書館の司書さん"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-1">
              {QUICK_CHIPS.role.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setElements({ ...elements, role: chip })}
                  className="rounded bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>

          {/* 4. 材料 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <label className="block text-xs font-extrabold text-slate-800">
              4. 材料（自分の考え・調べたメモ ※個人情報NG）
              <textarea
                rows={3}
                value={elements.material}
                onChange={(e) =>
                  setElements({ ...elements, material: e.target.value })
                }
                placeholder="例：学校の省エネについて調べたい。まず教室の電気の消し忘れが気になっている。"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>

          {/* 5. 条件 */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
            <label className="block text-xs font-extrabold text-amber-950">
              5. 条件・約束（答えを丸写ししないルール）
              <textarea
                rows={2}
                value={elements.constraints}
                onChange={(e) =>
                  setElements({ ...elements, constraints: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-1">
              {QUICK_CHIPS.constraints.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setElements({ ...elements, constraints: chip })}
                  className="rounded bg-white px-2 py-1 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>

          {/* 6. 出力形式 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <label className="block text-xs font-extrabold text-slate-800">
              6. 出力形式（どんな形で返してほしい？）
              <input
                type="text"
                value={elements.outputFormat}
                onChange={(e) =>
                  setElements({ ...elements, outputFormat: e.target.value })
                }
                placeholder="例：箇条書き3つと最後の問いかけ1つ"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-1">
              {QUICK_CHIPS.outputFormat.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setElements({ ...elements, outputFormat: chip })}
                  className="rounded bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 組み立てプレビュー＆実行 */}
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-100">
            <div className="text-xs font-bold text-emerald-300">
              組み立てられたプロンプト（AIへのお願い文）
            </div>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-100">
              {assembledPrompt}
            </pre>
            <button
              type="button"
              disabled={loading || piiDetected.length > 0}
              onClick={handleRunSimulation}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
            >
              <Sparkles className="h-4 w-4" />
              {loading
                ? 'AIサポーターがヒントを整理中…'
                : 'AIサポーターにヒントをきく（シミュレーション実行）'}
            </button>
          </div>

          <div className="rounded-xl border-2 border-indigo-100 bg-indigo-50/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-indigo-900">
                AIサポーターからの「思考のヒント・構成案」
              </span>
              {aiResponse && (
                <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                  {aiResponse.isDemo ? 'デモモード応答' : 'API応答'}
                </span>
              )}
            </div>

            {aiResponse?.errorMessage && (
              <div className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900">
                {aiResponse.errorMessage}
              </div>
            )}

            {aiResponse ? (
              <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
                {aiResponse.reply}
              </pre>
            ) : (
              <div className="mt-6 text-center text-xs text-slate-500">
                左の「AIサポーターにヒントをきく」を押すと、答えを丸写しせずに自分で考えるためのヒントと構成案がここに表示されます。
              </div>
            )}
          </div>
        </div>

        {/* 1行ふりかえり保存 */}
        <form
          onSubmit={handleSaveReflection}
          className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4"
        >
          <label className="block text-sm font-extrabold text-emerald-950">
            さいごに：今日の自分の気づき・次に調べること（1行ふりかえり）
            <input
              type="text"
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="例：まず教室の先生にアンケートをとるアイデアを自分で考えてみる！"
              className="mt-2 w-full rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-normal text-slate-900"
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={piiDetected.length > 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send className="h-4 w-4" />
              ふりかえりを記録して演習を完了する
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                記録しました！先生の進捗一覧にも反映されます。
              </span>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
