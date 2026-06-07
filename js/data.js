const LANDMARKS = [
  { name: "エッフェル塔",                 wiki: "エッフェル塔",                       country: "フランス",         lat:  48.8584, lng:    2.2945 },
  { name: "自由の女神",                   wiki: "自由の女神像 (ニューヨーク)",        country: "アメリカ",         lat:  40.6892, lng:  -74.0445 },
  { name: "ギザのピラミッド",             wiki: "ギザの大ピラミッド",                 country: "エジプト",         lat:  29.9792, lng:   31.1342 },
  { name: "タージ・マハル",               wiki: "タージ・マハル",                     country: "インド",           lat:  27.1751, lng:   78.0421 },
  { name: "万里の長城",                   wiki: "万里の長城",                         country: "中国",             lat:  40.3587, lng:  116.0138 },
  { name: "マチュピチュ",                 wiki: "マチュ・ピチュ",                     country: "ペルー",           lat: -13.1631, lng:  -72.5450 },
  { name: "コロッセオ",                   wiki: "コロッセオ",                         country: "イタリア",         lat:  41.8902, lng:   12.4922 },
  { name: "シドニー・オペラハウス",       wiki: "シドニー・オペラハウス",             country: "オーストラリア",   lat: -33.8568, lng:  151.2153 },
  { name: "コルコバードのキリスト像",     wiki: "コルコバードのキリスト像",           country: "ブラジル",         lat: -22.9519, lng:  -43.2105 },
  { name: "アンコール・ワット",           wiki: "アンコール・ワット",                 country: "カンボジア",       lat:  13.4125, lng:  103.8670 },
  { name: "ペトラ遺跡",                   wiki: "ペトラ",                             country: "ヨルダン",         lat:  30.3285, lng:   35.4444 },
  { name: "グランドキャニオン",           wiki: "グランド・キャニオン",               country: "アメリカ",         lat:  36.0544, lng: -112.1401 },
  { name: "ナイアガラの滝",               wiki: "ナイアガラの滝",                     country: "カナダ",           lat:  43.0962, lng:  -79.0377 },
  { name: "モアイ像",                     wiki: "モアイ",                             country: "チリ",             lat: -27.1127, lng: -109.3497 },
  { name: "サグラダ・ファミリア",         wiki: "サグラダ・ファミリア",               country: "スペイン",         lat:  41.4036, lng:    2.1744 },
  { name: "ピサの斜塔",                   wiki: "ピサの斜塔",                         country: "イタリア",         lat:  43.7230, lng:   10.3966 },
  { name: "ストーンヘンジ",               wiki: "ストーンヘンジ",                     country: "イギリス",         lat:  51.1789, lng:   -1.8262 },
  { name: "ノイシュヴァンシュタイン城",   wiki: "ノイシュヴァンシュタイン城",         country: "ドイツ",           lat:  47.5576, lng:   10.7498 },
  { name: "ビッグ・ベン",                 wiki: "ビッグ・ベン",                       country: "イギリス",         lat:  51.5007, lng:   -0.1246 },
  { name: "凱旋門",                       wiki: "エトワール凱旋門",                   country: "フランス",         lat:  48.8738, lng:    2.2950 },
  { name: "パルテノン神殿",               wiki: "パルテノン神殿",                     country: "ギリシャ",         lat:  37.9715, lng:   23.7267 },
  { name: "クレムリン",                   wiki: "クレムリン",                         country: "ロシア",           lat:  55.7520, lng:   37.6175 },
  { name: "ホワイトハウス",               wiki: "ホワイトハウス",                     country: "アメリカ",         lat:  38.8977, lng:  -77.0365 },
  { name: "富士山",                       wiki: "富士山",                             country: "日本",             lat:  35.3606, lng:  138.7274 },
  { name: "金閣寺",                       wiki: "鹿苑寺",                             country: "日本",             lat:  35.0394, lng:  135.7292 },
  { name: "東京タワー",                   wiki: "東京タワー",                         country: "日本",             lat:  35.6586, lng:  139.7454 },
  { name: "ウルル",                       wiki: "ウルル",                             country: "オーストラリア",   lat: -25.3444, lng:  131.0369 },
  { name: "ヴィクトリアの滝",             wiki: "ヴィクトリアの滝",                   country: "ザンビア / ジンバブエ", lat: -17.9243, lng: 25.8572 },
  { name: "キリマンジャロ",               wiki: "キリマンジャロ",                     country: "タンザニア",       lat:  -3.0674, lng:   37.3556 },
  { name: "喜望峰",                       wiki: "喜望峰",                             country: "南アフリカ",       lat: -34.3568, lng:   18.4740 },
  { name: "ハロン湾",                     wiki: "ハロン湾",                           country: "ベトナム",         lat:  20.9101, lng:  107.1839 },
  { name: "エルミタージュ美術館",         wiki: "エルミタージュ美術館",               country: "ロシア",           lat:  59.9398, lng:   30.3146 },
  { name: "サン・ピエトロ大聖堂",         wiki: "サン・ピエトロ大聖堂",               country: "バチカン",         lat:  41.9022, lng:   12.4574 },
  { name: "ブルジュ・ハリファ",           wiki: "ブルジュ・ハリファ",                 country: "アラブ首長国連邦", lat:  25.1972, lng:   55.2744 },
  { name: "マリーナベイ・サンズ",         wiki: "マリーナベイ・サンズ",               country: "シンガポール",     lat:   1.2834, lng:  103.8607 },
  { name: "チチェン・イッツァ",           wiki: "チチェン・イッツァ",                 country: "メキシコ",         lat:  20.6843, lng:  -88.5678 },
];

const WORLD_CAPITALS = [
  { name: "東京",           wiki: "東京",                   country: "日本",                 lat:  35.6762, lng: 139.6503 },
  { name: "ソウル",         wiki: "ソウル特別市",           country: "韓国",                 lat:  37.5665, lng: 126.9780 },
  { name: "北京",           wiki: "北京市",                 country: "中国",                 lat:  39.9042, lng: 116.4074 },
  { name: "バンコク",       wiki: "バンコク",               country: "タイ",                 lat:  13.7563, lng: 100.5018 },
  { name: "シンガポール",   wiki: "シンガポール",           country: "シンガポール",         lat:   1.3521, lng: 103.8198 },
  { name: "ジャカルタ",     wiki: "ジャカルタ",             country: "インドネシア",         lat:  -6.2088, lng: 106.8456 },
  { name: "マニラ",         wiki: "マニラ",                 country: "フィリピン",           lat:  14.5995, lng: 120.9842 },
  { name: "ハノイ",         wiki: "ハノイ",                 country: "ベトナム",             lat:  21.0285, lng: 105.8542 },
  { name: "ニューデリー",   wiki: "ニューデリー",           country: "インド",               lat:  28.6139, lng:  77.2090 },
  { name: "イスラマバード", wiki: "イスラマバード",         country: "パキスタン",           lat:  33.6844, lng:  73.0479 },
  { name: "アブダビ",       wiki: "アブダビ",               country: "アラブ首長国連邦",     lat:  24.4539, lng:  54.3773 },
  { name: "テヘラン",       wiki: "テヘラン",               country: "イラン",               lat:  35.6892, lng:  51.3890 },
  { name: "リヤド",         wiki: "リヤド",                 country: "サウジアラビア",       lat:  24.7136, lng:  46.6753 },
  { name: "エルサレム",     wiki: "エルサレム",             country: "イスラエル",           lat:  31.7683, lng:  35.2137 },
  { name: "アンカラ",       wiki: "アンカラ",               country: "トルコ",               lat:  39.9334, lng:  32.8597 },
  { name: "モスクワ",       wiki: "モスクワ",               country: "ロシア",               lat:  55.7558, lng:  37.6173 },
  { name: "ロンドン",       wiki: "ロンドン",               country: "イギリス",             lat:  51.5074, lng:  -0.1278 },
  { name: "パリ",           wiki: "パリ",                   country: "フランス",             lat:  48.8566, lng:   2.3522 },
  { name: "ベルリン",       wiki: "ベルリン",               country: "ドイツ",               lat:  52.5200, lng:  13.4050 },
  { name: "ローマ",         wiki: "ローマ",                 country: "イタリア",             lat:  41.9028, lng:  12.4964 },
  { name: "マドリード",     wiki: "マドリード",             country: "スペイン",             lat:  40.4168, lng:  -3.7038 },
  { name: "リスボン",       wiki: "リスボン",               country: "ポルトガル",           lat:  38.7223, lng:  -9.1393 },
  { name: "アムステルダム", wiki: "アムステルダム",         country: "オランダ",             lat:  52.3676, lng:   4.9041 },
  { name: "ブリュッセル",   wiki: "ブリュッセル",           country: "ベルギー",             lat:  50.8503, lng:   4.3517 },
  { name: "ウィーン",       wiki: "ウィーン",               country: "オーストリア",         lat:  48.2082, lng:  16.3738 },
  { name: "ストックホルム", wiki: "ストックホルム",         country: "スウェーデン",         lat:  59.3293, lng:  18.0686 },
  { name: "オスロ",         wiki: "オスロ",                 country: "ノルウェー",           lat:  59.9139, lng:  10.7522 },
  { name: "ヘルシンキ",     wiki: "ヘルシンキ",             country: "フィンランド",         lat:  60.1699, lng:  24.9384 },
  { name: "アテネ",         wiki: "アテネ",                 country: "ギリシャ",             lat:  37.9838, lng:  23.7275 },
  { name: "カイロ",         wiki: "カイロ",                 country: "エジプト",             lat:  30.0444, lng:  31.2357 },
  { name: "ナイロビ",       wiki: "ナイロビ",               country: "ケニア",               lat:  -1.2921, lng:  36.8219 },
  { name: "ケープタウン",   wiki: "ケープタウン",           country: "南アフリカ",           lat: -33.9249, lng:  18.4241 },
  { name: "ワシントンD.C.", wiki: "ワシントンD.C.",         country: "アメリカ",             lat:  38.9072, lng: -77.0369 },
  { name: "オタワ",         wiki: "オタワ",                 country: "カナダ",               lat:  45.4215, lng: -75.6972 },
  { name: "メキシコシティ", wiki: "メキシコシティ",         country: "メキシコ",             lat:  19.4326, lng: -99.1332 },
  { name: "ブラジリア",     wiki: "ブラジリア",             country: "ブラジル",             lat: -15.7975, lng: -47.8919 },
  { name: "ブエノスアイレス", wiki: "ブエノスアイレス",     country: "アルゼンチン",         lat: -34.6037, lng: -58.3816 },
  { name: "リマ",           wiki: "リマ",                   country: "ペルー",               lat: -12.0464, lng: -77.0428 },
  { name: "キャンベラ",     wiki: "キャンベラ",             country: "オーストラリア",       lat: -35.2809, lng: 149.1300 },
  { name: "ウェリントン",   wiki: "ウェリントン",           country: "ニュージーランド",     lat: -41.2865, lng: 174.7762 },
];

const MODES = [
  { id: "landmarks", label: "世界の名所",   data: LANDMARKS,       icon: "★" },
  { id: "capitals",  label: "世界の首都",   data: WORLD_CAPITALS,  icon: "◎" },
];

function getModeData(modeId) {
  const mode = MODES.find((m) => m.id === modeId);
  return mode ? mode.data : LANDMARKS;
}

const RANKS = [
  { rank: "S", minScore: 85, label: "Perfect Pin!", className: "rank-S" },
  { rank: "A", minScore: 70, label: "Great Pin",    className: "rank-A" },
  { rank: "B", minScore: 50, label: "Good Pin",     className: "rank-B" },
  { rank: "C", minScore:  0, label: "Keep Going",   className: "rank-C" },
];

function getRank(score) {
  return RANKS.find((r) => score >= r.minScore) || RANKS[RANKS.length - 1];
}

const GAME_CONFIG = {
  questionCounts: [5, 10, 15],
  defaultCount: 10,
  defaultModeId: "landmarks",
  maxScorePerQ: 100,
  scoreDecayKm: 2000,
  hintStages: [
    { atMs:  5000, radiusKm: 500, color: "#fbbf24", scoreFactor: 1.0 },
    { atMs: 10000, radiusKm: 200, color: "#f97316", scoreFactor: 0.5, circleVisibleMs: 2000, slowZoomRadiusKm: 100, slowZoomDurationMs: 4500 },
    { atMs: 20000, radiusKm:  50, color: "#dc2626", scoreFactor: 0.25 },
  ],
};

const AVATARS = [
  { id: "globe",    bg: "#3b82f6", icon: '<circle cx="16" cy="16" r="9" stroke="#fff" stroke-width="1.8" fill="none"/><ellipse cx="16" cy="16" rx="9" ry="3.8" stroke="#fff" stroke-width="1.8" fill="none"/><line x1="7" y1="16" x2="25" y2="16" stroke="#fff" stroke-width="1.8"/>' },
  { id: "pin",      bg: "#ef4444", icon: '<path d="M16 7 C12 7 9 10.2 9 14.2 C9 18.2 12.8 23 16 25.5 C19.2 23 23 18.2 23 14.2 C23 10.2 20 7 16 7 Z" fill="#fff"/><circle cx="16" cy="14.2" r="2.6" fill="#ef4444"/>' },
  { id: "mountain", bg: "#10b981", icon: '<path d="M6 23 L13 12 L18 18 L21 14.5 L26 23 Z" fill="#fff"/><circle cx="21" cy="11.5" r="2" fill="#fff"/>' },
  { id: "compass",  bg: "#6366f1", icon: '<circle cx="16" cy="16" r="9" stroke="#fff" stroke-width="1.8" fill="none"/><path d="M16 8.6 L19 16 L16 14 L13 16 Z" fill="#fff"/><circle cx="16" cy="16" r="1.4" fill="#fff"/>' },
  { id: "plane",    bg: "#8b5cf6", icon: '<path d="M6 17 L26 9 L20 24 L15 18 L10 22 L11 17 Z" fill="#fff"/>' },
  { id: "camera",   bg: "#0ea5e9", icon: '<rect x="6" y="11.5" width="20" height="13" rx="2" fill="#fff"/><circle cx="16" cy="18" r="3.6" fill="#0ea5e9"/><circle cx="16" cy="18" r="1.6" fill="#fff"/><rect x="12" y="8.5" width="8" height="3.5" rx="0.8" fill="#fff"/>' },
  { id: "suitcase", bg: "#f59e0b", icon: '<rect x="7" y="12.5" width="18" height="13" rx="1.6" fill="#fff"/><rect x="13" y="8.5" width="6" height="4.2" rx="0.6" stroke="#fff" stroke-width="1.6" fill="none"/><line x1="16" y1="14" x2="16" y2="24" stroke="#f59e0b" stroke-width="1.4"/>' },
  { id: "star",     bg: "#ec4899", icon: '<path d="M16 7 L19 13.4 L26 14.4 L21 19 L22.4 26 L16 22.5 L9.6 26 L11 19 L6 14.4 L13 13.4 Z" fill="#fff"/>' },
  { id: "sun",      bg: "#f97316", icon: '<circle cx="16" cy="16" r="4.6" fill="#fff"/><g stroke="#fff" stroke-width="1.8" stroke-linecap="round"><line x1="16" y1="6" x2="16" y2="8.4"/><line x1="16" y1="23.6" x2="16" y2="26"/><line x1="6" y1="16" x2="8.4" y2="16"/><line x1="23.6" y1="16" x2="26" y2="16"/><line x1="9" y1="9" x2="10.6" y2="10.6"/><line x1="21.4" y1="21.4" x2="23" y2="23"/><line x1="9" y1="23" x2="10.6" y2="21.4"/><line x1="21.4" y1="10.6" x2="23" y2="9"/></g>' },
  { id: "boat",     bg: "#14b8a6", icon: '<path d="M5 19 L27 19 L25 24 L7 24 Z" fill="#fff"/><line x1="16" y1="8" x2="16" y2="19" stroke="#fff" stroke-width="1.6"/><path d="M16 9 L23 17 L16 17 Z" fill="#fff"/>' },
];

function renderAvatarSvg(avatar, size = 32) {
  return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="avatar-svg" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="${avatar.bg}"/>${avatar.icon}</svg>`;
}
