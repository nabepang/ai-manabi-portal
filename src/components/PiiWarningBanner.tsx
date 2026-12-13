import { ShieldAlert } from 'lucide-react';

interface PiiWarningBannerProps {
  compact?: boolean;
}

/**
 * 生徒・利用者向け画面の上部に常時表示する個人情報入力禁止バナー
 */
export function PiiWarningBanner({ compact = false }: PiiWarningBannerProps) {
  return (
    <div
      role="alert"
      className={`no-print border-b-2 border-rose-300 bg-rose-50 text-rose-950 ${
        compact ? 'px-3 py-2' : 'px-4 py-3'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
          <ShieldAlert className="h-5 w-5" />
        </span>
        <p className="text-xs font-bold leading-snug sm:text-sm">
          【大切なやくそく】実名（ほんとうの名前）・住所・電話番号・メールアドレス・生年月日などの個人特定情報は
          <span className="underline decoration-rose-600 decoration-2 underline-offset-2">
            絶対に入力しないでください
          </span>
          。出席番号と合言葉だけで安全に学べます。
        </p>
      </div>
    </div>
  );
}
