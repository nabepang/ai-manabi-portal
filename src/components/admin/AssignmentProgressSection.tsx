import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  Send,
  ShieldAlert,
  Trash2,
  Trophy,
} from 'lucide-react';
import { STUDENT_LESSONS } from '../../data/initialData';
import { computeRetentionDeadline, isDateExpired, usePortal } from '../../context/PortalContext';
import type { ThinkingPromptTemplate } from '../../types';
import { downloadCsv } from '../../utils/csvExport';

export function AssignmentProgressSection() {
  const {
    state,
    addAssignment,
    deleteAssignment,
    toggleShowRanking,
    updatePromptTemplate,
  } = usePortal();

  const [targetClassId, setTargetClassId] = useState<string>(
    state.classrooms[0]?.id ?? ''
  );
  const [targetType, setTargetType] = useState<'lesson' | 'prompt'>('lesson');
  const [targetId, setTargetId] = useState<string>(STUDENT_LESSONS[0].id);
  const [customTitle, setCustomTitle] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-25');
  const [comment, setComment] = useState('');
  const [teacherVerified, setTeacherVerified] = useState(false);

  // プロンプトテンプレート教員編集用
  const [editingTemplate, setEditingTemplate] =
    useState<ThinkingPromptTemplate | null>(null);

  const selectedClass =
    state.classrooms.find((c) => c.id === targetClassId) ??
    state.classrooms[0] ??
    null;

  const classAssignments = selectedClass
    ? state.assignments.filter((a) => a.classId === selectedClass.id)
    : [];

  const handleTypeChange = (nextType: 'lesson' | 'prompt') => {
    setTargetType(nextType);
    if (nextType === 'lesson') {
      setTargetId(STUDENT_LESSONS[0].id);
    } else {
      setTargetId(state.promptTemplates[0]?.id ?? '');
    }
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !teacherVerified) return;

    const autoTitle =
      targetType === 'lesson'
        ? STUDENT_LESSONS.find((l) => l.id === targetId)?.title ?? 'ミニレッスン課題'
        : state.promptTemplates.find((p) => p.id === targetId)?.title ??
          'プロンプト演習課題';

    addAssignment({
      classId: selectedClass.id,
      title: customTitle.trim() || autoTitle,
      targetType,
      targetId,
      dueDate,
      comment: comment.trim() || '自分のペースで取り組んでみましょう。',
      teacherVerified: true,
    });
    setCustomTitle('');
    setComment('');
    setTeacherVerified(false);
  };

  // 出席番号ごとの進捗計算
  const rows = selectedClass
    ? selectedClass.cards.map((card) => {
        const prog = state.studentProgressList.find(
          (p) =>
            p.classId === selectedClass.id && p.seatNumber === card.seatNumber
        );
        const completedLessons = prog?.completedLessonIds.length ?? 0;
        const scores = Object.values(prog?.quizScores ?? {});
        const avgScore =
          scores.length > 0
            ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
            : null;
        const promptCount = prog?.promptBuildCount ?? 0;
        const completedAssignments = prog?.completedAssignmentIds.length ?? 0;
        const lastDate = prog?.lastStudyDate ?? null;
        const totalPoints = completedLessons * 100 + promptCount * 50;

        return {
          seatNumber: card.seatNumber,
          completedLessons,
          avgScore,
          promptCount,
          completedAssignments,
          reflectionsCount: prog?.reflections.length ?? 0,
          lastDate,
          totalPoints,
        };
      })
    : [];

  const sortedRows = state.showRanking
    ? [...rows].sort((a, b) => b.totalPoints - a.totalPoints)
    : rows;

  const handleExportClassProgressCsv = () => {
    if (!selectedClass) return;
    const headers = [
      'クラス名',
      '出席番号',
      '完了単元数',
      '平均クイズスコア(%)',
      '6要素プロンプト演習回数',
      '課題達成数',
      '最終学習日',
    ];
    const csvRows = rows.map((r) => [
      selectedClass.name,
      `${r.seatNumber}番`,
      `${r.completedLessons}/${STUDENT_LESSONS.length}`,
      r.avgScore !== null ? r.avgScore : '未受験',
      r.promptCount,
      `${r.completedAssignments}/${classAssignments.length}`,
      r.lastDate ?? '未学習',
    ]);
    downloadCsv(`class_progress_${selectedClass.classCode}.csv`, headers, csvRows);
  };

  return (
    <div className="space-y-6">
      {/* 課題配信フォーム */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900">
          課題配信（教材コース・プロンプト演習）
        </h2>
        <p className="text-xs text-slate-600">
          クラスを選んで教材課題とコメントを配信します。生徒へ届く前に教員による目視確認チェックが必須です。
        </p>

        {selectedClass ? (
          <form onSubmit={handleCreateAssignment} className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-xs font-bold text-slate-700">
                配信先クラス
                <select
                  value={selectedClass.id}
                  onChange={(e) => setTargetClassId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                >
                  {state.classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.academicYear}年度 {c.name}（{c.classCode}）
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-bold text-slate-700">
                課題の種類
                <select
                  value={targetType}
                  onChange={(e) =>
                    handleTypeChange(e.target.value as 'lesson' | 'prompt')
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                >
                  <option value="lesson">段階別ミニレッスン＆クイズ</option>
                  <option value="prompt">「考えさせる」プロンプト演習</option>
                </select>
              </label>

              <label className="text-xs font-bold text-slate-700">
                教材・テーマを選択
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                >
                  {targetType === 'lesson'
                    ? STUDENT_LESSONS.map((l) => (
                        <option key={l.id} value={l.id}>
                          [{l.category}] {l.title}
                        </option>
                      ))
                    : state.promptTemplates.map((p) => (
                        <option key={p.id} value={p.id}>
                          [{p.scene}] {p.title}
                        </option>
                      ))}
                </select>
              </label>

              <label className="text-xs font-bold text-slate-700">
                提出・取り組み期限
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-700">
                課題タイトル（空欄時は教材名が自動設定されます）
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="例：今週のAIリテラシー課題"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-slate-700">
                先生からのコメント・声かけ
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="例：まずは要点カードをゆっくり読んで挑戦してみよう"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-amber-950">
                <input
                  type="checkbox"
                  checked={teacherVerified}
                  onChange={(e) => setTeacherVerified(e.target.checked)}
                  className="h-4 w-4 accent-indigo-600"
                />
                <span>
                  配信する教材・プロンプト内容に不適切な表現や個人情報が含まれないことを教員が目視確認しました
                </span>
              </label>
              <button
                type="submit"
                disabled={!teacherVerified}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Send className="h-4 w-4" />
                クラスへ課題を配信する
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            先に「クラス＆ログインカード」タブからクラスを作成してください。
          </p>
        )}

        {/* 配信済み課題一覧 */}
        {selectedClass && classAssignments.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold text-slate-600">
              {selectedClass.name} に配信中の課題（{classAssignments.length}件）
            </h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {classAssignments.map((asg) => (
                <div
                  key={asg.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      {asg.title}
                    </div>
                    <div className="mt-1 text-slate-600">
                      期限: {asg.dueDate} ／ {asg.comment}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteAssignment(asg.id)}
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="この課題を削除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 出席番号ごとのリアルタイム進捗一覧 */}
      {selectedClass && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                出席番号別 リアルタイム進捗一覧（{selectedClass.name}）
              </h3>
              <p className="text-xs text-slate-600">
                個人氏名は保持せず、出席番号のみで学習の進み具合を確認できます。
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleShowRanking}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  state.showRanking
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Trophy className="h-4 w-4" />
                ランキング表示：{state.showRanking ? 'ON（進捗順）' : 'OFF（出席番号順）'}
              </button>
              <button
                type="button"
                onClick={handleExportClassProgressCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-4 w-4 text-emerald-600" />
                クラス進捗CSV
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                  {state.showRanking && <th className="px-3 py-2.5">順位</th>}
                  <th className="px-3 py-2.5">出席番号</th>
                  <th className="px-3 py-2.5">ミニレッスン完了</th>
                  <th className="px-3 py-2.5">クイズ平均点</th>
                  <th className="px-3 py-2.5">プロンプト演習</th>
                  <th className="px-3 py-2.5">配信課題達成</th>
                  <th className="px-3 py-2.5">最終学習日／削除目安</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedRows.map((row, idx) => {
                  const expired = isDateExpired(
                    row.lastDate,
                    state.docConfig.retentionDays
                  );
                  const deadline = computeRetentionDeadline(
                    row.lastDate,
                    state.docConfig.retentionDays
                  );
                  return (
                    <tr key={row.seatNumber} className="hover:bg-slate-50">
                      {state.showRanking && (
                        <td className="px-3 py-2.5 font-extrabold text-amber-700">
                          #{idx + 1}
                        </td>
                      )}
                      <td className="px-3 py-2.5 font-mono font-bold text-slate-900">
                        {row.seatNumber}番
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full bg-emerald-500"
                              style={{
                                width: `${
                                  (row.completedLessons / STUDENT_LESSONS.length) *
                                  100
                                }%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-700">
                            {row.completedLessons}/{STUDENT_LESSONS.length}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-xs font-bold">
                        {row.avgScore !== null ? (
                          <span className="rounded bg-sky-50 px-2 py-0.5 text-sky-800">
                            {row.avgScore}点
                          </span>
                        ) : (
                          <span className="text-slate-400">未受験</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {row.promptCount}回（ふりかえり {row.reflectionsCount}件）
                      </td>
                      <td className="px-3 py-2.5 text-xs font-bold">
                        {row.completedAssignments}/{classAssignments.length}件
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600">
                        {row.lastDate ? (
                          <div>
                            <span>{row.lastDate}</span>
                            {deadline && (
                              <span
                                className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  expired
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {expired ? '削除目安超過' : `目安:${deadline}`}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">未学習</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 生徒向けプロンプト集の教員確認・編集ワークフロー */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <ClipboardCheck className="h-5 w-5 text-indigo-600" />
              生徒向け「考えさせる」プロンプト集の教員目視確認・編集
            </h3>
            <p className="text-xs text-slate-600">
              生徒の6要素ビルダーに表示されるお手本テンプレートです。必ず教員が目視確認・調整してから「承認済」にしてください。
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {state.promptTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800">
                    {tpl.scene}
                  </span>
                  {tpl.teacherVerified ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      教員確認済
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      未確認（生徒非表示）
                    </span>
                  )}
                </div>
                <h4 className="mt-2 text-sm font-bold text-slate-900">
                  {tpl.title}
                </h4>
                <p className="mt-1 text-xs text-slate-600">{tpl.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingTemplate({ ...tpl, elements: { ...tpl.elements } })}
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <Edit3 className="h-3.5 w-3.5" />
                内容を確認・編集する
              </button>
            </div>
          ))}
        </div>

        {/* 編集モーダル */}
        {editingTemplate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
              <h4 className="text-lg font-extrabold text-slate-900">
                プロンプトテンプレートの確認・編集（{editingTemplate.scene}）
              </h4>
              <div className="mt-4 space-y-3 text-xs">
                <label className="block font-bold text-slate-700">
                  タイトル
                  <input
                    type="text"
                    value={editingTemplate.title}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        title: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="block font-bold text-slate-700">
                  5. 条件・ルール（答えを書かせない制御）
                  <textarea
                    rows={2}
                    value={editingTemplate.elements.constraints}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        elements: {
                          ...editingTemplate.elements,
                          constraints: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="block font-bold text-slate-700">
                  2. 頼みたいこと
                  <textarea
                    rows={2}
                    value={editingTemplate.elements.request}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        elements: {
                          ...editingTemplate.elements,
                          request: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-50 p-3 font-bold text-emerald-900">
                  <input
                    type="checkbox"
                    checked={editingTemplate.teacherVerified}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        teacherVerified: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-emerald-600"
                  />
                  教員が目視確認し、生徒画面への公開を承認する
                </label>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updatePromptTemplate(editingTemplate);
                    setEditingTemplate(null);
                  }}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  変更を保存する
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
