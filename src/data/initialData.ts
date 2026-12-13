import type {
  Classroom,
  PortalState,
  SchoolDocConfig,
  StaffCourse,
  StudentLesson,
  ThinkingPromptTemplate,
} from '../types';

export const STAFF_COURSES: StaffCourse[] = [
  {
    id: 'staff-c1',
    title: '第1回：生成AIのしくみとハルシネーション対策',
    category: '基礎理解',
    durationMinutes: 8,
    keyPoints: [
      '生成AIは「確率的に続きの言葉を予測する」しくみであり、事実データベースを検索しているわけではない。',
      'もっともらしい誤情報（ハルシネーション）が混ざるため、児童生徒や保護者に渡す前は必ず人間が一次情報で確認する。',
      '指導現場では「AIが言ったから正しい」ではなく「根拠を確かめる力」を育てる教材として位置づける。',
    ],
    quiz: [
      {
        id: 'sc1-q1',
        question: '生成AIが事実と異なる内容を自信満々に答えてしまう現象（ハルシネーション）が起きる主な理由はどれですか？',
        choices: [
          'インターネットが切断されているため',
          '言葉のつながりの確率から文章を予測して生成しているため',
          '利用者が敬語を使って質問したため',
          'パソコンのメモリ容量が不足しているため',
        ],
        correctIndex: 1,
        explanation:
          '生成AIは意味や真偽を理解して検索しているのではなく、統計的な言葉のつながりを予測しているため、事実と違う文を自然に作ることがあります。',
      },
      {
        id: 'sc1-q2',
        question: '教職員がAIの出力を授業資料や支援計画に参考利用する際の適切な姿勢はどれですか？',
        choices: [
          'そのままコピーして確認せずに配布する',
          '公的資料や教科書など一次情報と照らし合わせ、人間が最終責任を持って確認・修正する',
          '難しい用語が含まれていれば正しいと判断する',
          '生徒に事実確認を丸投げする',
        ],
        correctIndex: 1,
        explanation:
          '生成AIの出力はあくまで下書き・参考案です。教育・福祉現場では必ず教職員・支援員が確認・編集を行ってから使用します。',
      },
      {
        id: 'sc1-q3',
        question: '生成AIを学習の場に導入する際、児童生徒に最初に伝えるべき大切な視点はどれですか？',
        choices: [
          'AIは100%正しいので疑わなくてよい',
          'AIは便利な道具だが間違うこともあり、最後に考え判断するのは自分自身であること',
          '長い質問ほど良い答えが出るので個人情報を詳しく書くこと',
          '宿題の文章はすべてAIに書かせること',
        ],
        correctIndex: 1,
        explanation:
          'AIは思考を助ける道具であり、真偽の判断や自分の考えをまとめる主体はあくまで学習者自身であることを最初に共有します。',
      },
    ],
  },
  {
    id: 'staff-c2',
    title: '第2回：学校・福祉現場における個人情報保護とPIIレス運用',
    category: '安全・法規',
    durationMinutes: 10,
    keyPoints: [
      '氏名・メールアドレス・生年月日・住所・個別支援計画の固有名詞など個人特定情報（PII）は外部AIサービスに入力しない。',
      '児童生徒に外部アカウントを作らせる代わりに「クラスコード＋出席番号＋合言葉」のログインカード方式を用いることで情報漏えいリスクを最小化できる。',
      'データの保存期間目安を定め、年度末や一定期間経過後に一括削除できる運用ルールを整える。',
    ],
    quiz: [
      {
        id: 'sc2-q1',
        question: '福祉・教育現場で外部の生成AIに入力してはいけない情報（PII等）に該当するものはどれですか？',
        choices: [
          '「中学2年生の理科の自由研究テーマ案」',
          '「〇〇小学校2年A組 山田太郎さんの家庭環境と連絡先」',
          '「やさしい日本語で書かれた防災クイズの例」',
          '「発表構成の3ステップのテンプレート」',
        ],
        correctIndex: 1,
        explanation:
          '実名、学校名と個人の紐づけ、家庭環境、連絡先などの個人特定情報は絶対に入力してはなりません。',
      },
      {
        id: 'sc2-q2',
        question: '本アプリで「ログインカード方式（クラスコード＋出席番号＋合言葉）」を採用している最大の理由はどれですか？',
        choices: [
          'デザインをカラフルにするため',
          '児童生徒の氏名やメールアドレスを登録・保持せずに安全な学習環境を提供するため',
          '保護者への連絡メールを自動送信するため',
          'SNSアカウントと連携させるため',
        ],
        correctIndex: 1,
        explanation:
          'メールアドレスや氏名を登録不要にすることで、未成年の個人情報取得・管理に伴うリスクと手続き負担を大幅に減らせます。',
      },
      {
        id: 'sc2-q3',
        question: '教職員の研修進捗データを管理者へ共有する際、本アプリが重視している運用原則はどれですか？',
        choices: [
          '本人の同意に関わらず全員のスコアを校内掲示する',
          '「管理者に進捗を共有する（本人同意）」トグルにより本人の意思を尊重する',
          '進捗データは外部SNSで公開する',
          '合格していない教員の名前を赤字で強調表示する',
        ],
        correctIndex: 1,
        explanation:
          '教職員の学習進捗共有においても本人同意の意思確認（オプトイン）を明確にし、未同意の場合は管理出力でも非公開保護します。',
      },
    ],
  },
  {
    id: 'staff-c3',
    title: '第3回：「丸写し」を防ぎ思考力を育てるプロンプト設計',
    category: '授業・支援実践',
    durationMinutes: 10,
    keyPoints: [
      '「〇〇について400字の作文を書いて」ではなく「答えは書かずに、考えるヒントと3段落の構成案だけ出して」と条件づける。',
      '「目的・頼みたいこと・役割・材料・条件・出力形式」の6要素を整理させると、子ども自身の言語化力が伸びる。',
      '特別支援や福祉分野では「やさしい日本語」「短い箇条書き」「ステップごとの問いかけ」を指定する工夫が有効。',
    ],
    quiz: [
      {
        id: 'sc3-q1',
        question: '生徒がAIに答えを丸写しするのを防ぐために効果的なプロンプトの「条件」はどれですか？',
        choices: [
          '「できるだけ長い完成文を出力してください」',
          '「答えそのものや完成文は書かず、考えるための視点と構成案だけを教えてください」',
          '「先生にバレないような自然な文体で書いてください」',
          '「難しい専門用語をたくさん使ってください」',
        ],
        correctIndex: 1,
        explanation:
          '出力の制約条件として「完成文を書かない」「ヒントや問いかけのみを返す」と明示することで、AIを思考の伴走者にできます。',
      },
      {
        id: 'sc3-q2',
        question: '本アプリの「プロンプト6要素ビルダー」に含まれる要素の正しい組み合わせはどれですか？',
        choices: [
          '氏名・住所・電話番号・生年月日・学年・クラス',
          '目的・頼みたいこと・役割・材料・条件・出力形式',
          'ログインID・パスワード・URL・ブラウザ・OS・IPアドレス',
          '予算・納期・人数・会場・備品・天気',
        ],
        correctIndex: 1,
        explanation:
          '「目的・頼みたいこと・役割・材料・条件・出力形式」の6要素を埋めることで、意図を整理して伝える力が育ちます。',
      },
      {
        id: 'sc3-q3',
        question: '特別支援教育や福祉施設でAIを補助ツールとして活用する際の配慮として適切なものはどれですか？',
        choices: [
          '漢字ばかりの長い説明をそのまま読ませる',
          '「ふりがな付き・1文を短く・箇条書き3点まで」など出力形式を工夫し、教員・支援員が確認してから提示する',
          '一斉に同じ難度の課題だけを強制する',
          '本人の気持ちや体験（材料）は入力させない',
        ],
        correctIndex: 1,
        explanation:
          '認知特性や発達段階に合わせ、分かりやすい出力形式を指定し、必ず支援者が目視確認した上で活用することが大切です。',
      },
    ],
  },
  {
    id: 'staff-c4',
    title: '第4回：著作権・バイアス配慮と校内ルール運用',
    category: 'ガバナンス',
    durationMinutes: 8,
    keyPoints: [
      '生成AIの回答には学習データの偏り（バイアス）が含まれる場合があり、多様な立場から見直す指導が欠かせない。',
      '既存の著作物や特定作家の作風に酷似した生成・公開は著作権侵害リスクがあるため、創作物の取り扱いに注意する。',
      '保護者への丁寧な事前説明と、校内稟議用のデータ仕様一覧の整備により、安心・透明な運用体制を築く。',
    ],
    quiz: [
      {
        id: 'sc4-q1',
        question: '生成AIが作る文章やアイデアに含まれる可能性がある「バイアス」への対応として正しいものはどれですか？',
        choices: [
          'AIは中立なので偏りは一切ないと説明する',
          '特定の性別・職業・地域などに偏った見方が含まれることがあるため、多様な視点で見直す',
          '偏りがあってもそのまま正しい事実として扱う',
          'バイアスがある質問だけ禁止する',
        ],
        correctIndex: 1,
        explanation:
          'AIは過去の大量データから学ぶため、ステレオタイプや偏りが現れることがあります。多角的に確かめる姿勢が重要です。',
      },
      {
        id: 'sc4-q2',
        question: '校内や施設内でAI学習ポータルを安全に導入するための手順として望ましいものはどれですか？',
        choices: [
          '管理職や保護者に知らせず、個人判断で即日導入する',
          'データ管理仕様を整理して校内稟議を行い、保護者案内文も教員が確認・編集した上で周知する',
          '生徒のメールアドレスを全員分集めてから始める',
          '広告付きの無料サイトへ生徒を直接誘導する',
        ],
        correctIndex: 1,
        explanation:
          '情報の透明性と保護者の理解を得るため、仕様一覧表での確認と教員による案内文の精査・周知が不可欠です。',
      },
      {
        id: 'sc4-q3',
        question: '学習データが不要になった際（年度末や卒業・退所時など）の適切なデータ管理はどれですか？',
        choices: [
          '永久に放置して蓄積し続ける',
          '保存期間の目安を定め、クラス単位または全体で確実にデータ消去を実施する',
          '別のクラスの生徒に上書きして使わせる',
          '外部の公開サイトにバックアップとして投稿する',
        ],
        correctIndex: 1,
        explanation:
          '不要になった学習履歴は保存期間目安に沿って適切に消去することで、クリーンで安全な運用を維持できます。',
      },
    ],
  },
];

export const STUDENT_LESSONS: StudentLesson[] = [
  {
    id: 'lesson-1',
    category: '基礎',
    title: 'AIのしくみと注意点（基礎）',
    durationMinutes: 5,
    slides: [
      {
        title: '① AIは「言葉のつづきを予想する」コンピュータ',
        content:
          '生成AI（せいせいエーアイ）は、たくさんの文章データをもとに「この言葉の次には、どんな言葉がきやすいかな？」を計算して、自然な文章やアイデアを作ってくれます。',
        highlight: 'AIは人間のように「意味をわかって」考えているわけではありません。',
      },
      {
        title: '② ときどき「もっともらしく間違う」ことがある',
        content:
          'AIはとても上手に文章を作りますが、存在しない本やまちがった歴史・数字を、自信たっぷりに答えてしまうことがあります（ハルシネーションといいます）。',
        highlight: 'AIの答えは「ヒント」として受け取り、教科書や先生・信頼できる資料で確かめよう！',
      },
      {
        title: '③ 主役はAIではなく「あなた自身」',
        content:
          'AIに答えを全部書かせて丸写しすると、自分の考える力が育ちません。調べたいことや伝えたいことの「ヒント」や「構成のアイデア」をもらう相棒として使いましょう。',
        highlight: '「自分の言葉で考える・確かめる」がいちばん大切です。',
      },
    ],
    quiz: [
      {
        id: 'sl1-q1',
        question: '生成AIが文章を作るしくみに近いものはどれですか？',
        choices: [
          '人間とまったく同じ心を持って考えている',
          '「次に来そうな言葉」を確率で予想してつなげている',
          '世界中の教科書を1文字も間違えず暗記している',
          '友だちのノートをこっそり見ている',
        ],
        correctIndex: 1,
        explanation:
          '正解！生成AIは大量の文章パターンから「次に来そうな言葉」を計算して並べています。だからこそ、ときどき事実と違うことも作ってしまいます。',
      },
      {
        id: 'sl1-q2',
        question: 'AIが「もっともらしく間違う」ことを知った上で、正しい使い方はどれですか？',
        choices: [
          'AIが答えた数字や事実は、そのまま信じて発表に使う',
          'AIの答えは参考ヒントにして、教科書や図鑑・先生の資料で本当か確かめる',
          'AIが間違えるのが怖いので、質問文に自分の住所も書く',
          '同じ質問を100回連続で送る',
        ],
        correctIndex: 1,
        explanation:
          '正解！AIの情報は必ずほかの資料で確かめる（ファクトチェックする）習慣をつけると安心です。',
      },
      {
        id: 'sl1-q3',
        question: '勉強や調べ学習でAIを使うときの良いスタンスはどれですか？',
        choices: [
          '感想文も答えもAIに全部書いてもらって提出する',
          '考えるヒントや構成案をもらい、最後は自分の言葉でまとめる',
          '友達とまったく同じAIの文章をコピーする',
          '自分の考えは一切書かない',
        ],
        correctIndex: 1,
        explanation:
          '正解！AIは「代わりに全部やる道具」ではなく、「自分の考えを広げる相棒」として使うのがベストです。',
      },
    ],
  },
  {
    id: 'lesson-2',
    category: '安全',
    title: '情報モラルと安全（個人情報を守ろう）',
    durationMinutes: 5,
    slides: [
      {
        title: '① 「個人特定情報」はぜったいに入力しない！',
        content:
          'あなたの名前（本名）、住所、電話番号、メールアドレス、生年月日、学校名とクラスの組み合わせ、顔写真などの「個人特定情報」はAIの入力欄に絶対に書きません。',
        highlight: 'このアプリでは「出席番号」と「合言葉」だけで安全に学習できます。',
      },
      {
        title: '② 「ログインカード」の合言葉を大切に',
        content:
          '先生からもらったログインカードの「クラスコード」と「合言葉」は、あなた専用のカギです。ほかの人のカードを使ったり、合言葉をSNSやメモで公開したりしないようにしましょう。',
        highlight: '困ったときは自分の判断で書き込まず、すぐ先生や支援員に相談しよう。',
      },
      {
        title: '③ 人を傷つける使い方はしない',
        content:
          '友だちの悪口や、だれかをからかう文章・画像を作らせることはルール違反です。みんなが安心して学べる言葉づかいを心がけましょう。',
        highlight: '画面の向こうにも「人」がいることを忘れずに！',
      },
    ],
    quiz: [
      {
        id: 'sl2-q1',
        question: 'AIへの相談文（プロンプト）の中に入れてはいけないものはどれですか？',
        choices: [
          '「環境問題について発表のコツを知りたい」',
          '「私の本名は〇〇で、住んでいる住所は△△市です」',
          '「3分間のスピーチの構成案を教えてほしい」',
          '「やさしい日本語でヒントを出してほしい」',
        ],
        correctIndex: 1,
        explanation:
          '正解！本名・住所・電話番号・生年月日・メールアドレスなどの個人特定情報は絶対に入力しないでください。',
      },
      {
        id: 'sl2-q2',
        question: '友だちから「あなたのログインカードの合言葉を教えて」と言われたらどうしますか？',
        choices: [
          '自分の合言葉は大切なカギなので教えない',
          '黒板に大きく書いてみんなに教える',
          '自分の名前と一緒にノートに貼って廊下に置く',
          'インターネットの掲示板に書き込む',
        ],
        correctIndex: 0,
        explanation:
          '正解！合言葉は自分だけのカギです。カードは大切に保管し、なくしたときは先生に知らせましょう。',
      },
      {
        id: 'sl2-q3',
        question: 'AIを使うときに迷ったり不安な表示が出たりしたら、どうするのがよいですか？',
        choices: [
          'こっそり隠して画面を閉じる',
          'すぐに先生や担当のスタッフに画面を見せて相談する',
          '適当なボタンを何度も連打する',
          '自分の電話番号を入力して助けを求める',
        ],
        correctIndex: 1,
        explanation:
          '正解！少しでも「あれ？」「変だな」と思ったら、すぐ先生や支援スタッフに相談しましょう。',
      },
    ],
  },
  {
    id: 'lesson-3',
    category: '活用',
    title: 'データとAI（得意なこと・かたより）',
    durationMinutes: 5,
    slides: [
      {
        title: '① AIは「たくさんのデータ」から学んでいる',
        content:
          'AIが賢く見えるのは、人間が書いた膨大なデータからパターンを学んでいるからです。そのため「アイデア出し」「要点の整理」「言いかえ」はとても得意です。',
        highlight: '得意：アイデア出し・整理・やさしい言葉への言いかえ',
      },
      {
        title: '② データに「かたより（バイアス）」があることも',
        content:
          'たとえば「お医者さん＝男性」「看護師＝女性」のように、昔のデータに多いイメージにかたよった答えが出ることがあります。AIの答えが「ひとつの見方だけ」になっていないか立ち止まってみましょう。',
        highlight: '「本当にそれだけかな？」「別の立場の人ならどう思う？」と考える力が大切！',
      },
      {
        title: '③ 6つの要素を伝えると、AIはぐんとわかりやすくなる',
        content:
          'AIにお願いするときは、①目的 ②頼みたいこと ③役割 ④材料（自分の考え） ⑤条件 ⑥出力形式 の6つを伝えると、ぴったりのヒントを返してくれます。',
        highlight: '「自分の材料」を入れることで、AIの返答が自分だけの学びに変わります。',
      },
    ],
    quiz: [
      {
        id: 'sl3-q1',
        question: 'AIの返答に「かたより（バイアス）」が含まれていたときの行動として適切なのはどれですか？',
        choices: [
          '偏ったまま、それが世の中の決まりだと信じる',
          '「別の見方や立場はないかな？」と自分で考え直したり調べたりする',
          'AIが悪いのでコンピュータを叩く',
          '同じ偏った文を友だちに広める',
        ],
        correctIndex: 1,
        explanation:
          '正解！AIは学習データの偏りをうつすことがあるため、いろいろな立場から見直すことが大切です。',
      },
      {
        id: 'sl3-q2',
        question: 'AIに上手にヒントをもらうために、自分の考えやメモを入れる要素はどれですか？',
        choices: [
          '材料（自分の考え・メモ）',
          '住所と電話番号',
          'パスワード',
          '生年月日',
        ],
        correctIndex: 0,
        explanation:
          '正解！6要素の中の「材料」に、自分が調べたことや気づきを入れると、あなたに合ったヒントが返ってきます。',
      },
      {
        id: 'sl3-q3',
        question: 'AIが得意な使い方に当てはまらないものはどれですか？',
        choices: [
          '難しい文章をやさしい言葉に言いかえるヒントをくれる',
          '発表の順番（構成案）を一緒に考えてくれる',
          '体験したことがない「あなたの本当の気持ち」を勝手に決める',
          '調べる観点のアイデアをいくつか出してくれる',
        ],
        correctIndex: 2,
        explanation:
          '正解！実際に体験して感じた「あなた自身の気持ちや考え」は、AIには作れないあなただけの宝物です。',
      },
    ],
  },
  {
    id: 'lesson-4',
    category: '探究',
    title: '探究とルールづくり（自分の考えを深めよう）',
    durationMinutes: 5,
    slides: [
      {
        title: '① 探究学習でのAIは「問いを広げる壁打ち相手」',
        content:
          '地域の課題や興味のあるテーマを調べるとき、「どこから調べればいいかわからない」ことがあります。そんなときAIに「調べる観点」や「インタビューの質問例」のヒントをもらうと、研究が進みます。',
        highlight: 'AIに答えを聞くのではなく、「良い問い」を一緒に作ろう！',
      },
      {
        title: '② 友だちや地域で使うときのルール（約束）を考えよう',
        content:
          '1) 個人情報は入れない 2) AIの答えをそのまま提出しない 3) 調べた元の情報も書く。この3つのルールを守ると、みんなが納得できる探究になります。',
        highlight: '使ったときは「どこでAIのヒントをもらったか」をふりかえりに書こう。',
      },
      {
        title: '③ さあ、6要素ビルダーで試してみよう！',
        content:
          '学んだ6要素を使って、答えを書かせずにヒントだけをもらうプロンプトを作ってみましょう。最後の「1行ふりかえり」までできたら合格です！',
        highlight: '「考えるヒントをもらう → 自分でまとめる」のサイクルを体験しよう。',
      },
    ],
    quiz: [
      {
        id: 'sl4-q1',
        question: '探究学習でAIを使うとき、もっとも成長につながる聞き方はどれですか？',
        choices: [
          '「地域のごみ問題のレポートを1000字で完成させて」',
          '「地域のごみ問題について、調査の観点とインタビュー質問のヒントを3つ教えて。答えは書かないで」',
          '「感想文を先生にほめられるように書いて」',
          '「テストの答えだけを1行で教えて」',
        ],
        correctIndex: 1,
        explanation:
          '正解！調査の観点や質問のヒントをもらって、実際の調査やまとめは自分で行うことで探究が深まります。',
      },
      {
        id: 'sl4-q2',
        question: '探究のまとめでAIからヒントをもらったあと、クラスで守るとよい約束はどれですか？',
        choices: [
          'AIを使ったことは内緒にする',
          'AIのヒントと、自分が実際に調べた元の資料や考えを区別してまとめる',
          '友達の資料をそのまま写す',
          '確かめずにAIの文章だけ貼る',
        ],
        correctIndex: 1,
        explanation:
          '正解！AIに手伝ってもらった部分と、自分が確かめた事実・自分の考えを分けて整理すると信頼性が高まります。',
      },
      {
        id: 'sl4-q3',
        question: '「考えさせるプロンプト」を作るときに一番大切な約束（条件）はどれですか？',
        choices: [
          '「答えそのものは書かず、ヒントや構成案だけを返すこと」',
          '「できるだけ早く1行で答えだけ出すこと」',
          '「難しい漢字だけで書くこと」',
          '「自分の本名と学校名を入れること」',
        ],
        correctIndex: 0,
        explanation:
          '正解！「答えを直接書かない」という条件を入れることで、自分の頭で考える学びが守られます。',
      },
    ],
  },
];

export const INITIAL_PROMPT_TEMPLATES: ThinkingPromptTemplate[] = [
  {
    id: 'tpl-research',
    scene: '調べ学習',
    title: '調べ学習の「切り口と確認ポイント」を見つける',
    summary: '答えを教えてもらうのではなく、どこを・どう調べればよいかの視点を出してもらいます。',
    elements: {
      purpose: '総合的な学習の調べ学習で、自分なりの調査テーマを決めるため',
      request: '調べるための切り口（視点）を3つと、図書室や安全な資料で確かめるポイントを教えてほしい',
      role: '中学生・高校生にもやさしく伴走してくれる図書館の司書さん',
      material: '興味があるテーマ：地域の防災や、みんなが暮らしやすい街づくりについて',
      constraints: '答えやレポート本文は絶対に書かないでください。考えるヒントと質問だけを返してください。',
      outputFormat: '番号付きの箇条書き（各2行以内）と、最後に応援の問いかけ1つ',
    },
    teacherVerified: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-writing',
    scene: '文章見直し',
    title: '自分が書いた文章の「よさ」と「もっと良くするヒント」',
    summary: 'AIに文章を書き直させるのではなく、自分で直すためのアドバイスをもらいます。',
    elements: {
      purpose: '自分が書いた感想文やレポートを、読み手にわかりやすく推敲（すいこう）するため',
      request: 'まず良いところを2つ見つけ、次に「ここを自分で書き直すとさらに良くなる」というヒントを2つ教えてほしい',
      role: 'ほめて伸ばしてくれるやさしい国語の先生',
      material: '（ここに、自分が書いた下書きの文章を貼ります ※本名や個人情報は書かないこと）',
      constraints: '文章を勝手に書き直した完成文は出力しないでください。直すヒントだけ教えてください。',
      outputFormat: '①良いところ 2つ / ②自分で直すヒント 2つ / ③次の一歩への問いかけ',
    },
    teacherVerified: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-presentation',
    scene: '発表・プレゼン',
    title: '3分間発表の「構成案（骨組み）」を一緒に作る',
    summary: 'スライドや原稿を丸ごと作らせず、話す順番の組み立てだけを相談します。',
    elements: {
      purpose: 'クラスのみんなに自分の考えが伝わる3分間スピーチの構成を作るため',
      request: '導入・本論・まとめの「話す順番のメモ（骨組み）」と、聴き手が興味を持つ問いかけ例を提案してほしい',
      role: '話し方の工夫を教えてくれるプレゼンのコーチ',
      material: '伝えたいこと：学校のごみを減らすために、自分たちができる小さな工夫',
      constraints: 'スピーチ原稿の全文は書かないでください。見出しレベルの構成案とヒントだけにしてください。',
      outputFormat: '3ステップの骨組みリスト＋聴き手への問いかけヒント2つ',
    },
    teacherVerified: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-inquiry',
    scene: '探究・ルール',
    title: '探究テーマの「問い」を深めるインタビュー準備',
    summary: '仮説やインタビュー質問のアイデアを出し合い、自分の考えを深めます。',
    elements: {
      purpose: '探究活動で、相手の本音や具体的な工夫を引き出す質問を考えるため',
      request: '今の自分のメモをもとに、さらに深掘りするための質問の切り口を3つ考えてほしい',
      role: 'いろいろな立場から考えるのが得意な探究パートナー',
      material: '調べていること：世代をこえて地域で助け合える居場所づくり',
      constraints: '結論を決めつけたり答えを書いたりせず、相手を尊重する質問ヒントのみ出してください。',
      outputFormat: '視点別の質問ヒント3つ＋自分で気をつけること1つ',
    },
    teacherVerified: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-easy',
    scene: 'やさしい整理',
    title: '頭の中のモヤモヤを「やさしい3つのステップ」に整理',
    summary: '特別支援学級や福祉施設での学習・振り返りにも使いやすい、短くてわかりやすい整理用プロンプト。',
    elements: {
      purpose: 'これからやる作業や調べたいことを、順番にわかりやすく整理するため',
      request: 'やることを「まず・つぎに・さいごに」の3つの短いステップにわけるヒントをほしい',
      role: 'ゆっくり、やさしい言葉で話してくれる支援員さん',
      material: '今やりたいこと・気になっていること：（例：文化祭のポスターづくりで何から始めればよいか迷っている）',
      constraints: 'むずかしい漢字は少なくして、1つの文を短くしてください。答えを決めつけず選ぶヒントにしてください。',
      outputFormat: '短い箇条書き3つと、やさしい確認の質問1つ',
    },
    teacherVerified: true,
    updatedAt: '2026-12-01',
  },
];

const DEFAULT_CLASSROOMS: Classroom[] = [
  {
    id: 'cls-2a',
    name: '2年A組',
    academicYear: '2026',
    classCode: '2A-2026',
    studentCount: 12,
    createdAt: '2026-11-10',
    cards: [
      { seatNumber: 1, passcode: 'あおぞら-24' },
      { seatNumber: 2, passcode: 'ひまわり-51' },
      { seatNumber: 3, passcode: 'つばさ-38' },
      { seatNumber: 4, passcode: 'わかば-62' },
      { seatNumber: 5, passcode: 'そよかぜ-19' },
      { seatNumber: 6, passcode: 'きらめき-74' },
      { seatNumber: 7, passcode: 'こもれび-45' },
      { seatNumber: 8, passcode: 'なないろ-83' },
      { seatNumber: 9, passcode: 'あさがお-29' },
      { seatNumber: 10, passcode: 'ほしぞら-66' },
      { seatNumber: 11, passcode: 'やまびこ-15' },
      { seatNumber: 12, passcode: 'みらい-92' },
    ],
  },
  {
    id: 'cls-manabi',
    name: '高等部・まなびグループ',
    academicYear: '2026',
    classCode: 'MN-2026',
    studentCount: 8,
    createdAt: '2026-11-15',
    cards: [
      { seatNumber: 1, passcode: 'さくら-14' },
      { seatNumber: 2, passcode: 'みずうみ-37' },
      { seatNumber: 3, passcode: 'たいよう-55' },
      { seatNumber: 4, passcode: 'ひかり-28' },
      { seatNumber: 5, passcode: 'きぼう-49' },
      { seatNumber: 6, passcode: 'たんぽぽ-71' },
      { seatNumber: 7, passcode: 'しずく-64' },
      { seatNumber: 8, passcode: 'まなび-88' },
    ],
  },
];

export const DEFAULT_DOC_CONFIG: SchoolDocConfig = {
  organizationName: '〇〇県立 まなび支援学校／教育・福祉連携センター',
  leaderName: '学校長・施設長',
  contactPerson: '情報教育・研修担当',
  issueDate: '2026-12-13',
  retentionDays: 90,
};

export const INITIAL_PORTAL_STATE: PortalState = {
  staffMembers: [
    {
      id: 'st-1',
      name: '佐藤 健太',
      department: '中学部・ICT推進',
      role: 'ICT・研修担当教員',
      consentToShare: true,
      completedCourseIds: ['staff-c1', 'staff-c2', 'staff-c3', 'staff-c4'],
      quizPassedCourseIds: ['staff-c1', 'staff-c2', 'staff-c3', 'staff-c4'],
      certificateNumber: 'CERT-2026-0101',
      lastStudyDate: '2026-12-08',
    },
    {
      id: 'st-2',
      name: '高橋 美咲',
      department: '高等部・進路支援',
      role: '教諭',
      consentToShare: true,
      completedCourseIds: ['staff-c1', 'staff-c2', 'staff-c3', 'staff-c4'],
      quizPassedCourseIds: ['staff-c1', 'staff-c2', 'staff-c3', 'staff-c4'],
      certificateNumber: 'CERT-2026-0102',
      lastStudyDate: '2026-12-10',
    },
    {
      id: 'st-3',
      name: '鈴木 直樹',
      department: '地域福祉支援室',
      role: '生活支援員',
      consentToShare: true,
      completedCourseIds: ['staff-c1', 'staff-c2'],
      quizPassedCourseIds: ['staff-c1', 'staff-c2'],
      certificateNumber: null,
      lastStudyDate: '2026-12-11',
    },
    {
      id: 'st-4',
      name: '伊藤 陽子',
      department: '特別支援教育コーディネーター',
      role: '主任教諭',
      consentToShare: true,
      completedCourseIds: ['staff-c1', 'staff-c2', 'staff-c3'],
      quizPassedCourseIds: ['staff-c1', 'staff-c2'],
      certificateNumber: null,
      lastStudyDate: '2026-12-05',
    },
    {
      id: 'st-5',
      name: '中村 翔（本人同意未設定例）',
      department: '中学部・教科担当',
      role: '講師',
      consentToShare: false,
      completedCourseIds: ['staff-c1', 'staff-c2'],
      quizPassedCourseIds: ['staff-c1'],
      certificateNumber: null,
      lastStudyDate: '2026-11-28',
    },
  ],
  classrooms: DEFAULT_CLASSROOMS,
  assignments: [
    {
      id: 'asg-1',
      classId: 'cls-2a',
      title: '【必須】ミニレッスン① AIのしくみと注意点（5分）',
      targetType: 'lesson',
      targetId: 'lesson-1',
      dueDate: '2026-12-20',
      comment: 'まずはAIが「まちがうこともある」理由をクイズで確かめよう！',
      teacherVerified: true,
      createdAt: '2026-12-01',
    },
    {
      id: 'asg-2',
      classId: 'cls-2a',
      title: '【演習】6要素ビルダーで「調べ学習の視点」を作ってみよう',
      targetType: 'prompt',
      targetId: 'tpl-research',
      dueDate: '2026-12-22',
      comment: '答えを丸写ししない約束を入れて、自分のテーマで1回試してみよう。',
      teacherVerified: true,
      createdAt: '2026-12-03',
    },
    {
      id: 'asg-3',
      classId: 'cls-manabi',
      title: '【必須】情報モラルと安全（ログインカードの約束）',
      targetType: 'lesson',
      targetId: 'lesson-2',
      dueDate: '2026-12-21',
      comment: '実名や住所を書かないルールを、ゆっくり確認しましょう。',
      teacherVerified: true,
      createdAt: '2026-12-04',
    },
  ],
  studentProgressList: [
    {
      classId: 'cls-2a',
      seatNumber: 1,
      completedLessonIds: ['lesson-1', 'lesson-2'],
      quizScores: { 'lesson-1': 100, 'lesson-2': 100 },
      promptBuildCount: 2,
      completedAssignmentIds: ['asg-1', 'asg-2'],
      reflections: [
        {
          id: 'ref-1',
          date: '2026-12-10',
          activityTitle: '調べ学習の「切り口と確認ポイント」',
          reflectionText: 'AIにそのまま書かせず、調べる観点を3つ分けてもらうと自分で調べやすかった。',
        },
      ],
      lastStudyDate: '2026-12-10',
    },
    {
      classId: 'cls-2a',
      seatNumber: 2,
      completedLessonIds: ['lesson-1'],
      quizScores: { 'lesson-1': 100 },
      promptBuildCount: 1,
      completedAssignmentIds: ['asg-1'],
      reflections: [],
      lastStudyDate: '2026-12-09',
    },
    {
      classId: 'cls-2a',
      seatNumber: 3,
      completedLessonIds: ['lesson-1', 'lesson-2', 'lesson-3'],
      quizScores: { 'lesson-1': 100, 'lesson-2': 67, 'lesson-3': 100 },
      promptBuildCount: 3,
      completedAssignmentIds: ['asg-1', 'asg-2'],
      reflections: [
        {
          id: 'ref-2',
          date: '2026-12-11',
          activityTitle: '3分間発表の構成案',
          reflectionText: '自分のメモを材料に入れたら、話す順番が見えてきた。',
        },
      ],
      lastStudyDate: '2026-12-11',
    },
    {
      classId: 'cls-2a',
      seatNumber: 4,
      completedLessonIds: [],
      quizScores: {},
      promptBuildCount: 0,
      completedAssignmentIds: [],
      reflections: [],
      lastStudyDate: '2026-08-20', // 保存期間目安の動作確認用（90日超過例）
    },
    {
      classId: 'cls-manabi',
      seatNumber: 1,
      completedLessonIds: ['lesson-2'],
      quizScores: { 'lesson-2': 100 },
      promptBuildCount: 1,
      completedAssignmentIds: ['asg-3'],
      reflections: [],
      lastStudyDate: '2026-12-11',
    },
  ],
  promptTemplates: INITIAL_PROMPT_TEMPLATES,
  showRanking: false,
  aiSettings: {
    mode: 'demo',
    provider: 'gemini',
    apiKey: '',
    model: 'gemini-2.0-flash',
    saveKeyToLocal: false,
  },
  docConfig: DEFAULT_DOC_CONFIG,
};

export function generateParentLetterText(cfg: SchoolDocConfig): string {
  return `${cfg.issueDate}
保護者の皆様

${cfg.organizationName}
${cfg.leaderName}

メールアカウント登録不要の「AI学びのクラスルーム」導入のお知らせ

　日頃は本校・当施設の教育および支援活動にご理解とご協力をいただき、誠にありがとうございます。
　このたび、児童生徒・利用者の皆様が生成AIの仕組みや情報モラルを安全に学ぶため、ブラウザ完結型の学習ポータル「AI学びのクラスルーム」を授業・学習プログラム内で活用することとなりましたのでお知らせいたします。

1. 個人情報・アカウント安全性への配慮
・児童生徒・利用者用の個人メールアドレス登録、氏名・住所・生年月日・電話番号などの入力は一切不要です。
・配布する「ログインカード（クラスコード・出席番号・合言葉）」のみでアクセスする仕組みを採用しています。
・生徒用画面には広告や外部サイトへの誘導リンクを一切配置しておりません。

2. 「答えの丸写し」を防ぎ、考える力を育む設計
・本システムでは、AIに完成した文章や答えを書かせるのではなく、「考えるためのヒント」「構成のアイデア」「問いかけ」のみを返す学習方法を採用しています。
・使用する教材・プロンプトは、事前に担当教職員・支援員が目視確認を行ったもののみを配信します。

3. データの取り扱いと保管期間
・学習の進捗データは、校内・施設内の指定端末のブラウザ内（ローカル環境）に保存され、外部へ個人を特定する形で送信・蓄積されることはありません。
・年度末または最終学習日から${cfg.retentionDays}日を目安に、学習データを一括消去する運用を行います。

4. ご家庭へのお願い
・配布されたログインカードの「合言葉」は、他人に教えず大切に保管するようお声がけください。
・本件に関するご質問は、下記担当までお気軽にお問い合わせください。

【お問い合わせ】${cfg.organizationName}（担当：${cfg.contactPerson}）`;
}

export function generateGovernanceSpecText(cfg: SchoolDocConfig): string {
  return `【校内稟議・外部サービス審査用】データ管理・システム仕様一覧表
作成日：${cfg.issueDate}
導入機関：${cfg.organizationName}
担当窓口：${cfg.contactPerson}

1. システム概要
・名称：AI学びのクラスルーム＆研修管理ポータル
・形態：ブラウザ完結型Webアプリケーション（SPA / オフラインデモモード標準搭載）

2. 取得・保持するデータ項目（PIIレス設計）
・児童生徒・利用者データ：クラスコード、出席番号（数値）、自動生成合言葉（ひらがな＋2桁数字）、単元完了状況、クイズ正答率、学習日、匿名の1行ふりかえり
・保持しない情報：氏名、フリガナ、メールアドレス、電話番号、住所、生年月日、顔写真、外部SNSアカウント
・教職員データ：研修受講状況、確認クイズ合否、修了証番号、最終学習日（「管理者に進捗を共有する」本人同意トグルによるオプトイン制御）

3. データ保存先および外部送信制御
・基本保存先：利用端末ブラウザ内の localStorage（キー: ai_manabi_portal_v1）
・デモ（オフライン）モード時：外部サーバーおよび外部AI APIへの通信を一切行わない（QR風アクセスコードもブラウザ内でオフライン生成）。
・生成AI API連携モード時（任意設定）：管理者が設定したAPIキーを用い、システムプロンプトにより「答えを書かずヒントのみ返す」「個人情報を求めない」制御を強制。送信前にはローカルPIIチェック（メール・電話・住所・生年月日・本名表現のブロック）を実施。

4. 安全配慮・UI制御
・生徒画面上部に「実名・住所・電話番号・生年月日などの個人特定情報入力禁止」バナーを常時固定表示。
・生徒用画面における広告表示・外部サイトリンク：一切なし（0件）。
・教員目視確認ワークフロー：課題配信・生徒向けプロンプト集・保護者案内文は、担当教職員が確認チェック後に公開・使用する設計。

5. データ消去・保存期間ポリシー
・保存期間目安：最終学習日から ${cfg.retentionDays} 日（設定画面にて30/90/180/365日で変更可能）。
・消去機能：管理画面より「クラス単位の学習データ完全削除」および「全学習データのワンクリック完全消去」を即時実行可能。`;
}
