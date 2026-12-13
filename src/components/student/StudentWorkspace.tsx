import { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  LogOut,
  ShieldCheck,
  Wand2,
} from 'lucide-react';
import { STUDENT_LESSONS } from '../../data/initialData';
import { usePortal } from '../../context/PortalContext';
import type { AppMode } from '../../types';
import { PiiWarningBanner } from '../PiiWarningBanner';
import { StudentLessonPlayer } from './StudentLessonPlayer';
import { StudentLogin } from './StudentLogin';
import { StudentPromptBuilder } from './StudentPromptBuilder';

interface StudentWorkspaceProps {
  onSwitchMode: (mode: AppMode) => void;
}

type StudentView =
  | { type: 'home' }
  | { type: 'lesson'; lessonId: string }
  | { type: 'builder'; templateId?: string };

export function StudentWorkspace({ onSwitchMode }: StudentWorkspaceProps) {
  const { state, studentSession, logoutStudent } = usePortal();
  const [view, setView] = useState<StudentView>({ type: 'home' });

  if (!studentSession) {
    return <StudentLogin onBackTop={() => onSwitchMode('top')} />;
  }

  const myProgress = state.studentProgressList.find(
    (p) =>
      p.classId === studentSession.classId &&
      p.seatNumber === studentSession.seatNumber
  );

  const classAssignments = state.assignments.filter(
    (a) => a.classId === studentSession.classId && a.teacherVerified
  );

  const activeLesson =
    view.type === 'lesson'
      ? STUDENT_LESSONS.find((l) => l.id === view.lessonId) ?? STUDENT_LESSONS[0]
      : null;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 個人情報入力禁止バナー常時表示（外部リンク・広告ゼロの安全画面） */}
      <PiiWarningBanner />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              {studentSession.className}・出席番号 {studentSession.seatNumber}番
            </span>
            <span className="hidden text-xs font-semibold text-slate-500 sm:inline">
              クラスコード：{studentSession.classCode}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              logoutStudent();
              setView({ type: 'home' });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            ログアウト
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {view.type === 'lesson' && activeLesson && (
          <StudentLessonPlayer
            lesson={activeLesson}
            onFinishBack={() => setView({ type: 'home' })}
          />
        )}

        {view.type === 'builder' && (
          <StudentPromptBuilder
            initialTemplateId={view.templateId}
            onFinishBack={() => setView({ type: 'home' })}
          />
        )}

        {view.type === 'home' && (
          <div className="space-y-6">
            {/* 学習サマリー */}
            <section className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs font-bold text-slate-500">
                  クリアしたミニレッスン
                </div>
                <div className="mt-1 text-2xl font-extrabold text-emerald-700">
                  {myProgress?.completedLessonIds.length ?? 0} /{' '}
                  {STUDENT_LESSONS.length} 単元
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs font-bold text-slate-500">
                  プロンプト演習回数
                </div>
                <div className="mt-1 text-2xl font-extrabold text-indigo-700">
                  {myProgress?.promptBuildCount ?? 0} 回
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs font-bold text-slate-500">
                  先生からの課題達成
                </div>
                <div className="mt-1 text-2xl font-extrabold text-amber-700">
                  {myProgress?.completedAssignmentIds.length ?? 0} /{' '}
                  {classAssignments.length} 件
                </div>
              </div>
            </section>

            {/* 先生からの課題 */}
            <section className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <ClipboardList className="h-5 w-5 text-indigo-600" />
                先生からの課題（{classAssignments.length}件）
              </h2>
              {classAssignments.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  いま届いている課題はありません。下のミニレッスンやプロンプトビルダーを自由に学べます。
                </p>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {classAssignments.map((asg) => {
                    const done = myProgress?.completedAssignmentIds.includes(asg.id);
                    return (
                      <div
                        key={asg.id}
                        className={`flex flex-col justify-between rounded-xl border p-4 ${
                          done
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-slate-500">
                              期限：{asg.dueDate}
                            </span>
                            {done && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                達成！
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-sm font-extrabold text-slate-900">
                            {asg.title}
                          </div>
                          <p className="mt-1 text-xs text-slate-600">
                            先生より：{asg.comment}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (asg.targetType === 'lesson') {
                              setView({ type: 'lesson', lessonId: asg.targetId });
                            } else {
                              setView({
                                type: 'builder',
                                templateId: asg.targetId,
                              });
                            }
                          }}
                          className="mt-3 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                        >
                          この課題にとりくむ →
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 段階別ミニレッスン＆クイズ */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                    <BookOpen className="h-5 w-5 text-emerald-600" />
                    段階別ミニレッスン＆4択クイズ（1回5分）
                  </h2>
                  <p className="text-xs text-slate-600">
                    要点カードを読んで、4択クイズ（すぐ解説が出ます）にチャレンジしよう！
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {STUDENT_LESSONS.map((lesson) => {
                  const completed = myProgress?.completedLessonIds.includes(
                    lesson.id
                  );
                  const bestScore = myProgress?.quizScores[lesson.id];
                  return (
                    <div
                      key={lesson.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800">
                            {lesson.category}・約{lesson.durationMinutes}分
                          </span>
                          {completed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <Award className="h-4 w-4" />
                              クリア済（{bestScore ?? 100}点）
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-slate-500">
                              未挑戦
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 text-base font-extrabold text-slate-900">
                          {lesson.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600">
                          要点カード {lesson.slides.length}枚 ＋ 4択クイズ{' '}
                          {lesson.quiz.length}問
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setView({ type: 'lesson', lessonId: lesson.id })
                        }
                        className="mt-4 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                      >
                        {completed ? 'もういちど復習する' : 'レッスンをはじめる'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 「考えさせる」プロンプト集＆6要素ビルダー入口 */}
            <section className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-r from-emerald-50 to-sky-50 p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                    <Wand2 className="h-5 w-5 text-emerald-700" />
                    「考えさせる」プロンプト集＆6要素ビルダー
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm text-slate-700">
                    調べ学習・文章見直し・発表・探究で、AIに「答えを丸写しさせず、ヒントと構成案だけ」を出してもらうプロンプトを組み立てて試せます。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView({ type: 'builder' })}
                  className="rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700"
                >
                  6要素ビルダーをひらく →
                </button>
              </div>
            </section>

            {/* 自分のふりかえり履歴 */}
            {myProgress && myProgress.reflections.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-900">
                  これまでの「1行ふりかえり」記録
                </h3>
                <ul className="mt-3 space-y-2 text-xs">
                  {myProgress.reflections.map((ref) => (
                    <li
                      key={ref.id}
                      className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
                    >
                      <span className="font-bold text-slate-500">{ref.date}</span>{' '}
                      <span className="font-bold text-indigo-700">
                        [{ref.activityTitle}]
                      </span>{' '}
                      <span className="text-slate-800">{ref.reflectionText}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
