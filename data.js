// 落とし物のきまりの問題を作る（ブラウザと node の両方で使う）。
// 中身は、遺失物法・民法 第240条・第241条・刑法 第254条の条文（下の SRC。e-Gov 法令検索で 2026-11-17 に読んだ）に書いてあることだけ。
// 1問は、道・駅・お店で落とし物を拾った場面を見て、法律どおりの答え（どこへ届けるか・期限・報労金・だれのものになるか）を選ぶ。正解したら2段目「これは、どの決まり？」を選ぶ。
// 文化財（文化財保護法）・大きな駅などの特例施設占有者の細かい決まり・一人ずつの事情の判断は答えにしない。
// 人の名前・金額は作り話。乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。
// KINDS・言い回しの並びは最後に足すだけにする（並べ替え・削除をすると過去の日の問題が変わる）。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];
  const IH = "https://laws.e-gov.go.jp/law/418AC0000000073", MP = "https://laws.e-gov.go.jp/law/129AC0000000089", KH = "https://laws.e-gov.go.jp/law/140AC0000000045";

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    i2: ["遺失物法 第2条（定義）", IH],
    i4: ["遺失物法 第4条（拾った人がすること）", IH],
    i7: ["遺失物法 第7条（公告等）", IH],
    i13: ["遺失物法 第13条（施設占有者の義務等）", IH],
    i28: ["遺失物法 第28条（報労金）", IH],
    i29: ["遺失物法 第29条（費用及び報労金の請求権の期間の制限）", IH],
    i30: ["遺失物法 第30条（拾得者等の費用償還義務の免除）", IH],
    i32: ["遺失物法 第32条（遺失者の権利放棄による拾得者の所有権取得等）", IH],
    i33: ["遺失物法 第33条（施設占有者の権利取得等）", IH],
    i34: ["遺失物法 第34条（費用請求権等の喪失）", IH],
    i35: ["遺失物法 第35条（所有権を取得することができない物件）", IH],
    i36: ["遺失物法 第36条（拾得者等の所有権の喪失）", IH],
    i37: ["遺失物法 第37条（都道府県への所有権の帰属等）", IH],
    m240: ["民法 第240条（遺失物の拾得）", MP],
    m241: ["民法 第241条（埋蔵物の発見）", MP],
    k254: ["刑法 第254条（遺失物等横領）", KH],
  };

  // 2段目「これは、どの決まり？」の5つ
  const GROUPS = {
    todoke: { name: "どこへ届ける", sub: "持ち主・警察・施設の人" },
    kigen: { name: "届ける期限", sub: "24時間・1週間" },
    okane: { name: "報労金", sub: "5〜20%・半分ずつ・1か月" },
    shoyu: { name: "だれのものになる", sub: "3か月・6か月・2か月・放棄" },
    dekinai: { name: "自分のものにできない物と罪", sub: "免許証・個人の秘密・横領" },
  };
  const GRP_WHY = {
    todoke: "拾った人は、すぐに持ち主に返すか警察署長に届けます。駅や店などの施設の中で拾ったら、施設の人に渡します（遺失物法 第4条）。",
    kigen: "道で拾ったら1週間以内に警察へ、施設で拾ったら24時間以内に施設の人へ。遅れると報労金と、自分のものになる権利を失います（第34条）。",
    okane: "落とし主は、物の値打ちの5%〜20%の報労金を払います。施設の人に渡したときは、拾った人と施設で半分ずつです（第28条）。返った後1か月で求められなくなります（第29条）。",
    shoyu: "公告から3か月（埋蔵物は6か月）たっても持ち主が分からないと、拾った人のものになります（民法 第240条・第241条）。2か月以内に引き取らないと失います（遺失物法 第36条）。",
    dekinai: "免許証のような身分を証する物や、個人の秘密・住所が書かれた物は、自分のものにできません（遺失物法 第35条）。拾った物を自分のものにすると罪です（刑法 第254条）。",
  };

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  const MEDIA = { todoke: "どこへ？", kigen: "いつまで？", okane: "報労金", shoyu: "だれのもの？", dekinai: "できない物" };
  const WHO = ["Aさん", "Bさん", "Cさん", "Dさん"];
  const OUT = ["道", "公園", "川原", "歩道橋の上"];
  const ITEM = ["財布", "スマホ", "腕時計", "かぎ", "定期入れ"];
  const GOODS = ["傘", "自転車", "腕時計", "マフラー", "かばん"];
  const FAC = ["駅", "デパート", "映画館", "スーパー", "遊園地"];
  const nOpt = (lv) => (lv === 0 ? 3 : 4);
  // 数の選び肢は、正解が大きさの順のどこにでも来るようにえらぶ。上と下に同じ数のまちがいを作ると正解がいつも真ん中になり、真ん中を選ぶだけで当たる（2026-12-22 おもしろさの見直し：4択で最大 89%）
  const numOf = (o) => { const ms = String(o).replace(/(\d),(?=\d{3})/g, "$1").match(/-?\d+(?:\.\d+)?万?/g); return !ms || ms.length !== 1 ? NaN : ms[0].endsWith("万") ? parseFloat(ms[0]) * 1e4 : parseFloat(ms[0]); };
  function choose(R, lv, ans, pool) {
    const cand = [...new Set(pool)].filter((x) => x !== ans), k = nOpt(lv) - 1, a = numOf(ans), v = cand.map(numOf);
    let wrong;
    if (!isNaN(a) && cand.length > k && v.every((x) => !isNaN(x)) && new Set(v).size === v.length && !v.includes(a)) {
      const lo = cand.filter((x, i) => v[i] < a), hi = cand.filter((x, i) => v[i] > a);
      const from = Math.max(0, k - hi.length), to = Math.min(k, lo.length), nl = from + (R() * (to - from + 1) | 0), nh = k - nl; // 正解より小さい選び肢の数を、できる範囲で同じ確率にする
      wrong = [...pickN(R, lo, nl), ...pickN(R, hi, nh)];
    } else wrong = pickN(R, cand, k);
    return shuffle(R, [ans, ...wrong]);
  }
  const yen = (n) => `${n}円`;
  const KINDS = [];
  const K = (id, lv, grp, media, name, look, key, why, src, make) => KINDS.push({ id, lv, grp, media, name, look, key, why, src, make });
  const NARU = "拾った人のものになる", NARANAI = "拾った人のものにならない", NOKORU = "残る", NAKU = "なくなる";

  // ---- やさしい ----
  K("michi", 0, "todoke", "todoke", "拾ったら返すか警察へ", "持ち主か、警察です。", "道などで拾ったら、すぐに持ち主に返すか、警察（警察署長）に届けます。",
    "拾得者は、速やかに、拾った物を遺失者に返還し、又は警察署長に提出しなければなりません（遺失物法 第4条第1項）。", ["i4"],
    (R, lv) => { const w = ri(R, 0, 3), p = ri(R, 0, 3), it = ri(R, 0, 4), ans = "持ち主に返すか、警察に届ける",
        o = choose(R, lv, ans, ["その場に置いておけばよい", "家で1年持っていれば自分のもの", "ネットにのせれば自分のもの", "市役所のごみに出す"]);
      return { q: `${WHO[w]}は${OUT[p]}で${ITEM[it]}を拾った。持ち主はだれか分からない。法律では、どうする？`, opts: o, ans, v: `${p}.${it}.${w}:${o.join(".")}`, a: {} }; });
  K("shisetsu", 0, "todoke", "todoke", "施設の中なら施設の人へ", "駅や店の中なら、そこの人に渡します。", "駅・デパートなど、管理する人がいる施設の中で拾ったら、その施設の人（駅員・店員など）に渡します。",
    "施設の中で拾った人は、施設占有者（駅や店を管理する人）に、速やかに渡さなければなりません（遺失物法 第4条第2項）。", ["i4", "i2"],
    (R, lv) => { const w = ri(R, 0, 3), f = ri(R, 0, 4), it = ri(R, 0, 4), ans = "その施設の人（駅員・店員など）に渡す",
        o = choose(R, lv, ans, ["家に持ち帰って連絡を待つ", "その場に置いたままにする", "1週間持ってから考える", "近くの家にあずける"]);
      return { q: `${WHO[w]}は${FAC[f]}の中で${ITEM[it]}を拾った。法律では、どうする？`, opts: o, ans, v: `${f}.${it}.${w}:${o.join(".")}`, a: {} }; });
  K("hourou", 0, "okane", "okane", "報労金は5%〜20%", "値打ちの5%から20%です。", "持ち主（落とし主）は、返してもらった物の値打ちの5%〜20%の報労金を、拾った人に払います。",
    "物件の返還を受ける遺失者は、物件の価格の100分の5以上100分の20以下の報労金を拾得者に支払わなければなりません（遺失物法 第28条第1項）。", ["i28"],
    (R, lv) => { const w = ri(R, 0, 3), x = ri(R, 1, 10) * 10000, ans = `${yen(x / 20)}〜${yen(x / 5)}`,
        o = choose(R, lv, ans, [`${yen(x / 100)}〜${yen(x / 10)}`, `${yen(x / 10)}〜${yen(x * 3 / 10)}`, "0円（払わなくてよい）", `${yen(x)}（全額）`]);
      return { q: `${WHO[w]}が警察に届けた現金${yen(x)}が、落とし主に返った。落とし主が払う報労金は、いくらからいくら？`, opts: o, ans, v: `${x}.${w}:${o.join(".")}`, a: { x } }; });
  K("sankagetsu", 0, "shoyu", "shoyu", "3か月で拾った人のもの", "公告から3か月です。", "警察が公告してから3か月たっても持ち主が分からないと、拾った人のものになります。",
    "遺失物は、遺失物法の定めるところに従い公告をした後3か月以内に所有者が判明しないときは、拾得者が所有権を取得します（民法 第240条）。", ["m240", "i7"],
    (R, lv) => { const w = ri(R, 0, 3), g = ri(R, 0, 4), p = ri(R, 0, 3), ans = NARU,
        o = choose(R, lv, ans, ["警察のものになる", "国のものになる", "ずっと落とし主のもの", "警察官が決める"]);
      return { q: `${WHO[w]}が${OUT[p]}で拾って警察に届けた${GOODS[g]}。公告から3か月たっても持ち主が分からない。${GOODS[g]}はどうなる？`, opts: o, ans, v: `${g}.${p}.${w}:${o.join(".")}`, a: {} }; });
  K("oryo", 0, "dekinai", "dekinai", "届けずに使うと罪", "拾った物は、他人の物のままです。", "拾った物を届けずに自分のものにして使うと、遺失物等横領の罪になります。",
    "遺失物その他占有を離れた他人の物を横領した者は、1年以下の拘禁刑又は10万円以下の罰金若しくは科料に処せられます（刑法 第254条）。", ["k254"],
    (R, lv) => { const w = ri(R, 0, 3), p = ri(R, 0, 3), u = ri(R, 0, 3), sc = [["財布のお金", "使った"], ["自転車", "乗っている"], ["傘", "使っている"], ["腕時計", "売った"]][u], ans = "罪になる（遺失物等横領）",
        o = choose(R, lv, ans, ["罪にならない", "1割までなら使ってよい", "落とし主が悪いので問題ない"]);
      return { q: `${WHO[w]}は${OUT[p]}で拾った${sc[0]}を、届けずに${sc[1]}。これは？`, opts: o, ans, v: `${u}.${p}.${w}:${o.join(".")}`, a: { u } }; });
  const CAN = ["傘", "自転車", "腕時計", "マフラー", "現金5000円"], MIBUN = ["運転免許証", "学生証", "パスポート", "健康保険証"];
  K("mibun", 0, "dekinai", "dekinai", "免許証は自分のものにできない", "身分を証明する物は、だれの物かが大事です。", "運転免許証や学生証のように、その人の身分を証明する物は、3か月たっても拾った人のものになりません。",
    "個人の身分若しくは地位を証する文書などは、民法 第240条などにかかわらず、所有権を取得できません（遺失物法 第35条第2号）。", ["i35", "m240"],
    (R, lv) => { const w = ri(R, 0, 3), m = R() < 0.5, it = m ? MIBUN[ri(R, 0, 3)] : CAN[ri(R, 0, 4)], ans = m ? NARANAI : NARU,
        o = choose(R, lv, ans, [NARU, NARANAI, "警察官のものになる", "半分だけ拾った人のもの"]);
      return { q: `${WHO[w]}が拾って警察に届けた${it}。公告から3か月たっても持ち主が分からない。${it}は、拾った人のものになる？`, opts: o, ans, v: `${it}.${w}:${o.join(".")}`, a: { m } }; });

  // ---- ふつう ----
  const HRS = [1, 2, 3, 5, 8, 12, 20, 30, 36, 48, 72];
  K("jikan24", 1, "kigen", "kigen", "施設の人へは24時間以内", "施設の人に渡すのは、拾った時から24時間以内です。", "施設の中で拾ったのに、24時間以内に施設の人へ渡さないと、報労金や自分のものになる権利がなくなります。",
    "施設で拾った人が、拾得の時から24時間以内に施設占有者に交付しなかったときは、報労金を請求する権利などを失います（遺失物法 第34条第3号）。", ["i34", "i4"],
    (R, lv) => { const w = ri(R, 0, 3), f = ri(R, 0, 4), it = ri(R, 0, 4), h = HRS[ri(R, 0, HRS.length - 1)], ans = h < 24 ? NOKORU : NAKU,
        o = choose(R, lv, ans, [NOKORU, NAKU, "半分になる", "施設の人が決める", "2倍になる"]);
      return { q: `${WHO[w]}は${FAC[f]}で${ITEM[it]}を拾い、${h}時間後に${FAC[f]}の人に渡した。報労金を求める権利は？`, opts: o, ans, v: `${f}.${it}.${h}.${w}:${o.join(".")}`, a: { h } }; });
  const DAYS1 = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 14, 20, 30];
  K("isshukan", 1, "kigen", "kigen", "警察へは1週間以内", "拾った日から1週間以内です。", "道などで拾ったのに、1週間以内に警察へ届けないと、報労金や自分のものになる権利がなくなります。",
    "拾得の日から1週間以内に警察署長に提出しなかった拾得者は、報労金を請求する権利や所有権を取得する権利を失います（遺失物法 第34条第2号）。", ["i34"],
    (R, lv) => { const w = ri(R, 0, 3), p = ri(R, 0, 3), it = ri(R, 0, 4), n = DAYS1[ri(R, 0, DAYS1.length - 1)], ans = n <= 6 ? NOKORU : NAKU,
        o = choose(R, lv, ans, [NOKORU, NAKU, "半分になる", "警察官が決める", "落とし主が決める"]);
      return { q: `${WHO[w]}は${OUT[p]}で${ITEM[it]}を拾い、拾った日の${n}日後に警察に届けた。報労金を求める権利は？`, opts: o, ans, v: `${p}.${it}.${n}.${w}:${o.join(".")}`, a: { n } }; });
  K("hanbun", 1, "okane", "okane", "施設のときは半分ずつ", "拾った人と施設で、半分ずつです。", "施設の人に渡した落とし物では、報労金（5%〜20%）を、拾った人と施設で半分ずつ受け取ります。",
    "物件の交付を受けた施設占有者があるときは、遺失者は、拾得者と施設占有者に、それぞれ報労金の額の2分の1を支払います（遺失物法 第28条第2項）。", ["i28"],
    (R, lv) => { const w = ri(R, 0, 3), f = ri(R, 0, 4), x = ri(R, 1, 10) * 20000, ans = `${yen(x / 40)}〜${yen(x / 10)}`,
        o = choose(R, lv, ans, [`${yen(x / 20)}〜${yen(x / 5)}`, `${yen(x / 100)}〜${yen(x / 20)}`, `${yen(x / 40)}〜${yen(x / 20)}`, "0円（施設だけがもらう）"]);
      return { q: `${WHO[w]}が${FAC[f]}で拾って${FAC[f]}の人に渡した現金${yen(x)}が、落とし主に返った。${WHO[w]}がもらえる報労金は、いくらからいくら？`, opts: o, ans, v: `${f}.${x}.${w}:${o.join(".")}`, a: { x } }; });
  K("hourou2", 1, "okane", "okane", "報労金の下と上", "少なくとも5%、多くても20%です。", "報労金は、少なくとも値打ちの5%、多くても20%です。その間で落とし主が決めます。",
    "遺失者は、物件の価格の100分の5以上100分の20以下に相当する額の報労金を拾得者に支払わなければなりません（遺失物法 第28条第1項）。", ["i28"],
    (R, lv) => { const w = ri(R, 0, 3), x = ri(R, 1, 20) * 10000, lo = R() < 0.5, ans = yen(lo ? x / 20 : x / 5),
        o = choose(R, lv, ans, lo ? [yen(x / 5), yen(x / 10), yen(x / 100), yen(x * 3 / 10)] : [yen(x / 20), yen(x / 10), yen(x / 2), yen(x * 3 / 10)]);
      return { q: `${WHO[w]}が警察に届けた現金${yen(x)}が、落とし主に返った。報労金は${lo ? "少なくとも" : "多くても"}いくら？`, opts: o, ans, v: `${x}.${lo ? 1 : 0}.${w}:${o.join(".")}`, a: { x, lo } }; });
  const DAYS2 = [3, 7, 10, 14, 20, 25, 40, 45, 60, 90];
  K("ikkagetsu", 1, "okane", "okane", "報労金は返った後1か月まで", "返った日から1か月です。", "報労金は、落とし物が持ち主に返ってから1か月たつと、もう求められません。",
    "報労金は、物件が遺失者に返還された後1か月を経過したときは、請求することができません（遺失物法 第29条）。", ["i29"],
    (R, lv) => { const w = ri(R, 0, 3), it = ri(R, 0, 4), n = DAYS2[ri(R, 0, DAYS2.length - 1)], ans = n <= 25 ? "求められる" : "もう求められない",
        o = choose(R, lv, ans, ["求められる", "もう求められない", "半分だけ求められる", "裁判所が決める", "警察が決める"]);
      return { q: `${WHO[w]}が届けた${ITEM[it]}が、落とし主に返った。返った日から${n}日後に、${WHO[w]}が報労金を求めた。求められる？`, opts: o, ans, v: `${it}.${n}.${w}:${o.join(".")}`, a: { n } }; });
  const MGR = [["市が管理する市民プール", "市", 1], ["県が管理する県立図書館", "県", 1], ["国が管理する国立の博物館", "国", 1], ["会社が営む駅", "鉄道会社", 0], ["会社が営むスーパー", "スーパーの会社", 0], ["会社が営む映画館", "映画館の会社", 0]];
  K("koho", 1, "okane", "okane", "国・県・市は報労金を求められない", "国や県・市は、報労金を求められません。", "施設の側が報労金の半分を受け取れますが、施設を管理するのが国・県・市などのときは、報労金を求められません。",
    "国、地方公共団体、独立行政法人その他の公法人は、報労金を請求することができません（遺失物法 第28条第3項）。", ["i28"],
    (R, lv) => { const m = ri(R, 0, MGR.length - 1), it = ri(R, 0, 4), [pl, who, pub] = MGR[m], ans = pub ? "求められない" : "求められる",
        o = choose(R, lv, ans, ["求められる", "求められない", "全額を求められる", "警察が決める"]);
      return { q: `${pl}で、客が拾った${ITEM[it]}を${who}の係に渡した。落とし主に返ったとき、${who}は報労金（半分）を求められる？`, opts: o, ans, v: `${m}.${it}:${o.join(".")}`, a: { pub } }; });
  const BOX = ["現金の入った箱", "金貨の入ったつぼ", "宝石の入った缶", "現金の入った袋"];
  K("maizou", 1, "shoyu", "shoyu", "埋蔵物は6か月", "土の中にうめられた物は、6か月です。", "土の中などにうめられていた物（埋蔵物）は、公告から6か月たっても持ち主が分からないと、見つけた人のものになります。",
    "埋蔵物は、遺失物法の定めるところに従い公告をした後6か月以内に所有者が判明しないときは、発見した者が所有権を取得します（民法 第241条）。", ["m241", "i7"],
    (R, lv) => { const w = ri(R, 0, 3), b = ri(R, 0, 3), ans = "6か月",
        o = choose(R, lv, ans, [1, 2, 3, 4, 5, 7, 8, 9, 10, 12].map((m) => `${m}か月`));
      return { q: `${WHO[w]}は自分の家の庭を掘って、土の中の${BOX[b]}（埋蔵物）を見つけ、警察に届けた。公告から何か月たっても持ち主が分からないと、${WHO[w]}のもの？`, opts: o, ans, v: `${b}.${w}:${o.join(".")}`, a: {} }; });
  const DAYS3 = [5, 10, 20, 30, 40, 50, 70, 80, 90, 100, 120];
  K("nikagetsu", 1, "shoyu", "shoyu", "2か月以内に引き取る", "自分のものになった日から2か月です。", "拾った人のものになっても、その日から2か月以内に警察から引き取らないと、自分のものでなくなります。",
    "民法 第240条などで所有権を取得した者は、取得の日から2か月以内に警察署長などから引き取らないときは、その所有権を失います（遺失物法 第36条）。", ["i36", "m240"],
    (R, lv) => { const w = ri(R, 0, 3), g = ri(R, 0, 4), n = DAYS3[ri(R, 0, DAYS3.length - 1)], ans = n <= 50 ? "受け取れる" : "受け取れない",
        o = choose(R, lv, ans, ["受け取れる", "受け取れない", "半分だけ受け取れる", "警察が決める", "落とし主が決める"]);
      return { q: `${WHO[w]}が拾った${GOODS[g]}は、3か月たって${WHO[w]}のものになった。その日から${n}日後に警察へ取りに行った。受け取れる？`, opts: o, ans, v: `${g}.${n}.${w}:${o.join(".")}`, a: { n } }; });
  K("houki", 1, "shoyu", "shoyu", "落とし主が権利を捨てたら", "落とし主がいらないと言えば、拾った人のものです。", "落とし主が見つかっても、落とし主が権利をすべて捨てれば、拾った人のものになります。",
    "すべての遺失者が物件についてその有する権利を放棄したときは、拾得者が当該物件の所有権を取得します（遺失物法 第32条第1項）。", ["i32"],
    (R, lv) => { const w = ri(R, 0, 3), g = ri(R, 0, 4), ans = NARU,
        o = choose(R, lv, ans, ["警察のものになる", "都道府県のものになる", "捨てられる", "ずっと落とし主のもの"]);
      return { q: `${WHO[w]}が届けた${GOODS[g]}の落とし主が見つかった。落とし主は「いらないので、権利をすべて捨てます」と言った。${GOODS[g]}はどうなる？`, opts: o, ans, v: `${g}.${w}:${o.join(".")}`, a: {} }; });

  // ---- むずかしい ----
  K("tanin", 2, "shoyu", "shoyu", "他人の土地の埋蔵物は半分ずつ", "だれの土地で見つけたかを見ます。", "他人の土地などの中から見つけた埋蔵物は、見つけた人とその土地の持ち主が半分ずつ持ち主になります。",
    "他人の所有する物の中から発見された埋蔵物は、発見した者及びその他人が等しい割合でその所有権を取得します（民法 第241条ただし書）。", ["m241"],
    (R, lv) => { const w = ri(R, 0, 3), b = ri(R, 0, 3), own = R() < 0.4, pl = own ? "自分の家の庭" : ["友人の家の庭", "となりの人の畑", "親せきの家の庭"][ri(R, 0, 2)],
        ans = own ? "見つけた人だけのもの" : "見つけた人と土地の持ち主で半分ずつ",
        o = choose(R, lv, ans, ["見つけた人だけのもの", "見つけた人と土地の持ち主で半分ずつ", "土地の持ち主だけのもの", "都道府県のもの", "見つけた人と国で半分ずつ"]);
      return { q: `${WHO[w]}は${pl}を掘って、${BOX[b]}（埋蔵物）を見つけた。公告から6か月たっても持ち主が分からない。だれのもの？`, opts: o, ans, v: `${pl}.${b}.${w}:${o.join(".")}`, a: { own } }; });
  const PLAIN = ["何も入っていないUSBメモリ", "何も書いていないノート", "ボールペン", "店で売っている小説"], SECRET = ["住所録が入ったUSBメモリ", "日記帳", "客の名簿が入ったパソコン", "家族の住所を書いた手帳"];
  K("himitsu", 2, "dekinai", "dekinai", "秘密や住所が書かれた物", "中に何が書かれているかを見ます。", "個人の秘密や住所・連絡先が書かれた物、名簿の入った物は、3か月たっても拾った人のものになりません。",
    "個人の秘密に属する事項や、遺失者の住所・連絡先が記録された文書・電磁的記録などは、所有権を取得できません（遺失物法 第35条第3号〜第5号）。", ["i35"],
    (R, lv) => { const w = ri(R, 0, 3), s = R() < 0.5, it = s ? SECRET[ri(R, 0, 3)] : PLAIN[ri(R, 0, 3)], ans = s ? NARANAI : NARU,
        o = choose(R, lv, ans, [NARU, NARANAI, "中を消せばなる", "警察官のものになる"]);
      return { q: `${WHO[w]}が拾って警察に届けた${it}。公告から3か月たっても持ち主が分からない。拾った人のものになる？`, opts: o, ans, v: `${it}.${w}:${o.join(".")}`, a: { s } }; });
  const SHOP = ["町の本屋", "小さな喫茶店", "町のパン屋", "小さな美容室"];
  K("mise1w", 2, "kigen", "kigen", "施設の人も1週間以内に警察へ", "受け取った施設の人も、期限があります。", "施設の人は、客から受け取った落とし物を、1週間以内に警察へ届けないと、報労金を求める権利がなくなります。",
    "交付を受けた日から1週間以内に警察署長に提出しなかった施設占有者は、報労金を請求する権利などを失います（遺失物法 第34条第4号・第13条）。", ["i34", "i13"],
    (R, lv) => { const s = ri(R, 0, 3), it = ri(R, 0, 4), n = DAYS1[ri(R, 0, DAYS1.length - 1)], ans = n <= 6 ? NOKORU : NAKU,
        o = choose(R, lv, ans, [NOKORU, NAKU, "半分になる", "客が決める", "落とし主が決める"]);
      return { q: `${SHOP[s]}の店員が、客が拾った${ITEM[it]}を受け取り、${n}日後に警察に届けた。店が報労金（半分）を求める権利は？`, opts: o, ans, v: `${s}.${it}.${n}:${o.join(".")}`, a: { n } }; });
  const FAC2 = ["デパート", "映画館", "スーパー", "遊園地"];
  K("minasu", 2, "shoyu", "shoyu", "拾った人が権利を捨てたら施設へ", "施設で拾った人が権利を捨てると、施設が拾った人の代わりです。", "施設で拾った人が権利を捨てると、施設の側が拾った人とみなされ、3か月で施設のものになります。",
    "施設で拾った人が権利を放棄したときは、交付を受けた施設占有者を拾得者とみなして、民法 第240条などを適用します（遺失物法 第33条）。", ["i33", "m240"],
    (R, lv) => { const w = ri(R, 0, 3), f = ri(R, 0, 3), g = ri(R, 0, 4), ans = "施設（店）のものになる",
        o = choose(R, lv, ans, [NARU, "都道府県のものになる", "国のものになる", "警察官のものになる"]);
      return { q: `${WHO[w]}は${FAC2[f]}で拾った${GOODS[g]}を${FAC2[f]}の人に渡し、「権利はいりません」と申し出た。3か月たっても持ち主が分からない。どうなる？`, opts: o, ans, v: `${f}.${g}.${w}:${o.join(".")}`, a: {} }; });
  K("kizoku", 2, "shoyu", "shoyu", "だれも取らなければ都道府県", "拾った人も取らないときは、警察のある都道府県です。", "拾った人が権利を捨て、3か月たっても持ち主が分からないと、届けた警察署のある都道府県のものになります。",
    "公告の後3か月以内に遺失者が判明せず、所有権を取得する者もないときは、警察署長が保管する物件は、警察署の属する都道府県に帰属します（遺失物法 第37条第1項）。", ["i37", "i30"],
    (R, lv) => { const w = ri(R, 0, 3), p = ri(R, 0, 3), g = ri(R, 0, 4), ans = "都道府県のものになる",
        o = choose(R, lv, ans, [NARU, "国のものになる", "警察官のものになる", "市町村のものになる"]);
      return { q: `${WHO[w]}は${OUT[p]}で拾った${GOODS[g]}を警察に届け、「権利はいりません」と申し出た。3か月たっても持ち主が分からない。どうなる？`, opts: o, ans, v: `${p}.${g}.${w}:${o.join(".")}`, a: {} }; });
  K("batsu", 2, "dekinai", "dekinai", "遺失物等横領の刑", "刑法の遺失物等横領です。", "拾った物を自分のものにすると遺失物等横領の罪で、刑は1年以下の拘禁刑か10万円以下の罰金・科料です。",
    "遺失物その他占有を離れた他人の物を横領した者は、1年以下の拘禁刑又は10万円以下の罰金若しくは科料に処せられます（刑法 第254条）。", ["k254"],
    (R, lv) => { const w = ri(R, 0, 3), p = ri(R, 0, 3), g = ri(R, 0, 4), ans = "拘禁刑1年以下か罰金10万円以下など",
        o = choose(R, lv, ans, ["拘禁刑10年以下か罰金50万円以下", "罰金1000円だけ", "刑はない（返せばよい）", "拘禁刑5年以下か罰金30万円以下"]);
      return { q: `${WHO[w]}は${OUT[p]}で拾った${GOODS[g]}を、届けずに自分のものにした（遺失物等横領）。刑法の刑は？`, opts: o, ans, v: `${p}.${g}.${w}:${o.join(".")}`, a: {} }; });
  const MIS = ["傘立てから、自分のとまちがえて他人の傘を持ち帰った", "店で、自分のとまちがえて他人のコートを着て帰った", "会社で、自分のとまちがえて同僚のかばんを持ち帰った"],
    LOST = ["駅前に落ちていた傘を拾って、警察に届けた", "道に落ちていたコートを拾って、警察に届けた", "公園に落ちていたかばんを拾って、警察に届けた"];
  K("machigai", 2, "okane", "okane", "まちがえて持ち帰った物", "まちがえて持ち帰った物は、落とし物とはちがいます。", "まちがえて持ち帰った他人の物（準遺失物）を返しても、報労金はありません。落とし物を届けたときは5%〜20%です。",
    "誤って占有した他人の物は準遺失物です（遺失物法 第2条）。報労金は、物件（誤って占有した他人の物を除く。）の返還を受ける遺失者が払います（第28条）。", ["i2", "i28"],
    (R, lv) => { const w = ri(R, 0, 3), m = R() < 0.5, sc = m ? MIS[ri(R, 0, 2)] : LOST[ri(R, 0, 2)], ans = m ? "払わなくてよい（報労金はない）" : "値打ちの5%〜20%を払う",
        o = choose(R, lv, ans, ["払わなくてよい（報労金はない）", "値打ちの5%〜20%を払う", "全額を払う", "値打ちの半分を払う", "かならず1割を払う"]);
      return { q: `${WHO[w]}は${sc}。あとで持ち主に返った。持ち主は${WHO[w]}に報労金を払う？`, opts: o, ans, v: `${sc}.${w}:${o.join(".")}`, a: { m } }; });

  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);
  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end
  function make(tag) {
    const [kind] = String(tag).split("|"), k = Object.prototype.hasOwnProperty.call(BY, kind) ? BY[kind] : null;
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv);
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, grp: k.grp, gwhy: GRP_WHY[k.grp], media: MEDIA[k.media], type: "act", rev: false, src: k.src.map((s) => SRC[s]), ...p };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  // 上級は前の日の上級と同じ種類を避ける。種類を毎週決める順でならべ、半分ずつ1日おきに交代する（前の日と同じ半分は使わない）。
  // 前のやり方（日付だけで3つ引く）では上級の約半分が前の日と同じ種類だった（2026-12-22 おもしろさの見直し）。2026-12-24 より前の日は前のやり方のまま（過去の日は変えない）。
  const NEW_HARD = "2026-12-24";
  function hardOld(date) {
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2).filter((x) => x !== dh), 3);
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }
  function hardTags(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date)) || isNaN(Date.parse(date)) || date < NEW_HARD) return hardOld(date);
    const dh = dailyTags(date)[4].split("|")[0], n = Math.floor(Date.parse(date + "T00:00:00Z") / 864e5);
    const all = pickN(rng(seedOf("hardhalf:" + Math.floor(n / 14))), kindsOf(2).slice(), 99), cut = Math.ceil(all.length / 2);
    const mine = (n % 2 ? all.slice(cut) : all.slice(0, cut)).filter((x) => x !== dh), other = all.filter((x) => x !== dh && !mine.includes(x));
    const R = rng(seedOf("hard:" + date)), h = pickN(R, mine, 3);
    if (h.length < 3) h.push(...pickN(R, other, 3 - h.length));
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }
  const OTM = { KINDS, BY, GROUPS, GRP_WHY, LV, SRC, MEDIA, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = OTM; else root.OTM = OTM;
})(typeof self !== "undefined" ? self : this);
