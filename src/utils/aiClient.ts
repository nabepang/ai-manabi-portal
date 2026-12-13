import type { AISettings, PromptSixElements } from '../types';

export interface SimulationResult {
  reply: string;
  isDemo: boolean;
  errorMessage?: string;
}

const SYSTEM_INSTRUCTION = [
  'あなたは学校・福祉施設向けの「思考支援AIサポーター」です。',
  '以下の教育安全ルールを厳守してください：',
  '1. 答えそのもの、レポートや作文の完成文、そのまま提出・丸写しできる文章は絶対に書かないこと。',
  '2. 代わりに「考えるためのヒントや視点（3つ程度）」「自分で書くための構成案（見出しや骨組み）」「次のステップへのやさしい問いかけ」だけを返すこと。',
  '3. 児童生徒・利用者が読みやすい丁寧で温かみのある日本語（必要に応じて漢字をひらがなで補足）を使うこと。',
  '4. 氏名、住所、学校名、メールアドレスなどの個人情報の入力を決して求めないこと。',
].join('\n');

export function assemblePromptText(elements: PromptSixElements): string {
  return [
    `【1. 目的】${elements.purpose || '（未入力）'}`,
    `【2. 頼みたいこと】${elements.request || '（未入力）'}`,
    `【3. AIの役割】${elements.role || '（未入力）'}`,
    `【4. 材料（自分の考え・メモ）】${elements.material || '（未入力）'}`,
    `【5. 条件・ルール】${elements.constraints || '答えそのものは書かず、ヒントと構成案だけを教えてください。'}`,
    `【6. 出力形式】${elements.outputFormat || '箇条書きと問いかけ'}`,
  ].join('\n');
}

function buildOfflineSimulationReply(elements: PromptSixElements): string {
  const purpose = elements.purpose.trim() || '自分の考えを深めること';
  const material = elements.material.trim() || 'これから集める情報や自分の気づき';
  const role = elements.role.trim() || 'やさしい学びの伴走者';
  const request = elements.request.trim() || '考えるヒントと構成案を整理すること';
  const outputFormat = elements.outputFormat.trim() || '箇条書き';

  const shortMaterial =
    material.length > 48 ? `${material.slice(0, 48)}…` : material;

  return [
    `こんにちは！「${role}」として、「${purpose}」のお手伝いをします。`,
    `※この返答はデモ（オフライン）モードによる思考支援シミュレーションです。答えの丸写しを防ぐため、完成文は書かずに「ヒント」と「組み立て方」だけをお返しします。`,
    '',
    `■ 1. 考えるための3つのヒント（材料：「${shortMaterial}」をもとに）`,
    `・視点①【いちばん伝えたいこと】: 「${purpose}」の中で、相手や自分にとって一番大事なポイントは何でしょうか？1文で短く言いかえてみましょう。`,
    `・視点②【理由や具体例】: あなたが入力した材料（${shortMaterial}）から、「なぜそう思ったのか」「どんな場面を見たのか」を1つ付け足すと説得力がぐんと上がります。`,
    `・視点③【反対の意見や注意点】: もし別の立場の人から見たらどう感じるかも、1つだけメモしてみましょう。`,
    '',
    `■ 2. 自分で書くための構成案（${outputFormat}イメージ）`,
    `  1) はじめに：今日いちばん伝えたいテーマ（「${purpose}」）`,
    `  2) 自分の気づき・材料：「${shortMaterial}」から分かった事実や気持ち`,
    `  3) 工夫・まとめ：これから調べたいこと、またはみんなに提案したいこと`,
    '',
    `■ 3. 次の一歩への問いかけ（${request}に向けて）`,
    `上の「構成案 2)」に入れるとしたら、あなたが自分の言葉でいちばん書きたいキーワードは何ですか？まずはノートや下の「今日のふりかえり」に1つだけ書き出してみましょう！`,
  ].join('\n');
}

export async function runPromptSimulation(
  elements: PromptSixElements,
  settings: AISettings
): Promise<SimulationResult> {
  const assembled = assemblePromptText(elements);
  const envGemini = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  const envOpenAI = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;

  const effectiveKey =
    settings.apiKey.trim() ||
    (settings.provider === 'gemini' ? envGemini : envOpenAI) ||
    '';

  if (settings.mode === 'demo' || !effectiveKey) {
    return {
      reply: buildOfflineSimulationReply(elements),
      isDemo: true,
    };
  }

  try {
    if (settings.provider === 'gemini') {
      const model = settings.model.trim() || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(effectiveKey)}`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: 'user', parts: [{ text: assembled }] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 900 },
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini APIエラー (${res.status}): ${errText.slice(0, 140)}`);
      }

      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? '')
          .join('\n')
          .trim() || '';

      if (!text) {
        throw new Error('APIから応答テキストが返りませんでした。');
      }
      return { reply: text, isDemo: false };
    }

    // OpenAI compatible
    const model = settings.model.trim() || 'gpt-4o-mini';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${effectiveKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        max_tokens: 900,
        messages: [
          { role: 'system', content: SYSTEM_INSTRUCTION },
          { role: 'user', content: assembled },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI APIエラー (${res.status}): ${errText.slice(0, 140)}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim() || '';
    if (!text) {
      throw new Error('APIから応答テキストが返りませんでした。');
    }
    return { reply: text, isDemo: false };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'API通信中にエラーが発生しました。';
    return {
      reply: buildOfflineSimulationReply(elements),
      isDemo: true,
      errorMessage: `${message}（安全のためデモモードの結果を表示しました）`,
    };
  }
}
