import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Plus,
  Printer,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { STAFF_COURSES } from '../../data/initialData';
import { computeRetentionDeadline, isDateExpired, usePortal } from '../../context/PortalContext';
import { downloadCsv } from '../../utils/csvExport';

export function StaffTrainingSection() {
  const { state, addStaffMember, toggleStaffConsent, recordStaffQuizResult } =
    usePortal();

  const [newName, setNewName] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newRole, setNewRole] = useState('');

  // 教職員自身の研修受講＆クイズモーダル的パネル用
  const [selectedStaffId, setSelectedStaffId] = useState<string>(
    state.staffMembers[0]?.id ?? ''
  );
  const [activeCourseId, setActiveCourseId] = useState<string>(STAFF_COURSES[0].id);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<{
    submitted: boolean;
    passed: boolean;
    score: number;
    total: number;
  } | null>(null);
  const [showReportPreview, setShowReportPreview] = useState(false);

  const activeCourse =
    STAFF_COURSES.find((c) => c.id === activeCourseId) ?? STAFF_COURSES[0];
  const selectedStaff =
    state.staffMembers.find((s) => s.id === selectedStaffId) ??
    state.staffMembers[0];

  const consentedStaff = state.staffMembers.filter((s) => s.consentToShare);
  const certifiedCount = consentedStaff.filter(
    (s) => s.certificateNumber !== null
  ).length;
  const totalCourses = STAFF_COURSES.length;
  const avgCompletionRate =
    consentedStaff.length > 0
      ? Math.round(
          (consentedStaff.reduce(
            (acc, s) => acc + s.quizPassedCourseIds.length / totalCourses,
            0
          ) /
            consentedStaff.length) *
            100
        )
      : 0;

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addStaffMember(newName, newDept, newRole);
    setNewName('');
    setNewDept('');
    setNewRole('');
  };

  const handleExportCsv = () => {
    const headers = [
      '氏名',
      '所属・部署',
      '役職',
      '管理者への進捗共有同意',
      '受講コース数',
      '確認クイズ合格数',
      '修了証番号',
      '最終学習日',
    ];
    const rows = state.staffMembers.map((s) => {
      if (!s.consentToShare) {
        return [
          s.name,
          s.department,
          s.role,
          '未同意（非公開）',
          '非公開',
          '非公開',
          '非公開',
          '非公開',
        ];
      }
      return [
        s.name,
        s.department,
        s.role,
        '同意済',
        `${s.completedCourseIds.length}/${totalCourses}`,
        `${s.quizPassedCourseIds.length}/${totalCourses}`,
        s.certificateNumber ?? '未発行',
        s.lastStudyDate,
      ];
    });
    downloadCsv('staff_training_progress.csv', headers, rows);
  };

  const handleSelectCourse = (courseId: string) => {
    setActiveCourseId(courseId);
    setAnswers({});
    setQuizFeedback(null);
  };

  const handleSubmitStaffQuiz = () => {
    if (!selectedStaff) return;
    let score = 0;
    for (const q of activeCourse.quiz) {
      if (answers[q.id] === q.correctIndex) {
        score += 1;
      }
    }
    const passed = score === activeCourse.quiz.length;
    recordStaffQuizResult(selectedStaff.id, activeCourse.id, passed);
    setQuizFeedback({
      submitted: true,
      passed,
      score,
      total: activeCourse.quiz.length,
    });
  };

  return (
    <div className="space-y-6">
      {/* サマリー */}
      <div className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">登録教職員・スタッフ</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">
            {state.staffMembers.length}名
          </div>
          <div className="mt-1 text-xs text-slate-500">
            進捗共有 同意済: {consentedStaff.length}名
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">修了証 発行済</div>
          <div className="mt-1 text-2xl font-extrabold text-indigo-700">
            {certifiedCount}名
          </div>
          <div className="mt-1 text-xs text-slate-500">
            全{totalCourses}コース合格で自動採番
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">平均修了率（同意者）</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700">
            {avgCompletionRate}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            未同意者の数値は集計から保護
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">データ保存目安</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">
            {state.docConfig.retentionDays}日
          </div>
          <div className="mt-1 text-xs text-slate-500">
            最終学習日基準（設定タブで変更可）
          </div>
        </div>
      </div>

      {/* 進捗一覧テーブル */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              教職員チーム研修進捗一覧
            </h2>
            <p className="text-xs text-slate-600">
              「管理者に進捗を共有する（本人同意）」がOFFのスタッフは、管理者一覧・CSV出力でも詳細が非公開保護されます。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-emerald-600" />
              CSVエクスポート
            </button>
            <button
              type="button"
              onClick={() => setShowReportPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
            >
              <FileText className="h-4 w-4" />
              {showReportPreview ? 'レポートプレビューを閉じる' : '印刷用まとめレポート表示'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <Printer className="h-4 w-4" />
              PDF / 印刷レポート出力
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                <th className="px-3 py-2.5">氏名 / 所属</th>
                <th className="px-3 py-2.5">本人共有同意</th>
                <th className="px-3 py-2.5">受講コース数</th>
                <th className="px-3 py-2.5">確認クイズ合格</th>
                <th className="px-3 py-2.5">修了証番号</th>
                <th className="px-3 py-2.5">最終学習日</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.staffMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-sm text-slate-500">
                    登録されている教職員データはありません。下のフォームから追加できます。
                  </td>
                </tr>
              ) : (
                state.staffMembers.map((staff) => {
                  const expired = isDateExpired(
                    staff.lastStudyDate,
                    state.docConfig.retentionDays
                  );
                  return (
                    <tr key={staff.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3">
                        <div className="font-bold text-slate-900">{staff.name}</div>
                        <div className="text-xs text-slate-500">
                          {staff.department} / {staff.role}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => toggleStaffConsent(staff.id)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                            staff.consentToShare
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                          }`}
                          title="クリックで本人同意を切り替え"
                        >
                          {staff.consentToShare ? (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              共有同意 ON
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              未同意（非公開）
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-3 py-3 font-medium">
                        {staff.consentToShare ? (
                          <span>
                            {staff.completedCourseIds.length} / {totalCourses} コース
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">本人同意待ち</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {staff.consentToShare ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold ${
                              staff.quizPassedCourseIds.length === totalCourses
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-sky-50 text-sky-700'
                            }`}
                          >
                            {staff.quizPassedCourseIds.length} / {totalCourses} 合格
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">非公開</span>
                        )}
                      </td>
                      <td className="px-3 py-3 font-mono text-xs">
                        {staff.consentToShare ? (
                          staff.certificateNumber ? (
                            <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-1 font-bold text-indigo-800">
                              <Award className="h-3.5 w-3.5" />
                              {staff.certificateNumber}
                            </span>
                          ) : (
                            <span className="text-slate-400">未発行</span>
                          )
                        ) : (
                          <span className="text-slate-400">非公開</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-600">
                        {staff.consentToShare ? (
                          <div>
                            <div>{staff.lastStudyDate}</div>
                            {expired && (
                              <span className="text-[11px] font-bold text-amber-700">
                                保存目安超過
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">非公開</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* スタッフ新規追加フォーム */}
        <form
          onSubmit={handleAddStaff}
          className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="教職員・スタッフ氏名"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            required
          />
          <input
            type="text"
            value={newDept}
            onChange={(e) => setNewDept(e.target.value)}
            placeholder="所属（例: 高等部・支援室）"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            placeholder="役職（例: 教諭・支援員）"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-900"
          >
            <Plus className="h-4 w-4" />
            スタッフを追加
          </button>
        </form>
      </section>

      {/* 教職員自身の研修受講＆本人同意ワークフロー */}
      <section className="no-print rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <UserCheck className="h-5 w-5 text-indigo-600" />
              教職員AIリテラシー研修を受講・受験する
            </h3>
            <p className="text-xs text-slate-600">
              ご自身のアカウントを選び、要点確認と3問クイズ（全問正解で合格）に回答できます。全4回合格で修了証番号が発行されます。
            </p>
          </div>
          {state.staffMembers.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-bold text-slate-700">
                受講者：
                <select
                  value={selectedStaff?.id ?? ''}
                  onChange={(e) => {
                    setSelectedStaffId(e.target.value);
                    setQuizFeedback(null);
                  }}
                  className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
                >
                  {state.staffMembers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}（{s.department}）
                    </option>
                  ))}
                </select>
              </label>

              {selectedStaff && (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={selectedStaff.consentToShare}
                    onChange={() => toggleStaffConsent(selectedStaff.id)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  管理者に進捗を共有する（本人同意）
                </label>
              )}
            </div>
          )}
        </div>

        {/* コース選択タブ */}
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {STAFF_COURSES.map((course) => {
            const passed = selectedStaff?.quizPassedCourseIds.includes(course.id);
            const active = course.id === activeCourse.id;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => handleSelectCourse(course.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                    : 'border-slate-200 bg-white hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                    {course.category}・約{course.durationMinutes}分
                  </span>
                  {passed && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      合格
                    </span>
                  )}
                </div>
                <div className="mt-1.5 text-xs font-bold text-slate-900">
                  {course.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* 要点と確認クイズ */}
        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          <div className="rounded-xl bg-slate-50 p-4 lg:col-span-2">
            <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
              研修のポイント
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700">
              {activeCourse.keyPoints.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                    {idx + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 lg:col-span-3">
            <h4 className="text-sm font-extrabold text-slate-900">
              確認クイズ（全{activeCourse.quiz.length}問正解で合格）
            </h4>
            {activeCourse.quiz.map((q, qIdx) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <p className="text-sm font-bold text-slate-900">
                  Q{qIdx + 1}. {q.question}
                </p>
                <div className="mt-2.5 space-y-2">
                  {q.choices.map((choice, cIdx) => {
                    const selected = answers[q.id] === cIdx;
                    const isCorrect = q.correctIndex === cIdx;
                    return (
                      <label
                        key={cIdx}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium transition sm:text-sm ${
                          selected
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={selected}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: cIdx }))
                          }
                          className="mt-0.5 accent-indigo-600"
                        />
                        <span className="flex-1">{choice}</span>
                        {quizFeedback?.submitted && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                      </label>
                    );
                  })}
                </div>
                {quizFeedback?.submitted && (
                  <p className="mt-2.5 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700">
                    <strong>解説：</strong>
                    {q.explanation}
                  </p>
                )}
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={
                  !selectedStaff ||
                  Object.keys(answers).length < activeCourse.quiz.length
                }
                onClick={handleSubmitStaffQuiz}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                回答を提出して採点する
              </button>

              {quizFeedback?.submitted && (
                <div
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold ${
                    quizFeedback.passed
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-amber-50 text-amber-900'
                  }`}
                >
                  {quizFeedback.passed ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      {quizFeedback.score}/{quizFeedback.total} 問正解！コース合格を記録しました。
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-amber-600" />
                      {quizFeedback.score}/{quizFeedback.total} 問正解。解説を確認して再挑戦してください。
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* A4印刷用まとめレポート（画面上ではトグル表示、印刷時は常に出力） */}
      <section
        className={`print-sheet rounded-2xl border border-slate-300 bg-white p-6 shadow-sm ${
          showReportPreview ? 'block' : 'hidden print:block'
        }`}
      >
        <div className="border-b-2 border-slate-800 pb-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">
              教職員AIリテラシー研修 進捗まとめレポート
            </h2>
            <span className="text-xs text-slate-600">
              出力日：{new Date().toISOString().slice(0, 10)}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            機関名：{state.docConfig.organizationName} ／ 担当：{state.docConfig.contactPerson}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
          <div className="rounded border border-slate-300 p-2.5">
            <div className="text-slate-500">登録スタッフ総数</div>
            <div className="text-lg font-extrabold">{state.staffMembers.length}名</div>
          </div>
          <div className="rounded border border-slate-300 p-2.5">
            <div className="text-slate-500">進捗共有 同意者数</div>
            <div className="text-lg font-extrabold">{consentedStaff.length}名</div>
          </div>
          <div className="rounded border border-slate-300 p-2.5">
            <div className="text-slate-500">修了証発行数</div>
            <div className="text-lg font-extrabold">{certifiedCount}名</div>
          </div>
        </div>

        <table className="mt-4 w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-400 px-2 py-1.5 text-left">氏名</th>
              <th className="border border-slate-400 px-2 py-1.5 text-left">所属・役職</th>
              <th className="border border-slate-400 px-2 py-1.5 text-center">共有同意</th>
              <th className="border border-slate-400 px-2 py-1.5 text-center">合格状況</th>
              <th className="border border-slate-400 px-2 py-1.5 text-center">修了証番号</th>
              <th className="border border-slate-400 px-2 py-1.5 text-center">最終学習日／削除目安</th>
            </tr>
          </thead>
          <tbody>
            {state.staffMembers.map((s) => (
              <tr key={s.id}>
                <td className="border border-slate-400 px-2 py-1.5 font-bold">
                  {s.name}
                </td>
                <td className="border border-slate-400 px-2 py-1.5">
                  {s.department} ({s.role})
                </td>
                <td className="border border-slate-400 px-2 py-1.5 text-center">
                  {s.consentToShare ? '同意済' : '未同意'}
                </td>
                <td className="border border-slate-400 px-2 py-1.5 text-center">
                  {s.consentToShare
                    ? `${s.quizPassedCourseIds.length}/${totalCourses}`
                    : '非公開'}
                </td>
                <td className="border border-slate-400 px-2 py-1.5 text-center font-mono">
                  {s.consentToShare ? s.certificateNumber ?? '未発行' : '非公開'}
                </td>
                <td className="border border-slate-400 px-2 py-1.5 text-center">
                  {s.consentToShare
                    ? `${s.lastStudyDate} (目安:${computeRetentionDeadline(
                        s.lastStudyDate,
                        state.docConfig.retentionDays
                      )})`
                    : '非公開'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
