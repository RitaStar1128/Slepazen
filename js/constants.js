const FALL_ASLEEP_MINS = 15;
const CYCLE_MINS = 90;

const CYCLES = [
  { 
    n: 3, 
    label: "限界", 
    tag: "極短",
    difficulty: "HARD", 
    iconName: "power",
    iconClass: "icon-power",
    detail: "極度の時間不足における緊急プロトコル。翌日へのダメージを最低限に抑える最終手段。"
  },
  { 
    n: 4, 
    label: "静寂", 
    tag: "短め",
    difficulty: "NORMAL", 
    iconName: "cloud",
    iconClass: "icon-cloud",
    detail: "限られた時間で大半のノイズをクリアする、日常的な維持プロトコル。"
  },
  { 
    n: 5, 
    label: "最適", 
    tag: "標準",
    difficulty: "OPTIMAL", 
    iconName: "hexagon",
    iconClass: "icon-hexagon",
    optimal: true,
    detail: "システムが強く推奨する、肉体と意識の完全な同期プロトコル。"
  },
  { 
    n: 6, 
    label: "深淵", 
    tag: "長め",
    difficulty: "EASY", 
    iconName: "orbit",
    iconClass: "icon-orbit",
    detail: "深い回復を必要とする際の、蓄積疲労を初期化するプロトコル。"
  },
  { 
    n: 7, 
    label: "冬眠", 
    tag: "超長",
    difficulty: "EXTREME", 
    iconName: "database",
    iconClass: "icon-database",
    detail: "深刻なエラーからのリカバリーを想定した、超長時間の特例プロトコル。"
  }
];

const getDifficultyColor = (diff, isOptimal) => {
  if (isOptimal) return "text-cyan-300/80";
  switch(diff) {
    case 'EASY': return "text-emerald-400/70";
    case 'NORMAL': return "text-sky-400/70";
    case 'HARD': return "text-orange-400/70";
    case 'EXTREME': return "text-red-400/70";
    default: return "text-slate-400/70";
  }
};
