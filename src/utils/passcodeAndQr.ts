const FRIENDLY_WORDS = [
  'あおぞら',
  'ひまわり',
  'つばさ',
  'わかば',
  'そよかぜ',
  'きらめき',
  'こもれび',
  'なないろ',
  'あさがお',
  'ほしぞら',
  'やまびこ',
  'みらい',
  'みずうみ',
  'さくら',
  'ふじさん',
  'すいせい',
  'かぜのこ',
  'たいよう',
  'あした',
  'ひかり',
  'まなび',
  'きぼう',
  'はばたき',
  'ことり',
  'たんぽぽ',
  'しずく',
];

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * 読み間違いにくい（O/0, I/1 を除外した）クラスコードを生成する
 */
export function generateClassCode(prefix?: string): string {
  const cleanPrefix = (prefix || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 3);
  const head =
    cleanPrefix.length >= 2
      ? cleanPrefix
      : `${CODE_CHARS[Math.floor(Math.random() * 22)]}${CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]}`;
  let tail = '';
  for (let i = 0; i < 4; i += 1) {
    tail += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return `${head}-${tail}`;
}

/**
 * 児童生徒・福祉施設利用者にも入力しやすい「ひらがな単語＋2桁数字」の合言葉を生成する
 */
export function generateFriendlyPasscode(): string {
  const word = FRIENDLY_WORDS[Math.floor(Math.random() * FRIENDLY_WORDS.length)];
  const num = 11 + Math.floor(Math.random() * 88); // 11..98
  return `${word}-${num}`;
}

/**
 * 外部通信なしでSVG描画できる21x21のQRコード風マトリクスを生成する
 * （個人情報を一切送信せず、クラスコード＋出席番号を視覚的に識別するためのオフラインコード）
 */
export function generateOfflineQrMatrix(text: string): boolean[][] {
  const size = 21;
  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const placeFinder = (startR: number, startC: number) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = startR + r;
        const cc = startC + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          matrix[rr][cc] = false;
        } else if (
          r === 0 ||
          r === 6 ||
          c === 0 ||
          c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          matrix[rr][cc] = true;
        } else {
          matrix[rr][cc] = false;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // タイミングパターン
  for (let i = 8; i < size - 8; i += 1) {
    reserved[6][i] = true;
    matrix[6][i] = i % 2 === 0;
    reserved[i][6] = true;
    matrix[i][6] = i % 2 === 0;
  }

  // 決定論的疑似乱数シード（FNV-1a）
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (reserved[r][c]) continue;
      hash ^= (r * 31 + c * 17 + text.length) & 0xff;
      hash = Math.imul(hash, 16777619);
      matrix[r][c] = ((hash >>> 16) & 1) === 1;
    }
  }

  return matrix;
}
