import { useEffect, useState } from 'react';
import {
  Check,
  CheckSquare,
  Copy,
  FileSpreadsheet,
  Mail,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  generateGovernanceSpecText,
  generateParentLetterText,
} from '../../data/initialData';
import { usePortal } from '../../context/PortalContext';

export function SupportDocsSection() {
  const { state, updateDocConfig } = usePortal();
  const [docTab, setDocTab] = useState<'parent' | 'governance'>('parent');

  const [parentText, setParentText] = useState(() =>
    generateParentLetterText(state.docConfig)
  );
  const [govText, setGovText] = useState(() =>
    generateGovernanceSpecText(state.docConfig)
  );

  // 教員の目視確認・編集完了フラグ
  const [parentVerified, setParentVerified] = useState(false);
  const [govVerified, setGovVerified] = useState(false);
  const [copied, setCopied] = useState(false);

  const isVerified = docTab === 'parent' ? parentVerified : govVerified;
  const activeText = docTab === 'parent' ? parentText : govText;

  // 学校情報変更時にテンプレート再生成ボタンで反映できるよう管理
  useEffect(() => {
    setCopied(false);
  }, [docTab]);

  const handleRegenerateFromConfig = () => {
    if (docTab === 'parent') {
      setParentText(generateParentLetterText(state.docConfig));
      setParentVerified(false);
    } else {
      setGovText(generateGovernanceSpecText(state.docConfig));
      setGovVerified(false);
    }
  };

  const handleCopy = async () => {
    if (!isVerified) return;
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

  return (
    <div className="space-y-6">
      {/* 機関情報差し込み設定 */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900">
          導入支援ドキュメント生成（保護者案内文／校内稟議・仕様一覧表）
        </h2>
        <p className="text-xs text-slate-600">
          学校・福祉施設名などを入力してテンプレートへ反映できます。必ず担当教員・スタッフが目視確認・編集した上でコピーや印刷を行ってください。
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-bold text-slate-700">
            学校・施設名
            <input
              type="text"
              value={state.docConfig.organizationName}
              onChange={(e) =>
                updateDocConfig({
                  ...state.docConfig,
                  organizationName: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            発行者（校長・施設長等）
            <input
              type="text"
              value={state.docConfig.leaderName}
              onChange={(e) =>
                updateDocConfig({
                  ...state.docConfig,
                  leaderName: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            担当窓口
            <input
              type="text"
              value={state.docConfig.contactPerson}
              onChange={(e) =>
                updateDocConfig({
                  ...state.docConfig,
                  contactPerson: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            発行日
            <input
              type="date"
              value={state.docConfig.issueDate}
              onChange={(e) =>
                updateDocConfig({
                  ...state.docConfig,
                  issueDate: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDocTab('parent')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
                docTab === 'parent'
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Mail className="h-4 w-4" />
              保護者向け案内文例
            </button>
            <button
              type="button"
              onClick={() => setDocTab('governance')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
                docTab === 'governance'
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FileSpreadsheet className="h-4 w-4" />
              校内稟議・データ管理仕様一覧表
            </button>
          </div>

          <button
            type="button"
            onClick={handleRegenerateFromConfig}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            上の設定値を本文へ反映してリセット
          </button>
        </div>
      </section>

      {/* 編集・確認エリア（印刷時は本文のみきれいに出力） */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-amber-950">
            <input
              type="checkbox"
              checked={isVerified}
              onChange={(e) => {
                if (docTab === 'parent') {
                  setParentVerified(e.target.checked);
                } else {
                  setGovVerified(e.target.checked);
                }
              }}
              className="h-4 w-4 accent-indigo-600"
            />
            <CheckSquare className="h-4 w-4 text-amber-700" />
            <span>
              教員・担当者が記載内容を目視確認し、自校・自施設の実情に合わせて編集しました（確認後にコピー・印刷が可能になります）
            </span>
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={!isVerified}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  コピーしました
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  テキストをコピー
                </>
              )}
            </button>
            <button
              type="button"
              disabled={!isVerified}
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Printer className="h-4 w-4" />
              A4印刷 / PDF保存
            </button>
          </div>
        </div>

        <textarea
          rows={22}
          value={activeText}
          onChange={(e) => {
            if (docTab === 'parent') {
              setParentText(e.target.value);
            } else {
              setGovText(e.target.value);
            }
          }}
          className="no-print w-full rounded-xl border border-slate-300 bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />

        {/* 印刷専用レンダリング */}
        <pre className="print-sheet hidden whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-900 print:block">
          {activeText}
        </pre>
      </section>
    </div>
  );
}
