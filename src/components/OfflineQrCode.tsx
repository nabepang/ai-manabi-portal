import { useMemo } from 'react';
import { generateOfflineQrMatrix } from '../utils/passcodeAndQr';

interface OfflineQrCodeProps {
  value: string;
  size?: number;
}

/**
 * 外部通信を一切使わずにSVGで描画するオフラインQR風アクセスコード
 */
export function OfflineQrCode({ value, size = 76 }: OfflineQrCodeProps) {
  const matrix = useMemo(() => generateOfflineQrMatrix(value), [value]);
  const cells = matrix.length;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${cells} ${cells}`}
      className="rounded border border-slate-300 bg-white p-1"
      aria-label={`アクセスコード ${value}`}
    >
      <rect width={cells} height={cells} fill="#ffffff" />
      {matrix.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width={1}
              height={1}
              fill="#0f172a"
            />
          ) : null
        )
      )}
    </svg>
  );
}
