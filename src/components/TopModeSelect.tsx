import { useState } from 'react';
import {
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  GraduationCap,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { AppMode } from '../types';

interface TopModeSelectProps {
  onSelectMode: (mode: AppMode) => void;
}

export function TopModeSelect({ onSelectMode }: TopModeSelectProps) {
  const { state } = usePortal();
  const [showSampleCards, setShowSampleCards] = useState(false);

  const sampleClass = state.classrooms[0];
  const sampleCard = sampleClass?.cards[0];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-100">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                AI学びのクラスルーム＆研修管理ポータル
              </h1>
              <p className="text-xs text-slate-600">
                メアド不要ログインカード方式 × 教職員AI研修＆安全運用ポータル
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              個人情報（PII）非保持設計
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                state.aiSettings.mode === 'demo'
                  ? 'border-sky-200 bg-sky-50 text-sky-800'
                  : 'border-violet-200 bg-violet-50 text-violet-800'
              }`}
            >
              <WifiOff className="h-3.5 w-3.5" />
              {state.aiSettings.mode === 'demo'
                ? 'デモ（オフライン）モード稼働中'
                : `AI API連携モード (${state.aiSettings.provider.toUpperCase()})`}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <div className="mb-8 text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <Lock className="h-3.5 w-3.5" />
            使う人にあわせて入口をえらんでください
          </p>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            どちらの画面を開きますか？
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            児童生徒・利用者は「ログインカード」だけで入れます。教職員・施設スタッフの方は右側の管理者ポータルから研修受講・カード発行・進捗確認を行えます。
          </p>
        </div>

        {/* 明確に分離された2つの入口 */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* 生徒・受講者用 */}
          <section
            aria-label="生徒・受講者用入口"
            className="flex flex-col justify-between rounded-2xl border-2 border-emerald-200 bg-white p-6 shadow-sm transition hover:border-emerald-400 hover:shadow-md sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  <KeyRound className="h-3.5 w-3.5" />
                  生徒・受講者用
                </span>
                <span className="text-xs font-semibold text-emerald-700">
                  名前・メアド入力なし
                </span>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  <GraduationCap className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                    ログインカードで学ぶ
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    先生からもらったカードの3つの番号だけで始められます。
                  </p>
                </div>
              </div>

              <ul className="mt-6 space-y-2.5 rounded-xl bg-emerald-50/60 p-4 text-sm text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 font-bold text-emerald-700">1.</span>
                  <span>
                    <strong>クラスコード・出席番号・合言葉</strong>だけで安全ログイン
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 font-bold text-emerald-700">2.</span>
                  <span>
                    1回5分の<strong>ミニレッスン＆4択クイズ</strong>（すぐ解説が出るよ）
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 font-bold text-emerald-700">3.</span>
                  <span>
                    丸写ししない<strong>「考えさせる」6要素プロンプトビルダー</strong>
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSelectMode('student')}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 text-base font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
              >
                <KeyRound className="h-5 w-5" />
                生徒・受講者画面へ入る
              </button>
            </div>
          </section>

          {/* 教職員・管理者用 */}
          <section
            aria-label="教職員・管理者用入口"
            className="flex flex-col justify-between rounded-2xl border-2 border-indigo-200 bg-white p-6 shadow-sm transition hover:border-indigo-400 hover:shadow-md sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  教職員・管理者用
                </span>
                <span className="text-xs font-semibold text-indigo-700">
                  研修・カード発行・印刷
                </span>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                  <BookOpenCheck className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                    研修・クラス管理ポータル
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    校内・施設内の研修進捗管理、カード印刷、課題配信を行います。
                  </p>
                </div>
              </div>

              <ul className="mt-6 space-y-2.5 rounded-xl bg-indigo-50/60 p-4 text-sm text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 font-bold text-indigo-700">1.</span>
                  <span>
                    教職員の<strong>研修進捗・修了証・本人同意管理</strong>＆CSV/PDF出力
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 font-bold text-indigo-700">2.</span>
                  <span>
                    A4切り取り対応<strong>ログインカード自動発行＆印刷</strong>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 font-bold text-indigo-700">3.</span>
                  <span>
                    課題配信・進捗確認、<strong>保護者案内文／稟議仕様書テンプレート</strong>
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSelectMode('admin')}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-4 text-base font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
              >
                <ClipboardCheck className="h-5 w-5" />
                教職員・管理者ダッシュボードへ入る
              </button>
            </div>
          </section>
        </div>

        {/* 試用ガイド */}
        {sampleClass && sampleCard && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <button
              type="button"
              onClick={() => setShowSampleCards((v) => !v)}
              className="flex w-full items-center justify-between text-left text-sm font-bold text-slate-700"
            >
              <span>
                はじめて体験する方へ：初期デモ用ログインカード例（{sampleClass.name}）
              </span>
              {showSampleCards ? (
                <ChevronUp className="h-4 w-4 text-slate-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500" />
              )}
            </button>
            {showSampleCards && (
              <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:grid-cols-3">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="font-semibold text-slate-500">クラスコード</div>
                  <div className="mt-1 font-mono text-base font-bold text-slate-900">
                    {sampleClass.classCode}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="font-semibold text-slate-500">出席番号</div>
                  <div className="mt-1 font-mono text-base font-bold text-slate-900">
                    {sampleCard.seatNumber}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="font-semibold text-slate-500">合言葉</div>
                  <div className="mt-1 font-mono text-base font-bold text-slate-900">
                    {sampleCard.passcode}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
