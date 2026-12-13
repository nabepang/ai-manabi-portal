import { useState } from 'react';
import {
  KeyRound,
  PlusCircle,
  Printer,
  RefreshCw,
  Scissors,
  ShieldCheck,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { OfflineQrCode } from '../OfflineQrCode';

export function ClassCardSection() {
  const { state, createClassroom, regenerateClassPasscodes } = usePortal();

  const [className, setClassName] = useState('');
  const [academicYear, setAcademicYear] = useState('2026');
  const [studentCount, setStudentCount] = useState(10);
  const [selectedClassId, setSelectedClassId] = useState<string>(
    state.classrooms[0]?.id ?? ''
  );

  const selectedClass =
    state.classrooms.find((c) => c.id === selectedClassId) ??
    state.classrooms[0] ??
    null;

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim()) return;
    const created = createClassroom(className, academicYear, studentCount);
    setSelectedClassId(created.id);
    setClassName('');
  };

  return (
    <div className="space-y-6">
      {/* クラス新規作成フォーム */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              クラス作成＆ログインカード自動発行
            </h2>
            <p className="text-xs text-slate-600">
              クラス名・年度・人数を入力するだけで、氏名・メールアドレス不要の「出席番号＋やさしい合言葉＋オフラインQR風コード」を自動生成します。
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            PII非保持（出席番号のみ）
          </span>
        </div>

        <form
          onSubmit={handleCreateClass}
          className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4"
        >
          <label className="text-xs font-bold text-slate-700">
            クラス・グループ名
            <input
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="例：1年B組／放課後グループ"
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            年度
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              placeholder="2026"
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            人数（1〜50名）
            <input
              type="number"
              min={1}
              max={50}
              value={studentCount}
              onChange={(e) => setStudentCount(Number(e.target.value))}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <PlusCircle className="h-4 w-4" />
              カードを自動発行
            </button>
          </div>
        </form>
      </section>

      {/* クラス選択＆印刷コントロール */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-bold text-slate-700">
              表示中のクラス：
              <select
                value={selectedClass?.id ?? ''}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold"
              >
                {state.classrooms.length === 0 ? (
                  <option value="">クラスがありません</option>
                ) : (
                  state.classrooms.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.academicYear}年度 {cls.name}（コード: {cls.classCode} /{' '}
                      {cls.studentCount}名）
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>

          {selectedClass && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => regenerateClassPasscodes(selectedClass.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                全員の合言葉を再生成
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Printer className="h-4 w-4" />
                A4サイズでログインカードを印刷する
              </button>
            </div>
          )}
        </div>

        {selectedClass && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900">
            <Scissors className="h-4 w-4 text-indigo-600" />
            <span>
              下の点線カードはA4用紙1枚あたり2列（8〜10枚）で印刷され、ハサミで切り取って児童生徒へ配布できます。
            </span>
          </div>
        )}
      </section>

      {/* A4印刷対応ログインカード一覧 */}
      {selectedClass ? (
        <section className="print-sheet">
          <div className="mb-3 hidden items-center justify-between border-b border-slate-400 pb-2 print:flex">
            <div className="text-sm font-extrabold">
              AI学びのクラスルーム 配布用ログインカード（{selectedClass.academicYear}年度{' '}
              {selectedClass.name}）
            </div>
            <div className="text-xs">
              クラスコード：{selectedClass.classCode} ／ 点線に沿って切り取ってお渡しください
            </div>
          </div>

          <div className="print-card-grid grid gap-4 sm:grid-cols-2">
            {selectedClass.cards.map((card) => {
              const qrPayload = `AI-MANABI|${selectedClass.classCode}|${card.seatNumber}|${card.passcode}`;
              return (
                <article
                  key={card.seatNumber}
                  className="print-card-item relative rounded-xl border-2 border-dashed border-slate-300 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-indigo-600 px-2 py-0.5 text-[11px] font-bold text-white">
                          AI学びのクラスルーム
                        </span>
                        <span className="text-xs font-bold text-slate-600">
                          {selectedClass.academicYear}年度 {selectedClass.name}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <div className="rounded-lg bg-slate-50 px-2.5 py-2">
                          <div className="text-[10px] font-bold text-slate-500">
                            クラスコード
                          </div>
                          <div className="font-mono text-sm font-extrabold text-slate-900">
                            {selectedClass.classCode}
                          </div>
                        </div>
                        <div className="rounded-lg bg-slate-50 px-2.5 py-2">
                          <div className="text-[10px] font-bold text-slate-500">
                            出席番号
                          </div>
                          <div className="font-mono text-sm font-extrabold text-slate-900">
                            {card.seatNumber} 番
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-800">
                            <KeyRound className="h-3 w-3" />
                            合言葉（たいせつなカギ）
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              regenerateClassPasscodes(
                                selectedClass.id,
                                card.seatNumber
                              )
                            }
                            className="no-print text-[11px] font-bold text-emerald-700 underline hover:text-emerald-900"
                          >
                            変更
                          </button>
                        </div>
                        <div className="mt-0.5 font-mono text-base font-extrabold tracking-wide text-slate-900">
                          {card.passcode}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-center">
                      <OfflineQrCode value={qrPayload} size={80} />
                      <span className="mt-1 text-[10px] font-semibold text-slate-500">
                        カードID #{card.seatNumber}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2.5 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                    ※ 名前・メールアドレスは不要です。このカードの合言葉は他の人に教えないでください。
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          クラスが登録されていません。上のフォームから新しいクラスを作成してください。
        </div>
      )}
    </div>
  );
}
