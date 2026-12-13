import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { computeRetentionDeadline, isDateExpired, usePortal } from '../../context/PortalContext';

export function SettingsDataSection() {
  const {
    state,
    updateAISettings,
    updateDocConfig,
    deleteClassData,
    purgeExpiredData,
    clearAllData,
    resetToDemoData,
  } = usePortal();

  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const envGeminiConfigured = Boolean(import.meta.env.VITE_GEMINI_API_KEY);
  const envOpenAIConfigured = Boolean(import.meta.env.VITE_OPENAI_API_KEY);

  const expiredStudentCount = state.studentProgressList.filter((p) =>
    isDateExpired(p.lastStudyDate, state.docConfig.retentionDays)
  ).length;

  const handlePurgeExpired = () => {
    const removed = purgeExpiredData();
    setStatusMessage(
      removed > 0
        ? `保存期間目安（${state.docConfig.retentionDays}日）を超過した ${removed} 件の学習データを削除しました。`
        : '保存期間目安を超過している学習データはありませんでした。'
    );
  };

  const handleClearAll = () => {
    clearAllData();
    setConfirmClearAll(false);
    setStatusMessage(
      'ブラウザ内の全クラス・研修進捗・学習履歴データを完全消去しました。'
    );
  };

  const handleResetDemo = () => {
    resetToDemoData();
    setConfirmClearAll(false);
    setStatusMessage('デモ用の初期データ（2クラス・教職員5名・課題3件）を復元しました。');
  };

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* 生成AI連携モード・APIキー設定 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Cpu className="h-5 w-5 text-indigo-600" />
              生成AI連携とデモ（オフライン）モード設定
            </h2>
            <p className="text-xs text-slate-600">
              APIキーがない環境でも、デモ（オフライン）モードで6要素ビルダーや全機能が動作します。
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              state.aiSettings.mode === 'demo'
                ? 'bg-sky-100 text-sky-800'
                : 'bg-violet-100 text-violet-800'
            }`}
          >
            {state.aiSettings.mode === 'demo' ? (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                デモ（オフライン）モード
              </>
            ) : (
              <>
                <KeyRound className="h-3.5 w-3.5" />
                外部AI API連携モード
              </>
            )}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              updateAISettings({ ...state.aiSettings, mode: 'demo' })
            }
            className={`rounded-xl border-2 p-4 text-left transition ${
              state.aiSettings.mode === 'demo'
                ? 'border-sky-500 bg-sky-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-sm font-extrabold text-slate-900">
              デモ（オフライン）モード【推奨・標準】
            </div>
            <p className="mt-1 text-xs text-slate-600">
              外部サーバーへ通信せず、ブラウザ内の教育用思考支援シミュレーターが「ヒントと構成案のみ」を返します。審査前・端末制限環境でも安心です。
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              updateAISettings({ ...state.aiSettings, mode: 'api' })
            }
            className={`rounded-xl border-2 p-4 text-left transition ${
              state.aiSettings.mode === 'api'
                ? 'border-violet-500 bg-violet-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-sm font-extrabold text-slate-900">
              生成AI API連携モード（Gemini / OpenAI）
            </div>
            <p className="mt-1 text-xs text-slate-600">
              設定したAPIキーまたは環境変数（VITE_GEMINI_API_KEY / VITE_OPENAI_API_KEY）を使用し、答えを書かないシステム制約付きで対話演習を行います。
            </p>
          </button>
        </div>

        <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
          <label className="text-xs font-bold text-slate-700">
            AIプロバイダ
            <select
              value={state.aiSettings.provider}
              onChange={(e) => {
                const provider = e.target.value as 'gemini' | 'openai';
                updateAISettings({
                  ...state.aiSettings,
                  provider,
                  model:
                    provider === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini',
                });
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            >
              <option value="gemini">Google Gemini API</option>
              <option value="openai">OpenAI Chat Completions API</option>
            </select>
          </label>

          <label className="text-xs font-bold text-slate-700">
            モデル名
            <input
              type="text"
              value={state.aiSettings.model}
              onChange={(e) =>
                updateAISettings({ ...state.aiSettings, model: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="text-xs font-bold text-slate-700">
            APIキー（空欄時は環境変数を使用）
            <input
              type="password"
              value={state.aiSettings.apiKey}
              onChange={(e) =>
                updateAISettings({
                  ...state.aiSettings,
                  apiKey: e.target.value,
                })
              }
              placeholder="必要な場合のみ入力"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <label className="inline-flex cursor-pointer items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={state.aiSettings.saveKeyToLocal}
              onChange={(e) =>
                updateAISettings({
                  ...state.aiSettings,
                  saveKeyToLocal: e.target.checked,
                })
              }
              className="h-4 w-4 accent-indigo-600"
            />
            APIキーをブラウザ（localStorage）にも記憶する（OFF時は現在のタブのみ保持）
          </label>
          <span>
            環境変数検出：Gemini={envGeminiConfigured ? 'あり' : 'なし'} ／ OpenAI=
            {envOpenAIConfigured ? 'あり' : 'なし'}
          </span>
        </div>
      </section>

      {/* 保存期間目安とデータ自動リセット・消去機能 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              保存期間管理＆学習データ消去・リセット
            </h2>
            <p className="text-xs text-slate-600">
              データはすべてこのブラウザ内（localStorage / sessionStorage）のみで管理されます。年度末や一定期間後に確実に消去できます。
            </p>
          </div>
        </div>

        {/* 保存期間目安 */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-bold text-slate-700">
              運用上の保存期間目安（最終学習日からの経過日数）：
              <select
                value={state.docConfig.retentionDays}
                onChange={(e) =>
                  updateDocConfig({
                    ...state.docConfig,
                    retentionDays: Number(e.target.value),
                  })
                }
                className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold"
              >
                <option value={30}>30日</option>
                <option value={90}>90日（標準・1学期目安）</option>
                <option value={180}>180日（半年）</option>
                <option value={365}>365日（1年度）</option>
              </select>
            </label>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                expiredStudentCount > 0
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              保存目安超過データ：{expiredStudentCount}件
            </span>
          </div>

          <button
            type="button"
            onClick={handlePurgeExpired}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
          >
            <Trash2 className="h-4 w-4" />
            保存目安を超過した学習データのみ削除
          </button>
        </div>

        {/* クラス単位の削除 */}
        <div className="mt-4">
          <h3 className="text-xs font-bold text-slate-700">
            クラス単位での完全消去（クラス・カード・課題・進捗を削除）
          </h3>
          {state.classrooms.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">登録されているクラスはありません。</p>
          ) : (
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {state.classrooms.map((cls) => {
                const classProgs = state.studentProgressList.filter(
                  (p) => p.classId === cls.id
                );
                const latestDate =
                  classProgs
                    .map((p) => p.lastStudyDate)
                    .filter((d): d is string => Boolean(d))
                    .sort()
                    .pop() ?? cls.createdAt;
                const deadline = computeRetentionDeadline(
                  latestDate,
                  state.docConfig.retentionDays
                );

                return (
                  <div
                    key={cls.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {cls.academicYear}年度 {cls.name}（{cls.classCode}）
                      </div>
                      <div className="text-slate-500">
                        最終活動目安: {latestDate} ／ 削除推奨目安: {deadline}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        deleteClassData(cls.id);
                        setStatusMessage(
                          `クラス「${cls.name}」のログインカード・課題・学習進捗を完全消去しました。`
                        );
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      クラス削除
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 全体のワンクリック完全消去＆デモ復元 */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-rose-200 bg-rose-50/70 p-4">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-rose-900">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              全学習データの一括消去・初期化
            </div>
            <p className="mt-0.5 text-xs text-rose-800">
              研修進捗・全クラス・課題・生徒の学習記録をブラウザから完全に消去します。
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              初期デモデータに戻す
            </button>

            {!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                <Trash2 className="h-4 w-4" />
                学習データを完全消去する
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-800"
                >
                  本当にすべて消去する（確定）
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700"
                >
                  やめる
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
