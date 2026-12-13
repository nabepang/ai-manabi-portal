/**
 * 生徒・利用者の入力テキストに個人特定情報（PII）が含まれていないかローカル検査する。
 * 外部APIには一切送信せず、ブラウザ内で即時判定する。
 */
export function detectPotentialPII(text: string): string[] {
  if (!text.trim()) return [];
  const detected: string[] = [];

  // メールアドレス
  if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(text)) {
    detected.push('メールアドレス');
  }

  // 電話番号（固定・携帯・ハイフン有無）
  if (/(0\d{1,4}-\d{1,4}-\d{3,4}|0[789]0\d{8}|0\d{9,10})/.test(text)) {
    detected.push('電話番号');
  }

  // 郵便番号
  if (/〒?\d{3}-\d{4}/.test(text)) {
    detected.push('郵便番号');
  }

  // 生年月日・誕生日
  if (
    /((19|20)\d{2}年\s*\d{1,2}月\s*\d{1,2}日|(昭和|平成|令和)\s*\d{1,2}年\s*\d{1,2}月\s*\d{1,2}日|生年月日|誕生日[はが：:])/.test(
      text
    )
  ) {
    detected.push('生年月日・誕生日');
  }

  // 住所の手がかり
  if (
    /([都道府県].{1,8}[市区町村]|丁目\s*\d|番地|\d+-\d+-\d+.*(号室|マンション|アパート))/.test(
      text
    )
  ) {
    detected.push('住所と思われる表記');
  }

  // 実名自己紹介パターン
  if (
    /(私の名前は|ぼくの名前は|わたしの名前は|僕の名前は|本名は|氏名は|フルネームは)/.test(
      text
    )
  ) {
    detected.push('氏名・本名と思われる表現');
  }

  return Array.from(new Set(detected));
}
