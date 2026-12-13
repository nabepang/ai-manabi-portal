import { useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  ClipboardList,
  CreditCard,
  FileText,
  GraduationCap,
  Settings,
} from 'lucide-react';
import type { AdminTab, AppMode } from '../../types';
import { AssignmentProgressSection } from './AssignmentProgressSection';
import { ClassCardSection } from './ClassCardSection';
import { SettingsDataSection } from './SettingsDataSection';
import { StaffTrainingSection } from './StaffTrainingSection';
import { SupportDocsSection } from './SupportDocsSection';

interface AdminDashboardProps {
  onSwitchMode: (mode: AppMode) => void;
}

const ADMIN_TABS: Array<{
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'staff', label: '教職員研修管理', icon: BookOpenCheck },
  { id: 'cards', label: 'クラス＆ログインカード', icon: CreditCard },
  { id: 'assignments', label: '課題配信・生徒進捗', icon: ClipboardList },
  { id: 'docs', label: '導入支援ドキュメント', icon: FileText },
  { id: 'settings', label: 'AI設定・データ消去', icon: Settings },
];

export function AdminDashboard({ onSwitchMode }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('staff');

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSwitchMode('top')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              トップへ
            </button>
            <div>
              <span className="inline-block rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-extrabold text-indigo-800">
                教職員・管理者ダッシュボード
              </span>
              <h1 className="text-sm font-extrabold text-slate-900 sm:text-base">
                AI学びのクラスルーム＆研修管理ポータル
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSwitchMode('student')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            <GraduationCap className="h-4 w-4" />
            生徒・受講者画面をプレビュー
          </button>
        </div>

        {/* タブナビゲーション */}
        <nav
          aria-label="管理者メニュー"
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2"
        >
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {activeTab === 'staff' && <StaffTrainingSection />}
        {activeTab === 'cards' && <ClassCardSection />}
        {activeTab === 'assignments' && <AssignmentProgressSection />}
        {activeTab === 'docs' && <SupportDocsSection />}
        {activeTab === 'settings' && <SettingsDataSection />}
      </main>
    </div>
  );
}
