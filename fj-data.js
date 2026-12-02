/* 第一次吉哈德 · 基础游戏数据层 —— 由 _work/tools/build_fj_data.py 从客观抽取产物生成，请勿手改。
 * 未确认字段一律保留空值 / pending；版本口径以 辅助卡-中文.md 文首裁决为准。 */
var FJ_DATA = {
 "META": {
  "series": "四面楚歌",
  "series_en": "States of Siege",
  "title": "第一次吉哈德",
  "title_en": "The First Jihad: The Rise of Islam, 632–750",
  "scenario": "first-jihad",
  "version": "0.1.0",
  "mode": "基础游戏 Basic [1.0]–[14.0] + 进阶游戏 Advanced [15.0]–[22.0]",
  "versionRuling": "规则书 ＞ 辅助卡 v1.1 ＞ 基础卡；基础/进阶差异分别适用（见 辅助卡-中文.md 文首）",
  "titleZhPolicy": "zh-primary",
  "titleZhPolicyNote": "用户 2026-11-29 裁决「像其他剧本一样一起翻译」推翻 D-06/Q-22；12 条沿用既有译名、39 条按卡面字面直译（用户 2026-11-29 已过，后续按反馈定点改）",
  "built": "2026-11-08"
 },
 "SCENARIO": {
  "id": "first-jihad",
  "zh": "第一次吉哈德",
  "sub": "632–750 伊斯兰崛起 · 单人 · 基础游戏",
  "board": "art/fj/FirstJihadMap-65.JPG"
 },
 "SCENARIO_ADV": {
  "id": "first-jihad-advanced",
  "zh": "第一次吉哈德（进阶）",
  "sub": "632–750 伊斯兰崛起 · 单人 · 进阶游戏 [15.0]–[22.0]",
  "board": "art/fj/FirstJihadMap-65.JPG"
 },
 "RULES": {
  "turnPhases": [
   {
    "id": "event",
    "zh": "事件阶段",
    "ref": "[6.0]"
   },
   {
    "id": "arab",
    "zh": "阿拉伯阶段",
    "ref": "[7.0]"
   },
   {
    "id": "action",
    "zh": "行动阶段",
    "ref": "[8.0]"
   },
   {
    "id": "end",
    "zh": "回合结束阶段",
    "ref": "[14.0]"
   }
  ],
  "hitColorToPath": {
   "purple": "GREEK",
   "blue": "MED",
   "grey": "INDIA",
   "black": "PARTHIAN",
   "brown": "AFRICA",
   "yellow": "CAUCASUS"
  },
  "hitColorToPathStatus": "推定（用户 2026-11-08 认可；未逐张核图）",
  "armyValues": [
   {
    "zh": "拜占庭军队",
    "en": "Byzantine",
    "strong": 2,
    "weak": 3,
    "religion": "",
    "front": "Byzantine-Front.jpg",
    "back": "Byzantine-Back.jpg"
   },
   {
    "zh": "波斯军队",
    "en": "Persian",
    "strong": 3,
    "weak": 4,
    "religion": "",
    "front": "Persian-Front.jpg",
    "back": "Persian-Back.jpg"
   },
   {
    "zh": "总督区军队",
    "en": "Exarchate",
    "strong": 2,
    "weak": 3,
    "religion": "",
    "front": "Exarchate-Front.jpg",
    "back": "Exarchate-Back.jpg"
   },
   {
    "zh": "法兰克军队",
    "en": "Frankish",
    "strong": 2,
    "weak": 3,
    "religion": "",
    "front": "Frankish-Front.jpg",
    "back": "Frankish-Back.jpg"
   },
   {
    "zh": "西哥特军队",
    "en": "Visigoth",
    "strong": 3,
    "weak": 5,
    "religion": "太阳（非宗教）",
    "front": "Visigoth-Front.jpg",
    "back": "Visigoth-Back.jpg"
   },
   {
    "zh": "中国军队",
    "en": "Chinese",
    "strong": 3,
    "weak": 4,
    "religion": "太阳（非宗教）",
    "front": "Chinese-Front.jpg",
    "back": "Chinese-Back.jpg"
   },
   {
    "zh": "普拉提哈拉军队",
    "en": "Pratihara",
    "strong": 2,
    "weak": 4,
    "religion": "",
    "front": "Pratihara-Front.jpg",
    "back": "Pratihara-Back.jpg"
   },
   {
    "zh": "索格迪军队",
    "en": "Sogdian",
    "strong": 2,
    "weak": 3,
    "religion": "",
    "front": "Sogdian-Front.jpg",
    "back": "Sogdian-Back.jpg"
   },
   {
    "zh": "柏柏尔军队",
    "en": "Berber",
    "strong": 1,
    "weak": 3,
    "religion": "",
    "front": "Berber-Front.jpg",
    "back": "Berber-Back.jpg"
   },
   {
    "zh": "亚美尼亚军队",
    "en": "Armenian",
    "strong": 2,
    "weak": 3,
    "religion": "",
    "front": "Armenian-Front.jpg",
    "back": "Armenian-Back.jpg"
   },
   {
    "zh": "阿克苏姆军队",
    "en": "Axum",
    "strong": 2,
    "weak": 3,
    "religion": "",
    "front": "Axum-Front.jpg",
    "back": "Axum-Back.jpg"
   },
   {
    "zh": "可萨军队",
    "en": "Khazar",
    "strong": 2,
    "weak": 3,
    "religion": "太阳（非宗教）",
    "front": "Khazar-Front.jpg",
    "back": "Khazar-Back.jpg"
   },
   {
    "zh": "努比亚军队",
    "en": "Nubian",
    "strong": 1,
    "weak": 3,
    "religion": "",
    "front": "Nubian-Front.jpg",
    "back": "Nubian-Back.jpg"
   },
   {
    "zh": "突骑施军队",
    "en": "Turgesh",
    "strong": 2,
    "weak": 3,
    "religion": "太阳（非宗教）",
    "front": "Turgesh-Front.jpg",
    "back": "Turgesh-Back.jpg"
   }
  ],
  "basicPaths": [
   "GREEK",
   "MED",
   "INDIA",
   "PARTHIAN"
  ],
  "fixedFirst": {
   "1": "green",
   "13": "yellow",
   "25": "red",
   "37": "black"
  },
  "lastCard": 50,
  "basicDeckSize": 38,
  "epochs": [
   "green",
   "yellow",
   "red",
   "black"
  ],
  "strengths": [
   "强大",
   "虚弱",
   "溃散"
  ],
  "minorTracks": [
   "BULGARS",
   "CYPRUS",
   "TIBET"
  ],
  "minorEffect": {
   "-1": -1,
   "0": 0,
   "1": 1
  },
  "apCapByRuler": true,
  "victoryBands": [
   {
    "max": -16,
    "range": "低于 −15",
    "zh": "古典世界完全复兴",
    "desc": "古典世界完全复兴，伊斯兰教仅余如今日高台教或拉斯塔法里般的异教小派。"
   },
   {
    "max": 0,
    "range": "−14 至 0",
    "zh": "伊斯兰教被限制在少数控制区",
    "desc": "伊斯兰教被限制在少数控制区，如锡克教般与邻为敌。"
   },
   {
    "max": 15,
    "range": "1 至 15",
    "zh": "伊斯兰教仍是重要区域宗教",
    "desc": "伊斯兰教仍是重要区域宗教——如印度的印度教——但从未真正越出地图控制区；古典文化恢复了自己的霸权。"
   },
   {
    "max": 25,
    "range": "16 至 25",
    "zh": "伊斯兰教成为中东主导宗教（历史结果）",
    "desc": "伊斯兰教成为中东主导宗教，其成功通过军事侵略与和平传教结合推动进一步成长（此即历史结果）。"
   },
   {
    "max": 40,
    "range": "26 至 40",
    "zh": "圣战继续！",
    "desc": "圣战继续！中东、印度与大部分欧洲拥抱伊斯兰，将大部分古典世界统一于单一文明。"
   },
   {
    "max": 55,
    "range": "41 至 55",
    "zh": "伊斯兰教成为世界主导宗教",
    "desc": "伊斯兰教成为世界主导宗教，如基督教般的全球成功故事。"
   },
   {
    "max": null,
    "range": "56+",
    "zh": "伊斯兰教成为人类的普世宗教",
    "desc": "伊斯兰教成为人类的普世宗教。未来千年，所有人思皆以伊斯兰术语表达。"
   }
  ],
  "sources": [
   "规则书-中文.md [1.0]–[22.0]",
   "辅助卡-中文.md 文首版本口径裁决",
   "_work/extract/cards.csv",
   "_work/extract/board_paths.json",
   "_work/extract/setup_basic.json",
   "_work/extract/setup_advanced.json",
   "_work/extract/tables_printed.md",
   "_work/extract/coordinates.json"
  ],
  "advanced": {
   "sixPaths": [
    "GREEK",
    "MED",
    "AFRICA",
    "INDIA",
    "PARTHIAN",
    "CAUCASUS"
   ],
   "pathOrderNote": "阿拉伯阶段 / 行动阶段逆时针顺序：希腊 → 地中海 → 非洲 → 印度 → 帕提亚 → 高加索 [4.1] 辅助卡",
   "extraAp": {
    "AFRICA": 1,
    "CAUCASUS": 1
   },
   "extraApNote": "[16.1] 这 1 AP 不印在玫瑰图上",
   "deck": {
    "includeBoxed": true,
    "redStarHeldAside": [
     "07",
     "08",
     "09",
     "10",
     "11",
     "12"
    ],
    "redStarEntryEvent": "RIGHTLY GUIDED ARMY",
    "redStarNote": "进阶：6 张红星卡开局另置，打出「正统引导之军」后洗入绿牌堆 [3.2.1]"
   },
   "redDigitsAsBlack": true,
   "kaabaBands": [
    {
     "kaaba": 8,
     "op": 20
    },
    {
     "kaaba": 7,
     "op": 15
    },
    {
     "kaaba": 6,
     "op": 10
    },
    {
     "kaaba": 5,
     "op": 5
    },
    {
     "kaaba": 4,
     "op": 0
    },
    {
     "kaaba": 3,
     "op": -5
    },
    {
     "kaaba": 2,
     "op": -10
    }
   ],
   "syrian": {
    "startStrength": 2,
    "min": 2,
    "max": 8,
    "mujStart": {
     "path": "GREEK",
     "space": 1
    },
    "mujStartNote": "设置卡明文放在大马士革（部落面）；规则书 [17.4] 说平时在卡斯巴盒，两者取舍待核",
    "caliphCard": "02"
   },
   "darAlIslam": {
    "roll": "2d6 + 克尔白数",
    "rows": [
     {
      "n": 20,
      "code": "ICONS_BAQT",
      "zh": "圣像／巴格特"
     },
     {
      "n": 19,
      "code": "MARDAITE_MOVE",
      "zh": "马尔代特移动"
     },
     {
      "n": 18,
      "code": "PARSEES_MOVE",
      "zh": "帕西人移动"
     },
     {
      "n": 17,
      "code": "MANICHEES_MOVE",
      "zh": "摩尼教徒移动"
     },
     {
      "n": 16,
      "code": "ZABULISTAN",
      "zh": "扎布里斯坦"
     },
     {
      "n": 15,
      "code": "ZABULISTAN",
      "zh": "扎布里斯坦"
     },
     {
      "n": 14,
      "code": "ICONS_BAQT",
      "zh": "圣像／巴格特"
     },
     {
      "n": 13,
      "code": "MARDAITE_MOVE",
      "zh": "马尔代特移动"
     },
     {
      "n": 12,
      "code": "MANICHEES_MOVE",
      "zh": "摩尼教徒移动"
     },
     {
      "n": 11,
      "code": "PARSEES_MOVE",
      "zh": "帕西人移动"
     },
     {
      "n": 10,
      "code": "MARDAITE_RAID",
      "zh": "马尔代特袭扰"
     },
     {
      "n": 9,
      "code": "KHARIJITES_N",
      "zh": "哈瓦利吉派（北）"
     },
     {
      "n": 8,
      "code": "KHARIJITES_S",
      "zh": "哈瓦利吉派（南）"
     },
     {
      "n": 7,
      "code": "MANICHEES_MOVE",
      "zh": "摩尼教徒移动"
     },
     {
      "n": 6,
      "code": "ICONS_BAQT",
      "zh": "圣像／巴格特"
     },
     {
      "n": 5,
      "code": "MARDAITE_RAID",
      "zh": "马尔代特袭扰"
     },
     {
      "n": 4,
      "code": "PARSEES_MOVE",
      "zh": "帕西人移动"
     }
    ],
    "shariaCard": "02",
    "note": "表只印 4–20（2d6 最小 4）；move 与 RAID 是不同结果，按 tables_printed.md 逐格转录"
   },
   "tradeRoutes": [
    {
     "id": "PONTUS",
     "zh": "本都",
     "from": [
      "GREEK",
      5
     ],
     "to": [
      "CAUCASUS",
      5
     ],
     "limit": null,
     "note": "君士坦丁堡 ↔ 巴兰贾尔；维持希腊火必须控制本都路线 [21.4.3.1]"
    },
    {
     "id": "SILK",
     "zh": "丝绸之路",
     "from": [
      "CAUCASUS",
      5
     ],
     "to": [
      "PARTHIAN",
      5
     ],
     "limit": 1,
     "note": "巴兰贾尔 ↔ 外索格底亚纳；始终 1 AP 上限 [21.4.3.4]"
    },
    {
     "id": "NILE",
     "zh": "尼罗河",
     "from": [
      "AFRICA",
      1
     ],
     "to": [
      "MED",
      1
     ],
     "limit": 1,
     "note": "亚历山大港 ↔ 上埃及；本实现按 1 AP 上限（可选规则为无限，规则书正文如此）[21.4.3.3]"
    },
    {
     "id": "SOCOTRA",
     "zh": "索科特拉",
     "from": [
      "AFRICA",
      5
     ],
     "to": [
      "INDIA",
      6
     ],
     "limit": "socotra",
     "note": "阿杜利斯 ↔ 拉贾斯坦；额度取决于索科特拉标记位置 [21.4.3.2]"
    }
   ],
   "greenFrames": [
    {
     "path": "GREEK",
     "space": 1,
     "en": "Damascus"
    },
    {
     "path": "GREEK",
     "space": 2,
     "en": "Jerusalem"
    },
    {
     "path": "MED",
     "space": 1,
     "en": "Alexandria"
    },
    {
     "path": "PARTHIAN",
     "space": 1,
     "en": "Ctesiphon"
    },
    {
     "path": "INDIA",
     "space": 1,
     "en": "Khuzestan"
    },
    {
     "path": "AFRICA",
     "space": 1,
     "en": "Upper Egypt"
    },
    {
     "path": "CAUCASUS",
     "space": 1,
     "en": "Nisibis"
    },
    {
     "path": "CAUCASUS",
     "space": 2,
     "en": "Vaspurakan"
    }
   ],
   "hinterlands": [
    {
     "empire": "west",
     "kind": "military",
     "path": "GREEK",
     "space": 4,
     "en": "Anatolia",
     "basis": "规则书 [21.5] 设计者注明说「安纳托利亚（你的军事腹地）陷落」"
    },
    {
     "empire": "west",
     "kind": "religion",
     "path": "GREEK",
     "space": 5,
     "en": "Constantinople",
     "basis": "版图紫色柱廊/神庙图案；规则书未点名，按图标取值（2026-11-10 用户裁决转项目采用值）"
    },
    {
     "empire": "east",
     "kind": "military",
     "path": "PARTHIAN",
     "space": 3,
     "en": "Esfahan",
     "basis": "版图黑色马剪影；规则书未点名，按图标取值（2026-11-10 用户裁决转项目采用值）"
    },
    {
     "empire": "east",
     "kind": "religion",
     "path": "INDIA",
     "space": 2,
     "en": "Yezd",
     "basis": "规则书 [21.5] 例「丢掉耶兹德的琐罗亚斯德神庙」明文"
    }
   ],
   "baght": {
    "status": "采用值（2026-11-10 用户逐条裁决；2026-11-29 旗数复核更正）：1 面绿旗＝O 全面／2 面绿旗＝OO 部分／3 面绿旗＝OOO（第 4 格，更远强权去处）；对应源自版图绿旗图标，非原书明文",
    "paths": {
     "CAUCASUS": {
      "country": "亚美尼亚军队",
      "full": 2,
      "partial": 3,
      "ooo": 4,
      "farther": "可萨军队",
      "fartherSpace": 5
     },
     "AFRICA": {
      "country": "努比亚军队",
      "full": 2,
      "partial": 3,
      "ooo": 4,
      "farther": "阿克苏姆军队",
      "fartherSpace": 5
     }
    },
    "flagsNote": "版图绿旗：Vaspurakan 1 / Armenia 2 / Aghvank 3；Nobatia 1 / Makuria 2 / Alodia 3（Alodia 左下角「4」为叛教值，非旗数）"
   },
   "religion": {
    "start": "东正教",
    "options": [
     "东正教",
     "天主教",
     "单一性论基督教"
    ],
    "schismRulerMod": -1,
    "catholicRulerMod": 2,
    "monophysiteRulerMod": -2
   },
   "muslimNavy": {
    "start": "inactive",
    "note": "[21.1] 开局「无穆斯林海军」面；耶路撒冷或亚历山大港皈依后翻「活跃」"
   },
   "damascus": {
    "start": "christian",
    "note": "[21.2] 基督教大马士革：玩家每月一次可领 2 紫代币；皈依后成伊斯兰首都 [21.2.1]"
   },
   "truce": {
    "note": "[22.0] 波斯 / 希腊休战；接受后该帝国每回合只 1 AP、忽略其两条路径的一切阿拉伯命中"
   },
   "jews": {
    "faces": [
     "+1 命中",
     "-1 命中"
    ],
    "note": "[19.1] 犹太人标记只由事件放置"
   },
   "refugees": {
    "MANICHEES": {
     "zh": "摩尼教徒",
     "path": "PARTHIAN",
     "space": 1
    },
    "PARSEES": {
     "zh": "帕西人",
     "path": "INDIA",
     "space": 2
    },
    "MARDAITES": {
     "zh": "马尔代特",
     "path": "GREEK",
     "space": 2
    },
    "benefit": {
     "MANICHEES": "安抚吐蕃总是 1 AP [19.2.1]/[8.10]",
     "MARDAITES": "对塞浦路斯海军战 +1 DRM [19.2.1]/[8.5.1]",
     "PARSEES": "移动索科特拉 +1 DRM [19.2.1]/[8.11]"
    }
   }
  }
 },
 "CARDS": [
  {
   "no": 1,
   "id": "01",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 1 Green",
   "title_en": "CHAINED AND NAILED BY FEAR",
   "title_zh": "恐惧锁链",
   "ap": {
    "west": 3,
    "east": 2,
    "raw": "3/2"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "blue": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "ECUMENICAL COUNCIL | KARABISIAN THEME ▲",
   "redEvents": "ECUMENICAL COUNCIL",
   "named": "大公会议 / ECUMENICAL COUNCIL | 卡拉比西安军区 / KARABISIAN THEME",
   "marks": "绿牌堆固定首卡",
   "note": "绿牌堆固定首卡 [3.3.1]",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "While the aged Byzantine Emperor Heraclius tried in vain to reconcile feuding Christian theologians with his publication of the “Ekthesis”, Arab armies poured over the border into Syria and Palestine. In this Christmas sermon in 634, the Patriarch of Jerusalem wrote that Christians were trapped in Jerusalem: “not detained by tangible bonds, but chained and nailed by fear of the Saracens,” whose “savage, barbarous, and bloody sword” kept them locked up in the town.",
   "flavor_zh": "年迈的拜占庭皇帝希拉克略试图借颁布《埃克西斯》（Ekthesis）调和彼此攻讦的基督教神学家，却徒劳无功，阿拉伯军队已越过边境涌入叙利亚与巴勒斯坦。在 634 年的这篇圣诞布道中，耶路撒冷牧首写道，基督徒被困在耶路撒冷：“并非被有形的锁链所束缚，而是被撒拉森人的恐惧所锁链与钉牢”，他们“野蛮、残暴而血腥的剑”将基督徒困锁于城中。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 2,
   "id": "02",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 2 Green",
   "title_en": "FAREWELL, SYRIA!",
   "title_zh": "别了，叙利亚！",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "6(红)",
     "red": true,
     "n": 6
    },
    "blue": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "3",
     "red": false,
     "n": 3
    }
   },
   "events": "CALIPH UMAR I | PERSIAN TRUCE ● | RIGHTLY GUIDED ARMY | SHARIA LAW | ◄BULGARS",
   "redEvents": "CALIPH UMAR I | PERSIAN TRUCE | RIGHTLY GUIDED ARMY | SHARIA LAW",
   "named": "哈里发欧麦尔一世 / CALIPH UMAR I | 波斯休战 / PERSIAN TRUCE | 正统引导之军 / RIGHTLY GUIDED ARMY | 伊斯兰法（沙里亚） / SHARIA LAW",
   "marks": "",
   "note": "辅助卡甲 B 阶段称『伊斯兰法事件（#2）』（事件名，非卡面标题）",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "In 636 a multi-ethnic Byzantine army set out to liberate Syria. Its Christian Arab units, the Ghassanids, knew the area but Byzantine generals mistrusted and ignored them. Heraclius, who had just allied with Persia by marrying his daughter to the Shah, stayed timidly away. Each army had an intricate plan to defeat the other in detail; the Arab plan worked. Over six days in August, Caliph Umar I destroyed the Byzantine army at Yarmuk in one of the decisive battles of world history.",
   "flavor_zh": "636 年，一支多民族的拜占庭军队出征以解放叙利亚。其基督徒阿拉伯部队加萨尼德人熟悉当地，但拜占庭将领不信任、也忽视了他们。刚与波斯联姻（将女儿嫁给波斯君主）的希拉克略怯懦地置身事外。双方都制定了精密计划以求各个击破对方；阿拉伯人的计划奏效了。在八月的数日里，哈里发欧麦尔一世于雅尔穆克歼灭拜占庭军队，这是世界史上决定性的战役之一。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 3,
   "id": "03",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 3 Green",
   "title_en": "A MOUNTAIN OF FIRE",
   "title_zh": "火焰之山",
   "ap": {
    "west": 2,
    "east": 3,
    "raw": "2/3"
   },
   "hits": {
    "yellow": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "◄TIBET",
   "redEvents": "",
   "named": "",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "After the fall of Ctesiphon delivered Persian Iraq to Arab control, Umar still feared Persia’s military power. In 639 he proposed a truce: “I wish there were a mountain of fire between us and the Persians, so that neither could they get to us, nor we to them.” But Persian pride and Arab greed conspired to prevent any peace: the Persians would pay far more dearly for allowing talks to collapse.",
   "flavor_zh": "泰西封陷落、波斯伊拉克归阿拉伯掌控后，欧麦尔仍惧怕波斯的军事力量。639 年他提议停战：“但愿我们与波斯之间隔着一座火的山，这样他们到不了我们，我们也到不了他们。”但波斯的骄傲与阿拉伯的贪婪合谋破坏了和平：波斯人为谈判破裂付出了惨重得多的代价。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 4,
   "id": "04",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 4 Green",
   "title_en": "NO COUNTRY SO DEFENSELESS",
   "title_zh": "没有比这更无防备的国家",
   "ap": {
    "west": 3,
    "east": 4,
    "raw": "3/4"
   },
   "hits": {
    "yellow": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "4",
     "red": false,
     "n": 4
    },
    "brown": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "3(红)",
     "red": true,
     "n": 3
    }
   },
   "events": "RULER: BYZANTIUM | TIBET BUDDHIST",
   "redEvents": "",
   "named": "统治者 / RULER | 吐蕃崇佛 / TIBET BUDDHIST",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Caliph Umar burned the Persian state library at Ctesiphon along with the royal palaces some time after 637. Zoroastrian priests were murdered, fire temples torn down, and ancient books burned or thrown into the Tigris. Meanwhile, in 639-641, Arabs under Amr conquered Egypt. “There is no country in the world so rich and yet so defenseless,” he wrote. Bishop John of Nikiou recounted: “There was not one soldier to resist them. [They] slaughtered everyone they met in the street and in churches: men, women, and children, sparing no one.”",
   "flavor_zh": "637 年后的某个时候，哈里发欧麦尔将泰西封的波斯国家图书馆连同王宫一并焚毁。琐罗亚斯德教祭司遭屠杀，火庙被拆毁，古籍被焚或投入底格里斯河。与此同时，639—641 年，阿姆尔统率的阿拉伯人征服了埃及。“世上没有哪个国家如此富庶，却又如此毫无防备，”他写道。尼基乌的约翰主教记述：“没有一个兵士抵抗他们。[他们] 在街上和教堂里屠杀所见之人：男人、女人、孩童，无一幸免。”",
   "flavor_zh_status": "已过"
  },
  {
   "no": 5,
   "id": "05",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 5 Green Boxed",
   "title_en": "A JEWISH NATIONAL HOME",
   "title_zh": "犹太人的民族家园",
   "ap": {
    "west": 2,
    "east": 4,
    "raw": "2/4"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "blue": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "JEWS IN JERUSALEM | LOMBARDS | ◄CYPRUS (IF ALEXANDRIA)",
   "redEvents": "",
   "named": "耶路撒冷的犹太人 / JEWS IN JERUSALEM | 伦巴第人 / LOMBARDS",
   "marks": "方框数字5",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "In spite of Muhammad’s genocide of Arabia’s Jews, Muslims and Jews in Palestine formed an uneasy collaboration against the (pro-Byzantine) Christians, who would still be the majority there for centuries. The Arabs of this period welcomed Jewish settlers into occupied Jerusalem, from which many Christians had fled, and for a time even gave Jews control of their sacred Temple Mount (until Card 24x).",
   "flavor_zh": "尽管穆罕默德曾对阿拉伯的犹太人实施种族灭绝，此时期的穆斯林与巴勒斯坦的犹太人仍结成了一种不安的同盟，共同对抗（亲拜占庭的）基督徒——后者在数世纪内仍将是当地多数。这一时期的阿拉伯人欢迎犹太定居者进入被占领的耶路撒冷（许多基督徒已逃离），一度甚至将他们的圣殿山交予犹太人控制（直到第 24x 卡）。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 6,
   "id": "06",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 6 Green",
   "title_en": "IS IT GOD WHO COMMANDS YOU TO MURDER, PILLAGE, AND DESTROY?",
   "title_zh": "是上帝命令你去杀戮、掠夺与毁灭吗？",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "brown": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "grey": {
     "raw": "3(红)",
     "red": true,
     "n": 3
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "◄BULGARS | RULER: PERSIA",
   "redEvents": "",
   "named": "统治者 / RULER",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Yazdegird III, last Shah of Persia, was killed in 651. He had written in vain to Caliph Umar (above) as his kingdom fell to armies bent on rape, plunder, and settlement. Ibn al-Balkhi, a Muslim geographer, wrote: “In the early days of Islam, after Persia had been conquered, for a time there was nothing but massacre and pillage and all things were taken by force.”",
   "flavor_zh": "波斯末代君主亚兹德盖尔德三世于 651 年遇害。当他的王国落入一心强奸、劫掠与殖民的军队之手时，他曾徒劳地致信哈里发欧麦尔（见上）。穆斯林地理学家伊本·巴尔希写道：“伊斯兰早期，波斯被征服后，曾一度只有屠杀与劫掠，万物皆凭武力夺取。”",
   "flavor_zh_status": "已过"
  },
  {
   "no": 7,
   "id": "07",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": true,
   "boxed": true,
   "basic": false,
   "slot": "Card 7 Green Red Star Boxed",
   "title_en": "AN ALLIANCE WITH HELL",
   "title_zh": "与地狱的联盟",
   "ap": {
    "west": 4,
    "east": 2,
    "raw": "4/2"
   },
   "hits": {
    "yellow": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "0",
     "red": false,
     "n": 0
    }
   },
   "events": "BAQT: CAUCASUS | RULER: PERSIA | ◄SOCOTRA",
   "redEvents": "",
   "named": "巴格特：高加索 / BAQT: CAUCASUS | 统治者 / RULER",
   "marks": "红星★+方框数字7",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Armenia’s ruler, Theodor Rshtuni, made peace with the Arabs in 651, a move denounced by Sebeos as “a covenant with death and an alliance with hell.” When Theodore wavered in his commitment, Caliph Uthman slaughtered 1,775 Armenian hostages. So Armenia became a vassal, protected from Arab colonization and forced conversion, but had to provide a levy of men to fight for Islam.",
   "flavor_zh": "亚美尼亚统治者狄奥多尔·什图尼于 651 年与阿拉伯人议和，塞贝奥斯谴责此举为“与死亡立约、与地狱结盟”。当狄奥多尔摇摆其承诺时，哈里发奥斯曼屠杀了 1775 名亚美尼亚人质。于是亚美尼亚沦为附庸，免于阿拉伯殖民与强制改宗，但须提供兵员为伊斯兰作战。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 8,
   "id": "08",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": true,
   "boxed": false,
   "basic": true,
   "slot": "Card 8 Green Red Star",
   "title_en": "ALLAH DOTH BLOT OUT OR CONFIRM WHAT HE PLEASETH",
   "title_zh": "真主随心抹去或确认",
   "ap": {
    "west": 3,
    "east": 4,
    "raw": "3/4"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "black": {
     "raw": "3(红)",
     "red": true,
     "n": 3
    }
   },
   "events": "▣+2 (UTHMAN) | MEROVINGIANS",
   "redEvents": "",
   "named": "墨洛温王朝 / MEROVINGIANS",
   "marks": "红星★8",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "The Qur’an existed in many different oral and written forms. One warlord begged Caliph Uthman: “Save this nation before they argue about the Qur’an as the Jews and the Christians did before.” In 651, Uthman ordered all copies burned except his own. The “Qur’a” or professional Qur’an Reciters, whose memorized and written versions differed from Uthman’s text, were forcibly suppressed: their manuscripts consigned to the flames.",
   "flavor_zh": "《古兰经》曾以多种口头与书面形式存在。一位军阀恳求哈里发奥斯曼：“在这个民族因《古兰经》而争执、如同犹太人与基督徒当年那样之前，拯救这个国家吧。”651 年，奥斯曼下令焚毁除他本人版本外的一切抄本。那些“古兰经诵读者”（Qur’a）记忆与书写的版本与奥斯曼本不同，遭到强力镇压：他们的手稿被付之一炬。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 9,
   "id": "09",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": true,
   "boxed": false,
   "basic": true,
   "slot": "Card 9 Green Red Star",
   "title_en": "REVOLT OF THE EXARCH GREGORY",
   "title_zh": "总督格里高利之叛",
   "ap": {
    "west": 2,
    "east": 3,
    "raw": "2/3"
   },
   "hits": {
    "yellow": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "3(红)",
     "red": true,
     "n": 3
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "RULER: BYZANTIUM (-1) | PAPAL BULL | GREGORY REVOLTS",
   "redEvents": "PAPAL BULL",
   "named": "统治者 / RULER | 教皇诏书 / PAPAL BULL | 格列高利叛乱 / GREGORY REVOLTS",
   "marks": "红星★9",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "In 641 it seemed clear the Byzantines lacked the resources to defend Carthage. Gregory, Exarch of Africa, launched a failed revolt with Moorish tribal support. Championing Roman Catholicism against the compromises of Orthodox Byzantine theology, Gregory declared himself Emperor but was soon killed in battle against the Arabs (648). The revolt fatally weakened Catholic Africa.",
   "flavor_zh": "641 年时，拜占庭显然缺乏防守迦太基的兵力。非洲总督格列高利在摩尔人部落的支持下发动了未遂的叛乱。他鼓吹罗马天主教以对抗东正教拜占庭神学的妥协，自立为皇帝，但不久即在与阿拉伯人的交战中被杀（648 年）。这场叛乱致命地削弱了信仰天主教的非洲。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 10,
   "id": "10",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": true,
   "boxed": false,
   "basic": true,
   "slot": "Card 10 Green-Red Star",
   "title_en": "ARABS INVADE CYPRUS!",
   "title_zh": "阿拉伯人入侵塞浦路斯！",
   "ap": {
    "west": 4,
    "east": 2,
    "raw": "4/2"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "4",
     "red": false,
     "n": 4
    },
    "blue": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "brown": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "RULER: PERSIA (-1) | ◄CYPRUS | ◄TIBET",
   "redEvents": "",
   "named": "统治者 / RULER",
   "marks": "红星★10",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Using Egyptian labor, the Arabs built a fleet of warships and, in 648, raided Cyprus. Constantia, the island’s capital, was sacked and its people massacred. For 300 years, Cyprus endured pirate raids and invasions in which Greeks were slaughtered or kidnapped into slavery, and their wealth stolen. No churches built before 648 survived these assaults. The island became a sad “no man’s land” between Byzantium and the Arabs.",
   "flavor_zh": "阿拉伯人役使埃及劳工建造战船，于 648 年袭击塞浦路斯。岛都君士坦西亚被洗劫，居民遭屠杀。此后三百年，塞浦路斯饱受海盗袭扰与入侵，希腊人被屠杀或掳为奴隶，财富被劫掠。648 年前所建教堂无一幸存于这些攻击。该岛成为拜占庭与阿拉伯之间一片凄惨的“无人之地”。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 11,
   "id": "11",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": true,
   "boxed": true,
   "basic": false,
   "slot": "Card 11 Green Red Star Boxed",
   "title_en": "KALIDURUT SIGNS THE BAQT",
   "title_zh": "卡利杜鲁特签署巴克特和约",
   "ap": {
    "west": 4,
    "east": 4,
    "raw": "4/4"
   },
   "hits": {
    "yellow": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "grey": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "BAQT: AFRICA | RULER: BYZANTIUM | ◄TIBET | ◄SOCOTRA (IF YEZD)",
   "redEvents": "",
   "named": "巴格特：非洲 / BAQT: AFRICA | 统治者 / RULER",
   "marks": "红星★+方框数字11",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Nubian King Kalidurut signed the Baqt in 652, a treaty that led to centuries of peace on the Nile in exchange for a humiliating yearly delivery of Black slaves and gold to the Muslims. The Baqt was occasionally violated by one side or the other, but preserved Nubia as a Christian country until the 1600’s. The last report of Christians in Nubia (today’s Sudan) came from an Italian traveler in the year 1742.",
   "flavor_zh": "努比亚国王卡利杜鲁特于 652 年签署《巴克特》（Baqt），以每年向穆斯林屈辱地进贡黑奴与黄金，换来了尼罗河上数个世纪的和平。该条约偶有一方破坏，却使努比亚作为基督教国家存续至 17 世纪。关于努比亚（今苏丹）基督徒的最后记载，来自 1742 年一位意大利旅行者。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 12,
   "id": "12",
   "epoch": "green",
   "epoch_raw": "绿（1–12）",
   "redStar": true,
   "boxed": false,
   "basic": true,
   "slot": "Card 12 Green Red Star",
   "title_en": "THE BATTLE OF THE CAMEL",
   "title_zh": "骆驼之战",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "▣+1 (ALI) | ◄CYPRUS | ◄BULGARS",
   "redEvents": "",
   "named": "",
   "marks": "红星★12",
   "note": "[3.2.1] 举例红星卡：『如第 12 号骆驼之战』；基础游戏当普通卡用",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Accused of favoritism, in 656 the Caliph Uthman was assassinated by rival Muslims. The split between Sunni and Shi’ite Islam erupted into the open with the “Battle of the Camel” in Iraq. Muhammad’s family were defeated. Ali, the Shi’ite hero, became Caliph and promised a more equitable distribution of booty plundered from ‘infidels’. Then while praying, Ali was murdered by Kharijite rebels.",
   "flavor_zh": "656 年，哈里发奥斯曼被指偏袒，遭敌对穆斯林刺杀。逊尼派与什叶派之间的分裂在伊拉克的“骆驼之战”中公开爆发。穆罕默德家族战败。什叶派英雄阿里成为哈里发，承诺更公平地分配从“异教徒”处劫掠的战利品。后来阿里在祈祷时被哈瓦利吉派叛军刺杀。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 13,
   "id": "13",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 13 Yellow",
   "title_en": "THE UMAYYAD CALIPHATE",
   "title_zh": "倭马亚哈里发国",
   "ap": {
    "west": 3,
    "east": 4,
    "raw": "3/4"
   },
   "hits": {
    "yellow": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "purple": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "blue": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "▣+1 (MU'AWIYA) | END OF AN ERA | ◄BULGARS | TIBET BADASS | KARABISIAN THEME ▲",
   "redEvents": "",
   "named": "时代终结 / END OF AN ERA | 吐蕃强势 / TIBET BADASS | 卡拉比西安军区 / KARABISIAN THEME",
   "marks": "黄牌堆固定首卡",
   "note": "黄牌堆固定首卡 [3.3.1]；[6.4] 时代终结事件（#13/#25/#37）",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "The assassination of Caliph Ali allowed Muawiya to found the Umayyad Caliphate (661), Islam’s first hereditary ruling dynasty. He streamlined the Caliphate’s administration and employed large numbers of Christians. From his power-base in Syria, he also discriminated against non-Arab Muslims. These moves alienated many Muslims and helped give the Umayyads a reputation for being worldly and irreligious.",
   "flavor_zh": "哈里发阿里遇刺，使穆阿维叶得以建立倭马亚哈里发国（661 年）——伊斯兰第一个世袭统治王朝。他精简了哈里发国的行政，并任用大量基督徒。以叙利亚为权力基地，他也歧视非阿拉伯穆斯林。这些举措疏远了许多穆斯林，并使倭马亚王朝背上世俗、不敬神的名声。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 14,
   "id": "14",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 14 Yellow",
   "title_en": "MILK THE PERSIANS! AND WHEN THE MILK DRIES, SUCK THEIR BLOOD!",
   "title_zh": "榨干波斯人！奶干了就吸他们的血！",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "grey": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "black": {
     "raw": "F3",
     "red": false,
     "F": "F3"
    }
   },
   "events": "JIHAD VS. PERSIA | ▣+2 (GEN. HASSAN IBN ALI) | GREEK TRUCE | PAPAL BULL | KHRI-MANG-SLON-RTSAN",
   "redEvents": "JIHAD VS. PERSIA | GREEK TRUCE | PAPAL BULL",
   "named": "对波斯的圣战 / JIHAD VS. PERSIA | 希腊休战 / GREEK TRUCE | 教皇诏书 / PAPAL BULL | 墀玛类斯 / KHRI-MANG-SLON-RTSAN",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Some Zoroastrian Persians held out for two centuries in the mountains of Tabaristan. In 662 a vast Arab expedition massacred 12,000 and took 6,000 slaves, but failed to subdue them. At the same time, Khri-Mang-Slon-Rtsan, second Buddhist Emperor of Tibet, won the allegiance of powerful anti-Chinese Turkish tribes on the Tibetan-Chinese border.",
   "flavor_zh": "一些琐罗亚斯德教波斯人据守在塔巴里斯坦山区达两个世纪。662 年，一支庞大的阿拉伯远征军屠杀了 12000 人、掳走 6000 奴隶，却未能征服他们。与此同时，吐蕃第二位佛教皇帝赤芒松赞（Khri-Mang-Slon-Rtsan）赢得了青藏高原—中国边境上反华土耳其部落的效忠。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 15,
   "id": "15",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 15 Yellow",
   "title_en": "IT IS THE END OF THE WORLD",
   "title_zh": "世界末日到了",
   "ap": {
    "west": 2,
    "east": 2,
    "raw": "2/2"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "2(红)",
     "red": true,
     "n": 2
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "RULER: BYZANTIUM | ◄CYPRUS | ◄BULGARS | CAPITAL MOVE | IMPERIAL 'VISIT' ▲",
   "redEvents": "",
   "named": "统治者 / RULER | 迁都 / CAPITAL MOVE | 皇帝\"巡幸\" / IMPERIAL 'VISIT'",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "In 668, with rumors swirling that he was about to move the capital, the Emperor Constans II was assassinated in his bathtub and a rival proclaimed himself emperor in Sicily. The Arabs chose this moment to attack, both in Anatolia and in North Africa; throughout the Empire, “all men shuddered and said it was the end of the world.” However, Constans’ son Constantine IV soon regained power and wielded it brilliantly.",
   "flavor_zh": "668 年，谣言四起称君士坦斯二世将迁都，他在浴缸中被刺杀，一名对手在西西里自立为帝。阿拉伯人趁机在安纳托利亚与北非两地进攻；整个帝国“人人战栗，都说世界末日到了”。然而，君士坦斯之子君士坦丁四世很快重掌大权，并出色地运用它。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 16,
   "id": "16",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 16 Yellow",
   "title_en": "THE THEODOSIAN WALLS",
   "title_zh": "狄奥多西城墙",
   "ap": {
    "west": 3,
    "east": 4,
    "raw": "3/4"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "3(红)",
     "red": true,
     "n": 3
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "▣+2 (GEN. YAZID) | JIHAD VS. GREECE | ◄CYPRUS | ST. DEMETRIUS",
   "redEvents": "JIHAD VS. GREECE",
   "named": "对希腊的圣战 / JIHAD VS. GREECE | 圣德米特里 / ST. DEMETRIUS",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Yazid, son of the Caliph Muawiya, led Arab forces by land and sea to besiege Constantinople (674-678). The powerful Theodosian Walls, defending a city magnificently provisioned by Byzantine Emperor Constans II, proved too much for the Arabs. They retreated in the face of stiff resistance and a bitterly cold winter. This first decisive defeat may have saved all Europe from Muslim conquest and conversion; but the Arabs would return in force the next spring.",
   "flavor_zh": "穆阿维叶之子亚兹德率阿拉伯陆海军围攻君士坦丁堡（674—678 年）。拜占庭皇帝君士坦斯二世精心补给的宏伟城市，有坚固的狄奥多西城墙守护，令阿拉伯人无能为力。在顽强抵抗与严冬面前，他们撤退了。这第一次决定性的失败，或许拯救了整个欧洲免于被穆斯林征服与改宗；但阿拉伯人明年春天还会卷土重来。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 17,
   "id": "17",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 17 Yellow",
   "title_en": "GREEK FIRE!",
   "title_zh": "希腊火！",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "4(红)",
     "red": true,
     "n": 4
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "3",
     "red": false,
     "n": 3
    }
   },
   "events": "GREEK FIRE | KARABISIAN THEME ▲",
   "redEvents": "",
   "named": "希腊火 / GREEK FIRE | 卡拉比西安军区 / KARABISIAN THEME",
   "marks": "",
   "note": "[12.1] 抽卡 #17 时希腊舰队翻至 +3 面",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Kalinikos, a Christian refugee from Syria, invented “Greek Fire,” a combustible petroleum-based liquid that set enemy ships on fire at some distance. Although it made Byzantium commercially dependent on naphtha from Azerbaijan in the Caucasus, this breakthrough saved the Byzantine fleet from certain destruction and changed the balance of power on the Mediterranean for centuries. It helped break the Arab siege of Constantinople (678).",
   "flavor_zh": "来自叙利亚的基督徒难民卡利尼科斯发明了“希腊火”——一种以石油为基的燃烧液体，能在远距离点燃敌舰。尽管这使拜占庭在商业上依赖高加索阿塞拜疆的石油，这一突破拯救了拜占庭舰队免于覆灭，并改变了地中海数百年的力量平衡。它帮助打破了阿拉伯对君士坦丁堡的围困（678 年）。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 18,
   "id": "18",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 18 Yellow",
   "title_en": "THE FOUR GARRISONS OF THE OCCUPIED WEST",
   "title_zh": "被占领西方的四座要塞",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "3(红)",
     "red": true,
     "n": 3
    },
    "blue": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "RULER: PERSIA | ◄TIBET",
   "redEvents": "",
   "named": "统治者 / RULER",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Tibet’s emergence as a major power in Central Asia was dramatically proclaimed when Tibet’s ruler, Khri-Mang-Slon-Rtsan, seized “the Four Garrisons of the Occupied West”, a group of Chinese border outposts, to take control of the lucrative Silk Road (670-692).",
   "flavor_zh": "当吐蕃统治者赤芒松赞夺取“西境四镇”——一组中国边境哨所，以控制利润丰厚的丝绸之路（670—692 年）——吐蕃作为中亚强国的崛起便被戏剧性地宣告。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 19,
   "id": "19",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 19 Yellow",
   "title_en": "THE PEAKS OF LEBANON",
   "title_zh": "黎巴嫩群峰",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "RULER: BYZANTIUM (+1) | ◄BULGARS | KARABISIAN THEME ▲",
   "redEvents": "",
   "named": "统治者 / RULER | 卡拉比西安军区 / KARABISIAN THEME",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "The Mardaites, a Syriac-speaking Christian sect, inhabited the wilderness areas of what is now Syria and Lebanon. Their guerrilla warfare was a constant headache for the Arabs who needed to maintain a supply line to aid in the conquest of Constantinople, and despite their heretical ideals they were eager allies of the Byzantines. Resettled in the Empire after 708, they served Byzantium as soldiers and sailors.",
   "flavor_zh": "马尔代特人是讲叙利亚语的基督教派，居住于今叙利亚与黎巴嫩的荒野地带。他们的游击战令阿拉伯人头疼不已——阿拉伯人需维持一条补给线以助其征服君士坦丁堡；尽管教义异端，他们却是拜占庭热切的盟友。708 年后被迁居帝国境内，他们为拜占庭充任士兵与水手。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 20,
   "id": "20",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 20 Yellow Boxed",
   "title_en": "COUNCIL OF CONSTANTINOPLE",
   "title_zh": "君士坦丁堡会议",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "ECUMENICAL COUNCIL | RULER: PERSIA (-1) | ◄CYPRUS (IF JERUSALEM) | ◄SOCOTRA",
   "redEvents": "",
   "named": "大公会议 / ECUMENICAL COUNCIL | 统治者 / RULER",
   "marks": "方框数字20",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Byzantine Emperor Constantine IV, fresh from his spectacular victory over the Arabs in the First Siege of Constantinople, called an Ecumenical Council to meet in the imperial capital (680-681). He wisely took no role in its proceedings. The council helped reconcile Catholics and Orthodox, famously excommunicating Pope Honorius I for promulgating the “Monothelite” heresy.",
   "flavor_zh": "拜占庭皇帝君士坦丁四世在首次君士坦丁堡之围大胜阿拉伯人后，召集大公会议于帝国首都（680—681 年）。他明智地未参与会议进程。会议促成天主教与东正教和解，并因宣扬“一志论”异端而著称地革除了教宗何诺利乌斯的教籍。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 21,
   "id": "21",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 21 Yellow",
   "title_en": "ASPARUKH, KHAN OF THE BULGARS",
   "title_zh": "保加尔可汗阿斯帕鲁克",
   "ap": {
    "west": 3,
    "east": 2,
    "raw": "3/2"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "grey": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "▣+2 (YAZID) | RULER: PERSIA | ◄BULGARS | BULGARS: WILD",
   "redEvents": "",
   "named": "统治者 / RULER | 保加利亚人：狂野 / BULGARS: WILD",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Asparukh, Khan of the Bulgars, led his Asiatic nomad people on a giant migration across the Danube River into Thrace (today’s Bulgaria) in 684, posing a threat to Constantinople. A skilled ruler, he allied with local Slavic tribes and created the modern Bulgarian nation. The Bulgars exploited Byzantine misfortune whenever possible, but always seemed to understand that the Arabs were the greater threat.",
   "flavor_zh": "保加利亚可汗阿斯帕鲁赫于 684 年率领其亚洲游牧民族大举迁徙，越过多瑙河进入色雷斯（今保加利亚），对君士坦丁堡构成威胁。作为一位能干的统治者，他与当地斯拉夫部落结盟，缔造了现代的保加利亚民族。保加利亚人一有机会便利用拜占庭的不幸，却似乎始终明白阿拉伯人才是更大的威胁。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 22,
   "id": "22",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 22 Yellow Boxed",
   "title_en": "ALP TARKHAN, KHAZAR RULER",
   "title_zh": "可萨统治者阿尔普塔尔罕",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "▣+1 (MARWAN I) | OH, SHI'ITE! | ◄SOCOTRA | LOMBARDS | GREAT KING: CAUCASUS (3 AP)",
   "redEvents": "",
   "named": "噢，什叶派！ / OH, SHI'ITE! | 伦巴第人 / LOMBARDS | 大帝 / GREAT KING",
   "marks": "方框数字22",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "A major Khazar campaign threatened Arab holdings in the Caucasus around 682-685. Sources differ wildly about the Khazar ruler behind it, Alp Tarkhan, whose name may only be a title. Some sources confuse him with Alp Ilitver, a Hun vassal who refused to convert to Christianity.",
   "flavor_zh": "约 682—685 年，一场重大的可萨战役威胁到阿拉伯在高加索的领地。关于其背后的可萨统治者阿尔普·塔尔罕，史料分歧极大；其名或许只是个头衔。有些史料将他与被可萨人拒绝改宗基督教的匈奴附庸阿尔普·伊利特维尔混淆。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 23,
   "id": "23",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 23 Yellow",
   "title_en": "THE BATTLE OF KARBALA",
   "title_zh": "卡尔巴拉之战",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "▣+1 (UMAR IBN SA'AD) | MALABARS | SCLAVINIAE ▲",
   "redEvents": "MALABARS",
   "named": "马拉巴尔 / MALABARS | 斯拉夫人 / SCLAVINIAE",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Prior to 680, feuds over the disputed succession of Muhammad boiled over, and the partisans of Ali – the founders of Islam’s Shi’ite wing – broke out in open revolt. The Umayyads defeated them at Karbala and subjected the family of Muhammad to cruelty and ridicule. To better defend against this weakened Caliphate, the Byzantines established colonies of warlike “Slaviniae” (Slavic Serbs) in Asia Minor, who were not always loyal.",
   "flavor_zh": "680 年前，关于穆罕默德继承人的争斗激化，阿里一派——伊斯兰什叶派的奠基者——爆发公开叛乱。倭马亚王朝在卡尔巴拉击败他们，并对穆罕默德家族施以残酷与嘲弄。为更好防御这个被削弱的哈里发国，拜占庭在小亚细亚建立了好战的“斯拉夫尼亚”（斯拉夫塞尔维亚人）殖民地，他们并非总是忠诚。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 24,
   "id": "24",
   "epoch": "yellow",
   "epoch_raw": "黄（13–24）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 24 Yellow Boxed",
   "title_en": "THE DOME OF THE ROCK",
   "title_zh": "岩石圆顶",
   "ap": {
    "west": 2,
    "east": 4,
    "raw": "2/4"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "JEWS IN HISPANIA | RULER: BYZANTIUM (-1) | ◄SOCOTRA (IF SINDH) | ◄TIBET",
   "redEvents": "",
   "named": "西班牙的犹太人 / JEWS IN HISPANIA | 统治者 / RULER",
   "marks": "方框数字24",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "In violation of an earlier agreement with the Jews, Muslims built (691) the Dome of the Rock on top of the ruins of the Jewish Temple in Jerusalem. This was a visible symbol asserting that Islam had now replaced Judaism and Christianity as God’s true religion. Meanwhile in Spain, the fiery Archbishop Julian of Toledo, a convert from Judaism, urged Visigothic leaders to enslave and repress the Jews there. Jewish resistance to this foolish policy helped the Muslims conquer Spain.",
   "flavor_zh": "穆斯林违背与犹太人早先的约定，于 691 年在耶路撒冷犹太圣殿废墟上修建了岩石圆顶寺。这是一个可见的象征，宣告伊斯兰已取代犹太教与基督教成为神的真宗教。与此同时在西班牙，皈依犹太教的托莱多炽烈大主教朱利安敦促西哥特领袖奴役并压迫当地的犹太人。对这一愚蠢政策的犹太抵抗，帮助了穆斯林征服西班牙。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 25,
   "id": "25",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 25 Red",
   "title_en": "REVOLT OF THE ZANJI SLAVES",
   "title_zh": "赞吉奴隶叛乱",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "END OF AN ERA | GREEK FIRE | INTOLERANCE | TIBET BUDDHIST | RIDDA ●",
   "redEvents": "",
   "named": "时代终结 / END OF AN ERA | 希腊火 / GREEK FIRE | 不宽容 / INTOLERANCE | 吐蕃崇佛 / TIBET BUDDHIST | 里达（叛教） / RIDDA",
   "marks": "红牌堆固定首卡",
   "note": "红牌堆固定首卡 [3.3.1]；[6.4] 时代终结事件",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Black African slavery as we know it began with the rise of Islam. Occupied Khuzestan (Iraq) was the Asian terminus of this slave trade. In 869, a giant African slave revolt led by Shir Zanji (“Lion of the Blacks”) rocked the Caliphate. The revolt was crushed; many more would follow.",
   "flavor_zh": "我们所知的黑非洲奴隶制随伊斯兰的兴起而开始。被占领的胡齐斯坦（伊拉克）是这条奴隶贸易在亚洲的终点。869 年，一场由希尔·赞吉（“黑人之狮”）领导的巨大非洲奴隶起义震动了哈里发国。起义被镇压；此后还有更多。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 26,
   "id": "26",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 26 Red",
   "title_en": "A WAR OVER COINS",
   "title_zh": "为钱币而战",
   "ap": {
    "west": 2,
    "east": 2,
    "raw": "2/2"
   },
   "hits": {
    "yellow": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "RULER: BYZANTIUM | ECUMENICAL COUNCIL | PAPAL BULL | EMPRESS WU ▲",
   "redEvents": "ECUMENICAL COUNCIL | PAPAL BULL",
   "named": "统治者 / RULER | 大公会议 / ECUMENICAL COUNCIL | 教皇诏书 / PAPAL BULL | 武则天 / EMPRESS WU",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "The Byzantine Emperor Justinian II (685-695) put a bust of Jesus Christ on the new issue of Byzantine coins. Outraged by such ‘idolatry’, the Arabs refused to allow these coins as payment on the tribute Byzantium owed, leading to war in Cilicia. Justinian’s attempt (692) to convene an Ecumenical Council (the so-called Quinisext, or Council in Trullo) foundered when Pope Sergius I refused to endorse its rulings.",
   "flavor_zh": "拜占庭皇帝查士丁尼二世（685—695 年）在新铸拜占庭钱币上刻了耶稣基督半身像。阿拉伯人因这种“偶像崇拜”而愤怒，拒绝将这些钱币作为拜占庭应付贡金的支付手段，从而导致奇里乞亚的战争。查士丁尼二世试图（692 年）召集大公会议（所谓五六会议，或特鲁洛会议），却因教宗塞尔吉乌斯一世拒绝认可其决议而告失败。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 27,
   "id": "27",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 27 Red Boxed",
   "title_en": "BLACKS AS INNUMERABLE AS ANTS!",
   "title_zh": "黑人多如蚂蚁！",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "DAHLAK ISLANDS FALL | RULER: PERSIA (-1) | ◄SOCOTRA",
   "redEvents": "",
   "named": "达赫拉克群岛陷落 / DAHLAK ISLANDS FALL | 统治者 / RULER",
   "marks": "方框数字27",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Around 702, Axumite forces from Adulis staged a giant raid on Arabia, capturing Jeddah, threatening Mecca and putting the entire Muslim world on defense. The Arabs defeated them, destroyed the port of Adulis, and seized the Dahlak Islands in the Red Sea, turning them into a prison camp. Axum’s overseas trade was cut off, and Axum lost contact with the outside world. Besieged by Muslim tribes, what we call Ethiopia retained a tenuous lifeline through Egypt’s Coptic Church and is still Christian today.",
   "flavor_zh": "约 702 年，来自阿杜利斯的阿克苏姆军队对阿拉伯发动大规模袭击，攻占吉达，威胁麦加，使整个穆斯林世界转入防御。阿拉伯人击败他们，摧毁阿杜利斯港，夺取红海的达赫拉克群岛，将其变为集中营。阿克苏姆的海外贸易被切断，与外界失去联系。在被穆斯林部落围困下，今日所称的埃塞俄比亚经由埃及科普特教会保住了一条脆弱的生命线，至今仍是基督教国家。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 28,
   "id": "28",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 28 Red",
   "title_en": "KAHINA: QUEEN OF THE MOORS",
   "title_zh": "卡希娜：摩尔人的女王",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "4",
     "red": false,
     "n": 4
    },
    "brown": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "RULER: BYZANTIUM | ◄TIBET | CAROLINGIANS ▲ | QUEEN KAHINA ▲",
   "redEvents": "",
   "named": "统治者 / RULER | 加洛林王朝 / CAROLINGIANS | 卡希娜女王 / QUEEN KAHINA",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Dahya, known as “Kahina”, a Moorish prophetess and political leader, led her forces in a spirited strike against the Arabs, coordinating with a Byzantine fleet led by John the Patrician. Together, their efforts briefly retook Carthage (693) but the campaign ended in disaster. Carthage soon faded out of history after the Arabs built a rival city, Tunis, nearby.",
   "flavor_zh": "被称为“卡希娜”的达希娅，是一位摩尔人女先知与政治领袖，率军猛击阿拉伯人，并与约翰“总长”统率的拜占庭舰队协同。他们合力一度夺回迦太基（693 年），但战役以灾难告终。阿拉伯人在附近另建敌对的城市突尼斯后，迦太基很快退出了历史。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 29,
   "id": "29",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 29 Red Boxed",
   "title_en": "MERCURIOS, KING OF NUBIA",
   "title_zh": "努比亚国王墨丘利乌斯",
   "ap": {
    "west": 3,
    "east": 4,
    "raw": "3/4"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "REVOLT: AFRICA | RULER: BYZANTIUM (-1) | ◄SOCOTRA (IF SINDH) | ◄TIBET",
   "redEvents": "",
   "named": "叛乱 / REVOLT | 统治者 / RULER",
   "marks": "方框数字29",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Mercurios, “the Second Constantine”, united the two northern Nubian kingdoms under a single monarch. He stamped out paganism and reconciled church factions in Nubia, laying the foundation of Faras Cathedral in 707. “On account of his lofty conduct,” reads one ancient text, “he became like one of the Disciples.” He reigned ca. 696-710.",
   "flavor_zh": "墨丘利奥斯——“第二个君士坦丁”——将努比亚北方两个王国统一于单一君主之下。他铲除异教，调和努比亚教会各派，于 707 年奠定法拉斯大教堂的基础。“因其崇高的品行，”一段古文写道，“他变得如同使徒之一。” 他约于 696—710 年在位。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 30,
   "id": "30",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 30 Red Boxed",
   "title_en": "ARMENIA BETRAYED",
   "title_zh": "亚美尼亚的背叛",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "▣+1 (AL-WALID) | INTOLERANCE | LOMBARDS | REVOLT: CAUCASUS | ◄CYPRUS (IF ANATOLIA) | RIDDA ●",
   "redEvents": "",
   "named": "不宽容 / INTOLERANCE | 伦巴第人 / LOMBARDS | 叛乱 / REVOLT | 里达（叛教） / RIDDA",
   "marks": "方框数字30",
   "note": "[3.2.1] 举例带方框数字的进阶卡：『如第 30 号亚美尼亚的背叛』，基础游戏移除",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "In 701 the Arabs tore up their treaty with Armenia and annexed the country. A Byzantine-backed Armenian revolt was crushed. Armenia’s noble families (nakharars) were crucified or burned alive in the churches of Nakhichevan, under the pretext of meeting for peace talks.",
   "flavor_zh": "701 年，阿拉伯人撕毁与亚美尼亚的条约，吞并该国。一场拜占庭支持的亚美尼亚叛乱被镇压。亚美尼亚贵族世家（nakharars）在纳希切万的教堂中被以和谈为名活活钉死在十字架上或烧死。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 31,
   "id": "31",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 31 Red",
   "title_en": "PIROOZ REVOLTS",
   "title_zh": "皮鲁兹叛乱",
   "ap": {
    "west": 4,
    "east": 4,
    "raw": "4/4"
   },
   "hits": {
    "yellow": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "RULER: PERSIA (+1) | ◄CYPRUS | PIROOZ REVOLTS ▲",
   "redEvents": "",
   "named": "统治者 / RULER | 皮鲁兹叛乱 / PIROOZ REVOLTS",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Pirooz, son of Yazdegird III and lawful heir to the Persian throne, inspired several major rebellions against Arab rule in Iran alongside his son Narsieh. These revolts were backed by the Chinese, who hoped to set up a client state of their own in Iran. Pirooz married into the Chinese royal family and, legend has it, died of old age in China around 700. The remnants of Persian royalty assimilated into Chinese nobility.",
   "flavor_zh": "亚兹德盖尔德三世之子、波斯王位合法继承人皮鲁兹，与其子纳尔西赫一道，在伊朗发动了数次反抗阿拉伯统治的大叛乱。这些叛乱得到中国人的支持，后者希望在伊朗扶植自己的附庸国。皮鲁兹娶入中国皇室，传说约 700 年寿终正寝于中国。波斯王室的余脉融入中国贵族。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 32,
   "id": "32",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 32 Red",
   "title_en": "THE ARMY OF PEACOCKS",
   "title_zh": "孔雀之军",
   "ap": {
    "west": 2,
    "east": 2,
    "raw": "2/2"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "F3",
     "red": false,
     "F": "F3"
    },
    "black": {
     "raw": "3",
     "red": false,
     "n": 3
    }
   },
   "events": "▣+2 (PRINCE MASLAMA) | JIHAD VS. PERSIA | ◄BULGARS",
   "redEvents": "JIHAD VS. PERSIA",
   "named": "对波斯的圣战 / JIHAD VS. PERSIA",
   "marks": "",
   "note": "[13.1] 举例『抽卡 #32 孔雀之军』，含 » 保加利亚事件",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Ibn al-Ashath, a powerful Iraqi warlord, organized the Arab “Army of Peacocks” (named for its colorful uniforms). Their own lands in Iraq were seized as booty by other Arab warriors, so the Peacocks set out (699) to “kill and enslave” Zabulistan, a stubborn Afghan Buddhist principality, and seize its land. After years of fruitless war they mutinied, returning to Iraq to attack the Caliph; there they were crushed by Syrian Umayyad troops.",
   "flavor_zh": "强大的伊拉克军阀伊本·阿什阿斯组建了阿拉伯“孔雀军”（以其华丽制服得名）。他们在伊拉克的领地已被其他阿拉伯武士作为战利品夺取，于是孔雀军于 699 年出发去“杀戮与奴役”顽固的阿富汗佛教小国扎布里斯坦，夺取其土地。在多年徒劳的战争后他们哗变，返回伊拉克攻击哈里发；在那里被叙利亚倭马亚军队粉碎。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 33,
   "id": "33",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 33 Red",
   "title_en": "TREACHEROUS COUNT JULIAN",
   "title_zh": "背信的朱利安伯爵",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "black": {
     "raw": "3(红)",
     "red": true,
     "n": 3
    }
   },
   "events": "RULER: BYZANTIUM (-1) | ◄CYPRUS | ◄BULGARS | COUNT JULIAN",
   "redEvents": "",
   "named": "统治者 / RULER | 朱利安伯爵 / COUNT JULIAN",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Julian commanded the castle of Ceuta in Morocco. Out of bribery, lust or ambition, he betrayed his Visigothic masters and surrendered his fort. The Arabs were thus able to invade Spain (711), most of which they would occupy, in the face of tough Christian resistance. It was not until 1492 that the last Muslim occupation army was driven out of Spain.",
   "flavor_zh": "朱利安伯爵驻守摩洛哥的休达城堡。出于贿赂、色欲或野心，他背叛了西哥特主君，献出要塞。阿拉伯人因而得以入侵西班牙（711 年），在顽强的基督教抵抗下仍占领其大部。直到 1492 年，最后一支穆斯林占领军才被逐出西班牙。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 34,
   "id": "34",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 34 Red",
   "title_en": "I SEE HEADS READY TO BE CUT OFF, AND I AM THE MAN TO DO IT!",
   "title_zh": "我看见人头待斩，而正是我要动手！",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "purple": {
     "raw": "3(红)",
     "red": true,
     "n": 3
    },
    "blue": {
     "raw": "4",
     "red": false,
     "n": 4
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "4",
     "red": false,
     "n": 4
    },
    "black": {
     "raw": "3",
     "red": false,
     "n": 3
    }
   },
   "events": "▣+2 (GOV. HAJJAJ) | JIHAD VS. GREECE | ◄CYPRUS | BULGARS: DOCILE",
   "redEvents": "JIHAD VS. GREECE",
   "named": "对希腊的圣战 / JIHAD VS. GREECE | 保加利亚人：温顺 / BULGARS: DOCILE",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "The fiendish lunatic Hajjaj, bloodthirsty Arab governor (694-712) of occupied Persia, described himself as “a punishing scourge for the people.” He ordered the crucifixion of thousands of rebels at Tallqan (ca. 708) and was notorious for destroying precious texts – including Qur’an manuscripts – which he found embarrassing to the Umayyads.",
   "flavor_zh": "暴虐的疯子哈查只——被占领波斯的阿拉伯总督（694—712 年）——自称是“惩罚万民之鞭”。他下令在塔勒坎（约 708 年）将数千叛军钉死在十字架上，并以烧毁他认为令倭马亚难堪的珍贵文本（包括《古兰经》手稿）而臭名昭著。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 35,
   "id": "35",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 35 Red",
   "title_en": "SÜLÜ, KHAN OF THE TÜRGESH",
   "title_zh": "突骑施可汗苏禄",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "3(红)",
     "red": true,
     "n": 3
    },
    "blue": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "black": {
     "raw": "3",
     "red": false,
     "n": 3
    }
   },
   "events": "▣+1 (SULAYMAN) | INTOLERANCE | SULU, TURGESH KHAN | ◄CYPRUS | ◄BULGARS | RIDDA ●",
   "redEvents": "",
   "named": "不宽容 / INTOLERANCE | 苏禄，突骑施可汗 / SÜLÜ, TÜRGESH KHAN | 里达（叛教） / RIDDA",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "The besieged Sogdian city states welcomed Sülü and his Türgesh Turks, pagans who descended from the north steppe, beginning in 721. Aided by Khusraw, one of the last heirs to the Persian royal family, the Türgesh delivered a series of crushing blows to the invading Arabs.",
   "flavor_zh": "被围困的粟特城邦自 721 年起欢迎苏禄及其突骑施突厥——自北方草原南下的异教徒。在波斯王室最后继承人之一的库斯洛援助下，突骑施给予入侵的阿拉伯人一系列沉重打击。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 36,
   "id": "36",
   "epoch": "red",
   "epoch_raw": "红（25–36）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 36 Red",
   "title_en": "EGYPTIAN SAILORS MUTINY!",
   "title_zh": "埃及水手哗变！",
   "ap": {
    "west": 4,
    "east": 4,
    "raw": "4/4"
   },
   "hits": {
    "yellow": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "purple": {
     "raw": "4(红)",
     "red": true,
     "n": 4
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "grey": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "RULER: BYZANTIUM (+1) | ◄TIBET | TIBET BADASS | KARABISIAN THEME ▲",
   "redEvents": "",
   "named": "统治者 / RULER | 吐蕃强势 / TIBET BADASS | 卡拉比西安军区 / KARABISIAN THEME",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "The Caliphate besieged Constantinople in 718, and the Arab fleet moved in for the kill. Most of its sailors – Coptic Christian conscripts from Egypt – then jumped ship and defected to the Byzantines. The rest of the Muslim fleet was nearly destroyed in the Aegean when a volcano erupted. The Arabs consoled themselves by signing an alliance with distant Tibet.",
   "flavor_zh": "哈里发国于 718 年围攻君士坦丁堡，阿拉伯舰队逼近杀手。其大多数水手——来自埃及的科普特基督徒征召兵——随即跳船投奔拜占庭。其余穆斯林舰队在爱琴海因火山喷发几乎覆灭。阿拉伯人遂与远方的吐蕃签订盟约以自慰。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 37,
   "id": "37",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 37 Black",
   "title_en": "SHAME AND DEGRADATION",
   "title_zh": "耻辱与堕落",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "blue": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "black": {
     "raw": "0",
     "red": false,
     "n": 0
    }
   },
   "events": "▣+2 (UMAR II) | END OF AN ERA | INTOLERANCE | RETRENCHMENT | SARDINIAN RAIDS | GREEK FIRE",
   "redEvents": "",
   "named": "时代终结 / END OF AN ERA | 不宽容 / INTOLERANCE | 重整 / RETRENCHMENT | 撒丁袭扰 / SARDINIAN RAIDS | 希腊火 / GREEK FIRE",
   "marks": "黑牌堆固定首卡",
   "note": "黑牌堆固定首卡 [3.3.1]；[13.2]『撒丁袭扰』事件；[6.4] 时代终结事件",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "A pragmatic ruler noted for nepotism, Umar II (717-720) consolidated Arab gains. He fired Christian and Zoroastrian civil servants: “Their removal is your duty, as is the destruction of their faith. Bring them down to the place of shame and degradation to which Allah as assigned them.”",
   "flavor_zh": "以任人唯亲著称的务实统治者欧麦尔二世（717—720 年）巩固了阿拉伯的征服成果。他解雇了基督教与琐罗亚斯德教的文官：“解除他们是你的职责，正如摧毁他们的信仰。将他们降至真主所指定的羞辱与贬抑之地。”",
   "flavor_zh_status": "已过"
  },
  {
   "no": 38,
   "id": "38",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 38 Black",
   "title_en": "THE MISERY OF DHIMMITUDE",
   "title_zh": "齐米之苦",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "grey": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "INTOLERANCE | DAY OF THIRST | RIDDA ●",
   "redEvents": "",
   "named": "不宽容 / INTOLERANCE | 口渴之日 / DAY OF THIRST | 里达（叛教） / RIDDA",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Non-Muslims held the precarious status of “dhimmi,” a word meaning “guilty”. Forbidden to fix or build houses of worship, they wore special clothes, faced death for sharing their faith, and any son who joined Islam got first dibs on the family inheritance. Under Caliph Yazid II (720-24) they faced an unheard-of horror of taxes, destruction of churches and synagogues, forced labor, revolts, piracy, refugees and public disgrace.",
   "flavor_zh": "非穆斯林处在“齐米”（dhimmi）这一岌岌可危的身份下，意为“有罪者”。他们被禁止修缮或新建礼拜场所，须着特殊服饰，传播信仰可处死，任何改宗伊斯兰的儿子可优先继承家产。在哈里发亚兹德二世（720—724 年）治下，他们面临前所未有的可怕境况：横征暴敛、教堂与犹太会堂被毁、强制劳役、叛乱、海盗、难民与公开羞辱。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 39,
   "id": "39",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 39 Black",
   "title_en": "PAY THE JIZYA!",
   "title_zh": "缴纳吉兹亚税！",
   "ap": {
    "west": 3,
    "east": 3,
    "raw": "3/3"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "blue": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "4",
     "red": false,
     "n": 4
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "▣+2 (HISHAM) | OH, SHI'ITE! | ◄CYPRUS | RIDDA ●",
   "redEvents": "",
   "named": "噢，什叶派！ / OH, SHI'ITE! | 里达（叛教） / RIDDA",
   "marks": "",
   "note": "卡面红字实为 ▣+2 (HISHAM)（叙利亚强度，进阶专属 17.3）；OH, SHI'ITE! 为黑字、基础可用。2026-11-08 逐张核图更正错行",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "“Jizya” is a special religious humiliation tax levied only on dhimmis, who were the vast majority of the Caliph’s subjects. Caliph Hisham’s (723–743) outrageous taxes were enforced with torture and hostage-taking; thousands converted to Islam to escape the tax. In Central Asia, Hisham even imposed the tax on recent converts to Islam. Thousands of them, nobles and commoners, then renounced Islam; 7,000 were slaughtered.",
   "flavor_zh": "“吉兹亚”（Jizya）是一种仅向齐米征收的宗教侮辱性赋税，而齐米占哈里发臣民的大多数。哈里发希沙姆（723—743 年）的横征暴敛以酷刑与扣人为质强制推行；成千上万人改宗伊斯兰以逃避此税。在中亚，希沙姆甚至向新近改宗伊斯兰者征收此税。他们中数千人——贵族与平民——遂放弃伊斯兰；7000 人被屠杀。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 40,
   "id": "40",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 40 Black",
   "title_en": "ICONOCLASM",
   "title_zh": "圣像破坏",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "purple": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "blue": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "brown": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "grey": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "RULER: BYZANTIUM (-1) | ICONOCLASM | PAPAL BULL | BULGARS: WILD | ◄CYPRUS",
   "redEvents": "PAPAL BULL",
   "named": "统治者 / RULER | 圣像破坏 / ICONOCLASM | 教皇诏书 / PAPAL BULL | 保加利亚人：狂野 / BULGARS: WILD",
   "marks": "",
   "note": "[12.3]『抽中圣像破坏卡（#40）』",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "In 726, Byzantine Emperor Leo III ordered the destruction of Christian religious paintings, in an effort to appease God for the sin of “idolatry”. This policy of Iconoclasm (“breaking the icons”) ascribed Muslim victory in battle to the fact the austere Muslims had no religious art. It bitterly divided the Christian Church for nearly a century before it was repealed.",
   "flavor_zh": "726 年，拜占庭皇帝利奥三世下令销毁基督教圣像，以求平息因“偶像崇拜”之罪而发怒的上帝。这一“圣像破坏”（Iconoclasm）政策将穆斯林在战场上的胜利归因于质朴的穆斯林没有宗教艺术。它在近一个世纪里痛苦地分裂了基督教会，直到被废止。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 41,
   "id": "41",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 41 Black Boxed",
   "title_en": "KHAZAR PRINCE BARJIK",
   "title_zh": "可萨王子巴尔吉克",
   "ap": {
    "west": 4,
    "east": 4,
    "raw": "4/4"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "LOMBARDS | GREAT KING: CAUCASUS (4 AP) | ◄CYPRUS (IF CARTHAGE)",
   "redEvents": "",
   "named": "伦巴第人 / LOMBARDS | 大帝 / GREAT KING",
   "marks": "方框数字41",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "In 722, the Arabs invaded Khazar lands and massacred the city of Balanjar, near the Caspian Sea. In revenge, around 730, Khazar Prince Barjik led his forces on a multi-year rampage deep into Mesopotamia as far as Mosul, where he was finally killed. He famously used an Arab general’s severed head as his standard. The Khazar Empire lasted long enough to keep Islam out of Russia and Eastern Europe.",
   "flavor_zh": "722 年，阿拉伯人入侵可萨领地，屠杀了里海附近的巴兰贾尔城。作为报复，约 730 年，可萨王子巴尔吉克率军深入美索不达米亚多年肆虐，远至摩苏尔，最终阵亡。他出名地以一位阿拉伯将军被斩下的头颅作自己的军旗。可萨帝国存续得足够长久，将伊斯兰阻挡在俄罗斯与东欧之外。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 42,
   "id": "42",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 42 Black",
   "title_en": "MUNNUZA ♥ LAMPEGIA",
   "title_zh": "蒙努扎♥兰佩吉娅",
   "ap": {
    "west": null,
    "east": null,
    "raw": "",
    "pending": "AP 未确认"
   },
   "hits": {},
   "events": "MUNNUZA DEFECTS",
   "redEvents": "",
   "named": "蒙努扎叛变 / MUNNUZA DEFECTS",
   "marks": "卡面无命中与行动玫瑰图（无AP/命中数值）",
   "note": "[8.5.3] 注『除非柏柏尔因蒙努扎为天主教；见卡 #42』",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "AP/命中：卡面确认未印命中与行动玫瑰图，不适用（非缺失）"
   ],
   "flavor": "Around 732, an event occurred in northern Spain that could have completely changed the trajectory of Islam in Europe and the Mediterranean. Uthman ibn-Naissa, known to the Franks as Munnuza, the Berber leader of a semi-independent Muslim kingdom in northern Spain, conspired an alliance with Odo, the Catholic duke of nearby Aquitaine. Odo cemented the alliance by giving Munnuza his daughter Lampegia in marriage. Munnuza, proud of his Berber identity and heritage, chafed under the Arab Muslim overlordship of the Umayyads, who treated Muslim Berbers as second-class citizens. When word of Munnuza’s disloyalty reached the Umayyads, they waged war on his kingdom and he was defeated; but given a little more time, perhaps Munnuza’s plan to convert to Christianity and reclaim all of Spain and North Africa from the Arab Muslims could have been carried out.",
   "flavor_zh": "约 732 年，西班牙北部发生了一件事，本可能彻底改变伊斯兰在欧洲与地中海的轨迹。被法兰克人称为穆努扎的奥斯曼·伊本·纳伊萨——西班牙北部半独立穆斯林王国的柏柏尔领袖——与附近的阿基坦天主教公爵奥多密谋结盟。奥多以嫁女兰佩吉亚给穆努扎来巩固同盟。穆努扎以柏柏尔身份与血统为傲，不堪忍受倭马亚阿拉伯穆斯林宗主国的统治（后者视柏柏尔穆斯林为二等公民）。当穆努扎不忠的消息传到倭马亚，他们对其王国开战，他兵败；但假以时日，穆努扎皈依基督教、从阿拉伯穆斯林手中收复全西班牙与北非的计划，或许真能实现。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 43,
   "id": "43",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 43 Black",
   "title_en": "CHARLES MARTEL",
   "title_zh": "查理·马特",
   "ap": {
    "west": 4,
    "east": 2,
    "raw": "4/2"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "blue": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "brown": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "◄CYPRUS | KARABISIAN THEME ▲",
   "redEvents": "",
   "named": "卡拉比西安军区 / KARABISIAN THEME",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Although historians continue to debate the significance of the victory of his Franks over the Arabs at Tours (Poitiers; western France) in 732, Charles Martel (“the Hammer”) is credited with stalling the centuries-long rebound of the Catholic West. He went on to rid France of Islamic invaders and unified its warring kingdoms, building a strong foundation for his grandson, Charlemagne.",
   "flavor_zh": "尽管史家仍在争论其法兰克人在 732 年图尔（普瓦捷，法国西部）击败阿拉伯人的胜利之意义，查理·马特（“铁锤”）被认为阻止了天主教西方长达数世纪的回潮。他进而将法国的伊斯兰入侵者肃清，统一了征战的诸王国，为其孙查理曼奠定了坚实根基。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 44,
   "id": "44",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 44 Black",
   "title_en": "REVOLT OF THE MURJI'AH",
   "title_zh": "穆尔吉亚派之叛",
   "ap": {
    "west": 3,
    "east": 4,
    "raw": "3/4"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "RULER: PERSIA | ◄CYPRUS | ◄TIBET",
   "redEvents": "",
   "named": "统治者 / RULER",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Umayyad rule in Persia was rocked from 734 to 746 by the “Murji’ah” rebellion of al-Harith ibn Surayj. He took the side of the “Mawali” (non-Arab Muslims, mostly Persians), who demanded equal pay with the Arabs. Umayyad troops defeated and killed him, but his movement would evolve into the Abbasid Caliphate that eventually toppled the Umayyads.",
   "flavor_zh": "734 至 746 年，波斯境内的倭马亚统治因 al-Harith ibn Surayj 的“穆尔吉阿”（Murji’ah）叛乱而震荡。他站在“毛拉”（Mawali，非阿拉伯穆斯林，多为波斯人）一边，后者要求与阿拉伯人同酬。倭马亚军队击败并杀死了他，但他的运动演变为最终推翻倭马亚的阿拔斯哈里发国。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 45,
   "id": "45",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 45 Black",
   "title_en": "FROMO KESARO",
   "title_zh": "弗罗莫·凯萨罗",
   "ap": {
    "west": 3,
    "east": 4,
    "raw": "3/4"
   },
   "hits": {
    "yellow": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "purple": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "blue": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "black": {
     "raw": "3",
     "red": false,
     "n": 3
    }
   },
   "events": "SÜLÜ ASSASSINATED | ◄TIBET | KARABISIAN THEME ▲",
   "redEvents": "",
   "named": "苏禄遇刺 / SÜLÜ ASSASSINATED | 卡拉比西安军区 / KARABISIAN THEME",
   "marks": "",
   "note": "已裁决 D-01：以卡牌为准，#45 FROMO KESARO 3/4；规则书 [6.3] 举例的『#45 大柏柏尔叛乱 4/3』为误植，实际叛乱为 #46 THE GREAT BERBER REVOLT 4/3",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Fromo Kesaro (“Caesar of Rome”) - obviously a man of vast ambition(!) reigned ca. 739-745 as head of a Greco-Bactrian dukedom near Tibet. His coins call him “The Majestic Sovereign who Defeated the Arabs and Laid a tax on Them.” Fromo lives on in an enormous Tibetan poem, “The Epic of King Gesar”. His victories, however, were not enough to overcome the damage done by Chinese-backed rebels who assassinated Sülü, the Türgesh Khan, in 738.",
   "flavor_zh": "弗罗莫·凯萨罗（“罗马的凯撒”）——显然是个野心勃勃之人（！）——约 739—745 年在吐蕃附近的一个希腊—巴克特里亚公国为首。他的钱币自称“击败阿拉伯人并向其征税的威严君主”。弗罗莫留存于一部宏大的吐蕃史诗《格萨尔王传》中。然而他的胜利不足以抵消中国支持的叛军于 738 年刺杀突骑施可汗苏禄所造成的破坏。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 46,
   "id": "46",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 46 Black",
   "title_en": "THE GREAT BERBER REVOLT",
   "title_zh": "大柏柏尔叛乱",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "blue": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "brown": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "grey": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "black": {
     "raw": "2",
     "red": false,
     "n": 2
    }
   },
   "events": "BERBER REVOLT | RULER: BYZANTIUM | ◄BULGARS",
   "redEvents": "",
   "named": "柏柏尔叛乱 / BERBER REVOLT | 统治者 / RULER",
   "marks": "",
   "note": "events_zh.md / events_en.md 明称『第 46 号卡 The Great Berber Revolt』；卡面中心六边形为 4/3",
   "pending": [
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Moroccan Berbers flocked to Islam by 700, promised a share in the plundered riches of Spain. But Arabs treated them as barbarians, forcing them to pay “jizya” (religious humiliation tax) and provide a quota of slaves. In 739, while the Arabs were off raiding Sicily, Berbers rebelled against the Caliph in the name of Islam, seizing control of all North Africa and cutting off Spain. It was the worst defeat suffered so far by the Umayyads. The Caliph Hisham screamed, “I will rage against them with an Arab rage!”",
   "flavor_zh": "摩洛哥柏柏尔人约 700 年涌向伊斯兰，被许以分享西班牙劫掠的财富。但阿拉伯人视其为野蛮人，强迫他们缴纳“吉兹亚”（宗教侮辱税）并提供定额奴隶。739 年，趁阿拉伯人外出劫掠西西里，柏柏尔人以伊斯兰之名叛乱，夺取整个北非并切断西班牙。这是倭马亚迄今遭受的最严重失败。哈里发希沙姆咆哮：“我要以阿拉伯人的怒火向他们报复！”",
   "flavor_zh_status": "已过"
  },
  {
   "no": 47,
   "id": "47",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 47 Black Boxed",
   "title_en": "THE RELIGION OF THE ISRAELITES IS BETTER",
   "title_zh": "以色列人的宗教更好",
   "ap": {
    "west": 4,
    "east": 3,
    "raw": "4/3"
   },
   "hits": {
    "yellow": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "purple": {
     "raw": "3",
     "red": false,
     "n": 3
    },
    "blue": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "brown": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "grey": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "black": {
     "raw": "1",
     "red": false,
     "n": 1
    }
   },
   "events": "JEWS IN BALANJAR | RULER: BYZANTIUM (-1) | LOMBARDS | ◄SOCOTRA (IF SINDH)",
   "redEvents": "",
   "named": "巴尔汗的犹太人 / JEWS IN BALANJAR | 统治者 / RULER | 伦巴第人 / LOMBARDS",
   "marks": "方框数字47",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "Jewish traders and refugees had long lived among the Khazars. At some period after 740 a ruler named Bulan led the Khazar governing elite to convert to Judaism, an extraordinary step that tied them to a major world religion without the ideology of their Christian or Muslim neighbors.",
   "flavor_zh": "犹太商人与难民长期生活在可萨人之中。740 年后的某个时期，一位名为布兰的统治者带领可萨统治精英改宗犹太教，这一非凡之举将他们与一个主要世界宗教相连，却无需邻邦基督教或穆斯林的意识形态。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 48,
   "id": "48",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": true,
   "basic": false,
   "slot": "Card 48 Black Boxed",
   "title_en": "CYRIACUS, KING OF NUBIA",
   "title_zh": "努比亚国王西里亚库斯",
   "ap": {
    "west": 2,
    "east": 2,
    "raw": "2/2"
   },
   "hits": {
    "yellow": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "FEIGNED CONVERSION | GREAT KING: AFRICA (3 AP) | INTOLERANCE | ◄SOCOTRA",
   "redEvents": "",
   "named": "伪装皈依 / FEIGNED CONVERSION | 大帝 / GREAT KING | 不宽容 / INTOLERANCE",
   "marks": "方框数字48",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "In 747 Christian Egypt revolted against Arab rule. The Caliph tortured the Patriarch Michael for money, and committed “outrages” against women. To secure Michael’s release, a Nubian army under Cyriacus, the Great King of Nubia, put on a show of force; the Arab chronicles claim it involved an invasion of Egypt as far north as Cairo.",
   "flavor_zh": "747 年，基督教埃及起义反抗阿拉伯统治。哈里发为勒索财富而折磨牧首米迦勒，并对妇女施以“暴行”。为换取米迦勒获释，努比亚大王西里亚库斯率领的努比亚大军展示武力；阿拉伯编年史称其曾入侵埃及，北抵开罗。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 49,
   "id": "49",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 49 Black",
   "title_en": "THE BATTLE OF THE ZAB",
   "title_zh": "扎布河之战",
   "ap": {
    "west": 2,
    "east": 2,
    "raw": "2/2"
   },
   "hits": {
    "yellow": {
     "raw": "0",
     "red": false,
     "n": 0
    },
    "purple": {
     "raw": "1",
     "red": false,
     "n": 1
    },
    "blue": {
     "raw": "2",
     "red": false,
     "n": 2
    },
    "brown": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "grey": {
     "raw": "F",
     "red": false,
     "F": "F"
    },
    "black": {
     "raw": "F",
     "red": false,
     "F": "F"
    }
   },
   "events": "OH, SHI'ITE! | EXCUBITORS ▲ | KARABISIAN THEME ▲",
   "redEvents": "",
   "named": "噢，什叶派！ / OH, SHI'ITE! | 近卫军 / EXCUBITORS | 卡拉比西安军区 / KARABISIAN THEME",
   "marks": "",
   "note": "",
   "pending": [
    "卡面中文标题（卡面为英文，中文译名无 100% 明文依据）",
    "命中玫瑰图颜色↔路径的逆时针读取顺序（全局，见 README）"
   ],
   "flavor": "The Umayyads’ last chaotic years were marked by earthquakes and bubonic plague. Persia was rocked by three rebellions: an Islamic one led by the Abbasid family, a Zoroastrian one under Khurraw, and a schismatic Zoroastrian one under Behafarid. Marwan II, the last Umayyad caliph, was defeated by the Abbasids at the Battle of the Zab (750); he fled to Egypt and was killed.",
   "flavor_zh": "倭马亚最后的混乱年月里，地震与淋巴腺鼠疫肆虐。波斯爆发三场叛乱：阿拔斯家族领导的伊斯兰叛乱、胡拉奥（Khurraw）领导的琐罗亚斯德教叛乱，以及贝哈法里德领导的分裂性琐罗亚斯德教叛乱。最后一位倭马亚哈里发马尔万二世在扎卜之战（750 年）中被阿拔斯人击败；他逃往埃及后被杀。",
   "flavor_zh_status": "已过"
  },
  {
   "no": 50,
   "id": "50",
   "epoch": "black",
   "epoch_raw": "黑（37–50）",
   "redStar": false,
   "boxed": false,
   "basic": true,
   "slot": "Card 50 Black LAST",
   "title_en": "I AM THE DESTROYING AVENGER AND THE PITILESS BLOOD-SHEDDER!",
   "title_zh": "我是毁灭性的复仇者与无情的嗜血者！",
   "ap": {
    "west": null,
    "east": null,
    "raw": "",
    "pending": "AP 未确认"
   },
   "hits": {},
   "events": "THIS IS THE LAST CARD IN THE DECK. WHEN THIS CARD IS PLAYED, THE GAME IS OVER (5.2).",
   "redEvents": "",
   "named": "",
   "marks": "黑牌堆固定末卡（LAST）；卡面无命中与行动玫瑰图（无AP/命中数值）",
   "note": "[3.3.2] 黑牌堆固定末卡；[1.0]/[5.2] 打出即游戏结束",
   "pending": [
    "AP/命中：卡面确认未印命中与行动玫瑰图，不适用（非缺失）"
   ],
   "flavor": "The anti-Umayyad revolt reached its climax in October, 749. Abu al-Abbas, a descendant of one of the Prophet Muhammad’s uncles, was proclaimed Caliph by his troops at Kufa, near Baghdad. The Abbasids declared their opposition to the Umayyads’ perceived lack of religious severity, but patronized the many “infidel” scientists, engineers and philosophers the Muslims now ruled. The result was the Golden Age of Islam, in which the Muslim world came to rival and outpace the besieged and isolated West.",
   "flavor_zh": "反倭马亚的叛乱于 749 年 10 月达到高潮。阿拔斯——先知穆罕默德一位叔父的后裔——在巴格达附近的库法被其军队拥立为哈里发。阿拔斯人宣称反对倭马亚被视为缺乏宗教严苛的倾向，却庇护众多穆斯林现统治下的“异教徒”科学家、工程师与哲学家。其结果便是伊斯兰黄金时代，穆斯林世界得以与受困而孤立的西方比肩甚至超越。",
   "flavor_zh_status": "已过"
  }
 ],
 "EVENT_ZH": {
  "BAQT: AFRICA": {
   "en": "BAQT: AFRICA",
   "zh": "巴格特：非洲",
   "mark": "进阶卡专属·基础局不出现",
   "sym": "",
   "text": [
    "可在非洲路径上签订一份\"巴格特\"。见 16.3。"
   ]
  },
  "BAQT: CAUCASUS": {
   "en": "BAQT: CAUCASUS",
   "zh": "巴格特：高加索",
   "mark": "进阶卡专属·基础局不出现",
   "sym": "",
   "text": [
    "可在高加索路径上签订一份\"巴格特\"。见 16.3。"
   ]
  },
  "BERBER REVOLT": {
   "en": "BERBER REVOLT",
   "zh": "柏柏尔叛乱",
   "mark": "",
   "sym": "",
   "text": [
    "仅当廷吉塔纳已皈依伊斯兰教、且于抽卡之时由阿拉伯控制，并且柏柏尔叛乱军队仍在西班牙附近的\"状态盒\"中时，才会发生。若叛乱发生：从柏柏尔叛乱盒取出柏柏尔军队（无论其状态如何）并置于廷吉塔纳。任何西哥特或法兰克单位现在变为中立。柏柏尔军队虽在技术上属穆斯林，现在却成为你在地中海路径上的激活军队！在战斗（9.1.1）中，对柏柏尔叛乱\"友好\"的土地仅限同时满足 (a) 印为黄色（天主教）且 (b) 已皈依伊斯兰教者。若柏柏尔军队位于该路径，地中海路径上的伊斯兰标记被冻结，永不推进或后退！叛乱后玩家控制柏柏尔人并用其对抗哈里发——这是游戏中玩家唯一一次控制穆斯林军队。柏柏尔控制下的土地在胜负判定上视为玩家控制（但已皈依伊斯兰教的土地仍计入对玩家不利的判定）。"
   ]
  },
  "BULGARS: DOCILE": {
   "en": "BULGARS: DOCILE",
   "zh": "保加利亚人：温顺",
   "mark": "",
   "sym": "",
   "text": [
    "将保加利亚标记翻至\"1 行动点\"面。"
   ]
  },
  "BULGARS: WILD": {
   "en": "BULGARS: WILD",
   "zh": "保加利亚人：狂野",
   "mark": "",
   "sym": "",
   "text": [
    "将保加利亚标记翻至\"2 行动点\"面。"
   ]
  },
  "CALIPH UMAR I": {
   "en": "CALIPH UMAR I",
   "zh": "哈里发欧麦尔一世",
   "mark": "进阶·基础局忽略此事件",
   "sym": "",
   "text": [
    "若拜占庭人为东正教或天主教，叙利亚强度 +4（若为单一性论派则仅 +3）。若大马士革已皈依伊斯兰教，将克尔白棋子（数值 6 或 5）置于麦加。若大马士革仍为基督教，则将克尔白棋子（仍为 6 或 5）置于版图外，待大马士革皈依伊斯兰教之时再置入麦加。"
   ]
  },
  "CAPITAL MOVE": {
   "en": "CAPITAL MOVE",
   "zh": "迁都",
   "mark": "",
   "sym": "",
   "text": [
    "玩家可免费立即将拜占庭首都移动或放置于罗马、迦太基或君士坦丁堡（若由玩家控制）。"
   ]
  },
  "CAROLINGIANS": {
   "en": "CAROLINGIANS",
   "zh": "加洛林王朝",
   "mark": "",
   "sym": "▲",
   "text": [
    "修复法兰克军队的 1 点命中，即使其为中立。若其已为强大状态，则获得 1 枚蓝色行动点代币。"
   ]
  },
  "COUNT JULIAN": {
   "en": "COUNT JULIAN",
   "zh": "朱利安伯爵",
   "mark": "",
   "sym": "",
   "text": [
    "立即对西哥特军队造成 1 点命中。若其已溃散，则将其后退 1 块土地。此外，若地中海路径上的伊斯兰标记位于阿拉伯控制的土地，则将其推进至玩家激活军队所在位置（并翻面）。若法兰克人在巴黎，则将伊斯兰标记正面朝上置于阿基坦。"
   ]
  },
  "DAHLAK ISLANDS FALL": {
   "en": "DAHLAK ISLANDS FALL",
   "zh": "达赫拉克群岛陷落",
   "mark": "进阶卡专属·基础局不出现",
   "sym": "",
   "text": [
    "立即将阿克苏姆军队后退 1 块土地。若不可行，则视为\"无事件\"。"
   ]
  },
  "DAY OF THIRST": {
   "en": "DAY OF THIRST",
   "zh": "口渴之日",
   "mark": "",
   "sym": "",
   "text": [
    "阿拉伯的失利吓坏了他们的吐蕃盟友。若阿拉伯控制河中地区，将吐蕃右移一格。若不可行，则获得 1 枚红色行动点代币。"
   ]
  },
  "ECUMENICAL COUNCIL": {
   "en": "ECUMENICAL COUNCIL",
   "zh": "大公会议",
   "mark": "进阶·基础局忽略此事件",
   "sym": "",
   "text": [
    "见 20.2。"
   ]
  },
  "EMPRESS WU": {
   "en": "EMPRESS WU",
   "zh": "武则天",
   "mark": "",
   "sym": "▲",
   "text": [
    "修复中国军队的 1 点命中，即使其为中立。若其已为强大状态，则获得 1 枚红色行动点代币。"
   ]
  },
  "END OF AN ERA": {
   "en": "END OF AN ERA",
   "zh": "时代终结",
   "mark": "",
   "sym": "",
   "text": [
    "见 6.4。"
   ]
  },
  "EXCUBITORS": {
   "en": "EXCUBITORS",
   "zh": "近卫军",
   "mark": "",
   "sym": "▲",
   "text": [
    "拜占庭精锐部队抵达。获得\"近卫军\"标记，2 点面朝上。拜占庭人现在可将任意 2 次失败的攻击宣布为成功（每作一次此类宣布消耗 1 个近卫军）。"
   ]
  },
  "FEIGNED CONVERSION": {
   "en": "FEIGNED CONVERSION",
   "zh": "伪装皈依",
   "mark": "进阶卡专属·基础局不出现",
   "sym": "",
   "text": [
    "你在高加索的统治者假装加入伊斯兰教，为其子民争取时间。若可能，将该处的激活军队推进 1 块土地。"
   ]
  },
  "GREAT KING": {
   "en": "GREAT KING",
   "zh": "大帝",
   "mark": "进阶卡专属·基础局不出现",
   "sym": "",
   "text": [
    "将\"大帝\"标记（视事件而定，\"非洲\"或\"高加索\"面朝上）置于西方技能轨上，并标有指定数量的行动点。大帝的行动点适用于指定路径上作为你激活军队的任何军队（即便是拜占庭驻军）。见规则 16.5。"
   ]
  },
  "GREEK FIRE": {
   "en": "GREEK FIRE",
   "zh": "希腊火",
   "mark": "",
   "sym": "",
   "text": [
    "希腊科学家发明了一种令敌舰闻风丧胆的火焰喷射器。希腊海军单位立即翻至 +3 面。见 21.4.3.1。"
   ]
  },
  "GREEK TRUCE": {
   "en": "GREEK TRUCE",
   "zh": "希腊休战",
   "mark": "进阶·基础局忽略此事件",
   "sym": "●",
   "text": [
    "阿拉伯人向拜占庭希腊人提出休战。见 22.3。"
   ]
  },
  "GREGORY REVOLTS": {
   "en": "GREGORY REVOLTS",
   "zh": "格列高利叛乱",
   "mark": "",
   "sym": "",
   "text": [
    "若刚掷出的新拜占庭皇帝强度为\"4\"或更低，且地中海路径上的拜占庭军队位于苏费图拉或迦太基，则发生叛乱：移除迦太基城堡，并将地中海路径上的拜占庭军队替换为总督区军队。总督区现在成为你在地中海路径上的激活军队。西方战区从此分裂。若圣像位于地中海路径，则将其放入\"已用\"盒。总督区单位现在代表格列高利叛乱的、说拉丁语的天主教军队，由从廷吉塔纳赶来的独立柏柏尔部落支持。"
   ]
  },
  "ICONOCLASM": {
   "en": "ICONOCLASM",
   "zh": "圣像破坏",
   "mark": "",
   "sym": "",
   "text": [
    "若军区标记（12.4）已在地图上（因君士坦丁堡陷落；2.1.6.2）或已被皈依永久移除（12.4），则忽略此事件。移除圣像标记并将其翻至\"军区\"面。将军区置于安纳托利亚或希腊，只要所选土地为基督教（无论由谁控制）。若希腊在宗教上已为穆斯林，则将军区永久移出游戏。若因此事件而将军区置于地图，你可同时转变拜占庭宗教，如同抽到了大公会议（20.2）。"
   ]
  },
  "IMPERIAL 'VISIT'": {
   "en": "IMPERIAL 'VISIT'",
   "zh": "皇帝\"巡幸\"",
   "mark": "",
   "sym": "▲",
   "text": [
    "拜占庭皇帝访问并劫掠、或震慑罗马。玩家可将其自身统治等级（若为 4 或更高）降低 1，以获得 2 枚蓝色行动点代币。或者，若其统治等级低于 7，你可花费 1 行动点将其提升 +1。"
   ]
  },
  "INTOLERANCE": {
   "en": "INTOLERANCE",
   "zh": "不宽容",
   "mark": "",
   "sym": "",
   "text": [
    "哈里发对非穆斯林发起迫害与重税浪潮，希望使其皈依伊斯兰教。在每个伊斯兰标记可能推进的路径上（例如未处于中断状态时）掷皈依检定（14.3）。若成功，将该伊斯兰标记在其路径上推进 1 块土地，然后翻至中断面。"
   ]
  },
  "JEWS IN BALANJAR": {
   "en": "JEWS IN BALANJAR",
   "zh": "巴尔汗的犹太人",
   "mark": "进阶卡专属·基础局不出现",
   "sym": "",
   "text": [
    "将犹太人标记翻至\"-1 命中\"面并移动至巴尔汗。适用规则 19.1。（可萨人是好邻居，至少对犹太人如此。）"
   ]
  },
  "JEWS IN HISPANIA": {
   "en": "JEWS IN HISPANIA",
   "zh": "西班牙的犹太人",
   "mark": "进阶卡专属·基础局不出现",
   "sym": "",
   "text": [
    "将犹太人标记翻至\"+1 命中\"面并移动至西班牙。适用规则 19.1。"
   ]
  },
  "JEWS IN JERUSALEM": {
   "en": "JEWS IN JERUSALEM",
   "zh": "耶路撒冷的犹太人",
   "mark": "进阶卡专属·基础局不出现",
   "sym": "",
   "text": [
    "将犹太人标记翻至\"+1 命中\"面并移动至耶路撒冷。适用规则 19.1。"
   ]
  },
  "JIHAD VS. GREECE": {
   "en": "JIHAD VS. GREECE",
   "zh": "对希腊的圣战",
   "mark": "进阶·基础局忽略此事件",
   "sym": "",
   "text": [
    "对希腊路径宣示单战线圣战。见 17.6。"
   ]
  },
  "JIHAD VS. PERSIA": {
   "en": "JIHAD VS. PERSIA",
   "zh": "对波斯的圣战",
   "mark": "进阶·基础局忽略此事件",
   "sym": "",
   "text": [
    "对波斯宣示交替圣战。见 17.6。"
   ]
  },
  "KARABISIAN THEME": {
   "en": "KARABISIAN THEME",
   "zh": "卡拉比西安军区",
   "mark": "",
   "sym": "▲",
   "text": [
    "仅本回合，希腊舰队可不限次数投入，而无需移入已用盒。常规行动点消耗仍然适用。"
   ]
  },
  "KHRI-MANG-SLON-RTSAN": {
   "en": "KHRI-MANG-SLON-RTSAN",
   "zh": "墀玛类斯（暂译，待核）",
   "mark": "",
   "sym": "",
   "text": [
    "立即对中国军队造成 1 点命中。若该单位已溃散，则将其后退 1 块土地。同时将吐蕃左移一格（←）。"
   ]
  },
  "LOMBARDS": {
   "en": "LOMBARDS",
   "zh": "伦巴第人",
   "mark": "进阶卡专属·基础局不出现",
   "sym": "",
   "text": [
    "日耳曼部族威胁罗马。将拜占庭皇帝技能 -1，或将保加利亚人左移一格（立即——即便阿拉伯控制君士坦丁堡）。若保加利亚人已处于 +1 命中，则视为\"无事件\"。"
   ]
  },
  "MALABARS": {
   "en": "MALABARS",
   "zh": "马拉巴尔",
   "mark": "进阶·基础局忽略此事件",
   "sym": "",
   "text": [
    "南印度的景教主教重新归附亚历山大单一性论牧首，改善贸易与士气。将索科特拉右移一格。若不可行，则获得 1 行动点（东方）。"
   ]
  },
  "MEROVINGIANS": {
   "en": "MEROVINGIANS",
   "zh": "墨洛温王朝",
   "mark": "",
   "sym": "",
   "text": [
    "立即对法兰克军队造成 1 点命中。若该单位已溃散，则将其后退 1 块土地。"
   ]
  },
  "MUNNUZA DEFECTS": {
   "en": "MUNNUZA DEFECTS",
   "zh": "蒙努扎叛变",
   "mark": "",
   "sym": "",
   "text": [
    "抽并打出下一张事件卡。若该卡不是第 46 号卡（\"大柏柏尔叛乱\"），则正常打出，但若阿拉伯控制西班牙（哈里发正在镇压小规模叛乱），将该卡的\"地中海路径命中\"替换为一场菲特纳；若未控制，则获得 1 枚蓝色行动点代币。但若下一张卡正是第 46 号卡，则照常打出该卡，但附加此规则：柏柏尔叛乱现由蒙努扎领导，他将叛乱的柏柏尔人皈依罗马天主教，并对哈里发发起\"圣战\"。将柏柏尔叛乱视为天主教。忽略上文\"柏柏尔叛乱\"下的绿色段落：地中海路径上的伊斯兰标记仍可移动，宗教复兴与里达事件仍可将其推回麦加！"
   ]
  },
  "OH, SHI'ITE!": {
   "en": "OH, SHI'ITE!",
   "zh": "噢，什叶派！",
   "mark": "",
   "sym": "",
   "text": [
    "没有教派暴力就不叫伊斯兰教了。立即将所有伊斯兰标记翻至\"中断\"面。"
   ]
  },
  "PAPAL BULL": {
   "en": "PAPAL BULL",
   "zh": "教皇诏书",
   "mark": "进阶·基础局忽略此事件",
   "sym": "",
   "text": [
    "教皇无视阿拉伯威胁，破坏了皇帝实现基督教统一的计划。将拜占庭宗教标记翻至\"分裂\"面。"
   ]
  },
  "PERSIAN TRUCE": {
   "en": "PERSIAN TRUCE",
   "zh": "波斯休战",
   "mark": "进阶·基础局忽略此事件",
   "sym": "●",
   "text": [
    "阿拉伯人向波斯人提出休战。见 22.2。"
   ]
  },
  "PIROOZ REVOLTS": {
   "en": "PIROOZ REVOLTS",
   "zh": "皮鲁兹叛乱（暂译，待核）",
   "mark": "",
   "sym": "▲",
   "text": [
    "波斯王位继承人领导针对阿拉伯人的琐罗亚斯德教复兴。若索格迪人是帕提亚路径上的激活军队，他们本回合的首次攻击免费（不耗行动点）。若攻击成功，索格迪人可继续免费攻击（仅限本回合），直至某次攻击失败。此后，玩家可正常结束其在帕提亚路径上的行动。后续攻击仍可进行，但消耗常规行动点。若索格迪人不是帕提亚路径上的激活军队，则获得 1 枚红色行动点代币。"
   ]
  },
  "QUEEN KAHINA": {
   "en": "QUEEN KAHINA",
   "zh": "卡希娜女王",
   "mark": "",
   "sym": "",
   "text": [
    "柏柏尔统治者协助拜占庭舰队进行钳形攻击。仅本回合，无论塞浦路斯标记位于何处，玩家皆可在地中海路径上使用希腊舰队执行任何种类的任务（战斗、袭击或登陆）。本回合舰队亦可不限次数投入地中海路径，而无需进入已用盒。常规行动点消耗适用。"
   ]
  },
  "RETRENCHMENT": {
   "en": "RETRENCHMENT",
   "zh": "重整",
   "mark": "",
   "sym": "",
   "text": [
    "翻正所有伊斯兰标记（玩家控制者除外）。在每个伊斯兰标记可能推进的路径上掷皈依检定（14.3），若成功则推进该标记（随后翻至中断面）。接着，在每个已掷骰但失败的路径上，将玩家的军队向麦加推进 1 块土地！"
   ]
  },
  "REVOLT": {
   "en": "REVOLT",
   "zh": "叛乱",
   "mark": "进阶·基础局不用：规则 16.4 属进阶，非洲/高加索路径仅进阶使用",
   "sym": "",
   "text": [
    "非洲或高加索发生叛乱。见 16.4。"
   ]
  },
  "RIDDA": {
   "en": "RIDDA",
   "zh": "里达（叛教）",
   "mark": "",
   "sym": "●",
   "text": [
    "在回合结束阶段（14.3.3）的宗教复兴步骤中，边境发生大规模脱离伊斯兰教。在你至少控制一块穆斯林土地（含处于中断状态的伊斯兰标记）的每条路径上掷骰。掷出 5 或 6 时，将伊斯兰标记向麦加后退 1 块土地。"
   ]
  },
  "RIGHTLY GUIDED ARMY": {
   "en": "RIGHTLY GUIDED ARMY",
   "zh": "正统引导之军",
   "mark": "进阶·基础局忽略此事件",
   "sym": "",
   "text": [
    "哈里发组建了自亚历山大以来最强大的军队。立即将\"红星(i)\"卡加入绿色卡组，并洗牌。"
   ]
  },
  "RULER": {
   "en": "RULER",
   "zh": "统治者",
   "mark": "",
   "sym": "",
   "text": [
    "指定的统治者死亡或被推翻，必须更替。见 11.2。"
   ]
  },
  "ST. DEMETRIUS": {
   "en": "ST. DEMETRIUS",
   "zh": "圣德米特里",
   "mark": "",
   "sym": "",
   "text": [
    "帖撒罗尼迦主教激励了对入侵斯拉夫人的胜利。将保加利亚标记右移一格。若其已在 -1 命中盒，则将拜占庭统治者的技能等级 +1。若其已达 7，则获得 1 枚蓝色行动点代币。"
   ]
  },
  "SARDINIAN RAIDS": {
   "en": "SARDINIAN RAIDS",
   "zh": "撒丁袭扰",
   "mark": "",
   "sym": "",
   "text": [
    "将塞浦路斯棋子翻至\"地中海\"面。所有\"塞浦路斯\"命中现在适用于地中海路径，而非希腊路径（见 13.2）。"
   ]
  },
  "SCLAVINIAE": {
   "en": "SCLAVINIAE",
   "zh": "斯拉夫人",
   "mark": "",
   "sym": "▲",
   "text": [
    "得益于斯拉夫志愿者，修复任意拜占庭军队的 2 点命中（本回合任意时刻），或获得 1 枚蓝色行动点代币（玩家选择）。"
   ]
  },
  "SHARIA LAW": {
   "en": "SHARIA LAW",
   "zh": "伊斯兰法（沙里亚）",
   "mark": "进阶·基础局忽略此事件",
   "sym": "",
   "text": [
    "哈里发欧麦尔将伊斯兰法成文化。移除\"无伊斯兰法\"标记。从下个回合起，始终在伊斯兰之家表上掷骰（4.1，步骤 B）。"
   ]
  },
  "SÜLÜ ASSASSINATED": {
   "en": "SÜLÜ ASSASSINATED",
   "zh": "苏禄遇刺",
   "mark": "",
   "sym": "",
   "text": [
    "若突骑施军队在地图上，将其替换为（强大的）索格迪军队单位。随后将（中立的）中国军队向麦加推进 1 块土地。（注意：若索格迪人正位于中国军队刚占据的土地，他们将不得不西逃至下一块土地以求生！）"
   ]
  },
  "SÜLÜ, TÜRGESH KHAN": {
   "en": "SÜLÜ, TÜRGESH KHAN",
   "zh": "苏禄，突骑施可汗",
   "mark": "",
   "sym": "",
   "text": [
    "若索格迪军队在地图上，将其替换为（强大的）突骑施军队。"
   ]
  },
  "TIBET BADASS": {
   "en": "TIBET BADASS",
   "zh": "吐蕃强势",
   "mark": "",
   "sym": "",
   "text": [
    "吐蕃统治者沉溺于帝国野心。将吐蕃标记翻至\"2 行动点\"面。"
   ]
  },
  "TIBET BUDDHIST": {
   "en": "TIBET BUDDHIST",
   "zh": "吐蕃崇佛",
   "mark": "",
   "sym": "",
   "text": [
    "吐蕃统治者转向冥想与焚香。将吐蕃标记翻至\"1 行动点\"面。"
   ]
  }
 },
 "EVENT_MECH": {
  "◄BULGARS": "保加利亚：小国轨道左移一格（向 +1 命中格）[13.1]；君士坦丁堡被阿拉伯控制时反向执行 [13.3]",
  "◄TIBET": "吐蕃：小国轨道左移一格（向 +1 命中格）[13.1]",
  "◄CYPRUS (IF ALEXANDRIA)": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]。仅当亚历山大已皈依时发生",
  "◄SOCOTRA": "索科特拉：小国轨道左移一格（向 +1 命中格）[13.1]",
  "▣+2 (UTHMAN)": "新哈里发 / 军事领袖「UTHMAN」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）",
  "◄CYPRUS": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]",
  "◄SOCOTRA (IF YEZD)": "索科特拉：小国轨道左移一格（向 +1 命中格）[13.1]。仅当耶兹德已皈依时发生",
  "▣+1 (ALI)": "新哈里发 / 军事领袖「ALI」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）",
  "▣+1 (MU'AWIYA)": "新哈里发 / 军事领袖「MU'AWIYA」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）",
  "▣+2 (GEN. HASSAN IBN ALI)": "新哈里发 / 军事领袖「GEN. HASSAN IBN ALI」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）",
  "▣+2 (GEN. YAZID)": "新哈里发 / 军事领袖「GEN. YAZID」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）",
  "◄CYPRUS (IF JERUSALEM)": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]。仅当耶路撒冷已皈依时发生",
  "▣+2 (YAZID)": "新哈里发 / 军事领袖「YAZID」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）",
  "▣+1 (MARWAN I)": "新哈里发 / 军事领袖「MARWAN I」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）",
  "▣+1 (UMAR IBN SA'AD)": "新哈里发 / 军事领袖「UMAR IBN SA'AD」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）",
  "◄SOCOTRA (IF SINDH)": "索科特拉：小国轨道左移一格（向 +1 命中格）[13.1]。仅当信德已皈依时发生",
  "▣+1 (AL-WALID)": "新哈里发 / 军事领袖「AL-WALID」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）",
  "◄CYPRUS (IF ANATOLIA)": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]。仅当安纳托利亚已皈依时发生",
  "▣+2 (PRINCE MASLAMA)": "新哈里发 / 军事领袖「PRINCE MASLAMA」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）",
  "▣+2 (GOV. HAJJAJ)": "新哈里发 / 军事领袖「GOV. HAJJAJ」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）",
  "▣+1 (SULAYMAN)": "新哈里发 / 军事领袖「SULAYMAN」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）",
  "▣+2 (UMAR II)": "新哈里发 / 军事领袖「UMAR II」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）",
  "▣+2 (HISHAM)": "新哈里发 / 军事领袖「HISHAM」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）",
  "◄CYPRUS (IF CARTHAGE)": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]。仅当迦太基已皈依时发生",
  "THIS IS THE LAST CARD IN THE DECK. WHEN THIS CARD IS PLAYED, THE GAME IS OVER (5.2).": "本卡为牌堆末卡：打出即终局，按 [5.2] 计算胜利或失败等级。"
 },
 "EVENT_TOKEN": {
  "ECUMENICAL COUNCIL": {
   "kind": "named",
   "key": "ECUMENICAL COUNCIL"
  },
  "KARABISIAN THEME ▲": {
   "kind": "named",
   "key": "KARABISIAN THEME"
  },
  "CALIPH UMAR I": {
   "kind": "named",
   "key": "CALIPH UMAR I"
  },
  "PERSIAN TRUCE ●": {
   "kind": "named",
   "key": "PERSIAN TRUCE"
  },
  "RIGHTLY GUIDED ARMY": {
   "kind": "named",
   "key": "RIGHTLY GUIDED ARMY"
  },
  "SHARIA LAW": {
   "kind": "named",
   "key": "SHARIA LAW"
  },
  "◄BULGARS": {
   "kind": "mech",
   "zh": "保加利亚：小国轨道左移一格（向 +1 命中格）[13.1]；君士坦丁堡被阿拉伯控制时反向执行 [13.3]"
  },
  "◄TIBET": {
   "kind": "mech",
   "zh": "吐蕃：小国轨道左移一格（向 +1 命中格）[13.1]"
  },
  "RULER: BYZANTIUM": {
   "kind": "named",
   "key": "RULER",
   "note": "按 [11.2] 统治表重掷拜占庭统治者技能值"
  },
  "TIBET BUDDHIST": {
   "kind": "named",
   "key": "TIBET BUDDHIST"
  },
  "JEWS IN JERUSALEM": {
   "kind": "named",
   "key": "JEWS IN JERUSALEM"
  },
  "LOMBARDS": {
   "kind": "named",
   "key": "LOMBARDS"
  },
  "◄CYPRUS (IF ALEXANDRIA)": {
   "kind": "mech",
   "zh": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]。仅当亚历山大已皈依时发生"
  },
  "RULER: PERSIA": {
   "kind": "named",
   "key": "RULER",
   "note": "按 [11.2] 统治表重掷波斯统治者技能值"
  },
  "BAQT: CAUCASUS": {
   "kind": "named",
   "key": "BAQT: CAUCASUS"
  },
  "◄SOCOTRA": {
   "kind": "mech",
   "zh": "索科特拉：小国轨道左移一格（向 +1 命中格）[13.1]"
  },
  "▣+2 (UTHMAN)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「UTHMAN」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）"
  },
  "MEROVINGIANS": {
   "kind": "named",
   "key": "MEROVINGIANS"
  },
  "RULER: BYZANTIUM (-1)": {
   "kind": "named",
   "key": "RULER",
   "note": "按 [11.2] 统治表重掷拜占庭统治者技能值（DRM -1）"
  },
  "PAPAL BULL": {
   "kind": "named",
   "key": "PAPAL BULL"
  },
  "GREGORY REVOLTS": {
   "kind": "named",
   "key": "GREGORY REVOLTS"
  },
  "RULER: PERSIA (-1)": {
   "kind": "named",
   "key": "RULER",
   "note": "按 [11.2] 统治表重掷波斯统治者技能值（DRM -1）"
  },
  "◄CYPRUS": {
   "kind": "mech",
   "zh": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]"
  },
  "BAQT: AFRICA": {
   "kind": "named",
   "key": "BAQT: AFRICA"
  },
  "◄SOCOTRA (IF YEZD)": {
   "kind": "mech",
   "zh": "索科特拉：小国轨道左移一格（向 +1 命中格）[13.1]。仅当耶兹德已皈依时发生"
  },
  "▣+1 (ALI)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「ALI」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）"
  },
  "▣+1 (MU'AWIYA)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「MU'AWIYA」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）"
  },
  "END OF AN ERA": {
   "kind": "named",
   "key": "END OF AN ERA"
  },
  "TIBET BADASS": {
   "kind": "named",
   "key": "TIBET BADASS"
  },
  "JIHAD VS. PERSIA": {
   "kind": "named",
   "key": "JIHAD VS. PERSIA"
  },
  "▣+2 (GEN. HASSAN IBN ALI)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「GEN. HASSAN IBN ALI」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）"
  },
  "GREEK TRUCE": {
   "kind": "named",
   "key": "GREEK TRUCE"
  },
  "KHRI-MANG-SLON-RTSAN": {
   "kind": "named",
   "key": "KHRI-MANG-SLON-RTSAN"
  },
  "CAPITAL MOVE": {
   "kind": "named",
   "key": "CAPITAL MOVE"
  },
  "IMPERIAL 'VISIT' ▲": {
   "kind": "named",
   "key": "IMPERIAL 'VISIT'"
  },
  "▣+2 (GEN. YAZID)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「GEN. YAZID」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）"
  },
  "JIHAD VS. GREECE": {
   "kind": "named",
   "key": "JIHAD VS. GREECE"
  },
  "ST. DEMETRIUS": {
   "kind": "named",
   "key": "ST. DEMETRIUS"
  },
  "GREEK FIRE": {
   "kind": "named",
   "key": "GREEK FIRE"
  },
  "RULER: BYZANTIUM (+1)": {
   "kind": "named",
   "key": "RULER",
   "note": "按 [11.2] 统治表重掷拜占庭统治者技能值（DRM +1）"
  },
  "◄CYPRUS (IF JERUSALEM)": {
   "kind": "mech",
   "zh": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]。仅当耶路撒冷已皈依时发生"
  },
  "▣+2 (YAZID)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「YAZID」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）"
  },
  "BULGARS: WILD": {
   "kind": "named",
   "key": "BULGARS: WILD"
  },
  "▣+1 (MARWAN I)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「MARWAN I」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）"
  },
  "OH, SHI'ITE!": {
   "kind": "named",
   "key": "OH, SHI'ITE!"
  },
  "GREAT KING: CAUCASUS (3 AP)": {
   "kind": "named",
   "key": "GREAT KING",
   "note": "本次：高加索路径，3 AP（见 [16.5]）"
  },
  "▣+1 (UMAR IBN SA'AD)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「UMAR IBN SA'AD」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）"
  },
  "MALABARS": {
   "kind": "named",
   "key": "MALABARS"
  },
  "SCLAVINIAE ▲": {
   "kind": "named",
   "key": "SCLAVINIAE"
  },
  "JEWS IN HISPANIA": {
   "kind": "named",
   "key": "JEWS IN HISPANIA"
  },
  "◄SOCOTRA (IF SINDH)": {
   "kind": "mech",
   "zh": "索科特拉：小国轨道左移一格（向 +1 命中格）[13.1]。仅当信德已皈依时发生"
  },
  "INTOLERANCE": {
   "kind": "named",
   "key": "INTOLERANCE"
  },
  "RIDDA ●": {
   "kind": "named",
   "key": "RIDDA"
  },
  "EMPRESS WU ▲": {
   "kind": "named",
   "key": "EMPRESS WU"
  },
  "DAHLAK ISLANDS FALL": {
   "kind": "named",
   "key": "DAHLAK ISLANDS FALL"
  },
  "CAROLINGIANS ▲": {
   "kind": "named",
   "key": "CAROLINGIANS"
  },
  "QUEEN KAHINA ▲": {
   "kind": "named",
   "key": "QUEEN KAHINA"
  },
  "REVOLT: AFRICA": {
   "kind": "named",
   "key": "REVOLT",
   "note": "本次：非洲路径（见 [16.4]）"
  },
  "▣+1 (AL-WALID)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「AL-WALID」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）"
  },
  "REVOLT: CAUCASUS": {
   "kind": "named",
   "key": "REVOLT",
   "note": "本次：高加索路径（见 [16.4]）"
  },
  "◄CYPRUS (IF ANATOLIA)": {
   "kind": "mech",
   "zh": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]。仅当安纳托利亚已皈依时发生"
  },
  "RULER: PERSIA (+1)": {
   "kind": "named",
   "key": "RULER",
   "note": "按 [11.2] 统治表重掷波斯统治者技能值（DRM +1）"
  },
  "PIROOZ REVOLTS ▲": {
   "kind": "named",
   "key": "PIROOZ REVOLTS"
  },
  "▣+2 (PRINCE MASLAMA)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「PRINCE MASLAMA」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）"
  },
  "COUNT JULIAN": {
   "kind": "named",
   "key": "COUNT JULIAN"
  },
  "▣+2 (GOV. HAJJAJ)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「GOV. HAJJAJ」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）"
  },
  "BULGARS: DOCILE": {
   "kind": "named",
   "key": "BULGARS: DOCILE"
  },
  "▣+1 (SULAYMAN)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「SULAYMAN」出现：进阶叙利亚强度 +1 [17.3]（基础局忽略）"
  },
  "SULU, TURGESH KHAN": {
   "kind": "named",
   "key": "SÜLÜ, TÜRGESH KHAN"
  },
  "▣+2 (UMAR II)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「UMAR II」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）"
  },
  "RETRENCHMENT": {
   "kind": "named",
   "key": "RETRENCHMENT"
  },
  "SARDINIAN RAIDS": {
   "kind": "named",
   "key": "SARDINIAN RAIDS"
  },
  "DAY OF THIRST": {
   "kind": "named",
   "key": "DAY OF THIRST"
  },
  "▣+2 (HISHAM)": {
   "kind": "mech",
   "zh": "新哈里发 / 军事领袖「HISHAM」出现：进阶叙利亚强度 +2 [17.3]（基础局忽略）"
  },
  "ICONOCLASM": {
   "kind": "named",
   "key": "ICONOCLASM"
  },
  "GREAT KING: CAUCASUS (4 AP)": {
   "kind": "named",
   "key": "GREAT KING",
   "note": "本次：高加索路径，4 AP（见 [16.5]）"
  },
  "◄CYPRUS (IF CARTHAGE)": {
   "kind": "mech",
   "zh": "塞浦路斯：小国轨道左移一格（向 +1 命中格）[13.1]；塞浦路斯轨道影响地中海路径 [13.2]。仅当迦太基已皈依时发生"
  },
  "MUNNUZA DEFECTS": {
   "kind": "named",
   "key": "MUNNUZA DEFECTS"
  },
  "SÜLÜ ASSASSINATED": {
   "kind": "named",
   "key": "SÜLÜ ASSASSINATED"
  },
  "BERBER REVOLT": {
   "kind": "named",
   "key": "BERBER REVOLT"
  },
  "JEWS IN BALANJAR": {
   "kind": "named",
   "key": "JEWS IN BALANJAR"
  },
  "FEIGNED CONVERSION": {
   "kind": "named",
   "key": "FEIGNED CONVERSION"
  },
  "GREAT KING: AFRICA (3 AP)": {
   "kind": "named",
   "key": "GREAT KING",
   "note": "本次：非洲路径，3 AP（见 [16.5]）"
  },
  "EXCUBITORS ▲": {
   "kind": "named",
   "key": "EXCUBITORS"
  },
  "THIS IS THE LAST CARD IN THE DECK. WHEN THIS CARD IS PLAYED, THE GAME IS OVER (5.2).": {
   "kind": "mech",
   "zh": "本卡为牌堆末卡：打出即终局，按 [5.2] 计算胜利或失败等级。"
  }
 },
 "PATHS": [
  {
   "id": "GREEK",
   "zh": "希腊路径",
   "en": "Greek Path",
   "color": "紫",
   "colorEn": "purple",
   "zone": "西方战区",
   "basic": true,
   "start": "大马士革 Damascus",
   "end": "罗马 Rome",
   "spaces": [
    {
     "index": 1,
     "en": "Damascus",
     "zh": "大马士革",
     "type": "land",
     "border": "紫",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 3,
     "brownCircle": null,
     "pass": "普通",
     "marks": [
      "绿色方块（绿框土地，叙利亚复仇触发格 [21.3]）"
     ],
     "center": [
      1556,
      1153
     ],
     "centerEstimate": [
      1554,
      1200
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Byzantine Army",
       "xy": [
        1556,
        1153
       ]
      }
     ]
    },
    {
     "index": 2,
     "en": "Jerusalem",
     "zh": "耶路撒冷",
     "type": "land",
     "border": "紫",
     "land": "紫",
     "religion": "",
     "apostasy": 2,
     "brownCircle": 3,
     "pass": "普通",
     "marks": [
      "格内文字『Conversion activates Muslim Navy』",
      "紫色锚符号圆",
      "绿色方块（绿框土地，叙利亚复仇触发格 [21.3]）"
     ],
     "center": [
      1348,
      1088
     ],
     "centerEstimate": [
      1345,
      1120
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Castle 3",
       "xy": [
        1348,
        1088
       ]
      }
     ]
    },
    {
     "index": 3,
     "en": "Cilicia",
     "zh": "西里西亚",
     "type": "land",
     "border": "紫",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 2,
     "brownCircle": 5,
     "pass": "普通",
     "marks": [],
     "center": [
      1526,
      874
     ],
     "centerEstimate": [
      1528,
      946
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 4,
     "en": "Anatolia",
     "zh": "安纳托利亚",
     "type": "land",
     "border": "紫",
     "land": "紫",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 10,
     "pass": "山地",
     "marks": [
      "马剪影（军事腹地 [21.5]）"
     ],
     "center": [
      1325,
      768
     ],
     "centerEstimate": [
      1324,
      816
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 5,
     "en": "Constantinople",
     "zh": "君士坦丁堡",
     "type": "land",
     "border": "紫",
     "land": "紫",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 20,
     "pass": "海峡",
     "marks": [
      "黄鹰图案（规则书 [2.1.6]）",
      "神庙图案（宗教腹地 [21.5]）"
     ],
     "center": [
      1235,
      553
     ],
     "centerEstimate": [
      1225,
      655
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Byzantine Capital",
       "xy": [
        1324,
        553
       ]
      },
      {
       "name": "Castle 4",
       "xy": [
        1235,
        553
       ]
      }
     ]
    },
    {
     "index": 6,
     "en": "Greece",
     "zh": "希腊",
     "type": "land",
     "border": "紫",
     "land": "紫",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 30,
     "pass": "海峡",
     "marks": [],
     "center": [
      963,
      636
     ],
     "centerEstimate": [
      962,
      711
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 7,
     "en": "Rome",
     "zh": "罗马",
     "type": "land",
     "border": "金/棕（特殊，非紫）",
     "land": "黄（金）",
     "religion": "",
     "apostasy": null,
     "brownCircle": null,
     "pass": "海峡",
     "marks": [
      "金色内框；格内未印左下角数字与米黄圈数字（单格精裁确认）"
     ],
     "center": [
      747,
      431
     ],
     "centerEstimate": [
      745,
      473
     ],
     "coordStatus": "anchored",
     "setup": []
    }
   ],
   "confirmedCenters": 3,
   "pending": [
    "religion（主要宗教名）留空待核：版图每格只印填充色不印宗教名；规则书 [10.1] 给出『颜色↔宗教』对照，可据印刷色推定，但未逐格核图确认色名与宗教的严格对应，按红线不填",
    "印刷符号已按规则书定案：绿方块＝绿框土地 [21.3]（叙利亚复仇触发格）；柱廊＝宗教腹地 [21.5]；马＝军事腹地 [21.5]；旗帜＝巴格特旗格 [16.3]；红火焰＝巴兰贾尔石脑油／本都贸易提醒 [21.4.3.1]",
    "center_xy_estimate 为裁切图目测估算（误差约 ±25–50px），仅供定位参考，非确认值",
    "版图路径连线为不规则折线，格心不落在任何 SquareGrid 的 (x0+i*dx, y0+j*dy) 整数倍上（见顶层 cross_check）",
    "Rome 为唯一非『天涯海角』圆形的路径终点（[2.1.2.1]），但其印刷边框为金/棕色而非紫色，与同路径其余格不同，待核"
   ]
  },
  {
   "id": "MED",
   "zh": "地中海（Med）路径",
   "en": "Med Path",
   "color": "蓝",
   "colorEn": "blue",
   "zone": "西方战区",
   "basic": true,
   "start": "亚历山大港 Alexandria",
   "end": "巴黎 Paris",
   "spaces": [
    {
     "index": 1,
     "en": "Alexandria",
     "zh": "亚历山大（港）",
     "type": "land",
     "border": "蓝",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 2,
     "brownCircle": 3,
     "pass": "普通",
     "marks": [
      "格内文字『Conversion activates Muslim Navy』",
      "紫色锚符号圆",
      "绿色方块（绿框土地，叙利亚复仇触发格 [21.3]）"
     ],
     "center": [
      1104,
      1185
     ],
     "centerEstimate": [
      1107,
      1240
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Byzantine Army",
       "xy": [
        1104,
        1185
       ]
      },
      {
       "name": "Castle 3",
       "xy": [
        1104,
        1185
       ]
      }
     ]
    },
    {
     "index": 2,
     "en": "Libya",
     "zh": "利比亚",
     "type": "land",
     "border": "蓝",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 2,
     "brownCircle": 1,
     "pass": "普通",
     "marks": [],
     "center": [
      708,
      1160
     ],
     "centerEstimate": [
      710,
      1176
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 3,
     "en": "Sufetula",
     "zh": "苏费图拉",
     "type": "land",
     "border": "蓝",
     "land": "黄（金）",
     "religion": "",
     "apostasy": 3,
     "brownCircle": 2,
     "pass": "普通",
     "marks": [],
     "center": [
      521,
      894
     ],
     "centerEstimate": [
      524,
      990
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 4,
     "en": "Carthage",
     "zh": "迦太基",
     "type": "land",
     "border": "蓝",
     "land": "黄（金）",
     "religion": "",
     "apostasy": 3,
     "brownCircle": 4,
     "pass": "普通",
     "marks": [],
     "center": [
      516,
      609
     ],
     "centerEstimate": [
      520,
      660
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Castle 4",
       "xy": [
        516,
        609
       ]
      }
     ]
    },
    {
     "index": 5,
     "en": "Tingitana",
     "zh": "廷吉塔纳",
     "type": "land",
     "border": "蓝",
     "land": "黄（金）",
     "religion": "",
     "apostasy": 4,
     "brownCircle": 5,
     "pass": "山地",
     "marks": [],
     "center": [
      148,
      539
     ],
     "centerEstimate": [
      148,
      594
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Exarchate Army",
       "xy": [
        148,
        539
       ]
      }
     ]
    },
    {
     "index": 6,
     "en": "Hispania",
     "zh": "西班牙",
     "type": "land",
     "border": "蓝",
     "land": "黄（金）",
     "religion": "",
     "apostasy": 2,
     "brownCircle": 7,
     "pass": "海峡",
     "marks": [],
     "center": [
      372,
      246
     ],
     "centerEstimate": [
      376,
      296
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Visigoth Army",
       "xy": [
        372,
        246
       ]
      }
     ]
    },
    {
     "index": 7,
     "en": "Aquitaine",
     "zh": "阿基坦",
     "type": "land",
     "border": "蓝",
     "land": "黄（金）",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 10,
     "pass": "山地",
     "marks": [],
     "center": [
      630,
      179
     ],
     "centerEstimate": [
      628,
      210
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Frankish Army",
       "xy": [
        630,
        179
       ]
      }
     ]
    },
    {
     "index": 8,
     "en": "Paris",
     "zh": "巴黎",
     "type": "ends_of_earth",
     "border": "蓝（圆）",
     "land": "黄（金）",
     "religion": "",
     "apostasy": null,
     "brownCircle": null,
     "pass": "普通",
     "marks": [
      "蓝色圆形格（天涯海角）；格内文字『Affects Berber Revolt Status』"
     ],
     "center": [
      913,
      164
     ],
     "centerEstimate": [
      911,
      193
     ],
     "coordStatus": "anchored",
     "setup": []
    }
   ],
   "confirmedCenters": 5,
   "pending": [
    "religion（主要宗教名）留空待核：版图每格只印填充色不印宗教名；规则书 [10.1] 给出『颜色↔宗教』对照，可据印刷色推定，但未逐格核图确认色名与宗教的严格对应，按红线不填",
    "印刷符号已按规则书定案：绿方块＝绿框土地 [21.3]（叙利亚复仇触发格）；柱廊＝宗教腹地 [21.5]；马＝军事腹地 [21.5]；旗帜＝巴格特旗格 [16.3]；红火焰＝巴兰贾尔石脑油／本都贸易提醒 [21.4.3.1]",
    "center_xy_estimate 为裁切图目测估算（误差约 ±25–50px），仅供定位参考，非确认值",
    "版图路径连线为不规则折线，格心不落在任何 SquareGrid 的 (x0+i*dx, y0+j*dy) 整数倍上（见顶层 cross_check）",
    "大城堡起始土地存在版本冲突：规则书 [7.4] 例/[8.8.2]、辅助卡甲四作 Carthage（迦太基），辅助卡乙卡二作 Cairo（开罗）；版图印刷格为 Carthage 且 Castle 4 算子落在该格；按红线并列记录不裁定（见顶层 conflicts）"
   ]
  },
  {
   "id": "PARTHIAN",
   "zh": "帕提亚路径",
   "en": "Parthian Path",
   "color": "黑",
   "colorEn": "black",
   "zone": "东方战区",
   "basic": true,
   "start": "泰西封 Ctesiphon",
   "end": "库申恩 Kushiññe",
   "spaces": [
    {
     "index": 1,
     "en": "Ctesiphon",
     "zh": "泰西封",
     "type": "land",
     "border": "黑",
     "land": "白",
     "religion": "",
     "apostasy": 3,
     "brownCircle": null,
     "pass": "普通",
     "marks": [
      "绿色方块（绿框土地，叙利亚复仇触发格 [21.3]）"
     ],
     "center": [
      1960,
      1156
     ],
     "centerEstimate": [
      1950,
      1143
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Persian Army",
       "xy": [
        1960,
        1156
       ]
      },
      {
       "name": "Persian Capital",
       "xy": [
        2054,
        1156
       ]
      }
     ]
    },
    {
     "index": 2,
     "en": "Nehavend",
     "zh": "尼哈文德",
     "type": "land",
     "border": "黑",
     "land": "红",
     "religion": "",
     "apostasy": 2,
     "brownCircle": 2,
     "pass": "山地",
     "marks": [],
     "center": [
      2185,
      1142
     ],
     "centerEstimate": [
      2184,
      1204
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 3,
     "en": "Esfahan",
     "zh": "以斯法罕",
     "type": "land",
     "border": "黑",
     "land": "红",
     "religion": "",
     "apostasy": 3,
     "brownCircle": 4,
     "pass": "普通",
     "marks": [
      "马剪影（军事腹地 [21.5]，波斯采用值：以斯法罕）"
     ],
     "center": [
      2427,
      1080
     ],
     "centerEstimate": [
      2446,
      1063
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 4,
     "en": "Khorasan",
     "zh": "呼罗珊",
     "type": "land",
     "border": "黑",
     "land": "红",
     "religion": "",
     "apostasy": 3,
     "brownCircle": 6,
     "pass": "普通",
     "marks": [],
     "center": [
      2692,
      998
     ],
     "centerEstimate": [
      2690,
      984
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 5,
     "en": "Transoxiana",
     "zh": "河中地区",
     "type": "land",
     "border": "黑",
     "land": "红",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 8,
     "pass": "河流",
     "marks": [],
     "center": [
      2856,
      761
     ],
     "centerEstimate": [
      2850,
      780
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Sogdian Army",
       "xy": [
        2856,
        761
       ]
      }
     ]
    },
    {
     "index": 6,
     "en": "Fergana Valley",
     "zh": "费尔干纳山谷",
     "type": "land",
     "border": "黑",
     "land": "白",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 10,
     "pass": "山地",
     "marks": [],
     "center": [
      3096,
      657
     ],
     "centerEstimate": [
      3101,
      656
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 7,
     "en": "Kushiññe",
     "zh": "库申恩",
     "type": "ends_of_earth",
     "border": "黑（圆）",
     "land": "粉",
     "religion": "",
     "apostasy": null,
     "brownCircle": null,
     "pass": "普通",
     "marks": [
      "黑色标题条粉色圆形格（天涯海角）；格内文字『Affects Zabulistan』"
     ],
     "center": [
      3209,
      892
     ],
     "centerEstimate": [
      3100,
      880
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Chinese Army",
       "xy": [
        3209,
        892
       ]
      }
     ]
    }
   ],
   "confirmedCenters": 3,
   "pending": [
    "religion（主要宗教名）留空待核：版图每格只印填充色不印宗教名；规则书 [10.1] 给出『颜色↔宗教』对照，可据印刷色推定，但未逐格核图确认色名与宗教的严格对应，按红线不填",
    "印刷符号已按规则书定案：绿方块＝绿框土地 [21.3]（叙利亚复仇触发格）；柱廊＝宗教腹地 [21.5]；马＝军事腹地 [21.5]；旗帜＝巴格特旗格 [16.3]；红火焰＝巴兰贾尔石脑油／本都贸易提醒 [21.4.3.1]",
    "center_xy_estimate 为裁切图目测估算（误差约 ±25–50px），仅供定位参考，非确认值",
    "版图路径连线为不规则折线，格心不落在任何 SquareGrid 的 (x0+i*dx, y0+j*dy) 整数倍上（见顶层 cross_check）",
    "版图拼写与规则书/辅助卡中文译名用字不一：Nehavend vs 尼哈文德(Nihavend)、Esfahan vs 以斯法罕(Isfahan)、Fergana Valley vs 费尔干纳山谷、Kushiññe vs 乙卡 Kushinagar；按红线并列记录不裁定（见顶层 conflicts）"
   ]
  },
  {
   "id": "INDIA",
   "zh": "印度路径",
   "en": "India Path",
   "color": "灰",
   "colorEn": "grey",
   "zone": "东方战区",
   "basic": true,
   "start": "胡泽斯坦 Khuzestan",
   "end": "坎诺伊 Kannauj",
   "spaces": [
    {
     "index": 1,
     "en": "Khuzestan",
     "zh": "胡泽斯坦",
     "type": "land",
     "border": "灰",
     "land": "白",
     "religion": "",
     "apostasy": 2,
     "brownCircle": null,
     "pass": "普通",
     "marks": [
      "绿色方块（绿框土地，叙利亚复仇触发格 [21.3]）"
     ],
     "center": [
      2028,
      1369
     ],
     "centerEstimate": [
      2030,
      1356
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Persian Army",
       "xy": [
        2028,
        1369
       ]
      }
     ]
    },
    {
     "index": 2,
     "en": "Yezd",
     "zh": "耶兹德",
     "type": "land",
     "border": "灰",
     "land": "红",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 2,
     "pass": "山地",
     "marks": [
      "神庙图案（宗教腹地 [21.5]）"
     ],
     "center": [
      2281,
      1430
     ],
     "centerEstimate": [
      2280,
      1420
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Refugees - Parsees",
       "xy": [
        2281,
        1430
       ]
      }
     ]
    },
    {
     "index": 3,
     "en": "Seistan",
     "zh": "锡斯坦",
     "type": "land",
     "border": "灰",
     "land": "红",
     "religion": "",
     "apostasy": 3,
     "brownCircle": 3,
     "pass": "普通",
     "marks": [],
     "center": [
      2492,
      1494
     ],
     "centerEstimate": [
      2492,
      1485
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 4,
     "en": "Sindh",
     "zh": "信德",
     "type": "land",
     "border": "灰",
     "land": "粉",
     "religion": "",
     "apostasy": 3,
     "brownCircle": 5,
     "pass": "山地",
     "marks": [],
     "center": [
      2731,
      1627
     ],
     "centerEstimate": [
      2730,
      1620
     ],
     "coordStatus": "anchored",
     "setup": [
      {
       "name": "Pratihara Army",
       "xy": [
        2731,
        1627
       ]
      }
     ]
    },
    {
     "index": 5,
     "en": "Mulasthana",
     "zh": "穆拉斯塔纳",
     "type": "land",
     "border": "灰",
     "land": "橙",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 7,
     "pass": "河流",
     "marks": [],
     "center": [
      3027,
      1538
     ],
     "centerEstimate": [
      3027,
      1527
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 6,
     "en": "Rajasthan",
     "zh": "拉贾斯坦",
     "type": "land",
     "border": "灰",
     "land": "橙",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 10,
     "pass": "普通",
     "marks": [],
     "center": [
      2939,
      1824
     ],
     "centerEstimate": [
      2931,
      1797
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 7,
     "en": "Kannauj",
     "zh": "坎诺伊",
     "type": "ends_of_earth",
     "border": "灰（圆）",
     "land": "橙",
     "religion": "",
     "apostasy": null,
     "brownCircle": null,
     "pass": "普通",
     "marks": [
      "灰色标题条橙色圆形格（天涯海角）；格内文字『Affects Zabulistan』"
     ],
     "center": [
      3177,
      1951
     ],
     "centerEstimate": [
      3150,
      1850
     ],
     "coordStatus": "anchored",
     "setup": []
    }
   ],
   "confirmedCenters": 3,
   "pending": [
    "religion（主要宗教名）留空待核：版图每格只印填充色不印宗教名；规则书 [10.1] 给出『颜色↔宗教』对照，可据印刷色推定，但未逐格核图确认色名与宗教的严格对应，按红线不填",
    "印刷符号已按规则书定案：绿方块＝绿框土地 [21.3]（叙利亚复仇触发格）；柱廊＝宗教腹地 [21.5]；马＝军事腹地 [21.5]；旗帜＝巴格特旗格 [16.3]；红火焰＝巴兰贾尔石脑油／本都贸易提醒 [21.4.3.1]",
    "center_xy_estimate 为裁切图目测估算（误差约 ±25–50px），仅供定位参考，非确认值",
    "版图路径连线为不规则折线，格心不落在任何 SquareGrid 的 (x0+i*dx, y0+j*dy) 整数倍上（见顶层 cross_check）",
    "版图拼写与规则书/辅助卡中文译名用字不一：Yezd vs 辅助卡『Yezd / Yazd』、Seistan vs 规则书『锡斯坦 Sistan』、Mulasthana vs 规则书『穆拉斯塔纳』、Kannauj vs 规则书『坎诺伊』；按红线并列记录不裁定（见顶层 conflicts）"
   ]
  },
  {
   "id": "AFRICA",
   "zh": "非洲路径",
   "en": "Africa Path",
   "color": "棕",
   "colorEn": "brown",
   "zone": "无（规则书 [2.1.6] 注：非洲/高加索不属于任何战区，各自视为独立贸易战区 [21.4]）",
   "basic": false,
   "start": "上埃及 Upper Egypt",
   "end": "Axum",
   "spaces": [
    {
     "index": 1,
     "en": "Upper Egypt",
     "zh": "上埃及",
     "type": "land",
     "border": "棕/金",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 2,
     "brownCircle": null,
     "pass": "普通",
     "marks": [
      "绿色方块（绿框土地，叙利亚复仇触发格 [21.3]）",
      "红色箭头文字『Nile Trade Route』指向本格"
     ],
     "center": [
      1120,
      1400
     ],
     "centerEstimate": [
      1122,
      1470
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 2,
     "en": "Nobatia",
     "zh": "诺巴提亚",
     "type": "land",
     "border": "棕/金",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 1,
     "pass": "普通",
     "marks": [
      "绿色旗帜 ×1"
     ],
     "center": [
      1202,
      1601
     ],
     "centerEstimate": [
      1200,
      1720
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 3,
     "en": "Makuria",
     "zh": "马库里亚",
     "type": "land",
     "border": "棕/金",
     "land": "紫",
     "religion": "",
     "apostasy": 2,
     "brownCircle": 2,
     "pass": "山地",
     "marks": [
      "绿色旗帜 ×2（巴格特旗格 [16.3]）"
     ],
     "center": [
      971,
      1597
     ],
     "centerEstimate": [
      974,
      1720
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 4,
     "en": "Alodia",
     "zh": "阿洛迪亚",
     "type": "land",
     "border": "棕/金",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 4,
     "brownCircle": 3,
     "pass": "普通",
     "marks": [
      "绿色旗帜 ×3（巴格特旗格 [16.3]；左下角印 4 为叛教倾向值 [10.2]，非旗数 —— 2026-11-29 用户指出并核图更正）"
     ],
     "center": [
      1110,
      1810
     ],
     "centerEstimate": [
      1132,
      1814
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 5,
     "en": "Adulis",
     "zh": "阿杜利斯",
     "type": "land",
     "border": "棕/金",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 5,
     "pass": "普通",
     "marks": [],
     "center": [
      1362,
      1825
     ],
     "centerEstimate": [
      1413,
      1831
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 6,
     "en": "Axum",
     "zh": "阿克苏姆",
     "type": "ends_of_earth",
     "border": "棕/金（圆）",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": null,
     "brownCircle": null,
     "pass": "山地",
     "marks": [
      "棕色标题条圆形格（天涯海角）；无格内文字（仅标题 Axum）"
     ],
     "center": [
      1306,
      2032
     ],
     "centerEstimate": [
      1350,
      2050
     ],
     "coordStatus": "anchored",
     "setup": []
    }
   ],
   "confirmedCenters": 0,
   "pending": [
    "religion（主要宗教名）留空待核：版图每格只印填充色不印宗教名；规则书 [10.1] 给出『颜色↔宗教』对照，可据印刷色推定，但未逐格核图确认色名与宗教的严格对应，按红线不填",
    "印刷符号已按规则书定案：绿方块＝绿框土地 [21.3]（叙利亚复仇触发格）；柱廊＝宗教腹地 [21.5]；马＝军事腹地 [21.5]；旗帜＝巴格特旗格 [16.3]；红火焰＝巴兰贾尔石脑油／本都贸易提醒 [21.4.3.1]",
    "center_xy_estimate 为裁切图目测估算（误差约 ±25–50px），仅供定位参考，非确认值",
    "版图路径连线为不规则折线，格心不落在任何 SquareGrid 的 (x0+i*dx, y0+j*dy) 整数倍上（见顶层 cross_check）",
    "进阶路径：规则书 [2.1.1] 注 ***『非洲路径与高加索路径仅用于进阶游戏』；本任务只完成基础开局，进阶开局见 Advanced_Setup.vsav（未逐枚抽取），本路径各格 setup_pieces 一律为空并标待核",
    "非洲路径格序按 F24 用户 2026-11-13 采用值：Upper Egypt→Nobatia→Makuria→Alodia→Adulis→Axum（按棕圈数字定序；版图连线呈网状，2026-11-29 用户确认顺序不变）",
    "Makuria / Nobatia / Alodia 的中文名由用户 2026-11-29 指定为 马库里亚 / 诺巴提亚 / 阿洛迪亚（按地名音译）"
   ]
  },
  {
   "id": "CAUCASUS",
   "zh": "高加索路径",
   "en": "Caucasus Path",
   "color": "黄",
   "colorEn": "yellow",
   "zone": "无（规则书 [2.1.6] 注：非洲/高加索不属于任何战区，各自视为独立贸易战区 [21.4]）",
   "basic": false,
   "start": "尼西比斯 Nisibis",
   "end": "Knazaria",
   "spaces": [
    {
     "index": 1,
     "en": "Nisibis",
     "zh": "尼西比斯",
     "type": "land",
     "border": "黄",
     "land": "白",
     "religion": "",
     "apostasy": 3,
     "brownCircle": null,
     "pass": "普通",
     "marks": [
      "绿色方块（绿框土地，叙利亚复仇触发格 [21.3]）"
     ],
     "center": [
      1763,
      1196
     ],
     "centerEstimate": [
      1752,
      1208
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 2,
     "en": "Vaspurakan",
     "zh": "瓦什普拉坎",
     "type": "land",
     "border": "黄",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 1,
     "pass": "普通",
     "marks": [
      "绿色旗帜 ×1",
      "绿色方块（绿框土地，叙利亚复仇触发格 [21.3]）"
     ],
     "center": [
      1762,
      980
     ],
     "centerEstimate": [
      1764,
      1018
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 3,
     "en": "Armenia",
     "zh": "亚美尼亚",
     "type": "land",
     "border": "黄",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 2,
     "pass": "普通",
     "marks": [
      "绿色旗帜 ×2"
     ],
     "center": [
      1813,
      790
     ],
     "centerEstimate": [
      1814,
      842
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 4,
     "en": "Aghvank",
     "zh": "阿格万",
     "type": "land",
     "border": "黄",
     "land": "橙褐（棕）",
     "religion": "",
     "apostasy": 2,
     "brownCircle": 3,
     "pass": "山地",
     "marks": [
      "绿色旗帜 ×3"
     ],
     "center": [
      2041,
      846
     ],
     "centerEstimate": [
      2042,
      918
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 5,
     "en": "Balanjar",
     "zh": "巴兰贾尔",
     "type": "land",
     "border": "黄",
     "land": "紫",
     "religion": "",
     "apostasy": 1,
     "brownCircle": 5,
     "pass": "普通",
     "marks": [
      "红色火焰（巴兰贾尔石脑油／本都贸易提醒 [21.4.3.1]）"
     ],
     "center": [
      1996,
      594
     ],
     "centerEstimate": [
      1994,
      705
     ],
     "coordStatus": "anchored",
     "setup": []
    },
    {
     "index": 6,
     "en": "Knazaria",
     "zh": "可萨里亚",
     "type": "ends_of_earth",
     "border": "黄（圆）",
     "land": "浅蓝",
     "religion": "",
     "apostasy": null,
     "brownCircle": null,
     "pass": "普通",
     "marks": [
      "黄色圆形格（天涯海角）；仅标题 Knazaria，无格内文字"
     ],
     "center": [
      2112,
      364
     ],
     "centerEstimate": [
      2111,
      425
     ],
     "coordStatus": "anchored",
     "setup": []
    }
   ],
   "confirmedCenters": 0,
   "pending": [
    "religion（主要宗教名）留空待核：版图每格只印填充色不印宗教名；规则书 [10.1] 给出『颜色↔宗教』对照，可据印刷色推定，但未逐格核图确认色名与宗教的严格对应，按红线不填",
    "印刷符号已按规则书定案：绿方块＝绿框土地 [21.3]（叙利亚复仇触发格）；柱廊＝宗教腹地 [21.5]；马＝军事腹地 [21.5]；旗帜＝巴格特旗格 [16.3]；红火焰＝巴兰贾尔石脑油／本都贸易提醒 [21.4.3.1]",
    "center_xy_estimate 为裁切图目测估算（误差约 ±25–50px），仅供定位参考，非确认值",
    "版图路径连线为不规则折线，格心不落在任何 SquareGrid 的 (x0+i*dx, y0+j*dy) 整数倍上（见顶层 cross_check）",
    "进阶路径：规则书 [2.1.1] 注 *** 仅进阶游戏使用；本任务只完成基础开局，各格 setup_pieces 为空并标待核",
    "Armenia / Aghvank / Knazaria 的中文名由用户 2026-11-29 指定为 亚美尼亚 / 阿格万 / 可萨里亚（按地名音译）",
    "高加索路径严格格序（Nisibis→Vaspurakan→Armenia→Aghvank→Balanjar→Knazaria）依连线与辅助卡明文推定，待核"
   ]
  }
 ],
 "SETUP": {
  "pieces": [
   {
    "name": "Persian Army",
    "nameRaw": "Persian Army/-1",
    "front": "Persian-Front.jpg",
    "back": "Persian-Back.jpg",
    "x": 1960,
    "y": 1156,
    "face": "待核"
   },
   {
    "name": "Muslim Navy",
    "nameRaw": "Muslim Navy/-1",
    "front": "MuslimNavy-Front.jpg",
    "back": "MuslimNavy-Back.jpg",
    "x": 561,
    "y": 398,
    "face": "待核"
   },
   {
    "name": "Exarchate Army",
    "nameRaw": "Exarchate Army/-1",
    "front": "Exarchate-Front.jpg",
    "back": "Exarchate-Back.jpg",
    "x": 148,
    "y": 539,
    "face": "待核"
   },
   {
    "name": "Frankish Army",
    "nameRaw": "Frankish Army/-1",
    "front": "Frankish-Front.jpg",
    "back": "Frankish-Back.jpg",
    "x": 630,
    "y": 179,
    "face": "待核"
   },
   {
    "name": "Islam",
    "nameRaw": "Islam/-1",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1806,
    "y": 1329,
    "face": "待核"
   },
   {
    "name": "Visigoth Army",
    "nameRaw": "Visigoth Army/-1",
    "front": "Visigoth-Front.jpg",
    "back": "Visigoth-Back.jpg",
    "x": 372,
    "y": 246,
    "face": "待核"
   },
   {
    "name": "Byzantine Army",
    "nameRaw": "Byzantine Army/-1",
    "front": "Byzantine-Front.jpg",
    "back": "Byzantine-Back.jpg",
    "x": 1104,
    "y": 1185,
    "face": "待核"
   },
   {
    "name": "Refugees - Parsees",
    "nameRaw": "Refugees - Parsees/-1",
    "front": "Refugees-Front.jpg",
    "back": "Refugees-Back.jpg",
    "x": 2281,
    "y": 1430,
    "face": "待核"
   },
   {
    "name": "Icons",
    "nameRaw": "Icons/-1",
    "front": "Icons-Front.jpg",
    "back": "Icons-Back.jpg",
    "x": 1611,
    "y": 242,
    "face": "待核"
   },
   {
    "name": "Byzantine Emperor",
    "nameRaw": "Byzantine Emperor/-1",
    "front": "ByzantineEmperor-Front.jpg",
    "back": "ByzantineEmperor-Back.jpg",
    "x": 110,
    "y": 1055,
    "face": "待核"
   },
   {
    "name": "Byzantine Last Stand",
    "nameRaw": "Byzantine Last Stand/1",
    "front": "ByzantineLastStand-Front.jpg",
    "back": "ByzantineLastStand-Back.jpg",
    "x": 107,
    "y": 801,
    "face": "待核"
   },
   {
    "name": "Persian Capital",
    "nameRaw": "Persian Capital/-1",
    "front": "PersianCapital-Front.jpg",
    "back": "PersianCapital-Back.jpg",
    "x": 2054,
    "y": 1156,
    "face": "待核"
   },
   {
    "name": "Castle 3",
    "nameRaw": "Castle 3/-1",
    "front": "Castle-3-Front.jpg",
    "back": "Castle-3-Back.jpg",
    "x": 1348,
    "y": 1088,
    "face": "待核"
   },
   {
    "name": "Islam",
    "nameRaw": "Islam/-1",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1550,
    "y": 1302,
    "face": "待核"
   },
   {
    "name": "No Sharia Law",
    "nameRaw": "No Sharia Law/-1",
    "front": "ShariaLaw.jpg",
    "back": "ShariaLaw.jpg",
    "x": 552,
    "y": 1585,
    "face": "待核"
   },
   {
    "name": "Chinese Army",
    "nameRaw": "Chinese Army/-1",
    "front": "Chinese-Front.jpg",
    "back": "Chinese-Back.jpg",
    "x": 3209,
    "y": 892,
    "face": "待核"
   },
   {
    "name": "East AP",
    "nameRaw": "East AP/-1",
    "front": "EastAP-Front.jpg",
    "back": "EastAP-Back.jpg",
    "x": 338,
    "y": 1836,
    "face": "待核"
   },
   {
    "name": "Pratihara Army",
    "nameRaw": "Pratihara Army/-1",
    "front": "Pratihara-Front.jpg",
    "back": "Pratihara-Back.jpg",
    "x": 2731,
    "y": 1627,
    "face": "待核"
   },
   {
    "name": "Persian Army",
    "nameRaw": "Persian Army/-1",
    "front": "Persian-Front.jpg",
    "back": "Persian-Back.jpg",
    "x": 2028,
    "y": 1369,
    "face": "待核"
   },
   {
    "name": "Cyprus",
    "nameRaw": "Cyprus/-1",
    "front": "Cyprus-Greek-Front.jpg",
    "back": "Cyprus-Greek-Back.jpg",
    "x": 1121,
    "y": 912,
    "face": "待核"
   },
   {
    "name": "Persian Immortals",
    "nameRaw": "Persian Immortals/1",
    "front": "PersianImmortals-Front.jpg",
    "back": "PersianImmortals-Back.jpg",
    "x": 1611,
    "y": 242,
    "face": "待核"
   },
   {
    "name": "Persian Shah",
    "nameRaw": "Persian Shah/-1",
    "front": "PersianShah-Front.jpg",
    "back": "PersianShah-Back.jpg",
    "x": 338,
    "y": 1312,
    "face": "待核"
   },
   {
    "name": "Persian Last Stand",
    "nameRaw": "Persian Last Stand/1",
    "front": "PersianLastStand-Front.jpg",
    "back": "PersianLastStand-Back.jpg",
    "x": 345,
    "y": 800,
    "face": "待核"
   },
   {
    "name": "West AP",
    "nameRaw": "West AP/-1",
    "front": "WestAP-Front.jpg",
    "back": "WestAP-Back.jpg",
    "x": 110,
    "y": 1829,
    "face": "待核"
   },
   {
    "name": "Islam",
    "nameRaw": "Islam/-1",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1814,
    "y": 1449,
    "face": "待核"
   },
   {
    "name": "Castle 4",
    "nameRaw": "Castle 4/-1",
    "front": "Castle-4-Front.jpg",
    "back": "Castle-4-Back.jpg",
    "x": 516,
    "y": 609,
    "face": "待核"
   },
   {
    "name": "Byzantine Capital",
    "nameRaw": "Byzantine Capital/-1",
    "front": "ByzantineCapital-Front.jpg",
    "back": "ByzantineCapital-Back.jpg",
    "x": 1324,
    "y": 553,
    "face": "待核"
   },
   {
    "name": "Byzantine Religion",
    "nameRaw": "Byzantine Religion/-1",
    "front": "ByzantineReligion-Front.jpg",
    "back": "ByzantineReligion-Back.jpg",
    "x": 1680,
    "y": 487,
    "face": "待核"
   },
   {
    "name": "Castle 3",
    "nameRaw": "Castle 3/-1",
    "front": "Castle-3-Front.jpg",
    "back": "Castle-3-Back.jpg",
    "x": 1104,
    "y": 1185,
    "face": "待核"
   },
   {
    "name": "Mecca",
    "nameRaw": "Mecca/1",
    "front": "Mecca-Front.jpg",
    "back": "Mecca-Back.jpg",
    "x": 1555,
    "y": 1465,
    "face": "待核"
   },
   {
    "name": "Tibet",
    "nameRaw": "Tibet/1",
    "front": "Tibet-Buddhist-Front.jpg",
    "back": "Tibet-Buddhist-Back.jpg",
    "x": 3081,
    "y": 1195,
    "face": "待核"
   },
   {
    "name": "Greek Fleet",
    "nameRaw": "Greek Fleet/-1",
    "front": "GreekFleet-Front.jpg",
    "back": "GreekFleet-Back.jpg",
    "x": 1611,
    "y": 242,
    "face": "待核"
   },
   {
    "name": "Islam",
    "nameRaw": "Islam/-1",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1356,
    "y": 1331,
    "face": "待核"
   },
   {
    "name": "Sogdian Army",
    "nameRaw": "Sogdian Army/-1",
    "front": "Sogdian-Front.jpg",
    "back": "Sogdian-Back.jpg",
    "x": 2856,
    "y": 761,
    "face": "待核"
   },
   {
    "name": "Bulgars",
    "nameRaw": "Bulgars/-1",
    "front": "Bulgars-Front.jpg",
    "back": "Bulgars-Back.jpg",
    "x": 1230,
    "y": 328,
    "face": "待核"
   },
   {
    "name": "Byzantine Army",
    "nameRaw": "Byzantine Army/-1",
    "front": "Byzantine-Front.jpg",
    "back": "Byzantine-Back.jpg",
    "x": 1556,
    "y": 1153,
    "face": "待核"
   },
   {
    "name": "Castle 4",
    "nameRaw": "Castle 4/-1",
    "front": "Castle-4-Front.jpg",
    "back": "Castle-4-Back.jpg",
    "x": 1235,
    "y": 553,
    "face": "待核"
   },
   {
    "name": "Berber Army",
    "nameRaw": "Berber Army/-1",
    "front": "Berber-Front.jpg",
    "back": "Berber-Back.jpg",
    "x": 152,
    "y": 175,
    "face": "待核"
   }
  ],
  "count": 38
 },
 "SETUP_ADV": {
  "pieces": [
   {
    "name": "Persian Army",
    "nameZh": "波斯军队",
    "kind": "unit",
    "front": "Persian-Front.jpg",
    "back": "Persian-Back.jpg",
    "x": 1960,
    "y": 1156,
    "loc": {
     "type": "space",
     "path": "PARTHIAN",
     "index": 1,
     "space": "Ctesiphon",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Muslim Navy",
    "nameZh": "穆斯林海军",
    "kind": "marker",
    "front": "MuslimNavy-Front.jpg",
    "back": "MuslimNavy-Back.jpg",
    "x": 561,
    "y": 398,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Rome",
     "nearest_distance": 198.7
    },
    "dup": 1
   },
   {
    "name": "Exarchate Army",
    "nameZh": "总督区军队",
    "kind": "unit",
    "front": "Exarchate-Front.jpg",
    "back": "Exarchate-Back.jpg",
    "x": 148,
    "y": 539,
    "loc": {
     "type": "space",
     "path": "MED",
     "index": 5,
     "space": "Tingitana",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Refugees - Mardaites",
    "nameZh": "马尔代特难民",
    "kind": "marker",
    "front": "Refugees-Mardaites-Front.jpg",
    "back": "Refugees-Back.jpg",
    "x": 1257,
    "y": 1089,
    "loc": {
     "type": "space",
     "path": "GREEK",
     "index": 2,
     "space": "Jerusalem",
     "distance": 91.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Frankish Army",
    "nameZh": "法兰克军队",
    "kind": "unit",
    "front": "Frankish-Front.jpg",
    "back": "Frankish-Back.jpg",
    "x": 630,
    "y": 179,
    "loc": {
     "type": "space",
     "path": "MED",
     "index": 7,
     "space": "Aquitaine",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Islam",
    "nameZh": "伊斯兰标记",
    "kind": "marker",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1806,
    "y": 1329,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Nisibis",
     "nearest_distance": 132.5
    },
    "dup": 1
   },
   {
    "name": "Visigoth Army",
    "nameZh": "西哥特军队",
    "kind": "unit",
    "front": "Visigoth-Front.jpg",
    "back": "Visigoth-Back.jpg",
    "x": 372,
    "y": 246,
    "loc": {
     "type": "space",
     "path": "MED",
     "index": 6,
     "space": "Hispania",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Byzantine Army",
    "nameZh": "拜占庭军队",
    "kind": "unit",
    "front": "Byzantine-Front.jpg",
    "back": "Byzantine-Back.jpg",
    "x": 1104,
    "y": 1185,
    "loc": {
     "type": "space",
     "path": "MED",
     "index": 1,
     "space": "Alexandria",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Refugees - Parsees",
    "nameZh": "帕西人难民",
    "kind": "marker",
    "front": "Refugees-Front.jpg",
    "back": "Refugees-Back.jpg",
    "x": 2281,
    "y": 1430,
    "loc": {
     "type": "space",
     "path": "INDIA",
     "index": 2,
     "space": "Yezd",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Syrians",
    "nameZh": "叙利亚人",
    "kind": "marker",
    "front": "SyriansInactive-Front.jpg",
    "back": "SyriansInactive-Back.jpg",
    "x": 1649,
    "y": 1560,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Adulis",
     "nearest_distance": 359.4
    },
    "dup": 1
   },
   {
    "name": "Armenia Army",
    "nameZh": "亚美尼亚军队",
    "kind": "unit",
    "front": "Armenian-Front.jpg",
    "back": "Armenian-Back.jpg",
    "x": 1763,
    "y": 996,
    "loc": {
     "type": "space",
     "path": "CAUCASUS",
     "index": 2,
     "space": "Vaspurakan",
     "distance": 22.0,
     "space_coord_status": "estimated"
    },
    "dup": 1
   },
   {
    "name": "Mujahideen",
    "nameZh": "穆贾希丁",
    "kind": "marker",
    "front": "MujahideenSyrians-Front.jpg",
    "back": "MujahideenSyrians-Back.jpg",
    "x": 1651,
    "y": 1152,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Damascus",
     "nearest_distance": 95.0
    },
    "dup": 1
   },
   {
    "name": "Islam",
    "nameZh": "伊斯兰标记",
    "kind": "marker",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1691,
    "y": 1320,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Nisibis",
     "nearest_distance": 127.5
    },
    "dup": 1
   },
   {
    "name": "Icons",
    "nameZh": "圣像",
    "kind": "marker",
    "front": "Icons-Front.jpg",
    "back": "Icons-Back.jpg",
    "x": 1611,
    "y": 242,
    "loc": {
     "type": "zone",
     "zone": "Blessings",
     "nearest_space": "Constantinople",
     "nearest_distance": 488.0
    },
    "dup": 1
   },
   {
    "name": "Byzantine Emperor",
    "nameZh": "拜占庭皇帝",
    "kind": "marker",
    "front": "ByzantineEmperor-Front.jpg",
    "back": "ByzantineEmperor-Back.jpg",
    "x": 110,
    "y": 1055,
    "loc": {
     "type": "zone",
     "zone": "West AP Track",
     "nearest_space": "Sufetula",
     "nearest_distance": 419.1
    },
    "dup": 1
   },
   {
    "name": "Byzantine Last Stand",
    "nameZh": "拜占庭背水一战",
    "kind": "marker",
    "front": "ByzantineLastStand-Front.jpg",
    "back": "ByzantineLastStand-Back.jpg",
    "x": 107,
    "y": 801,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Tingitana",
     "nearest_distance": 265.2
    },
    "dup": 1
   },
   {
    "name": "Persian Capital",
    "nameZh": "波斯首都",
    "kind": "unit",
    "front": "PersianCapital-Front.jpg",
    "back": "PersianCapital-Back.jpg",
    "x": 2054,
    "y": 1156,
    "loc": {
     "type": "space",
     "path": "PARTHIAN",
     "index": 1,
     "space": "Ctesiphon",
     "distance": 94.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Castle 3",
    "nameZh": "小城堡",
    "kind": "unit",
    "front": "Castle-3-Front.jpg",
    "back": "Castle-3-Back.jpg",
    "x": 1348,
    "y": 1088,
    "loc": {
     "type": "space",
     "path": "GREEK",
     "index": 2,
     "space": "Jerusalem",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Islam",
    "nameZh": "伊斯兰标记",
    "kind": "marker",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1550,
    "y": 1302,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Damascus",
     "nearest_distance": 149.1
    },
    "dup": 1
   },
   {
    "name": "No Sharia Law",
    "nameZh": "无伊斯兰法",
    "kind": "marker",
    "front": "ShariaLaw.jpg",
    "back": "ShariaLaw.jpg",
    "x": 552,
    "y": 1585,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Libya",
     "nearest_distance": 438.5
    },
    "dup": 1
   },
   {
    "name": "Chinese Army",
    "nameZh": "中国军队",
    "kind": "unit",
    "front": "Chinese-Front.jpg",
    "back": "Chinese-Back.jpg",
    "x": 3209,
    "y": 892,
    "loc": {
     "type": "space",
     "path": "PARTHIAN",
     "index": 7,
     "space": "Kushiññe",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Islam",
    "nameZh": "伊斯兰标记",
    "kind": "marker",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1352,
    "y": 1448,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Upper Egypt",
     "nearest_distance": 231.0
    },
    "dup": 1
   },
   {
    "name": "Nubian Army",
    "nameZh": "努比亚军队",
    "kind": "unit",
    "front": "Nubian-Front.jpg",
    "back": "Nubian-Back.jpg",
    "x": 1198,
    "y": 1601,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Nobatia",
     "nearest_distance": 119.0
    },
    "dup": 1
   },
   {
    "name": "Damascus",
    "nameZh": "基督教大马士革",
    "kind": "marker",
    "front": "Damascus-Front.jpg",
    "back": "Damascus-Back.jpg",
    "x": 1651,
    "y": 1060,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Vaspurakan",
     "nearest_distance": 120.6
    },
    "dup": 1
   },
   {
    "name": "Axum Army",
    "nameZh": "阿克苏姆军队",
    "kind": "unit",
    "front": "Axum-Front.jpg",
    "back": "Axum-Back.jpg",
    "x": 1363,
    "y": 1824,
    "loc": {
     "type": "space",
     "path": "AFRICA",
     "index": 5,
     "space": "Adulis",
     "distance": 50.5,
     "space_coord_status": "estimated"
    },
    "dup": 1
   },
   {
    "name": "Byzantine 3G Army",
    "nameZh": "拜占庭驻军",
    "kind": "unit",
    "front": "Byzantine-3G-Front.jpg",
    "back": "Byzantine-3G-Back.jpg",
    "x": 1123,
    "y": 1398,
    "loc": {
     "type": "space",
     "path": "AFRICA",
     "index": 1,
     "space": "Upper Egypt",
     "distance": 72.0,
     "space_coord_status": "estimated"
    },
    "dup": 1
   },
   {
    "name": "Armenia Army",
    "nameZh": "亚美尼亚军队",
    "kind": "unit",
    "front": "Armenian-Front.jpg",
    "back": "Armenian-Back.jpg",
    "x": 1763,
    "y": 996,
    "loc": {
     "type": "space",
     "path": "CAUCASUS",
     "index": 2,
     "space": "Vaspurakan",
     "distance": 22.0,
     "space_coord_status": "estimated"
    },
    "dup": 2
   },
   {
    "name": "East AP",
    "nameZh": "东 AP",
    "kind": "marker",
    "front": "EastAP-Front.jpg",
    "back": "EastAP-Back.jpg",
    "x": 338,
    "y": 1836,
    "loc": {
     "type": "zone",
     "zone": "East AP Track",
     "nearest_space": "Makuria",
     "nearest_distance": 646.5
    },
    "dup": 1
   },
   {
    "name": "Pratihara Army",
    "nameZh": "普拉提哈拉军队",
    "kind": "unit",
    "front": "Pratihara-Front.jpg",
    "back": "Pratihara-Back.jpg",
    "x": 2731,
    "y": 1627,
    "loc": {
     "type": "space",
     "path": "INDIA",
     "index": 4,
     "space": "Sindh",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Socotra",
    "nameZh": "索科特拉",
    "kind": "marker",
    "front": "Socotra-AfPath-Front.jpg",
    "back": "Socotra-AfPath-Back.jpg",
    "x": 2237,
    "y": 1774,
    "loc": {
     "type": "zone",
     "zone": "Socotra",
     "nearest_space": "Yezd",
     "nearest_distance": 346.8
    },
    "dup": 1
   },
   {
    "name": "Persian Army",
    "nameZh": "波斯军队",
    "kind": "unit",
    "front": "Persian-Front.jpg",
    "back": "Persian-Back.jpg",
    "x": 2028,
    "y": 1369,
    "loc": {
     "type": "space",
     "path": "INDIA",
     "index": 1,
     "space": "Khuzestan",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Cyprus",
    "nameZh": "塞浦路斯",
    "kind": "marker",
    "front": "Cyprus-Greek-Front.jpg",
    "back": "Cyprus-Greek-Back.jpg",
    "x": 1121,
    "y": 912,
    "loc": {
     "type": "zone",
     "zone": "Cyprus",
     "nearest_space": "Anatolia",
     "nearest_distance": 224.6
    },
    "dup": 1
   },
   {
    "name": "Khazar Army",
    "nameZh": "可萨军队",
    "kind": "unit",
    "front": "Khazar-Front.jpg",
    "back": "Khazar-Back.jpg",
    "x": 1993,
    "y": 600,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Balanjar",
     "nearest_distance": 105.0
    },
    "dup": 1
   },
   {
    "name": "Persian Immortals",
    "nameZh": "波斯永生军",
    "kind": "marker",
    "front": "PersianImmortals-Front.jpg",
    "back": "PersianImmortals-Back.jpg",
    "x": 1611,
    "y": 242,
    "loc": {
     "type": "zone",
     "zone": "Blessings",
     "nearest_space": "Constantinople",
     "nearest_distance": 488.0
    },
    "dup": 1
   },
   {
    "name": "Persian Shah",
    "nameZh": "波斯沙阿",
    "kind": "marker",
    "front": "PersianShah-Front.jpg",
    "back": "PersianShah-Back.jpg",
    "x": 338,
    "y": 1312,
    "loc": {
     "type": "zone",
     "zone": "East AP Track",
     "nearest_space": "Sufetula",
     "nearest_distance": 371.9
    },
    "dup": 1
   },
   {
    "name": "Ka'aba Marker",
    "nameZh": "克尔白棋子",
    "kind": "marker",
    "front": "KhaabarMarker-8-Front.jpg",
    "back": "KhaabarMarker-8-Front.jpg",
    "x": 2713,
    "y": 291,
    "loc": {
     "type": "zone",
     "zone": "Units Out Of Play",
     "nearest_space": "Transoxiana",
     "nearest_distance": 491.3
    },
    "dup": 1
   },
   {
    "name": "Persian Last Stand",
    "nameZh": "波斯背水一战",
    "kind": "marker",
    "front": "PersianLastStand-Front.jpg",
    "back": "PersianLastStand-Back.jpg",
    "x": 345,
    "y": 800,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Carthage",
     "nearest_distance": 256.4
    },
    "dup": 1
   },
   {
    "name": "West AP",
    "nameZh": "西 AP",
    "kind": "marker",
    "front": "WestAP-Front.jpg",
    "back": "WestAP-Back.jpg",
    "x": 110,
    "y": 1829,
    "loc": {
     "type": "zone",
     "zone": "West AP Track",
     "nearest_space": "Makuria",
     "nearest_distance": 870.8
    },
    "dup": 1
   },
   {
    "name": "Refugees - Manichees",
    "nameZh": "摩尼教徒难民",
    "kind": "marker",
    "front": "Refugees-Manichees-Front.jpg",
    "back": "Refugees-Manichees-Back.jpg",
    "x": 2056,
    "y": 1062,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Ctesiphon",
     "nearest_distance": 134.4
    },
    "dup": 1
   },
   {
    "name": "Islam",
    "nameZh": "伊斯兰标记",
    "kind": "marker",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1814,
    "y": 1449,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Khuzestan",
     "nearest_distance": 228.5
    },
    "dup": 1
   },
   {
    "name": "Castle 4",
    "nameZh": "大城堡",
    "kind": "unit",
    "front": "Castle-4-Front.jpg",
    "back": "Castle-4-Back.jpg",
    "x": 516,
    "y": 609,
    "loc": {
     "type": "space",
     "path": "MED",
     "index": 4,
     "space": "Carthage",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Byzantine 3G Army",
    "nameZh": "拜占庭驻军",
    "kind": "unit",
    "front": "Byzantine-3G-Front.jpg",
    "back": "Byzantine-3G-Back.jpg",
    "x": 1763,
    "y": 1203,
    "loc": {
     "type": "space",
     "path": "CAUCASUS",
     "index": 1,
     "space": "Nisibis",
     "distance": 12.1,
     "space_coord_status": "estimated"
    },
    "dup": 1
   },
   {
    "name": "Byzantine Capital",
    "nameZh": "拜占庭首都",
    "kind": "unit",
    "front": "ByzantineCapital-Front.jpg",
    "back": "ByzantineCapital-Back.jpg",
    "x": 1324,
    "y": 553,
    "loc": {
     "type": "space",
     "path": "GREEK",
     "index": 5,
     "space": "Constantinople",
     "distance": 89.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Byzantine Religion",
    "nameZh": "拜占庭宗教",
    "kind": "marker",
    "front": "ByzantineReligion-Front.jpg",
    "back": "ByzantineReligion-Back.jpg",
    "x": 1680,
    "y": 487,
    "loc": {
     "type": "zone",
     "zone": "Byzantine Religion",
     "nearest_space": "Armenia",
     "nearest_distance": 379.4
    },
    "dup": 1
   },
   {
    "name": "Castle 3",
    "nameZh": "小城堡",
    "kind": "unit",
    "front": "Castle-3-Front.jpg",
    "back": "Castle-3-Back.jpg",
    "x": 1104,
    "y": 1185,
    "loc": {
     "type": "space",
     "path": "MED",
     "index": 1,
     "space": "Alexandria",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Mecca",
    "nameZh": "麦加",
    "kind": "marker",
    "front": "Mecca-Front.jpg",
    "back": "Mecca-Back.jpg",
    "x": 1555,
    "y": 1465,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Damascus",
     "nearest_distance": 312.0
    },
    "dup": 1
   },
   {
    "name": "Tibet",
    "nameZh": "吐蕃",
    "kind": "marker",
    "front": "Tibet-Buddhist-Front.jpg",
    "back": "Tibet-Buddhist-Back.jpg",
    "x": 3081,
    "y": 1195,
    "loc": {
     "type": "zone",
     "zone": "Tibetan Empire",
     "nearest_space": "Kushiññe",
     "nearest_distance": 328.9
    },
    "dup": 1
   },
   {
    "name": "Greek Fleet",
    "nameZh": "希腊舰队",
    "kind": "marker",
    "front": "GreekFleet-Front.jpg",
    "back": "GreekFleet-Back.jpg",
    "x": 1611,
    "y": 242,
    "loc": {
     "type": "zone",
     "zone": "Blessings",
     "nearest_space": "Constantinople",
     "nearest_distance": 488.0
    },
    "dup": 1
   },
   {
    "name": "Islam",
    "nameZh": "伊斯兰标记",
    "kind": "marker",
    "front": "Islam-Front.jpg",
    "back": "Islam-Back.jpg",
    "x": 1356,
    "y": 1331,
    "loc": {
     "type": "zone",
     "zone": "First Jihad Map",
     "nearest_space": "Jerusalem",
     "nearest_distance": 243.1
    },
    "dup": 1
   },
   {
    "name": "Sogdian Army",
    "nameZh": "索格迪军队",
    "kind": "unit",
    "front": "Sogdian-Front.jpg",
    "back": "Sogdian-Back.jpg",
    "x": 2856,
    "y": 761,
    "loc": {
     "type": "space",
     "path": "PARTHIAN",
     "index": 5,
     "space": "Transoxiana",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Bulgars",
    "nameZh": "保加利亚",
    "kind": "marker",
    "front": "Bulgars-Front.jpg",
    "back": "Bulgars-Back.jpg",
    "x": 1230,
    "y": 328,
    "loc": {
     "type": "zone",
     "zone": "Bulgar Khanate",
     "nearest_space": "Constantinople",
     "nearest_distance": 225.1
    },
    "dup": 1
   },
   {
    "name": "Byzantine Army",
    "nameZh": "拜占庭军队",
    "kind": "unit",
    "front": "Byzantine-Front.jpg",
    "back": "Byzantine-Back.jpg",
    "x": 1556,
    "y": 1153,
    "loc": {
     "type": "space",
     "path": "GREEK",
     "index": 1,
     "space": "Damascus",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Castle 4",
    "nameZh": "大城堡",
    "kind": "unit",
    "front": "Castle-4-Front.jpg",
    "back": "Castle-4-Back.jpg",
    "x": 1235,
    "y": 553,
    "loc": {
     "type": "space",
     "path": "GREEK",
     "index": 5,
     "space": "Constantinople",
     "distance": 0.0,
     "space_coord_status": "anchored"
    },
    "dup": 1
   },
   {
    "name": "Berber Army",
    "nameZh": "柏柏尔军队",
    "kind": "marker",
    "front": "Berber-Front.jpg",
    "back": "Berber-Back.jpg",
    "x": 152,
    "y": 175,
    "loc": {
     "type": "zone",
     "zone": "Berber Revolt Status",
     "nearest_space": "Hispania",
     "nearest_distance": 231.2
    },
    "dup": 1
   }
  ],
  "count": 54,
  "onMap": 23,
  "meta": {
   "source": "Advanced_Setup.vsav（XOR 0xc5 解码，与 Basic 的 0x6f 不同）",
   "decoded_text": "_work/归档_中间数据/Advanced_Setup_savedGame_decoded.txt",
   "physical_counters": 54,
   "mapping_method": "最近路径格心（取 center_xy，缺则 center_xy_estimate），阈值 95px；超出则归入 Zone bbox",
   "mapping_confidence": "推定：27 个路径格心为目测 estimate（±25–50px），逐条记录 distance 供复核",
   "note": "本文件只给「开局哪枚算子在哪块土地/盒子」，不做规则判断；与辅助卡甲四对照见 cross_check_against_aide",
   "xor_key": "0xc5"
  },
  "pending": [
   "Vaspurakan 的 Armenian Army 在 VASSAL 初设里同坐标重复出现 2 枚（id 不同、同 stack），辅助卡甲四只列 1 枚；引擎按 1 枚处理，重复现象本身待核",
   "穆贾希丁开局位置：辅助卡甲四作「大马士革（部落面）」，与 VASSAL 坐标（1651,1152，紧邻大马士革守军）一致；但规则书 [17.4] 说穆贾希丁平时在卡斯巴盒，两者取舍按设置卡执行，规则依据待核",
   "柏柏尔军队宗教恒按「天主教」是既有推定（叛乱前状态待核；[8.5.3] 两栖限制已按 2026-11-10 裁决实现：柏柏尔不支持两栖，除非蒙努扎叛变转天主教）",
   "菲特纳（F）只清玫瑰图命中、其余命中修正项仍累加（既有口径，待核）",
   "蛮族接收贸易 AP 只能整备的限制未强制（[21.4] 待核）",
   "IF_LAND 土地→路径格号已逐项核对（6/6 命中 board_paths.json：ALEXANDRIA=MED-1 / ANATOLIA=GREEK-4 / CARTHAGE=MED-4 / JERUSALEM=GREEK-2 / SINDH=INDIA-4 / YEZD=INDIA-2）；「(IF X)」按「X 已皈依伊斯兰」判读仍属规则读法，不作硬编码参数"
  ]
 },
 "TRACKS": {
  "skill_tracks": {
   "west_ap_track": {
    "name": "West AP Track（西方技能/AP 轨，WEST 列）",
    "vassal_zone": "West AP Track",
    "square_grid": {
     "x0": 110.0,
     "y0": 1184.0,
     "dx": 127.0,
     "dy": 129.0
    },
    "printed_labels": [
     "Skill Track",
     "WEST / Great King Save Limit: 6 AP",
     "EAST",
     "数字 7 6 5 4 3 2 1 0"
    ],
    "grid_center_formula": "(x, y) = (x0 + i*dx, y0 + j*dy)，i、j 为整数",
    "cells": [
     {
      "label": "7",
      "center_xy": [
       109,
       926
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "6",
      "center_xy": [
       109,
       1054
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "5",
      "center_xy": [
       109,
       1183
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "4",
      "center_xy": [
       109,
       1312
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "3",
      "center_xy": [
       109,
       1441
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "2",
      "center_xy": [
       109,
       1570
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "1",
      "center_xy": [
       109,
       1699
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "0（零格）",
      "center_xy": [
       109,
       1827
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     }
    ],
    "source": "coordinates.json square_grids / tracks_track_boxes；版图裁切核图（见各 cell.source）；规则书-中文.md [6.3]/[11.1]/[13.1]；辅助卡-中文.md 甲四/乙卡二 游戏设置",
    "note": "印刷表格 3 列：WEST 列（灰紫，顶格印『WEST / Great King Save Limit: 6 AP』）、中间数字列（7–0）、EAST 列（橙）。WEST 列 = West AP Track Zone（bbox x 45–173）；中间数字列为共享刻度；EAST 列 = East AP Track Zone（x 274–403）。"
   },
   "east_ap_track": {
    "name": "East AP Track（东方技能/AP 轨，EAST 列）",
    "vassal_zone": "East AP Track",
    "square_grid": {
     "x0": 210.0,
     "y0": 1181.0,
     "dx": 128.0,
     "dy": 131.0
    },
    "printed_labels": [
     "EAST",
     "数字 7 6 5 4 3 2 1 0"
    ],
    "grid_center_formula": "(x, y) = (x0 + i*dx, y0 + j*dy)，i、j 为整数",
    "cells": [
     {
      "label": "7",
      "center_xy": [
       337,
       926
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "6",
      "center_xy": [
       337,
       1054
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "5",
      "center_xy": [
       337,
       1183
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "4",
      "center_xy": [
       337,
       1312
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "3",
      "center_xy": [
       337,
       1441
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "2",
      "center_xy": [
       337,
       1570
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "1",
      "center_xy": [
       337,
       1699
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     },
     {
      "label": "0（零格）",
      "center_xy": [
       337,
       1827
      ],
      "center_xy_source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。"
     }
    ],
    "source": "coordinates.json square_grids / tracks_track_boxes；版图裁切核图（见各 cell.source）；规则书-中文.md [6.3]/[11.1]/[13.1]；辅助卡-中文.md 甲四/乙卡二 游戏设置",
    "note": "与 West 轨共用同一印刷表格；EAST 列中心 x=338（=210+1×128）。注意 East dy=131 与 West dy=129 差 2px，同一印刷行在两轨公式下 y 最多差 7px，素材差异并列记录不裁定。"
   }
  },
  "minor_power_tracks": {
   "bulgar_khanate": {
    "name": "BULGAR KHANATE（保加利亚汗国轨道，影响希腊路径）",
    "vassal_zone": "Bulgar Khanate",
    "square_grid": {
     "x0": 1088.0,
     "y0": 189.0,
     "dx": 142.0,
     "dy": 139.0
    },
    "printed_labels": [
     "BULGAR KHANATE",
     "Pay 1 or 2 AP to move",
     "Affects Greek Path",
     "+1 hit",
     "+0 hits",
     "−1 hit"
    ],
    "grid_center_formula": "(x, y) = (x0 + i*dx, y0 + j*dy)，i、j 为整数",
    "cells": [
     {
      "label": "+1 hit（绿）",
      "center_xy": [
       1088,
       328
      ],
      "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     },
     {
      "label": "+0 hits（白）",
      "center_xy": [
       1230,
       328
      ],
      "center_xy_source": "setup_basic.json 开局算子精确坐标（已验证落在 SquareGrid 整数倍上）",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     },
     {
      "label": "−1 hit（红）",
      "center_xy": [
       1372,
       328
      ],
      "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     }
    ],
    "source": "coordinates.json square_grids / tracks_track_boxes；版图裁切核图（见各 cell.source）；规则书-中文.md [6.3]/[11.1]/[13.1]；辅助卡-中文.md 甲四/乙卡二 游戏设置",
    "note": "横向三格：绿『+1 hit』/ 白『+0 hits』/ 红『−1 hit』；标题『BULGAR KHANATE / Pay 1 or 2 AP to move / Affects Greek Path』。Bulgars 算子 (1230,328) 落在 +0 格（辅助卡甲四/乙卡二：温顺面、+0 格）。"
   },
   "cyprus": {
    "name": "CYPRUS（塞浦路斯轨道，影响希腊或地中海路径）",
    "vassal_zone": "Cyprus",
    "square_grid": {
     "x0": 841.0,
     "y0": 770.0,
     "dx": 140.0,
     "dy": 142.0
    },
    "printed_labels": [
     "CYPRUS",
     "(Roll 6 to move)",
     "Affects Greek or Med Path",
     "+1 hit",
     "+0 hits",
     "−1 hit",
     "Battle Only",
     "Battle and Raid",
     "Battle, Raid and Landing",
     "3 AP to cross",
     "2 AP to cross",
     "1 AP to cross",
     "Events move Cyprus Left only when Muslim Navy active"
    ],
    "grid_center_formula": "(x, y) = (x0 + i*dx, y0 + j*dy)，i、j 为整数",
    "cells": [
     {
      "label": "+1 hit / Battle Only / 3 AP to cross（绿）",
      "center_xy": [
       841,
       912
      ],
      "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     },
     {
      "label": "+0 hits / Battle and Raid / 2 AP to cross（白）",
      "center_xy": [
       981,
       912
      ],
      "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     },
     {
      "label": "−1 hit / Battle, Raid and Landing / 1 AP to cross（红）",
      "center_xy": [
       1121,
       912
      ],
      "center_xy_source": "setup_basic.json 开局算子精确坐标（已验证落在 SquareGrid 整数倍上）",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     }
    ],
    "source": "coordinates.json square_grids / tracks_track_boxes；版图裁切核图（见各 cell.source）；规则书-中文.md [6.3]/[11.1]/[13.1]；辅助卡-中文.md 甲四/乙卡二 游戏设置",
    "note": "横向三格 + 下方一行 AP 费用：『+1 hit / Battle Only / 3 AP to cross』、『+0 hits / Battle and Raid / 2 AP to cross』、『−1 hit / Battle, Raid and Landing / 1 AP to cross』；标题『CYPRUS (Roll 6 to move) / Affects Greek or Med Path』；底注『Events move Cyprus Left only when Muslim Navy active』。Cyprus 算子 (1121,912) 落在最右格（辅助卡甲四/裁决表 C 作 −1 格；乙卡二作 ○ 格，冲突并列记录）。"
   },
   "tibetan_empire": {
    "name": "TIBETAN EMPIRE（吐蕃帝国轨道，影响帕提亚路径）",
    "vassal_zone": "Tibetan Empire",
    "square_grid": {
     "x0": 2940.0,
     "y0": 1056.0,
     "dx": 141.0,
     "dy": 139.0
    },
    "printed_labels": [
     "TIBETAN EMPIRE",
     "Pay 1 or 2 AP to move",
     "Affects Parthian Path",
     "+1 hit",
     "+0 hits",
     "−1 hit",
     "Always costs 1 AP to move if Player controls Manichees"
    ],
    "grid_center_formula": "(x, y) = (x0 + i*dx, y0 + j*dy)，i、j 为整数",
    "cells": [
     {
      "label": "+1 hit（绿）",
      "center_xy": [
       2940,
       1195
      ],
      "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     },
     {
      "label": "+0 hits（白）",
      "center_xy": [
       3081,
       1195
      ],
      "center_xy_source": "setup_basic.json 开局算子精确坐标（已验证落在 SquareGrid 整数倍上）",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     },
     {
      "label": "−1 hit（红）",
      "center_xy": [
       3222,
       1195
      ],
      "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     }
    ],
    "source": "coordinates.json square_grids / tracks_track_boxes；版图裁切核图（见各 cell.source）；规则书-中文.md [6.3]/[11.1]/[13.1]；辅助卡-中文.md 甲四/乙卡二 游戏设置",
    "note": "横向三格：绿『+1 hit』/ 白『+0 hits』/ 红『−1 hit』；标题『TIBETAN EMPIRE / Pay 1 or 2 AP to move / Affects Parthian Path』；下方注释『Always costs 1 AP to move if Player controls Manichees』。Tibet 算子 (3081,1195) 落在 +0 格。"
   },
   "socotra": {
    "name": "SOCOTRA（索科特拉轨道，影响非洲或印度路径）",
    "vassal_zone": "Socotra",
    "square_grid": {
     "x0": 2099.0,
     "y0": 1635.0,
     "dx": 138.0,
     "dy": 139.0
    },
    "printed_labels": [
     "SOCOTRA",
     "(Roll 6 to move)",
     "Affects African or Indian Path",
     "+1 hit",
     "+0 hits",
     "−1 hit",
     "No Trade",
     "1 AP Trade",
     "Unlimited Trade",
     "+1 DRM if Parsees controlled"
    ],
    "grid_center_formula": "(x, y) = (x0 + i*dx, y0 + j*dy)，i、j 为整数",
    "cells": [
     {
      "label": "+1 hit / No Trade（绿）",
      "center_xy": [
       2099,
       1774
      ],
      "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     },
     {
      "label": "+0 hits / 1 AP Trade（白）",
      "center_xy": [
       2237,
       1774
      ],
      "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     },
     {
      "label": "−1 hit / Unlimited Trade（红）",
      "center_xy": [
       2375,
       1774
      ],
      "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
      "pending": [
       "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
      ]
     }
    ],
    "source": "coordinates.json square_grids / tracks_track_boxes；版图裁切核图（见各 cell.source）；规则书-中文.md [6.3]/[11.1]/[13.1]；辅助卡-中文.md 甲四/乙卡二 游戏设置",
    "note": "横向三格：绿『+1 hit / No Trade』、白『+0 hits / 1 AP Trade』、红『−1 hit / Unlimited Trade』；标题『SOCOTRA (Roll 6 to move) / Affects African or Indian Path』；底注『+1 DRM if Parsees controlled』（下一行被裁，待核）。本轨在基础开局 38 枚算子中无任何命中（SquareGrid 验证 hits=0），与辅助卡乙卡二『Socotra 置于 0 格』不一致，并列记录不裁定。"
   }
  },
  "byzantine_religion": {
   "name": "BYZANTINE RELIGION（拜占庭宗教盒）",
   "vassal_zone": "Byzantine Religion",
   "square_grid": {
    "x0": 1537.0,
    "y0": 345.0,
    "dx": 143.0,
    "dy": 142.0
   },
   "printed_labels": [
    "BYZANTINE RELIGION",
    "Catholic",
    "Orthodox",
    "Monophysite"
   ],
   "grid_center_formula": "(x, y) = (x0 + i*dx, y0 + j*dy)，i、j 为整数",
   "cells": [
    {
     "label": "Catholic（黄）",
     "center_xy": [
      1537,
      487
     ],
     "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
     "pending": [
      "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
     ]
    },
    {
     "label": "Orthodox（紫）",
     "center_xy": [
      1680,
      487
     ],
     "center_xy_source": "setup_basic.json 开局算子精确坐标（已验证落在 SquareGrid 整数倍上）",
     "pending": [
      "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
     ]
    },
    {
     "label": "Monophysite（橙）",
     "center_xy": [
      1823,
      487
     ],
     "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
     "pending": [
      "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
     ]
    }
   ],
   "source": "coordinates.json square_grids / tracks_track_boxes；版图裁切核图（见各 cell.source）；规则书-中文.md [6.3]/[11.1]/[13.1]；辅助卡-中文.md 甲四/乙卡二 游戏设置",
   "note": "横向三格：黄『Catholic』/ 紫『Orthodox』/ 橙『Monophysite』。Byzantine Religion 算子 (1680,487) 落在 Orthodox（东正教）格（辅助卡甲四/乙卡二：非分裂面、正教格）。"
  },
  "blessings": {
   "name": "BLESSINGS（神佑盒）",
   "vassal_zone": "Blessings",
   "square_grid": {
    "x0": 1471.0,
    "y0": 103.0,
    "dx": 140.0,
    "dy": 139.0
   },
   "printed_labels": [
    "BLESSINGS",
    "Available",
    "Used"
   ],
   "grid_center_formula": "(x, y) = (x0 + i*dx, y0 + j*dy)，i、j 为整数",
   "cells": [
    {
     "label": "Available（白）",
     "center_xy": [
      1611,
      242
     ],
     "center_xy_source": "setup_basic.json 开局算子精确坐标（已验证落在 SquareGrid 整数倍上）",
     "pending": [
      "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
     ]
    },
    {
     "label": "Used（深灰）",
     "center_xy": [
      1751,
      242
     ],
     "center_xy_source": "由 coordinates.json SquareGrid (x0+i*dx, y0+j*dy) + 已确认开局算子锚点推算；非裁切核图读数，待核",
     "pending": [
      "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
     ]
    }
   ],
   "source": "coordinates.json square_grids / tracks_track_boxes；版图裁切核图（见各 cell.source）；规则书-中文.md [6.3]/[11.1]/[13.1]；辅助卡-中文.md 甲四/乙卡二 游戏设置",
   "note": "两格：白『Available』/ 深灰『Used』。Icons、Persian Immortals、Greek Fleet 三枚算子同坐标 (1611,242) 落在 Available 格（辅助卡甲四/乙卡二：圣像、希腊舰队 +1 面、波斯永生军 +2 面置于可用神佑盒）。"
  },
  "berber_revolt_status": {
   "name": "Berber Revolt Status（柏柏尔叛乱状态盒）",
   "vassal_zone": "Berber Revolt Status",
   "square_grid": {
    "x0": 152.0,
    "y0": 16.0,
    "dx": 156.0,
    "dy": 159.0
   },
   "printed_labels": [
    "Berber Revolt Status Box"
   ],
   "grid_center_formula": "(x, y) = (x0 + i*dx, y0 + j*dy)，i、j 为整数",
   "cells": [
    {
     "label": "Berber Revolt Status Box",
     "center_xy": [
      152,
      175
     ],
     "center_xy_source": "setup_basic.json 开局算子精确坐标（已验证落在 SquareGrid 整数倍上）",
     "pending": [
      "center_xy 由 SquareGrid 公式与已确认开局锚点推算，未逐格读印刷格心，待核"
     ]
    }
   ],
   "source": "coordinates.json square_grids / tracks_track_boxes；版图裁切核图（见各 cell.source）；规则书-中文.md [6.3]/[11.1]/[13.1]；辅助卡-中文.md 甲四/乙卡二 游戏设置",
   "note": "绿框矩形单格盒，印『Berber Revolt Status Box』。Berber Army 算子 (152,175) 落在盒内。"
  },
  "tables": {
   "note": "版图上印刷的数据表格（非路径格、非放置轨），仅客观记录标题与可读内容；逐格数值未全量转录，标待核",
   "skill_track_number_column": {
    "title": "Skill Track 中间数字列",
    "content": "7（深灰底白字）、6、5、4、3、2、1、0；WEST 顶格印『WEST / Great King Save Limit: 6 AP』，EAST 顶格印『EAST』",
    "source": "裁切 c10_ap_upper (20,850)-(430,1400)×2.5、c10_ap_lower (20,1350)-(430,1900)×2.5",
    "pending": [
     "逐格中心坐标与技能值 3–7 的对应未单独核图，待核"
    ]
   },
   "dar_al_islam_table": {
    "title": "Dar-al-Islam Table (18.0)",
    "content": "红数 20 ICONS / BAQT、19 Mardaite move、18 Parsees move、17 Manichees move、16 Zabulistan*、15 Zabulistan*、14 ICONS / BAQT、13 Mardaite move、12 Manichees move …（11–2 未逐行转录）",
    "source": "裁切 b9_sw (0,1100)-(800,1750)×2、b3_wmid (0,550)-(800,1170)×2",
    "pending": [
     "红数 11–2 各行及绿数结果未全量核读，待核",
     "进阶 [18.0] 本期中文规则书未译，含义待核"
    ]
   },
   "rulership_table": {
    "title": "Rulership Table (11.2)",
    "content": "左列红数 13+、12、11、10、9、8、7、6 …，右列绿数（对应新统治者技能值）；规则书 [11.2] 例『红 7 → 绿 6』",
    "source": "裁切 b9_sw (0,1100)-(800,1750)×2、b3_wmid (0,550)-(800,1170)×2",
    "pending": [
     "逐格绿数与 13+ 以下各行未全量核读，待核"
    ]
   }
  },
  "verified_summary": {
   "cols": {
    "west": 109,
    "east": 337,
    "numbers": 222
   },
   "rows": {
    "7": 926,
    "6": 1054,
    "5": 1183,
    "4": 1312,
    "3": 1441,
    "2": 1570,
    "1": 1699,
    "0": 1827
   },
   "note": "技能轨为 3 列 × 8 行的一张印刷表；WEST / EAST 两列共用同一组行中心 y（横线贯穿三列）。统治者标记按 rulers.west/east 放 west/east 列对应技能值行；AP 标记按 ap.west/east 放同列对应数值行（初值 0 → 最底行，与 VASSAL 初设落点一致）。进阶另有 ap.AFRICA / ap.CAUCASUS 两个数值池，辅助卡明文只有东西两枚 AP 标记，故不摆额外物理标记。",
   "source": "2026-11-09 核图：1:1 原版图左侧技能轨区 x=20..430,y=800..1970 暗像素行/列投影，印刷横线 y=861,990,1118,1247,1376,1505,1634,1763,1891；竖线 x=46,172,273,401；相邻横线中点为行中心。核对图 _work/tmp/verify_076/track_check.png（ViewImage 实读），并与 VASSAL 初设 Emperor(110,1055)/Shah(338,1312)/West AP(110,1829)/East AP(338,1836) 及辅助卡明文「皇帝 6 / 沙阿 4 / 东西 AP 零」交叉验证一致。",
   "verified_at": "2026-11-09"
  }
 },
 "HOLDING_BOXES": [
  {
   "id": "BERBER_REVOLT_STATUS_BOX",
   "label_en": "Berber Revolt Status Box",
   "label_zh": "柏柏尔叛乱状态盒",
   "shape": "绿框矩形专用放置格",
   "printed_text": "Berber Revolt Status Box",
   "center_xy": [
    152,
    175
   ],
   "center_xy_estimate_note": "精确：Berber Army 算子锚点 + coordinates.json Zone bbox (73,93)-(232,255)",
   "source": "裁切 c11_berber (30,50)-(700,500)×2；coordinates.json zones『Berber Revolt Status』；辅助卡甲四 游戏设置",
   "pending": []
  },
  {
   "id": "MUSLIM_NAVY_STATUS_BOX",
   "label_en": "Muslim Navy Status Box",
   "label_zh": "穆斯林海军状态盒",
   "shape": "蓝框矩形专用放置格",
   "printed_text": "Muslim Navy Status Box",
   "center_xy": null,
   "center_xy_estimate_note": "目测约 (561,470)±40，待核；Muslim Navy 算子 (561,398) 在盒内偏上",
   "source": "裁切 c11_berber (30,50)-(700,500)×2、b1_nw (0,0)-(800,620)×2；setup_basic.json『Muslim Navy』",
   "pending": [
    "center_xy 留空待核：目测不足以 100% 确认",
    "辅助卡甲四/乙卡二对本盒起始面有基础/进阶差异，分别适用不裁定"
   ]
  },
  {
   "id": "UNITS_OUT_OF_PLAY_BOX",
   "label_en": "UNITS OUT OF PLAY BOX",
   "label_zh": "未上场/退出游戏单位盒",
   "shape": "米白底黑细框大矩形专用放置格（内部空白、无小格、无数字）",
   "printed_text": "UNITS OUT OF PLAY BOX",
   "center_xy": null,
   "center_xy_estimate_note": "目测中心约 (2583,320)±30，待核；coordinates.json Zone bbox (2330,161)-(2836,480)",
   "source": "裁切 e2_outofplay (2300,130)-(2900,520)×2；coordinates.json zones『Units Out Of Play』",
   "pending": [
    "center_xy 留空待核：未逐边核图",
    "辅助卡甲四『克尔白棋子置于未上场棋子盒』是否即本盒未确认，待核"
   ]
  },
  {
   "id": "JIHAD_STATUS_BOX",
   "label_en": "JIHAD Status Box",
   "label_zh": "圣战状态盒",
   "shape": "黑底白字矩形专用放置格",
   "printed_text": "JIHAD Status Box",
   "center_xy": null,
   "center_xy_estimate_note": "目测中心约 (1805,1650)±50，待核",
   "source": "裁切 c12_mecca (1350,1250)-(1950,1700)×2.5、e1_yellowbox (1400,1550)-(2000,1950)×2.5",
   "pending": [
    "center_xy 留空待核：两块裁切估算不一致",
    "进阶 [17.6] 圣战标记放置盒，本期中文规则书未译，含义待核"
   ]
  },
  {
   "id": "CASBAH",
   "label_en": "CASBAH",
   "label_zh": "卡斯巴（辅助卡甲四：Casbah，待核）",
   "shape": "黄框矩形专用放置格（浅蓝底、内层细黄双线框、黄色印刷字）",
   "printed_text": "CASBAH",
   "center_xy": null,
   "center_xy_estimate_note": "目测中心约 (1805,1790)±50，待核",
   "source": "裁切 e1_yellowbox (1400,1550)-(2000,1950)×2.5；辅助卡甲四 E 步骤『穆贾希丁标记移到 Casbah（卡斯巴，待核）』",
   "pending": [
    "center_xy 留空待核：目测不足以 100% 确认",
    "辅助卡甲四原文已标『待核』，中文名沿用其译法，不自行改译"
   ]
  },
  {
   "id": "ZABULISTAN_BOX",
   "label_en": "Zabulistan",
   "label_zh": "扎布里斯坦盒（规则书 [14.6.2]/[18.2]）",
   "shape": "灰底红框矩形专用放置格",
   "printed_text": "Zabulistan",
   "center_xy": null,
   "center_xy_estimate_note": "目测中心约 (2645,1250)±60，待核",
   "source": "裁切 b8_se (2200,1150)-(3200,1800)×2、b7_fareast (2400,550)-(3364,1250)×2；规则书-中文.md [14.6.2]",
   "pending": [
    "center_xy 留空待核：两块裁切估算不一致，未逐边核图"
   ]
  },
  {
   "id": "BLESSINGS_BOX",
   "label_en": "BLESSINGS Available / Used",
   "label_zh": "神佑盒",
   "shape": "灰标题条 + 两格（Available / Used）专用放置格",
   "printed_text": "BLESSINGS / Available / Used",
   "center_xy": [
    1611,
    242
   ],
   "center_xy_estimate_note": "精确：Icons / Persian Immortals / Greek Fleet 同坐标锚点；另见 tracks.blessings",
   "source": "裁切 c9_topboxes (1450,100)-(1950,600)×2、c7_caucasus (1400,150)-(2300,850)×2；coordinates.json zones『Blessings』",
   "pending": []
  },
  {
   "id": "BYZANTINE_RELIGION_BOX",
   "label_en": "BYZANTINE RELIGION",
   "label_zh": "拜占庭宗教盒",
   "shape": "棕标题条 + 三格（Catholic / Orthodox / Monophysite）专用放置格",
   "printed_text": "BYZANTINE RELIGION / Catholic / Orthodox / Monophysite",
   "center_xy": [
    1680,
    487
   ],
   "center_xy_estimate_note": "精确：Byzantine Religion 算子锚点；另见 tracks.byzantine_religion",
   "source": "裁切 c9_topboxes (1450,100)-(1950,600)×2、c7_caucasus (1400,150)-(2300,850)×2；coordinates.json zones『Byzantine Religion』",
   "pending": []
  },
  {
   "id": "MECCA_SPACE",
   "label_en": "MECCA",
   "label_zh": "麦加",
   "shape": "绿色大方格（黑色粗框、黑色六边形克尔白图案、白色大数字 2）",
   "printed_text": "MECCA / 2（黑色六边形内白字）",
   "center_xy": [
    1555,
    1465
   ],
   "center_xy_estimate_note": "精确：Mecca 算子锚点；六条彩色放射线由此出发（紫/蓝/棕/灰/黑/黄，对应六条路径）",
   "source": "裁切 c12_mecca (1350,1250)-(1950,1700)×2.5、b5_scenter (800,1100)-(1600,1720)×2；规则书-中文.md [2.1.5.1]/[2.1.5.4]",
   "pending": [
    "白色大数字『2』的含义（棕圈计分数字？虚弱麦加值？克尔白初始值？）未从素材确认，待核",
    "辅助卡『麦加盒中正面朝上放置 4 枚伊斯兰标记』：版图麦加格周围未见印刷的 4/6 个小方格阵列，4 枚 Islam 算子在 setup_basic.json 中散布于麦加周围连线区域而非印刷格，见顶层 cross_check"
   ]
  }
 ],
 "BOARD_IMAGE": {
  "file": "FirstJihadMap-65.JPG",
  "width": 3364,
  "height": 2194
 },
 "ZONES": [
  {
   "name": "West AP Track",
   "bbox": {
    "xmin": 45,
    "ymin": 861,
    "xmax": 173,
    "ymax": 1892
   }
  },
  {
   "name": "East AP Track",
   "bbox": {
    "xmin": 274,
    "ymin": 861,
    "xmax": 403,
    "ymax": 1896
   }
  },
  {
   "name": "Berber Revolt Status",
   "bbox": {
    "xmin": 73,
    "ymin": 93,
    "xmax": 232,
    "ymax": 255
   }
  },
  {
   "name": "Bulgar Khanate",
   "bbox": {
    "xmin": 1021,
    "ymin": 260,
    "xmax": 1439,
    "ymax": 398
   }
  },
  {
   "name": "Cyprus",
   "bbox": {
    "xmin": 772,
    "ymin": 843,
    "xmax": 1192,
    "ymax": 982
   }
  },
  {
   "name": "Byzantine Religion",
   "bbox": {
    "xmin": 1471,
    "ymin": 417,
    "xmax": 1891,
    "ymax": 556
   }
  },
  {
   "name": "Blessings",
   "bbox": {
    "xmin": 1543,
    "ymin": 173,
    "xmax": 1823,
    "ymax": 313
   }
  },
  {
   "name": "Units Out Of Play",
   "bbox": {
    "xmin": 2330,
    "ymin": 161,
    "xmax": 2836,
    "ymax": 480
   }
  },
  {
   "name": "Tibetan Empire",
   "bbox": {
    "xmin": 2872,
    "ymin": 1125,
    "xmax": 3290,
    "ymax": 1265
   }
  },
  {
   "name": "Socotra",
   "bbox": {
    "xmin": 2028,
    "ymin": 1706,
    "xmax": 2448,
    "ymax": 1846
   }
  },
  {
   "name": "First Jihad Map",
   "bbox": {
    "xmin": 0,
    "ymin": -6,
    "xmax": 3361,
    "ymax": 2198
   }
  }
 ],
 "PENDING": {
  "board": [
   "【坐标状态 · 2026-11-09 核图后】41 格全部由 1:1 版图裁切核图实测印刷格几何中心（矩形格＝竖边框列投影，圆形/椭圆格＝边框色掩膜 + 扫描线），coord_status 已无 estimated 项，界面不再显示「推定」角标；格心为实测值，仍非官方数值参数。见 _work/核图记录-20261109.md。",
   "【宗教】religion 留空待核：版图每格只印填充色不印宗教名，规则书 [10.1] 给出色↔宗教对照，可据印刷色推定但未逐格确认色名严格对应，按红线不填。",
   "【译名】Makuria / Nobatia / Alodia / Armenia / Aghvank / Knazaria 的中文名由用户 2026-11-29 指定音译（马库里亚 / 诺巴提亚 / 阿洛迪亚 / 亚美尼亚 / 阿格万 / 可萨里亚）；另有多处版图英文拼写与规则书/辅助卡用字差异（见 conflicts C5）。",
   "【印刷符号】已按规则书定案：绿方块＝绿框土地 [21.3]（叙利亚复仇触发格）；柱廊＝宗教腹地 [21.5]（拜占庭＝君士坦丁堡）；马＝军事腹地 [21.5]（波斯＝以斯法罕）；旗帜＝巴格特旗格 [16.3]；红火焰＝巴兰贾尔石脑油／本都贸易提醒 [21.4.3.1]。",
   "【棕圈数字】Damascus / Ctesiphon / Khuzestan / Upper Egypt / Nisibis 单格精裁确认版图未印米黄圈数字，其与规则书 [5.2]A 计分规则的关系待核；MECCA 黑色六边形内白色大数字『2』＝叙利亚强度 2（克尔白数 [17.2]/[17.3]）。",
   "【冲突】Carthage vs Cairo、Cyprus −1 格 vs ○ 格、伊斯兰标记 4/6 枚、Socotra 起始标记缺失、West/East AP 轨 dy 129/131、Rome 金/棕边框、版图尺寸 3361×2195 vs 3364×2194 —— 全部并列记录不裁定。",
   "【进阶】非洲路径格序按 F24 采用值 Upper Egypt→Nobatia→Makuria→Alodia→Adulis→Axum（2026-11-29 用户确认不变）；高加索路径格序按印刷旗格与 D-18 采用值；进阶 54 枚开局算子已逐枚抽取并 1:1 贴图。",
   "【专用格】未发现明显『星形框』印刷专用放置格（待核）；已确认黄框 CASBAH、黑框 JIHAD Status Box、UNITS OUT OF PLAY BOX、Muslim Navy / Berber Revolt Status Box、Zabulistan 盒、BLESSINGS、BYZANTINE RELIGION、MECCA；其中 5 个盒的 center_xy 因目测不足以 100% 确认而留空标待核。",
   "【表格】Dar-al-Islam Table (18.0) 红数 11–2 各行、Rulership Table (11.2) 绿数、Skill Track 逐格中心已转录并实测；进阶 [15.0]–[22.0] 中文全译且规则层已实装。",
   "2026-11-09 核图后（v0.7.8 收尾）：41 格全部由核图实测印刷格心回填，coord_status=\"estimated\" 归零（矩形格用竖边框列投影、圆形格用边框色掩膜 + 扫描线），41/41 均为实测值；见 _work/核图记录-20261109.md。"
  ],
  "conflicts": [
   {
    "id": "C1",
    "topic": "地中海路径大城堡起始土地",
    "variants": [
     "规则书-中文.md [7.4] 例『Carthage 有一座 4 强度大城堡』、[8.8.2]：迦太基 Carthage",
     "辅助卡-中文.md 甲四『四、游戏设置』：Carthage（迦太基）",
     "辅助卡-中文.md 乙卡二『卡二·游戏设置』：Cairo（开罗）"
    ],
    "board_observation": "版图印刷格为 Carthage；setup_basic.json 的 Castle 4 (516,609) 落在 Carthage 格内",
    "resolution": "不裁定；按辅助卡文首『版本口径裁决』（规则书 ＞ 辅助卡 v1.1 ＞ 基础卡）各自记录，供上桌时按裁决表取值"
   },
   {
    "id": "C2",
    "topic": "Cyprus 起始格标签",
    "variants": [
     "辅助卡-中文.md 甲四 / 文首裁决表 C：-1 格",
     "辅助卡-中文.md 乙卡二：○（零）格"
    ],
    "board_observation": "版图 CYPRUS 轨道最右格印『−1 hit / Battle, Raid and Landing / 1 AP to cross』；Cyprus 算子 (1121,912) 落在该格",
    "resolution": "不裁定；并列记录"
   },
   {
    "id": "C3",
    "topic": "伊斯兰标记数量（基础/进阶模式差异）",
    "variants": [
     "规则书-中文.md [2.2]/[16.1] 与辅助卡乙卡二：基础 4 枚",
     "辅助卡甲四（进阶设置）：6 枚"
    ],
    "board_observation": "setup_basic.json 基础开局含 4 枚 Islam 算子，坐标见 cross_check.islam_marker_positions",
    "resolution": "不裁定；属基础/进阶模式差异，分别适用（辅助卡文首裁决表 B）"
   },
   {
    "id": "C4",
    "topic": "Socotra 起始标记",
    "variants": [
     "辅助卡-中文.md 乙卡二『卡二·游戏设置』：Socotra『非洲路径』面置于 0 格",
     "辅助卡-中文.md 甲四：Socotra『非洲路径』面置于 +0 格",
     "setup_basic.json 基础开局 38 枚算子：未见 Socotra 标记"
    ],
    "board_observation": "SquareGrid 验证 Socotra 轨命中 0 个开局算子；SOCOTRA 轨道印刷三格完整",
    "resolution": "不裁定；素材间不一致并列记录"
   },
   {
    "id": "C5",
    "topic": "版图英文拼写 vs 规则书/辅助卡用字",
    "variants": [
     "版图 Nehavend｜规则书 尼哈文德 Nihavend",
     "版图 Esfahan｜规则书 以斯法罕 Isfahan",
     "版图 Seistan｜规则书 锡斯坦 Sistan；coordinates.json『锡斯坦 Sistan / 待核』",
     "版图 Yezd｜辅助卡 Yezd / Yazd（两版拼写不一，辅助卡已标待核）",
     "版图 Fergana Valley｜规则书 费尔干纳山谷",
     "版图 Mulasthana｜规则书 穆拉斯塔纳",
     "版图 Kushiññe｜辅助卡乙卡二 Kushinagar",
     "版图 Kannauj｜规则书 坎诺伊（中印度）",
     "版图 Knazaria｜辅助卡 Balanjar / 可萨（不同名）",
     "版图 Alodia｜辅助卡文本层 Noba.a（OCR 噪声，辅助卡已标待核）"
    ],
    "board_observation": "name_en 一律保留版图印刷原样拼写；name_zh 只取规则书/辅助卡明文",
    "resolution": "不裁定；并列记录"
   },
   {
    "id": "C6",
    "topic": "West / East AP 轨网格参数差异",
    "variants": [
     "coordinates.json West AP Track：x0=110, y0=1184, dx=127, dy=129",
     "coordinates.json East AP Track：x0=210, y0=1181, dx=128, dy=131"
    ],
    "board_observation": "版图 Skill Track 为单一印刷表格，WEST 与 EAST 列的数字行应上下对齐；两轨 dy 相差 2px，按公式推算同一数字行 y 最多差 7px（如『4』行 West 1313 / East 1312、『0』行 West 1829 / East 1836）",
    "resolution": "不裁定；VASSAL 网格参数与印刷表格的差异并列记录"
   },
   {
    "id": "C7",
    "topic": "Rome 印刷边框颜色",
    "variants": [
     "规则书-中文.md [2.1.1]：希腊路径以紫色土地边界标识",
     "版图 Rome 格：金/棕色标题条与边框，格内黄色填充、金色内框"
    ],
    "board_observation": "Rome 是唯一非圆形天涯海角的路径终点（[2.1.2.1]），印刷为方形且未印数字",
    "resolution": "不裁定；观察值并列记录"
   },
   {
    "id": "C8",
    "topic": "版图尺寸",
    "variants": [
     "coordinates.json：Zone『First Jihad Map』边界约 3361×2195",
     "PIL 实测图片 3364×2194"
    ],
    "board_observation": "沿用 coordinates.json 已记录的 3×1 像素差异",
    "resolution": "不裁定"
   },
   {
    "id": "C9",
    "topic": "Damascus / Ctesiphon / Khuzestan / Upper Egypt / Nisibis 未印米黄圈数字",
    "variants": [
     "规则书-中文.md [5.2]A『每个含伊斯兰标记的土地，有一个棕圈带数字』",
     "版图单格精裁：上述 5 格均未印米黄色圆圈数字，其余绝大多数土地格均印有"
    ],
    "board_observation": "d1_damascus / d2_ctesiphon / d4_khuzestan / d5_uppereg / d3_yellowbox 单格精裁确认未印",
    "resolution": "不裁定；客观记录『未印』，其与 [5.2]A 计分规则的关系待核"
   }
  ],
  "setup": [
   "每枚算子的当前正反面（face）：VASSAL 命令未给出可客观解码的 Flip 层状态，标待核；仅客观给出 front/back 贴图",
   "name_raw 中 /-1 与 /1 后缀在不同算子 / 不同 vsav 间变化（例：Muslim Navy 在 Basic_Setup 为 /-1、Advanced_Setup 为 /1），疑与算子正反面或状态有关，但未从素材确认语义，仅作线索不裁定",
   "算子所在『格位名称』：vsav 只给像素坐标，土地名需结合版图确认；见 coordinates.json",
   "stack_index 第三数值的 VASSAL 语义（堆叠序号/模板 id）未从素材确认，原样保留待核",
   "进阶开局的 54 枚算子未逐枚抽取（本任务只要求基础开局）"
  ],
  "coords": [
   "4 条基础路径的完整格位清单与逐格中心坐标：buildFile 未给路径土地名称/格位标签，需逐格读版图确认，本任务留空标待核",
   "命中与行动玫瑰图六边形的颜色↔路径逆时针读取顺序：cards.csv 只按卡面六边形边框颜色记录数值，未映射到路径",
   "各轨道 +1 / 0 / -1 与技能 3–7 各格的逐格中心坐标与格位标签：buildFile 仅提供 SquareGrid 参数，格位标签需读版图确认",
   "Socotra 轨道：辅助卡乙卡二（基础游戏设置）列出 Socotra 标记置于 0 格，但 Basic_Setup.vsav 解码后的 38 枚开局算子中未见 Socotra 标记；素材间不一致，未裁定",
   "版图 Zone 边界（3361×2195）与图片实际像素（3364×2194）的 3×1 像素差异未裁定",
   "辅助卡甲四（进阶）与乙卡二（基础）在迦太基/开罗、Cyprus 起始格、伊斯兰标记 4/6 枚等处的差异分别适用，未统一"
  ],
  "advanced": [
   "Vaspurakan 的 Armenian Army 在 VASSAL 初设里同坐标重复出现 2 枚（id 不同、同 stack），辅助卡甲四只列 1 枚；引擎按 1 枚处理，重复现象本身待核",
   "穆贾希丁开局位置：辅助卡甲四作「大马士革（部落面）」，与 VASSAL 坐标（1651,1152，紧邻大马士革守军）一致；但规则书 [17.4] 说穆贾希丁平时在卡斯巴盒，两者取舍按设置卡执行，规则依据待核",
   "柏柏尔军队宗教恒按「天主教」是既有推定（叛乱前状态待核；[8.5.3] 两栖限制已按 2026-11-10 裁决实现：柏柏尔不支持两栖，除非蒙努扎叛变转天主教）",
   "菲特纳（F）只清玫瑰图命中、其余命中修正项仍累加（既有口径，待核）",
   "蛮族接收贸易 AP 只能整备的限制未强制（[21.4] 待核）",
   "IF_LAND 土地→路径格号已逐项核对（6/6 命中 board_paths.json：ALEXANDRIA=MED-1 / ANATOLIA=GREEK-4 / CARTHAGE=MED-4 / JERUSALEM=GREEK-2 / SINDH=INDIA-4 / YEZD=INDIA-2）；「(IF X)」按「X 已皈依伊斯兰」判读仍属规则读法，不作硬编码参数"
  ]
 },
 "NOT_IMPLEMENTED": [
  "红字卡（6 张）在进阶规则书里另有细则，本实现只做「另置 / 打出 #2 后洗入绿堆」",
  "VASSAL 算子当前正反面（存档无可解码 Flip 层，UI 统一用正面）"
 ]
};
if (typeof module !== "undefined" && module.exports) module.exports = FJ_DATA;
