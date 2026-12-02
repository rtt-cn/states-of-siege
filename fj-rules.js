"use strict"
/* 第一次吉哈德（The First Jihad）· 基础游戏规则引擎 0.5.0
 *
 * 定位：states-of-siege 模块的 second scenario（同模块 scenario 变体，用户 2026-11-08 裁决）。
 * 范围：基础游戏 Basic [1.0]–[14.0]，4 条路径、38 张基础卡、四阶段回合。
 * 口径：规则书 ＞ 辅助卡 v1.1 ＞ 基础卡；基础/进阶差异分别适用（辅助卡-中文.md 文首裁决）。
 *
 * 0.5.0（2026-11-08 第八轮，用户「先把你你能干的都干了」）把基础规则忠实度补到接近完整：
 *   ① [7.2.1]/[7.2.2] 完整命中清单（入侵土地穆斯林 +1、麦加强大 +1、地形 −1/−2、伊斯兰抵消地形、军区 −1）
 *   ② [9.1.1]/[9.1.2] 宗教判定掷骰（同宗教 1 骰 / 异宗教 2 骰取低；太阳符号军队非宗教）
 *   ③ [7.4.2] 首都吸收、[7.4.3]/[7.4.3.1] 城堡吸收 / 退入 / 退出 / 遗弃受诅、[9.4] 解围、[9.3] 劫掠
 *   ④ [7.5]/[7.5.1]/[14.6] 退至中立、脱困、投降与中立激活、[14.6.1] 战区分裂、[14.6.2] 波斯崩溃
 *   ⑤ [14.2] 诅咒移除、[14.3.1–3] 圣像/军区/宗教复兴、[14.4] 四例外、[14.7] 圣像移动
 *   ⑥ [11.2] 统治者更替（统治表逐格转录）、[8.14] 背水一战、[8.5.2] 沿海袭扰、[6.3.3] 奖励 AP
 *   ⑦ [5.2] 完整计分（A/B/C/D 四项全算，final.complete = true）
 *   ⑧ 32 个基础具名事件逐条程序化（见 EVENT_HANDLERS）
 *   ⑨ 顺手修 0.4.3 遗留的三处行为错误：
 *      E-6 攻击 AP 成本的通道取错格（应取军队所在格的 pass，原取近麦加格）
 *      E-7 「◄小国」事件方向反了（[13.1] 明文学「左移一格至 +1 格」＝数值 +1，原实现 −1）
 *      E-8 命中计算把「卡面」「小国」的中间值提前裁剪到 0，导致负修正丢失
 *
 * 仍未实现（见 D.NOT_IMPLEMENTED 与 view.fjNotes，绝不伪装成已实现）：
 *   进阶规则 [15.0]–[22.0] 的全部玩法（叙利亚人 / 巴格特 / 大帝 / 圣战 / 休战 / 犹太人 / 贸易）、
 *   15 格未锚定版图坐标、VASSAL 算子正反面。
 */
;(function (root, factory) {
	if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./fj-data.js"))
	else root.FJ_RULES = factory(root.FJ_DATA)
})(typeof globalThis !== "undefined" ? globalThis : this, function (D) {
const E = {}

const ROLE = "玩家"
const SC = "first-jihad"
const UNDO_MAX = 60
const BASIC_PATHS = D.RULES.basicPaths.slice()          // GREEK / MED / INDIA / PARTHIAN
const ADV = D.RULES.advanced
const ADV_PATHS = ADV.sixPaths.slice()                  // 六路径（进阶），顺序＝逆时针
function P(g) { return (g && g.mode === "advanced") ? ADV_PATHS : BASIC_PATHS }
const PZ = {}
D.RULES.turnPhases.forEach(function (p) { PZ[p.id] = p.zh + " " + p.ref })
PZ.dar = "伊斯兰之家阶段 [18.0]"          // 进阶专属相位：A 事件 → B 伊斯兰之家 → C 阿拉伯 → D 行动 → E 回合结束
/* 0.4.3（D-17 E-1/E-2）：把「哪种行动能用在哪条路径」写死成常量，
 * 免得按钮列表与规则脱节——这三个错误都是「可点范围给宽了」。
 *   [8.5.1] 希腊海军战（塞浦路斯）只发生在西战区两条路径；
 *   [8.6]   波斯骑兵袭扰只翻帕提亚 / 印度路径上的伊斯兰标记，不动塞浦路斯轨道；
 *   [8.9]/[8.10] 只有保加利亚、吐蕃可以「安抚」，塞浦路斯只能靠海军战掷骰右移。 */
const NAVAL_PATHS = ["GREEK", "MED"]
const CAVALRY_PATHS = ["INDIA", "PARTHIAN"]
const APPEASE_MINORS = ["BULGARS", "TIBET"]
/* 命中玫瑰图颜色 → 路径：[7.1.1] 从王冠（希腊）起逆时针；[2.1.1] 六路径颜色 */
const COLOR_PATH = D.RULES.hitColorToPath
const ARAB_FIRST = { green: "01", yellow: "13", red: "25", black: "37" }
/* 军队强度层级 [7.3]：强大 → 虚弱 → 溃散（溃散用 SHATTERED 标记；受诅是标记不是层级 [7.6]） */
const STR = ["强大", "虚弱", "溃散"]
function rankOf(s) { return STR.indexOf(s) }
function nextStrength(s) { return STR[STR.indexOf(s) + 1] || null }
/* 军队强度数值 = 算子印刷值（用户 2026-11-08 裁决，D-04 关闭）：
 *   强大 = 算子正面数值；虚弱 = 背面（带白条）数值；溃散 = 放 SHATTERED 标记，不能攻击故不取数值。
 * 规则书 [7.3]「军队有三种可能强度」+ [9.0] 攻击掷骰须 > 数值（数值越大越弱）。
 * 数据来源 _work/extract/army_values.csv（180 张解包图逐张读图核对，含正/背面两值）。
 * 表外军队（未登记）仍回落到「玩家按算子印刷值现场指定」，绝不臆造。 */
const ARMY_VALUES = {}
;(D.RULES.armyValues || []).forEach(function (r) { ARMY_VALUES[r.zh] = r })
/* 0.7.15（G 批 / 用户裁决 2026-11-09）：army_values.csv 只录 14 支正规军，缺「拜占庭驻军」。
 * 正面印刷 3G（G=驻军标识、值 3）——[16.2] 恒虚弱且不能变强大，故永远取 weak=3；
 * strong 同填 3：规则上驻军到不了「强大」，此值仅保 valueByStrength 结构完整，不构成规则参数。 */
ARMY_VALUES["拜占庭驻军"] = { zh: "拜占庭驻军", en: "Byzantine 3G", strong: 3, weak: 3 }
function armyValueOf(name, strength) {
	const r = ARMY_VALUES[name]
	if (!r) return null
	if (strength === "强大") return r.strong
	if (strength === "虚弱") return r.weak
	return null
}
/* ---------------- 宗教（[10.1]） ----------------
 * 版图每格只印**填充色**，`land` 字段是逐格读图记下的色名；[10.1] 给出色 ↔ 宗教对应表。
 * `橙褐（棕）` 曾是 11 色里唯一的歧义（浅褐 tan=单一性论 / 棕 brown=腾格里）；
 * 12 个该色格子（大马士革、西里西亚、亚历山大、利比亚、上埃及至阿克苏姆、瓦斯普拉坎至阿格万克）
 * 按地名与教派史判为**浅褐 tan ＝单一性论基督教**，并已由用户 **2026-11-08 裁决「可以」认可**（D-10 结案）。
 * 「未逐格对比 RGB」这一客观事实保留注记，但不再是待办、不阻挡宗教判定 [9.1.1]。 */
const LAND_RELIGION = {
	"紫": "东正教",
	"白": "聂斯脱利基督教",
	"红": "琐罗亚斯德教",
	"黄（金）": "天主教",
	"粉": "佛教",
	"橙": "印度教",
	"浅蓝": "可萨异教",
	"橙褐（棕）": "单一性论基督教",   // 浅褐 tan；D-10 已由用户认可
}
const LAND_RELIGION_PENDING = []                // D-10 已结（用户 2026-11-08「可以」）：无待核色；`橙褐（棕）`＝浅褐＝单一性论
/* [14.7]/[ICONOCLASM] 基督教白名单：对齐 LAND_RELIGION 中文值，琐罗亚斯德/佛教/印度教/可萨异教排除。 */
const CHRISTIAN_RELIGIONS = ["东正教", "聂斯脱利基督教", "天主教", "单一性论基督教"]
/* 军队宗教：[9.1.1]「带太阳符号的军队非宗教」，太阳符号来自 army_values.csv 的客观读图。
 * 其余按国教推定，逐条标注依据等级（明文 / 推定），推定项不得写成已核验。 */
const ARMY_RELIGION = {
	"拜占庭军队": { rel: "东正教", basis: "[9.1.1] 明文「拜占庭军队为基础游戏中的东正教」" },
	"西哥特军队": { rel: null, basis: "[9.1.1] 太阳符号 → 非宗教（算子正背面均带太阳）" },
	"中国军队": { rel: null, basis: "[9.1.1] 太阳符号 → 非宗教" },
	"可萨军队": { rel: null, basis: "[9.1.1] 太阳符号 → 非宗教" },
	"突骑施军队": { rel: null, basis: "[9.1.1] 太阳符号 → 非宗教" },
	"总督区军队": { rel: "天主教", basis: "格列高利叛乱卡面明文「说拉丁语的天主教军队」" },
	"波斯军队": { rel: "琐罗亚斯德教", basis: "推定：波斯国教，[8.8.3] 波斯首都须建于琐罗亚斯德教土地" },
	"法兰克军队": { rel: "天主教", basis: "推定：法兰克土地印金色（天主教）" },
	"普拉提哈拉军队": { rel: "印度教", basis: "推定：印度路径土地印橙色（印度教）" },
	"索格迪军队": { rel: "琐罗亚斯德教", basis: "推定：河中地区印红色（琐罗亚斯德教）" },
	"柏柏尔军队": { rel: "天主教", basis: "推定：蒙努扎叛变后转天主教（卡 #42）；叛乱前状态未登记" },
	"亚美尼亚军队": { rel: "单一性论基督教", basis: "推定：亚美尼亚教会" },
	"阿克苏姆军队": { rel: "单一性论基督教", basis: "推定：阿克苏姆教会" },
	"努比亚军队": { rel: "单一性论基督教", basis: "推定：努比亚教会" },
}

function pathDef(id) { return D.PATHS.filter(function (p) { return p.id === id })[0] }
function pathZH(id) { var p = pathDef(id); return p ? (p.zh || p.en || id) : id }
function cardOf(id) { return D.CARDS.filter(function (c) { return c.id === id })[0] || null }
function spaceOf(id, i) { var p = pathDef(id); return p ? (p.spaces[i - 1] || null) : null }
function lastIndex(id) { var p = pathDef(id); return p ? p.spaces.length : 0 }
function apZone(id) { return (id === "GREEK" || id === "MED") ? "west" : "east" }
/* 小国 → 影响的路径 [13.1]–[13.5]；塞浦路斯随 [13.2] / 撒丁袭扰翻面而换路径 */
const MINOR_PATH = { BULGARS: "GREEK", CYPRUS: "GREEK", TIBET: "PARTHIAN", SOCOTRA: "AFRICA" }
const MINOR_ZH = { BULGARS: "保加利亚", CYPRUS: "塞浦路斯", TIBET: "吐蕃", SOCOTRA: "索科特拉" }
function minorPathOf(g, key) {
	if (key === "CYPRUS") return g.cyprusPath || "GREEK"
	if (key === "SOCOTRA") return g.socotraPath || "AFRICA"      // [13.5] 索科特拉影响非洲；路线中断后翻「印度」面
	return MINOR_PATH[key]
}
function minorsOnPath(g, pid) {
	return Object.keys(g.minors).filter(function (k) { return g.minors[k] != null && minorPathOf(g, k) === pid })
}
function religionOfArmy(a) {
	if (!a) return null
	const e = ARMY_RELIGION[a.name]
	return e ? e.rel : null
}
function religionOfLand(sp) { return sp && sp.land ? (LAND_RELIGION[sp.land] || null) : null }
function isChristianLand(sp) { return CHRISTIAN_RELIGIONS.indexOf(religionOfLand(sp)) >= 0 }
/* 已皈依伊斯兰的土地 = 伊斯兰标记所在格 + 它与麦加之间的所有格（[10.3]/[10.5]） */
function isMuslimLand(g, id, idx) {
	const p = g.path[id]
	return p.islam != null && idx >= 1 && idx <= p.islam
}
function isMuslimLandStrict(g, id, idx) {
	/* 中断标记只影响它所在的那一格 [10.4]/[7.2.3] */
	const p = g.path[id]
	if (!isMuslimLand(g, id, idx)) return false
	if (p.islamDisrupted && idx === p.islam) return false
	return true
}

/* ---------------- 随机 / 日志 / 撤销（与现有模块同款契约） ---------------- */
function rand(g) {
	g.seed = (g.seed + 0x6D2B79F5) >>> 0
	let t = g.seed
	t = Math.imul(t ^ (t >>> 15), t | 1)
	t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
function d6(g) { return 1 + Math.floor(rand(g) * 6) }
function shuffle(g, arr) {
	for (let i = arr.length - 1; i > 0; i--) {
		const j = Math.floor(rand(g) * (i + 1))
		const t = arr[i]; arr[i] = arr[j]; arr[j] = t
	}
	return arr
}
function log(g, s) { g.log.push(s) }
function setPending(g, kind, prompt, options, extra) {
	g.pending = Object.assign({ kind: kind, prompt: prompt, options: options }, extra || {})
	log(g, "[待决] " + prompt)
	return g.pending
}
function snapOf(g) {
	return JSON.stringify(g, function (k, v) {
		if (k === "undo" || k === "log") return undefined
		return v
	})
}
function canUndo(g) {
	const st = g.undo && g.undo[g.undo.length - 1]
	return !!(st && st.side === ROLE)
}
function pushUndo(g, player) {
	if (!g.undo) g.undo = []
	g.undo.push({ state: snapOf(g), log_len: g.log.length, side: player })
	if (g.undo.length > UNDO_MAX) g.undo.splice(0, g.undo.length - UNDO_MAX)
}
function doUndo(g, player) {
	const entry = g.undo && g.undo[g.undo.length - 1]
	if (!entry) { log(g, "没有可撤销的步骤"); return }
	if (entry.side !== ROLE && player !== "Observer") { log(g, "只能撤销自己的上一步"); return }
	g.undo.pop()
	const stack = g.undo, oldLog = g.log
	const save = JSON.parse(entry.state)
	Object.keys(g).forEach(function (k) { delete g[k] })
	Object.assign(g, save)
	g.undo = stack
	g.log = oldLog
	g.log.length = Math.min(entry.log_len, g.log.length)
	g.log.push("** 已撤销上一步 **")
}

/* ---------------- 军队 / 中立 / 城堡 ---------------- */
function mkArmy(name, space) {
	return {
		name: name, space: space, strength: "强大", cursed: false, inside: false, overNeutral: false,
		valueByStrength: {
			"强大": armyValueOf(name, "强大"),
			"虚弱": armyValueOf(name, "虚弱"),
			"溃散": null,
		},
		religion: (ARMY_RELIGION[name] || {}).rel || null,
	}
}
/* 中立军队（[2.1.5.1]：最靠近麦加的军队为激活军队，其余中立）。
 * 0.5.0 起带上强度层级，因为事件会直接对它们造成 / 修复命中（MEROVINGIANS / COUNT JULIAN / CAROLINGIANS…）。 */
const NEUTRALS = {
	MED: [{ name: "总督区军队", space: 5 }, { name: "西哥特军队", space: 6 }, { name: "法兰克军队", space: 7 }],
	PARTHIAN: [{ name: "索格迪军队", space: 5 }, { name: "中国军队", space: 7 }],
	INDIA: [{ name: "普拉提哈拉军队", space: 4 }],
	GREEK: [],
}
/* 进阶两条新路径的中立军队（辅助卡甲四：努比亚在 Nobatia、阿克苏姆在 Adulis；亚美尼亚在 Vaspurakan、可萨在 Balanjar） */
const NEUTRALS_ADV = {
	/* 2026-11-13 用户裁决（F24）：按格上分数（棕圈数字）定序，Nobatia 第 2 格、Makuria 第 3 格；
	   努比亚（Nobatia）随之由 space 3 改为 2，阿克苏姆（Adulis）仍 5。 */
	AFRICA: [{ name: "努比亚军队", space: 2 }, { name: "阿克苏姆军队", space: 5 }],
	CAUCASUS: [{ name: "亚美尼亚军队", space: 2 }, { name: "可萨军队", space: 5 }],
}
/* 城堡/首都：辅助卡四「游戏设置」明文；大城堡强 4 / 弱 3，小城堡恒弱 3，首都强 2 / 弱 1 */
const STRUCTURES = {
	GREEK: [{ name: "拜占庭小城堡", space: 2, value: 3, kind: "castle", small: true },
		{ name: "拜占庭首都", space: 5, value: 2, kind: "capital" },
		{ name: "拜占庭大城堡", space: 5, value: 4, kind: "castle" }],
	MED: [{ name: "拜占庭小城堡", space: 1, value: 3, kind: "castle", small: true },
		{ name: "拜占庭大城堡", space: 4, value: 4, kind: "castle" }],
	PARTHIAN: [{ name: "波斯首都", space: 1, value: 2, kind: "capital" }],
	INDIA: [],
}
function structsAt(p, space) {
	return p.structures.filter(function (x) {
		return x.alive && x.space === space && x.kind === "castle"
	})
}
function capitalAt(p, space) {
	return p.structures.filter(function (x) { return x.alive && x.space === space && x.kind === "capital" })[0] || null
}
/* 城堡当前吸收值：[7.4.3.1] 强 4 / 弱 3；小城堡无强面 */
function castleValue(x) { return x.small ? 3 : (x.weak ? 3 : 4) }

function buildDecks(g) {
	const byEpoch = { green: [], yellow: [], red: [], black: [] }
	buildDeckList(g).forEach(function (c) { byEpoch[c.epoch].push(c.id) })
	D.RULES.epochs.forEach(function (ep) {
		const first = ARAB_FIRST[ep]
		const rest = byEpoch[ep].filter(function (id) { return id !== first && id !== "50" })
		shuffle(g, rest)
		byEpoch[ep] = [first].concat(rest)
		if (ep === "black") byEpoch[ep].push("50")     // [3.3.2] 固定末卡
	})
	return byEpoch
}

E.setup = function (seed, scenario, options) {
	const advMode = (scenario === ADV_SC) || (scenario && scenario.id === ADV_SC) || (options && options.mode === "advanced")
	const g = {
		seed: (seed === undefined ? 1 : seed) >>> 0,
		scenario: advMode ? ADV_SC : SC, options: Object.assign({}, options || {}),
		mode: advMode ? "advanced" : "basic",
		roles: [ROLE], log: [], undo: [],
		state: "turn", active: ROLE,
		turn: 1, phase: "event", epoch: "green", epochIdx: 0,
		decks: null, discard: [], drawn: [], current: null,
		ap: { west: 0, east: 0 },
		/* 辅助卡四：拜占庭皇帝 6、波斯沙阿 4；东西 AP 标记零 */
		rulers: { west: 6, east: 4 },
		/* 辅助卡四：Cyprus −1、Bulgars 0、Tibet 0（Socotra 属进阶，不启用） */
		minors: { BULGARS: 0, CYPRUS: -1, TIBET: 0 },
		/* 小国标记「1 AP / 2 AP」面（[8.9]/[8.10] 安抚成本），事件 BULGARS: DOCILE/WILD 会翻面 */
		minorCost: { BULGARS: 1, TIBET: 2 },   // 保加利亚 Docile=1；吐蕃开局 Badass=2（辅助卡甲四/p.4）
		/* 辅助卡四：神佑均可用，希腊舰队 +1、波斯永生军 +2；圣像开局在「可用神佑」盒（[12.3]） */
		blessings: { greekFleet: 1, immortals: 2, used: { greekFleet: false, immortals: false } },
		/* 0.5.0 新增状态 */
		tokens: { blue: 0, red: 0, purple: 0 },      // [6.3.3] 奖励 AP 代币
		excubitors: 0,                               // 近卫军（EXCUBITORS 事件）
		fleetDRM: 1,                                 // [12.1] 希腊舰队面值 1 / 3
		fleetUnlimited: 0,                           // 本回合次数不限（卡拉比西安军区 / 卡希娜）
		fleetAnyPath: false,                         // 本回合可在地中海任意任务（卡希娜）
		cyprusPath: "GREEK",                         // [13.2] 塞浦路斯影响哪条路径
		meccaStrong: false,                          // [14.6.2] 明示开局为虚弱面
		icon: { onBoard: false, path: null, space: null, lost: false },
		theme: { path: null, space: null, lost: false },   // 军区标记（圣像背面，[12.4]）
		lastStand: { west: true, east: true },       // 每帝国 1 枚「背水一战」棋子 [8.14]
		split: { west: false, east: false },         // [14.6.1] 战区分裂
		persiaCollapsed: false,                      // [14.6.2]
		ridda: false,                                // RIDDA：本局宗教复兴掷 5/6
		piroozFree: false,                           // PIROOZ：本回合索格迪免费攻击链
		plunderUsed: false,
		spentOn: {},                                 // 本回合每条路径花掉的 AP（[8.2.2] 分裂战区强制支出）
		apSeq: 0,                                    // [8.1] 本回合已推进到的战略顺序档（不可回退）
		apTrade: {},                                 // [21.4.3] 各池里「贸易得来、可顺时针花」的 AP 数
		capitals: { west: true, east: true },        // 拜占庭/波斯首都均在版图上 [6.3.2]
		path: {}, hitQueue: null, hitCalc: null,
		eventNotes: [], pending: null,
		result: null, victory: null, final: null,
	}
	g.decks = buildDecks(g)
	if (!advMode) {
		P(g).forEach(function (id) {
			g.path[id] = {
				id: id, army: mkArmy((id === "GREEK" || id === "MED") ? "拜占庭军队" : "波斯军队", 1),
				neutrals: NEUTRALS[id].map(function (x) {
					return { name: x.name, space: x.space, strength: "强大", cursed: false, active: false, crushed: false }
				}),
				structures: STRUCTURES[id].map(function (x) {
					return Object.assign({}, x, { alive: true, weak: !!x.small })
				}),
				/* 4 枚基础伊斯兰标记在麦加盒，开局路径上无标记（辅助卡甲四明文）；规则层 islam:null 正确 */
				islam: null, islamDisrupted: false,
				lastStand: true,
			}
		})
		log(g, "==== 第一次吉哈德 · 基础游戏开局 ====")
		log(g, "牌堆：38 张（绿 #1 / 黄 #13 / 红 #25 / 黑 #37 固定首卡，#50 固定末卡）；4 条基础路径")
		log(g, "统治者：拜占庭皇帝 6 / 波斯沙阿 4；小国：塞浦路斯 −1 / 保加尔 0 / 吐蕃 0（辅助卡四·游戏设置）")
		log(g, "提示：规则引擎 0.6.0（基础完整 + 进阶 [15.0]–[22.0]）")
	} else {
		setupAdvanced(g)
		log(g, "==== 第一次吉哈德 · 进阶游戏开局 ====")
		log(g, "进阶规则 [15.0]-[22.0] 已启用：六路径 / 双新路径各 +1 AP / 克尔白 2-8 / 叙利亚复仇与圣战 / 巴格特与贸易 [4.1]")
	}
	startEventPhase(g)
	return g
}

/* =====================================================================================
 * 进阶游戏 [15.0]–[22.0]（0.6.0）
 * -------------------------------------------------------------------------------------
 * 口径：规则书-中文.md 进阶八章；数据常量见 D.RULES.advanced（build_fj_data.py 生成）。
 * 巴格特绿旗↔O/OO/OOO、君士坦丁堡/以斯法罕两处腹地：已按用户 2026-11-10 逐条裁决转为
 * 「项目采用值」（依据版图图标，非原书明文；数据层 status/basis 已同步）。进阶只在
 * scenario = first-jihad-advanced 时启用，基础局行为一行不变。
 * ===================================================================================== */
const ADV_SC = "first-jihad-advanced"
const ADV_TARGET_PATHS = { west: ["GREEK", "MED"], east: ["PARTHIAN", "INDIA"] }
const REFUGEES_START = ADV.refugees

function isAdv(g) { return !!g && g.mode === "advanced" }
/* 进阶的 AP 有四个池：西 / 东 / 非洲路径 / 高加索路径（[16.1] 两条新路径各 +1 AP，不印在玫瑰图上） */
function poolOf(g, id) {
	if (!isAdv(g)) return apZone(id)
	if (id === "AFRICA" || id === "CAUCASUS") return id
	return apZone(id)
}
function poolZH(k) { return ({ west: "西", east: "东", AFRICA: "非洲", CAUCASUS: "高加索" })[k] || k }
function pathPoolCap(g, k) {
	if (k === "AFRICA" || k === "CAUCASUS") return 6     // 推定：与大帝同样的 6 AP 储蓄上限 [16.5]
	return Math.max(1, g.rulers[k] - 1)                  // [6.3.1] 统治上限
}
function playerControls(g, pid, idx) {
	const p = g.path[pid]
	if (!p) return false
	return p.islam == null || idx > p.islam
}
function firmMuslim(g, pid, idx) {
	const p = g.path[pid]
	return p.islam != null && idx < p.islam               // 标记与麦加之间（不含标记）[10.5]
}
function greenFrame(path, space) {
	return (ADV.greenFrames || []).some(function (x) { return x.path === path && x.space === space })
}
function hinterlandMuslim(g, empire, kind) {
	const h = (ADV.hinterlands || []).filter(function (x) { return x.empire === empire && x.kind === kind })[0]
	if (!h) return false
	return g.path[h.path].islam != null && g.path[h.path].islam >= h.space
}
function isBarbarianPath(g, pid) {
	const a = g.path[pid].army
	return !!a && !/拜占庭|波斯/.test(a.name) && !(g.greatKing && g.greatKing.path === pid)
}

/* ---------------- 进阶开局 ---------------- */
function setupAdvanced(g) {
	g.mode = "advanced"
	g.ap = { west: 0, east: 0, AFRICA: 0, CAUCASUS: 0 }
	g.kaaba = ADV.syrian.startStrength            // [17.1.1] 叙利亚强度 2
	g.muj = { path: ADV.syrian.mujStart.path, space: ADV.syrian.mujStart.space, face: "tribe" }
	g.jihad = { active: false, target: null, mode: null, path: null }
	g.stop = {}                                   // [15.5] 阿拉伯停止标志（按路径）
	g.baght = { CAUCASUS: null, AFRICA: null }
	g.greatKing = null
	g.dar = { active: false, fromTurn: null, last: null }
	g.jews = null
	g.refugees = {}
	Object.keys(REFUGEES_START).forEach(function (k) {
		if (k === "benefit") return
		g.refugees[k] = { path: REFUGEES_START[k].path, space: REFUGEES_START[k].space }
	})
	g.byzRel = { rel: ADV.religion.start, schism: false }
	g.navy = "inactive"
	g.damascus = "christian"
	g.damascusUsed = false
	g.tradeUsed = { SILK: false, NILE: false, SOCOTRA: 0 }
	g.truce = { west: false, east: false }
	g.truceOffer = null
	g.baghtOffer = null
	g.zabulistan = "out"                          // out / defiant / submissive（[14.6.2]/[18.3]）
	g.socotraPath = "AFRICA"                       // [13.5] 索科特拉影响非洲；路线中断后翻「印度」面
	g.berber = { inBox: true, hits: 0 }
	g.garrisons = true
	g.mujUsedThisTurn = false
	g.heldRedStar = ADV.deck.redStarHeldAside.slice()
	g.councilOffered = false
	g.baghtPending = null
	g.revoltPending = null

	/* 六路径开局（辅助卡甲四「四、游戏设置」；坐标见 SETUP_ADV） */
	g.path = {}
	P(g).forEach(function (id) {
		const isWest = id === "GREEK" || id === "MED"
		const armyName = (id === "AFRICA" || id === "CAUCASUS") ? "拜占庭驻军" : (isWest ? "拜占庭军队" : "波斯军队")
		const army = mkArmy(armyName, 1)
		if (armyName === "拜占庭驻军") { army.strength = "虚弱"; army.garrison = true }   // [16.2] 驻军开局即虚弱
		g.path[id] = {
			id: id, army: army,
			neutrals: (NEUTRALS_ADV[id] || []).map(function (x) {
				return { name: x.name, space: x.space, strength: "强大", cursed: false, active: false, crushed: false }
			}),
			structures: (STRUCTURES[id] || []).map(function (x) {
				return Object.assign({}, x, { alive: true, weak: !!x.small })
			}),
			islam: null, islamDisrupted: false,
			lastStand: true,
		}
	})
	g.minors = { BULGARS: 0, CYPRUS: -1, TIBET: 0, SOCOTRA: 0 }   // [16.1]/[13.5] 进阶加入索科特拉
	g.decks = buildDecks(g)

	log(g, "==== 第一次吉哈德 · 进阶游戏开局 [15.0]–[22.0] ====")
	log(g, "牌堆：" + Object.keys(g.decks).reduce(function (n, k) { return n + g.decks[k].length }, 0) +
		" 张（含 12 张方框卡；6 张红星卡另置，打出「正统引导之军」后洗入绿堆）[3.2.1]")
	log(g, "六路径：希腊 / 地中海 / 非洲 / 印度 / 帕提亚 / 高加索；非洲与高加索每回合各自动 +1 AP [16.1]")
	log(g, "叙利亚强度（克尔白数）开局 2，穆贾希丁在 " + spaceName("GREEK", 1) + "（部落面）[17.1.1]")
	log(g, "拜占庭宗教：东正教、非分裂面 [20.1]；穆斯林海军：无 [21.1]；小国加入索科特拉（非洲面 +0）[13.5]")
	log(g, "提示：巴格特绿旗↔O/OO/OOO 的对应、君士坦丁堡与以斯法罕两处腹地，均按版图图标取值（2026-11-10 用户裁决转采用值）")
}

/* ---------------- 牌堆：进阶含方框卡、红星另置 [3.2.1] ---------------- */
function buildDeckList(g) {
	if (!isAdv(g)) return D.CARDS.filter(function (c) { return c.basic })
	return D.CARDS.filter(function (c) { return !c.redStar && (c.basic || c.boxed) })
}
function addRedStarCards(g) {
	if (!g.heldRedStar || !g.heldRedStar.length) return 0
	const n = g.heldRedStar.length
	g.decks.green = g.decks.green.concat(g.heldRedStar)
	shuffle(g, g.decks.green)
	g.heldRedStar = []
	log(g, "「正统引导之军」：6 张红星卡洗入绿牌堆 [3.2.1]（绿堆现 " + g.decks.green.length + " 张）")
	return n
}

/* ---------------- 叙利亚人 [17.0] ---------------- */
function mujOnPath(g) { return g.muj && g.muj.path ? g.muj.path : null }
function placeMujahideen(g, pid, why) {
	g.muj = { path: pid, space: 1, face: g.kaaba > 2 ? "syria" : "tribe" }
	log(g, "穆贾希丁放置在" + pathZH(pid) + "最靠近麦加的土地「" + spaceName(pid, 1) + "」（" + why + "）[17.4.1]")
}
function returnMujToCasbah(g, why) {
	if (!g.muj.path) return
	g.muj = { path: null, space: null, face: g.kaaba > 2 ? "syria" : "tribe" }
	log(g, "穆贾希丁返回卡斯巴" + (why ? "（" + why + "）" : "") + " [17.4]")
}
function setKaaba(g, n, why) {
	const before = g.kaaba
	g.kaaba = Math.max(ADV.syrian.min, Math.min(ADV.syrian.max, n))
	if (before !== g.kaaba) log(g, "克尔白数（叙利亚强度）" + before + " → " + g.kaaba + (why ? "（" + why + "）" : "") + " [17.2]/[17.3]")
	if (g.kaaba === 2) {
		if (g.muj.face !== "tribe") g.muj.face = "tribe"
		if (g.jihad.active) endJihad(g, "克尔白数降到 2")
	} else if (g.muj.face !== "syria") g.muj.face = "syria"
	return g.kaaba
}
/* [14.1] 叙利亚复仇步骤：绿框 → 坚定穆斯林；跳过有停止标志的路径；全面巴格特的瓦什普拉坎不计 */
function syrianRevenge(g) {
	if (g.jihad.active) { log(g, "叙利亚复仇步骤：有圣战进行中 → 跳过 [14.1]/[17.6.4]"); return }
	const paths = P(g)
	const pick = function (test) {
		for (let i = 0; i < paths.length; i++) {
			const pid = paths[i], p = g.path[pid], a = p.army
			if (!a) continue
			if (g.stop[pid]) continue
			if (pid === "CAUCASUS" && g.baght.CAUCASUS && g.baght.CAUCASUS.face === "full" && a.space === 2) continue
			if (test(pid, a.space)) return pid
		}
		return null
	}
	let pid = pick(function (id, sp) { return greenFrame(id, sp) })
	let why = "玩家军队占绿框土地"
	if (!pid) { pid = pick(function (id, sp) { return firmMuslim(g, id, sp) }); why = "玩家军队占坚定穆斯林土地" }
	if (!pid) { log(g, "叙利亚复仇：无绿框 / 坚定穆斯林土地被占，穆贾希丁不动 [14.1]"); return }
	placeMujahideen(g, pid, why)
}
/* [17.5] 穆贾希丁所在路径的阿拉伯命中 + 克尔白数；用过之后克尔白 −1 并返回卡斯巴 */
function mujahideenHits(g, pid) {
	if (!g.muj.path || g.muj.path !== pid) return 0
	if (g.muj.face !== "syria") return 0
	if (g.stop[pid]) return 0
	if (g.jihad.active && g.jihad.path === pid) return g.kaaba
	return g.kaaba
}
function mujahideenUsed(g, pid) {
	if (!g.muj.path || g.muj.path !== pid) return
	if (g.muj.face !== "syria") return
	if (g.stop[pid]) return
	g.mujUsedThisTurn = true
	setKaaba(g, g.kaaba - 1, "叙利亚人入侵后 [17.5]")
	if (!g.jihad.active) returnMujToCasbah(g, "用过之后")
	else log(g, "圣战期间穆贾希丁留在原地 [17.6.4]")
}

/* ---------------- 圣战 [17.6] ---------------- */
function jihadValidPaths(g, target) {
	const list = ADV_TARGET_PATHS[target] || []
	return list.filter(function (pid) {
		const a = g.path[pid].army
		if (!a) return false
		return target === "east" ? /波斯/.test(a.name) : /拜占庭/.test(a.name)
	})
}
function startJihad(g, target, mode, why) {
	const valid = jihadValidPaths(g, target)
	if (!valid.length) { log(g, "圣战（" + (why || "") + "）：目标帝国已无军队在场 → 没有圣战 [17.6.2]/[17.6.3]"); return false }
	let start = target === "east" ? "PARTHIAN" : "GREEK"
	let single = mode === "single"
	if (valid.indexOf(start) < 0) {
		start = valid[0]
		single = true
		log(g, "圣战起始路径失效 → 转到有效路径 " + pathZH(start) + "，改为单线圣战 [17.6.2]")
	}
	if (g.truce[target]) {
		g.truce[target] = false
		log(g, "圣战立即撕毁" + (target === "west" ? "拜占庭" : "波斯") + "休战 [17.6.1]/[22.4]")
	}
	g.jihad = { active: true, target: target, mode: single ? "single" : "alternate", path: start }
	placeMujahideen(g, start, "圣战起始 [17.6.2]")
	log(g, "圣战开始：目标 " + (target === "west" ? "拜占庭（希腊）" : "波斯") + "，" +
		(single ? "单线" : "交替") + "，起始路径 " + pathZH(start) + (why ? "（" + why + "）" : ""))
	g.eventNotes.push("圣战进行中：有穆贾希丁的路径 + 克尔白数命中；F 会打断（压停止标志）；不适用叙利亚复仇 [17.6.4]")
	return true
}
function endJihad(g, why) {
	if (!g.jihad.active) return
	log(g, "圣战结束（" + why + "）[17.6.5]")
	g.jihad = { active: false, target: null, mode: null, path: null }
	returnMujToCasbah(g, "圣战结束")
}

/* ---------------- 巴格特 [16.3] / 大帝 [16.5] / 叛乱 [16.4] ---------------- */
function baghtOf(g, pid) { return g.baght[pid] || null }
function baghtFlagSpace(g, pid, kind) {
	const b = ADV.baght.paths[pid]
	if (!b) return null
	return kind === "full" ? b.full : (kind === "partial" ? b.partial : b.ooo)
}
function baghtBlocked(g, pid) {
	const b = baghtOf(g, pid)
	return !!b && b.face === "full"                    // [16.3.2] 全面巴格特：整条路径关停
}
function baghtMarkerBlocks(g, pid, idx) {
	const b = baghtOf(g, pid)
	if (!b || b.face !== "partial") return false
	return idx <= b.space                            // [16.3.3] 伊斯兰标记不得进入或越过 OO
}
function effectiveBaghtOption(g, pid) {
	/* 抽到 BAQT 卡、外交步骤结算：军队须在该国 O / OO 格（本实现按绿旗数推定） */
	const b = ADV.baght.paths[pid]
	if (!b || baghtOf(g, pid)) return null
	const a = g.path[pid].army
	if (!a || a.name !== b.country) return null
	const space = a.space
	if (space === b.full) return "full"
	if (space === b.partial) return "partial"
	return null
}
function signBaght(g, pid, kind) {
	const b = ADV.baght.paths[pid]
	if (!b) return false
	const flagSpace = baghtFlagSpace(g, pid, kind)
	if (g.path[pid].islam != null && g.path[pid].islam >= flagSpace) {
		log(g, "巴格特：旗格已皈依伊斯兰 → 不能在此签订 [16.3.1]")
		return false
	}
	g.baght[pid] = { face: kind, space: flagSpace }
	const a = g.path[pid].army
	if (a) {
		g.path[pid].army = null
		log(g, "巴格特：" + a.name + " 从地图移除")
	}
	if (kind === "full") {
		log(g, "全面巴格特（" + pathZH(pid) + "）：整条路径关停——不再有命中、行动与 AP [16.3.2]（1 面绿旗格＝O，2026-11-10 采用值）")
		const far = g.path[pid].neutrals.filter(function (x) { return x.name === b.farther })[0]
		if (far) { far.strength = "虚弱"; log(g, b.farther + " 翻至虚弱面 [16.3.2]") }
		if (pid === "AFRICA") log(g, "非洲全面巴格特：索科特拉翻「印度」面 [16.3.2]/[13.5]")
	} else {
		log(g, "部分巴格特（" + pathZH(pid) + "）：该国成为附庸，伊斯兰标记不得越过 OO 格 [16.3.3]（2 面绿旗格＝OO，2026-11-10 采用值）")
		const far = g.path[pid].neutrals.filter(function (x) { return x.name === b.farther })[0]
		if (far) {
			far.space = b.ooo
			far.active = true
			g.path[pid].army = { name: far.name, space: b.ooo, strength: far.strength, cursed: false, inside: false, overNeutral: false,
				valueByStrength: { "强大": armyValueOf(far.name, "强大"), "虚弱": armyValueOf(far.name, "虚弱"), "溃散": null },
				religion: (ARMY_RELIGION[far.name] || {}).rel || null, garrison: false }
			g.path[pid].neutrals = g.path[pid].neutrals.filter(function (x) { return x !== far })
			log(g, b.farther + " 移到 OOO 格并成为该路径的激活军队 [16.3.3]")
		}
	}
	return true
}
function setGreatKing(g, pid, ap, why) {
	if (g.greatKing) log(g, "旧大帝移除，其储蓄 AP 全部丢失 [16.5]")
	g.greatKing = { path: pid, ap: ap }
	g.ap[pid] = Math.min(pathPoolCap(g, pid), ap)
	log(g, "大帝（" + pathZH(pid) + "）上场：起始 " + ap + " AP，放在西技能轨「" + ap + "」格" + (why ? "（" + why + "）" : "") + " [16.5]")
}
function clearGreatKing(g, why) {
	if (!g.greatKing) return
	log(g, "大帝离场（" + why + "），其储蓄 AP 一并丢失 [16.5]")
	if (g.ap[g.greatKing.path] != null) g.ap[g.greatKing.path] = 0
	g.greatKing = null
}
function revoltOnPath(g, pid, why) {
	const b = ADV.baght.paths[pid]
	if (!b) return
	const cur = baghtOf(g, pid)
	if (cur && cur.face === "full") {
		g.revoltPending = { pid: pid, why: why }
				setPending(g, "revolt_full", "「" + why + "」：该路径已有全面巴格特。是否让叛乱发生并撕毁巴格特？" +
				"（是＝亚美尼亚／努比亚军队以强大面放在 O 格并成为你的激活军队，移除巴格特；否＝事件无效果）[16.4.1]", [{ key: "yes", zh: "撕毁巴格特，叛乱发生" }, { key: "no", zh: "不撕毁，视为无效果" }], { path: pid })
		return
	}
	if (cur && cur.face === "partial") {
		doRevolt(g, pid, why, "partial")
		return
	}
	doRevolt(g, pid, why, "none")
}
function mkArmyFromNeutral(name, space, strength) {
	return {
		name: name, space: space, strength: strength || "强大", cursed: false, inside: false, overNeutral: false,
		valueByStrength: { "强大": armyValueOf(name, "强大"), "虚弱": armyValueOf(name, "虚弱"), "溃散": null },
		religion: (ARMY_RELIGION[name] || {}).rel || null, garrison: false,
	}
}
function doRevolt(g, pid, why, mode) {
	const b = ADV.baght.paths[pid]
	const countryName = b.country
	const p = g.path[pid]
	let army = p.army
	/* [16.4.4] 没有巴格特时：只有该国本身是你的激活军队，叛乱才成立；否则无效果 */
	if (mode === "none" && (!army || army.name !== countryName)) {
		log(g, "叛乱（" + why + "）：" + countryName + " 不是 " + pathZH(pid) + " 的激活军队 → 无效果 [16.4.4]")
		return
	}
	if (mode === "partial") {
		/* [16.4.2] 部分巴格特：可萨／阿克苏姆与 Armenia/Nubia 换位，旧国成为激活军队 */
		if (army && army.name === b.farther) {
			if (army.space <= b.partial) {
				p.neutrals.push(Object.assign({}, army, { active: false, cursed: false }))
				p.army = mkArmyFromNeutral(countryName, army.space)
				p.army.space = army.space
				log(g, "部分巴格特叛乱①：" + countryName + " 放在 " + b.farther + " 所在土地，" + b.farther + " 退到 OOO 格 [16.4.2]①")
				const far = p.neutrals.filter(function (x) { return x.name === b.farther })[0]
				if (far) far.space = b.ooo
			} else {
				p.neutrals.push(Object.assign({}, army, { active: false, cursed: false }))
				p.army = mkArmyFromNeutral(countryName, b.partial)
				log(g, "部分巴格特叛乱②：" + countryName + " 放在 OO 格并成为激活军队，" + b.farther + " 变中立 [16.4.2]②")
			}
		}
		p.neutrals = p.neutrals.filter(function (x) { return x.name !== countryName })
		p.neutrals = p.neutrals.filter(function (x, i, arr) { return arr.indexOf(x) === i })
		g.baght[pid] = null
	} else {
		/* 无巴格特 / 全面巴格特被撕毁：该国以强大面放在 O 格，成为激活军队 */
		const old = p.army
		if (old && old.name !== countryName) p.neutrals.push(Object.assign({}, old, { active: false, cursed: false }))
		p.neutrals = p.neutrals.filter(function (x) { return x.name !== countryName })
		p.army = mkArmyFromNeutral(countryName, b.full)
		g.baght[pid] = null
		log(g, "叛乱（" + why + "）：" + countryName + " 以强大面放在 O 格，成为 " + pathZH(pid) + " 的激活军队；移除巴格特标记 [16.4.1]/[16.4.4]")
	}
	setGreatKing(g, pid, 3, "叛乱 [16.4.3]")
}

/* ---------------- 伊斯兰之家表 [18.0] ---------------- */
function darLookup(total) {
	const rows = ADV.darAlIslam.rows
	for (let i = 0; i < rows.length; i++) if (total >= rows[i].n) return rows[i]
	return rows[rows.length - 1]
}
function enterDar(g) {
	g.pending = null
	const r1 = d6(g), r2 = d6(g)
	const total = r1 + r2 + g.kaaba
	const row = darLookup(total)
	g.dar.last = { roll: [r1, r2], kaaba: g.kaaba, total: total, code: row.code, zh: row.zh }
	log(g, "—— 伊斯兰之家阶段 [18.0]：2d6 " + r1 + "+" + r2 + " + 克尔白数 " + g.kaaba + " = " + total + " → " + row.zh + " ——")
	darEffect(g, row.code)
	g.phase = "dar"
}
function refugeeMove(g, key) {
	const r = g.refugees[key]
	if (!r) return
	const sp = spaceOf(r.path, r.space)
	if (!sp) return
	if (playerControls(g, r.path, r.space)) { log(g, "难民（" + REFUGEES_START[key].zh + "）在玩家控制土地，不移动 [19.2]"); return }
	if (r.space >= lastIndex(r.path)) { log(g, "难民（" + REFUGEES_START[key].zh + "）已在天涯海角，不再移动 [19.2]"); return }
	r.space += 1
	log(g, "难民（" + REFUGEES_START[key].zh + "）向远离麦加方向移动 1 格 → " + spaceName(r.path, r.space) + " [18.2]/[19.2]")
}
function mardaiteRaid(g) {
	const r = g.refugees.MARDAITES
	if (!r) return
	if (!playerControls(g, r.path, r.space)) {
		const p = g.path.GREEK
		if (p.islam != null) {
			p.islamDisrupted = true
			log(g, "马尔代特袭扰：希腊路径伊斯兰标记翻「中断」面 [18.5]")
			return
		}
	}
	log(g, "马尔代特袭扰：马尔代特不在阿拉伯控制土地 / 希腊路径无标记，无效果 [18.5]")
}
function kharijites(g, pid) {
	if (g.jihad.active) { log(g, "有圣战进行 → 不发生哈瓦利吉叛乱，改为马尔代特袭扰 [18.6]"); mardaiteRaid(g); return }
	g.stop[pid] = true
	log(g, "哈瓦利吉派：阿拉伯停止标志放到" + pathZH(pid) + " → 本回合该路径一切阿拉伯活动忽略 [15.5]/[18.6]")
	const p = g.path[pid]
	if (p.islam == null) return
	if (!p.islamDisrupted) {
		p.islamDisrupted = true
		log(g, "该路径伊斯兰标记正面朝上 → 只翻「中断」面即止（唯一效果）[18.6]")
	} else {
		g.eventNotes.push("哈瓦利吉叛乱：该路径伊斯兰标记已是中断面，原卡要求「按卡面文字执行哈瓦利吉叛乱」，本实现只放停止标志，请按卡面文字人工执行")
	}
}
function darEffect(g, code) {
	switch (code) {
		case "ICONS_BAQT": {
			if (g.icon.onBoard && !playerControls(g, g.icon.path, g.icon.space)) {
				g.icon = { onBoard: false, path: null, space: null, lost: true }
				log(g, "圣像／巴格特：圣像在阿拉伯控制土地 → 永久移出游戏 [18.4]")
			}
			let n = 0
			Object.keys(g.baght).forEach(function (pid) { if (g.baght[pid] && g.baght[pid].face === "full") n++ })
			if (n) { for (let i = 0; i < n; i++) addToken(g, "purple", 1); log(g, "全面巴格特贡赋：每枚标记 1 紫代币 [18.4]") }
			break
		}
		case "MARDAITE_MOVE": refugeeMove(g, "MARDAITES"); break
		case "PARSEES_MOVE": refugeeMove(g, "PARSEES"); break
		case "MANICHEES_MOVE": refugeeMove(g, "MANICHEES"); break
		case "MARDAITE_RAID": mardaiteRaid(g); break
		case "KHARIJITES_N": kharijites(g, "PARTHIAN"); break
		case "KHARIJITES_S": kharijites(g, "INDIA"); break
		case "ZABULISTAN": {
			const persian = P(g).some(function (pid) { const a = g.path[pid].army; return a && /波斯/.test(a.name) })
			if (persian || g.jihad.active) { addToken(g, "red", 1); log(g, "扎布里斯坦：地图上有波斯军队或圣战进行中 → 1 枚红色 AP 代币 [18.3]"); break }
			if (g.zabulistan === "out") { log(g, "扎布里斯坦：标记不在盒中，无效果 [18.3]"); break }
			if (g.zabulistan === "defiant") setKaaba(g, g.kaaba - 1, "扎布里斯坦反抗 [18.3]")
			const act = ["INDIA", "PARTHIAN"].map(function (pid) {
				const a = g.path[pid].army
				return a && a.space >= lastIndex(pid)
			})
			const n = act.filter(Boolean).length
			if (n === 0) g.zabulistan = "defiant"
			else if (n === 1) g.zabulistan = "submissive"
			else { g.zabulistan = "out"; log(g, "两支军队都在天涯海角 → 扎布里斯坦被阿拉伯征服，移出游戏 [18.3]") }
			break
		}
	}
}
function darActive(g) {
	return isAdv(g) && g.dar.active && g.dar.fromTurn != null && g.turn >= g.dar.fromTurn
}

/* ---------------- 犹太人 [19.1] ---------------- */
function placeJews(g, path, space, face, why) {
	g.jews = { path: path, space: space, face: face }
	log(g, "犹太人标记（" + face + " 命中面）放到" + pathZH(path) + "「" + spaceName(path, space) + "」" + (why ? "（" + why + "）" : "") + " [19.1]")
}

/* ---------------- 拜占庭宗教 [20.0] ---------------- */
function offerCouncil(g, why) {
		setPending(g, "council", "大公会议" + (why ? "（" + why + "）" : "") + "：可什么都不做（宗教标记翻回正面），" +
			"也可改宗并把标记翻至「分裂」面。下次大公会议前不能再改 [20.2]", [
			{ key: "none", zh: "不改宗：宗教标记翻回正面（移除分裂）" },
			{ key: "东正教", zh: "改宗东正教（分裂面）" },
			{ key: "天主教", zh: "改宗天主教（分裂面）" },
			{ key: "单一性论基督教", zh: "改宗单一性论（分裂面）" + (g.turn === 1 ? "＋第一回合轴心协定 [20.4]" : "") },
		])
}
function applyCouncil(g, key) {
	if (key === "none") {
		g.byzRel.schism = false
		log(g, "大公会议：不改宗，拜占庭宗教标记翻回正面（" + g.byzRel.rel + "）[20.2]")
		return
	}
	const first = g.turn === 1
	g.byzRel.rel = key
	g.byzRel.schism = true
	log(g, "大公会议：拜占庭改宗「" + key + "」，宗教标记翻「分裂」面 [20.2]/[20.3]")
	ARMY_RELIGION["拜占庭军队"] = { rel: key, basis: "进阶 [20.3]：拜占庭改宗后军队按新宗教判定" }
	ARMY_RELIGION["拜占庭驻军"] = { rel: key, basis: "进阶 [20.3]（拜占庭驻军同帝国宗教）" }
	if (first && key === "单一性论基督教") {
		/* [20.4] 第一回合改宗单一性论：亚美尼亚军队进尼西比斯、移除拜占庭驻军、给高加索大帝 2 AP */
		const p = g.path.CAUCASUS
		p.army = {
			name: "亚美尼亚军队", space: 1, strength: "强大", cursed: false, inside: false, overNeutral: false,
			valueByStrength: { "强大": armyValueOf("亚美尼亚军队", "强大"), "虚弱": armyValueOf("亚美尼亚军队", "虚弱"), "溃散": null },
			religion: "单一性论基督教", garrison: false,
		}
		p.neutrals = p.neutrals.filter(function (x) { return x.name !== "亚美尼亚军队" })
		setGreatKing(g, "CAUCASUS", 2, "单一性论轴心协定 [20.4]")
		log(g, "单一性论轴心协定：亚美尼亚军队移进尼西比斯、拜占庭驻军移除，高加索大帝 2 AP [20.4]")
	}
}

/* ---------------- 贸易 [21.4] ---------------- */
function routeDef(id) { return (ADV.tradeRoutes || []).filter(function (r) { return r.id === id })[0] || null }
function endControlled(g, ep) {
	const pid = ep[0], idx = ep[1]
	if (baghtBlocked(g, pid)) return false                  // 全面巴格特：路径关停
	return playerControls(g, pid, idx)
}
function routeOpen(g, id) {
	const r = routeDef(id)
	if (!r) return false
	return endControlled(g, r.from) && endControlled(g, r.to)
}
function tradeSend(g, id, dir, n) {
	const r = routeDef(id)
	if (!r) { log(g, "[忽略] 未知贸易路线 " + id); return false }
	if (!routeOpen(g, id)) { log(g, "[忽略] " + r.zh + "路线未开放（两端须由玩家控制或为中立）[21.4.1]"); return false }
	const from = dir === "rev" ? r.to : r.from
	const to = dir === "rev" ? r.from : r.to
	const fromPool = poolOf(g, from[0]), toPool = poolOf(g, to[0])
	if (isBarbarianPath(g, from[0])) { log(g, "[忽略] " + pathZH(from[0]) + " 由蛮族统治，永远不能送出 AP [21.4.2]"); return false }
	if (g.ap[fromPool] < n) { log(g, "[忽略] " + poolZH(fromPool) + " AP 不足（需 " + n + "）"); return false }
	if (r.limit === 1 && g.tradeUsed[id]) { log(g, "[忽略] " + r.zh + "路线本回合额度已用完 [21.4.3.4]"); return false }
	if (r.limit === "socotra") {
		const cap = g.minors.SOCOTRA >= 0 ? 99 : 1
		if (g.tradeUsed.SOCOTRA + n > cap) { log(g, "[忽略] 索科特拉路线额度不足（剩余 " + (cap - g.tradeUsed.SOCOTRA) + "）[21.4.3.2]"); return false }
	}
	g.ap[fromPool] -= n
	const _apBefore = g.ap[toPool] || 0
	g.ap[toPool] = Math.min(pathPoolCap(g, toPool), _apBefore + n)
	/* [21.4.3] 记下「贸易得来」的 AP：spend 时这部分可顺时针花在已行动战区，不受 [8.1] 顺序限制。
	 * 只记实际进池的数量（受统治上限钳制时可能少于 n）。 */
	if (!g.apTrade) g.apTrade = {}
	g.apTrade[toPool] = (g.apTrade[toPool] || 0) + Math.max(0, g.ap[toPool] - _apBefore)
	g.apTrade[fromPool] = Math.max(0, (g.apTrade[fromPool] || 0) - n)
	if (r.limit === 1) g.tradeUsed[id] = true
	if (r.limit === "socotra") g.tradeUsed.SOCOTRA += n
	log(g, "贸易：" + r.zh + "路线，" + poolZH(fromPool) + " → " + poolZH(toPool) + " " + n + " AP（" +
		poolZH(fromPool) + " 余 " + g.ap[fromPool] + " / " + poolZH(toPool) + " 现 " + g.ap[toPool] + "）[21.4.2]")
	return true
}

/* ---------------- 休战 [22.0] ---------------- */
function offerTruce(g, target, why) {
	g.truceOffer = { target: target, why: why }
	const ok = truceAcceptable(g, target)
	g.trucePending = true
	log(g, "休战提议（" + (target === "west" ? "希腊／拜占庭" : "波斯") + "）：条件" + (ok ? "满足，等待玩家决定" : "不满足，必须拒绝") + " [22.2]/[22.3]")
	return ok
}
function truceAcceptable(g, target) {
	if (target === "east") {
		/* [22.2] (a) 没有红色琐罗亚斯德教土地已皈依；(b) 回合结束时波斯军队在尼哈文德与耶兹德 */
		const zoro = D.PATHS.filter(function (p) { return p.id === "PARTHIAN" || p.id === "INDIA" })
		const anyRed = zoro.some(function (p) {
			const isl = g.path[p.id].islam
			if (isl == null) return false
			for (let i = 1; i <= isl; i++) { const sp = spaceOf(p.id, i); if (sp && sp.land === "红") return true }
			return false
		})
		if (anyRed) return false
		const parth = g.path.PARTHIAN.army
		const india = g.path.INDIA.army
		const atNehavend = parth && /波斯/.test(parth.name) && parth.space === 2   // PARTHIAN 2 = Nehavend
		const atYezd = india && /波斯/.test(india.name) && india.space === 2        // INDIA 2 = Yezd
		return !!atNehavend && !!atYezd
	}
	const greek = g.path.GREEK.army, med = g.path.MED.army
	if (!(greek && /拜占庭/.test(greek.name) && med && /拜占庭/.test(med.name))) return false
	return !(ADV.greenFrames || []).some(function (f) {
		const a = g.path[f.path].army
		return a && /拜占庭/.test(a.name) && a.space === f.space
	})
}
function acceptTruce(g, target, why) {
	g.truce[target] = true
	g.meccaStrong = true
	log(g, "接受休战（" + (target === "west" ? "拜占庭" : "波斯") + "）：统治者翻休战面、每回合只 1 AP、忽略其两条路径的一切阿拉伯命中、麦加翻强大面 [22.1]" + (why ? "（" + why + "）" : ""))
	if (target === "east") {
		const r = d6(g)
		if (r <= 2) { log(g, "波斯休战后续掷骰 " + r + " → 对希腊单线圣战 [22.2]"); startJihad(g, "west", "single", "波斯休战") }
		else if (r <= 4) { log(g, "波斯休战后续掷骰 " + r + " → 对希腊交替圣战，从希腊路径开始 [22.2]"); startJihad(g, "west", "alternate", "波斯休战") }
		else log(g, "波斯休战后续掷骰 " + r + " → 阿拉伯人不发动圣战 [22.2]")
	}
}
function endTruce(g, target, why) {
	if (!g.truce[target]) return
	g.truce[target] = false
	if (!g.persiaCollapsed) g.meccaStrong = false
	log(g, "休战结束（" + (target === "west" ? "拜占庭" : "波斯") + "：" + why + "），统治者翻回常规面 [22.4]")
}
function breakTruce(g, target) {
	if (!g.truce[target]) { log(g, "[忽略] 该帝国并不在休战中"); return }
	endTruce(g, target, "玩家违反")
	setKaaba(g, g.kaaba + 1, "撕毁休战 [22.4]")
	/* 立刻按本回合玫瑰图收取 AP（在休战已得的 1 AP 之外） */
	const c = g.current ? cardOf(g.current) : null
	if (c && c.ap && c.ap.west != null) {
		const zone = target === "west" ? "west" : "east"
		const raw = zone === "west" ? c.ap.west : c.ap.east
		g.ap[zone] = Math.min(Math.max(1, g.rulers[zone] - 1), g.ap[zone] + raw)
		log(g, "撕毁休战：立刻按玫瑰图收取" + poolZH(zone) + " AP " + raw + " → 现 " + g.ap[zone] + " [22.4]")
	}
}

/* [5.2]E 进阶结果点：按克尔白数加减 */
function kaabaOp(kaaba) {
	const b = (ADV.kaabaBands || []).filter(function (x) { return x.kaaba === kaaba })[0]
	return b ? b.op : 0
}

/* ================= 事件阶段 A [6.0] ================= */
function drawCard(g) {
	const eps = D.RULES.epochs
	while (g.epochIdx < eps.length && !g.decks[eps[g.epochIdx]].length) g.epochIdx++
	if (g.epochIdx >= eps.length) { endGame(g, "牌堆耗尽"); return false }
	const ep = eps[g.epochIdx]
	const id = g.decks[ep].shift()
	g.current = id
	g.epoch = ep
	g.drawn.push(id)
	return true
}
/* [MUNNUZA] 「阿拉伯控制西班牙」＝地中海路径伊斯兰标记已抵达或越过西班牙（第 6 格 Hispania） */
function controlsSpain(g) {
	const m = g.path.MED
	return !!(m && m.islam != null && m.islam >= 6)
}
/* [MUNNUZA] 蒙努扎叛变：抽下一张事件卡（与正常抽牌同序列）。牌堆已空则视为无事件、返回 null。 */
function drawMunnuzaNext(g) {
	const eps = D.RULES.epochs
	let has = false
	for (let i = g.epochIdx; i < eps.length; i++) {
		const d = g.decks[eps[i]]
		if (d && d.length) { has = true; break }
	}
	if (!has) return null
	const sourceId = g.current                 // 本回合来源卡 #42
	if (!drawCard(g)) return null              // drawCard 已置 g.current/g.epoch 并 push g.drawn
	return { c2: cardOf(g.current), sourceId: sourceId }
}
function startEventPhase(g) {
	g.pending = null
	g.hitQueue = null
	g.eventNotes = []
	g.spentOn = {}
	g.apSeq = 0                                  // [8.1] 每回合重新按战略顺序开始（储蓄 AP 仍可花，但顺序重算）
	g.apTrade = {}                               // [21.4.3] 贸易 AP 的「顺时针」标记只在本回合有效
	g.fleetUnlimited = 0
	g.fleetAnyPath = false
	g.munnuza = null
	if (!drawCard(g)) return
	let c = cardOf(g.current)
	log(g, "—— 第 " + g.turn + " 回合 · 事件阶段 ——")
	log(g, "抽到 #" + c.no + "「" + c.title_en + "」（" + c.epoch_raw + "）")
	if (c.no === 50) { log(g, "打出终局卡 #50：倭马亚哈里发国被推翻"); endGame(g, "终局"); return }

	/* [MUNNUZA] #42 唯一事件是「抽并打出下一张事件卡」，本回合以该下一张卡为准（事件说明卡） */
	if (c.events && /^MUNNUZA DEFECTS\s*$/.test(String(c.events).trim())) {
		const mn = drawMunnuzaNext(g)
		if (mn) {
			g.discard.push(mn.sourceId)            // #42 作为本回合已打出卡入弃牌；下一张成为本回合有效卡
			const c2 = mn.c2
			g.munnuza = { active: true, c2no: c2.no, greatBerber: c2.no === 46, spain: controlsSpain(g) }
			c = c2
			log(g, "蒙努扎叛变：本回合改抽并打出 #" + c2.no + "「" + c2.title_en + "」")
			if (g.munnuza.greatBerber) {
				log(g, "蒙努扎领导大柏柏尔叛乱：柏柏尔皈依天主教、视为对哈里发的圣战；忽略冻结段落 [MUNNUZA]")
			} else if (g.munnuza.spain) {
				log(g, "蒙努扎叛变：阿拉伯已控制西班牙 → 该卡「地中海路径命中」替换为一场菲特纳 [MUNNUZA]")
			} else {
				addToken(g, "blue", 1)
				log(g, "蒙努扎叛变：阿拉伯未控制西班牙 → 获得 1 枚蓝色行动点代币 [MUNNUZA]")
			}
		} else {
			log(g, "蒙努扎叛变：牌堆已空，无下一张可抽 → 视为无事件，本回合按 #42 空卡处理")
		}
	}

	/* [6.3] AP：中心六边形 西/东；[6.3.1] 统治上限 = 技能值 - 1；[6.3.2] 储蓄 */
	const saved = g.ap
	const rawW = c.ap.west, rawE = c.ap.east
	if (rawW == null || rawE == null) {
		g.eventNotes.push("卡面 AP 未确认（" + c.ap.raw + "），本回合不发放 AP，请按实体卡核对")
		g.ap = { west: 0, east: 0 }
	} else {
		let west = Math.min(rawW + (saved.west || 0), g.rulers.west - 1)
		let east = Math.min(rawE + (saved.east || 0), g.rulers.east - 1)
		let truceNote = ""
		if (isAdv(g)) {
			/* [22.1]② 休战中的帝国不再从玫瑰图获得 AP，改为每回合只获 1 AP */
			if (g.truce.west) { west = Math.min(1 + (saved.west || 0), g.rulers.west - 1); truceNote += "；拜占庭休战中→西改 1 AP" }
			if (g.truce.east) { east = Math.min(1 + (saved.east || 0), g.rulers.east - 1); truceNote += "；波斯休战中→东改 1 AP" }
		}
		g.ap = { west: west, east: east }
		if (isAdv(g)) {
			/* [16.1] 非洲 / 高加索路径各自动 +1 AP（不印在玫瑰图上），全面巴格特的路径不收 */
			;["AFRICA", "CAUCASUS"].forEach(function (pid) {
				const prev = saved[pid] || 0
				if (baghtBlocked(g, pid)) { g.ap[pid] = prev; truceNote += "；" + pathZH(pid) + "全面巴格特→不收 AP"; return }
				g.ap[pid] = Math.min(pathPoolCap(g, pid), prev + (ADV.extraAp[pid] || 1))
			})
		}
		log(g, "行动点：西 " + g.ap.west + " / 东 " + g.ap.east +
			(isAdv(g) ? " / 非洲 " + g.ap.AFRICA + " / 高加索 " + g.ap.CAUCASUS : "") +
			"（卡面 " + rawW + "/" + rawE + "，含储蓄 " + (saved.west || 0) + "/" + (saved.east || 0) +
			"，统治上限 " + (g.rulers.west - 1) + "/" + (g.rulers.east - 1) + truceNote + "）")
	}
	/* 事件先于命中结算（[4.1]：步骤 A 事件 → 步骤 B/C 命中），否则小国/统治者事件会算错本回合 */
	/* [MUNNUZA] 非 #46 且已控制西班牙：把该卡地中海命中替换为菲特纳（克隆以免污染卡数据） */
	let ceff = c
	if (g.munnuza && !g.munnuza.greatBerber && g.munnuza.spain) {
		ceff = Object.assign({}, c)
		ceff.hits = Object.assign({}, c.hits)
		const medColor = Object.keys(COLOR_PATH).filter(function (k) { return COLOR_PATH[k] === "MED" })[0]
		ceff.hits[medColor] = { raw: "F", red: false, F: "F" }
	}
	runEvents(g, ceff)
	g.hitCalc = calcHits(g, ceff)
	log(g, "本回合命中：" + P(g).map(function (p) {
		const h = g.hitCalc[p]
		/* [7.1.2] 0 不总意味无命中（可能只是向其他命中加 0）→ 零值明细保留，合计 0 时补原因。 */
		const parts = (h.items || []).map(function (it) {
			return it.zh + ":" + (it.n > 0 ? "+" : "") + it.n
		})
		if (h.n === 0) parts.push("原因：" + (h.note || "无命中（0）"))
		return pathZH(p) + " " + h.n + (parts.length ? "（" + parts.join("，") + "）" : "")
	}).join(" / "))
	g.phase = "event"
}

/* ---------------- [7.2] 命中计算（完整清单 [7.2.1] + 伊斯兰抵消地形 [7.2.2]） ---------------- */
function calcHits(g, c) {
	const out = {}
	P(g).forEach(function (pid) {
		const p = g.path[pid], a = p.army
		const items = []
		/* 1) 玫瑰图基础值（含 F / F3 / 红字 [7.1.2]）。
		 * 0.10.6（用户反馈「卡面玫瑰图项是 5，但卡面上数字只有 3，没显示额外来源」）：
		 * 红字掷骰拆成独立明细项——卡面基础与掷骰加值分行显示，+X 能对上卡面数字；
		 * F3 的「有无波斯军队」判定同步写进明细文案（原只进 note，浮窗/弹窗不显示 note）。 */
		let color = null
		Object.keys(COLOR_PATH).forEach(function (k) { if (COLOR_PATH[k] === pid) color = k })
		const h = c.hits[color] || {}
		let base = 0, note = ""
		if (h.F) {
			base = 0
			note = "F 菲特纳（本回合该路径不造成命中，伊斯兰标记翻中断面）"
			if (h.F === "F3") {
				const hasPersian = a && /波斯/.test(a.name)
				if (hasPersian) { base = 3; note = "F3：该路径有波斯军队 → 视为 3 命中 [7.1.2]" }
				else note = "F3：该路径无波斯军队 → 视为菲特纳 [7.1.2]"
			}
			items.push({ zh: "卡面玫瑰图（" + h.F + (h.F === "F3" ? (base ? "·路径有波斯军队→视为3" : "·无波斯军队→菲特纳") : "") + "）", n: base })
		} else if (typeof h.n === "number") {
			items.push({ zh: "卡面玫瑰图" + (h.red ? "（红字基础）" : ""), n: h.n })
			base = h.n
			if (h.red && !isAdv(g)) {
				const r = d6(g)
				items.push({ zh: "红字掷骰 [7.1.2]", n: r })
				base += r
				note = "红字 " + h.n + " + 掷骰 " + r + " = " + base + " [7.1.2]"
			} else if (h.red) {
				note = "红字 " + h.n + " 在进阶按普通黑字读 [15.1]"
			}
		} else {
			note = "命中值未登记"
			items.push({ zh: "卡面玫瑰图", n: 0 })
		}
		if (!a) { out[pid] = { n: 0, items: items, note: note || "该路径无激活军队 → 无命中 [7.1.2]", raw: h.raw || "" }; return }

		/* 2) 小国轨道：绿 +1 / 白 0 / 红 −1 [13.1] */
		minorsOnPath(g, pid).forEach(function (k) {
			if (g.minors[k]) items.push({ zh: (MINOR_ZH[k] || k) + " 轨道", n: g.minors[k] })
		})
		/* 3) 入侵土地（阿拉伯出发地）与通道 */
		const invIdx = a.space - 1                      // 0 = 麦加本身
		const invSpace = invIdx >= 1 ? spaceOf(pid, invIdx) : null
		const invName = invIdx === 0 ? "麦加" : (invSpace ? (invSpace.zh || invSpace.en) : ("第 " + invIdx + " 格"))
		const pass = a.space >= 2 ? (spaceOf(pid, a.space) || {}).pass : null
		const muslim = invIdx === 0 ? true : isMuslimLandStrict(g, pid, invIdx)
		const offsetTerrain = invIdx === 0 ? false : isMuslimLandStrict(g, pid, invIdx)   // [7.2.2] 条件
		if (muslim && !offsetTerrain) items.push({ zh: "入侵土地「" + invName + "」为穆斯林", n: 1 })
		/* 4) 麦加为「强大」且被入侵土地与麦加相邻 [7.2.1]（基础局麦加开局虚弱，见 [14.6.2]） */
		if (g.meccaStrong && (a.space === 1 || (isAdv(g) && pid === "GREEK" && a.space === 2 && g.damascus === "capital")))
			items.push({ zh: "麦加强大且攻击相邻土地" + (a.space === 2 ? "（伊斯兰首都大马士革视为麦加延伸）" : ""), n: 1 })
		/* 5) 地形：山地 −1 / 河流·海峡 −2（[7.2.1] 减少项） */
		let terrainN = 0
		if (pass === "山地") terrainN = -1
		else if (pass === "河流" || pass === "海峡") terrainN = -2
		if (terrainN) {
			if (offsetTerrain) {
				items.push({ zh: "跨越" + pass + "通道「伊斯兰抵消地形」[7.2.2]（地形惩罚与穆斯林 +1 一并取消）", n: 0 })
				// 抵消时连上面那条穆斯林 +1 也要撤掉
				for (let i = items.length - 2; i >= 0; i--) {
					if (/为穆斯林$/.test(items[i].zh)) { items[i].n = 0; items[i].zh += "（被 [7.2.2] 抵消）"; break }
				}
			} else {
				items.push({ zh: "跨越" + pass + "通道", n: terrainN })
			}
		}
		/* 6) 0.10.7：军区在「拜占庭军队防守的土地」→ −1 [12.4]
		 * 旧版拿 invIdx = a.space-1（0-based 阿拉伯出发地）比 g.theme.space（1-based 格号），
		 * 口径错位是「−1 有时无效」的根因；按用户 2026-11-11 裁决改判防守格 a.space。 */
		if (a && !g.theme.lost && g.theme.path === pid && g.theme.space === a.space)
			items.push({ zh: "拜占庭军区（防守土地）", n: -1 })
		/* 7) 合计；命中总数可能为零或负数 → 视为无命中 [7.2.4] */
		let blockAll = null
		if (isAdv(g)) {
			if (g.stop[pid]) blockAll = "阿拉伯停止标志：该路径一切阿拉伯活动忽略 [15.5]"
			if (baghtBlocked(g, pid)) blockAll = "全面巴格特：整条路径关停 [16.3.2]"
			if ((pid === "GREEK" || pid === "MED") && g.truce.west) blockAll = "拜占庭休战：忽略其两条路径的一切阿拉伯命中 [22.1]⑥"
			if ((pid === "PARTHIAN" || pid === "INDIA") && g.truce.east) blockAll = "波斯休战：忽略其两条路径的一切阿拉伯命中 [22.1]⑥"
			if (blockAll) { items.push({ zh: blockAll, n: 0 }); note = blockAll }
			else {
				const mh = mujahideenHits(g, pid)
				if (mh) items.push({ zh: "叙利亚穆贾希丁 + 克尔白数 " + g.kaaba, n: mh })
				if (g.jews && g.jews.path === pid && g.jews.space === a.space)
					items.push({ zh: "犹太人标记（" + g.jews.face + "）", n: g.jews.face === "+1 命中" ? 1 : -1 })
			}
		}
		let total = 0
		items.forEach(function (x) { total += x.n })
		if (total < 0) { total = 0; note = note || "合计为负 → 按 0 命中计 [7.2.4]" }
		if (blockAll) total = 0
		out[pid] = { n: total, items: items, note: note, raw: h.raw || "" }
	})
	return out
}

/* ================= 具名事件（[6.2] 事件说明卡 · 32 个基础可用条目） =================
 * 解析：卡面 `events` 字段是 `|` 分隔的英文大写 token，可能带 ▲ / ●（延后到行动 / 回合结束阶段）、
 * ▣+N (人名)（进阶叙利亚强度）、◄（小国左移）。基础局按下列表逐条执行，
 * 进阶专属条目一律记为「进阶内容，基础局忽略」，不做假实现。
 * 括号条件事件（如 ◄CYPRUS (IF ALEXANDRIA)）：全部 8 张带 (IF …) 的卡均为方框卡（boxed=true / basic=false），
 * 基础局移除、只在进阶局出现，故由 runEvents 的 ifCondition() 按「该土地已皈依伊斯兰」判定后自动执行；
 * 基础局分支仅作防御性兜底。土地→路径格号的对应属推定口径（见 ifCondition 注释），待核，勿据此改规则参数。
 */
function minorShift(g, key, dir, why) {
	/* dir = +1 表示「左移」走向 +1 命中格（对玩家不利）[13.1]；−1 为右移 */
	if (g.minors[key] == null) { g.eventNotes.push((MINOR_ZH[key] || key) + " 不在基础局小国轨道内（进阶专属）"); return false }
	/* [13.3] 保加利亚例外：君士坦丁堡被阿拉伯占领（或拜占庭军队被围于城堡）时，» 事件反向 */
	if (key === "BULGARS" && dir > 0 && bulgarsReversed(g)) {
		dir = -1
		log(g, "保加利亚事件反向执行（君士坦丁堡已被阿拉伯占领）[13.3]")
	}
	const before = g.minors[key]
	g.minors[key] = Math.max(-1, Math.min(1, before + dir))
	if (g.minors[key] !== before) log(g, "事件：" + (MINOR_ZH[key] || key) + " " + (dir > 0 ? "左移" : "右移") + "一格 → " + g.minors[key] + (why ? "（" + why + "）" : ""))
	else log(g, "事件：" + (MINOR_ZH[key] || key) + " 已在轨道尽头（" + before + "），未移动")
	return true
}
function bulgarsReversed(g) {
	const p = g.path.GREEK
	const gh = p.structures.filter(function (x) { return x.alive && x.kind === "castle" && x.space === 5 })
	const armyInCastle = p.army && p.army.space === 5 && p.army.inside
	/* 基础局君主坦丁堡被阿拉伯占领的客观判据：伊斯兰标记已过君士坦丁堡（第 5 格）或守军被围 */
	return (p.islam != null && p.islam >= 5) || !!armyInCastle
}
function healArmy(a, n, why) {
	let healed = 0
	for (let i = 0; i < n; i++) {
		const r = rankOf(a.strength)
		if (r <= 0) break
		a.strength = STR[r - 1]
		healed++
	}
	if (healed && a.cursed && why !== "keep-curse") a.cursed = false
	return healed
}
function hitArmy(a, n) {
	for (let i = 0; i < n; i++) {
		const nx = nextStrength(a.strength)
		if (!nx) { a.cursed = true; break }
		a.strength = nx
	}
}
function findNeutral(g, name) {
	for (let i = 0; i < P(g).length; i++) {
		const p = g.path[P(g)[i]]
		const n = p.neutrals.filter(function (x) { return x.name === name && !x.active })[0]
		if (n) return { path: P(g)[i], obj: n }
	}
	return null
}
function addToken(g, kind, n) {
	g.tokens[kind] = (g.tokens[kind] || 0) + n
	log(g, "获得 " + n + " 枚" + ({ blue: "蓝色", red: "红色", purple: "紫色" }[kind] || kind) + " AP 代币 [6.3.3]（当前 蓝 " +
		g.tokens.blue + " / 红 " + g.tokens.red + " / 紫 " + g.tokens.purple + "）")
}
/* 统治表（[11.2]，逐格转录自版图，原表非单调、照原样使用） */
const RULER_TABLE = [[13, 7], [12, 6], [11, 7], [10, 6], [9, 5], [8, 6], [7, 5], [6, 4], [5, 5], [4, 4], [3, 3]]
function lookupRuler(total) {
	if (total >= 13) return 7
	for (let i = 0; i < RULER_TABLE.length; i++) if (total >= RULER_TABLE[i][0]) return RULER_TABLE[i][1]
	return 3
}
function replaceRuler(g, side, mod) {
	const old = g.rulers[side]
	const roll = d6(g)
	let total = roll + old + (mod || 0)
	if (!g.capitals[side]) total -= 1
	let relNote = ""
	if (isAdv(g) && side === "west") {
		/* [11.2] 进阶拜占庭宗教修正：天主教 +2 / 单一性论 −2 / 分裂面 −1 */
		if (g.byzRel.rel === "天主教") { total += ADV.religion.catholicRulerMod; relNote += " + 2（天主教）" }
		if (g.byzRel.rel === "单一性论基督教") { total += ADV.religion.monophysiteRulerMod; relNote += " − 2（单一性论）" }
		if (g.byzRel.schism) { total += ADV.religion.schismRulerMod; relNote += " − 1（分裂面）" }
	}
	const skill = lookupRuler(total)
	g.rulers[side] = skill
	const zh = side === "west" ? "拜占庭皇帝" : "波斯沙阿"
	log(g, "统治者更替 [11.2]：掷 " + roll + " + 原技能 " + old + (mod ? " + 卡面修正 " + mod : "") +
		(g.capitals[side] ? "" : " − 1（无首都）") + relNote + " = " + total + " → 新技能 " + skill)
	g.eventNotes.push(zh + "更替：技能 " + old + " → " + skill + "（统治表红 " + total + "）")
	return skill
}

/* [CAPITAL MOVE] 落位：移除旧首都结构，在目标城以强大面放置新首都（卡面：免费、玩家选择） */
function doCapitalMove(g, cand) {
	const old = g.path[cand.path].structures.filter(function (x) { return x.kind === "capital" })[0]
	if (old) old.alive = false
	g.path[cand.path].structures.push({ name: "拜占庭首都", space: cand.space, value: 2, kind: "capital", alive: true, weak: false })
	g.capitals.west = true
	log(g, "迁都：拜占庭首都移至 " + cand.zh + "（免费，[CAPITAL MOVE]）")
	g.eventNotes.push("迁都至 " + cand.zh + "（卡面允许在罗马 / 迦太基 / 君士坦丁堡三处任选其一的玩家控制地）")
}

const EVENT_HANDLERS = {
	/* ---- 小国轨道 ---- */
	"BULGARS: DOCILE": function (g) { g.minorCost.BULGARS = 1; log(g, "保加利亚标记翻「1 AP」面（安抚成本 1 AP）[8.9]") },
	"BULGARS: WILD": function (g) { g.minorCost.BULGARS = 2; log(g, "保加利亚标记翻「2 AP」面（安抚成本 2 AP）[8.9]") },
	"TIBET BADASS": function (g) { g.minorCost.TIBET = 2; log(g, "吐蕃标记翻「2 AP」面（安抚成本 2 AP）[8.10]") },
	"TIBET BUDDHIST": function (g) { g.minorCost.TIBET = 1; log(g, "吐蕃标记翻「1 AP」面（安抚成本 1 AP）[8.10]") },
	"SARDINIAN RAIDS": function (g) {
		/* [13.2] 塞浦路斯翻「地中海」面：此后只影响地中海路径命中 */
		if (g.cyprusPath === "MED") { log(g, "撒丁袭扰：塞浦路斯已在地中海面"); return }
		g.cyprusPath = "MED"
		log(g, "撒丁袭扰：塞浦路斯翻「地中海」面 → 此后只影响地中海路径命中 [13.2]")
		g.eventNotes.push("塞浦路斯轨道的 +1/−1 自本回合起作用于地中海路径，不再影响希腊路径 [13.2]")
	},
	"ST. DEMETRIUS": function (g) {
		if (g.minors.BULGARS > -1) { minorShift(g, "BULGARS", -1, "圣德米特里"); return }
		if (g.rulers.west < 7) { g.rulers.west += 1; log(g, "保加利亚已在 −1 格：拜占庭统治者技能 +1 → " + g.rulers.west + " [圣德米特里]"); return }
		addToken(g, "blue", 1)
	},
	/* ---- 统治者 / 时代 ---- */
	"RULER: BYZANTIUM": function (g, arg) { replaceRuler(g, "west", arg || 0) },
	"RULER: PERSIA": function (g, arg) { replaceRuler(g, "east", arg || 0) },
	"END OF AN ERA": function (g) { return "epoch" },
	/* ---- 首都 / 圣像 / 军区 ---- */
	"CAPITAL MOVE": function (g) {
		/* 卡面原文（fj-data.js EVENT_ZH）：「玩家**可**免费立即将拜占庭首都移动或放置于罗马、迦太基或
		 * 君士坦丁堡（若由玩家控制）」——「可」＝玩家选择，故不再自动取第一城（F18 裁决 2026-11-13）。
		 * 仅一地合法时直接执行；若已有其它待决（同卡多事件）则回退自动并留痕，避免覆盖玩家未答的选择。 */
		const cands = []
		if (GREEK_SAFE(g, 7)) cands.push({ path: "GREEK", space: 7, zh: "罗马" })
		if (GREEK_SAFE(g, 5)) cands.push({ path: "GREEK", space: 5, zh: "君士坦丁堡" })
		if (MED_SAFE(g, 4)) cands.push({ path: "MED", space: 4, zh: "迦太基" })
		if (!cands.length) { g.eventNotes.push("迁都：罗马 / 迦太基 / 君士坦丁堡均非玩家控制，本事件无效果"); return }
		if (!g.pending && cands.length > 1) {
						setPending(g, "capital_move", "迁都 [CAPITAL MOVE]：卡面「玩家可免费立即将拜占庭首都移动或放置于罗马、迦太基或君士坦丁堡（若由玩家控制）」——选一处，或保留原地。", cands.map(function (c) { return { key: c.path + "_" + c.space, zh: "迁都至「" + c.zh + "」" } })
					.concat([{ key: "no", zh: "不迁都（保留现首都）" }]), { cands: cands })
			return
		}
		if (g.pending) log(g, "迁都：本卡已有其它待决选项，按卡面顺序自动移至 " + cands[0].zh + "（如不合意可用「首都」菜单手动调整）")
		doCapitalMove(g, cands[0])
	},
	"ICONOCLASM": function (g) {
		/* 圣像 → 军区面，置于安纳托利亚或希腊（须基督教）*/
		if (g.theme.path) { log(g, "圣像破坏：军区已在地图上，事件忽略 [12.3]"); return }
		/* 0.10.7：删去 `if (g.icon.lost) return` —— [12.3] 明文「丧失圣像不妨碍后来在其
		 * 背面创建军区」。圣像被俘后抽到 #40 仍须能建军区，否则 −1 永远不生效。 */
		/* events_zh.md #40 ICONOCLASM 原文：「将军区置于安纳托利亚或希腊，只要基督教（无论谁控制）」。
		 * 候选不得用 GREEK_SAFE（玩家控制）过滤；04:361 J-1 已删 icon.lost 阻断。 */
		const cands = []
		;[[4, "安纳托利亚"], [6, "希腊"]].forEach(function (p) {
			const sp = spaceOf("GREEK", p[0])
			if (sp && isChristianLand(sp) && !isMuslimLandStrict(g, "GREEK", p[0]))
				cands.push({ path: "GREEK", space: p[0], zh: p[1] })
		})
		g.icon.onBoard = false; g.icon.path = null; g.icon.space = null
		if (!cands.length) {
			g.theme.lost = true
			log(g, "圣像破坏：安纳托利亚与希腊均非基督教或已皈依伊斯兰 → 军区永久移出游戏 [ICONOCLASM]")
			return
		}
		const place = function (c, by) {
			g.theme.path = c.path; g.theme.space = c.space
			log(g, "圣像破坏：圣像翻「军区」面，置于 " + c.zh + "（该路径该格入侵 −1 命中 [12.4]）" + (by ? "（" + by + "）" : ""))
			g.eventNotes.push("军区已置于 " + c.zh + "；卡面允许在安纳托利亚 / 希腊二选一（只要基督教，无论谁控制），" + (by || "本处按卡面顺序取第一合法土地"))
		}
		if (!g.pending && cands.length > 1) {
			setPending(g, "theme_place", "圣像破坏 [ICONOCLASM]：卡面「将军区置于安纳托利亚或希腊，只要基督教（无论谁控制）」——选一处。",
				cands.map(function (c) { return { key: c.path + "_" + c.space, zh: "将军区置于「" + c.zh + "」" } }), { cands: cands })
			return
		}
		if (g.pending) log(g, "圣像破坏：本卡已有其它待决选项，按卡面顺序取 " + cands[0].zh)
		place(cands[0], "")
	},
	/* ---- 舰队 / 神佑 ---- */
	"GREEK FIRE": function (g) {
		g.fleetDRM = 3
		g.blessings.greekFleet = 3
		log(g, "希腊火：希腊舰队翻 +3 面（基础游戏剩余时间保持）[12.1]")
	},
	"KARABISIAN THEME": function (g) {
		g.fleetUnlimited = 1
		log(g, "卡拉比西安军区：本回合希腊舰队可不限次数投入，无需移入已用盒")
	},
	"QUEEN KAHINA": function (g) {
		g.fleetUnlimited = 1; g.fleetAnyPath = true
		log(g, "卡希娜女王：本回合希腊舰队可在地中海路径执行任何任务且不限次数")
	},
	"EXCUBITORS": function (g) {
		g.excubitors = (g.excubitors || 0) + 2
		log(g, "近卫军抵达：获得「近卫军」标记 2 点，可将 2 次失败攻击宣布为成功（每次耗 1 点）")
	},
	/* ---- 中立军队伤害 / 修复 ---- */
	"CAROLINGIANS": function (g) {
		const f = findNeutral(g, "法兰克军队")
		if (!f) { g.eventNotes.push("加洛林王朝：法兰克军队已不在中立位（已激活或被替换），无效果"); return }
		if (f.obj.strength === "强大") { addToken(g, "blue", 1); return }
		healArmy(f.obj, 1)
		log(g, "加洛林王朝：修复法兰克军队 1 点命中 → " + f.obj.strength)
	},
	"EMPRESS WU": function (g) {
		const f = findNeutral(g, "中国军队")
		if (!f) { g.eventNotes.push("武则天：中国军队已不在中立位，无效果"); return }
		if (f.obj.strength === "强大") { addToken(g, "red", 1); return }
		healArmy(f.obj, 1)
		log(g, "武则天：修复中国军队 1 点命中 → " + f.obj.strength)
	},
	"MEROVINGIANS": function (g) {
		const f = findNeutral(g, "法兰克军队")
		if (!f) { g.eventNotes.push("墨洛温王朝：法兰克军队已不在中立位，无效果"); return }
		if (f.obj.strength === "溃散") {
			f.obj.space = Math.min(lastIndex(f.path), f.obj.space + 1)
			log(g, "墨洛温王朝：法兰克军队已溃散 → 后退 1 格至 " + spaceName(f.path, f.obj.space))
			return
		}
		hitArmy(f.obj, 1)
		log(g, "墨洛温王朝：法兰克军队受 1 命中 → " + f.obj.strength)
	},
	"COUNT JULIAN": function (g) {
		const f = findNeutral(g, "西哥特军队")
		if (f) {
			if (f.obj.strength === "溃散") {
				f.obj.space = Math.min(lastIndex(f.path), f.obj.space + 1)
				log(g, "朱利安伯爵：西哥特军队已溃散 → 后退 1 格至 " + spaceName(f.path, f.obj.space))
			} else {
				hitArmy(f.obj, 1)
				log(g, "朱利安伯爵：西哥特军队受 1 命中 → " + f.obj.strength)
			}
		}
		const p = g.path.MED
		if (p.islam == null) {
			if (p.army && p.army.space > 1) {
				p.islam = 1; p.islamDisrupted = true
				log(g, "朱利安伯爵：地中海路径无伊斯兰标记 → 置于第 1 格并翻中断面")
			}
		} else if (p.islam < (p.army ? p.army.space : 99)) {
			p.islam = Math.max(1, p.islam)
			p.islamDisrupted = true
			log(g, "朱利安伯爵：地中海伊斯兰标记推进至玩家军队位置并翻中断面 [COUNT JULIAN]")
		}
		const fr = findNeutral(g, "法兰克军队")
		if (fr && fr.obj.space >= 7) {
			p.islam = 7; p.islamDisrupted = false
			log(g, "朱利安伯爵：法兰克人在巴黎 → 伊斯兰标记正面朝上置于阿基坦（第 7 格）")
		}
	},
	"DAY OF THIRST": function (g) {
		/* 若阿拉伯控制河中地区（Transoxiana，第 5 格）→ 吐蕃右移；否则 1 红代币 */
		const p = g.path.PARTHIAN
		const arabTransox = p.army && p.army.space > 5
		if (arabTransox && g.minors.TIBET > -1) { minorShift(g, "TIBET", -1, "口渴之日"); return }
		addToken(g, "red", 1)
	},
	"KHRI-MANG-SLON-RTSAN": function (g) {
		const f = findNeutral(g, "中国军队")
		if (f) {
			if (f.obj.strength === "溃散") {
				f.obj.space = Math.min(lastIndex(f.path), f.obj.space + 1)
				log(g, "墀玛类斯：中国军队已溃散 → 后退 1 格")
			} else { hitArmy(f.obj, 1); log(g, "墀玛类斯：中国军队受 1 命中 → " + f.obj.strength) }
		}
		minorShift(g, "TIBET", +1, "墀玛类斯")
	},
	/* ---- 伊斯兰标记操作 ---- */
	"OH, SHI'ITE!": function (g) {
		let n = 0
		P(g).forEach(function (id) {
			const p = g.path[id]
			if (p.islam != null && !p.islamDisrupted) { p.islamDisrupted = true; n++ }
		})
		log(g, "噢，什叶派！所有伊斯兰标记翻「中断」面（共 " + n + " 枚）[10.4]")
	},
	"INTOLERANCE": function (g) {
		P(g).forEach(function (id) { conversionCheck(g, id, "不宽容") })
	},
	"RETRENCHMENT": function (g) {
		/* 翻正所有伊斯兰标记（玩家控制者除外）；每路径掷皈依检定；失败路径军队向麦加推进 1 格 */
		const failed = []
		P(g).forEach(function (id) {
			const p = g.path[id], a = p.army
			const playerHeld = p.islam != null && a && a.space <= p.islam
			if (p.islamDisrupted && !playerHeld) { p.islamDisrupted = false }
			if (p.islam == null) { failed.push(id); return }
			if (p.islamDisrupted) { failed.push(id); return }
			const ok = conversionCheck(g, id, "重整")
			if (!ok) failed.push(id)
		})
		failed.forEach(function (id) {
			const a = g.path[id].army
			if (a && a.space > 1 && !a.cursed) {
				a.space -= 1
				log(g, "重整：皈依失败的 " + pathZH(id) + " 军队向麦加推进 1 格 → " + spaceName(id, a.space))
			}
		})
	},
	"RIDDA": function (g) {
		g.ridda = true
		log(g, "里达（叛教）：本局宗教复兴步骤改为掷 5 或 6 即退标记 [RIDDA]")
	},
	/* ---- 军队替换 ---- */
	"SÜLÜ ASSASSINATED": function (g) {
		const f = findNeutral(g, "突骑施军队")
		if (f) {
			f.obj.name = "索格迪军队"; f.obj.strength = "强大"; f.obj.religion = (ARMY_RELIGION["索格迪军队"] || {}).rel || null
			log(g, "苏禄遇刺：突骑施军队替换为（强大的）索格迪军队")
		}
		const cn = findNeutral(g, "中国军队")
		if (cn && cn.obj.space > 1) {
			cn.obj.space -= 1
			log(g, "苏禄遇刺：中国军队向麦加推进 1 格 → " + spaceName(cn.path, cn.obj.space))
		}
	},
	"SÜLÜ, TÜRGESH KHAN": function (g) {
		const f = findNeutral(g, "索格迪军队")
		if (!f) { g.eventNotes.push("苏禄，突骑施可汗：索格迪军队不在中立位，无效果"); return }
		f.obj.name = "突骑施军队"; f.obj.strength = "强大"; f.obj.religion = null
		log(g, "苏禄，突骑施可汗：索格迪军队替换为（强大的）突骑施军队")
	},
	/* ---- 行动点 / 统治等级 ---- */
	"IMPERIAL 'VISIT'": function (g) {
		/* 延后到行动阶段由玩家选；此处只登记标记 */
		g.pendingImperialVisit = true
		g.eventNotes.push("皇帝「巡幸」▲：行动阶段可选择「统治等级 −1 换 2 枚蓝色 AP 代币」或「花 1 AP 升 +1」（须 ≤7）——见行动条「巡幸」按钮")
	},
	"SCLAVINIAE": function (g) {
		g.pendingSclaviniae = true
		g.eventNotes.push("斯拉夫人 ▲：行动阶段可选择「修复任意拜占庭军队 2 点命中」或「1 枚蓝色 AP 代币」——见行动条「斯拉夫人」按钮")
	},
	/* ---- 柏柏尔 / 叛乱（基础局有路径缺失，按规则书给出可执行部分） ---- */
	"BERBER REVOLT": function (g) {
		g.eventNotes.push("柏柏尔叛乱：非洲 / 柏柏尔相关条件属进阶规则（[14.5] 与非洲路径），基础局无柏柏尔军队在场，本事件无效果")
	},
	"GREGORY REVOLTS": function (g) {
		/* 若新拜占庭皇帝 ≤4 且地中海拜占庭军队在苏费图拉 / 迦太基 → 叛乱 */
		const p = g.path.MED, a = p.army
		if (g.rulers.west > 4) { log(g, "格列高利叛乱：拜占庭皇帝技能 " + g.rulers.west + " > 4，不触发"); return }
		if (!a || !/拜占庭/.test(a.name) || (a.space !== 3 && a.space !== 4)) {
			log(g, "格列高利叛乱：拜占庭军队不在苏费图拉 / 迦太基，不触发")
			return
		}
		const cas = p.structures.filter(function (x) { return x.alive && x.kind === "castle" && x.space === 4 })[0]
		if (cas) cas.alive = false
		p.army = mkArmy("总督区军队", a.space)
		p.army.strength = a.strength
		p.split = true
		g.split.west = true
		if (g.icon.onBoard && g.icon.path === "MED") { g.icon.onBoard = false }
		log(g, "格列高利叛乱：移除迦太基城堡，地中海拜占庭军队替换为总督区军队（天主教），西战区分裂 [GREGORY REVOLTS]/[14.6.1]")
		g.eventNotes.push("西战区已分裂：地中海路径的蛮族（总督区）每回合至少需花 1 西 AP [8.2.2]")
	},
	"REVOLT": function (g) {
		g.eventNotes.push("叛乱：仅作用于非洲 / 高加索路径，属进阶规则 [16.4]，基础局忽略")
	},
	/* ---- 进阶专属：只登记，不实现 ---- */
	"BAQT: AFRICA": advOnly, "BAQT: CAUCASUS": advOnly, "MALABARS": advOnly,
	"CALIPH UMAR I": advOnly, "JIHAD VS. GREECE": advOnly, "JIHAD VS. PERSIA": advOnly,
	"PAPAL BULL": advOnly, "SHARIA LAW": advOnly, "RIGHTLY GUIDED ARMY": advOnly,
	"ECUMENICAL COUNCIL": advOnly, "FEIGNED CONVERSION": advOnly, "GREAT KING": advOnly,
	"DAHLAK ISLANDS FALL": advOnly, "JEWS IN BALANJAR": advOnly, "JEWS IN HISPANIA": advOnly,
	"JEWS IN JERUSALEM": advOnly, "LOMBARDS": advOnly, "GREEK TRUCE": advOnly, "PERSIAN TRUCE": advOnly,
	"MUNNUZA DEFECTS": function (g) {
		/* 正常路径由 startEventPhase 的蒙努扎重定向处理；此处仅牌堆已空、无下一张可抽的兜底 */
		g.eventNotes.push("蒙努扎叛变：本回合牌堆已空，无下一张事件卡可抽 → 视为无事件（已自动处理）")
	},
}
function advOnly(g, arg, raw) {
	g.eventNotes.push("「" + (raw || arg || "该事件") + "」为进阶专属事件（红色标题），基础局忽略 [16.0]–[22.0]")
}
/* 「◄CYPRUS (IF ALEXANDRIA)」这类括号条件：按「该土地已皈依伊斯兰」判；仅进阶执行。
 * 土地→路径格号已于 2026-11-10 逐项核对 board_paths.json（6/6 命中，见 IF_LAND），不再属推定值；
 * 「(IF X) 成立 ⇔ X 已皈依伊斯兰」这一读法仍属规则解释（无逐字条文），不作硬编码规则参数。 */
const IF_LAND = {
	ALEXANDRIA: ["MED", 1], JERUSALEM: ["GREEK", 2], CARTHAGE: ["MED", 4],
	SINDH: ["INDIA", 4], YEZD: ["INDIA", 2], ANATOLIA: ["GREEK", 4], DAMASCUS: ["GREEK", 1],
}
function ifCondition(g, t) {
	const m = String(t).match(/\(IF\s+([^)]+)\)/i)
	if (!m) return true
	const names = m[1].split("/").map(function (x) { return x.trim().toUpperCase() })
	let known = false
	for (let i = 0; i < names.length; i++) {
		const e = IF_LAND[names[i]]
		if (!e) continue
		known = true
		const isl = g.path[e[0]].islam
		if (isl != null && isl >= e[1]) return true
	}
	if (!known) log(g, "条件「" + m[1] + "」未登记 → 判为不满足")
	return false
}
/* 进阶专属事件（覆盖同名基础条目）；只做规则书/事件说明卡有明文的动作 */
const ADV_EVENT_HANDLERS = {
	"CALIPH UMAR I": function (g) {
		const n = g.byzRel.rel === "单一性论基督教" ? 3 : 4
		const damascusMuslim = g.path.GREEK.islam != null && g.path.GREEK.islam >= 1
		if (damascusMuslim) setKaaba(g, g.kaaba + n, "哈里发欧麦尔一世 [17.1.2]")
		else { g.syriaBoost = (g.syriaBoost || 0) + n; log(g, "哈里发欧麦尔一世：大马士革尚未皈依 → 叙利亚强度 +" + n + " 暂置局外，待大马士革皈依时上场 [17.1.2]") }
	},
	"RIGHTLY GUIDED ARMY": function (g) { addRedStarCards(g) },
	"SHARIA LAW": function (g) {
		g.dar.active = true
		g.dar.fromTurn = g.turn + 1
		log(g, "伊斯兰法：移除「无伊斯兰法」标记；自下一回合起每回合在伊斯兰之家表掷 2d6 + 克尔白数 [18.1]")
	},
	"ECUMENICAL COUNCIL": function (g) { offerCouncil(g, "卡面事件") },
	"JIHAD VS. GREECE": function (g) { startJihad(g, "west", "single", "卡面事件") },
	"JIHAD VS. PERSIA": function (g) { startJihad(g, "east", "alternate", "卡面事件") },
	"PERSIAN TRUCE": function (g) { offerTruce(g, "east", "卡面事件") },
	"GREEK TRUCE": function (g) { offerTruce(g, "west", "卡面事件") },
	"BAQT: AFRICA": function (g) { g.baghtOffer = "AFRICA"; log(g, "巴格特事件（非洲）：外交步骤 [14.10]⑥ 结算 [16.3]") },
	"BAQT: CAUCASUS": function (g) { g.baghtOffer = "CAUCASUS"; log(g, "巴格特事件（高加索）：外交步骤 [14.10]⑥ 结算 [16.3]") },
	"GREAT KING": function (g, _a, raw) {
		const m = String(raw || "").match(/GREAT KING\s*:\s*([A-Z]+)\s*\(?\s*(\d+)/i)
		const pid = m && m[1].toUpperCase() === "AFRICA" ? "AFRICA" : "CAUCASUS"
		const ap = m ? parseInt(m[2], 10) : 3
		const b = baghtOf(g, pid)
		if (b && b.face === "full") {
						setPending(g, "gk_full", "大帝事件（" + pathZH(pid) + "）：该路径已有全面巴格特。可选择用此事件「叛乱」并撕毁巴格特 [16.5.1]，或正常放置大帝", [{ key: "revolt", zh: "借大帝事件叛乱，撕毁巴格特" }, { key: "king", zh: "不叛乱，正常放置大帝" }], { path: pid, ap: ap })
			return
		}
		setGreatKing(g, pid, ap, "卡面事件")
	},
	"REVOLT: AFRICA": function (g) { revoltOnPath(g, "AFRICA", "叛乱事件") },
	"REVOLT: CAUCASUS": function (g) { revoltOnPath(g, "CAUCASUS", "叛乱事件") },
	"JEWS IN JERUSALEM": function (g) { placeJews(g, "GREEK", 2, "+1 命中", "卡面事件") },
	"JEWS IN HISPANIA": function (g) { placeJews(g, "MED", 6, "+1 命中", "卡面事件") },
	"JEWS IN BALANJAR": function (g) { placeJews(g, "CAUCASUS", 5, "-1 命中", "卡面事件") },
	"FEIGNED CONVERSION": function (g) {
		const p = g.path.CAUCASUS, a = p.army
		if (a && a.space < lastIndex("CAUCASUS")) { a.space += 1; log(g, "伪装皈依：高加索激活军队推进 1 格 → " + spaceName("CAUCASUS", a.space)) }
		else g.eventNotes.push("伪装皈依：无法推进（已到天涯海角或无军队）")
	},
	"DAHLAK ISLANDS FALL": function (g) {
		const n = g.path.AFRICA.neutrals.filter(function (x) { return x.name === "阿克苏姆军队" })[0]
		if (n && n.space > 1) { n.space -= 1; log(g, "达赫拉克群岛陷落：阿克苏姆军队后退 1 格 → " + spaceName("AFRICA", n.space)) }
		else g.eventNotes.push("达赫拉克群岛陷落：阿克苏姆军队无法后退 → 视为无事件")
	},
	"LOMBARDS": function (g) {
		if (g.minors.BULGARS >= 1) { log(g, "伦巴第人：保加利亚已在 +1 命中格 → 视为无事件"); return }
		if (g.rulers.west > 1) { g.rulers.west -= 1; log(g, "伦巴第人：拜占庭皇帝技能 −1 → " + g.rulers.west) }
		else minorShift(g, "BULGARS", +1, "伦巴第人")
	},
	"MALABARS": function (g) {
		if (g.minors.SOCOTRA < 1) minorShift(g, "SOCOTRA", -1, "马拉巴尔")
		else { g.ap.east += 1; log(g, "马拉巴尔：索科特拉已在最右 → 获得 1 东 AP") }
	},
	"PAPAL BULL": function (g) {
		g.byzRel.schism = true
		log(g, "教皇诏书：拜占庭宗教标记翻「分裂」面 [20.2]（统治表查表 −1）")
	},
	"BERBER REVOLT": function (g) {
		const p = g.path.MED
		const ting = p.islam != null && p.islam >= 5
		if (!g.berber.inBox || !ting) {
			log(g, "柏柏尔叛乱：廷吉塔纳未皈依伊斯兰 / 柏柏尔不在状态盒 → 不发生 [BERBER REVOLT]")
			return
		}
		g.berber.inBox = false
		p.army = {
			name: "柏柏尔军队", space: 5, strength: "强大", cursed: false, inside: false, overNeutral: false,
			valueByStrength: { "强大": armyValueOf("柏柏尔军队", "强大"), "虚弱": armyValueOf("柏柏尔军队", "虚弱"), "溃散": null },
			religion: "天主教", garrison: false, berber: true,
		}
		p.neutrals = p.neutrals.filter(function (x) { return x.name !== "柏柏尔军队" })
		g.split.west = true
		log(g, "柏柏尔叛乱：柏柏尔军队置于廷吉塔纳，成为地中海路径激活军队；西哥特/法兰克变中立；西战区分裂 [BERBER REVOLT]")
	},
	"MUNNUZA DEFECTS": function (g) {
		/* 正常路径由 startEventPhase 的蒙努扎重定向处理；此处仅牌堆已空、无下一张可抽的兜底 */
		g.eventNotes.push("蒙努扎叛变：本回合牌堆已空，无下一张事件卡可抽 → 视为无事件（已自动处理）")
	},
}
function GREEK_SAFE(g, idx) { return g.path.GREEK.islam == null || idx > g.path.GREEK.islam }
function MED_SAFE(g, idx) { return g.path.MED.islam == null || idx > g.path.MED.islam }

/* 皈依检定 [14.3]（INTOLERANCE / RETRENCHMENT 复用；返回是否成功） */
function conversionCheck(g, id, why) {
	const p = g.path[id], a = p.army
	if (isAdv(g) && g.stop[id]) { log(g, pathZH(id) + " 有阿拉伯停止标志 → 本回合完全不能进行皈依判定 [15.5]"); return false }
	if (p.islamDisrupted) return false
	const target = (p.islam || 0) + 1
	if (target >= (a ? a.space : 99)) return false      // 阿拉伯未控制该土地
	/* [16.3.3] 部分巴格特：伊斯兰标记不得进入或越过 OO 格 */
	if (isAdv(g) && baghtMarkerBlocks(g, id, target)) {
		log(g, pathZH(id) + " 皈依目标 " + spaceName(id, target) + " 已被部分巴格特标记挡住 [16.3.3]")
		return false
	}
	const s = spaceOf(id, target)
	if (!s || s.apostasy == null) { g.eventNotes.push(pathZH(id) + " 皈依目标格叛教值未登记"); return false }
	/* [14.3.2] 军区保护该土地：移除军区、忽略本次成功 */
	if (g.theme.path === id && g.theme.space === target) {
		g.theme = { path: null, space: null, lost: true }
		log(g, "军区为保护 " + spaceName(id, target) + " 免于皈依而死（永久移除），本次皈依忽略 [14.3.2]")
		return false
	}
	const r = d6(g)
	log(g, (why ? why + " · " : "") + pathZH(id) + " 皈依掷骰 [14.3]：" + spaceName(id, target) + " 叛教值 " + s.apostasy + "，掷 " + r)
	if (r <= s.apostasy) {
		p.islam = target
		/* 圣像在皈依土地 → 被俘 [14.3.1] */
		if (g.icon.onBoard && g.icon.path === id && g.icon.space === target) {
			g.icon = { onBoard: false, path: null, space: null, lost: true }
			log(g, "圣像位于皈依土地 → 圣像被俘，永久移出游戏 [14.3.1]/[12.3]")
		}
		log(g, "→ 皈依成功，伊斯兰标记推进至 " + spaceName(id, target))
		return true
	}
	return false
}

function tokenizeEvents(c) {
	/* 只读 `events`（完整事件串）。`redEvents` 是「其中哪些是红色进阶专属」的标记子集，
	 * 拼进来会让同一事件执行两次（0.5.0 实测踩到）。同一 token 也做一次去重。 */
	const raw = String(c.events || "").split("|")
	const out = [], seen = {}
	raw.forEach(function (s) {
		let t = String(s).trim()
		if (!t) return
		let sigil = ""
		/* ▲ / ● 在卡面印在事件名**末尾**（延后到行动阶段 / 回合结束阶段打出），也可能在开头，两处都剥 */
		const tail = t.match(/([▲●])\s*$/)
		if (tail) { sigil = tail[1]; t = t.replace(/\s*[▲●]\s*$/, "").trim() }
		else if (/^[▲●]/.test(t)) { sigil = t.charAt(0); t = t.slice(1).trim() }
		if (!t || seen[t]) return
		seen[t] = 1
		out.push({ text: t, sigil: sigil })
	})
	return out
}
function runEvents(g, c) {
	const toks = tokenizeEvents(c)
	g.eventNotes = []
	/* [7.1.2] F / F3 菲特纳：出现即把该路径的伊斯兰标记翻「中断」面。
	 * 放在事件阶段处理（而非 calcHits 内），是为了让 calcHits 成为纯函数，可被 query 安全复用。 */
	P(g).forEach(function (pid) {
		let color = null
		Object.keys(COLOR_PATH).forEach(function (k) { if (COLOR_PATH[k] === pid) color = k })
		const h = (c.hits || {})[color] || {}
		if (!h.F) return
		if (h.F === "F3" && g.path[pid].army && /波斯/.test(g.path[pid].army.name)) return
		const p = g.path[pid]
		if (p.islam != null && !p.islamDisrupted) {
			p.islamDisrupted = true
			log(g, "菲特纳：伊斯兰标记翻「中断」面 [7.1.2]（" + pathZH(pid) + "）")
		}
		/* [7.1.2]/[17.6.4] 圣战期间的 F：把阿拉伯停止标志压在圣战标记上（本回合暂停，不结束圣战） */
		if (isAdv(g) && g.jihad.active && g.jihad.path === pid) {
			g.stop[pid] = true
			log(g, "圣战被菲特纳打断：阿拉伯停止标志压在圣战标记上，本回合暂停 [7.1.2]/[17.6.4]")
			g.eventNotes.push("圣战被打断（停止标志），下回合恢复；停止标志在 [14.9] 移除 [17.6.4]")
		}
	})
	toks.forEach(function (tk) {
		const t = tk.text
		/* ▣+N (人名)：进阶叙利亚强度（克尔白数）+N [17.3]；基础局忽略 */
		if (/^▣/.test(t)) {
			if (!isAdv(g)) { g.eventNotes.push("「" + t + "」＝叙利亚强度修正（进阶 [17.3]），基础局忽略"); return }
			const mm = t.match(/^▣\s*\+?\s*(\d+)/)
			const n = mm ? parseInt(mm[1], 10) : 0
			if (n) setKaaba(g, g.kaaba + n, t)
			return
		}
		/* ◄ / » 小国左移 */
		let m = t.match(/^[◄»]+\s*([A-Z]+)/i)
		if (m) {
			const key = m[1].toUpperCase()
			if (/\(IF\s/i.test(t) && !isAdv(g)) {
				g.eventNotes.push("「" + t + "」带括号触发条件（穆斯林海军 / 特定港口皈依），基础规则书未给口径 → 未自动执行，请按卡面人工执行")
				return
			}
			if (key === "SOCOTRA") {
				if (!isAdv(g)) { g.eventNotes.push("「" + t + "」：索科特拉属进阶小国，基础局不适用"); return }
				if (/\(IF\s/i.test(t) && !ifCondition(g, t)) { log(g, "「" + t + "」触发条件不满足 → 不执行（按卡面条件判定）"); return }
				minorShift(g, "SOCOTRA", +1, "卡面 ◄ 事件")
				return
			}
			if (/\(IF\s/i.test(t) && !ifCondition(g, t)) { log(g, "「" + t + "」触发条件不满足 → 不执行（按卡面条件判定）"); return }
			/* [21.1] 只忽略「» 塞浦路斯」；其余小国事件照常执行 */
			if (isAdv(g) && key === "CYPRUS" && g.navy === "inactive") { log(g, "穆斯林海军未激活 → 忽略「" + t + "」[21.1]"); return }
			minorShift(g, key, +1, "卡面 ◄ 事件")
			return
		}
		/* RULER: BYZANTIUM (-1) / RULER: PERSIA (+1) */
		m = t.match(/^RULER\s*:\s*(BYZANTIUM|PERSIA)(?:\s*\(([+-]?\d+)\))?/i)
		if (m) {
			const side = m[1].toUpperCase() === "BYZANTIUM" ? "west" : "east"
			const mod = m[2] ? parseInt(m[2], 10) : 0
			replaceRuler(g, side, mod)
			return
		}
		/* 精确匹配事件表（先整串，再前缀，容忍 SULU 无变音符等写法）；进阶表覆盖同名基础条目 */
		const table = isAdv(g) ? Object.assign({}, EVENT_HANDLERS, ADV_EVENT_HANDLERS) : EVENT_HANDLERS
		const key = Object.keys(table).filter(function (k) {
			if (t === k) return true
			if (t.indexOf(k) === 0 && /^[\s(]/.test(t.slice(k.length))) return true
			return normEvent(t) === normEvent(k)
		})[0]
		if (key) {
			const r = table[key](g, null, t)
			if (r === "epoch") applyEpochEnd(g)
			return
		}
		/* 未登记：如实提示，不假装执行。0.7.14 起带一句中文摘要（取自已核的
		 * events_zh.md，见 fj-data.js 的 EVENT_TOKEN / EVENT_ZH），玩家不用去翻文件。 */
		if (/^[A-Z]/.test(t)) {
			const zh = eventZhOf(t)
			g.eventNotes.push("具名事件「" + t + "」" + (zh ? "：" + zh : "：效果见《事件卡中文说明》") +
				"；本作未自动结算，请按规则书人工执行")
		}
		else g.eventNotes.push("卡面事件「" + t + "」：未识别，请按规则书人工执行")
	})
	if (!g.eventNotes.length) g.eventNotes.push("本卡事件已全部自动结算")
	else {
		const manual = g.eventNotes.filter(function (x) { return /请按|人工执行|未自动执行/.test(x) }).length
		if (manual) log(g, "本卡有 " + manual + " 条事件需人工处理，详见「当前事件卡」的事件处理记录")
	}
}
/* 0.7.14（F 批）：未程序化的具名事件 → 一句中文摘要。
 * 数据取自 fj-data.js 的 EVENT_TOKEN / EVENT_ZH（由 events_zh.md 生成），
 * 只用于日志提示与「当前事件卡」处理记录，不作规则依据、不改任何结算。 */
function eventZhOf(token) {
	const map = (D && D.EVENT_TOKEN) || {}
	let it = map[token]
	if (!it) {
		const nt = normEvent(token)
		Object.keys(map).forEach(function (k) {
			if (!it && normEvent(k) === nt) it = map[k]
		})
	}
	if (!it) return ""
	if (it.kind === "mech") return it.zh || ""
	if (it.kind !== "named") return ""
	const e = (D.EVENT_ZH || {})[it.key]
	if (!e) return ""
	let s = e.zh ? "「" + e.zh + "」" : ""
	const first = (e.text && e.text[0]) || ""
	if (first) s += (first.length > 80 ? first.slice(0, 80) + "…" : first)
	return s
}
function normEvent(s) {
	return String(s).toUpperCase()
		.replace(/[ÜÚÛ]/g, "U").replace(/[ÉÈÊ]/g, "E").replace(/[^A-Z0-9' :!.\-]/g, "")
		.replace(/\s+/g, " ").trim()
}
function applyEpochEnd(g) {
	/* [6.4] 时代终结：纪元首卡 #13 / #25 / #37。
	 * 基础局可执行：①归还已打出的背水一战；②结束进行中的圣战（进阶无）③拜占庭宗教分裂翻回（进阶无）④休战结束（进阶无）。 */
	P(g).forEach(function (id) { g.path[id].lastStand = true })
	g.lastStand = { west: true, east: true }
	if (isAdv(g)) {
		/* [6.4] 进阶：圣战立即结束；宗教标记翻回常规面；任何休战结束 */
		if (g.jihad.active) endJihad(g, "时代终结 [6.4]")
		if (g.byzRel.schism) { g.byzRel.schism = false; log(g, "时代终结：拜占庭宗教标记翻回常规面 [6.4]") }
		;["west", "east"].forEach(function (z) { if (g.truce[z]) endTruce(g, z, "时代终结 [6.4]") })
		g.stop = {}
		log(g, "时代终结事件 [6.4]：背水一战归还；圣战结束；拜占庭宗教复位；休战结束")
		g.eventNotes.push("时代终结 [6.4]：进阶的圣战 / 宗教 / 休战已按规则处理")
		return
	}
	log(g, "时代终结事件 [6.4]：背水一战棋子归还；圣战 / 拜占庭宗教 / 休战三项属进阶，基础局无对应状态")
	g.eventNotes.push("时代终结 [6.4]：两枚背水一战已归还；进阶的圣战结束 / 宗教复位 / 休战结束本期不涉及")
}

/* ================= 阿拉伯阶段 B [7.0] ================= */
function enterArab(g) {
	g.phase = "arab"
	g.hitQueue = P(g).filter(function (id) { return g.hitCalc[id].n > 0 })
		.map(function (id) { return { id: id, left: g.hitCalc[id].n } })
	log(g, "阿拉伯阶段：需结算 " + g.hitQueue.length + " 条路径的命中")
	nextHit(g)
}
function nextHit(g) {
	if (!g.hitQueue || !g.hitQueue.length) {
		g.pending = null
		g.phase = "action"
		log(g, "进入行动阶段（可用 AP：西 " + g.ap.west + " / 东 " + g.ap.east + "）")
		return
	}
	const it = g.hitQueue[0]
	const p = g.path[it.id]
	const a = p.army
	if (!a) { g.hitQueue.shift(); return nextHit(g) }
	const here = spaceName(it.id, a.space)
	const isShat = a.strength === "溃散"
	const onCastle = !a.inside && structsAt(p, a.space).length
	const castle = a.inside ? structsAt(p, a.space)[0] : null
	const opts = []
	/* [7.4.3.1] 城堡吸收：围城中的军队先让城堡挨打，程序逐级（翻虚弱 → 退出摧毁） */
	if (castle) {
		/* 0.10.6 修正：小城堡无强壮面，须跳过步骤 (3)（[7.4.3]「小城堡始终视为弱」/[7.4.3.1](3) 注）——
		 * 旧判据 !castle.weak 对 small 小城堡（无 weak 字段）同样成立，会误给「翻虚弱面」。 */
		if (!castle.weak && !castle.small) {
			opts.push({ key: "castle_flip", zh: "大城堡翻虚弱面（吸收 4 命中）[7.4.3.1 (3)]" })
		} else {
			if (a.space < lastIndex(it.id)) opts.push({ key: "castle_exit", zh: "军队退出城堡至下一格（摧毁城堡，吸收 3 命中，军队受诅）[7.4.3.1 (4)]" })
		}
	}
	/* [7.4] A：承受伤害层级。溃散已无层级可失 → 不给本项 [7.3] c)「只能撤退」
	 * 0.7.15 修正：旧版给溃散军提供「受诅」选项，等于可以不撤退白吃全部命中。 */
	if (!isShat && nextStrength(a.strength)) {
		opts.push({ key: "hurt", zh: "承受 1 级伤害（" + a.strength + " → " + nextStrength(a.strength) + "，吸收 1 命中）" })
	}
	/* [7.4] B：撤退 2 / 1 命中。城下（inside）之军不能普通撤退，只能按 [7.4.3.1 (4)] 退出；
	 * 溃散且立于城堡之上 → [7.4.3.1]「实际上必须如此做」（退入城堡），不给普通撤退。
	 * 0.10.6 修正（用户反馈 + 辅助卡明文）：军队所在土地**含城堡或首都**时同样不能普通撤退——
	 * 「如果土地上有城堡，它必须在军队撤退之前被摧毁/拆除」「如果土地包含首都，则它必须在军队
	 * 撤退之前被摧毁/拆除」。城堡格唯一出路＝退入城堡 / （虚弱城堡）退出摧毁；首都格＝翻虚弱 / 移除，
	 * 处理完（structures 里不再 alive）下一轮自然恢复普通撤退。 */
	const cap = capitalAt(p, a.space)
	const canRetreat = a.space < lastIndex(it.id) && !a.overNeutral && !a.inside && !onCastle && !cap
	if (canRetreat) {
		opts.push({ key: "retreat2", zh: "撤退 1 格（吸收 2 命中）" })
		opts.push({ key: "retreat1", zh: "撤退 1 格但只吸收 1 命中 [7.4] B" })
	}
	/* [7.4.3.1 (2)] 立于城堡之上 → 退入城堡 */
	if (onCastle) {
		const c0 = structsAt(p, a.space)[0]
		opts.push({ key: "castle_enter", zh: "退入 " + c0.name + "（吸收 " + castleValue(c0) + " 命中）" + (isShat ? "（溃散军必须如此 [7.4.3.1]）" : " [7.4.3.1 (2)]") })
	}
	/* [7.4.2] 首都吸收 */
	if (cap) {
		if (!cap.weak) opts.push({ key: "capital_flip", zh: "首都翻虚弱面（吸收 1 命中）[7.4.2]" })
		else opts.push({ key: "capital_remove", zh: "移除首都（吸收 1 命中）[7.4.2]" })
	}
	if (!opts.length) {
		/* 已受诅 + 无处可退：再没有能「落地」的吸收方式，本路径剩余命中作废 [7.6]
		 * （规则书例 V 恰好用尽、未覆盖「受诅后再受命中」场景，按作废处理并留痕【待核】） */
		if (a.cursed) {
			log(g, pathZH(it.id) + "：" + a.name + " 已受诅且无法再吸收命中，本路径剩余 " + it.left + " 命中作废 [7.6]")
			it.left = 0
			g.hitQueue.shift()
			return nextHit(g)
		}
		/* 0.10.6 修正（用户反馈 + 辅助卡明文）：受诅吸收**剩余所有**命中——「如果疲劳军队无法撤退
		 * 因为它已经位于中立军队或者天涯海角，翻转疲劳标记到被诅咒面来吸收剩余所有命中」；
		 * 规则书 [7.4] 例 V 同流程（翻虚弱 1 → 放溃散 1 → 溃散标记翻「受诅！」面吸收最后命中）。
		 * 旧版只吸收 1、剩余命中「作废」【待核】，与两处明文均不符。 */
		opts.push({ key: "curse", zh: "溃散军队无法再撤退（中立军队/天涯海角）：翻溃散标记为「受诅！」面，吸收剩余所有命中 [7.3]/[7.4] 例 V/[7.6](3)" })
	}
		setPending(g, "absorb", pathZH(it.id) + " 路径：还需吸收 " + it.left + " 命中。当前 " +
			a.name + "（" + a.strength + (a.cursed ? "·受诅" : "") + (a.inside ? "·城堡内" : "") +
			(a.overNeutral ? "·立于中立之上" : "") + "）位于 " + here + "。", opts, { path: it.id })
}
function spaceName(id, i) {
	const s = spaceOf(id, i)
	if (!s) return "第 " + i + " 格"
	return s.zh || s.en || ("第 " + i + " 格")
}
function resolveAbsorb(g, key) {
	const q = g.hitQueue && g.hitQueue[0]
	if (!q) { g.pending = null; return }
	const p = g.path[q.id], a = p.army
	if (!a) { g.hitQueue.shift(); nextHit(g); return }
	if (key === "hurt") {
		const nx = nextStrength(a.strength)
		if (nx) {
			a.strength = nx
			q.left -= 1
			log(g, pathZH(q.id) + "：" + a.name + " 承受 1 级伤害 → " + a.strength + "（剩 " + q.left + " 命中）")
		}
	} else if (key === "curse") {
		a.cursed = true
		const ate = q.left
		q.left = 0
		log(g, pathZH(q.id) + "：" + a.name + " 溃散标记翻「受诅！」面，吸收剩余所有 " + ate + " 命中 [7.3]/[7.4] 例 V/[7.6](3)；回合末 [14.2] 痊愈（移除诅咒同时移除溃散），未脱困则 [14.6] 死亡")
	} else if (key === "retreat2" || key === "retreat1") {
		if (a.space >= lastIndex(q.id)) { log(g, "[忽略] 已在天涯海角，无法撤退"); }
		else {
			const from = a.space
			a.space += 1
			q.left -= (key === "retreat2" ? 2 : 1)
			log(g, pathZH(q.id) + "：" + a.name + " 从 " + spaceName(q.id, from) + " 退至 " +
				spaceName(q.id, a.space) + "，吸收 " + (key === "retreat2" ? 2 : 1) + " 命中（剩 " + q.left + "）")
			/* [7.5] 退至中立之上 → 不能再退 */
			const n = neutralAt(p, a.space)
			if (n) { a.overNeutral = true; log(g, a.name + " 退至中立 " + n.name + " 之上，不能再撤退 [7.5]") }
			/* 撤退到含城堡土地是普通撤退；若从城堡撤退（step 4 单独处理）*/
			if (q.id === "GREEK" && a.space >= lastIndex("GREEK")) {
				log(g, "拜占庭军队被迫退出罗马：猝死失败 [5.1]")
				finish(g, "失败", "罗马陷落：西方文明彻底崩溃（[5.1] 猝死失败）", "sudden_death")
				return
			}
		}
	} else if (key === "castle_enter") {
		const c0 = structsAt(p, a.space)[0]
		if (!c0) { log(g, "[忽略] 该格没有城堡"); }
		else {
			a.inside = true
			q.left -= castleValue(c0)
			log(g, pathZH(q.id) + "：" + a.name + " 退入 " + c0.name + "，吸收 " + castleValue(c0) + " 命中（剩 " + q.left + "）[7.4.3.1 (2)]")
		}
	} else if (key === "castle_flip") {
		const c0 = structsAt(p, a.space)[0]
		if (!c0 || c0.weak) { log(g, "[忽略] 城堡已虚弱"); }
		else {
			c0.weak = true
			q.left -= 4
			log(g, pathZH(q.id) + "：" + c0.name + " 翻虚弱面，吸收 4 命中（剩 " + q.left + "）[7.4.3.1 (3)]")
		}
	} else if (key === "castle_exit") {
		const c0 = structsAt(p, a.space)[0]
		if (!c0) { log(g, "[忽略] 该格没有城堡"); }
		else if (a.space >= lastIndex(q.id)) { log(g, "[忽略] 已在天涯海角，无法退出城堡"); }
		else {
			const from = a.space
			c0.alive = false
			a.inside = false
			a.space += 1
			a.cursed = true
			q.left -= 3
			log(g, pathZH(q.id) + "：" + a.name + " 退出 " + c0.name + " 至 " + spaceName(q.id, a.space) +
				"，城堡被摧毁吸收 3 命中（剩 " + q.left + "）；遗弃城堡 → 军队受诅 [7.4.3.1]/[7.6]")
			const n = neutralAt(p, a.space)
			if (n) { a.overNeutral = true; log(g, a.name + " 退至中立 " + n.name + " 之上，不能再撤退 [7.5]") }
		}
	} else if (key === "capital_flip") {
		const cap = capitalAt(p, a.space)
		if (!cap || cap.weak) { log(g, "[忽略] 首都已虚弱"); }
		else {
			cap.weak = true
			q.left -= 1
			log(g, pathZH(q.id) + "：首都翻虚弱面，吸收 1 命中（剩 " + q.left + "）[7.4.2]")
		}
	} else if (key === "capital_remove") {
		const cap = capitalAt(p, a.space)
		if (!cap) { log(g, "[忽略] 该格没有首都"); }
		else {
			cap.alive = false
			q.left -= 1
			g.capitals[apZone(q.id)] = false
			log(g, pathZH(q.id) + "：首都被移除，吸收 1 命中（剩 " + q.left + "）；该帝国失去首都，[14.8] 将失去储蓄 AP [7.4.2]/[6.3.2]")
		}
	}
	if (q.left <= 0) {
		if (isAdv(g)) mujahideenUsed(g, q.id)      // [17.5] 入侵结束后克尔白 −1、穆贾希丁返回卡斯巴
		g.hitQueue.shift()
	}
	nextHit(g)
}
function neutralAt(p, space) {
	return p.neutrals.filter(function (x) { return !x.active && x.space === space })[0] || null
}
/* 0.10.1（用户反馈「波斯军队死后没办法激活后面的军队」）：[14.6] 投降 / [14.6.2] 波斯崩溃
 * 共用的一条激活流程——取该路径上**离麦加最近**（space 最小）的未激活中立，顶成激活军队。
 * 旧实现只在「军队正压在某中立之上」时激活同格那枚；军队被打死在中立之外（或波斯崩溃）时
 * 该路径 army=null，攻击 / 整备全部回「该路径没有激活军队」，且不会自愈。
 * 激活后立刻从中立数组移除（旧版只置 active=true，浮窗会把同一枚列两次）。 */
function activateNextNeutral(g, pid, atSpace) {
	const p = g.path[pid]
	if (!p) return null
	const pool = p.neutrals.filter(function (x) { return !x.active })
	if (!pool.length) return null
	let n = atSpace == null ? null : pool.filter(function (x) { return x.space === atSpace })[0]
	if (!n) n = pool.slice().sort(function (a, b) { return a.space - b.space })[0]
	n.active = true
	p.neutrals = p.neutrals.filter(function (x) { return x !== n })
	p.army = mkArmyFromNeutral(n.name, n.space, n.strength)
	log(g, "→ " + n.name + " 被激活，成为玩家在该路径的激活军队 [14.6]")
	return n
}

/* ================= 行动阶段 C [8.0] ================= */
/* ===== [8.1] 战略顺序 =====
 * 明文（规则书-中文.md:373 / 英文原书 p.8）：玩家「必须先在西战区（或西战区分裂时的希腊路径）
 * 花费 AP，再从那里逆时针移动」——约束的是**行动的先后方向**，不是「必须把某战区 AP 花光」。
 * 顺序同 [7.1.1]/[4.1] 步骤 C ＝ 希腊 → 地中海 → 非洲 → 印度 → 帕提亚 → 高加索。
 * 同档可任意穿插：[8.2.1] 统一战区两条路径完全自由；[8.2.2] 分裂时前手路径先行动。
 * 实装口径：
 *   ① 只能前进、不能回退——本回合在某一档花过 AP 后，更早档的路径不再可花；
 *   ② **剩余 AP 不必清空**：不想再花就往下走，回合末按 [6.3.2] 正常「储蓄」（有首都时）
 *      或按 [14.8] 清零（无首都）。因此「放弃 AP」只是自愿浪费，不是推进顺序的必要条件。
 *   ③ 例外：[8.2.2.2] 分裂战区「必须花在蛮族路径上的 1 AP」不能储蓄，只能花在该路径或「吃掉」。
 * 每回合 startEventPhase 重置；[21.4.3] 贸易 AP「可顺时针送」→ spend 的 apTrade 分支豁免。 */
/* 战区先后（[8.1] 逆时针）：西 → 东；非洲 / 高加索是独立贸易战区，不参与（返回 -1） */
function poolOrder(pool) { return pool === "west" ? 0 : pool === "east" ? 1 : -1 }
const STRATEGY_ZH = { GREEK: "希腊", MED: "地中海", AFRICA: "非洲", INDIA: "印度", PARTHIAN: "帕提亚", CAUCASUS: "高加索" }
function strategyRank(g, pid) {
	if (!pid) return -1
	const adv = isAdv(g)
	switch (pid) {
		case "GREEK": return 0
		case "MED": return (g.split && g.split.west) ? 1 : 0
		/* 非洲 / 高加索是「独立贸易战区」（[2.1.6] 注 / [21.4]），不属西 / 东战区，
		 * 因此不受 [8.1]「先西后东」约束——否则每回合自动 +1 的非洲 AP 会把东战区堵死。
		 * 返回 -1 ＝ 不做顺序门禁（随时可花）。 */
		case "AFRICA": return -1
		case "INDIA": return adv ? 2 : 1
		/* 东战区统一（[8.2.1]）时 INDIA / PARTHIAN 同档；分裂（[8.2.2]）时印度先、帕提亚后 */
		case "PARTHIAN": return (g.split && g.split.east) ? (adv ? 3 : 2) : (adv ? 2 : 1)
		case "CAUCASUS": return -1
	}
	return -1
}
/* 某一档是否可花：
 * ① 逆向（rank < 已推进档）→ 不可（本回合已越过）。
 * ② 同战区分裂的前手路径（希腊先于地中海、印度先于帕提亚 [8.2.2]）→ 须已在该路径花过 AP；
 *    本战区 AP 只剩 1 时直接放行（无法两边都花，F10 裁决）。
 * ③ 更早战区还有未花 AP **不拦**：规则只要求「先西后东」的行动方向，未花 AP 可留到回合末
 *    [6.3.2] 储蓄（无首都才在 [14.8] 清零），不必「吃掉」。 */
function strategyAllows(g, pid) {
	const r = strategyRank(g, pid)
	if (r < 0) return true
	if (r < (g.apSeq || 0)) return false
	const myPool = poolOf(g, pid)
	const paths = P(g)
	for (let i = 0; i < paths.length; i++) {
		const p = paths[i], x = strategyRank(g, p)
		if (x < 0 || x >= r) continue
		if (poolOf(g, p) !== myPool) continue
		if ((g.spentOn[p] || 0) >= 1) continue
		if ((g.ap[myPool] || 0) <= 1) continue      // 只够 1 AP：无法两边都花，允许直接给蛮族（F10 裁决）
		return false
	}
	/* ④ 离开分裂战区前，蛮族路径的强制 1 AP 必须已花掉；实在无处可花就用「放弃 AP」吃掉
	 *    （[8.2.2.2]：这 1 AP 不能储蓄，只能花在该路径或丢失）。池已为 0 时即视为已处理。
	 *    注意这里按「战区先后」比较，不能按路径 rank——分裂时地中海 rank 会抬到 1，与印度同档。 */
	const myOrder = poolOrder(myPool)
	for (let i = 0; i < paths.length; i++) {
		const p = paths[i], x = strategyRank(g, p)
		if (x < 0) continue
		const pool = poolOf(g, p)
		if (pool === myPool) continue
		const po = poolOrder(pool)
		if (po < 0 || po >= myOrder) continue
		if (!g.split || !g.split[pool]) continue
		if ((g.ap[pool] || 0) <= 0) continue
		const a = g.path[p] && g.path[p].army
		if (!a || !isBarbarian(a)) continue
		if ((g.spentOn[p] || 0) >= 1) continue
		return false
	}
	return true
}
/* 拦下本次花费时，列出具体原因：先手路径没拿到 AP（分裂战区）、或离开分裂战区时蛮族路径还没花强制 1 AP */
function strategyBlockedPools(g, pid) {
	const r = strategyRank(g, pid)
	if (r < 0) return []
	const myPool = poolOf(g, pid)
	const out = {}
	const myOrder = poolOrder(myPool)
	P(g).forEach(function (p) {
		const x = strategyRank(g, p)
		if (x < 0) return
		const pool = poolOf(g, p)
		if (pool === myPool) {
			if (x < r && (g.spentOn[p] || 0) < 1 && (g.ap[myPool] || 0) > 0) out["先手:" + p] = true
			return
		}
		const po = poolOrder(pool)
		if (po < 0 || po >= myOrder) return
		if (!g.split || !g.split[pool]) return
		if ((g.ap[pool] || 0) <= 0) return
		const a = g.path[p] && g.path[p].army
		if (!a || !isBarbarian(a)) return
		if ((g.spentOn[p] || 0) >= 1) return
		out["蛮族:" + p] = true
	})
	return Object.keys(out)
}
/* 当前档可花的路径（拦截日志与顶栏提示共用） */
function strategyCurrentLabel(g) {
	const seq = g.apSeq || 0
	const ids = P(g).filter(function (pid) { return strategyRank(g, pid) === seq })
	return ids.length ? ids.map(function (pid) { return STRATEGY_ZH[pid] || pathZH(pid) }).join(" / ") : "—"
}
/* 花费成功后推进档位；跨档写日志，让「跳过前面路径」有迹可循 */
function strategyAdvance(g, pid) {
	const r = strategyRank(g, pid)
	if (r < 0) return
	const seq = g.apSeq || 0
	if (r <= seq) return
	g.apSeq = r
	log(g, "[8.1] 战略顺序推进至「" + (STRATEGY_ZH[pid] || pathZH(pid)) + "」——更早的路径本回合不再可花 AP")
}
function recordSpend(g, id, n) {
	if (!g.spentOn) g.spentOn = {}
	g.spentOn[id] = (g.spentOn[id] || 0) + n
}
/* [8.2.2] 分裂战区「至少 1 AP」：完成本战区先手路径的行动后，须在技能轨上留 1 AP 给蛮族路径。
 * 旧实现只在回合末（enterEnd）补扣——玩家早把 AP 花光，扣的是不存在的 1 AP，等于没有任何效果
 * （用户反馈 F10「至少一条路径 1AP 没效果」）。现改为**花费处拦截**：本次花费若会把该战区 AP 花到 0，
 * 而仍有蛮族路径没拿到强制 1 AP → 拒绝并说明。回合末补扣保留作兜底（有 AP 但确实没处可花的情形）。 */
function splitReserveBlocker(g, zone, n, id) {
	if (!g.split || !g.split[zone]) return null
	if ((g.ap[zone] || 0) - n > 0) return null
	const unmet = P(g).filter(function (pid) {
		if (poolOf(g, pid) !== zone) return false
		const a = g.path[pid] && g.path[pid].army
		if (!a || !isBarbarian(a)) return false
		if (pid === id && n >= 1) return false          // 本次花费本身即满足该路径的强制 1 AP
		return (g.spentOn[pid] || 0) < 1
	})
	return unmet.length ? unmet : null
}
function spend(g, zone, n, id) {
	if (g.ap[zone] < n) {
		log(g, "[忽略] " + poolZH(zone) + " AP 不足（需 " + n + "，现 " + g.ap[zone] + "）")
		return false
	}
	if (n > 0 && id) {
		/* [21.4.3] 贸易 AP 可「顺时针」花在已行动战区：本池里的贸易 AP 够本次花费时跳过 [8.1] 顺序门禁 */
		if (!g.apTrade) g.apTrade = {}
		if ((g.apTrade[zone] || 0) > (g.ap[zone] || 0)) g.apTrade[zone] = g.ap[zone] || 0
		const useTrade = (g.apTrade[zone] || 0) >= n
		if (!useTrade && !strategyAllows(g, id)) {
			const r = strategyRank(g, id)
			const bp = strategyBlockedPools(g, id)
			const firsts = bp.filter(function (x) { return x.indexOf("先手:") === 0 }).map(function (x) { return x.slice(3) })
			const barbs = bp.filter(function (x) { return x.indexOf("蛮族:") === 0 }).map(function (x) { return x.slice(3) })
			let why
			if (r < (g.apSeq || 0)) why = "本回合已推进到「" + strategyCurrentLabel(g) + "」，更早的路径不能再花 AP（逆时针不可回退）"
			else if (firsts.length) why = "须先在「" + firsts.map(function (x) { return pathZH(x) }).join(" / ") + "」花 AP（分裂战区先手路径 [8.2.2]）"
			else why = "分裂战区：须先在「" + barbs.map(function (x) { return pathZH(x) }).join(" / ") +
				"」花掉强制 1 AP，之后才能进入下一战区（实在无处可花时，用「功能 → 放弃 AP」吃掉；[8.2.2.2] 该 AP 不能储蓄）"
			log(g, "[8.1] 战略顺序：不能花在「" + pathZH(id) + "」——" + why)
			return false
		}
		const blocked = splitReserveBlocker(g, zone, n, id)
		if (blocked) {
			log(g, "[8.2.2] 分裂战区：须为蛮族路径「" + blocked.map(function (x) { return pathZH(x) }).join(" / ") +
				"」在技能轨上保留至少 1 AP，本次花费被拒（现 " + g.ap[zone] + " AP）")
			return false
		}
		if (useTrade) {
			g.apTrade[zone] -= n
			log(g, "[21.4.3] 本次花费使用贸易 AP（可顺时针花，不受 [8.1] 顺序限制，该池贸易 AP 余 " + g.apTrade[zone] + "）")
		}
	}
	g.ap[zone] -= n
	if (id) { recordSpend(g, id, n); strategyAdvance(g, id) }
	return true
}

/* [8.2.2]「吃掉」AP：不花在任何路径上，直接浪费。
 * 主要用途：[8.2.2.2] 分裂战区「必须花在蛮族路径上的 1 AP」不能储蓄，若那条路径实在无处可花，
 * 只能「吃掉」（丢失但不花）；也允许玩家自愿浪费。
 * 注意：**推进 [8.1] 顺序不需要吃掉**——未花 AP 直接留在轨道上，回合末按 [6.3.2] 储蓄。 */
function doDiscardAp(g, arg) {
	const s = String(arg || "")
	const m = s.split(":")
	const pool = m[0], all = m[1] === "all"
	if (!pool || g.ap[pool] == null) { log(g, "[忽略] 未知 AP 池「" + arg + "」"); return }
	const n = all ? (g.ap[pool] || 0) : 1
	if (n <= 0) { log(g, "[忽略] " + poolZH(pool) + " AP 已为 0，无需放弃"); return }
	g.ap[pool] = Math.max(0, (g.ap[pool] || 0) - n)
	if (g.apTrade && g.apTrade[pool]) g.apTrade[pool] = Math.min(g.apTrade[pool], g.ap[pool])
	log(g, "放弃（吃掉）" + n + " " + poolZH(pool) + " AP → 现 " + g.ap[pool] +
		"（[8.2.2] 允许浪费；此 AP 不花在任何路径上，也不进储蓄）")
}

/* ============ [8.7]/[8.8] 建造或修复城堡 / 首都（0.10.7 实装） ============
 * 明文：规则书-中文.md:412-419、辅助卡-中文.md:184-185、乙卡 AP 消耗 :442-443。
 * 只写规则层状态与 AP；目标格由 pending 选项给出，格号取自 pathDef().spaces[].index，
 * 不新编版图坐标。无法由现有数据客观判定的项一律标【待核】并登记 04_待裁决清单 §10。 */
const BUILD_COST = { castle: 4, capital: 2 }
const BUILD_ZH = { castle: "城堡", capital: "首都" }
/* [8.7.1] 大城堡禁用土地：上埃及 / Nisibis。地名→格号无权威映射表【待核】，
 * 只按现有 pathDef().spaces[].zh/en 文本匹配；基础局不含这两格，不受影响。 */
function forbiddenBigCastleLand(id, idx) {
	const s = spaceOf(id, idx)
	if (!s) return true
	return /上埃及|Upper Egypt|尼西比斯|Nisibis/i.test((s.zh || "") + " " + (s.en || ""))
}
/* [8.8.2] 拜占庭首都白名单：CAPITAL MOVE :1256-1258 已把三城映射到格号 */
function byzCapitalCity(id, idx) {
	return (id === "GREEK" && (idx === 5 || idx === 7)) || (id === "MED" && idx === 4)
}
/* 该格能做什么：返回 {op, zh} 或 null。op 与 pending 选项 key 一一对应，
 * canBuild 与 doBuild 共用，避免按钮合法性与执行条件漂移（0.7.13 教训）。 */
/* [8.7]/[8.8] 一格可有多个合法方案（西战区大城堡 + 小城堡）；一次算出全部，canBuild 按 op 取一个。
 * [8.7.2]「小(i)城堡只有虚弱面，故不能受损或修复，只能摧毁与重建」→ 存活小城堡不给升级/修复项。 */
function buildPlansFor(g, kind, id, idx) {
	const p = g.path[id]
	if (!p) return []
	const sp = spaceOf(id, idx)
	if (!sp) return []
	const live = structsAt(p, idx)[0] || null
	if (kind === "capital") {
		const cap = p.structures.filter(function (x) { return x.alive && x.kind === "capital" })[0] || null
		if (cap) {
			if (!cap.weak || cap.space !== idx) return []
			return [{ op: "capital_repair", zh: "修复" + cap.name + "（翻强大面）" }]
		}
		if (g.capitals[apZone(id)] !== false) return []              // [8.8] 首都只能在被摧毁后重建
		const west = apZone(id) === "west"
		if (west) {
			if (!byzCapitalCity(id, idx)) return []                    // [8.8.2] 三城白名单
		} else {
			if (religionOfLand(sp) !== "琐罗亚斯德教") return []      // [8.8.3] 琐罗亚斯德教
		}
		if (isMuslimLandStrict(g, id, idx) || !playerControls(g, id, idx)) return []
		/* [2.1.5.2] 玩家控制＝激活军队及其后方相连土地，中立土地除外（F15 裁决 2026-11-13）。 */
		if (neutralAt(p, idx)) return []
		return [{ op: "capital_rebuild", zh: "以虚弱面重建" + (west ? "拜占庭" : "波斯") + "首都" }]
	}
	if (live) {
		if (live.small || !live.weak) return []                      // [8.7.2] 小城堡不能修复/升级
		if (p.army && p.army.inside) return []                       // [8.7] 围城解除前不能修复
		return [{ op: "castle_repair", zh: "修复大城堡（翻强大面）" }]
	}
	if (p.structures.some(function (x) { return x.alive && x.space === idx && x.kind === "castle" })) return []
	const east = apZone(id) === "east"
	/* [8.7.2]/04:387 P-03：小城堡被摧毁后按格以 4 AP 重建，拜占庭正面 / 波斯反面。 */
	if (p.structures.some(function (x) { return !x.alive && x.space === idx && x.kind === "castle" && x.small }))
		return [{ op: "castle_rebuild_small", zh: "重建" + (east ? "波斯" : "拜占庭") + "小城堡（虚弱面）" }]
	const plans = []
	/* [8.7.1] 大城堡只建拜占庭控制土地（上埃及 / Nisibis 除外）。 */
	if (!east && playerControls(g, id, idx) && !forbiddenBigCastleLand(id, idx))
		plans.push({ op: "castle_build_big", zh: "建造大城堡（虚弱面）" })
	/* [8.7.2] 小城堡不能建于非洲 / 高加索；西/东战区均可建，按 apZone 决定正/反面（P-12）。 */
	if (id !== "AFRICA" && id !== "CAUCASUS" && playerControls(g, id, idx) && !isMuslimLandStrict(g, id, idx))
		plans.push({ op: "castle_build_small", zh: "建造小城堡（" + (east ? "波斯反面" : "拜占庭正面") + "）" })
	return plans
}
function buildPlanFor(g, kind, id, idx) { return buildPlansFor(g, kind, id, idx)[0] || null }
/* 2026-11-13 用户裁决（F07a / P-03）：修建城堡的全局上限＝开局初始城堡物理算子总数。
 * 基础 / 进阶初设均为 大城堡 2 + 小城堡 2 = 4 枚（[8.7.2]「两小城堡单位开局为拜占庭」）。
 * 仅「新建」受此限；修复 / 升级不新增物理算子；被摧毁的 alive=false 不计入。 */
const CASTLE_POOL_CAP = 4
function aliveCastleCount(g) {
	let n = 0
	P(g).forEach(function (id) {
		(g.path[id].structures || []).forEach(function (s) {
			if (s.alive !== false && s.kind === "castle") n++
		})
	})
	return n
}
function canBuild(g, kind, id, idx, op) {
	const cost = BUILD_COST[kind]
	if (!cost) return { ok: false, why: "未知建造类型" }
	if (g.phase !== "action") return { ok: false, why: "非行动阶段" }
	if (P(g).indexOf(id) < 0) return { ok: false, why: "路径不在本局" }
	const zone = poolOf(g, id)
	if ((g.ap[zone] || 0) < cost) return { ok: false, why: poolZH(zone) + " AP 不足 " + cost }
	/* [8.7] 4 AP 必须能放在技能轨上 → 统治者评级至少 5（规则书 :412）。
	 * 用 pathPoolCap 而非直接比 rulers：进阶 AFRICA/CAUCASUS 走 6 AP 上限分支。 */
	if (kind === "castle" && pathPoolCap(g, zone) < cost)
		return { ok: false, why: "统治者技能不足 5，轨上放不下 4 AP [8.7]" }
	const plan = op ? buildPlansFor(g, kind, id, idx).filter(function (x) { return x.op === op })[0]
		: buildPlanFor(g, kind, id, idx)
	if (!plan) return { ok: false, why: "该格不满足建造 / 修复条件" }
	/* 2026-11-13 用户裁决（F07a）：全局上限＝开局初始城堡物理算子数 4 枚。 */
	if ((plan.op === "castle_build_big" || plan.op === "castle_build_small" || plan.op === "castle_rebuild_small") &&
		aliveCastleCount(g) >= CASTLE_POOL_CAP)
		return { ok: false, why: "城堡物理算子已全部在版图上（上限 " + CASTLE_POOL_CAP +
			" 枚＝开局初始数量）；须有城堡被摧毁后才能重建 [8.7]" }
	return { ok: true, cost: cost, zone: zone, plan: plan }
}
function doBuild(g, mode) {
	const m = String(mode || "")
	/* 第一阶段：action("build", kind) → 列出全部合法格 */
	if (m === "capital" || m === "castle") {
		const kind = m, opts = []
		P(g).forEach(function (id) {
			(pathDef(id) || { spaces: [] }).spaces.forEach(function (s) {
				const base = canBuild(g, kind, id, s.index)
				if (!base.ok) return
				buildPlansFor(g, kind, id, s.index).forEach(function (plan) {
					const c = canBuild(g, kind, id, s.index, plan.op)
					if (!c.ok) return
					opts.push({
						key: "put_" + id + "_" + s.index + "_" + c.plan.op,
						zh: c.plan.zh + " · " + pathZH(id) + "「" + spaceName(id, s.index) + "」 · " +
							c.cost + " " + poolZH(c.zone) + " AP [8.7]/[8.8]",
					})
				})
			})
		})
		if (!opts.length) {
			log(g, "[忽略] 当前没有可建造 / 修复" + BUILD_ZH[kind] + "的合法土地（AP / 统治者技能 / 地点限制）[8.7]/[8.8]")
			return
		}
				setPending(g, "build", "建造或修复" + BUILD_ZH[kind] + " [8.7]/[8.8]：选择土地（花 " + BUILD_COST[kind] + " AP）", opts.concat([{ key: "cancel", zh: "取消（不花 AP）" }]), { buildKind: kind })
		return
	}
	/* 第二阶段：resolve_choice → put_<id>_<idx>_<op> / cancel */
	const kind = g.pending && g.pending.kind === "build" ? g.pending.buildKind : null
	if (!kind) { g.pending = null; log(g, "[忽略] 没有待决的建造"); return }
	if (m === "cancel") { g.pending = null; log(g, "[取消] 未建造 / 修复"); return }
	const mm = m.match(/^put_([A-Z]+)_(\d+)_([a-z_]+)$/)
	if (!mm) { g.pending = null; log(g, "[忽略] 建造选项格式错误"); return }
	const id = mm[1], idx = parseInt(mm[2], 10), op = mm[3]
	const c = canBuild(g, kind, id, idx, op)                // 复算：防待决期间状态漂移
	if (!c.ok || !c.plan || c.plan.op !== op) {
		g.pending = null; log(g, "[忽略] 建造条件已失效：" + c.why); return
	}
	if (!spend(g, c.zone, c.cost, id)) { g.pending = null; return }
	const p = g.path[id]
	if (op === "capital_repair") {
		const cap = p.structures.filter(function (x) { return x.alive && x.kind === "capital" })[0]
		cap.weak = false
	} else if (op === "capital_rebuild") {
		const west = apZone(id) === "west"
		p.structures.push({ name: west ? "拜占庭首都" : "波斯首都", space: idx, value: 2, kind: "capital", alive: true, weak: true })
		g.capitals[apZone(id)] = true
	} else if (op === "castle_repair") {
		structsAt(p, idx)[0].weak = false
	} else if (op === "castle_rebuild_small") {
		const east = apZone(id) === "east"
		const dead = p.structures.filter(function (x) { return !x.alive && x.space === idx && x.kind === "castle" && x.small })[0]
		if (dead) {
			dead.alive = true; dead.weak = true; dead.small = true; dead.value = 3
			dead.persian = east; dead.name = east ? "波斯小城堡" : "拜占庭小城堡"
		} else p.structures.push({ name: east ? "波斯小城堡" : "拜占庭小城堡", space: idx, value: 3, kind: "castle",
			alive: true, weak: true, small: true, persian: east })
	} else if (op === "castle_build_big") {
		p.structures.push({ name: "拜占庭大城堡", space: idx, value: 4, kind: "castle", alive: true, weak: true })
	} else if (op === "castle_build_small") {
		/* 2026-11-13 用户裁决（F07b / P-12）：正面＝拜占庭小城堡，反面＝波斯小城堡。 */
		const east = apZone(id) === "east"
		p.structures.push({ name: east ? "波斯小城堡" : "拜占庭小城堡", space: idx, value: 3, kind: "castle",
			alive: true, weak: true, small: true, persian: east })
	}
	log(g, "建造 / 修复" + BUILD_ZH[kind] + "：" + c.plan.zh + " · " + pathZH(id) + "「" + spaceName(id, idx) +
		"」 · 花 " + c.cost + " " + poolZH(c.zone) + " AP [8.7]/[8.8]" +
		"")
	g.pending = null
}

/* [8.3] AP 成本依「攻击军队所在格与目标格之间的通道」；数据里 `pass` 记录的是「该格与更近麦加格之间的通道」，
 * 所以跨的正是军队**所在格**的 pass。0.5.0 修正了 0.4.3 取近麦加格的错误（E-6）。 */
function empireOf(g, id) {
	const a = g.path[id] && g.path[id].army
	return (a && /波斯/.test(a.name)) ? "east" : "west"
}
function attackCost(g, id, relieving) {
	const a = g.path[id].army
	const here = spaceOf(id, a.space)
	const pass = here ? here.pass : "普通"
	const cy = g.minors.CYPRUS
	/* [8.3]/[21.5] 帝国军事腹地已皈依伊斯兰 → 任何通道恒为 2 AP */
	if (isAdv(g) && hinterlandMuslim(g, empireOf(g, id), "military")) return 2
	/* 2026-11-13 F12（用户实机）：君士坦丁堡从城堡内解围也被按海峡收 2/3 AP。
	 * [9.4] 解围是「针对你所在土地的普通攻击」，不跨越任何通道；[8.3]/[8.3.1]
	 * 的河流·海峡加价只在「跨通道攻击」时成立 → 解围恒按普通通道 1 AP。
	 * 腹地皈依伊斯兰的全局 2 AP（上一条）仍照常适用。 */
	if (relieving) return 1
	if (/海峡/.test(pass)) return cy === 1 ? 3 : (cy === 0 ? 2 : 1)   // [8.3.1] 制海权
	if (/河流/.test(pass)) return 2
	return 1                                                          // 普通 / 山地均 1 AP [8.3]
}
/* [8.5.3]/[9.5] 两栖登陆是「掷骰前的选择」，不能代玩家决定 —— 见 doAttack 的 fleet 待决。 */
function canLandAmphibious(g, id) {
	if (NAVAL_PATHS.indexOf(id) < 0) return false
	if (g.minors.CYPRUS !== -1) return false
	if (g.blessings.used.greekFleet) return false
	/* [8.5.3] 两栖登陆绝不支持柏柏尔——除非因蒙努扎叛变转为天主教（#42 抽到 #46）。
	 * 0.8.1（用户 2026-11-10 批准实现）：旧版漏了此限制。 */
	const a = g.path[id] && g.path[id].army
	if (a && /柏柏尔/.test(a.name) && !(g.munnuza && g.munnuza.greatBerber)) return false
	return true
}
function armyReligionBasis(a) { return (ARMY_RELIGION[a.name] || {}).basis || "" }
function doAttack(g, id, support) {
	const p = g.path[id], a = p.army
	if (!a) { log(g, "[忽略] 该路径没有激活军队"); return }
	if (a.cursed) { log(g, "[忽略] " + pathZH(id) + " 军队受诅，不能攻击 [7.6]"); return }
	if (a.strength === "溃散") { log(g, "[忽略] " + pathZH(id) + " 军队已溃散，不能攻击（可先整备）[9.1.2]"); return }
	if (isAdv(g)) {
		if (baghtBlocked(g, id)) { log(g, "[忽略] " + pathZH(id) + " 处于全面巴格特之下，整条路径关停 [16.3.2]"); return }
		const emp = empireOf(g, id)
		if (g.truce[emp]) { log(g, "[忽略] " + (emp === "west" ? "拜占庭" : "波斯") + "处于休战中，不得攻击阿拉伯军队（可先撕毁休战）[22.1]③"); return }
		if (id === "GREEK" && a.space === 2 && g.damascus === "capital") {
			log(g, "[忽略] 大马士革已是伊斯兰首都，视为麦加的延伸，不得攻击 [21.2.1]/[2.1.5]")
			return
		}
	}
	/* [9.4] 解围：被围于城堡时，攻击目标是自己所在土地 */
	const relieving = !!a.inside
	if (!relieving && a.space <= 1) { log(g, "[忽略] 已到麦加相邻土地，不能再前进 [9.0]"); return }
	const value = a.valueByStrength[a.strength]
	if (value == null) {
				setPending(g, "army_value", pathZH(id) + " 的「" + a.name + "」当前为「" + a.strength +
				"」强度；该军队未登记印刷数值。请按算子实际印刷值指定本场战斗所用数值：", [2, 3, 4, 5, 6].map(function (n) { return { key: "v" + n, zh: String(n) } }), { path: id, strength: a.strength })
		log(g, pathZH(id) + "：军队数值未登记，请按算子印刷值指定（未扣 AP）")
		return
	}
	const cost = attackCost(g, id, relieving), zone = poolOf(g, id)
	if (g.ap[zone] < cost && !(g.piroozFree && id === "PARTHIAN" && /索格迪/.test(a.name))) {
		log(g, "[忽略] " + (zone === "west" ? "西" : "东") + "战区 AP 不足（需 " + cost + "）"); return
	}
	/* [8.5.3] 柏柏尔军队不支持两栖登陆时给一条说明，避免玩家找不到舰队选项（0.8.1） */
	if (a && /柏柏尔/.test(a.name) && !(g.munnuza && g.munnuza.greatBerber) &&
		NAVAL_PATHS.indexOf(id) >= 0 && g.minors.CYPRUS === -1 && !g.blessings.used.greekFleet)
		log(g, "[8.5.3] 柏柏尔军队不支持两栖登陆（除非因蒙努扎叛变转为天主教），本场攻击无舰队选项")
	/* 0.10.1（用户反馈「波斯长生军似乎无法使用」）：[9.5] 明文「掷骰可被希腊舰队或波斯永生军
	 * 修正」——旧版只实现了希腊舰队的 +1，永生军的 +2（象）/ +1（马）根本没进结算，
	 * 玩家唯一能消耗它的途径只剩 [8.6] 骑兵袭扰。这里把两者合并成一次攻击前待决。 */
	const canFleet = canLandAmphibious(g, id)
	const immVal = (/波斯/.test(a.name) && g.blessings && g.blessings.immortals > 0 &&
		!g.blessings.used.immortals) ? g.blessings.immortals : 0
	if (support === undefined && (canFleet || immVal)) {
		const opts = []
		/* [8.5.3] 明文：「两栖登陆的 DRM 恒为 +1。即使希腊舰队因希腊火（[12.1]）在 +3 面，
		 * 那 +3 仅用于海军战（[8.5.1]），不用于两栖登陆（希腊火射程有限！）」
		 * → 本轮用户反馈「+3 后进攻支援仍 +1」是规则本意，非 bug；选项文案补注依据，避免再被当成失效。 */
		if (canFleet) opts.push({ key: "fleet", zh: "投入希腊舰队：+1 DRM（舰队转「已用」；[8.5.3] 两栖登陆恒 +1，希腊火 +3 仅用于海军战）" })
		if (immVal) opts.push({ key: "imm", zh: "投入波斯永生军：+" + immVal + " DRM（" + (immVal === 2 ? "象面" : "马面") + "，转「已用」）[9.5]" })
		if (canFleet && immVal) opts.push({ key: "both", zh: "两者都投入：+" + (1 + immVal) + " DRM" })
		opts.push({ key: "no", zh: "都不投入（本次无 DRM）" })
		opts.push({ key: "cancel", zh: "取消本次攻击（不扣 AP）" })
				setPending(g, "support", pathZH(id) + " 攻击前：可投入的掷骰修正如下" +
				(canFleet ? "（塞浦路斯在 −1 格，希腊舰队可用）" : "") +
				(immVal ? "（波斯永生军当前 +" + immVal + "）" : "") +
				"。投入后本回合即转「已用」。[8.5.3]/[9.5]", opts, { path: id, relieving: relieving })
		return
	}
	if (support === "cancel") { g.pending = null; log(g, "[取消] " + pathZH(id) + " 本次攻击未发动（未扣 AP）"); return }
	const free = g.piroozFree && id === "PARTHIAN" && /索格迪/.test(a.name) && g.ap[zone] < cost
	if (!free) {
		if (!spend(g, zone, cost, id)) { return }
	} else {
		recordSpend(g, id, 0)
		log(g, "皮鲁兹叛乱：索格迪人本次攻击免费（不耗行动点）")
	}
	/* [9.1.2] 宗教判定：同宗教 / 非宗教 → 1 骰；异宗教 → 2 骰取低 */
	const target = relieving ? a.space : a.space - 1
	const targetSpace = spaceOf(id, target)
	const tName = target === 0 ? "麦加" : spaceName(id, target)
	const aRel = religionOfArmy(a)
	const lRel = religionOfLand(targetSpace)
	const tMuslim = target === 0 ? true : isMuslimLandStrict(g, id, target)
	let mode = 1, relNote = ""
	if (aRel && tMuslim) { mode = 2; relNote = "目标土地已皈依伊斯兰 → 视为异宗教，掷两骰取低 [9.1.1.1]" }
	else if (aRel && lRel && aRel !== lRel) { mode = 2; relNote = "军队 " + aRel + " / 土地 " + lRel + " → 异宗教，掷两骰取低 [9.1.2]" }
	else if (aRel && !lRel) { relNote = "宗教判定按单骰结算 [9.1.1]" }
	else if (!aRel && aRel !== null) { relNote = "该军队带太阳符号 → 非宗教，掷一骰 [9.1.1]" }
	else { relNote = "宗教判定按单骰结算 [9.1.1]" }
	let roll, rollNote
	if (mode === 2) {
		const r1 = d6(g), r2 = d6(g)
		roll = Math.min(r1, r2)
		rollNote = "掷 " + r1 + " / " + r2 + "，" + roll + " 为正式骰（取低）"
	} else {
		roll = d6(g)
		rollNote = "掷 " + roll
	}
	let total = roll, drmNote = "", usedImm = false
	/* 兼容旧存档 / 旧回放：0.10.1 之前 fleet 参数只会是 "yes" / "no" / "cancel" */
	const useFleet = support === "fleet" || support === "both" || support === "yes"
	const useImm = support === "imm" || support === "both"
	if (useFleet) {
		total += 1
		if (!g.fleetUnlimited) g.blessings.used.greekFleet = true
		drmNote = " + 希腊舰队两栖登陆 1 DRM [8.5.3]"
		log(g, "投入希腊舰队两栖登陆 +1 DRM [8.5.3]" + (g.fleetUnlimited ? "（本回合次数不限，未转「已用」）" : "（舰队转「已用」）"))
	}
	if (useImm && g.blessings.immortals > 0) {
		const iv = g.blessings.immortals
		total += iv
		usedImm = true
		g.blessings.used.immortals = true
		drmNote += " + 波斯永生军 " + iv + " DRM [9.5]"
		log(g, "投入波斯永生军（" + (iv === 2 ? "象面" : "马面") + "）+" + iv + " DRM，本回合转「已用」[9.5]")
	}
	log(g, pathZH(id) + (relieving ? " 解围" : " 攻击") + "「" + tName + "」：花 " + (free ? 0 : cost) + " AP，" +
		relNote + "；" + rollNote + drmNote + " = " + total + "，需 > " + value)
	if (total > value) {
		const from = a.space
		if (relieving) {
			/* 0.10.1（用户反馈「亚历山大港拜占庭军队退进城堡，进攻成功以后就失踪了」）：
			 * 旧版解围成功后仍走通用 `a.space -= 1`，而亚历山大是 MED 第 1 格 → space=0，
			 * 前端 spaces[-1] 取空 → 算子不画、浮窗也没有军队，看起来就是「失踪」。
			 * [9.4] 明文：解围是「把军队算子放回城堡之上」，军队不前进，退的是阿拉伯人。 */
			a.inside = false
			if (p.islam != null) p.islam = Math.max(1, p.islam - 1)
			log(g, "解围成功！" + a.name + " 从城堡内移回城堡之上，阿拉伯被推回离麦加更近 1 块土地 [9.4]" +
				(p.islam != null ? "（伊斯兰标记退至第 " + p.islam + " 格）" : ""))
		} else {
			a.space -= 1
			if (a.overNeutral) { a.overNeutral = false; log(g, "脱困成功：军队离开中立之上 [7.5.1]") }
			if (p.islam === a.space && !p.islamDisrupted) {
				p.islamDisrupted = true
				log(g, "夺回的土地含伊斯兰标记 → 翻「中断」面 [9.1.2]")
			}
			log(g, "攻击成功！" + a.name + " 前进至 " + spaceName(id, a.space))
		}
		/* [9.3] 劫掠：虚弱军队赢下战斗后可选择翻正，代价是立即受诅 */
		if (a.strength === "虚弱" && !a.cursed) {
						setPending(g, "plunder", pathZH(id) + "：" + a.name + " 以虚弱状态赢下战斗。是否「劫掠」——立即翻回强大面（无 AP 成本），但立刻放「受诅」标记、本回合不能再攻击？[9.3]", [
					{ key: "yes", zh: "劫掠：翻回强大，立即受诅（本回合不能再攻击）" },
					{ key: "no", zh: "不劫掠：保持虚弱，可继续攻击" },
				], { path: id })
		}
		/* 皮鲁兹叛乱：成功后继续免费，失败即止 */
		if (g.piroozFree && id === "PARTHIAN" && /索格迪/.test(a.name)) {
			log(g, "皮鲁兹叛乱：索格迪人继续免费攻击，直至某次失败 [PIROOZ REVOLTS]")
		}
	} else {
		log(g, "攻击失败，军队留在 " + spaceName(id, a.space) + " [9.1.2]")
		if (g.piroozFree && id === "PARTHIAN" && /索格迪/.test(a.name)) {
			g.piroozFree = false
			log(g, "皮鲁兹叛乱：免费攻击链结束（本次失败）")
		}
		/* 波斯永生军 +2（大象）支援失败 → 翻 +1（马）面 [9.5.1]
		 * 0.10.1：触发条件改为「本场确实投入了永生军」——旧版按「已用 + 骑兵路径」判定，
		 * 会把 [8.6] 骑兵袭扰用掉的也算进去，且在非骑兵路径上永远不触发。 */
		if (usedImm && g.blessings.immortals === 2) {
			g.blessings.immortals = 1
			log(g, "波斯永生军「大象」战死 → 翻 +1「马」面（可在印度买象恢复 [8.12]）[9.5.1]")
		}
	}
}
function doRefit(g, id) {
	const p = g.path[id], a = p.army, zone = poolOf(g, id)
	if (!a) { log(g, "[忽略] 该路径没有激活军队"); return }
	if (a.cursed) { log(g, "[忽略] 受诅军队不能整备 [7.6]"); return }
	if (a.strength === "强大") { log(g, "[忽略] 已是强大"); return }
	if (a.garrison) { log(g, "[忽略] 拜占庭驻军受损后只能溃散或退到相邻中立土地，不能整备 [16.2]"); return }
	let n = 1
	if (isAdv(g) && hinterlandMuslim(g, empireOf(g, id), "religion")) n = 2   // [8.4]/[21.5] 宗教腹地已皈依 → 每级 2 AP
	if (!spend(g, zone, n, id)) { return }
	const nx = STR[rankOf(a.strength) - 1]
	a.strength = nx
	log(g, pathZH(id) + "：花 " + n + " AP 整备 → " + a.strength + " [8.4]")
}
function doAppease(g, key) {
	if (APPEASE_MINORS.indexOf(key) < 0) { log(g, "[忽略] " + key + " 不能安抚（只有保加利亚、吐蕃可安抚 [8.9]/[8.10]）"); return }
	const zone = (key === "TIBET") ? "east" : "west"
	/* 0.8.2（用户「安抚移动方向是不是错了」）：方向修正。轨道印刷左→右 = +1 / 0 / −1
	 * （0.7.15 核图 + [13.1] 例「左移一格至 +1 格」），[8.9]/[8.10] 的「右移」＝走向 −1、
	 * 减少阿拉伯命中。旧实现 +1 是在帮阿拉伯加命中，尽头判断也跟着反了。 */
	if (g.minors[key] <= -1) { log(g, "[忽略] " + key + " 已在 −1 格（轨道最右端），无法再右移 [8.9]/[8.10]"); return }
	let cost = g.minorCost[key] || 1
	if (isAdv(g) && key === "TIBET") {
		const mn = g.refugees.MANICHEES
		if (mn && playerControls(g, mn.path, mn.space)) cost = 1     // [19.2.1] 控制摩尼教徒：安抚吐蕃总是 1 AP
	}
	if (!spend(g, zone, cost, minorPathOf(g, key))) { return }
	g.minors[key] = Math.max(-1, g.minors[key] - 1)
	log(g, "安抚 " + key + "：花 " + cost + " AP，轨道右移至 " + g.minors[key] + "（右移＝走向 −1、减命中 [8.9]/[8.10]）")
}
function doNaval(g, id, useFleet) {
	if (NAVAL_PATHS.indexOf(id) < 0) {
		log(g, "[忽略] " + pathZH(id) + " 不能发动塞浦路斯海军战（[8.5.1] 只限希腊 / 地中海路径）")
		return
	}
	/* 0.8.2（方向修正）：−1 是轨道最右端，无法再右移；+1 格恰恰是唯一出路就是海军战的一档
	 * （[8.5]「+1 命中格：只能攻击塞浦路斯」＝只能海军战，不是禁止海军战——旧版两行拦截
	 * 把最需要海军战的一档禁掉了，且成功后往 +1 移是在帮阿拉伯）。 */
	if (g.minors.CYPRUS <= -1) { log(g, "[忽略] 塞浦路斯已在 −1 格（轨道最右端），无法再右移 [8.5.1]"); return }
	const zone = poolOf(g, id)
	if (useFleet === undefined && !g.blessings.used.greekFleet) {
				setPending(g, "fleet_naval", "塞浦路斯海军战 [8.5.1]：是否投入希腊舰队（+" + g.fleetDRM + " DRM）？投入后本回合舰队即「已用」。", [
				{ key: "yes", zh: "投入希腊舰队（+" + g.fleetDRM + " DRM）" },
				{ key: "no", zh: "不投入（只靠骰子）" },
				{ key: "cancel", zh: "取消海军战（不扣 AP）" },
			], { path: id })
		return
	}
	if (useFleet === "cancel") { g.pending = null; log(g, "[取消] 海军战未发动（未扣 AP）"); return }
	if (!spend(g, zone, 1, id)) { return }
	const roll = d6(g)
	let total = roll
	if (useFleet === "yes" || useFleet === true) {
		total += g.fleetDRM
		if (!g.fleetUnlimited) g.blessings.used.greekFleet = true
	}
	if (isAdv(g)) {
		const md = g.refugees.MARDAITES
		if (md && playerControls(g, md.path, md.space)) { total += 1; log(g, "控制马尔代特难民：海军战 +1 DRM [19.2.1]") }
	}
	log(g, pathZH(id) + " 海军战：掷 " + roll + (total !== roll ? " + 舰队 " + (total - roll) + " DRM" : "") + " = " + total + "（需 ≥6 右移塞浦路斯 [8.5.1]）")
	if (total >= 6) { g.minors.CYPRUS = Math.max(-1, g.minors.CYPRUS - 1); log(g, "塞浦路斯右移至 " + g.minors.CYPRUS + "（右移＝走向 −1、减命中 [8.5.1]）") }
}
/* [8.5.2] 沿海袭扰：投入舰队 + 1 AP → 希腊或地中海路径伊斯兰标记翻中断面 */
function doHarass(g, id) {
	if (NAVAL_PATHS.indexOf(id) < 0) { log(g, "[忽略] 沿海袭扰只限希腊 / 地中海路径 [8.5.2]"); return }
	if (!(g.minors.CYPRUS === -1 || g.minors.CYPRUS === 0)) { log(g, "[忽略] 塞浦路斯在 +1 格时只能发动海军战，不能袭扰 [8.5]"); return }
	const p = g.path[id]
	if (p.islam == null) { log(g, "[忽略] " + pathZH(id) + " 路径上还没有伊斯兰标记，无可袭扰 [8.5.2]"); return }
	if (p.islamDisrupted) { log(g, "[忽略] 该标记已在「中断」面"); return }
	if (g.blessings.used.greekFleet) { log(g, "[忽略] 希腊舰队本回合已用 [12.1]"); return }
	if (!spend(g, poolOf(g, id), 1, id)) { return }
	if (!g.fleetUnlimited) g.blessings.used.greekFleet = true
	p.islamDisrupted = true
	log(g, "沿海袭扰 " + pathZH(id) + "：花 1 AP + 希腊舰队转「已用」，伊斯兰标记翻「中断」面 [8.5.2]")
}
/* [8.6] 波斯骑兵袭扰：投入永生军（转「已用」）并付 1 东 AP，把帕提亚 / 印度路径上的
 * 伊斯兰标记翻「中断」面；袭扰自动成功、不掷骰，也不动塞浦路斯轨道。 */
function doCavalryRaid(g, id) {
	if (CAVALRY_PATHS.indexOf(id) < 0) {
		log(g, "[忽略] " + pathZH(id) + " 不能发动骑兵袭扰（[8.6] 只限帕提亚 / 印度路径）")
		return
	}
	const p = g.path[id]
	if (p.islam == null) { log(g, "[忽略] " + pathZH(id) + " 路径上还没有伊斯兰标记，无可袭扰 [8.6]"); return }
	if (p.islamDisrupted) { log(g, "[忽略] " + pathZH(id) + " 伊斯兰标记已在「中断」面"); return }
	if (g.blessings.used.immortals) { log(g, "[忽略] 波斯永生军本回合已用 [12.2]"); return }
	if (!spend(g, poolOf(g, id), 1, id)) { return }
	g.blessings.used.immortals = true
	p.islamDisrupted = true
	log(g, "骑兵袭扰 " + pathZH(id) + "：花 1 东 AP + 永生军转「已用」，伊斯兰标记翻「中断」面 [8.6]")
}
/* [8.12] 从印度买象：花 1 东 AP 把永生军从 +1「马」面翻回 +2「象」面。
 * 0.10.1 新增——旧版只在 [9.5.1] 日志里提了一句，没有实现，象死了就再也补不回来。 */
function doBuyElephant(g) {
	if (!g.blessings || g.blessings.immortals === 0) {
		log(g, "[忽略] 波斯已崩溃，永生军已永久移除 [14.6.2]"); return
	}
	const a = g.path.INDIA && g.path.INDIA.army
	if (!a || !/波斯/.test(a.name)) { log(g, "[忽略] 印度路径没有波斯军队，不能买象 [8.12]"); return }
	if (g.blessings.immortals >= 2) { log(g, "[忽略] 永生军已在 +2「象」面 [8.12]"); return }
	if (!spend(g, "east", 1, "INDIA")) { return }
	g.blessings.immortals = 2
	log(g, "从印度买象 [8.12]：花 1 东 AP，波斯永生军翻回 +2「象」面")
}
/* [8.14] 背水一战：每帝国 1 枚，+2 AP 或统治者 +1 */
function doLastStand(g, side, mode) {
	if (!g.lastStand[side]) { log(g, "[忽略] 该帝国的背水一战棋子已用 [8.14]"); return }
	if (!mode) {
				setPending(g, "last_stand", (side === "west" ? "拜占庭" : "波斯") + "打出「背水一战」棋子：选择收益 [8.14]。", [
				{ key: "ap", zh: "技能轨 +2 AP（受统治上限约束）" },
				{ key: "ruler", zh: "统治者技能 +1（上限 7）" },
				{ key: "cancel", zh: "暂不使用" },
			], { side: side })
		return
	}
	if (mode === "cancel") { g.pending = null; return }
	g.lastStand[side] = false
	if (mode === "ap") {
		const cap = g.rulers[side] - 1
		g.ap[side] = Math.min(cap, g.ap[side] + 2)
		log(g, (side === "west" ? "拜占庭" : "波斯") + "背水一战：+2 AP → 现 " + g.ap[side] + "（上限 " + cap + "）[8.14]")
	} else {
		g.rulers[side] = Math.min(7, g.rulers[side] + 1)
		log(g, (side === "west" ? "拜占庭" : "波斯") + "背水一战：统治者技能 +1 → " + g.rulers[side] + " [8.14]")
	}
}
/* [6.3.3]/[8.15] 奖励 AP 代币：转成相应战区的 +1 AP（受统治上限） */
function doToken(g, kind) {
	const n = g.tokens[kind] || 0
	if (n <= 0) { log(g, "[忽略] 没有" + kind + "色 AP 代币"); return }
	const zone = kind === "blue" ? "west" : (kind === "red" ? "east" : (g.ap.west <= g.ap.east ? "west" : "east"))
	const cap = g.rulers[zone] - 1
	if (g.ap[zone] >= cap) { log(g, "[忽略] " + (zone === "west" ? "西" : "东") + "战区已达统治上限 " + cap + "，代币无法转为 AP [8.15]"); return }
	g.tokens[kind] = n - 1
	g.ap[zone] += 1
	log(g, "花 1 枚" + kind + "色 AP 代币 → " + (zone === "west" ? "西" : "东") + " AP +1（现 " + g.ap[zone] + "）[8.15]")
}
/* 巡幸 / 斯拉夫人：事件延后到行动阶段的选择 */
function doImperialVisit(g, mode) {
	if (!g.pendingImperialVisit) { log(g, "[忽略] 本回合没有「皇帝巡幸」事件"); return }
	if (!mode) {
				setPending(g, "imperial_visit", "皇帝「巡幸」▲：选择收益（[IMPERIAL 'VISIT']）。", [
				{ key: "downgrade", zh: "统治等级 −1（须 ≥4），换 2 枚蓝色 AP 代币" },
				{ key: "upgrade", zh: "花 1 西 AP，统治等级 +1（须 <7）" },
				{ key: "cancel", zh: "放弃本事件" },
			])
		return
	}
	if (mode === "cancel") { g.pendingImperialVisit = false; g.pending = null; return }
	if (mode === "downgrade") {
		if (g.rulers.west < 4) { log(g, "[忽略] 统治等级 " + g.rulers.west + " < 4，不能降级"); return }
		g.rulers.west -= 1
		g.pendingImperialVisit = false
		addToken(g, "blue", 2)
		log(g, "皇帝巡幸：统治等级 −1 → " + g.rulers.west + "，得 2 枚蓝色 AP 代币")
		return
	}
	if (g.rulers.west >= 7) { log(g, "[忽略] 统治等级已达 7"); return }
	if (!spend(g, "west", 1, "GREEK")) { return }
	g.rulers.west += 1
	g.pendingImperialVisit = false
	log(g, "皇帝巡幸：花 1 西 AP，统治等级 +1 → " + g.rulers.west)
}
function doSclaviniae(g, mode) {
	if (!g.pendingSclaviniae) { log(g, "[忽略] 本回合没有「斯拉夫人」事件"); return }
	if (!mode) {
		const opts = []
		P(g).forEach(function (id) {
			const a = g.path[id].army
			if (a && /拜占庭/.test(a.name) && a.strength !== "强大") opts.push({ key: "heal_" + id, zh: "修复 " + pathZH(id) + " 拜占庭军队 2 点命中（当前 " + a.strength + "）" })
		})
		opts.push({ key: "token", zh: "获得 1 枚蓝色 AP 代币" })
		opts.push({ key: "cancel", zh: "放弃本事件" })
				setPending(g, "sclaviniae", "斯拉夫人 ▲：选择收益（[SCLAVINIAE]）。", opts)
		return
	}
	if (mode === "cancel") { g.pendingSclaviniae = false; g.pending = null; return }
	if (mode === "token") { g.pendingSclaviniae = false; addToken(g, "blue", 1); return }
	const id = mode.replace(/^heal_/, "")
	const a = g.path[id] && g.path[id].army
	if (a) {
		const n = healArmy(a, 2)
		g.pendingSclaviniae = false
		log(g, "斯拉夫人：修复 " + pathZH(id) + " 拜占庭军队 " + n + " 点命中 → " + a.strength)
	}
}
/* 圣像 / 军区放置（[12.3]/[12.4]/[14.7]） */
function doIcon(g, mode) {
	if (!mode) {
		const opts = [{ key: "box", zh: "放回「可用神佑」盒（保全，无功能）[14.7]" }]
		/* 拜占庭控制土地 = 希腊 / 地中海路径上伊斯兰标记未到达的基督教格
		 * 注意：路径格定义在 D.PATHS（pathDef），g.path 只存状态、不存 spaces。 */
		;["GREEK", "MED"].forEach(function (id) {
			(pathDef(id) || { spaces: [] }).spaces.forEach(function (s) {
				/* [14.7] 三条件：拜占庭控制 + 基督教 + 未皈依伊斯兰（与 #21 事件卡「无论谁控制」不同）。 */
				if (isMuslimLandStrict(g, id, s.index) || !playerControls(g, id, s.index)) return
				if (!isChristianLand(s)) return
				opts.push({ key: "put_" + id + "_" + s.index, zh: "置于 " + (s.zh || s.en) + "（" + id + " 第 " + s.index + " 格）" })
			})
		})
				setPending(g, "icon", "圣像移动步骤 [14.7]：把圣像放到哪里？（只列拜占庭控制、基督教、未皈依伊斯兰三项皆满足的土地 [14.7]）", opts.concat([{ key: "cancel", zh: "取消（不改动圣像）" }]))
		return
	}
	if (mode === "cancel") { g.pending = null; log(g, "[取消] 圣像未移动"); return }
	if (g.icon.lost) { log(g, "[忽略] 圣像已永久丧失 [12.3]"); g.pending = null; return }
	if (mode === "box") {
		g.icon.onBoard = false; g.icon.path = null; g.icon.space = null
		log(g, "圣像放回「可用神佑」盒 [14.7]")
		g.pending = null
		return
	}
	const m = mode.match(/^put_([A-Z]+)_(\d+)$/)
	if (m) {
		const idx = parseInt(m[2], 10)
		const sp = spaceOf(m[1], idx)
		if (!playerControls(g, m[1], idx) || isMuslimLandStrict(g, m[1], idx) || !isChristianLand(sp)) {
			g.pending = null
			log(g, "[忽略] 圣像不能置于 " + spaceName(m[1], idx) + "：须拜占庭控制 + 基督教 + 未皈依伊斯兰 [14.7]")
			return
		}
		g.icon.onBoard = true; g.icon.path = m[1]; g.icon.space = idx
		log(g, "圣像置于 " + spaceName(m[1], g.icon.space) + "（其相邻土地的伊斯兰标记在 [14.4] 不恢复）")
		g.pending = null
	}
}

/* ================= 进阶专属行动（[21.2] / [21.4] / [8.11] / [22.4]） ================= */
function doTrade(g, arg) {
	if (!isAdv(g)) { log(g, "[忽略] 贸易属进阶规则 [21.4]"); return }
	if (g.phase !== "action") { log(g, "[忽略] 只能在行动阶段发贸易 [21.4]"); return }
	const m = String(arg).match(/^([A-Z]+)(?::(fwd|rev))?$/)
	if (!m) { log(g, "[忽略] 贸易参数无效：" + arg); return }
	tradeSend(g, m[1], m[2] || "fwd", 1)
}
function doDamascusTribute(g) {
	if (!isAdv(g)) { log(g, "[忽略] 基督教大马士革属进阶规则 [21.2]"); return }
	if (g.phase !== "action") { log(g, "[忽略] 只能在行动阶段领取 [21.2]"); return }
	if (g.damascus !== "christian") { log(g, "[忽略] 大马士革已成为伊斯兰首都，永久失去该奖励 [21.2.1]"); return }
	if (g.damascusUsed) { log(g, "[忽略] 本回合已领过基督教大马士革的 2 紫代币 [21.2]"); return }
	if (!playerControls(g, "GREEK", 1)) { log(g, "[忽略] 大马士革不在玩家控制之下 [21.2]"); return }
	g.damascusUsed = true
	addToken(g, "purple", 2)
	log(g, "基督教大马士革：本回合获得 2 枚紫色 AP 代币 [21.2]")
}
function doSocotra(g) {
	if (!isAdv(g)) { log(g, "[忽略] 索科特拉属进阶小国 [13.5]"); return }
	const side = g.minors.SOCOTRA === 0 ? "east" : "east"
	if (g.minors.SOCOTRA >= 1) { log(g, "[忽略] 索科特拉已在 +1 格"); return }
	if (!spend(g, side, 1, "INDIA")) { return }
	let total = d6(g)
	let drm = 0
	const par = g.refugees.PARSEES
	if (par && playerControls(g, par.path, par.space)) drm += 1
	const ax = g.path.AFRICA.army
	if (ax && ax.name === "阿克苏姆军队") drm += 1
	total += drm
	log(g, "索科特拉海军战：掷 " + (total - drm) + (drm ? " + " + drm + " DRM" : "") + " = " + total + "（需 ≥6）[8.11]")
	if (total >= 6) { g.minors.SOCOTRA = Math.max(-1, g.minors.SOCOTRA - 1); log(g, "索科特拉右移至 " + g.minors.SOCOTRA + "（右移＝走向 −1、减命中 [8.11]）") }
}
function doBreakTruce(g, target) {
	if (!isAdv(g)) { log(g, "[忽略] 休战属进阶规则 [22.0]"); return }
	if (target !== "west" && target !== "east") { log(g, "[忽略] 休战目标无效"); return }
	breakTruce(g, target)
}

/* ================= 回合结束 D [14.0] ================= */
function enterEnd(g) {
	g.phase = "end"
	log(g, "—— 回合结束阶段 [14.0] ——")
	/* [14.2] 诅咒移除 */
	P(g).forEach(function (id) {
		const p = g.path[id], a = p.army
		if (!a || !a.cursed) return
		a.cursed = false
		if (a.strength === "溃散") { /* 受诅不改变溃散层级，仅移除标记 */ }
		if (p.islam == null) {
			if (a.space > 1) { p.islam = 1; p.islamDisrupted = true; log(g, pathZH(id) + " 诅咒移除 [14.2]：无伊斯兰标记 → 麦加旁标记前进至第 1 格并翻中断面") }
		} else if (!p.islamDisrupted) {
			const t = p.islam + 1
			const tSpace = spaceOf(id, t)
			const intoBaqt = isAdv(g) && (function () {
				const b = baghtOf(g, id)
				return !!b && t === b.space
			})()
			if (tSpace && tSpace.type === "ends_of_earth") {
				log(g, pathZH(id) + " 诅咒移除 [14.2]：下一格为天涯海角，伊斯兰标记不得进入")
			} else if (intoBaqt) {
				log(g, pathZH(id) + " 诅咒移除 [14.2]：下一格为巴格特格，伊斯兰标记不得进入")
			} else if (t < lastIndex(id)) { p.islam = t; p.islamDisrupted = true; log(g, pathZH(id) + " 诅咒移除 [14.2]A：伊斯兰标记前进至 " + spaceName(id, t) + " 并翻中断面") }
		} else {
			const playerHeld = a.space <= p.islam
			if (!playerHeld) { p.islamDisrupted = false; log(g, pathZH(id) + " 诅咒移除 [14.2]B：中断标记翻回正面") }
		}
	})
	/* [14.3] 皈依 */
	P(g).forEach(function (id) {
		const p = g.path[id], a = p.army
		if (!a || p.islamDisrupted) return
		conversionCheck(g, id, "回合末皈依")
	})
	/* [14.3.3] 宗教复兴：伊斯兰标记落在玩家战线之后 → 掷 6（RIDDA 时 5/6）退 1 格 */
	P(g).forEach(function (id) {
		const p = g.path[id], a = p.army
		if (!a || p.islam == null) return
		if (a.space > p.islam) return
		const r = d6(g)
		const need = g.ridda ? 5 : 6
		log(g, pathZH(id) + " 宗教复兴掷骰 [14.3.3]：" + r + "（需 ≥" + need + "）")
		if (r >= need) {
			p.islam = Math.max(1, p.islam - 1)
			log(g, "→ 伊斯兰标记向麦加后退 1 格至 " + spaceName(id, p.islam))
		}
	})
	/* [14.4] 伊斯兰恢复：中断标记翻回正面，四例外 */
	if (isAdv(g) && g.muj.path && g.muj.face === "tribe") {
		/* [14.4] 穆贾希丁在「部落」面且在任一王路径上 → 六条路径的伊斯兰标记一律不恢复 */
		log(g, "伊斯兰恢复步骤 [14.4]：穆贾希丁在「部落」面且在当前路径 → 六条路径的伊斯兰标记本回合一律不恢复")
	} else P(g).forEach(function (id) {
		const p = g.path[id], a = p.army
		if (!p.islamDisrupted) return
		const playerHeld = a && p.islam != null && a.space <= p.islam
		if (playerHeld) {
			log(g, pathZH(id) + " 伊斯兰标记仍在玩家控制土地（第 " + p.islam + " 格）→ 保持「中断」面 [14.4] 例外①")
			return
		}
		/* 例外②：圣像在相邻玩家控制土地 */
		if (g.icon.onBoard && g.icon.path === id && p.islam != null && Math.abs(g.icon.space - p.islam) === 1) {
			log(g, pathZH(id) + " 圣像在相邻土地 → 保持「中断」面 [14.4] 例外②")
			return
		}
		p.islamDisrupted = false
		log(g, pathZH(id) + " 伊斯兰标记恢复正面 [14.4]")
	})
	/* [14.5] 巴黎与柏柏尔：柏柏尔仍在状态盒且法兰克在巴黎 → 对盒中柏柏尔造成 1 命中 */
	if (isAdv(g) && g.berber && g.berber.inBox) {
		const fr = g.path.MED.neutrals.filter(function (x) { return x.name === "法兰克军队" && x.space >= 7 })[0]
		if (fr) {
			if (g.berber.hits >= 1) {
				g.berber.inBox = false
				log(g, "[14.5] 柏柏尔已在受诅状态再受 1 命中 → 永久移除，柏柏尔叛乱永不发生")
			} else {
				g.berber.hits = 1
				log(g, "[14.5] 巴黎与柏柏尔步骤：法兰克在巴黎 → 盒中柏柏尔受 1 命中（翻「受诅」面）")
			}
		}
	}
	/* [14.6] 投降步骤：立于中立之上的军队被摧毁，其下中立被激活 */
	P(g).forEach(function (id) {
		const p = g.path[id], a = p.army
		if (!a || !a.overNeutral) return
		const wasByz = /拜占庭/.test(a.name), wasPersian = /波斯/.test(a.name)
		log(g, pathZH(id) + "：" + a.name + " 未能脱困 → 回合末被摧毁 [14.6]/[7.5.1]")
		p.army = null
		if (!activateNextNeutral(g, id, a.space)) log(g, "→ 该路径已无中立军队可激活 [14.6]")
		if (wasByz && id === "MED") { g.split.west = true; log(g, "拜占庭军队从地中海路径移除 → 西战区分裂 [14.6.1]") }
		if (wasPersian) { g.split.east = true; log(g, "波斯军队从地图移除 → 东战区分裂 [14.6.1]") }
	})
	/* [16.5] 大帝为其路径上的军队服务；该军队被消灭 → 大帝移除、储蓄 AP 丢失 */
	if (isAdv(g) && g.greatKing) {
		const gkArmy = g.path[g.greatKing.path] && g.path[g.greatKing.path].army
		if (!gkArmy) clearGreatKing(g, "所服务的军队已被消灭 [16.5]")
	}
	/* [14.6.2] 波斯崩溃：投降步骤末地图上无波斯军队 */
	if (!g.persiaCollapsed && !P(g).some(function (id) { return g.path[id].army && /波斯/.test(g.path[id].army.name) })) {
		g.persiaCollapsed = true
		const pp = g.path.PARTHIAN
		const cap = pp.structures.filter(function (x) { return x.kind === "capital" })[0]
		if (cap) cap.alive = false
		g.capitals.east = false
		g.blessings.used.immortals = true
		g.blessings.immortals = 0
		g.meccaStrong = true
		log(g, "波斯帝国崩溃 [14.6.2]：永久移除波斯沙阿 / 波斯首都 / 波斯永生军；麦加翻「强大」面")
		/* 0.10.1：旧版只写一句 eventNote，实际没把普拉提哈拉 / 索格迪顶成激活军队 →
		 * 印度与帕提亚路径 army=null，玩家从此无法攻击。按 [14.6.2] 明文逐条激活。 */
		;["PARTHIAN", "INDIA"].forEach(function (pid) {
			if (g.path[pid].army) return
			if (!activateNextNeutral(g, pid)) log(g, pathZH(pid) + "：已无中立军队可激活 [14.6.2]")
		})
		g.eventNotes.push("波斯崩溃：东战区的普拉提哈拉 / 索格迪（或突骑施 / 中国）现为激活军队 [14.6.2]")
	}
	/* [14.7] 圣像移动：基础局默认不自动搬，玩家可在行动阶段用菜单调整 */
	/* [14.8] 储蓄：无首都则清零 */
	if (!g.capitals.west) g.ap.west = 0
	if (!g.capitals.east) g.ap.east = 0
	/* [14.8] 「任何未花蓝或红 AP 代币回退出游戏单位盒（你本该花掉！）」；紫代币回合末不丢 [6.3.3]。
	 * 0.8.1（用户 2026-11-10 批准）：旧版漏了，蓝/红代币曾跨回合无限留存。 */
	if (g.tokens.blue > 0 || g.tokens.red > 0) {
		log(g, "[14.8] 未花蓝/红 AP 代币回退出游戏单位盒（蓝 " + g.tokens.blue + " / 红 " + g.tokens.red + "）；紫代币不丢 [6.3.3]")
		g.tokens.blue = 0
		g.tokens.red = 0
	}
	/* [14.8] 储蓄步骤末「从地图移除任何贸易关闭标记」→ 本回合贸易额度复位。
	 * 0.7.15（G 批 / 反馈#12 核对）：旧版漏了复位，丝绸之路 / 尼罗河一旦用过当局再不可用。 */
	g.tradeUsed = { SILK: false, NILE: false, SOCOTRA: 0 }
	log(g, "[14.8] 贸易关闭标记移除：各路线本回合额度复位")
	/* [8.2.2] 分裂战区：每条有蛮族的路径至少要花 1 AP，未花则该 AP 丢失
	 * 注意：这里的行首分号不能省 —— 上一条语句以 `0` 结尾，`[` 开头会被解析成下标访问（ASI 陷阱）。 */
	;["west", "east"].filter(function (z) { return g.split[z] }).forEach(function (zone) {
		if (!g.split[zone]) return
		P(g).filter(function (id) { return poolOf(g, id) === zone }).forEach(function (id) {
			const a = g.path[id].army
			if (!a || !isBarbarian(a)) return
			if ((g.spentOn[id] || 0) >= 1) return
			if (g.ap[zone] > 0) {
				g.ap[zone] -= 1
				log(g, "[8.2.2] 分裂战区：未在蛮族路径「" + pathZH(id) + "」花 AP → 丢失 1 AP（现 " + g.ap[zone] + "）；该 AP 可在这条蛮族路径花掉『吃掉』，就不会丢 [8.2.2]")
			}
		})
	})
	/* [14.9] 神佑恢复 */
	g.blessings.used = { greekFleet: false, immortals: false }
	log(g, "储蓄后 AP：西 " + g.ap.west + " / 东 " + g.ap.east +
		(isAdv(g) ? " / 非洲 " + g.ap.AFRICA + " / 高加索 " + g.ap.CAUCASUS : "") + "；神佑已恢复 [14.8]/[14.9]")
	g.piroozFree = false
	g.pendingImperialVisit = false
	g.pendingSclaviniae = false
	if (isAdv(g)) {
		/* [14.9] 阿拉伯停止标志在神佑恢复之后移除 [14.9]/[15.5] */
		Object.keys(g.stop).forEach(function (pid) { if (g.stop[pid]) log(g, pathZH(pid) + " 阿拉伯停止标志移除 [14.9]") })
		g.stop = {}
		g.damascusUsed = false
		runDiplomacy(g)
		return
	}
	finishTurn(g)
}
function finishTurn(g) {
	if (g.discard) g.discard.push(g.current)
	g.turn += 1
	startEventPhase(g)
}
/* [14.10] 外交步骤：1 贸易路线 → 2 穆斯林海军 → 3 大马士革 → 4 休战 → 5 圣战重定向 → 6 巴格特
 * 需要玩家决定的 4 / 6 用 pending 中断，resolve 之后从 g.dip.stage 继续。 */
function runDiplomacy(g) {
	if (!g.dip || g.dip.turn !== g.turn) g.dip = { stage: "start", turn: g.turn }
	if (g.dip.stage === "start") {
		log(g, "—— 外交步骤 [14.10] ——")
		/* 1 贸易路线检查 */
		const pontus = routeOpen(g, "PONTUS")
		if (!pontus && g.fleetDRM > 1) { g.fleetDRM = 1; log(g, "失去本都贸易路线 → 希腊舰队翻回 +1 面（失去希腊火）[12.1]/[21.4.3.1]") }
		log(g, "贸易路线：本都 " + (pontus ? "开放" : "关闭") +
			" / 丝绸之路 " + (routeOpen(g, "SILK") ? "开放" : "关闭") +
			" / 尼罗河 " + (routeOpen(g, "NILE") ? "开放" : "关闭") +
			" / 索科特拉 " + (routeOpen(g, "SOCOTRA") ? "开放" : "关闭"))
		/* 1b 索科特拉面 [13.5]/[14.10]①b：阿杜利斯被阿拉伯控制或非洲全面巴格特 → 翻「印度」面 */
		const adulisArab = g.path.AFRICA.islam != null && g.path.AFRICA.islam >= 5
		const wantIndia = adulisArab || baghtBlocked(g, "AFRICA")
		if (wantIndia && g.socotraPath !== "INDIA") { g.socotraPath = "INDIA"; log(g, "索科特拉翻「印度」面：影响印度路径命中 [13.5]") }
		else if (!wantIndia && g.socotraPath === "INDIA") { g.socotraPath = "AFRICA"; log(g, "索科特拉翻「非洲」面：影响非洲路径命中 [13.5]") }
		/* 2 穆斯林海军 */
		if (g.navy === "inactive") {
			const jm = g.path.GREEK.islam != null && g.path.GREEK.islam >= 2
			const am = g.path.MED.islam != null && g.path.MED.islam >= 1
			if (jm || am) { g.navy = "active"; log(g, "穆斯林海军翻「活跃」面：耶路撒冷或亚历山大港已皈依 [21.1]/[14.10]②") }
		}
		/* 3 大马士革 */
		if (g.damascus === "christian" && g.path.GREEK.islam != null && g.path.GREEK.islam >= 1) {
			g.damascus = "capital"
			log(g, "基督教大马士革翻「伊斯兰首都」面：永久失去每回合 2 紫代币，且不得再攻击大马士革 [21.2.1]")
			if (g.syriaBoost) {
				setKaaba(g, g.kaaba + g.syriaBoost, "大马士革皈依后叙利亚人上场 [17.1.2]")
				g.syriaBoost = 0
			}
		}
		g.dip.stage = "truce"
	}
	if (g.dip.stage === "truce") {
		if (g.truceOffer) {
			const target = g.truceOffer.target
			if (!truceAcceptable(g, target)) {
				log(g, "休战提议（" + poolZH(target === "west" ? "west" : "east") + "）：条件不满足 → 必须拒绝 [22.2]/[22.3]")
				if (target === "east") startJihad(g, "east", "alternate", "波斯拒绝休战 [22.2]")
				g.truceOffer = null
			} else {
								setPending(g, "truce", "休战提议（" + (target === "west" ? "希腊／拜占庭" : "波斯") + "）：接受还是拒绝？" +
						"接受＝该帝国每回合只 1 AP、忽略其两条路径的一切阿拉伯命中、不得攻击（可袭扰 / 海军战）[22.1]", [{ key: "accept", zh: "接受休战" }, { key: "decline", zh: "拒绝" }], { target: target })
				g.dip.stage = "truce_wait"
				return
			}
		}
		g.dip.stage = "jihad"
	}
	if (g.dip.stage === "jihad") {
		/* 5 圣战重定向：圣战目标已被消灭则结束 [17.6.5] */
		if (g.jihad.active) {
			const valid = jihadValidPaths(g, g.jihad.target)
			if (!valid.length) endJihad(g, "圣战目标已被消灭 [17.6.5]")
			else if (g.jihad.mode === "alternate" && valid.length > 1) {
				/* 交替圣战：每回合在两条有效路径之间换线 [17.6.2] */
				const cur = valid.indexOf(g.jihad.path)
				const next = valid[(cur + 1) % valid.length]
				if (next !== g.jihad.path) { g.jihad.path = next; placeMujahideen(g, next, "交替圣战换线 [17.6.2]") }
			} else if (valid.indexOf(g.jihad.path) < 0) {
				g.jihad.path = valid[0]
				placeMujahideen(g, valid[0], "圣战重定向 [17.6.5]")
			}
		}
		g.dip.stage = "baght"
	}
	if (g.dip.stage === "baght") {
		/* 6 巴格特解决步骤 */
		if (g.baghtOffer) {
			const pid = g.baghtOffer
			const kind = effectiveBaghtOption(g, pid)
			g.baghtOffer = null
			if (!kind) log(g, "巴格特（" + pathZH(pid) + "）：该国军队不在 O / OO 旗格 → 本次不能签订 [16.3]")
			else {
								setPending(g, "baght", "巴格特（" + pathZH(pid) + "）：该国军队在" + (kind === "full" ? "O 格" : "OO 格") +
						"，可签「" + (kind === "full" ? "全面" : "部分") + "」巴格特。是否签订？（口径：绿旗数↔O/OO，2026-11-10 采用值）", [{ key: "yes", zh: "签订" + (kind === "full" ? "全面" : "部分") + "巴格特" }, { key: "no", zh: "不签（永不签也不受惩罚）" }], { path: pid, baghtKind: kind })
				g.dip.stage = "baght_wait"
				return
			}
		}
		g.dip.stage = "done"
	}
	if (g.dip.stage === "done") { g.dip = null; g.truceOffer = null; finishTurn(g) }
}
function isBarbarian(a) {
	return /总督区|西哥特|法兰克|柏柏尔|普拉提哈拉|索格迪|中国|突骑施/.test(a.name)
}

/* ================= 终局与计分 [5.0] ================= */
function endGame(g, why) { finish(g, "胜利", "游戏结束（" + why + "）：按 [5.2] 计算结果点", "final") }
function finish(g, result, message, kind) {
	g.state = "game_over"; g.active = "None"
	g.result = result; g.victory = message
	g.final = finalOf(g, kind)
	log(g, message)
	return g
}
function finalOf(g, kind) {
	if (kind === "sudden_death") return {
		schema: "full", kindZh: "猝死失败 [5.1]", score: 56, unit: "OP 起", rating: "伊斯兰教成为人类的普世宗教（56+）",
		items: [{ zh: "罗马陷落（对应 [5.2] 的 56+ 档）", n: 56 }], complete: true,
		note: "[5.1] 规定「被迫从罗马撤退即惨败，见 [5.2] 下 56+」，此处按该档最低值 56 记。" +
			"历史结局参照 [5.2]：56+ OP——伊斯兰教成为人类的普世宗教。未来千年，所有人思皆以伊斯兰术语表达。",
	}
	/* [5.2] A–D 四项全算 */
	const items = []
	let total = 0
	P(g).forEach(function (id) {
		const p = g.path[id]
		if (p.islam) {
			const s = spaceOf(id, p.islam)
			/* D-08 C9 已裁决：第一格等 5 处未印棕圈数字的格子按 0 分计（[5.2]A 自然读法） */
			const printed = s && s.brownCircle != null
			const n = printed ? s.brownCircle : 0
			items.push({
				zh: "A " + pathZH(id) + " 伊斯兰标记土地棕圈数字" + (printed ? "" : "（该格未印数字，C9 按 0 计）"),
				n: n, assumedZero: !printed,
			})
			total += n
		}
	})
	P(g).forEach(function (id) {
		const a = g.path[id].army
		const n = a ? Math.max(0, a.space - 1) : 0       // 麦加与激活军队之间的阿拉伯控制土地 [2.1.5.3]
		items.push({ zh: "B " + pathZH(id) + " 阿拉伯控制土地", n: n })
		total += n
	})
	Object.keys(g.minors).forEach(function (k) {
		items.push({ zh: "C " + k + " 小国轨道", n: g.minors[k] }); total += g.minors[k]
	})
	P(g).forEach(function (id) {
		const p = g.path[id], a = p.army
		if (!a) return
		const s = spaceOf(id, a.space)
		const ends = s && s.type === "ends_of_earth"
		/* [5.2]D：方形土地 强 −3 / 弱 −2 / 溃散 −1；天涯海角 强 −1 */
		let n
		if (ends) n = a.strength === "强大" ? -1 : 0
		else n = ({ "强大": -3, "虚弱": -2, "溃散": -1 }[a.strength] || 0)
		if (a.cursed) n = Math.min(n, -1)
		items.push({ zh: "D " + pathZH(id) + " 玩家激活军队（" + a.name + "·" + a.strength + (ends ? "·天涯海角" : "") + "）", n: n })
		total += n
		p.structures.filter(function (x) { return x.alive }).forEach(function (x) {
			const v = x.kind === "capital" ? (x.weak ? 1 : 2) : x.value
			items.push({ zh: "D " + x.name + " 数值", n: -v }); total -= v
		})
	})
	/* [5.2]E 进阶克尔白数字：8→+20 … 2→−10；基础局不适用 */
	if (isAdv(g)) {
		const op = kaabaOp(g.kaaba)
		items.push({ zh: "E 克尔白数 " + g.kaaba + " 的结果点修正 [5.2]E", n: op })
		total += op
	}
	const bands = D.RULES.victoryBands
	let band = bands[bands.length - 1]
	for (let i = 0; i < bands.length; i++) { if (bands[i].max == null || total <= bands[i].max) { band = bands[i]; break } }
	/* 0.10.6（用户要求）：终局表附历史结局参照——当前档 OP 区间 + 规则书 [5.2] 完整结局描述。
	 * range/desc 来自 fj-data.js victoryBands（规则书 [5.2] 七档原文），缺字段时回落 band.zh。 */
	const bandRef = (band.range ? band.range + " OP——" : "") + (band.desc || band.zh)
	return {
		schema: "full", kindZh: "结果点 OP [5.2]", score: total, unit: "OP",
		rating: band.zh + (band.range ? "（" + band.range + "）" : ""), items: items,
		complete: true,
		note: (isAdv(g)
			? "A–E 五项均按规则书 [5.2] 结算（E 项＝克尔白数修正）。A 项无棕圈数字的格子按 D-08 C9 裁决计 0。"
			: "A/B/C/D 四项均按规则书 [5.2] 结算。A 项无棕圈数字的格子按 D-08 C9 裁决计 0 并在明细注明；" +
			"E 项（克尔白数字）属进阶游戏，基础局不适用。") + " 历史结局参照：" + bandRef,
	}
}

/* ---------------- 对外接口（由主 rules.js 按 scenario 代理调用） ---------------- */
/* 2026-11-13（总纲 U-03）：补齐与 OS/WMTE/HE 相同的剧本元数据导出。
 * 此前这四个字段只由 rules.js 的 FJ_SCENARIOS 硬编码提供，五个剧本注册方式不一致。
 * 这里只做「增补」：rules.js 优先读本导出，读不到时回退原常量（FJ 引擎加载失败也能降级）。 */
E.scenarios = [SC]
E.scenario_list = [{
	id: SC, zh: D.SCENARIO.zh, name: D.SCENARIO.zh,
	sub: "632–750 伊斯兰崛起 · 单人 · 基础/进阶（创建时选「规则模式」）",
	board: D.SCENARIO.board,
}]
E.default_scenario = SC
E.is_random_scenario = function () { return false }
/* 版图与规则要点给「局面/帮助」静态兜底；notes 留空：FJ 的 D.NOT_IMPLEMENTED 属内部开发记录，不进玩家视图 */
E.static_view = { board: D.BOARD_IMAGE, meta: D.SCENARIO, notes: [] }
E.__data = D
E.roles = function (scenario, options) { return [ROLE] }
E.action = function (state, player, action, arg) {
	const g = state
	if (action === "undo") { doUndo(g, player); return g }
	if (g.state === "game_over") return g
	if (player !== g.active && player !== "Observer") { log(g, "[忽略] " + player + " 不是当前行动者"); return g }
	if (typeof arg === "string" && /^\d+$/.test(arg)) arg = Number(arg)
	pushUndo(g, player)
	switch (action) {
		case "resolve_choice": {
			const k = String(arg || "")
			if (!g.pending) { log(g, "[忽略] 没有待决"); return g }
			const kind = g.pending.kind
			if (kind === "absorb") resolveAbsorb(g, k)
			/* 0.10.1：fleet → support（舰队 / 永生军 / 两者 / 都不 / 取消）；旧存档的 fleet 分支保留 */
			if (kind === "support" || kind === "fleet") {
				const pid = g.pending.path, relieving = g.pending.relieving
				g.pending = null
				g._relieving = relieving
				doAttack(g, pid, k)
			}
			else if (kind === "fleet_naval") { const pid = g.pending.path; g.pending = null; doNaval(g, pid, k) }
			else if (kind === "army_value") {
				const pid = g.pending.path, st = g.pending.strength
				const n = parseInt(k.replace(/^v/, ""), 10)
				if (n >= 1 && n <= 6 && g.path[pid] && g.path[pid].army) {
					g.path[pid].army.valueByStrength[st] = n
					log(g, pathZH(pid) + "：玩家按算子印刷值指定「" + st + "」数值 = " + n)
					g.pending = null
					doAttack(g, pid)
				}
			}
			else if (kind === "capital_move") {
				const cands = g.pending.cands || []
				g.pending = null
				if (k === "no") {
					log(g, "[放弃] 迁都：保留现首都位置 [CAPITAL MOVE]")
					g.eventNotes.push("迁都：玩家选择不迁都（保留原首都）")
				} else {
					const c = cands.filter(function (x) { return x.path + "_" + x.space === k })[0]
					if (!c) log(g, "[忽略] 迁都目标无效：" + k)
					else doCapitalMove(g, c)
				}
			}
			else if (kind === "theme_place") {
				const cands = g.pending.cands || []
				g.pending = null
				const c = cands.filter(function (x) { return x.path + "_" + x.space === k })[0]
				if (!c) { log(g, "[忽略] 军区目标无效：" + k); return g }
				g.theme.path = c.path; g.theme.space = c.space
				log(g, "圣像破坏（玩家选择）：军区置于 " + c.zh + "（该路径该格入侵 −1 命中 [12.4]）")
				g.eventNotes.push("军区已置于 " + c.zh + "（玩家按 [ICONOCLASM] 二选一）")
			}
			else if (kind === "plunder") {
				const pid = g.pending.path
				g.pending = null
				if (k === "yes" && g.path[pid].army) {
					const a = g.path[pid].army
					a.strength = "强大"
					a.cursed = true
					g.plunderUsed = true
					log(g, pathZH(pid) + " 劫掠：翻回强大面，立即受诅、本回合不能再攻击 [9.3]/[7.6]")
				} else log(g, "不劫掠：保持 " + (g.path[pid].army ? g.path[pid].army.strength : "") + " 强度")
			}
			else if (kind === "last_stand") { const side = g.pending.side; g.pending = null; doLastStand(g, side, k) }
			else if (kind === "imperial_visit") { g.pending = null; doImperialVisit(g, k) }
			else if (kind === "sclaviniae") { g.pending = null; doSclaviniae(g, k) }
			else if (kind === "icon") { doIcon(g, k) }
			else if (kind === "build") { doBuild(g, k) }        // 0.10.7 [8.7]/[8.8]
			else if (kind === "council") { g.pending = null; applyCouncil(g, k) }
			else if (kind === "truce") {
				const target = g.pending.target
				g.pending = null
				if (k === "accept") acceptTruce(g, target, "玩家接受")
				else {
					log(g, "玩家拒绝休战（" + (target === "west" ? "希腊" : "波斯") + "）")
					if (target === "east") startJihad(g, "east", "alternate", "波斯休战被拒 [22.2]")
				}
				g.truceOffer = null
				if (g.dip) g.dip.stage = "jihad"
				runDiplomacy(g)
			}
			else if (kind === "baght") {
				const pid = g.pending.path, bk = g.pending.baghtKind
				g.pending = null
				if (k === "yes") signBaght(g, pid, bk)
				else log(g, "巴格特（" + pathZH(pid) + "）：玩家拒签，无惩罚 [16.3]")
				if (g.dip) g.dip.stage = "done"
				runDiplomacy(g)
			}
			else if (kind === "gk_full") {
				const pid = g.pending.path, ap = g.pending.ap
				g.pending = null
				if (k === "revolt") { doRevolt(g, pid, "大帝事件叛乱 [16.5.1]", "none"); g.baght[pid] = null }
				else setGreatKing(g, pid, ap, "卡面事件")
			}
			else if (kind === "revolt_full") {
				const pid = g.pending.path
				g.pending = null
				if (k === "yes") { doRevolt(g, pid, "叛乱事件 [16.4.1]", "none"); g.baght[pid] = null }
				else log(g, "叛乱（" + pathZH(pid) + "）：玩家选择不撕毁巴格特 → 事件无效果 [16.4.1]")
			}
			return g
		}
		case "next_phase":
			/* 回放兼容：0.12.x 及更早的录像里没有 capital_move 的选择记录，待到「下一步」时该待决仍在，
			 * 会把整局卡死。此处按卡面顺序自动落位并留痕（新局的 UI 只下发 resolve_choice，走不到这条）。 */
			if (g.pending && g.pending.kind === "theme_place") {
				const c0 = (g.pending.cands || [])[0]
				g.pending = null
				if (c0) { g.theme.path = c0.path; g.theme.space = c0.space; log(g, "[兼容] 军区待决未收到选择 → 按卡面顺序置于 " + c0.zh) }
			}
			if (g.pending && g.pending.kind === "capital_move") {
				const c0 = (g.pending.cands || [])[0]
				g.pending = null
				if (c0) { log(g, "[兼容] 迁都待决未收到选择 → 按卡面顺序自动移至 " + c0.zh); doCapitalMove(g, c0) }
			}
			if (g.pending) { log(g, "[忽略] 有待决未回答"); return g }
			if (g.phase === "event") { if (darActive(g)) enterDar(g); else enterArab(g) }
			else if (g.phase === "dar") enterArab(g)
			else if (g.phase === "action") enterEnd(g)
			else if (g.phase === "arab") nextHit(g)
			return g
		case "attack": doAttack(g, String(arg || "")); return g
		case "refit": doRefit(g, String(arg || "")); return g
		case "appease": doAppease(g, String(arg || "")); return g
		case "naval": doNaval(g, String(arg || "")); return g
		case "naval_cyprus": doNaval(g, g.cyprusPath || "GREEK"); return g
		case "harass": doHarass(g, String(arg || "")); return g
		case "raid": doCavalryRaid(g, String(arg || "")); return g
		case "last_stand": doLastStand(g, String(arg || "")); return g
		case "token": doToken(g, String(arg || "")); return g
		case "imperial_visit": doImperialVisit(g); return g
		case "sclaviniae": doSclaviniae(g); return g
		case "icon": doIcon(g); return g
		case "build": doBuild(g, String(arg || "")); return g   // 0.10.7 [8.7]/[8.8]
		case "buy_elephant": doBuyElephant(g); return g
		case "trade": doTrade(g, String(arg || "")); return g
		case "damascus": doDamascusTribute(g); return g
		case "socotra": doSocotra(g); return g
		case "break_truce": doBreakTruce(g, String(arg || "")); return g
		case "discard_ap": doDiscardAp(g, String(arg || "")); return g   // [8.2.2] 吃掉 AP（推进 [8.1] 顺序）
		case "concede": finish(g, "失败", "玩家投降", "concede"); return g
		default: log(g, "[忽略] 未知动作 " + action); return g
	}
}
E.finish = function (g, result, message, kind) { return finish(g, result, message || "玩家投降", kind || "concede") }
E.query = function (state, player, q) {
	if (q === "board") return { width: D.BOARD_IMAGE.width, height: D.BOARD_IMAGE.height, paths: D.PATHS }
	if (q === "decks") return Object.keys(state.decks).map(function (k) { return { deck: k, count: state.decks[k].length } })
	if (q === "tables") return { victoryBands: D.RULES.victoryBands, rulerTable: RULER_TABLE }
	if (q === "religion") return { land: LAND_RELIGION, army: ARMY_RELIGION, pending: LAND_RELIGION_PENDING }
	/* 纯函数式命中预览（不写状态）：给 UI / 测试核对 [7.2.1] 逐项明细 */
	if (q === "hits") return state.current ? calcHits(state, cardOf(state.current)) : null
	if (q === "final") return finalOf(state, "final")
	if (q === "advanced") return isAdv(state) ? {
		kaaba: state.kaaba, muj: state.muj, jihad: state.jihad, stop: state.stop,
		baght: state.baght, greatKing: state.greatKing, dar: state.dar,
		religion: state.byzRel, navy: state.navy, damascus: state.damascus,
		truce: state.truce, jews: state.jews, refugees: state.refugees,
		tradeRoutes: ADV.tradeRoutes, kaabaBands: ADV.kaabaBands,
		baghtStatus: ADV.baght.status, pending: D.PENDING.advanced,
	} : null
	if (q === "dar") return isAdv(state) ? ADV.darAlIslam : null
	return null
}
E.dont_snap = function () { return false }

function viewActions(g) {
	/* 0.10.1：旧存档兼容——解围 bug 曾把军队写到第 0 格（前端 spaces[-1] 取空 → 算子消失）。
	 * 只把越界坐标钳回第 1 格，其余状态一律不动。 */
	P(g).forEach(function (id) {
		const a = g.path[id] && g.path[id].army
		if (a && a.space < 1) { a.space = 1; a.inside = false }
	})
	if (g.state === "game_over") return canUndo(g) ? { undo: 1 } : null
	if (g.pending) {
		const keys = g.pending.options.filter(function (o) { return !o.disabled }).map(function (o) { return o.key })
		const a = keys.length ? { resolve_choice: keys } : {}
		if (canUndo(g)) a.undo = 1
		return Object.keys(a).length ? a : null
	}
	const a = { next_phase: 1, concede: 1 }
	if (canUndo(g)) a.undo = 1
	if (g.phase === "action") {
		/* 0.7.13（E 批）：view.actions 与 doAttack / doRefit 的前置校验同源。
		 * 旧版只判「有无军队」，于是受诅军（[7.6]）、溃散军（[9.1.2]）、AP 不足、
		 * 已在第 1 格、大马士革已成为伊斯兰首都的希腊路径都会给出按钮，
		 * 点了才被规则层静默拒绝 —— 玩家看到的就是「受诅效果没实装」。 */
		const canAttack = function (id) {
			const p = g.path[id], a = p && p.army
			if (!a) return false
			if (a.cursed) return false                                  // [7.6] 受诅不能攻击
			if (a.strength === "溃散") return false                      // [9.1.2] 溃散不能攻击（可先整备）
			if (isAdv(g)) {
				if (baghtBlocked(g, id) || g.truce[empireOf(g, id)]) return false
				if (id === "GREEK" && a.space === 2 && g.damascus === "capital") return false
			}
			if (!a.inside && a.space <= 1) return false                  // 已到麦加相邻土地
			if (!strategyAllows(g, id)) return false                     // [8.1] 战略顺序未到本路径
		const cost = attackCost(g, id, !!a.inside), zone = poolOf(g, id)
		const free = g.piroozFree && id === "PARTHIAN" && /索格迪/.test(a.name) && g.ap[zone] < cost
			if (g.ap[zone] < cost && !free) return false                 // AP 不足
			return true
		}
		const canRefit = function (id) {
			const p = g.path[id], a = p && p.army
			if (!a) return false
			if (a.cursed) return false                                  // [7.6] 受诅不能整备
			if (a.strength === "强大") return false                      // 已满
			if (a.garrison) return false                                 // [16.2] 驻军不能整备
			const n = (isAdv(g) && hinterlandMuslim(g, empireOf(g, id), "religion")) ? 2 : 1
			return strategyAllows(g, id) && g.ap[poolOf(g, id)] >= n     // [8.4] / [21.5] / [8.1]
		}
		a.attack = P(g).filter(canAttack); a.refit = P(g).filter(canRefit)
		/* #18 [9.4] 解围恒 1 AP：按钮 title 取与 doAttack 同源的实际值。 */
		a.attackCost = {}
		a.attack.forEach(function (pid) {
			const aa = g.path[pid].army
			a.attackCost[pid] = attackCost(g, pid, !!aa.inside)
		})
		/* 0.7.15（G 批 / 反馈#4）：naval / harass / raid / appease 与 doNaval / doHarass /
		 * doCavalryRaid / doAppease 的前置校验同源 —— 旧版恒全量下发，点了才被规则层
		 * 「[忽略]」静默拒绝，按钮永远亮着（「希腊舰队等标记无限使用」观感来源之一）。 */
		const canNaval = function (id) {
			if (NAVAL_PATHS.indexOf(id) < 0) return false
			if (g.minors.CYPRUS <= -1) return false                      // [8.5.1] −1＝轨道最右端：无法再右移（0.8.2 方向修正）
			return strategyAllows(g, id) && g.ap[poolOf(g, id)] >= 1
		}
		const canHarass = function (id) {
			if (NAVAL_PATHS.indexOf(id) < 0) return false
			if (!(g.minors.CYPRUS === -1 || g.minors.CYPRUS === 0)) return false   // [8.5] +1 格只能海军战
			const p = g.path[id]
			if (!p || p.islam == null || p.islamDisrupted) return false  // 无标记 / 已中断
			if (g.blessings.used.greekFleet) return false                // [12.1] 舰队本回合已用
			return strategyAllows(g, id) && g.ap[poolOf(g, id)] >= 1
		}
		const canRaid = function (id) {
			if (CAVALRY_PATHS.indexOf(id) < 0) return false
			const p = g.path[id]
			if (!p || p.islam == null || p.islamDisrupted) return false  // 无标记 / 已中断
			if (g.blessings.used.immortals) return false                 // [12.2] 永生军本回合已用
			return strategyAllows(g, id) && g.ap[poolOf(g, id)] >= 1
		}
		const appeaseCost = function (k) {
			if (isAdv(g) && k === "TIBET") {
				const mn = g.refugees.MANICHEES
				if (mn && playerControls(g, mn.path, mn.space)) return 1   // [19.2.1]
			}
			return g.minorCost[k] || 1
		}
		const canAppease = function (k) {
			if (APPEASE_MINORS.indexOf(k) < 0) return false
			if ((g.minors[k] || 0) <= -1) return false                   // 已在 −1 格（最右端）：无法再右移（0.8.2 方向修正）
			const zone = (k === "TIBET") ? "east" : "west"
			return strategyAllows(g, minorPathOf(g, k)) && g.ap[zone] >= appeaseCost(k)
		}
		a.naval = NAVAL_PATHS.filter(canNaval)
		/* #7：塞浦路斯标记就地入口；路径取 g.cyprusPath（[13.2] 可翻地中海面）。 */
		if (canNaval(g.cyprusPath || "GREEK")) a.naval_cyprus = 1
		a.harass = NAVAL_PATHS.filter(canHarass)
		a.raid = CAVALRY_PATHS.filter(canRaid)
		a.appease = APPEASE_MINORS.filter(canAppease)
		a.appeaseCost = { BULGARS: appeaseCost("BULGARS"), TIBET: appeaseCost("TIBET") }
		if (g.lastStand.west || g.lastStand.east) a.last_stand = ["west", "east"].filter(function (s) { return g.lastStand[s] })
		const toks = Object.keys(g.tokens).filter(function (k) { return g.tokens[k] > 0 })
		if (toks.length) a.token = toks
		/* [8.2.2] 放弃 AP：行动阶段任一池还有 AP 就给入口（用于「吃掉」无法储蓄的强制 AP，或自愿浪费） */
		const discardPools = ["west", "east"].concat(isAdv(g) ? ["AFRICA", "CAUCASUS"] : [])
			.filter(function (k) { return (g.ap[k] || 0) > 0 })
		/* 平台按 view.actions[verb] 校验 noun，这里直接给出前端要发的完整参数（「池名:all」） */
		if (discardPools.length) a.discard_ap = discardPools.map(function (k) { return k + ":all" })
		if (g.pendingImperialVisit) a.imperial_visit = 1
		if (g.pendingSclaviniae) a.sclaviniae = 1
		if (!g.icon.lost) a.icon = 1
		/* 0.10.7 [8.7]/[8.8] 建造或修复城堡 / 首都：与 canBuild 同源过滤，
		 * 只给「确实存在合法格」的类型亮按钮，避免点了才被规则层静默拒绝。 */
		const buildKinds = ["capital", "castle"].filter(function (kind) {
			return P(g).some(function (id) {
				if (!strategyAllows(g, id)) return false                 // [8.1] 顺序未到的路径不给建造入口
				return (pathDef(id) || { spaces: [] }).spaces.some(function (s) {
					return canBuild(g, kind, id, s.index).ok
				})
			})
		})
		if (buildKinds.length) a.build = buildKinds
		/* [8.12] 从印度买象：印度路径仍是波斯军队、永生军在 +1 面、东 AP ≥ 1 */
		const indArmy = g.path.INDIA && g.path.INDIA.army
		if (indArmy && /波斯/.test(indArmy.name) && g.blessings.immortals === 1 && g.ap.east >= 1 &&
			strategyAllows(g, "INDIA")) a.buy_elephant = 1
		if (isAdv(g)) {
			const routes = []
			ADV.tradeRoutes.forEach(function (r) {
				if (!routeOpen(g, r.id)) return
				if (r.limit === 1 && g.tradeUsed[r.id]) return
				routes.push(r.id + ":fwd", r.id + ":rev")
			})
			if (routes.length) a.trade = routes
			if (g.damascus === "christian" && !g.damascusUsed && playerControls(g, "GREEK", 1)) a.damascus = 1
			if (g.minors.SOCOTRA < 1 && strategyAllows(g, "INDIA")) a.socotra = 1
		}
	}
	if (isAdv(g) && (g.truce.west || g.truce.east)) {
		a.break_truce = ["west", "east"].filter(function (t) { return g.truce[t] })
	}
	return a
}

E.view = function (g, player) {
	const c = g.current ? cardOf(g.current) : null
	const paths = P(g).map(function (id) {
		const p = g.path[id], def = pathDef(id)
		const a = p.army
		return {
			id: id, zh: pathZH(id), color: def ? def.color : "",
			spaces: (def ? def.spaces : []).map(function (s) {
				return {
					index: s.index, en: s.en, zh: s.zh, type: s.type,
					apostasy: s.apostasy, brownCircle: s.brownCircle, pass: s.pass,
					land: s.land, center: s.center, centerEstimate: s.centerEstimate,
					/* D-07：estimated = center 只是目测估计值（±25–50px），前端据此画「推定」角标 */
					coordStatus: s.coordStatus || "anchored",
					marks: s.marks || [],
				}
			}),
			army: a ? {
				name: a.name, space: Math.max(1, a.space), strength: a.strength, cursed: a.cursed,
				inside: a.inside, overNeutral: a.overNeutral,
				/* 0.7.15（G 批）：驻军标识下发——前端据此恒贴正面（素材源无弱面图）+ 禁整备提示 [16.2] */
				garrison: !!a.garrison,
				value: a.valueByStrength[a.strength], religion: religionOfArmy(a),
			} : null,
			/* 0.10.1：已激活的中立已并入 p.army，不再作为「中立」下发（旧版会让浮窗同格列两遍） */
			neutrals: p.neutrals.filter(function (n) { return !n.active }).map(function (n) { return { name: n.name, space: n.space, strength: n.strength, active: n.active } }),
			structures: p.structures.map(function (x) {
				return {
					name: x.name, space: x.space, kind: x.kind, value: x.value,
					alive: x.alive, weak: x.weak,
					/* 0.7.14：当前吸收值——大城堡 4 / 弱 3、小城堡恒 3、首都强 2 / 弱 1。
					 * 由规则层用既有 castleValue() 算好下发，前端只显示，避免两边口径漂移。 */
					eff: x.kind === "capital" ? (x.weak ? 1 : 2) : castleValue(x),
				}
			}),
			islam: p.islam, islamDisrupted: p.islamDisrupted,
			hit: g.hitCalc ? g.hitCalc[id].n : null,
			hitNote: g.hitCalc ? g.hitCalc[id].note : "",
			hitItems: g.hitCalc ? g.hitCalc[id].items : [],
		}
	})
	return {
		scenario: g.scenario || SC,
		state: g.state, active: g.active, phase: g.phase, phaseZh: PZ[g.phase] || "",
		turn: g.turn, epoch: g.epoch,
		ap: isAdv(g)
			? { west: g.ap.west, east: g.ap.east, AFRICA: g.ap.AFRICA, CAUCASUS: g.ap.CAUCASUS }
			: { west: g.ap.west, east: g.ap.east },
		adv: isAdv(g) ? {
			kaaba: g.kaaba,
			muj: { path: g.muj.path, space: g.muj.space, face: g.muj.face },
			jihad: Object.assign({}, g.jihad),
			stop: Object.keys(g.stop).filter(function (k) { return g.stop[k] }),
			baght: { CAUCASUS: g.baght.CAUCASUS, AFRICA: g.baght.AFRICA },
			baghtStatus: ADV.baght.status,
			greatKing: g.greatKing ? { path: g.greatKing.path, ap: g.greatKing.ap } : null,
			dar: { active: g.dar.active, fromTurn: g.dar.fromTurn, last: g.dar.last },
			jews: g.jews,
			refugees: Object.keys(g.refugees).map(function (k) {
				return { key: k, zh: REFUGEES_START[k].zh, path: g.refugees[k].path, space: g.refugees[k].space }
			}),
			byzRel: Object.assign({}, g.byzRel),
			navy: g.navy, damascus: g.damascus,
			truce: Object.assign({}, g.truce),
			trade: ADV.tradeRoutes.map(function (r) {
				return { id: r.id, zh: r.zh, open: routeOpen(g, r.id), limit: r.limit, used: r.limit === "socotra" ? g.tradeUsed.SOCOTRA : !!g.tradeUsed[r.id] }
			}),
			heldRedStar: (g.heldRedStar || []).slice(),
		} : null,
		tokens: Object.assign({}, g.tokens),
		rulers: Object.assign({}, g.rulers), minors: Object.assign({}, g.minors),
		minorCost: Object.assign({}, g.minorCost),
		split: Object.assign({}, g.split), persiaCollapsed: g.persiaCollapsed,
		/* [8.1] 战略顺序：seq＝本回合已推进到的档；rank 小于 seq 的路径本回合不可再花 AP */
		strategy: {
			seq: g.apSeq || 0,
			current: strategyCurrentLabel(g),
			order: P(g).map(function (pid) {
				return { id: pid, zh: STRATEGY_ZH[pid] || pathZH(pid), rank: strategyRank(g, pid) }
			}),
		},
		lastStand: Object.assign({}, g.lastStand),
		excubitors: g.excubitors, fleetDRM: g.fleetDRM, cyprusPath: g.cyprusPath,
		fleetUnlimited: g.fleetUnlimited, fleetAnyPath: g.fleetAnyPath, piroozFree: g.piroozFree,
		meccaStrong: g.meccaStrong,
		icon: Object.assign({}, g.icon), theme: Object.assign({}, g.theme),
		blessings: { greekFleet: g.blessings.greekFleet, immortals: g.blessings.immortals, used: Object.assign({}, g.blessings.used) },
		card: c ? {
			id: c.id, no: c.no, name: c.title_en, nameEn: c.title_en,
			titleZh: c.title_zh || "", epoch: c.epoch, epochRaw: c.epoch_raw, redStar: c.redStar,
			boxed: !!c.boxed, basic: c.basic !== false,
			ap: c.ap, hits: c.hits, events: c.events, redEvents: c.redEvents,
			named: c.named, marks: c.marks, note: c.note, pending: c.pending,
			/* 0.10.8（卡5）：卡面棕色框历史文本（设计师见解）——与 OS 一致字段名；
			 * 缺字段时回退为空串，回放 view.actions=null 不抛错。 */
			flavor: c.flavor || "", flavor_zh: c.flavor_zh || "",
			flavorZhStatus: c.flavor_zh_status || "",
		} : null,
		paths: paths,
		/* 0.7.14：土地印刷色 → 宗教的对应表（[10.1]，D-10 已裁决）。前端格子浮层
		 * 直接用，避免在 fj-play.js 里再抄一份映射导致口径分叉。 */
		landReligion: Object.assign({}, LAND_RELIGION),
		decks: Object.keys(g.decks).map(function (k) { return { epoch: k, count: g.decks[k].length } }),
		/* #28：终局七档表，取规则书 [5.2] 原文，不在前端另抄一份。 */
		victoryBands: D.RULES.victoryBands,
		/* 0.7.15（G 批 / 反馈#10 游戏牌表）：弃牌堆卡号下发（row_id 顺序即弃牌顺序） */
		discard: g.discard.length, discardIds: g.discard.slice(), drawn: g.drawn.slice(),
		eventNotes: g.eventNotes.slice(),
		hitQueue: (g.hitQueue || []).map(function (x) { return { id: x.id, zh: pathZH(x.id), left: x.left } }),
		pending: g.pending ? {
			kind: g.pending.kind, prompt: g.pending.prompt,
			options: g.pending.options.map(function (o) { return { key: o.key, zh: o.zh, disabled: !!o.disabled } }),
		} : null,
		undo: canUndo(g),
		log: g.log,
		/* 0.7.11（批次 C / T4）：顶栏去重——#prompt 只显示阶段名，AP 已移至 #infobar，
		 *   避免阶段名与 AP 在顶栏重复出现；待决时仍显示问题文本，终局显示胜负。 */
		prompt: g.state === "game_over" ? (g.victory || "") :
			(g.pending ? g.pending.prompt : (PZ[g.phase] || "")),
		actions: viewActions(g),
		result: g.result, victory: g.victory, final: g.final,
		fjNotes: {
			notImplemented: D.NOT_IMPLEMENTED,
			pending: D.PENDING.board.concat(D.PENDING.setup).slice(0, 12),
			calculation: "命中 = [7.2.1] 完整清单（卡面玫瑰图 + 小国轨道 + 入侵土地穆斯林 +1 + 麦加强大 +1 + 地形 −1/−2 + 军区 −1），" +
				"[7.2.2] 伊斯兰抵消地形已计入；[5.2] 完整计分已启用。",
			religion: "土地宗教按 [10.1] 色 ↔ 宗教表；「橙褐（棕）」12 格＝浅褐 tan＝单一性论基督教（2026-11-08 用户认可转采用值）；军队宗教见 query(\"religion\")。",
			advanced: isAdv(g)
				? "进阶 [15.0]–[22.0]：六路径 / 双新路径各 +1 AP / 克尔白 2–8 / 叙利亚复仇与圣战 / 巴格特与大帝 / 伊斯兰之家表 / 犹太人与难民 / " +
					"拜占庭宗教 / 贸易 / 穆斯林海军 / 休战 / [5.2]E 计分。已转采用值（2026-11-10 用户逐条裁决）：巴格特绿旗↔O/OO/OOO（" + ADV.baght.status + "）、" +
					"宗教腹地＝君士坦丁堡、军事腹地＝以斯法罕。仍开放：蛮族接收贸易 AP 只能整备的限制未强制、IF_LAND 土地→格号映射按推定。"
				: "",
		},
	}
}

/* 调试钩子：仅用于 Node 测试（与 rules.js 既有 __debug 一致），不进游戏逻辑、不影响 view.actions */
E.__debug = {
	startEventPhase: startEventPhase, drawCard: drawCard, cardOf: cardOf,
	calcHits: calcHits, runEvents: runEvents, controlsSpain: controlsSpain,
	drawMunnuzaNext: drawMunnuzaNext,
	enterEnd: enterEnd,                             /* 0.8.1：[14.8] 代币回盒用例 */
	canLandAmphibious: canLandAmphibious,           /* 0.8.1：[8.5.3] 柏柏尔两栖限制用例 */
	IS_MUNNUZA_EVENT: function (ev) { return !!ev && /^MUNNUZA DEFECTS\s*$/.test(String(ev).trim()) },
	/* 2026-11-13（F07a 用户裁决）：城堡物理算子全局上限，测试钩子只读，不进游戏逻辑 */
	canBuild: canBuild, buildPlansFor: buildPlansFor, aliveCastleCount: aliveCastleCount, CASTLE_POOL_CAP: CASTLE_POOL_CAP,
	/* 2026-11-10（R8）：括号条件土地→格号映射核对用；纯查询，不改状态 */
	ifCondition: ifCondition, IF_LAND: IF_LAND,
	/* 2026-11-29：[8.1] 战略顺序门禁（纯查询 + 同一 spend 入口，测试与产品同一路径） */
	strategyRank: strategyRank, strategyAllows: strategyAllows, spend: spend,
}

return E
})
