import { useState } from 'react';
import { ArrowLeft, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PiiWarningBanner } from '../PiiWarningBanner';

interface StudentLoginProps {
  onBackTop: () => void;
}

export function StudentLogin({ onBackTop }: StudentLoginProps) {
  const { state, loginStudent } = usePortal();
  const [classCode, setClassCode] = useState('');
  const [seatNumber, setSeatNumber] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const sampleClass = state.classrooms[0];
  const sampleCard = sampleClass?.cards[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = Number(seatNumber);
    if (!Number.isInteger(num) || num <= 0) {
      setError('出席番号は「1」以上の半角数字で入力してください。');
      return;
    }
    const res = loginStudent(classCode, num, passcode);
    if (!res.ok) {
      setError(res.error ?? 'ログインできませんでした。');
    }
  };

  const handleFillSample = () => {
    if (!sampleClass || !sampleCard) return;
    setClassCode(sampleClass.classCode);
    setSeatNumber(String(sampleCard.seatNumber));
    setPasscode(sampleCard.passcode);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-white to-sky-50/50">
      <PiiWarningBanner />

      <header className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
        <button
          type="button"
          onClick={onBackTop}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          入口をえらびなおす
        </button>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          メアド・氏名入力なし
        </span>
      </header>

      <main className="mx-auto max-w-md px-4 py-6 sm:py-10">
        <div className="rounded-2xl border-2 border-emerald-200 bg-white p-6 shadow-md sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <KeyRound className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                ログインカードで入る
              </h1>
              <p className="text-xs text-slate-600">
                カードに書かれた3つの情報だけを入力してください。
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-bold text-slate-800">
              1. クラスコード
              <input
                type="text"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value)}
                placeholder="例：2A-2026"
                required
                autoComplete="off"
                className="mt-1.5 w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-mono text-base font-bold uppercase tracking-wider text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </label>

            <label className="block text-sm font-bold text-slate-800">
              2. 出席番号（半角数字）
              <input
                type="number"
                min={1}
                max={99}
                value={seatNumber}
                onChange={(e) => setSeatNumber(e.target.value)}
                placeholder="例：1"
                required
                autoComplete="off"
                className="mt-1.5 w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-mono text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </label>

            <label className="block text-sm font-bold text-slate-800">
              3. 合言葉（ひらがな＋数字）
              <input
                type="text"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="例：あおぞら-24"
                required
                autoComplete="off"
                className="mt-1.5 w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-mono text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              学習をはじめる
            </button>
          </form>

          {sampleClass && sampleCard && (
            <div className="mt-6 border-t border-slate-100 pt-4 text-center">
              <button
                type="button"
                onClick={handleFillSample}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                体験用サンプルカード（{sampleClass.name} {sampleCard.seatNumber}番）を入力する
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
