"use strict"
/* ============================================================================
 * 残酷的必要性（Cruel Necessity）· 数据层（生成器产物，请勿手改）
 *
 * 权威源：残酷的必要性/cards_data.json（48 事件卡 Manifest 矩阵 + 12 成就卡终卡）
 *        残酷的必要性/board_coords.json（6 要塞用户方位二修 + Zeal L 形轨）
 * 生成器：残酷的必要性/_work/build_cn_data.py（重跑覆盖本文件）
 * 红线：卡名/flavor 占位「待核」；47/49/58 费用 B 级回填，身份仍待实卡点头。
 * UMD：CommonJS 给 module.exports（回放 Function 加载），浏览器挂 root.CN_DATA。
 * ========================================================================== */
;(function (root, factory) {
	if (typeof module !== "undefined" && module.exports) module.exports = factory()
	else root.CN_DATA = factory()
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
return {
	"META": {
 "version": "0.12.85",
 "game": "Cruel Necessity (Deluxe Edition): The English Civil Wars 1640-1653",
 "designer": "S. McDougall (2013); Worthington Publishing 豪华版 (2021)",
 "source": "卡牌/Cruel_Necessity_Card_Manifest.xls (48 事件卡效果矩阵, 权威) + 卡牌/CN_Card_updates.pdf (终卡); 规则书/Cruel_Necessity.pdf (意大利语全规则, 牌堆切分与成就卡清单); 规则书/111.pdf (中文规则整理, 胜负 7 档)",
 "built": "2026-11-16",
 "naming_warn": "48 事件卡卡面图仅 3 张样例, 卡名/flavor 一律不臆造 -> name/nameZh 由生成器按印刷号生成 '#NN（卡面待核）' 占位, 不落库。意大利语规则明文引用的少数卡名见 refs_known。",
 "field_order": {
  "adv": [
   "north",
   "west",
   "ireland",
   "scotland"
  ],
  "fort": [
   "hull",
   "bristol",
   "edinburgh",
   "dublin",
   "oxford",
   "london"
  ]
 },
 "deck_rule": "按印刷号切副: First=no<=27(21 事件+6 成就); Second=28<=no<=45(15 事件+3 成就); Third=no>=46(12 事件+3 成就)。派生自 02_事件卡.md §二 两套口径计数差 (色带卡=事件卡+成就卡), 属 A 级结构性推导。",
 "pending_inference": "47/49/58 在 Manifest 无行、意大利语规则未明其身份; 据 Third 色带卡 15 - 12 事件 = 3 张成就的算术缺位, 推定为 Third 成就卡占位（N-12, B 级）。BGG 玩家卡表（CN_Event_Card_Inventory.pdf, 2 页）Achievements 行给出 12 张成就卡的前提条件与部分特别事件; 2026-11-19 已按该表回填 7 张待核卡的 reqRaw/special（B 级证据, 原文简写照录）, 但该表无 Zeal 费用/VP 两栏, 故 cost/vp 仍为 null、pending=true（不可购买）, 不臆造。",
 "setup_pending": "2026-11-23 订正并关闭：政治轨起点按版图圈标 Ireland C(2)/Monarchy E(4)/Catholicism C(2)/Scotland D(3)/Parliament E(4)/Puritanism E(4)；要塞强度 London=2、Oxford=4、其余=2；军队 CV=North4/West4/Scotland3/Ireland5，Disordered 3/3/2/4（算子 Ready 面 + 规则书 p12 例证北军 CV=4）。",
 "counts": {
  "events": 48,
  "achievements": 12
 }
},
	"CONST": {
 "zealMax": 9,
 "zealStart": 5,
 "ratingMax": 5,
 "ratingMin": 0,
 "ratingNames": [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F"
 ],
 "armyMaxCell": 5,
 "armyMinCell": 0,
 "cv": 3,
 "achDisplay": 3,
 "infuseOncePerTurn": true,
 "fortPerTurnMax": 2,
 "despPerTrackPerTurn": 1,
 "vpFDefeat": 4,
 "naturalFail": 1,
 "naturalPass": 6,
 "londonZeal": 3,
 "fortZeal": 1,
 "cathFlipZeal": 1,
 "puritanLowZeal": -1
},
	"PHASES": [
 {
  "id": "events",
  "zh": "事件阶段",
  "ref": "[6.0]"
 },
 {
  "id": "action",
  "zh": "行动阶段",
  "ref": "[8.0]"
 },
 {
  "id": "endtimes",
  "zh": "终局阶段",
  "ref": "[9.0]"
 },
 {
  "id": "housekeeping",
  "zh": "整理阶段",
  "ref": "[10.0]"
 }
],
	"DECK_ORDER": [
 "First",
 "Second",
 "Third"
],
	"DECK_ZH": {
 "First": "第一次内战（铜）",
 "Second": "第二次内战（银）",
 "Third": "第三次内战（金）"
},
	"SCENARIOS": {
 "cn-first": {
  "id": "cn-first",
  "deck": "First",
  "zeal": 5,
  "nameZh": "残酷的必要性·第一次内战（铜 21）",
  "namePending": true,
  "useStandardSetup": true,
  "forts": {},
  "armies": {},
  "political": {},
  "irishTroubles": null,
  "achievements": {
   "bought": [],
   "available": [],
   "discarded": []
  },
  "deviltry": [],
  "elitesIn": [],
  "elitesOut": [],
  "reveal": null,
  "removedCards": [],
  "vpStart": 0,
  "vpEnd": null,
  "vpPending": true,
  "ref": "[12.0] / 01 §11.2",
  "note": "完全照 [3.0] 标准开局，无特殊改动（PDF p17 原文 Seguire le regole 3.0）。"
 },
 "cn-second": {
  "id": "cn-second",
  "deck": "Second",
  "zeal": 6,
  "nameZh": "残酷的必要性·第二次内战（银 15）",
  "namePending": true,
  "useStandardSetup": false,
  "forts": {
   "edinburgh": {
    "owner": "royalist",
    "strength": 3,
    "raw": "最低的 3 (M)"
   },
   "dublin": {
    "owner": "royalist",
    "strength": 3,
    "raw": "最低的 3 (M)"
   },
   "hull": {
    "owner": "parliament",
    "strength": 3,
    "raw": "中间的 3 (P)"
   },
   "oxford": {
    "owner": "royalist",
    "strength": 4,
    "raw": "4 (M)"
   },
   "bristol": {
    "owner": "parliament",
    "strength": 2,
    "raw": "最高的 2 (P)"
   },
   "london": {
    "owner": "parliament",
    "strength": 3,
    "raw": "最高的 3 (P)"
   }
  },
  "armies": {
   "ireland": {
    "pos": 2,
    "area": "Ulster"
   },
   "scotland": {
    "pos": 2,
    "area": "Borders"
   },
   "north": {
    "pos": 3,
    "area": "York"
   },
   "west": {
    "pos": 3,
    "area": "Somerset"
   }
  },
  "political": {
   "ireland": {
    "rating": "C",
    "raw": "最高 4 (C)"
   },
   "monarchy": {
    "rating": "D",
    "raw": "最低 4 (D)"
   },
   "catholicism": {
    "rating": "C",
    "raw": "最高 4 (C)"
   },
   "scotland": {
    "rating": "C",
    "raw": "最高 3 (C)"
   },
   "parliament": {
    "rating": "B",
    "raw": "4 (B)"
   },
   "puritanism": {
    "rating": "C",
    "raw": "最高 3 (C)"
   }
  },
  "irishTroubles": "Parliament",
  "achievements": {
   "bought": [
    9,
    17,
    21
   ],
   "available": [
    3,
    5,
    23
   ],
   "discarded": []
  },
  "deviltry": [
   24
  ],
  "elitesIn": [
   "London Trained Bands",
   "Cromwell",
   "Ironside"
  ],
  "elitesOut": [
   "2× 议会步兵（战力 1）"
  ],
  "reveal": 28,
  "removedCards": [],
  "vpStart": 5,
  "vpEnd": null,
  "vpPending": true,
  "ref": "[12.0] / 01 §11.3 / PDF p17",
  "note": "照 [3.0] 布局，仅以上改动；军队初始无 Disordered；不做 #28 背面胜利检定（效果已含 setup）。"
 },
 "cn-third": {
  "id": "cn-third",
  "deck": "Third",
  "zeal": 7,
  "nameZh": "残酷的必要性·第三次内战（金 12）",
  "namePending": true,
  "useStandardSetup": false,
  "forts": {
   "edinburgh": {
    "owner": "royalist",
    "strength": 3,
    "raw": "中间的 3 (M)"
   },
   "dublin": {
    "owner": "royalist",
    "strength": 3,
    "raw": "中间的 3 (M)"
   },
   "hull": {
    "owner": "parliament",
    "strength": 3,
    "raw": "中间的 3 (P)"
   },
   "oxford": {
    "owner": "royalist",
    "strength": 4,
    "raw": "4 (M)"
   },
   "bristol": {
    "owner": "parliament",
    "strength": 3,
    "raw": "中间的 3 (P)"
   },
   "london": {
    "owner": "parliament",
    "strength": 3,
    "raw": "最高的 3 (P)"
   }
  },
  "armies": {
   "ireland": {
    "pos": 2,
    "area": "Ulster"
   },
   "scotland": {
    "pos": 3,
    "area": "Lowlands",
    "unit": "Charles II Army of Scotland"
   },
   "north": {
    "pos": 3,
    "area": "York"
   },
   "west": {
    "pos": 3,
    "area": "Somerset"
   }
  },
  "political": {
   "ireland": {
    "rating": "B",
    "raw": "最高 3 (B)"
   },
   "monarchy": {
    "rating": "C",
    "raw": "最低 3 (C)"
   },
   "catholicism": {
    "rating": "C",
    "raw": "最高 4 (C)"
   },
   "scotland": {
    "rating": "C",
    "raw": "最高 3 (C)"
   },
   "parliament": {
    "rating": "B",
    "raw": "4 (B)"
   },
   "puritanism": {
    "rating": "C",
    "raw": "最高 3 (C)"
   }
  },
  "irishTroubles": "Scotland",
  "achievements": {
   "bought": [
    9,
    17,
    21,
    38,
    44
   ],
   "available": [
    5,
    23,
    36
   ],
   "discarded": [
    3
   ]
  },
  "deviltry": [
   34,
   39,
   43
  ],
  "elitesIn": [
   "London Trained Bands",
   "Cromwell",
   "Ironside",
   "2× New Model Army"
  ],
  "elitesOut": [
   "2× 议会步兵（战力 1）",
   "Rupert's Bluecoats",
   "1× King's Life Guards"
  ],
  "reveal": 46,
  "removedCards": [
   "Leveller Mutinies"
  ],
  "vpStart": 9,
  "vpEnd": null,
  "vpPending": true,
  "ref": "[12.0] / 01 §11.4 / PDF p18",
  "note": "照 [3.0] 布局，仅以上改动；移除 Leveller Mutinies 洗剩余 14 张战斗事件卡；不做 #46 背面胜利检定。"
 }
},
	"DECK_EVENT_IDS": {
 "First": [
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  16,
  17,
  18,
  19,
  20,
  21
 ],
 "Second": [
  22,
  23,
  24,
  25,
  26,
  27,
  28,
  29,
  30,
  31,
  32,
  33,
  34,
  35,
  36
 ],
 "Third": [
  37,
  38,
  39,
  40,
  41,
  42,
  43,
  44,
  45,
  46,
  47,
  48
 ]
},
	"OPTIONAL": [
 {
  "id": "13.1",
  "key": "explore",
  "name": "Limite Esplorativo / 探索限制",
  "type": "Handicap",
  "ref": "[13.1]",
  "text": "征讨英军（北军/西军）掷出 1，或征讨凯尔特军（苏格兰/爱尔兰）掷出 1–2 时，除正常结算征讨外再损失 1 热忱（热忱为 0 时不扣）；该骰仍照常判定征讨结果。"
 },
 {
  "id": "13.2",
  "key": "league",
  "name": "Intervento della Lega Cattolica / 天主教同盟干预",
  "type": "Handicap",
  "ref": "[13.2]",
  "text": "天主教与爱尔兰两轨同时落在最低格 F、且爱尔兰军未 Disordered 时，掷 1d6：1–4 爱尔兰军 Combat Value +1，5–6 +2（标记留在 CV 上）。爱尔兰军一旦 Disordered 即撤下；条件再次成立可重新掷骰入场。"
 },
 {
  "id": "13.3",
  "key": "fastcombat",
  "name": "Metodo Veloce per i Combattimenti / 快速战斗法",
  "type": "Neutral",
  "ref": "[13.3]",
  "text": "战术战斗改为掷 2d6 求和加修正，照原书 2d6 表判定结果（16+ 小胜；15 大胜 3BP；14 大胜 2BP；13 大胜 1BP；12 大胜 3BP；11 大胜 2BP；10/9/8 平局；7 大胜 1BP；6 小胜；5 败；4/3 平局；2 败；1 平局）。可用修正：第一次内战开局 −4；#25 已出 +0；#28 已出 +3；#17 已购 +1。原书的人物单位等待状态修正未建模，不采用。"
 },
 {
  "id": "13.4",
  "key": "zealwave",
  "name": "Ondate di Entusiasmo / 热忱浪潮",
  "type": "Handicap",
  "ref": "[13.4]",
  "text": "使用「热忱+1 DRM」标记（注入热忱）后，本回合整理阶段将该标记移出游戏；此后只有事件卡出现热忱效果（如 #4/#7/#22 等）才会让标记归队，方可再次注入热忱。仅影响标记可用状态，不改热忱点数。"
 }
],
	"ACHIEVEMENTS": [
 {
  "no": 3,
  "deck": "First",
  "en": "The Root and Branch Petition",
  "zh": "根与枝请愿书",
  "kind": "religious",
  "cost": 2,
  "vp": 1,
  "reqRaw": "议会≥B；清教=A；君主≥B",
  "req": {
   "parliament": 1,
   "puritanism": 0,
   "monarchy": 1
  },
  "special": "你的下一张成就卡少花 2 热忱",
  "src": "终卡 p1",
  "pending": false
 },
 {
  "no": 5,
  "deck": "First",
  "en": "Eliminate Star Chamber and Regulate Privy Council",
  "zh": "废除星室法庭、规范枢密院",
  "kind": "political",
  "cost": 2,
  "vp": 1,
  "reqRaw": "议会≥B；君主≥B；权利请愿书=已获得",
  "req": {
   "parliament": 1,
   "monarchy": 1
  },
  "reqAch": 9,
  "special": "揭示牌堆顶 3 张事件卡，按任意顺序正面朝上放回",
  "src": "终卡 p2",
  "pending": false
 },
 {
  "no": 9,
  "deck": "First",
  "en": "The Petition of Right",
  "zh": "权利请愿书",
  "kind": "political",
  "cost": 3,
  "vp": 2,
  "reqRaw": "议会=A；清教≥C；君主=A",
  "req": {
   "parliament": 0,
   "puritanism": 2,
   "monarchy": 0
  },
  "special": "设防任意议会城市",
  "src": "终卡 p3",
  "pending": false
 },
 {
  "no": 17,
  "deck": "First",
  "en": "Self-Denying Ordinance",
  "zh": "自我克制法令",
  "kind": "political",
  "cost": 3,
  "vp": 2,
  "reqRaw": "议会≥B；清教≥B；本回合或上回合打过战斗",
  "req": {
   "parliament": 1,
   "puritanism": 1
  },
  "reqBattleRecent": true,
  "special": "永久移除两个 1 兵力议会火枪长矛单位",
  "src": "终卡 p4",
  "pending": false
 },
 {
  "no": 23,
  "deck": "First",
  "en": "Committee of Both Kingdoms",
  "zh": "两国委员会",
  "kind": "political",
  "cost": 3,
  "vp": 2,
  "reqRaw": "议会≥B；君主≥B；苏格兰≥C；爱丁堡=己方",
  "req": {
   "parliament": 1,
   "monarchy": 1,
   "scotland": 2
  },
  "reqFortOwn": "edinburgh",
  "special": "立即免费攻击苏格兰军队两次",
  "src": "终卡 p5",
  "pending": false
 },
 {
  "no": 21,
  "deck": "First",
  "en": "Licensing Order",
  "zh": "出版许可令",
  "kind": "pending",
  "cost": 2,
  "vp": 1,
  "reqRaw": "伦敦要塞≥3；议会≥B；清教≥B",
  "req": {
   "parliament": 1,
   "puritanism": 1
  },
  "reqFortMin": {
   "fort": "london",
   "min": 3
  },
  "special": null,
  "src": "意大利语 [12.0] + BGG 卡表 p1（B 级）；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
  "pending": true
 },
 {
  "no": 36,
  "deck": "Second",
  "en": "Salus Populi Suprema Lex",
  "zh": "人民福祉即最高法律",
  "kind": "pending",
  "cost": 3,
  "vp": 2,
  "reqRaw": "议会=A；爱丁堡要塞；另列「Clubmen / Mutiny / Uprising」（疑为特别事件·待核）",
  "req": {
   "parliament": 0
  },
  "reqFortOwn": "edinburgh",
  "special": null,
  "src": "意大利语 [12.0] + BGG 卡表 p2（B 级）；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
  "pending": true
 },
 {
  "no": 38,
  "deck": "Second",
  "en": "Putney Debates",
  "zh": "普特尼辩论",
  "kind": "pending",
  "cost": 3,
  "vp": 2,
  "reqRaw": "君主=A；清教≥C；另列「Deviltry 2」（疑为特别事件·待核）",
  "req": {
   "monarchy": 0,
   "puritanism": 2
  },
  "special": null,
  "src": "意大利语 [12.0] + BGG 卡表 p2（B 级）；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
  "pending": true
 },
 {
  "no": 44,
  "deck": "Second",
  "en": "The Interregnum",
  "zh": "空位期",
  "kind": "pending",
  "cost": 3,
  "vp": 2,
  "reqRaw": "君主或天主教≥B；议会≥B；清教≥B",
  "req": {
   "parliament": 1,
   "puritanism": 1
  },
  "reqAny": [
   [
    "monarchy",
    1
   ],
   [
    "catholicism",
    1
   ]
  ],
  "special": "Dis Irish Army（疑为解散爱尔兰军队，简写待核）",
  "src": "意大利语 [12.0] + BGG 卡表 p2（B 级）；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
  "pending": true
 },
 {
  "no": 47,
  "deck": "Third",
  "en": "Commonwealth（简写）",
  "zh": "联邦（建议译名·待核）",
  "kind": "pending",
  "cost": 3,
  "vp": 2,
  "reqRaw": "查理被斩首（Charles Beheaded）；议会≥B；君主≥B",
  "req": {
   "parliament": 1,
   "monarchy": 1
  },
  "special": null,
  "src": "BGG 卡表 p2（B 级）；N-12 身份 B 级证据；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
  "pending": true
 },
 {
  "no": 49,
  "deck": "Third",
  "en": "Directory（简写）",
  "zh": "Directory（建议译名·待核）",
  "kind": "pending",
  "cost": 2,
  "vp": 1,
  "reqRaw": "爱丁堡要塞；议会≥C；清教≥B",
  "req": {
   "parliament": 2,
   "puritanism": 1
  },
  "reqFortOwn": "edinburgh",
  "special": "Dis Scots Army（疑为解散苏格兰军队，简写待核）",
  "src": "BGG 卡表 p2（B 级）；N-12 身份 B 级证据；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
  "pending": true
 },
 {
  "no": 58,
  "deck": "Third",
  "en": "Irish Settlement（简写）",
  "zh": "爱尔兰和解（建议译名·待核）",
  "kind": "pending",
  "cost": 2,
  "vp": 1,
  "reqRaw": "爱尔兰≥B；都柏林；议会≥B；清教≥B",
  "req": {
   "ireland": 1,
   "parliament": 1,
   "puritanism": 1
  },
  "reqFortOwn": "dublin",
  "special": "Dis Irish Army（疑为解散爱尔兰军队，简写待核）",
  "src": "BGG 卡表 p2（B 级）；N-12 身份 B 级证据；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
  "pending": true
 }
],
	"ACH_BY_DECK": {
 "First": [
  {
   "no": 3,
   "deck": "First",
   "en": "The Root and Branch Petition",
   "zh": "根与枝请愿书",
   "kind": "religious",
   "cost": 2,
   "vp": 1,
   "reqRaw": "议会≥B；清教=A；君主≥B",
   "req": {
    "parliament": 1,
    "puritanism": 0,
    "monarchy": 1
   },
   "special": "你的下一张成就卡少花 2 热忱",
   "src": "终卡 p1",
   "pending": false
  },
  {
   "no": 5,
   "deck": "First",
   "en": "Eliminate Star Chamber and Regulate Privy Council",
   "zh": "废除星室法庭、规范枢密院",
   "kind": "political",
   "cost": 2,
   "vp": 1,
   "reqRaw": "议会≥B；君主≥B；权利请愿书=已获得",
   "req": {
    "parliament": 1,
    "monarchy": 1
   },
   "reqAch": 9,
   "special": "揭示牌堆顶 3 张事件卡，按任意顺序正面朝上放回",
   "src": "终卡 p2",
   "pending": false
  },
  {
   "no": 9,
   "deck": "First",
   "en": "The Petition of Right",
   "zh": "权利请愿书",
   "kind": "political",
   "cost": 3,
   "vp": 2,
   "reqRaw": "议会=A；清教≥C；君主=A",
   "req": {
    "parliament": 0,
    "puritanism": 2,
    "monarchy": 0
   },
   "special": "设防任意议会城市",
   "src": "终卡 p3",
   "pending": false
  },
  {
   "no": 17,
   "deck": "First",
   "en": "Self-Denying Ordinance",
   "zh": "自我克制法令",
   "kind": "political",
   "cost": 3,
   "vp": 2,
   "reqRaw": "议会≥B；清教≥B；本回合或上回合打过战斗",
   "req": {
    "parliament": 1,
    "puritanism": 1
   },
   "reqBattleRecent": true,
   "special": "永久移除两个 1 兵力议会火枪长矛单位",
   "src": "终卡 p4",
   "pending": false
  },
  {
   "no": 23,
   "deck": "First",
   "en": "Committee of Both Kingdoms",
   "zh": "两国委员会",
   "kind": "political",
   "cost": 3,
   "vp": 2,
   "reqRaw": "议会≥B；君主≥B；苏格兰≥C；爱丁堡=己方",
   "req": {
    "parliament": 1,
    "monarchy": 1,
    "scotland": 2
   },
   "reqFortOwn": "edinburgh",
   "special": "立即免费攻击苏格兰军队两次",
   "src": "终卡 p5",
   "pending": false
  },
  {
   "no": 21,
   "deck": "First",
   "en": "Licensing Order",
   "zh": "出版许可令",
   "kind": "pending",
   "cost": 2,
   "vp": 1,
   "reqRaw": "伦敦要塞≥3；议会≥B；清教≥B",
   "req": {
    "parliament": 1,
    "puritanism": 1
   },
   "reqFortMin": {
    "fort": "london",
    "min": 3
   },
   "special": null,
   "src": "意大利语 [12.0] + BGG 卡表 p1（B 级）；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
   "pending": true
  }
 ],
 "Second": [
  {
   "no": 36,
   "deck": "Second",
   "en": "Salus Populi Suprema Lex",
   "zh": "人民福祉即最高法律",
   "kind": "pending",
   "cost": 3,
   "vp": 2,
   "reqRaw": "议会=A；爱丁堡要塞；另列「Clubmen / Mutiny / Uprising」（疑为特别事件·待核）",
   "req": {
    "parliament": 0
   },
   "reqFortOwn": "edinburgh",
   "special": null,
   "src": "意大利语 [12.0] + BGG 卡表 p2（B 级）；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
   "pending": true
  },
  {
   "no": 38,
   "deck": "Second",
   "en": "Putney Debates",
   "zh": "普特尼辩论",
   "kind": "pending",
   "cost": 3,
   "vp": 2,
   "reqRaw": "君主=A；清教≥C；另列「Deviltry 2」（疑为特别事件·待核）",
   "req": {
    "monarchy": 0,
    "puritanism": 2
   },
   "special": null,
   "src": "意大利语 [12.0] + BGG 卡表 p2（B 级）；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
   "pending": true
  },
  {
   "no": 44,
   "deck": "Second",
   "en": "The Interregnum",
   "zh": "空位期",
   "kind": "pending",
   "cost": 3,
   "vp": 2,
   "reqRaw": "君主或天主教≥B；议会≥B；清教≥B",
   "req": {
    "parliament": 1,
    "puritanism": 1
   },
   "reqAny": [
    [
     "monarchy",
     1
    ],
    [
     "catholicism",
     1
    ]
   ],
   "special": "Dis Irish Army（疑为解散爱尔兰军队，简写待核）",
   "src": "意大利语 [12.0] + BGG 卡表 p2（B 级）；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
   "pending": true
  }
 ],
 "Third": [
  {
   "no": 47,
   "deck": "Third",
   "en": "Commonwealth（简写）",
   "zh": "联邦（建议译名·待核）",
   "kind": "pending",
   "cost": 3,
   "vp": 2,
   "reqRaw": "查理被斩首（Charles Beheaded）；议会≥B；君主≥B",
   "req": {
    "parliament": 1,
    "monarchy": 1
   },
   "special": null,
   "src": "BGG 卡表 p2（B 级）；N-12 身份 B 级证据；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
   "pending": true
  },
  {
   "no": 49,
   "deck": "Third",
   "en": "Directory（简写）",
   "zh": "Directory（建议译名·待核）",
   "kind": "pending",
   "cost": 2,
   "vp": 1,
   "reqRaw": "爱丁堡要塞；议会≥C；清教≥B",
   "req": {
    "parliament": 2,
    "puritanism": 1
   },
   "reqFortOwn": "edinburgh",
   "special": "Dis Scots Army（疑为解散苏格兰军队，简写待核）",
   "src": "BGG 卡表 p2（B 级）；N-12 身份 B 级证据；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
   "pending": true
  },
  {
   "no": 58,
   "deck": "Third",
   "en": "Irish Settlement（简写）",
   "zh": "爱尔兰和解（建议译名·待核）",
   "kind": "pending",
   "cost": 2,
   "vp": 1,
   "reqRaw": "爱尔兰≥B；都柏林；议会≥B；清教≥B",
   "req": {
    "ireland": 1,
    "parliament": 1,
    "puritanism": 1
   },
   "reqFortOwn": "dublin",
   "special": "Dis Irish Army（疑为解散爱尔兰军队，简写待核）",
   "src": "BGG 卡表 p2（B 级）；N-12 身份 B 级证据；费用/VP=B 级：BGG Other 栏矢量三角数（pymupdf get_drawings），VP=费用−1",
   "pending": true
  }
 ]
},
	"TRACKS": [
 {
  "id": "ireland",
  "zh": "爱尔兰",
  "en": "Ireland",
  "group": "royalist",
  "start": 3,
  "flip": "给爱尔兰军放 ±1 Strength"
 },
 {
  "id": "monarchy",
  "zh": "君主制",
  "en": "Monarchy",
  "group": "royalist",
  "start": 4,
  "flip": "所有 Revolt、Deviltry +1 Strength"
 },
 {
  "id": "catholicism",
  "zh": "天主教",
  "en": "Catholicism",
  "group": "royalist",
  "start": 3,
  "flip": "整理阶段 +1 Zeal"
 },
 {
  "id": "scotland",
  "zh": "苏格兰",
  "en": "Scotland",
  "group": "parliament",
  "start": 3,
  "flip": "给苏格兰军放 ±1 Strength"
 },
 {
  "id": "parliament",
  "zh": "议会",
  "en": "Parliament",
  "group": "parliament",
  "start": 4,
  "flip": "不能设防 London"
 },
 {
  "id": "puritanism",
  "zh": "清教",
  "en": "Puritanism",
  "group": "parliament",
  "start": 4,
  "flip": "整理阶段 -1 Zeal"
 }
],
	"TRACK_ADJ": [
 "ireland",
 "monarchy",
 "catholicism",
 "scotland",
 "parliament",
 "puritanism"
],
	"ARMIES": [
 {
  "id": "north",
  "zh": "北军",
  "en": "Army of the North",
  "start": 5,
  "cv": 4,
  "cvDis": 3
 },
 {
  "id": "west",
  "zh": "西军",
  "en": "Army of the West",
  "start": 5,
  "cv": 4,
  "cvDis": 3
 },
 {
  "id": "ireland",
  "zh": "爱尔兰军",
  "en": "Army of Ireland",
  "start": 5,
  "cv": 5,
  "cvDis": 4
 },
 {
  "id": "scotland",
  "zh": "苏格兰军",
  "en": "Army of Scotland",
  "start": 5,
  "cv": 3,
  "cvDis": 2
 }
],
	"FORTS": [
 {
  "id": "london",
  "zh": "伦敦",
  "en": "London",
  "owner": "parliament",
  "strength": 2
 },
 {
  "id": "hull",
  "zh": "赫尔",
  "en": "Hull",
  "owner": "parliament",
  "strength": 2
 },
 {
  "id": "bristol",
  "zh": "布里斯托尔",
  "en": "Bristol",
  "owner": "parliament",
  "strength": 2
 },
 {
  "id": "edinburgh",
  "zh": "爱丁堡",
  "en": "Edinburgh",
  "owner": "parliament",
  "strength": 2
 },
 {
  "id": "dublin",
  "zh": "都柏林",
  "en": "Dublin",
  "owner": "royalist",
  "strength": 2
 },
 {
  "id": "oxford",
  "zh": "牛津",
  "en": "Oxford",
  "owner": "royalist",
  "strength": 4
 }
],
	"VP_TABLE": [
 {
  "max": -7,
  "zh": "惨败"
 },
 {
  "max": -3,
  "zh": "大败"
 },
 {
  "max": 2,
  "zh": "小败"
 },
 {
  "max": 7,
  "zh": "小胜"
 },
 {
  "max": 12,
  "zh": "中胜"
 },
 {
  "max": 17,
  "zh": "大胜"
 },
 {
  "max": 999,
  "zh": "完胜"
 }
],
	"CARDS": [
 {
  "id": 1,
  "no": 1,
  "deck": "First",
  "name": "#01（卡面待核）",
  "nameZh": "#01（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": -1,
   "parliament": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 2,
  "no": 2,
  "deck": "First",
  "name": "#02（卡面待核）",
  "nameZh": "#02（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 0,
   "scotland": 2
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 1,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "scotland": -1,
   "catholicism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 3,
  "no": 4,
  "deck": "First",
  "name": "#04（卡面待核）",
  "nameZh": "#04（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "puritanism": -1
  },
  "drm": {},
  "zeal": 1,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 4,
  "no": 6,
  "deck": "First",
  "name": "#06（卡面待核）",
  "nameZh": "#06（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 1,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 5,
  "no": 7,
  "deck": "First",
  "name": "#07（卡面待核）",
  "nameZh": "#07（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 1,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "ireland": -1
  },
  "drm": {},
  "zeal": -1,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 6,
  "no": 8,
  "deck": "First",
  "name": "#08（卡面待核）",
  "nameZh": "#08（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 1,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "parliament": 1,
   "puritanism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 7,
  "no": 10,
  "deck": "First",
  "name": "#10（卡面待核）",
  "nameZh": "#10（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 2,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 1
  },
  "pol": {
   "monarchy": -1,
   "parliament": -1,
   "puritanism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 8,
  "no": 11,
  "deck": "First",
  "name": "#11（卡面待核）",
  "nameZh": "#11（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 1,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "catholicism": -1
  },
  "drm": {
   "monarchy": 1
  },
  "zeal": 0,
  "markers": {},
  "special": "获得「伦敦训练团」（原文 London Trained Bandits，疑 Trained Bands 拼写，P-05 待核）",
  "opt": null,
  "known": null
 },
 {
  "id": 9,
  "no": 12,
  "deck": "First",
  "name": "#12（卡面待核）",
  "nameZh": "#12（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 1,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {},
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "选项：清教▼+苏格兰▲×2 / 君主▼ 或 天主教▼",
  "opt": {
   "prompt": "卡 #12 选项（二择一）",
   "options": [
    {
     "key": "a",
     "zh": "清教▼ + 苏格兰▲×2",
     "pol": {
      "puritanism": -1,
      "scotland": 2
     }
    },
    {
     "key": "b",
     "zh": "君主▼ 或 天主教▼",
     "next": [
      {
       "key": "b1",
       "zh": "君主▼",
       "pol": {
        "monarchy": -1
       }
      },
      {
       "key": "b2",
       "zh": "天主教▼",
       "pol": {
        "catholicism": -1
       }
      }
     ]
    }
   ]
  },
  "known": null
 },
 {
  "id": 10,
  "no": 13,
  "deck": "First",
  "name": "#13（卡面待核）",
  "nameZh": "#13（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 1,
   "west": 0,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": -1,
   "puritanism": 1
  },
  "drm": {
   "monarchy": -1
  },
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 11,
  "no": 14,
  "deck": "First",
  "name": "#14（卡面待核）",
  "nameZh": "#14（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 2,
   "west": 1,
   "ireland": 0,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "catholicism": -1,
   "parliament": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 12,
  "no": 15,
  "deck": "First",
  "name": "#15（卡面待核）",
  "nameZh": "#15（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 1,
   "west": 1,
   "ireland": 0,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 2,
   "london": 0
  },
  "pol": {},
  "drm": {},
  "zeal": 0,
  "markers": {
   "clubmen": 1
  },
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 13,
  "no": 16,
  "deck": "First",
  "name": "#16（卡面待核）",
  "nameZh": "#16（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 0,
   "west": 2,
   "ireland": 0,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 1
  },
  "pol": {
   "parliament": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "宗教反应",
  "opt": null,
  "known": null
 },
 {
  "id": 14,
  "no": 18,
  "deck": "First",
  "name": "#18（卡面待核）",
  "nameZh": "#18（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 1,
   "west": 1,
   "ireland": 1,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "parliament": -1,
   "catholicism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 15,
  "no": 19,
  "deck": "First",
  "name": "#19（卡面待核）",
  "nameZh": "#19（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 1,
   "west": 1,
   "ireland": 0,
   "scotland": 0
  },
  "forts": {
   "hull": 1,
   "bristol": 1,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "parliament": 1,
   "puritanism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 16,
  "no": 20,
  "deck": "First",
  "name": "#20（卡面待核）",
  "nameZh": "#20（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 1,
   "west": 0,
   "ireland": 0,
   "scotland": 2
  },
  "forts": {
   "hull": 0,
   "bristol": 2,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "ireland": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "选项：清教▲+议会▼",
  "opt": {
   "prompt": "卡 #20 选项",
   "options": [
    {
     "key": "a",
     "zh": "清教▲ + 议会▼",
     "pol": {
      "puritanism": 1,
      "parliament": -1
     }
    },
    {
     "key": "skip",
     "zh": "不执行（卡面标注为选项）",
     "pol": {}
    }
   ]
  },
  "known": null
 },
 {
  "id": 17,
  "no": 22,
  "deck": "First",
  "name": "#22（卡面待核）",
  "nameZh": "#22（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 2,
   "west": 1,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "puritanism": -1
  },
  "drm": {},
  "zeal": 1,
  "markers": {},
  "special": "政治反应",
  "opt": null,
  "known": null
 },
 {
  "id": 18,
  "no": 24,
  "deck": "First",
  "name": "#24（卡面待核）",
  "nameZh": "#24（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 1,
   "west": 0,
   "ireland": 1,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 1
  },
  "pol": {
   "puritanism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "deviltry": 1
  },
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 19,
  "no": 25,
  "deck": "First",
  "name": "#25（卡面待核）",
  "nameZh": "#25（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 2,
   "west": 1,
   "ireland": 0,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "ireland": -1,
   "catholicism": -1,
   "puritanism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "获得克伦威尔与铁骑军",
  "opt": null,
  "known": null
 },
 {
  "id": 20,
  "no": 26,
  "deck": "First",
  "name": "#26（卡面待核）",
  "nameZh": "#26（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 1,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 1,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": -1,
   "scotland": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "uprising": 1
  },
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 21,
  "no": 27,
  "deck": "First",
  "name": "#27（卡面待核）",
  "nameZh": "#27（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 2,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 1,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "选项：清教▲/议会▼ 或 清教▼/+1 热忱",
  "opt": {
   "prompt": "卡 #27 选项（二择一）",
   "options": [
    {
     "key": "a",
     "zh": "清教▲ + 议会▼",
     "pol": {
      "puritanism": 1,
      "parliament": -1
     }
    },
    {
     "key": "b",
     "zh": "清教▼ + 热忱 +1",
     "pol": {
      "puritanism": -1
     },
     "zeal": 1
    }
   ]
  },
  "known": null
 },
 {
  "id": 22,
  "no": 28,
  "deck": "Second",
  "name": "#28（卡面待核）",
  "nameZh": "#28（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 1,
   "west": 0,
   "ireland": 1,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": 1,
   "parliament": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "获得新模范军单位（Second 开局亮出此卡）",
  "opt": null,
  "known": "New Model Army Created"
 },
 {
  "id": 23,
  "no": 29,
  "deck": "Second",
  "name": "#29（卡面待核）",
  "nameZh": "#29（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 1,
   "west": 1,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "ireland": -1,
   "catholicism": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "deviltry": 1
  },
  "special": "设防伦敦",
  "opt": null,
  "known": null
 },
 {
  "id": 24,
  "no": 30,
  "deck": "Second",
  "name": "#30（卡面待核）",
  "nameZh": "#30（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 1,
   "west": 1,
   "ireland": 0,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "scotland": -1,
   "parliament": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "clubmen": 1
  },
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 25,
  "no": 31,
  "deck": "Second",
  "name": "#31（卡面待核）",
  "nameZh": "#31（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 2,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "puritanism": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "clubmen": 1
  },
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 26,
  "no": 32,
  "deck": "Second",
  "name": "#32（卡面待核）",
  "nameZh": "#32（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 0,
   "west": 1,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 2,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": -1,
   "scotland": -1,
   "puritanism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 27,
  "no": 33,
  "deck": "Second",
  "name": "#33（卡面待核）",
  "nameZh": "#33（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 1,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "puritanism": -1
  },
  "drm": {
   "scotland": 1
  },
  "zeal": 0,
  "markers": {},
  "special": "苏格兰军混乱",
  "opt": null,
  "known": null
 },
 {
  "id": 28,
  "no": 34,
  "deck": "Second",
  "name": "#34（卡面待核）",
  "nameZh": "#34（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 2,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 1,
   "oxford": 0,
   "london": 1
  },
  "pol": {
   "ireland": -1,
   "catholicism": -1,
   "parliament": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "deviltry": 1
  },
  "special": "",
  "opt": null,
  "known": "Stafford"
 },
 {
  "id": 29,
  "no": 35,
  "deck": "Second",
  "name": "#35（卡面待核）",
  "nameZh": "#35（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 1
  },
  "pol": {
   "monarchy": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "uprising": 1
  },
  "special": "宗教反应",
  "opt": null,
  "known": null
 },
 {
  "id": 30,
  "no": 37,
  "deck": "Second",
  "name": "#37（卡面待核）",
  "nameZh": "#37（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 1,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": -1,
   "scotland": -1
  },
  "drm": {},
  "zeal": -1,
  "markers": {},
  "special": "混乱一支王党军队",
  "opt": null,
  "known": null
 },
 {
  "id": 31,
  "no": 39,
  "deck": "Second",
  "name": "#39（卡面待核）",
  "nameZh": "#39（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 1,
   "west": 1,
   "ireland": 0,
   "scotland": 0
  },
  "forts": {
   "hull": 1,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "ireland": -1,
   "monarchy": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "deviltry": 1
  },
  "special": "政治反应",
  "opt": null,
  "known": "Atlantic Ocean"
 },
 {
  "id": 32,
  "no": 40,
  "deck": "Second",
  "name": "#40（卡面待核）",
  "nameZh": "#40（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 0,
   "west": 1,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 1,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "parliament": -1
  },
  "drm": {
   "scotland": 1
  },
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 33,
  "no": 41,
  "deck": "Second",
  "name": "#41（卡面待核）",
  "nameZh": "#41（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 2,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 1
  },
  "pol": {
   "parliament": -1,
   "puritanism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 34,
  "no": 42,
  "deck": "Second",
  "name": "#42（卡面待核）",
  "nameZh": "#42（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 1,
   "west": 0,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "parliament": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "宗教反应；削减一座议会要塞",
  "opt": null,
  "known": null
 },
 {
  "id": 35,
  "no": 43,
  "deck": "Second",
  "name": "#43（卡面待核）",
  "nameZh": "#43（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 0
  },
  "forts": {
   "hull": 1,
   "bristol": 1,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "puritanism": -1
  },
  "drm": {
   "monarchy": 1
  },
  "zeal": 0,
  "markers": {
   "deviltry": 1
  },
  "special": "政治反应",
  "opt": null,
  "known": "Wales"
 },
 {
  "id": 36,
  "no": 45,
  "deck": "Second",
  "name": "#45（卡面待核）",
  "nameZh": "#45（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 1
  },
  "pol": {},
  "drm": {},
  "zeal": 1,
  "markers": {},
  "special": "查理一世逃亡或被斩首",
  "opt": null,
  "known": null
 },
 {
  "id": 37,
  "no": 46,
  "deck": "Third",
  "name": "#46（卡面待核）",
  "nameZh": "#46（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 2
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 1,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "ireland": -1,
   "catholicism": -1,
   "scotland": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "deviltry": 1
  },
  "special": "",
  "opt": null,
  "known": "Charles II Proclaimed King in Edinburgh"
 },
 {
  "id": 38,
  "no": 48,
  "deck": "Third",
  "name": "#48（卡面待核）",
  "nameZh": "#48（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 1,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "ireland": -1,
   "monarchy": -1,
   "puritanism": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "mutiny": 1
  },
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 39,
  "no": 50,
  "deck": "Third",
  "name": "#50（卡面待核）",
  "nameZh": "#50（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 1,
   "ireland": 1,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 1,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "catholicism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {
   "deviltry": 1
  },
  "special": "选项：爱尔兰▲×2/清教▼ 或 清教▲/议会▼",
  "opt": {
   "prompt": "卡 #50 选项（二择一）",
   "options": [
    {
     "key": "a",
     "zh": "爱尔兰▲×2 + 清教▼",
     "pol": {
      "ireland": 2,
      "puritanism": -1
     }
    },
    {
     "key": "b",
     "zh": "清教▲ + 议会▼",
     "pol": {
      "puritanism": 1,
      "parliament": -1
     }
    }
   ]
  },
  "known": null
 },
 {
  "id": 40,
  "no": 51,
  "deck": "Third",
  "name": "#51（卡面待核）",
  "nameZh": "#51（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": -1,
   "catholicism": -1,
   "parliament": 1
  },
  "drm": {},
  "zeal": 1,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 41,
  "no": 52,
  "deck": "Third",
  "name": "#52（卡面待核）",
  "nameZh": "#52（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 2,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 1,
   "bristol": 0,
   "edinburgh": 1,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "puritanism": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "爱尔兰军若在 5 区结束回合则混乱",
  "opt": null,
  "known": null
 },
 {
  "id": 42,
  "no": 53,
  "deck": "Third",
  "name": "#53（卡面待核）",
  "nameZh": "#53（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 1,
   "west": 0,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 1,
   "bristol": 0,
   "edinburgh": 1,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "parliament": -1,
   "puritanism": -2
  },
  "drm": {},
  "zeal": 1,
  "markers": {},
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 43,
  "no": 54,
  "deck": "Third",
  "name": "#54（卡面待核）",
  "nameZh": "#54（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 1
  },
  "pol": {},
  "drm": {
   "scotland": 1
  },
  "zeal": 0,
  "markers": {},
  "special": "宗教反应",
  "opt": null,
  "known": null
 },
 {
  "id": 44,
  "no": 55,
  "deck": "Third",
  "name": "#55（卡面待核）",
  "nameZh": "#55（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 1,
   "west": 1,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {},
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "苏格兰军若在 5 区结束回合则混乱",
  "opt": null,
  "known": null
 },
 {
  "id": 45,
  "no": 56,
  "deck": "Third",
  "name": "#56（卡面待核）",
  "nameZh": "#56（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 0,
   "ireland": 1,
   "scotland": 1
  },
  "forts": {
   "hull": 1,
   "bristol": 0,
   "edinburgh": 1,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "monarchy": -1,
   "puritanism": 1
  },
  "drm": {},
  "zeal": -1,
  "markers": {
   "deviltry": 1
  },
  "special": "",
  "opt": null,
  "known": null
 },
 {
  "id": 46,
  "no": 57,
  "deck": "Third",
  "name": "#57（卡面待核）",
  "nameZh": "#57（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 2,
   "west": 0,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "parliament": -1,
   "puritanism": -1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "从游戏中移除一个新模范军单位",
  "opt": null,
  "known": null
 },
 {
  "id": 47,
  "no": 59,
  "deck": "Third",
  "name": "#59（卡面待核）",
  "nameZh": "#59（卡面待核）",
  "namePending": true,
  "battle": true,
  "advances": {
   "north": 1,
   "west": 0,
   "ireland": 0,
   "scotland": 1
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "scotland": -1,
   "parliament": 1
  },
  "drm": {},
  "zeal": 0,
  "markers": {},
  "special": "政治反应",
  "opt": null,
  "known": null
 },
 {
  "id": 48,
  "no": 60,
  "deck": "Third",
  "name": "#60（卡面待核）",
  "nameZh": "#60（卡面待核）",
  "namePending": true,
  "battle": false,
  "advances": {
   "north": 0,
   "west": 1,
   "ireland": 0,
   "scotland": 0
  },
  "forts": {
   "hull": 0,
   "bristol": 0,
   "edinburgh": 0,
   "dublin": 0,
   "oxford": 0,
   "london": 0
  },
  "pol": {
   "parliament": -1
  },
  "drm": {},
  "zeal": 1,
  "markers": {},
  "special": "终局卡（#60 结算后计 VP）",
  "opt": null,
  "known": null
 }
],
	"BOARD": {
 "img": "art/cn/board.png",
 "size": [
  680,
  588
 ],
 "regions": {
  "note": "分区总览（网格目视，定性）。军队 0-5 区格心未在 680px 图上逐格实测 -> cells 走 null，前端面板显示，不臆造坐标。",
  "achievements": {
   "box": [
    10,
    5,
    215,
    115
   ],
   "zh": "成就展示区（3 空位）"
  },
  "political_table": {
   "box": [
    18,
    128,
    100,
    495
   ],
   "zh": "6 政治轨表（上组 3 列 + 下组 3 列）"
  },
  "map": {
   "box": [
    110,
    100,
    470,
    500
   ],
   "zh": "英国地图 + 6 要塞六边形（4 色区域）"
  },
  "battle_display": {
   "box": [
    455,
    10,
    665,
    205
   ],
   "zh": "战斗显示板（兵种池 + 年代条）"
  },
  "score": {
   "box": [
    447.8,
    231.7,
    662.8,
    301.7
   ],
   "zh": "VICTORY/DRAW/DEFEAT 计分说明",
   "prev_box": [
    450,
    210,
    665,
    280
   ],
   "conf": "user_placed",
   "source": "用户标注 2026-11-25（board-annotations.json）"
  },
  "battle_events": {
   "box": [
    441.1,
    308.9,
    672.2,
    448.1
   ],
   "zh": "Recovery / Battle Events 抽弃牌区",
   "prev_box": [
    450,
    285,
    665,
    460
   ],
   "conf": "user_placed",
   "source": "用户标注 2026-11-25（recovery+抽弃牌并集）"
  },
  "zeal": {
   "box": [
    527,
    415,
    663,
    575
   ],
   "zh": "Zeal 计数轨（0-5 横 + 6-9 竖 L 形）"
  },
  "event_deck": {
   "box": [
    105,
    490,
    270,
    585
   ],
   "zh": "事件卡抽/弃牌堆（DRAW/DISCARD FILE）",
   "piles": {
    "draw": [
     105,
     485,
     168,
     573
    ],
    "discard": [
     174,
     485,
     237,
     573
    ],
    "conf": "pixel_measured",
    "note": "2026-11-21 从 board.png 逐像素测灰框边界（DRAW 105-168 / DISCARD 174-237，y 485-573）；整块 box 原值含右侧海面，保留不动。"
   }
  },
  "user_boxes": {
   "note": "2026-11-19 用户截图认领：框11(p98)=Irish Troubles 绿框区；框12(p99)=Royalist Cavalry / Musket&Pike 两个 Draw Pool。",
   "source": "2026-11-19T10:48:05.686Z",
   "boxes": [
    {
     "id": "p98",
     "label": "11",
     "x0": 20.4,
     "y0": 487.3,
     "x1": 94.6,
     "y1": 522.6,
     "semantic": "Irish Troubles 三格区（下组底部绿色框）",
     "note": "图1/3绿框三格，白箭头 Scotland→Parliament→Puritanism，Start 在 Puritanism 格。用户截图确认。"
    },
    {
     "id": "p99",
     "label": "12",
     "x0": 354.2,
     "y0": 8.9,
     "x1": 450.9,
     "y1": 221.7,
     "semantic": "Royalist Draw Pools（王党兵种抽牌池，战斗显示板内）",
     "note": "版图印刷：ROYALIST CAVALRY UNITS DRAW POOL（上）+ ROYALIST MUSKET AND PIK[E] DRAW POOL（下）。用户2026-11-19截图+原版战斗卡确认。用户称看原版战斗卡可参考。"
    }
   ]
  },
  "user_points": {
   "note": "2026-11-19 用户截图认领：6 点=政治轨最底行翻面特殊效果格。上组3格(F行)：Ireland +1Str / Monarchy Revolts&Deviltry / Catholicism -1Zeal；下组3格：Irish Troubles 链(Scotland→Parliament→Puritanism Start)。导出标签47-52为随手编号，非卡号。",
   "source": "2026-11-19T10:48:05.686Z",
   "points": [
    {
     "id": "p92",
     "x": 33.2,
     "y": 295.3,
     "semantic": "上组·Ireland·F行翻面效果",
     "note": "+1 Strength to Ireland Army（翻面特殊效果，用户2026-11-19截图确认）"
    },
    {
     "id": "p93",
     "x": 58.4,
     "y": 295,
     "semantic": "上组·Monarchy·F行翻面效果",
     "note": "Revolts & Deviltry / +1 Strength（用户截图确认）"
    },
    {
     "id": "p94",
     "x": 82.9,
     "y": 293.7,
     "semantic": "上组·Catholicism·F行翻面效果",
     "note": "-1 Zeal per turn（用户截图确认）"
    },
    {
     "id": "p95",
     "x": 35.1,
     "y": 467.3,
     "semantic": "下组·Scotland·底部效果格",
     "note": "Irish Troubles 相关三格之一（用户截图确认）"
    },
    {
     "id": "p96",
     "x": 57.7,
     "y": 468,
     "semantic": "下组·Parliament·底部效果格",
     "note": "Irish Troubles 相关三格之一（用户截图确认）"
    },
    {
     "id": "p97",
     "x": 83.2,
     "y": 468.3,
     "semantic": "下组·Puritanism·底部效果格",
     "note": "Irish Troubles / Start 标记格（用户截图确认）"
    }
   ]
  },
  "recovery": {
   "box": [
    441.1,
    308.9,
    573.5,
    381.5
   ],
   "zh": "Recovery 名单区",
   "conf": "user_placed",
   "source": "用户标注 2026-11-25"
  },
  "battle_cards": {
   "draw": [
    575.8,
    376.3,
    667.1,
    448.1
   ],
   "discard": [
    577.2,
    308.9,
    672.2,
    371.7
   ],
   "zh": "战斗事件卡抽/弃牌堆（第 4 步抽卡未实装）",
   "conf": "user_placed",
   "source": "用户标注 2026-11-25"
  }
 },
 "regions_v2": {
  "note": "2026-11-17 用户澄清：格子=深色粗线(部分蓝线)隔开的不规则区域，红数字=区域推进编号0-5；旗徽不重要。据用户手绘标注图 cn_flags_check_final.png 落区域中心/编号/包络。zh 内的数字（如「西部0区」）是标注区名，与 num（推进格序）非同义，前端不得再拼「zh · num 区」。",
  "source": "残酷的必要性/_work/cn_flags_check_final.png（用户红数字+蓝线标注，ground truth）",
  "redline": "底图680px，坐标 conf=pending、verified_by/at 留空；用户复看前不作定稿。区域为不规则多边形，box 仅包络，非精确边界。",
  "zone_army": {
   "scotland": "scotland",
   "ireland": "ireland",
   "north": "north",
   "west": "west"
  },
  "regions": [
   {
    "id": "scot_hi",
    "zh": "Highlands",
    "zone": "scotland",
    "num": 5,
    "cx": 261.3,
    "cy": 122.2,
    "box": [
     233.3,
     102.2,
     311.3,
     162.2
    ],
    "color": "white",
    "conf": "pending"
   },
   {
    "id": "scot_ed",
    "zh": "Edinburgh",
    "zone": "scotland",
    "num": 4,
    "cx": 313.9,
    "cy": 130.5,
    "box": [
     278.9,
     110.5,
     363.9,
     170.5
    ],
    "color": "white",
    "conf": "pending"
   },
   {
    "id": "scot_lot",
    "zh": "Lothian",
    "zone": "scotland",
    "num": 3,
    "cx": 271.7,
    "cy": 234.4,
    "box": [
     231.7,
     209.4,
     321.7,
     269.4
    ],
    "color": "white",
    "conf": "pending"
   },
   {
    "id": "scot_bor",
    "zh": "Borders",
    "zone": "scotland",
    "num": 2,
    "cx": 328.9,
    "cy": 225.1,
    "box": [
     293.9,
     205.1,
     373.9,
     265.1
    ],
    "color": "white",
    "conf": "pending"
   },
   {
    "id": "scot_s",
    "zh": "Northumberland",
    "zone": "scotland",
    "num": 1,
    "cx": 354.5,
    "cy": 255.1,
    "box": [
     324.5,
     230.1,
     394.5,
     290.1
    ],
    "color": "white",
    "conf": "pending"
   },
   {
    "id": "irl_w",
    "zh": "Beyond the Pale",
    "zone": "ireland",
    "num": 5,
    "cx": 120.8,
    "cy": 366.5,
    "box": [
     92.8,
     321.5,
     162.8,
     406.5
    ],
    "color": "green",
    "blue": true,
    "conf": "pending"
   },
   {
    "id": "irl_s",
    "zh": "Munster",
    "zone": "ireland",
    "num": 4,
    "cx": 142.5,
    "cy": 422.3,
    "box": [
     107.5,
     386.3,
     177.5,
     461.3
    ],
    "color": "green",
    "blue": true,
    "conf": "pending"
   },
   {
    "id": "irl_mid",
    "zh": "Leinster",
    "zone": "ireland",
    "num": 3,
    "cx": 156.6,
    "cy": 388.5,
    "box": [
     124.6,
     349.5,
     189.6,
     424.5
    ],
    "color": "green",
    "conf": "pending"
   },
   {
    "id": "irl_n",
    "zh": "Ulster",
    "zone": "ireland",
    "num": 2,
    "cx": 175.2,
    "cy": 278.8,
    "box": [
     137.2,
     249.8,
     217.2,
     319.8
    ],
    "color": "green",
    "conf": "pending"
   },
   {
    "id": "irl_ne",
    "zh": "Irish Troubles",
    "zone": "ireland",
    "num": 1,
    "cx": 228.5,
    "cy": 293.3,
    "box": [
     204.5,
     274.3,
     254.5,
     324.3
    ],
    "color": "green",
    "blue": true,
    "conf": "pending"
   },
   {
    "id": "eng_nn",
    "zh": "Durham",
    "zone": "north",
    "num": 5,
    "cx": 355.0,
    "cy": 299.0,
    "box": [
     327.0,
     273.0,
     402.0,
     333.0
    ],
    "color": "red",
    "conf": "pending"
   },
   {
    "id": "eng_dur",
    "zh": "Chester",
    "zone": "north",
    "num": 4,
    "cx": 332.0,
    "cy": 346.9,
    "box": [
     307.0,
     321.9,
     367.0,
     376.9
    ],
    "color": "red",
    "conf": "pending"
   },
   {
    "id": "eng_york",
    "zh": "York",
    "zone": "north",
    "num": 3,
    "cx": 383.5,
    "cy": 358.7,
    "box": [
     354.5,
     329.7,
     424.5,
     394.7
    ],
    "color": "red",
    "conf": "pending"
   },
   {
    "id": "eng_mid",
    "zh": "Stafford",
    "zone": "north",
    "num": 2,
    "cx": 351.9,
    "cy": 396.7,
    "box": [
     326.9,
     374.7,
     391.9,
     429.7
    ],
    "color": "red",
    "conf": "pending"
   },
   {
    "id": "eng_e",
    "zh": "Nottingham",
    "zone": "north",
    "num": 1,
    "cx": 428.3,
    "cy": 390.3,
    "box": [
     404.3,
     371.3,
     459.3,
     421.3
    ],
    "color": "red",
    "conf": "pending"
   },
   {
    "id": "eng_sw",
    "zh": "Cornwall",
    "zone": "west",
    "num": 5,
    "cx": 268.0,
    "cy": 543.0,
    "box": [
     236.0,
     513.0,
     306.0,
     573.0
    ],
    "color": "yellow",
    "conf": "pending",
    "blue": true
   },
   {
    "id": "eng_w2",
    "zh": "Devon",
    "zone": "west",
    "num": 4,
    "cx": 309.0,
    "cy": 523.0,
    "box": [
     285.0,
     495.0,
     340.0,
     555.0
    ],
    "color": "yellow",
    "conf": "pending",
    "blue": true
   },
   {
    "id": "eng_w1",
    "zh": "Somerset",
    "zone": "west",
    "num": 3,
    "cx": 348.0,
    "cy": 524.0,
    "box": [
     330.0,
     495.0,
     380.0,
     555.0
    ],
    "color": "yellow",
    "conf": "pending"
   },
   {
    "id": "eng_w0",
    "zh": "Sussex",
    "zone": "west",
    "num": 2,
    "cx": 386.8,
    "cy": 506.1,
    "box": [
     366.8,
     479.1,
     426.8,
     539.1
    ],
    "color": "yellow",
    "conf": "pending"
   },
   {
    "id": "eng_s1",
    "zh": "Oxford",
    "zone": "west",
    "num": 1,
    "cx": 394.4,
    "cy": 465.1,
    "box": [
     368.4,
     441.1,
     428.4,
     491.1
    ],
    "color": "yellow",
    "conf": "pending"
   },
   {
    "id": "eng_lon",
    "zh": "London",
    "zone": "west",
    "num": 0,
    "cx": 476.5,
    "cy": 511.7,
    "box": [
     449.5,
     485.7,
     504.5,
     545.7
    ],
    "color": "yellow",
    "conf": "pending"
   }
  ],
  "coord_source": "残酷的必要性/_work/backup/annotations/board-annotations.json（用户用通用标注器在 680×588 底图上重绘，2026-11-18）",
  "coord_applied_on": "2026-11-18",
  "event_markers": {
   "note": "8 个红圈事件标记（卡号含?=待核）。用户标注 ground truth；语义/触发未逐条核实，conf=pending，玩家侧只显卡号不显待核字样。",
   "source": "残酷的必要性/_work/backup/annotations/board-annotations.json（用户用通用标注器在 680×588 底图上重绘，2026-11-18）",
   "markers": [
    {
     "id": "p22",
     "label": "24",
     "cx": 349.8,
     "cy": 365.7,
     "radius": 16,
     "conf": "pending"
    },
    {
     "id": "p23",
     "label": "43",
     "cx": 283.2,
     "cy": 396.4,
     "radius": 16,
     "conf": "pending"
    },
    {
     "id": "p24",
     "label": "36？",
     "cx": 325.1,
     "cy": 398.7,
     "radius": 16,
     "conf": "pending"
    },
    {
     "id": "p25",
     "label": "46",
     "cx": 289.2,
     "cy": 531.1,
     "radius": 16,
     "conf": "pending"
    },
    {
     "id": "p26",
     "label": "39？",
     "cx": 142.6,
     "cy": 210.1,
     "radius": 16,
     "conf": "pending"
    },
    {
     "id": "p27",
     "label": "30",
     "cx": 417.9,
     "cy": 246.1,
     "radius": 16,
     "conf": "pending"
    },
    {
     "id": "p28",
     "label": "34",
     "cx": 374.5,
     "cy": 390.4,
     "radius": 16,
     "conf": "pending"
    },
    {
     "id": "p29",
     "label": "29？",
     "cx": 416.4,
     "cy": 445.8,
     "radius": 16,
     "conf": "pending"
    }
   ]
  }
 },
 "event_markers": {
  "note": "8 个红圈事件标记（卡号含?=待核）。用户标注 ground truth；语义/触发未逐条核实，conf=pending，玩家侧只显卡号不显待核字样。",
  "source": "残酷的必要性/_work/backup/annotations/board-annotations.json（用户用通用标注器在 680×588 底图上重绘，2026-11-18）",
  "markers": [
   {
    "id": "p22",
    "label": "24",
    "cx": 349.8,
    "cy": 365.7,
    "radius": 16,
    "conf": "pending"
   },
   {
    "id": "p23",
    "label": "43",
    "cx": 283.2,
    "cy": 396.4,
    "radius": 16,
    "conf": "pending"
   },
   {
    "id": "p24",
    "label": "36？",
    "cx": 325.1,
    "cy": 398.7,
    "radius": 16,
    "conf": "pending"
   },
   {
    "id": "p25",
    "label": "46",
    "cx": 289.2,
    "cy": 531.1,
    "radius": 16,
    "conf": "pending"
   },
   {
    "id": "p26",
    "label": "39？",
    "cx": 142.6,
    "cy": 210.1,
    "radius": 16,
    "conf": "pending"
   },
   {
    "id": "p27",
    "label": "30",
    "cx": 417.9,
    "cy": 246.1,
    "radius": 16,
    "conf": "pending"
   },
   {
    "id": "p28",
    "label": "34",
    "cx": 374.5,
    "cy": 390.4,
    "radius": 16,
    "conf": "pending"
   },
   {
    "id": "p29",
    "label": "29？",
    "cx": 416.4,
    "cy": 445.8,
    "radius": 16,
    "conf": "pending"
   }
  ]
 },
 "event_deck": {
  "box": [
   105,
   490,
   270,
   585
  ],
  "zh": "事件卡抽/弃牌堆（DRAW/DISCARD FILE）",
  "piles": {
   "draw": [
    105,
    485,
    168,
    573
   ],
   "discard": [
    174,
    485,
    237,
    573
   ],
   "conf": "pixel_measured",
   "note": "2026-11-21 从 board.png 逐像素测灰框边界（DRAW 105-168 / DISCARD 174-237，y 485-573）；整块 box 原值含右侧海面，保留不动。"
  }
 },
 "forts": {
  "edinburgh": {
   "en": "Edinburgh",
   "zh": "爱丁堡",
   "cx": 295,
   "cy": 185,
   "conf": "med",
   "note": "苏格兰南部六边形；用户报初版偏左，右修约 7px",
   "area": {
    "zone": "scotland",
    "num": 4,
    "conf": "A_user_20261126",
    "source": "用户 2026-11-26 实读：爱丁堡 = 苏格兰 4 格"
   },
   "vp": {
    "blue": 1,
    "red": 1
   }
  },
  "hull": {
   "en": "Hull",
   "zh": "赫尔",
   "cx": 408,
   "cy": 340,
   "conf": "med",
   "note": "英格兰东北红区；初版严重偏右偏上，左修约 22px、下修约 55px",
   "area": {
    "zone": "north",
    "num": 3,
    "conf": "A_user_20261126",
    "source": "用户 2026-11-26 实读：赫尔 = 北 3 格"
   },
   "vp": {
    "blue": 1,
    "red": 1
   }
  },
  "dublin": {
   "en": "Dublin",
   "zh": "都柏林",
   "cx": 180,
   "cy": 370,
   "conf": "med",
   "note": "爱尔兰岛绿区中部；初版偏左上",
   "area": {
    "zone": "ireland",
    "num": 3,
    "conf": "A_photo_box",
    "source": "cx=180,cy=370 ∈ irl_mid box[124.6,349.5,189.6,424.5]"
   },
   "vp": {
    "blue": 1,
    "red": 1,
    "conf": "errata_C",
    "source": "勘误docx+规则书p15"
   }
  },
  "oxford": {
   "en": "Oxford",
   "zh": "牛津",
   "cx": 390,
   "cy": 430,
   "conf": "med",
   "note": "英格兰中部红区；初版偏上",
   "areas": [
    {
     "zone": "north",
     "num": 1,
     "conf": "A_user_20261126",
     "source": "用户 2026-11-26 实读：牛津 = 北/西两区交界的 1 格"
    },
    {
     "zone": "west",
     "num": 1,
     "conf": "A_user_20261126",
     "source": "用户 2026-11-26 实读：牛津 = 北/西两区交界的 1 格"
    }
   ],
   "vp": {
    "blue": 1,
    "red": 1
   }
  },
  "bristol": {
   "en": "Bristol",
   "zh": "布里斯托尔",
   "cx": 337,
   "cy": 485,
   "conf": "med",
   "note": "英格兰西南黄区；初版偏上",
   "area": {
    "zone": "west",
    "num": 3,
    "conf": "A_user_20261126",
    "source": "用户 2026-11-26 实读：布里斯托尔 = 西 3 格"
   },
   "vp": {
    "blue": 1,
    "red": 1
   }
  },
  "london": {
   "en": "London",
   "zh": "伦敦",
   "cx": 443,
   "cy": 475,
   "conf": "med",
   "note": "英格兰东南黄区；二修 (440,500) 用户报偏下出框（六边形底约 y=490），上修至 475；放大图 _london_zoom.png",
   "vp": {
    "blue": 0,
    "red": 0,
    "note": "印3 Zeal"
   }
  }
 },
 "zeal_cells": [
  {
   "n": 0,
   "cx": 539,
   "cy": 563,
   "conf": "med"
  },
  {
   "n": 1,
   "cx": 562,
   "cy": 563,
   "conf": "med"
  },
  {
   "n": 2,
   "cx": 584,
   "cy": 563,
   "conf": "med"
  },
  {
   "n": 3,
   "cx": 607,
   "cy": 563,
   "conf": "med"
  },
  {
   "n": 4,
   "cx": 629,
   "cy": 563,
   "conf": "med"
  },
  {
   "n": 5,
   "cx": 652,
   "cy": 563,
   "conf": "med"
  },
  {
   "n": 6,
   "cx": 653,
   "cy": 542.2,
   "conf": "user_annotated",
   "note": "2026-11-19 用户标注实测覆盖旧外推值（原 §四 y≈517）。"
  },
  {
   "n": 7,
   "cx": 651.7,
   "cy": 519.2,
   "conf": "user_annotated",
   "note": "2026-11-19 用户标注实测覆盖旧外推值（原 §四 y≈495）。"
  },
  {
   "n": 8,
   "cx": 651,
   "cy": 496.2,
   "conf": "user_annotated",
   "note": "2026-11-19 用户标注实测覆盖旧外推值（原 §四 y≈472）。"
  },
  {
   "n": 9,
   "cx": 652.6,
   "cy": 473.5,
   "conf": "user_annotated",
   "note": "2026-11-19 用户标注实测覆盖旧外推值（原 §四 y≈450）。"
  }
 ],
 "political_table": {
  "outer": {
   "x0": 18,
   "y0": 128,
   "x1": 100,
   "y1": 495,
   "conf": "user_confirmed"
  },
  "groups": [
   {
    "name": "royalist",
    "zh": "上组 FORCES OF…（王党侧）",
    "cols_x": [
     34,
     59,
     85
    ],
    "rows_y": [
     146.0,
     172.2,
     195.4,
     219.3,
     244.9,
     269.9,
     293.0
    ],
    "ratings": [
     "A",
     "A",
     "B",
     "C",
     "C",
     "D",
     "F"
    ],
    "conf": "pending",
    "note": "列→轨对应顺序未用高清图确认；行 y 按外框均分推定",
    "targets": [
     [
      4,
      4,
      5
     ],
     [
      4,
      4,
      4
     ],
     [
      3,
      3,
      3
     ],
     [
      3,
      3,
      3
     ],
     [
      4,
      4,
      4
     ],
     [
      4,
      4,
      4
     ],
     [
      null,
      null,
      null
     ]
    ],
    "vp": [
     [
      [
       0,
       0
      ],
      [
       1,
       0
      ],
      [
       0,
       0
      ]
     ],
     [
      [
       0,
       0
      ],
      [
       0,
       1
      ],
      [
       0,
       1
      ]
     ],
     [
      [
       0,
       1
      ],
      [
       0,
       3
      ],
      [
       0,
       2
      ]
     ],
     [
      [
       0,
       1
      ],
      [
       0,
       3
      ],
      [
       0,
       2
      ]
     ],
     [
      [
       0,
       2
      ],
      [
       0,
       3
      ],
      [
       0,
       3
      ]
     ],
     [
      [
       0,
       2
      ],
      [
       0,
       3
      ],
      [
       0,
       3
      ]
     ],
     [
      [
       0,
       2
      ],
      [
       0,
       3
      ],
      [
       0,
       3
      ]
     ]
    ],
    "targets_note": "2026-11-23 按7行重排：前6行沿用实读目标数；第7行是翻面格（头像/效果），无掷骰目标数，null。",
    "rows_y_note": "2026-11-19 v3 用户实测：每行 y=3 列标注点均值；列 x 保持推定值(拖动微动不计)。",
    "ratings_note": "2026-11-23 用户现场指认：每行左侧印刷字母逐行照录（上组 AABCCDF / 下组 ABCDDFF），共7行=6数字行+1翻面行；旧的 ABCDEF 6行是臆造E并把翻面行错当数字F行。"
   },
   {
    "name": "parliament",
    "zh": "下组 FORCES OF GODLY RULE AND REBELLION（议会侧）",
    "cols_x": [
     34,
     59,
     85
    ],
    "rows_y": [
     319.2,
     344.3,
     367,
     396.8,
     417.0,
     446.3,
     470.0
    ],
    "ratings": [
     "A",
     "B",
     "C",
     "D",
     "D",
     "F",
     "F"
    ],
    "conf": "pending",
    "note": "2026-11-19 用户标注实测：E/F 行 y 已按用户拖动修正；列 x 保持原推定值(拖动微动不计)；列→轨顺序仍待高清图确认(N-03)。",
    "targets": [
     [
      4,
      5,
      5
     ],
     [
      4,
      4,
      4
     ],
     [
      3,
      3,
      3
     ],
     [
      3,
      3,
      3
     ],
     [
      2,
      2,
      2
     ],
     [
      2,
      2,
      2
     ],
     [
      null,
      null,
      null
     ]
    ],
    "vp": [
     [
      [
       1,
       0
      ],
      [
       2,
       0
      ],
      [
       2,
       0
      ]
     ],
     [
      [
       1,
       0
      ],
      [
       2,
       0
      ],
      [
       1,
       0
      ]
     ],
     [
      [
       0,
       0
      ],
      [
       1,
       0
      ],
      [
       0,
       0
      ]
     ],
     [
      [
       0,
       0
      ],
      [
       1,
       0
      ],
      [
       0,
       0
      ]
     ],
     [
      [
       0,
       0
      ],
      [
       0,
       0
      ],
      [
       0,
       0
      ]
     ],
     [
      [
       0,
       0
      ],
      [
       0,
       0
      ],
      [
       0,
       0
      ]
     ],
     [
      [
       0,
       1
      ],
      [
       0,
       2
      ],
      [
       0,
       2
      ]
     ]
    ],
    "targets_note": "2026-11-23 按7行重排：前6行沿用实读目标数；第7行是翻面格（头像/效果），无掷骰目标数，null。",
    "rows_y_note": "2026-11-19 v3 用户实测：每行 y=3 列标注点均值；列 x 保持推定值(拖动微动不计)。",
    "ratings_note": "2026-11-23 用户现场指认：每行左侧印刷字母逐行照录（上组 AABCCDF / 下组 ABCDDFF），共7行=6数字行+1翻面行；旧的 ABCDEF 6行是臆造E并把翻面行错当数字F行。"
   }
  ],
  "track_order": {
   "royalist": [
    "ireland",
    "monarchy",
    "catholicism"
   ],
   "parliament": [
    "scotland",
    "parliament",
    "puritanism"
   ],
   "conf": "photo_verified",
   "note": "原为 pending 推定；2026-11-19 用户供豪华版实拍 pic7869656.webp 逐列放大确证，A级。底图 board.png 本身=豪华版扫描(pic7439496)，属同版本核对。N-03 关闭。",
   "verified_by_photo": "D:/下载/pic7869656.webp（豪华版实拍图，2026-11-19 用户供；1600x1200，左下Worthington标识，与在册 pic7627256/60/63 同系列）",
   "evidence": "实拍放大：上组三列顶栏印刷 IRELAND/MONARCHY/CATHOLICISM，Catholicism头像压第三列C行、Monarchy压第二列；下组手写 Scotland/Parliament/Puritanism，Parliament/Puritanism头像压第二/三列。与推定顺序完全一致。"
  },
  "redline": "两套信息勿混：行评级 A-F（格外侧字母，决定政治反应/失败条件）vs 格内目标数（掷骰阈值）。用户 2026-11-19 指出此前 preset 标签只写字母评级、漏掉格内数字。",
  "vp_note": "2026-11-24 逐格三角表 groups[].vp = 7 行 × 3 列，每格 [蓝▲, 红▼]；列序同 track_order。来源 art/cn/board.png 8–18 倍放大逐格实读（not 推算）。规则依据 [5.0]：「i riquadri dove si trovano i segnalini potrebbero contenere dei triangoli blu/rossi, e se è così vi faranno incrementare/diminuire il vostro punteggio」+「La somma di tutti i triangoli forma il vostro punteggio finale」；组件页 p1「Il numero di triangoli ... indica i Punti Vittoria guadagnati (blu) o perduti (rosso)」。终局按 6 条轨标记各自所在格的三角求和，既非按字母段也非按行号。r0/r6 的格内文字（+1 Zeal、Revolt & Deviltry +1 Strength 等）属翻面/效果层，未计入 vp。",
  "symbols": {
   "note": "格内除了评级字母(格外)、目标数(数字)之外，还有印刷三角符号：红倒三角▼(部分行格底部,数量1-3)与蓝正三角▲(下组顶行/部分格)。实拍 pic7869656 确认它们是格内印刷提示(政治反应/VP/翻面)，不是数字。2026-11-24 已按 [5.0] 逐格登记进 groups[].vp（见 vp_note）。",
   "source": "pic7869656.webp 豪华版实拍放大",
   "conf": "photo_verified_presence"
  },
  "flip": {
   "note": "2026-11-23 订正：翻面行是每组第7行（索引6，印刷字母 F），旧的 row=5 是把臆造 E 挤进6行导致的错位。",
   "row": 6,
   "cell_effects": {
    "note": "2026-11-24 22:0x 用户裁决：按政治表左中右三列（track_order photo_verified）+ 上下两组 A/F 行逐格落位。A 格=顶行 row0；F 格=翻面行 row6（flip.row）。-1 Zeal per turn 属下组议会侧 Puritanism，非 roy（用户明确纠正）。仅展示层，规则数值零改。",
    "source": "用户 2026-11-24 截图（B3 反馈，英文原文照抄）+ 22:0x 用户口头定位（左中右/上下两半、-1 Zeal 非 roy）",
    "conf": "user_placed_by_position",
    "royalist": {
     "A": [
      {
       "text": "-1 Strength to Treason Army",
       "cell": {
        "track": "ireland",
        "row": 0,
        "end": "A"
       },
       "conf": "user_placed_by_position"
      },
      {
       "text": "+1 Zeal per turn",
       "cell": {
        "track": "catholicism",
        "row": 0,
        "end": "A"
       },
       "conf": "rule_10_housekeeping_printed",
       "note": "规则书整理阶段：Catholicism 在最高格 +1 Zeal；豪华版实拍顶行印刷 '+1 Zeal per turn'（_read_tmp/rowA_up.png）。展示层，数值零改。"
      }
     ],
     "F": [
      {
       "text": "Revolt & Deviltry +1 Strength",
       "cell": {
        "track": "monarchy",
        "row": 6,
        "end": "F"
       },
       "conf": "user_placed_by_position"
      }
     ]
    },
    "parliament": {
     "A": [
      {
       "text": "-1 Strength to Scotland Army",
       "cell": {
        "track": "scotland",
        "row": 0,
        "end": "A"
       },
       "conf": "rule_6_6_3_scotland_minus1",
       "note": "规则[6.6.3]：Scotland 最高格(A行)放 -1 Strength；豪华版实拍顶行印刷同文（_read_tmp/rowA_dn.png）。展示层，数值零改。"
      }
     ],
     "F": [
      {
       "text": "-1 Strength to Scotland Army",
       "cell": {
        "track": "scotland",
        "row": 6,
        "end": "F"
       },
       "conf": "rule_6_6_3_scotland_minus1",
       "note": "规则[6.6.3]：Scotland 最高格(A行)放 -1 Strength；最低格(F行)+1 Strength。"
      },
      {
       "text": "Cannot Fortify London",
       "cell": {
        "track": "parliament",
        "row": 6,
        "end": "F"
       },
       "conf": "user_placed_by_position"
      },
      {
       "text": "-1 Zeal per turn",
       "cell": {
        "track": "puritanism",
        "row": 6,
        "end": "F"
       },
       "conf": "user_placed_by_position",
       "note": "用户 22:0x 纠正：属下组议会侧 Puritanism，非 roy 侧。"
      }
     ]
    }
   },
   "cells": {
    "ireland": {
     "row": 5,
     "front": "cn.af.02",
     "effect": "爱尔兰军 +1 强度",
     "counter": "cn.ab.06",
     "conf": "user_confirmed"
    },
    "monarchy": {
     "row": 5,
     "front": "cn.af.01",
     "effect": "Revolt / Deviltry +1 强度",
     "counter": "cn.ab.07",
     "conf": "user_confirmed"
    },
    "catholicism": {
     "row": 5,
     "front": "cn.bf.01",
     "effect": "整理阶段 +1 热忱",
     "counter": "cn.bb.05",
     "conf": "user_confirmed",
     "dev_note": "印刷格 p94 标注 -1 Zeal/turn，与规则书 [6.3] 及实体标记 cn.bb.05 的 +1 冲突；按 +1 实装，待实卡复核。"
    },
    "scotland": {
     "row": 5,
     "front": "cn.af.03",
     "back": "cn.ab.01",
     "effect": "苏格兰军 -1 强度",
     "counter": "cn.ab.05",
     "conf": "pending_effect"
    },
    "parliament": {
     "row": 5,
     "front": "cn.bf.02",
     "back": "cn.ab.02",
     "effect": "不能设防伦敦",
     "counter": "cn.bb.04",
     "conf": "pending_effect"
    },
    "puritanism": {
     "row": 5,
     "front": "cn.bf.04",
     "back": "cn.ab.03",
     "effect": "整理阶段 -1 热忱",
     "counter": "cn.bb.07",
     "conf": "pending_effect"
    }
   },
   "start_col": "puritanism"
  },
  "note": "2026-11-23 用户裁决：政治表上下各7行，印刷字母上组 AABCCDF / 下组 ABCDDFF；评级档位仍 A-F 六档（规则层 ratingNames 不变），版图行标签与翻面行号按本表。"
 },
 "army_tracks": {
  "note": "4 军 0-5 区推进轨道。区域格心未在 680px 图上逐格实测（N-06），不编坐标；前端按轨道序号在面板渲染，不上版图贴片。",
  "north": {
   "zh": "北军",
   "region_box": null,
   "cells": null,
   "conf": "pending"
  },
  "west": {
   "zh": "西军",
   "region_box": null,
   "cells": null,
   "conf": "pending"
  },
  "ireland": {
   "zh": "爱尔兰军",
   "region_box": null,
   "cells": null,
   "conf": "pending"
  },
  "scotland": {
   "zh": "苏格兰军",
   "region_box": null,
   "cells": null,
   "conf": "pending"
  }
 },
 "battle_display": {
  "note": "2026-11-25 用户标注实测（13 框，标注器导出 board-annotations.json）。sections=四区整条框（高度随席位数不同，不是四等分）；pools_v2=两侧兵种池分块。旧 era_bars / pools.box 仅作兜底，标 superseded。",
  "era_bars": {
   "box": [
    455,
    30,
    570,
    205
   ],
   "cells": null,
   "conf": "pending",
   "superseded_by": "sections"
  },
  "pools": {
   "box": [
    570,
    10,
    665,
    205
   ],
   "cells": null,
   "conf": "pending",
   "superseded_by": "pools_v2"
  },
  "conf": "user_placed",
  "source": "用户标注 2026-11-25",
  "sections": {
   "first": [
    459,
    13.4,
    575,
    36.6
   ],
   "third": [
    462.8,
    37.3,
    559.3,
    111.4
   ],
   "fourth": [
    463.5,
    118.9,
    563.0,
    187.7
   ],
   "second": [
    454.6,
    189.9,
    566.8,
    219.1
   ]
  },
  "pools_v2": {
   "royalist": {
    "cav": [
     356.6,
     11.2,
     444.1,
     50.1
    ],
    "inf": [
     356.6,
     50.8,
     440.4,
     216.9
    ]
   },
   "parliament": {
    "named": [
     579.5,
     13.4,
     668.5,
     53.8
    ],
    "cav": [
     581.7,
     55.3,
     667.0,
     91.2
    ],
    "inf": [
     580.2,
     112.9,
     667.7,
     219.1
    ]
   }
  }
 }
},
	"FLIP_CELL_EFFECTS": {
 "note": "2026-11-24 22:0x 用户裁决：按政治表左中右三列（track_order photo_verified）+ 上下两组 A/F 行逐格落位。A 格=顶行 row0；F 格=翻面行 row6（flip.row）。-1 Zeal per turn 属下组议会侧 Puritanism，非 roy（用户明确纠正）。仅展示层，规则数值零改。",
 "source": "用户 2026-11-24 截图（B3 反馈，英文原文照抄）+ 22:0x 用户口头定位（左中右/上下两半、-1 Zeal 非 roy）",
 "conf": "user_placed_by_position",
 "royalist": {
  "A": [
   {
    "text": "-1 Strength to Treason Army",
    "cell": {
     "track": "ireland",
     "row": 0,
     "end": "A"
    },
    "conf": "user_placed_by_position"
   },
   {
    "text": "+1 Zeal per turn",
    "cell": {
     "track": "catholicism",
     "row": 0,
     "end": "A"
    },
    "conf": "rule_10_housekeeping_printed",
    "note": "规则书整理阶段：Catholicism 在最高格 +1 Zeal；豪华版实拍顶行印刷 '+1 Zeal per turn'（_read_tmp/rowA_up.png）。展示层，数值零改。"
   }
  ],
  "F": [
   {
    "text": "Revolt & Deviltry +1 Strength",
    "cell": {
     "track": "monarchy",
     "row": 6,
     "end": "F"
    },
    "conf": "user_placed_by_position"
   }
  ]
 },
 "parliament": {
  "A": [
   {
    "text": "-1 Strength to Scotland Army",
    "cell": {
     "track": "scotland",
     "row": 0,
     "end": "A"
    },
    "conf": "rule_6_6_3_scotland_minus1",
    "note": "规则[6.6.3]：Scotland 最高格(A行)放 -1 Strength；豪华版实拍顶行印刷同文（_read_tmp/rowA_dn.png）。展示层，数值零改。"
   }
  ],
  "F": [
   {
    "text": "-1 Strength to Scotland Army",
    "cell": {
     "track": "scotland",
     "row": 6,
     "end": "F"
    },
    "conf": "rule_6_6_3_scotland_minus1",
    "note": "规则[6.6.3]：Scotland 最高格(A行)放 -1 Strength；最低格(F行)+1 Strength。"
   },
   {
    "text": "Cannot Fortify London",
    "cell": {
     "track": "parliament",
     "row": 6,
     "end": "F"
    },
    "conf": "user_placed_by_position"
   },
   {
    "text": "-1 Zeal per turn",
    "cell": {
     "track": "puritanism",
     "row": 6,
     "end": "F"
    },
    "conf": "user_placed_by_position",
    "note": "用户 22:0x 纠正：属下组议会侧 Puritanism，非 roy 侧。"
   }
  ]
 }
},
	"COUNTERS_META": {
 "generated": "2026-11-18T18:08:32",
 "method": "v9 两步重切：v7 src_box 外扩粗切 → 逐行切痕扫描（形态A 纸→灰带→墨 / 形态B 墨→凹点→墨） → 中位投票(rect)/包络(hex·circle·cross) → 兜底链 override>scan>mirror>median>v8",
 "canon_sizes": {
  "portrait": [
   60,
   54
  ],
  "hex": [
   58,
   52
  ],
  "rect": [
   46,
   46
  ],
  "army": [
   100,
   52
  ],
  "cross": [
   78,
   66
  ],
  "card": [
   44,
   74
  ],
  "circle": [
   44,
   40
  ],
  "bigcard": [
   56,
   74
  ]
 },
 "source_plates": null,
 "plate_pairing_confirmed": null,
 "naming": "cn.<板面>.<序号>：af=板A正 ab=板A背 bf=板B正 bb=板B背；序号板内自上而下、自左而右（v7 重排）",
 "caveat": null,
 "count": 197,
 "semantic_generated": "2026-11-18",
 "semantic_legend": "A=文字/图案直接可读；B=图案+印刷规律推定；C=待核"
},
	"SEM_CLASSES": {
 "pol": {
  "zh": "政治/轨道标记",
  "order": 1
 },
 "army": {
  "zh": "军队算子（含混乱面）",
  "order": 2
 },
 "fort": {
  "zh": "要塞与设防（六边形）",
  "order": 3
 },
 "mod": {
  "zh": "强度/DRM 修正",
  "order": 4
 },
 "mark": {
  "zh": "Zeal 与叛乱/动乱",
  "order": 5
 },
 "unit": {
  "zh": "编队卡与战斗单位",
  "order": 6
 },
 "back": {
  "zh": "卡背/纹章面",
  "order": 7
 },
 "misc": {
  "zh": "徽记/未定",
  "order": 8
 }
},
	"COUNTERS": [
 {
  "id": "cn.af.01",
  "file": "cn.af.01.png",
  "plate": "A_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   4,
   27,
   60,
   84
  ],
  "semantic": "Monarchy 王权标记",
  "pair": "cn.ab.07",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Monarchy",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.02",
  "file": "cn.af.02.png",
  "plate": "A_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   60,
   27,
   116,
   84
  ],
  "semantic": "Ireland 爱尔兰标记",
  "pair": "cn.ab.06",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Ireland",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.03",
  "file": "cn.af.03.png",
  "plate": "A_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   116,
   27,
   172,
   84
  ],
  "semantic": "Scotland 苏格兰标记",
  "pair": "cn.ab.05",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Scotland",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.04",
  "file": "cn.af.04.png",
  "plate": "A_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   174,
   30,
   224,
   84
  ],
  "semantic": "1640–1653 战争年份徽记（非算子？待核）",
  "pair": null,
  "pair_iou": null,
  "geometry": "v9-cutline",
  "semantic_class": "misc",
  "semantic_text": "1640 N 1653",
  "semantic_conf": "C"
 },
 {
  "id": "cn.af.05",
  "file": "cn.af.05.png",
  "plate": "A_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   225,
   31,
   278,
   81
  ],
  "semantic": "Zeal 2 点数标记",
  "pair": "cn.ab.04",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Zeal 2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.06",
  "file": "cn.af.06.png",
  "plate": "A_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   277,
   32,
   333,
   81
  ],
  "semantic": "Zeal 2 点数标记",
  "pair": "cn.ab.01",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Zeal 2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.07",
  "file": "cn.af.07.png",
  "plate": "A_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   340,
   32,
   387,
   80
  ],
  "semantic": "Zeal 2 点数标记",
  "pair": "cn.ab.02",
  "pair_iou": 0.88,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Zeal 2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.08",
  "file": "cn.af.08.png",
  "plate": "A_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   395,
   32,
   444,
   79
  ],
  "semantic": "Zeal 2 点数标记",
  "pair": "cn.ab.03",
  "pair_iou": 0.86,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Zeal 2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.09",
  "file": "cn.af.09.png",
  "plate": "A_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   310,
   98,
   367,
   148
  ],
  "semantic": "Clubmen 1 民团标记",
  "pair": "cn.ab.08",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Clubmen 1",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.10",
  "file": "cn.af.10.png",
  "plate": "A_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   384,
   98,
   441,
   149
  ],
  "semantic": "Clubmen 1 民团标记",
  "pair": "cn.ab.09",
  "pair_iou": 0.88,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Clubmen 1",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.11",
  "file": "cn.af.11.png",
  "plate": "A_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   8,
   100,
   50,
   143
  ],
  "semantic": "强度 +1",
  "pair": "cn.ab.16",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.12",
  "file": "cn.af.12.png",
  "plate": "A_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   50,
   100,
   93,
   143
  ],
  "semantic": "强度 +1",
  "pair": "cn.ab.15",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.13",
  "file": "cn.af.13.png",
  "plate": "A_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   93,
   100,
   135,
   143
  ],
  "semantic": "强度 +1",
  "pair": "cn.ab.14",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.14",
  "file": "cn.af.14.png",
  "plate": "A_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   135,
   100,
   177,
   143
  ],
  "semantic": "强度 +1",
  "pair": "cn.ab.13",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.15",
  "file": "cn.af.15.png",
  "plate": "A_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   177,
   100,
   219,
   143
  ],
  "semantic": "强度 +2",
  "pair": "cn.ab.12",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+2 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.16",
  "file": "cn.af.16.png",
  "plate": "A_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   219,
   100,
   262,
   143
  ],
  "semantic": "强度 +2",
  "pair": "cn.ab.11",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+2 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.17",
  "file": "cn.af.17.png",
  "plate": "A_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   262,
   100,
   304,
   143
  ],
  "semantic": "强度 +2",
  "pair": "cn.ab.10",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+2 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.18",
  "file": "cn.af.18.png",
  "plate": "A_front",
  "face": "front",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   211,
   162,
   308,
   218
  ],
  "semantic": "苏格兰军 · 3（带肖像，开局旁置·第二枚）",
  "pair": "cn.ab.18",
  "pair_iou": 0.91,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "SCOTLAND 3",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.19",
  "file": "cn.af.19.png",
  "plate": "A_front",
  "face": "front",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   313,
   163,
   408,
   218
  ],
  "semantic": "爱尔兰军 · 5",
  "pair": "cn.ab.17",
  "pair_iou": 0.92,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "IRELAND 5 · [Cefalu?] Legion From 8 April",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.20",
  "file": "cn.af.20.png",
  "plate": "A_front",
  "face": "front",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   108,
   164,
   207,
   218
  ],
  "semantic": "苏格兰军 · 3（带肖像，开局旁置）",
  "pair": "cn.ab.19",
  "pair_iou": 0.91,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "SCOTLAND 3",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.21",
  "file": "cn.af.21.png",
  "plate": "A_front",
  "face": "front",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   4,
   165,
   99,
   218
  ],
  "semantic": "苏格兰军 · 3（Ready，无肖像）",
  "pair": "cn.ab.20",
  "pair_iou": 0.93,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "SCOTLAND 3",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.22",
  "file": "cn.af.22.png",
  "plate": "A_front",
  "face": "front",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   352,
   221,
   426,
   284
  ],
  "semantic": "设防/控制标记（六边形红十字，背面皇家纹章）",
  "pair": "cn.ab.21",
  "pair_iou": 0.91,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.23",
  "file": "cn.af.23.png",
  "plate": "A_front",
  "face": "front",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   352,
   284,
   426,
   348
  ],
  "semantic": "设防/控制标记（六边形红十字，背面皇家纹章）",
  "pair": "cn.ab.22",
  "pair_iou": 0.92,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.24",
  "file": "cn.af.24.png",
  "plate": "A_front",
  "face": "front",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   352,
   348,
   426,
   411
  ],
  "semantic": "设防/控制标记（六边形红十字，背面皇家纹章）",
  "pair": "cn.ab.23",
  "pair_iou": 0.94,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.25",
  "file": "cn.af.25.png",
  "plate": "A_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   11,
   232,
   60,
   282
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.ab.27",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.26",
  "file": "cn.af.26.png",
  "plate": "A_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   66,
   232,
   115,
   282
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.ab.26",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.27",
  "file": "cn.af.27.png",
  "plate": "A_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   121,
   232,
   172,
   282
  ],
  "semantic": "编队卡 · 强度 4",
  "pair": "cn.ab.25",
  "pair_iou": 0.81,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.28",
  "file": "cn.af.28.png",
  "plate": "A_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   176,
   232,
   227,
   283
  ],
  "semantic": "编队卡 · 5 Ironsides",
  "pair": "cn.ab.28",
  "pair_iou": 0.44,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5 Ironsides",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.29",
  "file": "cn.af.29.png",
  "plate": "A_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   232,
   232,
   282,
   284
  ],
  "semantic": "编队卡 · 6 Cromwell",
  "pair": "cn.ab.24",
  "pair_iou": 0.73,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "6 Cromwell",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.30",
  "file": "cn.af.30.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   177,
   300,
   214,
   372
  ],
  "semantic": "战斗事件卡 · EVENT 2",
  "pair": "cn.ab.31",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "2 EVENT",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.31",
  "file": "cn.af.31.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   121,
   302,
   158,
   372
  ],
  "semantic": "战斗事件卡 · EVENT 2",
  "pair": "cn.ab.32",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "2 EVENT",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.32",
  "file": "cn.af.32.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   10,
   303,
   47,
   372
  ],
  "semantic": "编队卡 · 强度 1",
  "pair": "cn.ab.34",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "1",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.33",
  "file": "cn.af.33.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   66,
   303,
   102,
   372
  ],
  "semantic": "编队卡 · 强度 1",
  "pair": "cn.ab.33",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "1",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.34",
  "file": "cn.af.34.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   232,
   303,
   269,
   372
  ],
  "semantic": "战斗事件卡 · EVENT 2",
  "pair": "cn.ab.30",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "2 EVENT",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.35",
  "file": "cn.af.35.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   287,
   303,
   324,
   372
  ],
  "semantic": "编队卡 · 强度 1",
  "pair": "cn.ab.29",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "1",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.36",
  "file": "cn.af.36.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   232,
   388,
   270,
   461
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.ab.35",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.37",
  "file": "cn.af.37.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   10,
   392,
   47,
   462
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.ab.39",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.38",
  "file": "cn.af.38.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   66,
   392,
   103,
   461
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.ab.38",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.39",
  "file": "cn.af.39.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   121,
   392,
   158,
   462
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.ab.37",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.40",
  "file": "cn.af.40.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   176,
   392,
   215,
   461
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.ab.36",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.41",
  "file": "cn.af.41.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   285,
   392,
   324,
   462
  ],
  "semantic": "编队卡 · 4 London Trained Bands",
  "pair": "cn.ab.40",
  "pair_iou": 0.53,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4 London Trained Bands",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.42",
  "file": "cn.af.42.png",
  "plate": "A_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   363,
   416,
   413,
   466
  ],
  "semantic": "Irish Troubles 爱尔兰动乱标记",
  "pair": "cn.ab.41",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Irish Troubles",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.43",
  "file": "cn.af.43.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   175,
   480,
   213,
   552
  ],
  "semantic": "编队卡 · 5 New Model Army",
  "pair": "cn.ab.49",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5 New Model Army",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.44",
  "file": "cn.af.44.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   287,
   480,
   324,
   551
  ],
  "semantic": "编队卡 · 强度 5",
  "pair": "cn.ab.44",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.45",
  "file": "cn.af.45.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   10,
   481,
   48,
   551
  ],
  "semantic": "编队卡 · 强度 4",
  "pair": "cn.ab.47",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.46",
  "file": "cn.af.46.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   121,
   481,
   158,
   552
  ],
  "semantic": "编队卡 · 强度 4",
  "pair": "cn.ab.45",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.47",
  "file": "cn.af.47.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   65,
   482,
   102,
   551
  ],
  "semantic": "编队卡 · 强度 4",
  "pair": "cn.ab.46",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.48",
  "file": "cn.af.48.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   231,
   482,
   268,
   552
  ],
  "semantic": "编队卡 · 5 New Model Army",
  "pair": "cn.ab.48",
  "pair_iou": 0.69,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5 New Model Army",
  "semantic_conf": "A"
 },
 {
  "id": "cn.af.49",
  "file": "cn.af.49.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   341,
   482,
   379,
   551
  ],
  "semantic": "编队卡 · 强度 5",
  "pair": "cn.ab.43",
  "pair_iou": 0.73,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5",
  "semantic_conf": "B"
 },
 {
  "id": "cn.af.50",
  "file": "cn.af.50.png",
  "plate": "A_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   398,
   482,
   434,
   551
  ],
  "semantic": "编队卡 · 强度 6",
  "pair": "cn.ab.42",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "6",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.01",
  "file": "cn.ab.01.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   130,
   29,
   175,
   78
  ],
  "semantic": "FREE Scotland（苏格兰标记背面）",
  "pair": "cn.af.06",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "FREE Scotland",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.02",
  "file": "cn.ab.02.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   75,
   30,
   120,
   80
  ],
  "semantic": "FREE Parliament（议会标记背面）",
  "pair": "cn.af.07",
  "pair_iou": 0.88,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "FREE Parliament",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.03",
  "file": "cn.ab.03.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   21,
   32,
   65,
   77
  ],
  "semantic": "FREE Puritanism（清教标记背面）",
  "pair": "cn.af.08",
  "pair_iou": 0.86,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "FREE Puritanism",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.04",
  "file": "cn.ab.04.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   185,
   33,
   230,
   77
  ],
  "semantic": "FREE · 围攻不影响牛津",
  "pair": "cn.af.05",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "FREE Siege will not affect Oxford",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.05",
  "file": "cn.ab.05.png",
  "plate": "A_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   289,
   36,
   345,
   85
  ],
  "semantic": "苏格兰军 −1 强度",
  "pair": "cn.af.03",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "-1 Strength to Scotland Army",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.06",
  "file": "cn.ab.06.png",
  "plate": "A_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   345,
   36,
   402,
   85
  ],
  "semantic": "爱尔兰军 +1 强度",
  "pair": "cn.af.02",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "+1 Strength to Ireland Army",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.07",
  "file": "cn.ab.07.png",
  "plate": "A_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   402,
   36,
   458,
   85
  ],
  "semantic": "王权 +1 强度（叛乱与妖术）",
  "pair": "cn.af.01",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Revolts and Deviltry +1 Strength",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.08",
  "file": "cn.ab.08.png",
  "plate": "A_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   93,
   95,
   151,
   149
  ],
  "semantic": "Mutiny +2 兵变标记",
  "pair": "cn.af.09",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Mutiny +2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.09",
  "file": "cn.ab.09.png",
  "plate": "A_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   19,
   96,
   77,
   149
  ],
  "semantic": "Mutiny +2 兵变标记",
  "pair": "cn.af.10",
  "pair_iou": 0.88,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Mutiny +2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.10",
  "file": "cn.ab.10.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   157,
   100,
   199,
   140
  ],
  "semantic": "强度 −2",
  "pair": "cn.af.17",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-2 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.11",
  "file": "cn.ab.11.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   199,
   100,
   242,
   140
  ],
  "semantic": "强度 −2",
  "pair": "cn.af.16",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-2 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.12",
  "file": "cn.ab.12.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   242,
   100,
   284,
   140
  ],
  "semantic": "强度 −1",
  "pair": "cn.af.15",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.13",
  "file": "cn.ab.13.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   284,
   100,
   326,
   140
  ],
  "semantic": "强度 −1",
  "pair": "cn.af.14",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.14",
  "file": "cn.ab.14.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   326,
   100,
   368,
   140
  ],
  "semantic": "强度 −1",
  "pair": "cn.af.13",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.15",
  "file": "cn.ab.15.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   368,
   100,
   411,
   140
  ],
  "semantic": "强度 −1",
  "pair": "cn.af.12",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.16",
  "file": "cn.ab.16.png",
  "plate": "A_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   411,
   100,
   453,
   140
  ],
  "semantic": "强度 −1",
  "pair": "cn.af.11",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.17",
  "file": "cn.ab.17.png",
  "plate": "A_back",
  "face": "back",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   53,
   163,
   146,
   217
  ],
  "semantic": "爱尔兰军 · 4（混乱面）",
  "pair": "cn.af.19",
  "pair_iou": 0.92,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "4 IRELAND DISORDERED",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.18",
  "file": "cn.ab.18.png",
  "plate": "A_back",
  "face": "back",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   153,
   165,
   250,
   218
  ],
  "semantic": "苏格兰军 · 2（混乱面，带肖像）",
  "pair": "cn.af.18",
  "pair_iou": 0.91,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "2 SCOTLAND DISORDERED",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.19",
  "file": "cn.ab.19.png",
  "plate": "A_back",
  "face": "back",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   254,
   165,
   351,
   217
  ],
  "semantic": "苏格兰军 · 2（混乱面，带肖像）",
  "pair": "cn.af.20",
  "pair_iou": 0.91,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "2 SCOTLAND DISORDERED",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.20",
  "file": "cn.ab.20.png",
  "plate": "A_back",
  "face": "back",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   363,
   165,
   455,
   219
  ],
  "semantic": "苏格兰军 · 2（混乱面，带肖像）",
  "pair": "cn.af.21",
  "pair_iou": 0.93,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "2 SCOTLAND DISORDERED",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.21",
  "file": "cn.ab.21.png",
  "plate": "A_back",
  "face": "back",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   34,
   222,
   109,
   285
  ],
  "semantic": "要塞控制标记 · 皇家纹章（六边形）",
  "pair": "cn.af.22",
  "pair_iou": 0.91,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "royal arms hex",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.22",
  "file": "cn.ab.22.png",
  "plate": "A_back",
  "face": "back",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   34,
   285,
   109,
   348
  ],
  "semantic": "要塞控制标记 · 皇家纹章（六边形）",
  "pair": "cn.af.23",
  "pair_iou": 0.92,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "royal arms hex",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.23",
  "file": "cn.ab.23.png",
  "plate": "A_back",
  "face": "back",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   34,
   348,
   109,
   411
  ],
  "semantic": "要塞控制标记 · 皇家纹章（六边形）",
  "pair": "cn.af.24",
  "pair_iou": 0.94,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "royal arms hex",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.24",
  "file": "cn.ab.24.png",
  "plate": "A_back",
  "face": "back",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   175,
   231,
   232,
   275
  ],
  "semantic": "强度 +3",
  "pair": "cn.af.29",
  "pair_iou": 0.73,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+3 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.25",
  "file": "cn.ab.25.png",
  "plate": "A_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   288,
   231,
   343,
   288
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.27",
  "pair_iou": 0.81,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.26",
  "file": "cn.ab.26.png",
  "plate": "A_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   343,
   231,
   399,
   288
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.26",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.27",
  "file": "cn.ab.27.png",
  "plate": "A_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   399,
   231,
   454,
   288
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.25",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.28",
  "file": "cn.ab.28.png",
  "plate": "A_back",
  "face": "back",
  "category": "circle",
  "size": [
   44,
   40
  ],
  "src_box": [
   244,
   240,
   275,
   277
  ],
  "semantic": "编队卡 · 5 Ironsides",
  "pair": "cn.af.28",
  "pair_iou": 0.44,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5 Ironsides",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.29",
  "file": "cn.ab.29.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   132,
   301,
   177,
   376
  ],
  "semantic": "皇家纹章方牌（卡背/控制，待核）",
  "pair": "cn.af.35",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "C"
 },
 {
  "id": "cn.ab.30",
  "file": "cn.ab.30.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   189,
   301,
   232,
   377
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.34",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.31",
  "file": "cn.ab.31.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   244,
   301,
   288,
   377
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.30",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.32",
  "file": "cn.ab.32.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   300,
   302,
   343,
   377
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.31",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.33",
  "file": "cn.ab.33.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   355,
   302,
   399,
   377
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.33",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.34",
  "file": "cn.ab.34.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   411,
   302,
   454,
   378
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.32",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.35",
  "file": "cn.ab.35.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   188,
   391,
   232,
   467
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.36",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.36",
  "file": "cn.ab.36.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   244,
   391,
   287,
   467
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.40",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.37",
  "file": "cn.ab.37.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   300,
   392,
   342,
   467
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.39",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.38",
  "file": "cn.ab.38.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   355,
   392,
   398,
   467
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.38",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.39",
  "file": "cn.ab.39.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   411,
   392,
   454,
   467
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.37",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.40",
  "file": "cn.ab.40.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   143,
   397,
   166,
   460
  ],
  "semantic": "ARMY DISORDERED 卡背（待核）",
  "pair": "cn.af.41",
  "pair_iou": 0.53,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "ARMY DISORDERED",
  "semantic_conf": "C"
 },
 {
  "id": "cn.ab.41",
  "file": "cn.ab.41.png",
  "plate": "A_back",
  "face": "back",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   46,
   416,
   96,
   466
  ],
  "semantic": "Irish Troubles 爱尔兰动乱标记",
  "pair": "cn.af.42",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Irish Troubles",
  "semantic_conf": "A"
 },
 {
  "id": "cn.ab.42",
  "file": "cn.ab.42.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   21,
   480,
   64,
   556
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.50",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.43",
  "file": "cn.ab.43.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   77,
   480,
   120,
   556
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.49",
  "pair_iou": 0.73,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.44",
  "file": "cn.ab.44.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   132,
   480,
   176,
   556
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.44",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.45",
  "file": "cn.ab.45.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   299,
   481,
   343,
   556
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.46",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.46",
  "file": "cn.ab.46.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   355,
   481,
   398,
   556
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.47",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.47",
  "file": "cn.ab.47.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   410,
   482,
   453,
   557
  ],
  "semantic": "编队卡背 · 红十字（推定）",
  "pair": "cn.af.45",
  "pair_iou": 0.8,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.ab.48",
  "file": "cn.ab.48.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   192,
   486,
   225,
   550
  ],
  "semantic": "卡背 · 蓝条（待核）",
  "pair": "cn.af.48",
  "pair_iou": 0.69,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "",
  "semantic_conf": "C"
 },
 {
  "id": "cn.ab.49",
  "file": "cn.ab.49.png",
  "plate": "A_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   249,
   487,
   287,
   549
  ],
  "semantic": "卡背 · 蓝条（待核）",
  "pair": "cn.af.43",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "",
  "semantic_conf": "C"
 },
 {
  "id": "cn.bf.01",
  "file": "cn.bf.01.png",
  "plate": "B_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   7,
   26,
   62,
   83
  ],
  "semantic": "Catholicism 天主教标记",
  "pair": "cn.bb.05",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Catholicism",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.02",
  "file": "cn.bf.02.png",
  "plate": "B_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   62,
   26,
   117,
   83
  ],
  "semantic": "Parliament 议会标记",
  "pair": "cn.bb.04",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Parliament",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.03",
  "file": "cn.bf.03.png",
  "plate": "B_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   172,
   26,
   228,
   83
  ],
  "semantic": "Zeal Points 标记",
  "pair": "cn.bb.01",
  "pair_iou": 0.88,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Zeal Points",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.04",
  "file": "cn.bf.04.png",
  "plate": "B_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   118,
   30,
   169,
   80
  ],
  "semantic": "Puritanism 清教标记",
  "pair": "cn.bb.07",
  "pair_iou": 0.53,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Puritanism",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.05",
  "file": "cn.bf.05.png",
  "plate": "B_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   231,
   31,
   277,
   79
  ],
  "semantic": "Zeal 2 点数标记",
  "pair": "cn.bb.06",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Zeal 2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.06",
  "file": "cn.bf.06.png",
  "plate": "B_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   286,
   31,
   332,
   78
  ],
  "semantic": "Zeal 2 点数标记",
  "pair": "cn.bb.03",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Zeal 2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.07",
  "file": "cn.bf.07.png",
  "plate": "B_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   341,
   31,
   387,
   78
  ],
  "semantic": "Zeal 2 点数标记",
  "pair": "cn.bb.02",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Zeal 2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.08",
  "file": "cn.bf.08.png",
  "plate": "B_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   396,
   32,
   443,
   84
  ],
  "semantic": "Zeal 2 点数标记",
  "pair": "cn.bb.08",
  "pair_iou": 0.53,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Zeal 2",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.09",
  "file": "cn.bf.09.png",
  "plate": "B_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   310,
   97,
   367,
   147
  ],
  "semantic": "Clubmen 1 民团标记",
  "pair": "cn.bb.09",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Clubmen 1",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.10",
  "file": "cn.bf.10.png",
  "plate": "B_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   385,
   98,
   441,
   147
  ],
  "semantic": "Clubmen 1 民团标记",
  "pair": "cn.bb.10",
  "pair_iou": 0.84,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Clubmen 1",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.11",
  "file": "cn.bf.11.png",
  "plate": "B_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   8,
   100,
   50,
   145
  ],
  "semantic": "强度 +1",
  "pair": "cn.bb.17",
  "pair_iou": 0.83,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.12",
  "file": "cn.bf.12.png",
  "plate": "B_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   50,
   100,
   93,
   145
  ],
  "semantic": "爱尔兰军 +1 强度",
  "pair": "cn.bb.16",
  "pair_iou": 0.83,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "IRELAND +1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.13",
  "file": "cn.bf.13.png",
  "plate": "B_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   93,
   100,
   135,
   145
  ],
  "semantic": "苏格兰军 +1 强度",
  "pair": "cn.bb.15",
  "pair_iou": 0.83,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "SCOTLAND +1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.14",
  "file": "cn.bf.14.png",
  "plate": "B_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   135,
   100,
   178,
   145
  ],
  "semantic": "DRM +1",
  "pair": "cn.bb.14",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+1 DRM",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.15",
  "file": "cn.bf.15.png",
  "plate": "B_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   178,
   100,
   220,
   145
  ],
  "semantic": "DRM +1",
  "pair": "cn.bb.13",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+1 DRM",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.16",
  "file": "cn.bf.16.png",
  "plate": "B_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   220,
   100,
   263,
   145
  ],
  "semantic": "DRM +2",
  "pair": "cn.bb.12",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "+2 DRM",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.17",
  "file": "cn.bf.17.png",
  "plate": "B_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   263,
   100,
   305,
   145
  ],
  "semantic": "Zeal +1 强度",
  "pair": "cn.bb.11",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "ZEAL +1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.18",
  "file": "cn.bf.18.png",
  "plate": "B_front",
  "face": "front",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   5,
   163,
   99,
   216
  ],
  "semantic": "北军 · 4",
  "pair": "cn.bb.21",
  "pair_iou": 0.93,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "4 NORTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.19",
  "file": "cn.bf.19.png",
  "plate": "B_front",
  "face": "front",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   108,
   163,
   202,
   216
  ],
  "semantic": "西军 · 4",
  "pair": "cn.bb.20",
  "pair_iou": 0.94,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "4 WEST",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.20",
  "file": "cn.bf.20.png",
  "plate": "B_front",
  "face": "front",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   211,
   163,
   305,
   216
  ],
  "semantic": "爱尔兰军 · 3",
  "pair": "cn.bb.19",
  "pair_iou": 0.94,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "3 IRELAND",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.21",
  "file": "cn.bf.21.png",
  "plate": "B_front",
  "face": "front",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   314,
   163,
   408,
   216
  ],
  "semantic": "爱尔兰军 · 4（[Cefalu?] Legion From 8 April）",
  "pair": "cn.bb.18",
  "pair_iou": 0.95,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "4 IRELAND",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.22",
  "file": "cn.bf.22.png",
  "plate": "B_front",
  "face": "front",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   350,
   220,
   425,
   283
  ],
  "semantic": "设防/控制标记（六边形红十字，背面皇家纹章）",
  "pair": "cn.bb.22",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.23",
  "file": "cn.bf.23.png",
  "plate": "B_front",
  "face": "front",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   350,
   283,
   425,
   346
  ],
  "semantic": "设防/控制标记（六边形红十字，背面皇家纹章）",
  "pair": "cn.bb.23",
  "pair_iou": 0.88,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.24",
  "file": "cn.bf.24.png",
  "plate": "B_front",
  "face": "front",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   350,
   346,
   425,
   409
  ],
  "semantic": "设防/控制标记（六边形红十字，背面皇家纹章）",
  "pair": "cn.bb.24",
  "pair_iou": 0.9,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.25",
  "file": "cn.bf.25.png",
  "plate": "B_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   233,
   231,
   282,
   282
  ],
  "semantic": "编队卡 · 强度 2",
  "pair": "cn.bb.25",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "2",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.26",
  "file": "cn.bf.26.png",
  "plate": "B_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   10,
   232,
   60,
   282
  ],
  "semantic": "编队卡 · 强度 2",
  "pair": "cn.bb.29",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "2",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.27",
  "file": "cn.bf.27.png",
  "plate": "B_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   65,
   232,
   116,
   282
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.bb.28",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.28",
  "file": "cn.bf.28.png",
  "plate": "B_front",
  "face": "front",
  "category": "hex",
  "size": [
   58,
   52
  ],
  "src_box": [
   121,
   232,
   171,
   282
  ],
  "semantic": "编队卡 · 强度 4",
  "pair": "cn.bb.27",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.29",
  "file": "cn.bf.29.png",
  "plate": "B_front",
  "face": "front",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   174,
   233,
   226,
   284
  ],
  "semantic": "编队卡 · 5 Prince Rupert",
  "pair": "cn.bb.26",
  "pair_iou": 0.73,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5 Prince Rupert",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.30",
  "file": "cn.bf.30.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   174,
   301,
   212,
   373
  ],
  "semantic": "编队卡 · 3 Hopton's Foot",
  "pair": "cn.bb.32",
  "pair_iou": 0.65,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3 Hopton's Foot",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.31",
  "file": "cn.bf.31.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   230,
   301,
   268,
   373
  ],
  "semantic": "编队卡 · 3 Cromwell's Foot",
  "pair": "cn.bb.31",
  "pair_iou": 0.83,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3 Cromwell's Foot",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.32",
  "file": "cn.bf.32.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   121,
   302,
   158,
   372
  ],
  "semantic": "战斗事件卡 · EVENT 2",
  "pair": "cn.bb.33",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "2 EVENT",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.33",
  "file": "cn.bf.33.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   9,
   303,
   47,
   372
  ],
  "semantic": "战斗事件卡 · EVENT 2",
  "pair": "cn.bb.35",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "2 EVENT",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.34",
  "file": "cn.bf.34.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   65,
   303,
   102,
   372
  ],
  "semantic": "战斗事件卡 · EVENT 2",
  "pair": "cn.bb.34",
  "pair_iou": 0.71,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "2 EVENT",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.35",
  "file": "cn.bf.35.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   65,
   391,
   103,
   461
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.bb.40",
  "pair_iou": 0.81,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.36",
  "file": "cn.bf.36.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   10,
   392,
   47,
   461
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.bb.41",
  "pair_iou": 0.73,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.37",
  "file": "cn.bf.37.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   121,
   392,
   159,
   461
  ],
  "semantic": "编队卡 · 强度 3",
  "pair": "cn.bb.39",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "3",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.38",
  "file": "cn.bf.38.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   232,
   392,
   269,
   461
  ],
  "semantic": "编队卡 · 强度 4",
  "pair": "cn.bb.38",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.39",
  "file": "cn.bf.39.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   287,
   392,
   324,
   461
  ],
  "semantic": "编队卡 · 强度 4",
  "pair": "cn.bb.36",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.40",
  "file": "cn.bf.40.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   174,
   393,
   212,
   463
  ],
  "semantic": "编队卡 · 4 Rupert's Bluecoats",
  "pair": "cn.bb.37",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4 Rupert's Bluecoats",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.41",
  "file": "cn.bf.41.png",
  "plate": "B_front",
  "face": "front",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   367,
   417,
   410,
   461
  ],
  "semantic": "1640–1653 战争年份徽记（非算子？待核）",
  "pair": null,
  "pair_iou": null,
  "geometry": "v9-cutline",
  "semantic_class": "misc",
  "semantic_text": "1640 N 1653",
  "semantic_conf": "C"
 },
 {
  "id": "cn.bf.42",
  "file": "cn.bf.42.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   118,
   480,
   159,
   553
  ],
  "semantic": "编队卡 · 5 Newcastle Whitecoats",
  "pair": "cn.bb.47",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5 Newcastle Whitecoats",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bf.43",
  "file": "cn.bf.43.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   173,
   480,
   214,
   553
  ],
  "semantic": "编队卡 · 5 King's [?] Guard",
  "pair": "cn.bb.46",
  "pair_iou": 0.84,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5 King's [?] Guard",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.44",
  "file": "cn.bf.44.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   65,
   481,
   101,
   551
  ],
  "semantic": "编队卡 · 强度 4",
  "pair": "cn.bb.48",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.45",
  "file": "cn.bf.45.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   287,
   481,
   323,
   551
  ],
  "semantic": "编队卡 · 强度 5",
  "pair": "cn.bb.45",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.46",
  "file": "cn.bf.46.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   398,
   481,
   434,
   551
  ],
  "semantic": "编队卡 · 强度 6",
  "pair": "cn.bb.43",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "6",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.47",
  "file": "cn.bf.47.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   9,
   482,
   47,
   551
  ],
  "semantic": "编队卡 · 强度 4",
  "pair": "cn.bb.49",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "4",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.48",
  "file": "cn.bf.48.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   228,
   482,
   268,
   553
  ],
  "semantic": "编队卡 · 5 King's [?] Guard",
  "pair": "cn.bb.42",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5 King's [?] Guard",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bf.49",
  "file": "cn.bf.49.png",
  "plate": "B_front",
  "face": "front",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   342,
   482,
   379,
   551
  ],
  "semantic": "编队卡 · 强度 5",
  "pair": "cn.bb.44",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "unit",
  "semantic_text": "5",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.01",
  "file": "cn.bb.01.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   232,
   27,
   288,
   83
  ],
  "semantic": "Zeal Points 标记",
  "pair": "cn.bf.03",
  "pair_iou": 0.88,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Zeal Points",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.02",
  "file": "cn.bb.02.png",
  "plate": "B_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   76,
   32,
   118,
   74
  ],
  "semantic": "[?] New Turn 圆形标记（待核）",
  "pair": "cn.bf.07",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "[?] New Turn",
  "semantic_conf": "C"
 },
 {
  "id": "cn.bb.03",
  "file": "cn.bb.03.png",
  "plate": "B_back",
  "face": "back",
  "category": "circle",
  "size": [
   44,
   40
  ],
  "src_box": [
   133,
   32,
   172,
   74
  ],
  "semantic": "[?] New Turn 圆形标记（待核）",
  "pair": "cn.bf.06",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "[?] New Turn",
  "semantic_conf": "C"
 },
 {
  "id": "cn.bb.04",
  "file": "cn.bb.04.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   341,
   32,
   397,
   82
  ],
  "semantic": "Cannot Fortify London（议会）",
  "pair": "cn.bf.02",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Cannot Fortify London Parliament",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.05",
  "file": "cn.bb.05.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   397,
   32,
   453,
   82
  ],
  "semantic": "Zeal +1/回合（天主教）",
  "pair": "cn.bf.01",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Zeal +1 Per Turn Catholicism",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.06",
  "file": "cn.bb.06.png",
  "plate": "B_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   186,
   33,
   228,
   76
  ],
  "semantic": "[?] New Turn 圆形标记（待核）",
  "pair": "cn.bf.05",
  "pair_iou": 0.82,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "[?] New Turn",
  "semantic_conf": "C"
 },
 {
  "id": "cn.bb.07",
  "file": "cn.bb.07.png",
  "plate": "B_back",
  "face": "back",
  "category": "circle",
  "size": [
   44,
   40
  ],
  "src_box": [
   295,
   33,
   336,
   66
  ],
  "semantic": "Zeal −1/回合（清教）",
  "pair": "cn.bf.04",
  "pair_iou": 0.53,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Zeal -1 Per Turn Puritanism",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.08",
  "file": "cn.bb.08.png",
  "plate": "B_back",
  "face": "back",
  "category": "circle",
  "size": [
   44,
   40
  ],
  "src_box": [
   22,
   36,
   56,
   74
  ],
  "semantic": "Aid in your cause 标记",
  "pair": "cn.bf.08",
  "pair_iou": 0.53,
  "geometry": "v9-cutline",
  "semantic_class": "pol",
  "semantic_text": "Aid in your cause",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.09",
  "file": "cn.bb.09.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   93,
   96,
   150,
   148
  ],
  "semantic": "Uprising 3 起义标记",
  "pair": "cn.bf.09",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Uprising 3",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.10",
  "file": "cn.bb.10.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   17,
   97,
   75,
   148
  ],
  "semantic": "Uprising 3 起义标记",
  "pair": "cn.bf.10",
  "pair_iou": 0.84,
  "geometry": "v9-cutline",
  "semantic_class": "mark",
  "semantic_text": "Uprising 3",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.11",
  "file": "cn.bb.11.png",
  "plate": "B_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   156,
   99,
   198,
   144
  ],
  "semantic": "Zeal +1 强度",
  "pair": "cn.bf.17",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "ZEAL +1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.12",
  "file": "cn.bb.12.png",
  "plate": "B_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   198,
   99,
   241,
   144
  ],
  "semantic": "DRM −2",
  "pair": "cn.bf.16",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-2 DRM",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.13",
  "file": "cn.bb.13.png",
  "plate": "B_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   241,
   99,
   283,
   144
  ],
  "semantic": "DRM −1",
  "pair": "cn.bf.15",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 DRM",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.14",
  "file": "cn.bb.14.png",
  "plate": "B_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   283,
   99,
   325,
   144
  ],
  "semantic": "DRM −1",
  "pair": "cn.bf.14",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 DRM",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.15",
  "file": "cn.bb.15.png",
  "plate": "B_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   325,
   99,
   367,
   144
  ],
  "semantic": "强度 −1（红十字）",
  "pair": "cn.bf.13",
  "pair_iou": 0.83,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.16",
  "file": "cn.bb.16.png",
  "plate": "B_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   367,
   99,
   410,
   144
  ],
  "semantic": "强度 −1",
  "pair": "cn.bf.12",
  "pair_iou": 0.83,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.17",
  "file": "cn.bb.17.png",
  "plate": "B_back",
  "face": "back",
  "category": "rect",
  "size": [
   46,
   46
  ],
  "src_box": [
   410,
   99,
   452,
   144
  ],
  "semantic": "强度 −1",
  "pair": "cn.bf.11",
  "pair_iou": 0.83,
  "geometry": "v9-cutline",
  "semantic_class": "mod",
  "semantic_text": "-1 STRENGTH",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.18",
  "file": "cn.bb.18.png",
  "plate": "B_back",
  "face": "back",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   53,
   163,
   146,
   216
  ],
  "semantic": "爱尔兰军 · 3（混乱面）",
  "pair": "cn.bf.21",
  "pair_iou": 0.95,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "3 IRELAND DISORDERED",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.19",
  "file": "cn.bb.19.png",
  "plate": "B_back",
  "face": "back",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   155,
   163,
   249,
   216
  ],
  "semantic": "爱尔兰军 · 2（混乱面）",
  "pair": "cn.bf.20",
  "pair_iou": 0.94,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "2 IRELAND DISORDERED",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.20",
  "file": "cn.bb.20.png",
  "plate": "B_back",
  "face": "back",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   258,
   163,
   352,
   216
  ],
  "semantic": "西军 · 3（混乱面）",
  "pair": "cn.bf.19",
  "pair_iou": 0.94,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "3 WEST DISORDERED",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.21",
  "file": "cn.bb.21.png",
  "plate": "B_back",
  "face": "back",
  "category": "army",
  "size": [
   100,
   52
  ],
  "src_box": [
   361,
   163,
   454,
   216
  ],
  "semantic": "北军 · 3（混乱面）",
  "pair": "cn.bf.18",
  "pair_iou": 0.93,
  "geometry": "v9-cutline",
  "semantic_class": "army",
  "semantic_text": "3 NORTH DISORDERED",
  "semantic_conf": "A"
 },
 {
  "id": "cn.bb.22",
  "file": "cn.bb.22.png",
  "plate": "B_back",
  "face": "back",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   35,
   221,
   108,
   284
  ],
  "semantic": "要塞控制标记 · 皇家纹章（六边形）",
  "pair": "cn.bf.22",
  "pair_iou": 0.87,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "royal arms hex",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.23",
  "file": "cn.bb.23.png",
  "plate": "B_back",
  "face": "back",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   35,
   284,
   108,
   346
  ],
  "semantic": "要塞控制标记 · 皇家纹章（六边形）",
  "pair": "cn.bf.23",
  "pair_iou": 0.88,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "royal arms hex",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.24",
  "file": "cn.bb.24.png",
  "plate": "B_back",
  "face": "back",
  "category": "cross",
  "size": [
   78,
   66
  ],
  "src_box": [
   35,
   346,
   108,
   409
  ],
  "semantic": "要塞控制标记 · 皇家纹章（六边形）",
  "pair": "cn.bf.24",
  "pair_iou": 0.9,
  "geometry": "v9-cutline",
  "semantic_class": "fort",
  "semantic_text": "royal arms hex",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.25",
  "file": "cn.bb.25.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   174,
   228,
   230,
   286
  ],
  "semantic": "红十字方牌（卡背，推定）",
  "pair": "cn.bf.25",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "cross",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.26",
  "file": "cn.bb.26.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   230,
   228,
   286,
   286
  ],
  "semantic": "皇家纹章方牌（卡背，待核）",
  "pair": "cn.bf.29",
  "pair_iou": 0.73,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "C"
 },
 {
  "id": "cn.bb.27",
  "file": "cn.bb.27.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   286,
   228,
   343,
   286
  ],
  "semantic": "皇家纹章方牌（卡背，待核）",
  "pair": "cn.bf.28",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "C"
 },
 {
  "id": "cn.bb.28",
  "file": "cn.bb.28.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   343,
   228,
   399,
   286
  ],
  "semantic": "皇家纹章方牌（卡背，待核）",
  "pair": "cn.bf.27",
  "pair_iou": 0.79,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "C"
 },
 {
  "id": "cn.bb.29",
  "file": "cn.bb.29.png",
  "plate": "B_back",
  "face": "back",
  "category": "portrait",
  "size": [
   60,
   54
  ],
  "src_box": [
   399,
   228,
   455,
   286
  ],
  "semantic": "皇家纹章方牌（卡背，待核）",
  "pair": "cn.bf.26",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "C"
 },
 {
  "id": "cn.bb.30",
  "file": "cn.bb.30.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   133,
   299,
   177,
   375
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": null,
  "pair_iou": null,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.31",
  "file": "cn.bb.31.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   189,
   300,
   233,
   375
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.31",
  "pair_iou": 0.83,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.32",
  "file": "cn.bb.32.png",
  "plate": "B_back",
  "face": "back",
  "category": "bigcard",
  "size": [
   56,
   74
  ],
  "src_box": [
   234,
   300,
   289,
   376
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.30",
  "pair_iou": 0.65,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.33",
  "file": "cn.bb.33.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   300,
   300,
   344,
   375
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.32",
  "pair_iou": 0.78,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.34",
  "file": "cn.bb.34.png",
  "plate": "B_back",
  "face": "back",
  "category": "bigcard",
  "size": [
   56,
   74
  ],
  "src_box": [
   351,
   300,
   399,
   375
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.34",
  "pair_iou": 0.71,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.35",
  "file": "cn.bb.35.png",
  "plate": "B_back",
  "face": "back",
  "category": "bigcard",
  "size": [
   56,
   74
  ],
  "src_box": [
   411,
   300,
   457,
   375
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.33",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.36",
  "file": "cn.bb.36.png",
  "plate": "B_back",
  "face": "back",
  "category": "bigcard",
  "size": [
   56,
   74
  ],
  "src_box": [
   131,
   388,
   177,
   465
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.39",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.37",
  "file": "cn.bb.37.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   244,
   388,
   288,
   465
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.40",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.38",
  "file": "cn.bb.38.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   188,
   389,
   233,
   465
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.38",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.39",
  "file": "cn.bb.39.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   299,
   389,
   344,
   465
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.37",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.40",
  "file": "cn.bb.40.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   356,
   389,
   399,
   465
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.35",
  "pair_iou": 0.81,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.41",
  "file": "cn.bb.41.png",
  "plate": "B_back",
  "face": "back",
  "category": "bigcard",
  "size": [
   56,
   74
  ],
  "src_box": [
   410,
   389,
   456,
   465
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.36",
  "pair_iou": 0.73,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.42",
  "file": "cn.bb.42.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   189,
   478,
   233,
   555
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.48",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.43",
  "file": "cn.bb.43.png",
  "plate": "B_back",
  "face": "back",
  "category": "bigcard",
  "size": [
   56,
   74
  ],
  "src_box": [
   21,
   479,
   67,
   555
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.46",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.44",
  "file": "cn.bb.44.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   78,
   479,
   122,
   555
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.49",
  "pair_iou": 0.76,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.45",
  "file": "cn.bb.45.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   133,
   479,
   177,
   555
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.45",
  "pair_iou": 0.75,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.46",
  "file": "cn.bb.46.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   244,
   479,
   289,
   555
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.43",
  "pair_iou": 0.84,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.47",
  "file": "cn.bb.47.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   300,
   479,
   344,
   555
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.42",
  "pair_iou": 0.85,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.48",
  "file": "cn.bb.48.png",
  "plate": "B_back",
  "face": "back",
  "category": "card",
  "size": [
   44,
   74
  ],
  "src_box": [
   356,
   479,
   399,
   555
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.44",
  "pair_iou": 0.77,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 },
 {
  "id": "cn.bb.49",
  "file": "cn.bb.49.png",
  "plate": "B_back",
  "face": "back",
  "category": "bigcard",
  "size": [
   56,
   74
  ],
  "src_box": [
   411,
   479,
   459,
   555
  ],
  "semantic": "编队卡背 · 皇家四象限纹章",
  "pair": "cn.bf.47",
  "pair_iou": 0.72,
  "geometry": "v9-cutline",
  "semantic_class": "back",
  "semantic_text": "royal arms",
  "semantic_conf": "B"
 }
],
	"NOTES": [
 "卡名与 flavor 未获取（仅 3 张样例），事件卡与多数成就卡名占位「#NN（卡面待核）」，不臆造。",
 "47/49/58 成就卡身份由 BGG 卡表 Achievements 行坐实（B 级证据，N-12 仍待实卡点头），不再是纯算术推定。",
 "12 张成就卡的前提条件/部分特别事件已按 BGG 卡表（CN_Event_Card_Inventory.pdf）回填（B 级，简写照录）；7 张卡费用 VP 已按该表 Other 栏矢量三角数回填（B 级，可买可计分；VP=费用−1，身份 N-12 仍待实卡点头）。",
 "政治轨起始评级=C、要塞强度、军队 Combat Value=3 均为 B 级推定（底图 680px / 数值冲突未裁决）。",
 "4 军区域格心仍无实测坐标（前端面板显示，不上版图贴片）；战斗显示板已按用户 2026-11-25 标注的 13 框实测：四区（高度随席位数 1/2/2/1）、左侧王党兵种池、右侧议会具名待命/骑兵/单位三块、计分区、Recovery、战斗事件卡抽弃区，坐标见 board_coords.battle_display 与 regions。",
 "战术战斗按 [7.0] 九步实装并设为默认（v0.12.68）；创建时勾选 [13.3] 或 opt=!7.0 退回 2d6 速算。第 4 步只保留 4c「付 1 热忱 +1 强度」，抽战斗事件卡整段未实装（15 张仅 5 张有来源，N-15）。兵源派生（议会 22/王党 21）、骑步识别、阵地 1/2/2/1 构成、池耗尽兜底均为 B 级推定。",
 "三短剧本独立胜负条件（Italian [12.0]）与 01 §11 口径矛盾 P-08 待核，暂不实现。",
 "试玩稿机制（Waves of Zeal 等）用户裁决 P-06 不进基底。"
]
}
})
