import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import type { StudentLesson } from '../../types';

interface StudentLessonPlayerProps {
  lesson: StudentLesson;
  onFinishBack: () => void;
}

export function StudentLessonPlayer({
  lesson,
  onFinishBack,
}: StudentLessonPlayerProps) {
  const { recordStudentLessonResult } = usePortal();
  const [phase, setPhase] = useState<'slides' | 'quiz' | 'summary'>('slides');
  const [slideIndex, setSlideIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const currentSlide = lesson.slides[slideIndex];
  const currentQuiz = lesson.quiz[quizIndex];

  const handleChoose = (choiceIdx: number) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(choiceIdx);
    if (choiceIdx === currentQuiz.correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < lesson.quiz.length) {
      setQuizIndex((i) => i + 1);
      setSelectedChoice(null);
    } else {
      const scorePercent = Math.round((correctCount / lesson.quiz.length) * 100);
      const passed = correctCount >= Math.ceil(lesson.quiz.length * 0.66);
      recordStudentLessonResult(lesson.id, scorePercent, passed);
      setPhase('summary');
    }
  };

  const finalScorePercent = Math.round((correctCount / lesson.quiz.length) * 100);
  const passed = correctCount >= Math.ceil(lesson.quiz.length * 0.66);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onFinishBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          ホームにもどる
        </button>
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">
          {lesson.category} ・ 約{lesson.durationMinutes}分
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-900">{lesson.title}</h2>

        {phase === 'slides' && (
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-4 w-4 text-emerald-600" />
                要点カード {slideIndex + 1} / {lesson.slides.length}
              </span>
              <div className="flex gap-1">
                {lesson.slides.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 w-6 rounded-full ${
                      i <= slideIndex ? 'bg-emerald-500' : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border-2 border-emerald-100 bg-emerald-50/40 p-5 sm:p-6">
              <h3 className="text-lg font-extrabold text-slate-900">
                {currentSlide.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-slate-800">
                {currentSlide.content}
              </p>
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-950">
                ポイント：{currentSlide.highlight}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                disabled={slideIndex === 0}
                onClick={() => setSlideIndex((i) => i - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                まえへ
              </button>

              {slideIndex + 1 < lesson.slides.length ? (
                <button
                  type="button"
                  onClick={() => setSlideIndex((i) => i + 1)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  つぎのカードへ
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPhase('quiz');
                    setQuizIndex(0);
                    setSelectedChoice(null);
                    setCorrectCount(0);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  <HelpCircle className="h-4 w-4" />
                  4択クイズに挑戦する
                </button>
              )}
            </div>
          </div>
        )}

        {phase === 'quiz' && (
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>
                第 {quizIndex + 1} 問 / {lesson.quiz.length} 問（4択クイズ）
              </span>
              <span>これまでの正解：{correctCount}問</span>
            </div>

            <div className="mt-3 rounded-xl bg-slate-50 p-4">
              <p className="text-base font-extrabold text-slate-900">
                Q{quizIndex + 1}. {currentQuiz.question}
              </p>
            </div>

            <div className="mt-4 space-y-2.5">
              {currentQuiz.choices.map((choice, idx) => {
                const isSelected = selectedChoice === idx;
                const isCorrect = currentQuiz.correctIndex === idx;
                const answered = selectedChoice !== null;

                let btnStyle =
                  'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40';
                if (answered) {
                  if (isCorrect) {
                    btnStyle =
                      'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
                  } else if (isSelected) {
                    btnStyle =
                      'border-rose-400 bg-rose-50 text-rose-900 font-bold';
                  } else {
                    btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleChoose(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm transition ${btnStyle}`}
                  >
                    <span>
                      <span className="mr-2 inline-block font-mono font-bold">
                        {idx + 1}.
                      </span>
                      {choice}
                    </span>
                    {answered && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {answered && isSelected && !isCorrect && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* 即時解説 */}
            {selectedChoice !== null && (
              <div
                className={`mt-4 rounded-xl border p-4 ${
                  selectedChoice === currentQuiz.correctIndex
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : 'border-amber-200 bg-amber-50 text-amber-950'
                }`}
              >
                <div className="text-sm font-extrabold">
                  {selectedChoice === currentQuiz.correctIndex
                    ? '〇 正解です！'
                    : `△ もういちど確認しよう（正解は ${currentQuiz.correctIndex + 1}番）`}
                </div>
                <p className="mt-1 text-sm leading-relaxed">
                  {currentQuiz.explanation}
                </p>

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    {quizIndex + 1 < lesson.quiz.length
                      ? 'つぎの問題へ'
                      : '結果を見る'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {phase === 'summary' && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Award className="h-8 w-8" />
            </div>
            <h3 className="mt-3 text-xl font-extrabold text-slate-900">
              {passed ? '単元クリア！よくがんばりました！' : 'おつかれさまでした！'}
            </h3>
            <p className="mt-2 text-sm text-slate-700">
              正答数：{correctCount} / {lesson.quiz.length} 問（スコア：{finalScorePercent}点）
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {passed
                ? 'この学習記録は自動的に保存されました。'
                : 'もういちど要点カードを読んでチャレンジすることもできます。'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPhase('slides');
                  setSlideIndex(0);
                  setQuizIndex(0);
                  setSelectedChoice(null);
                  setCorrectCount(0);
                }}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                もういちど学ぶ
              </button>
              <button
                type="button"
                onClick={onFinishBack}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                ホームにもどる
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
