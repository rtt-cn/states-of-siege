/* 苏维埃的黎明 · SD 规则引擎（2026-11-28 会话 3 从 rules.js 拆出） */
/* 依赖必须用字面量静态 require：平台 common/replay.js 以正则递归抓依赖，动态 require 会断回放。 */
;(function (root, factory) {
	if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./sd-data.js"), require("./sd-tables.js"))
	else root.SD_RULES = factory(root.data, root.TABLES)
})(typeof globalThis !== "undefined" ? globalThis : this, function (data, TABLES) {
"use strict"
const api = {}

const ROLE = "苏维埃"
const PHASES = ["headline", "white_move", "soviet_action", "political"]
const PHASE_ZH = { headline: "头条阶段", white_move: "白军移动阶段", soviet_action: "苏维埃行动阶段", political: "政见分歧阶段" }
/* 7.6：只有这三张卡的政见分歧掷骰能拿「未使用行动点」DRM；#41 马赫诺不能 */
const SPECIAL_DISSENT_CARD_NO = [3, 20, 42]
/* 标记中文名（与 tables.js 的 result_key 对应） */
const MARK_ZH = {
	CHEKA: "契卡", TANK: "红色坦克军", TRAIN: "装甲列车", EXP: "军事经验",
	SUBV: "共产党员颠覆活动", COMINTERN: "共产国际", GOLD: "帝国黄金储备",
	FORTRESS: "强化彼得格勒", CZAR_LIBERATED: "沙皇获得自由", KURZON_LINE: "寇松线",
}
/* 卡 46 的 CHOICE 在数据里是 unspecified（会落到头条阶段），但选项要花行动点
 * → 必须放到苏维埃行动阶段。键 = row_id，值 = { step 下标: 阶段 }。 */
const PHASE_FIX = { "24": { 0: "soviet_action" } }
/* 牌面「掷骰推进」（advance.dice）：数据层只存了牌面文字，没有可机读的分支，
 * 这里按卡号补。两张卡的骰点都按 1:1 卡面判读：
 *   #41 无政府主义大起义：蓝骰 1/2/3 = 敌军推进南线；红骰 4/5/6 = 敌军后撤南线
 *   #52 极端天气：蓝骰 1/2/3 = 协约国+波罗的海+波兰推进；红骰 4/5/6 = 南线+东线推进
 * 一次掷骰同时决定「哪几条战线动」和（#52）「禁打哪几条战线」，见 cardDieRoll()。 */
const ADVANCE_DICE = {
	"23": {
		branches: [
			{ roll: [1, 2, 3], push: ["SOUTHERN"], zh: "南线推进 1 格（黑军倒向白军）" },
			{ roll: [4, 5, 6], pull: ["SOUTHERN"], zh: "南线后撤 1 格（黑军帮助红军）" },
		],
	},
	"17": {
		branches: [
			{ roll: [1, 2, 3], push: ["ALLIED", "BALTIC", "POLAND"], zh: "协约国、波罗的海、波兰推进 1 格" },
			{ roll: [4, 5, 6], push: ["SOUTHERN", "EASTERN"], zh: "南线、东线推进 1 格" },
		],
	},
}
/* 掷骰目标的中文名（只用于日志） */
const DRM_ZH = { attack: "苏维埃攻势", political: "政治行动", rebuild: "重建红军" }
/* 可选撤退/强化的等待项不能把「下一阶段」卡死：resolve 后照常推进 */
const PENDING_ZH = {
	treaty: "条约抉择", choice: "卡牌选项", remove_front: "可选撤退",
	cheka: "契卡", gold_block: "黄金储备·阻止推进", gold_reroll: "黄金储备·重掷",
	subv_swap: "颠倒阶段",
}
/* 帝国黄金储备每个白军阶段最多问几次（规则没上限；电子化避免同一阶段连环弹窗） */
const GOLD_ASK_MAX = 2

/* ---------------- 撤销（0.3.6 / 阶段 38） ----------------
 * 纯单人局：整树 JSON 快照即可完整回滚。g.seed 是唯一 RNG 源，恢复后重做
 * 同一步会得到同一张牌/同一个骰点，所以不需要「防悔骰」封存；pending /
 * whiteQueue / goldCtx 只能整体还原、不能重放（moveFront 不幂等）。
 * log 不入快照：撤销后截短并留一行「已撤销」，平台 update_log 会自动删尾部 DOM。 */
const UNDO_MAX = 12
const UNDOABLE = ["resolve_choice", "next_phase", "end_turn", "attack",
	"political_action", "rebuild", "use_reserve", "use_decree",
	"use_train", "use_tank", "use_subv", "concede"]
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
	if (!g.undo) g.undo = []                       // 兼容旧存档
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

/* ---------------- 随机（全模块唯一来源，必须从 seed 派生） ---------------- */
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

/* ---------------- 小工具 ---------------- */
function log(g, s) { g.log.push(s) }
function card(g, id) { return data.CARDS[id] }
function maxOrder(track) {
	let m = 1
	data.BOARD.spaces.forEach(s => { if (s.track === track && s.order > m) m = s.order })
	return m
}
function spaceOf(track, order) {
	return data.BOARD.spaces.filter(s => s.track === track && s.order === order)[0] || null
}
function frontZH(id) { const f = data.FRONTS.filter(x => x.id === id)[0]; return f ? f.zh : id }
/* 算子英文名 → 中文，只用于日志（版图仍贴原版英文算子图）。
 * 未登记的（将来的扩包）原样输出英文，不臆造译名。 */
const UNIT_ZH = { GERMANY: "德国", YUDENICH: "尤登尼奇", MANNERHEIM: "曼纳海姆", SVINHUFVUD: "斯温胡武德", DENIKIN: "邓尼金", KOLCHAK: "高尔察克", PILSUDSKI: "毕苏斯基", US: "美国" }
function normUnit(s) { return String(s == null ? "" : s).toUpperCase().replace(/[^A-Z]/g, "") }
function unitZH(s) { return UNIT_ZH[normUnit(s)] || s }
/* 某条战线的某个面在数据里是否存在「未激活」版本。
 * 波罗的 Yudenich 面只有 active 一条（规则：换面后即激活，永不未激活）。 */
function hasInactiveFace(frontId, unit) {
	const f = data.FRONTS.filter(x => x.id === frontId)[0]
	const u = normUnit(unit)
	return ((f && f.faces) || []).some(x => normUnit(x.unit) === u && x.face === "inactive")
}
/* 0.3.14：DRM_DELTA / ACTION_RESTRICTION 以前只有状态没有日志，玩家看不到
 * 「本回合攻势 +1」「本回合不许打波罗的」这类效果。这里统一生成中文说明，
 * 供 applyStep 写进日志（界面上的「当前事件牌效果」也复用同一口径）。 */
function drmText(st) {
	const d = (st.delta > 0 ? "+" : "") + st.delta
	const who = DRM_ZH[st.target] || st.target
	if (st.per_front) {
		const parts = Object.keys(st.per_front).map(k => frontZH(k) + (st.per_front[k] > 0 ? "+" : "") + st.per_front[k])
		return "本回合 " + parts.join(" / ") + " 的" + who + " DRM"
	}
	if (st.fronts && st.fronts.length) return "本回合 " + st.fronts.map(frontZH).join("、") + " 的" + who + " " + d + " DRM"
	return "本回合所有" + who + " " + d + " DRM" + (st.duration === "event" ? "（直到该事件结束）" : "")
}
function restrictionText(st) {
	if (st.forbid_all_attack) return "本回合不允许发起任何进攻"
	const list = (st.forbid || []).map(id => {
		if (st.unit_hint) return frontZH(id) + "（" + st.unit_hint + " 面）"
		return frontZH(id) + "战线"
	})
	return list.length ? "本回合不允许对" + list.join("、") + "发起进攻" : "本回合行动受限"
}
function phaseOf(steps, ph, id) {
	const fix = PHASE_FIX[id] || {}
	return steps.filter((s, i) => {
		const p = fix[i] || s.phase
		return p === ph || p === "any" || (p === "unspecified" && ph === "headline")
	})
}
function has(g, key) { return !!g.res[key] }
function trow(tbl, roll) {
	const t = TABLES[tbl] || []
	for (let i = 0; i < t.length; i++) if (roll >= t[i].min && roll <= t[i].max) return t[i]
	return null
}
function orderOfTurn(g) { return g.swapPhases ? ["headline", "soviet_action", "white_move", "political"] : PHASES }
/* 彼得格勒（两条轨道的「1」格）是否已被芬兰/波罗的占领（[6.3.2]） */
function petrogradTaken(g) {
	return ["FINLAND", "BALTIC"].some(k => {
		const f = g.front[k]
		return f && !f.removed && f.order >= maxOrder(k)
	})
}

/* ---------------- 待决选择（K-05） ----------------
 * 单人局没有第二名玩家可问，用「待决」把决定挡住：g.pending 非空时
 * next_phase / end_turn 都不许推进，必须先用 resolve_choice 回答。 */
function setPending(g, kind, prompt, options) {
	g.pending = { kind: kind, prompt: prompt, options: options }
	log(g, "【待决·" + (PENDING_ZH[kind] || kind) + "】" + prompt)
	options.forEach(o => log(g, "　· " + o.zh + (o.disabled ? "（不可选）" : "")))
}
/* [7.5.5] 共产党员颠覆活动：规则允许「任何回合宣布颠倒阶段 2/3」。
 * 以前只在操作栏给一枚「颠倒阶段」按钮——手机端按钮组会被挤出屏幕，
 * 用户反馈「卡牌出来的时候没让选」（2026-11-10）。改为抽牌进头条阶段后主动问一次，
 * 每回合只问一次（endTurn 重置 subvAsked），按钮保留可随时切换。 */
function maybeAskSubv(g) {
	if (g.pending || g.subvAsked || g.subvMute || g.state === "game_over") return
	if (g.phase !== "headline") return
	if (!has(g, "SUBV") || g.swapPhases) return
	g.subvAsked = true
	setPending(g, "subv_swap", "共产党员颠覆活动：是否颠倒本回合阶段顺序（先苏维埃行动，后白军移动）？（[7.5.5]）也可随时在行动条「标记」组点「颠倒阶段」手动切换。", [
		{ key: "yes", zh: "颠倒：本回合先行动阶段、后白军阶段" },
		{ key: "no", zh: "不颠倒：按常规顺序（白军移动在前）" },
		{ key: "off", zh: "以后不再自动问（仍可用行动条「颠倒阶段」按钮切换）" },
	])
}
function resolvePending(g, key) {
	const p = g.pending
	if (!p) { log(g, "当前没有待决选择"); return }
	const opt = p.options.filter(o => o.key === key)[0]
	if (!opt) { log(g, "无效选项：" + key + "（可选 " + p.options.map(o => o.key).join("/") + "）"); return }
	if (opt.disabled) { log(g, "该选项当前不可选：" + opt.zh); return }
	g.pending = null
	log(g, "选择：" + opt.zh)
	if (p.kind === "treaty") {
		if (key === "accept") treatyAccept(g)
		else treatyReject(g)
	} else if (p.kind === "choice") {
		const o = opt.step
		if (opt.keep) log(g, "保留本卡的行动点，不做改动")
		else if (o.gain_ap) { g.ap += o.gain_ap; log(g, "获得 " + o.gain_ap + " 点行动点 → " + g.ap) }
		else {
			if (o.op === "PLACE_MARKER" && o.marker === "FORTRESS") {
				g.ap = Math.max(0, g.ap - 2)
				log(g, "放弃 2 点行动点 → " + g.ap)
			}
			applyStep(g, o, g.phase)
		}
	} else if (p.kind === "remove_front") {
		if (key === "yes") removeFrontRoll(g, opt.step)
		else log(g, frontZH(opt.step.front) + "战线保留（卡牌效果为可选）")
	} else if (p.kind === "cheka") {
		if (key === "yes") useCheka(g)
		else log(g, "保留契卡，照常结算本卡")
		// 抽牌后的待决挡住了头条阶段结算，回答完必须补上
		if (g.state !== "game_over" && g.phase === "headline") applyOps(g, "headline")
	} else if (p.kind === "gold_block") {
		const it = g.goldCtx
		g.goldCtx = null
		const q = g.whiteQueue || []
		// 待决一定挂在队首；不能比对象引用（平台/测试都会 JSON 往返一次，引用会换）
		if (q.length) q.shift()
		if (key === "block" && it) {
			delete g.res.GOLD
			log(g, "帝国黄金储备：阻止「" + frontZH(it.id) + "」推进 1 格（标记移出游戏，[7.5.7]A）")
		} else if (it) {
			log(g, "帝国黄金储备未使用：「" + frontZH(it.id) + "」照常推进")
			moveFront(g, it.id, it.dir, it.steps)
		}
		g.whiteQueue = q
		runWhite(g)
	} else if (p.kind === "gold_reroll") {
		const r = g.goldReroll
		g.goldReroll = null
		if (r && key === "reroll") {
			delete g.res.GOLD
			const b = d6(g)
			r.ctx.base = b
			r.ctx.roll = b + (r.ctx.drm || 0) + (r.ctx.exp || 0)
			log(g, "帝国黄金储备：重掷「" + r.label + "」→ " + (r.ctx.drm || r.ctx.exp ? b + (r.ctx.drm ? " DRM" + (r.ctx.drm > 0 ? "+" : "") + r.ctx.drm : "") + (r.ctx.exp ? " 经验+" + r.ctx.exp : "") + " = " : "") + r.ctx.roll + "（标记移出游戏，[7.5.7]B）")
		} else if (r) {
			log(g, "帝国黄金储备未使用：保留「" + r.label + "」的掷骰结果")
		}
		if (r) {
			if (r.kind === "attack") attackSettle(g, r.ctx)
			else if (r.kind === "political") politicalSettle(g, r.ctx)
			else if (r.kind === "rebuild") rebuildSettle(g, r.ctx)
		}
	} else if (p.kind === "subv_swap") {
		if (key === "yes") {
			g.swapPhases = true
			log(g, "共产党员颠覆活动：本回合先行动阶段、再白军阶段（[7.5.5]）")
		} else if (key === "off") {
			g.subvMute = true
			log(g, "共产党员颠覆活动：以后不再自动询问；需要颠倒时点行动条「标记」组的「颠倒阶段」按钮（[7.5.5]）")
		} else {
			log(g, "共产党员颠覆活动：本回合不颠倒阶段顺序")
		}
	}
	g.pendingWarn = null
	checkEnd(g)
	/* 卡牌自带的待决（条约 / 契卡 / 选项）回答完，补问一次颠倒阶段 */
	maybeAskSubv(g)
}

/* 卡 #8 的两条分支（[10.2] #8 / R099 / P-030②）
 * 接受 → 用实体卡的政见分歧阶段结算（数据里的三步）；
 * 拒绝 → 改用地图印卡 #49（数据里 ①②③ 头条、④ 政见分歧），世界大战标记翻「布哈林面」。 */
function pendingTreaty(g) {
	setPending(g, "treaty", "《布列斯特-立陶夫斯克条约》被翻开：接受条约退出世界大战，还是采纳布哈林的意见继续打？（[10.2] #8）", [
		{ key: "accept", zh: "接受条约：照实体卡结算（政见分歧阶段激活协约国、休眠波罗的德国面），本回合 +1 行动点" },
		{ key: "reject", zh: "拒绝条约：政治等级 +1、德国战线保持激活、协约国推迟激活（改用地图印卡 #49）" },
	])
}
function treatyAccept(g) {
	g.treaty = "accept"
	g.apExtra += 1
	/* [5.2] #8 红圈事件：无论接受/拒绝，世界大战状态标记都离开起始格。
	 * 接受 → 移到左下「俄国退出一战」（已接受议和条约）；拒绝 → 右上「俄国继续一战」翻布哈林面（见 treatyReject）。 */
	if (g.worldWar === "俄国在一战") g.worldWar = "RU_EXIT"
	log(g, "条约已签订：本回合行动点 +1，实体卡 #8 照常结算，世界大战状态标记推进到「俄国退出一战」（已接受议和条约，[5.2] #8）")
}
function treatyReject(g) {
	g.treaty = "reject"
	g.worldWar = "BUKHARIN"
	const alt = card(g, "49")
	;(alt.ops || []).filter(s => s.phase === "headline").forEach(st => applyStep(g, st, "headline"))
	g.deferred.political = (g.deferred.political || []).concat((alt.ops || []).filter(s => s.phase === "political"))
	log(g, "拒绝条约：改用地图印卡《布哈林的选择》，世界大战状态标记翻到「布哈林面」")
}

/* [5.2] 红圈事件（#8 / #27）触发时推进世界大战状态标记（R027 / R099「无论选择…照常执行」）。
 * 标记起始在「俄国在一战」格（R015，C-15 面）。四格 2×2 印刷轨（0.3.12 数字化）：
 *   左上 俄国参与一战（起始）→ 右上 俄国继续一战（拒绝条约·翻布哈林 C-30 面）
 *   左下 俄国退出一战（接受条约·C-15 面）→ 右下 德国投降（#27·C-15 面）
 * 分支：#8 接受 → RU_EXIT（左下）；#8 拒绝 → BUKHARIN（右上，C-30）；#27 → GERMANY_CAPITULATES（右下）。
 * 两者都离开起始格，即「无论选择都照常推进」。版图坐标见 data.BOARD.slots.WAR_*。 */

/* ---------------- 终局结算 [9.1.1] / [9.1.2] / [9.2.1] / [9.2.2] ----------------
 * 0.3.19：以前终局只写「胜利 / 失败 + 一句话」，规则书 [9.x] 的四张等级表没落地。
 * 现在 finish() 一律带 kind，结算成 {kind, kindZh, score, unit, rating, basis, items}：
 *   · 政治胜利 [9.1.1]：战线格值（未激活额外 +1）+ 移除战线 +6（波罗的 Germany 面除外）
 *                       + 可用资源格标记 ×2 + 牌组未加入（黑夜&黎明 +9 / 仅黎明 +5，不叠加）
 *   · 政治失败 [9.1.2]：弃牌堆张数
 *   · 军事胜利 [9.2.1]：同政治胜利前三项 + 政治等级标记所在格数值
 *   · 军事失败 [9.2.2]：不在弃牌堆中的张数（含未进入游戏的卡）
 *   · 投降：规则书未定义计分，只记结果，不硬套等级表。
 * 等级表读数来自 tables.js（10_表格数据/game_tables.csv），与「菜单 → 表格参考」同一数据源。 */
const FINAL_KIND_ZH = {
	political_win: "政治胜利", military_win: "军事胜利",
	political_loss: "政治失败", military_loss: "军事失败", concede: "投降",
}
function totalCards() {
	return ["白昼", "黑夜", "黎明"].reduce((n, k) => n + ((data.DECKS[k] || []).length), 0)
}
function levelOf(rows, n) {
	const r = (rows || []).filter(x => n >= x.min && n <= x.max)[0]
	return r ? r.zh : null
}
/* 「当前在可用资源格的标记」= 已取得的重建标记（g.res）+ 储备攻势 + 政治法令 */
function resourceMarkers(g) {
	return Object.keys(g.res).filter(k => g.res[k]).length + (g.reserve || 0) + (g.decree || 0)
}
function winScoreItems(g, kind) {
	const items = []
	let total = 0
	const push = function (label, v) { items.push({ label: label, v: v }); total += v }
	data.FRONTS.forEach(function (f) {
		const st = g.front[f.id]
		if (!st || st.removed) return
		const sp = spaceOf(f.id, st.order)
		const val = sp ? sp.value : 0
		push(f.zh + "：" + (sp ? sp.name : "—") + "（印 " + val + "）", val)
		if (!st.active) push(f.zh + "未激活", 1)
	})
	Object.keys(g.front).forEach(function (id) {
		const st = g.front[id]
		if (!st.removed) return
		/* [9.1.1]/[9.2.1] 例外：波罗的战线（Germany 面）被移除没有分数 */
		if (id === "BALTIC" && normUnit(st.unit) === "GERMANY") {
			items.push({ label: frontZH(id) + "已移除（Germany 面，无分）", v: 0 })
			return
		}
		push(frontZH(id) + "已移除", 6)
	})
	const m = resourceMarkers(g)
	if (m) push("可用资源格标记 ×" + m + "（每个 +2）", m * 2)
	if (kind === "military_win") push("政治等级标记在第 " + g.political + " 格", g.political)
	if (kind === "political_win") {
		if (!g.deckAdded["黑夜"] && !g.deckAdded["黎明"]) push("黑夜、黎明牌均未加入游戏", 9)
		else if (!g.deckAdded["黎明"]) push("黎明牌未加入游戏", 5)
	}
	return { items: items, total: total }
}
function finalOf(g, kind) {
	const k = FINAL_KIND_ZH[kind] ? kind : "concede"
	const f = { schema: "full", kind: k, kindZh: FINAL_KIND_ZH[k], score: null, unit: "", rating: null, basis: "", items: [] }
	if (k === "political_loss") {
		const n = g.discard.length
		f.score = n; f.unit = "张"
		f.rating = levelOf(TABLES.POL_LOSE_LV, n)
		f.basis = "[9.1.2] 弃牌堆中的卡牌数量（即已使用过的卡牌）"
		f.items = [{ label: "弃牌堆（已使用）", v: n }]
	} else if (k === "military_loss") {
		const all = totalCards()
		const n = Math.max(0, all - g.discard.length)
		f.score = n; f.unit = "张"
		f.rating = levelOf(TABLES.MIL_LOSE_LV, n)
		f.basis = "[9.2.2] 没有在弃牌堆中的卡牌数量（含未进入游戏的卡牌）"
		f.items = [{ label: "全部 " + all + " 张 − 弃牌堆 " + g.discard.length + " 张", v: n }]
	} else if (k === "concede") {
		f.basis = "玩家主动投降；规则书 [9.0]–[9.2] 只对政治 / 军事胜负规定计分"
	} else {
		const s = winScoreItems(g, k)
		f.score = s.total; f.unit = "VP"
		f.rating = levelOf(k === "political_win" ? TABLES.POL_WIN_LV : TABLES.MIL_WIN_LV, s.total)
		f.basis = k === "political_win" ? "[9.1.1] 政治胜利计分" : "[9.2.1] 军事胜利计分"
		f.items = s.items
	}
	return f
}

/* ---------------- 终局 ---------------- */
function finish(g, result, message, kind) {
	g.state = "game_over"; g.active = "None"
	g.result = result; g.victory = message
	g.final = finalOf(g, kind)
	log(g, message)
	if (g.final.score != null) {
		log(g, "　结算 · " + g.final.kindZh + " " + g.final.score + " " + g.final.unit +
			(g.final.rating ? " · " + g.final.rating : ""))
	} else log(g, "　结算 · " + g.final.kindZh + "（无计分）")
	return g
}
/* [9.1.3] C3i 版可选规则「政治等级 10 获胜」（R078：只改政治胜利阈值，
 * 不改变协约国畏缩 [7.4.2] 等其它规则）。用户 2026-11-16 裁决：默认关闭，
 * 回到规则书标准 [9.1] 的 9 胜；只有创建页显式选 pol10="on" 才启用 10 胜。
 * 未带该字段（旧存档 / 回放）按标准 9 处理——按用户裁决不做兼容深水区。 */
function polWin(g) {
	return (g && g.options && g.options.pol10 === "on")
		? data.RULES.political_win_c3i : data.RULES.political_win
}
/* 0.12.17 S4 · G54（用户 2026-11-15 反馈「10 胜局的雅西会议没办法从 9 到 10」）：
 * [9.1.3] C3i 可选规则把政治胜利阈值 9 → 10，政治轨仍是 0–10；但 POLITICAL_TRACK
 * 把 9 记为「革命胜利！」(resist=null)、10 记为可选规则格。原实现三处直接查表取
 * resist，于是 10 胜局到达 9 时：政治行动 / 卡 #30「雅西会议」的重复掷骰循环 /
 * view.resist 全部命中「无抵抗值」→ 按钮置灰、循环一次不掷，9→10 永远走不到。
 * 修法不新增任何数值：C3i 局在 9 格沿用 8 格已有明文抵抗值（5）；
 * 标准 VPG 局（pol10=off）行为完全不变（9 仍是终局格）。
 * 9 格在 C3i 下的独立抵抗值中文规则书未见明文 → 标「推定，待核」，待用户核对。 */
function politicalResist(g, lvl) {
	const row = data.POLITICAL_TRACK.filter(function (x) { return x.level === lvl })[0]
	if (row && row.resist !== null) return row.resist
	if (lvl === data.RULES.political_win && polWin(g) === data.RULES.political_win_c3i) {
		const prev = data.POLITICAL_TRACK.filter(function (x) { return x.level === lvl - 1 })[0]
		return (prev && prev.resist !== null) ? prev.resist : null
	}
	return null
}
function checkEnd(g) {
	if (g.state === "game_over") return true
	if (g.political <= data.RULES.political_lose) { finish(g, "失败", "政治等级归零：苏维埃政权崩溃（政治失败）", "political_loss"); return true }
	if (g.political >= polWin(g)) { finish(g, ROLE, "政治等级到 " + polWin(g) + "：政治胜利！", "political_win"); return true }
	for (const id in g.front) {
		const f = g.front[id]
		if (!f.removed && f.order > maxOrder(id)) { finish(g, "失败", frontZH(id) + "战线攻入莫斯科：军事失败", "military_loss"); return true }
	}
	return false
}

/* ---------------- 牌堆（0.3.4：随机抽取；0.10.4：按 [5.2] 合并） ----------------
 * 开局只有白昼 15 张成堆（[3.0] 第 6 步，黑夜/黎明「放到一边备用」）。
 * #8 / #27 触发 ADD_DECK 时，把**牌库剩余的卡牌**与新加入的牌组一起洗混形成新牌库
 * （[5.2]），旧堆清空 —— 所以抽牌不是「白昼打完才打黑夜」那种分段队列。
 * 抽牌按种子随机，随机源只用 rand(g)，保证同一 seed 可复现、平台 JSON 往返不丢状态。 */
function takeCard(g, pile) {
	let at = Math.floor(rand(g) * pile.length)
	/* 契卡刚洗回的那张不要下一抽立刻又出现（P-038 的原意，随机抽取下靠标记实现） */
	const avoid = g.chekaReturned
	if (avoid && pile.length > 1) {
		for (let n = 0; n < 8 && pile[at] === avoid; n++) at = Math.floor(rand(g) * pile.length)
		if (pile[at] === avoid) {
			const k = pile.findIndex(x => x !== avoid)
			if (k >= 0) at = k
		}
	}
	g.chekaReturned = null
	return pile.splice(at, 1)[0]
}
function drawCard(g) {
	const order = ["白昼", "黑夜", "黎明"]
	for (let i = 0; i < order.length; i++) {
		const k = order[i]
		if (g.decks[k] && g.decks[k].length) {
			const id = takeCard(g, g.decks[k])
			g.current = id
			g.cardRoll = null      // 新卡重新掷骰（#41 / #52 共用一次骰点）
			g.pile = k
			/* 0.10.4：加入新牌组时旧堆会并入（[5.2]），此后「牌堆归属」≠「卡面时代」
			 * （黑夜堆里可能还混着没抽完的白昼牌）。g.epoch 取**卡面印刷的时代**，供日志 /
			 * 界面显示；g.pile 记它在哪个抽牌堆里，契卡洗回按 pile（[7.5.1]「放回牌库」）。 */
			const cd = card(g, id)
			g.epoch = (cd && cd.epoch) ? cd.epoch : k
			g.drawn.push(id)
			g.deckAdded[k] = true
			// [7.5.5] 新时代的卡牌加入牌库 → 共产党员颠覆活动标记放回重建红军表
			if (!g.epochUsed[k]) {
				g.epochUsed[k] = true
				if (has(g, "SUBV")) {
					delete g.res.SUBV
					log(g, "新时代「" + k + "」的卡牌加入牌库：共产党员颠覆活动标记放回重建红军表（[7.5.5]）")
				}
			}
			return id
		}
	}
	g.current = null
	if (!g.noDeckEnd) { g.noDeckEnd = true; finish(g, ROLE, "牌堆用光：军事胜利！", "military_win") }
	return null
}

/* 0.3.14：抽牌时把「卡面效果」整段写进日志。以前只写卡名与 AP，玩家要自己
 * 翻卡面才知道这张卡干什么；#41 / #52 这类靠牌面骰点结算的更是完全看不见。 */
function logDrawn(g) {
	if (!g.current) return
	const c = card(g, g.current)
	log(g, "第 " + g.turn + " 回合 · 抽到 [" + g.epoch + "] " + c.no + "《" + c.name + "》AP" + (c.ap_raw || "—"))
	/* 0.10.3：条件行动点的卡（#22 邓斯特部队）在抽牌时就写明实际会发几点。
	 * 头条阶段的行动条显示的是**上回合余量**（常为 0），玩家容易误读成「这张卡没给」。 */
	const base = cardBaseAp(g, c)
	log(g, "　· 本卡行动点：" + base +
		(c.id === "26" ? (g.worldWar === "GERMANY_CAPITULATES" ? "（“德国投降”已激活 → 3）" : "（“德国投降”未激活 → 1）") : ""))
	if (c.advance && c.advance.raw) log(g, "　· " + c.advance.raw)
	if (c.effect) log(g, "　卡面效果：" + c.effect)
}

/* ---------------- [7.5.1] 契卡 ----------------
 * 「将任意 1 张抽出的卡牌放回牌库，并免费获得 2 点行动点数。然后重新洗牌。
 *   该卡牌视为未使用过，所以你之后还会再次遇见它。最后把契卡标记放回重建表。」
 * 单人局里最自然的落点就是「刚抽到卡、还没结算」这一刻 —— 每回合抽牌后问一次。
 * 洗回后本回合不再补抽（用户 2026-11-07 09:2x 裁决）：这回合就只有契卡给的 2 点行动点。 */
function maybeCheka(g) {
	if (!has(g, "CHEKA") || g.pending || g.state === "game_over" || !g.current) return
	const c = card(g, g.current)
	setPending(g, "cheka", "契卡：把刚抽到的《" + c.name + "》洗回牌库，换 2 点行动点？", [
		{ key: "yes", zh: "使用契卡：《" + c.name + "》洗回「" + (g.pile || g.epoch) + "」牌堆并重洗（之后还会再遇见），本回合 +2 行动点、本回合不再抽新卡；契卡标记放回重建表" },
		{ key: "no", zh: "留着契卡，照常结算《" + c.name + "》" },
	])
}
function useCheka(g) {
	const back = g.current, ep = g.pile || g.epoch
	const c = card(g, back)
	g.decks[ep].push(back)
	shuffle(g, g.decks[ep])
	// 「之后还会再次遇见它」：0.3.4 起抽牌是随机的，不能靠「压到队尾」避开，
	// 改为记一次 chekaReturned，让 takeCard() 在下一次抽牌时跳过这张（P-038）
	g.chekaReturned = back
	delete g.res.CHEKA
	g.apExtra += 2
	g.current = null
	log(g, "契卡生效：《" + c.name + "》洗回「" + ep + "」牌堆并重洗（之后还会再见），本回合行动点 +2；本回合无事件卡；契卡标记放回重建红军表")
}

/* ---------------- 条件 ---------------- */
/* 已实现：front_at / deck_not_in_game / card_active（只认 #8、#49 两个已知标记） */
function condOK(g, cond) {
	if (!cond) return true
	if (cond.deck_not_in_game) {
		const k = cond.deck_not_in_game === "DAWN" ? "黎明" : cond.deck_not_in_game === "DARKNESS" ? "黑夜" : null
		if (k && g.deckAdded[k]) return false
	}
	if (cond.front_at) {
		const fa = cond.front_at, f = g.front[fa.front]
		if (!f) return false
		// 彼得格勒＝芬兰/波罗共用末格（印「1」）[6.3.2]；莫斯科＝末格之外 [6.4]
		if (fa.cell === "PETROGRAD") return f.order >= maxOrder(fa.front)
		if (fa.cell === "MOSCOW") return f.order > maxOrder(fa.front)
		const sp = spaceOf(fa.front, f.order)
		return !!(sp && sp.id === fa.cell)
	}
	if (cond.card_active) {
		const k = String(cond.card_active)
		if (k === "10") { log(g, "#8 布列斯特条约" + (g.treaty === "accept" ? "已生效" : "未生效（拒绝或未翻开）")); return g.treaty === "accept" }
		if (k === "49") { log(g, "《布哈林的选择》" + (g.treaty === "reject" ? "已生效" : "未生效")); return g.treaty === "reject" }
		log(g, "[TODO] 条件 card_active=" + k + " 未实装")
		return false
	}
	return true
}

/* ---------------- opcode 分派 ---------------- */
function applyStep(g, st, phase) {
	if (!condOK(g, st.condition)) { log(g, "条件不满足，跳过：" + (st.text || st.op)); return }
	const op = st.op
	switch (op) {
		case "NO_RESTRICTION":
			log(g, "本阶段行动不受限制（可自由发起攻势）")
			return
		case "ACTION_RESTRICTION":
			/* 0.10.9：存 unit_hint，使 forbidden() 只在战线当前面别匹配时才禁（如霍夫曼攻势只禁德国面的波罗的） */
			g.restrict.push({ turn: g.turn, phase: phase, forbid: st.forbid || null, all: !!st.forbid_all_attack, kind: st.kind || null, unit_hint: st.unit_hint || null })
			log(g, "【限制】" + restrictionText(st) + "（本回合）")
			return
		case "DRM_DELTA":
			g.mods.push({ turn: g.turn, target: st.target, fronts: st.fronts || null, per_front: st.per_front || null,
				delta: st.delta, duration: st.duration || "turn", until: st.until_event || null })
			log(g, "【DRM】" + drmText(st))
			return
		case "POLITICAL_LEVEL_DELTA":
			shiftPolitical(g, st.delta || 0, st.text || "")
			return
		case "ACTIVATE_FRONT": {
			const f = g.front[st.front]; if (!f) return
			log(g, frontZH(st.front) + "战线" + (f.active ? "本来就是激活状态" : "激活"))
			f.active = true
			return
		}
		case "DEACTIVATE_FRONT": {
			const f = g.front[st.front]; if (!f) return
			log(g, frontZH(st.front) + "战线" + (f.active ? "转为未激活" : "本来就是未激活状态"))
			f.active = false
			return
		}
		case "KEEP_FRONT_STATE": {
			const f = g.front[st.front]; if (!f) return
			const on = st.state === "active"
			log(g, frontZH(st.front) + "战线保持" + (on ? "激活" : "未激活") + "（不因本卡翻面）")
			f.active = on
			return
		}
		case "REPLACE_FRONT": {
			const f = g.front[st.front]; if (!f) return
			f.unit = st.to_unit
			const k = normUnit(st.to_unit)
			if (data.UNIT_COMBAT[k]) f.combat = data.UNIT_COMBAT[k]
			/* 换上的面若根本没有「未激活」形态，就必须是激活的。
			 * 反例（0.3.18 修）：#8 接受条约先把德国面休眠，#27 再换尤登尼奇面时
			 * 沿用了「未激活」——规则明写 Yudenich 面入局即激活、永不未激活，
			 * 且原版素材没有未激活的尤登尼奇算子，版图会退化成红底文字牌。 */
			const forceActive = st.keep_activation === false || !hasInactiveFace(st.front, st.to_unit)
			if (forceActive) f.active = true
			log(g, frontZH(st.front) + "战线换上" + unitZH(st.to_unit) + "算子（战力 " + f.combat + "，" + (f.active ? "激活" : "未激活") + "）")
			return
		}
		case "ADD_DECK": {
			const k = st.deck === "DARKNESS" ? "黑夜" : st.deck === "DAWN" ? "黎明" : null
			if (!k) return
			if (!g.deckAdded[k]) {
				/* 之前「先放在一边」的卡（#41 无政府主义大起义）此时一起洗进来 */
				const held = (g.heldForDeck && g.heldForDeck[k]) ? g.heldForDeck[k].slice() : []
				/* [5.2]「将牌库剩余的卡牌与新加入的卡牌洗混，形成新牌库」。
				 * 0.10.4 修：旧实现只建新堆、不并旧堆，drawCard 又按 白昼→黑夜→黎明 取第一个
				 * 非空堆 → 白昼 15 张全抽完才轮到黑夜（同理黑夜全完才轮到黎明），难度曲线整体后移。
				 * 现在把此前各时代的剩余牌 carry 出来、清空旧堆，与新牌一起洗混。 */
				const ORDER = ["白昼", "黑夜", "黎明"]
				const ki = ORDER.indexOf(k)
				const carry = []
				ORDER.forEach((e, i) => {
					if (i < ki && g.decks[e] && g.decks[e].length) {
						carry.push(...g.decks[e])
						g.decks[e] = []
					}
				})
				g.decks[k] = shuffle(g, data.DECKS[k].slice().concat(held, carry))
				if (held.length) g.heldForDeck[k] = []
				g.deckAdded[k] = true
				log(g, "「" + k + "」牌组加入抽牌堆（" + data.DECKS[k].length + " 张" +
					(held.length ? "，另加先前放回的 " + held.length + " 张" : "") +
					(carry.length ? "，并与牌库剩余的 " + carry.length + " 张洗混" : "") + "）")
			} else {
				log(g, "「" + k + "」牌组已在游戏中，无需重复加入")
			}
			return
		}
		case "SHUFFLE_SELF_INTO_DECK": {
			const k = st.deck === "DAWN" ? "黎明" : st.deck === "DARKNESS" ? "黑夜" : "白昼"
			const id = g.current
			if (!id) return
			g.selfShuffled = true
			if (!g.deckAdded[k]) {
				/* 牌组还没进游戏：不能直接塞进空数组，否则整副牌（含本卡）以后再也进不来。
				 * 放到 g.heldForDeck，等 ADD_DECK 建牌堆时一起洗入。 */
				if (!g.heldForDeck) g.heldForDeck = {}
				if (!g.heldForDeck[k]) g.heldForDeck[k] = []
				if (g.heldForDeck[k].indexOf(id) < 0) g.heldForDeck[k].push(id)
				log(g, "本卡先放在一边：「" + k + "」牌组加入游戏时一并洗入（之后会再次出现）")
				return
			}
			g.decks[k].push(id)
			shuffle(g, g.decks[k])
			log(g, "本卡洗回「" + k + "」牌堆（之后会再次出现）")
			return
		}
		case "PLACE_MARKER":
			g.markers[st.marker] = st.location || true
			log(g, "放置标记：" + st.marker)
			return
		case "REMOVE_MARKER":
			delete g.markers[st.marker]
			log(g, "移除标记：" + st.marker)
			return
		case "GAIN_AP":
			g.ap += st.amount || 0
			log(g, "获得 " + (st.amount || 0) + " 点行动点 → " + g.ap)
			return
		case "SPEND_AP":
			g.ap = Math.max(0, g.ap - (st.amount || 0))
			log(g, "消耗 " + (st.amount || 0) + " 点行动点 → " + g.ap)
			return
		case "ADVANCE_FRONT":
			// 白军阶段的推进走队列，好让黄金储备在致命那一次前拦一下
			if (phase === "white_move") {
				if (!g.whiteQueue) g.whiteQueue = []
				g.whiteQueue.push({ op: "move", id: st.front, dir: 1, steps: st.steps || 1, from: "op" })
				runWhite(g)
				return
			}
			moveFront(g, st.front, 1, st.steps || 1)
			return
		case "RETREAT_FRONT":
			moveFront(g, st.front, -1, st.steps || 1)
			return
		case "ROLL_POLITICAL_TABLE":
			rollDissent(g)
			return
		case "ROLL_POLITICAL_LEVEL":
			rollPoliticalLevel(g, st)
			return
		case "REMOVE_FRONT_ROLL":
			// 「可以在本回合被移除」＝可选，问过再动（[10.1] / [10.1.3]）
			if (st.optional) {
				setPending(g, "remove_front", "撤退：" + frontZH(st.front) + "战线可以在本回合被移除（[10.1.3]），是否尝试？", [
					{ key: "yes", zh: "尝试移除（在最大数值格直接移除，否则掷骰 < 格值）", step: st },
					{ key: "no", zh: "不移除", step: st },
				])
			} else removeFrontRoll(g, st)
			return
		case "CONDITIONAL": {
			/* #52 极端天气：牌面一次掷骰同时决定「谁推进」和「禁打谁」。白军阶段
			 * 已经掷过就沿用（cardDieRoll 缓存），不再单独掷第二次。 */
			const pre = (g.cardRoll && g.cardRoll.id === g.current) ? g.cardRoll.roll : null
			const r = pre == null ? d6(g) : pre
			const br = (st.branches || []).filter(b => (b.roll || []).indexOf(r) >= 0)[0]
			log(g, (pre == null ? "掷骰 " : "沿用本卡同一次掷骰 ") + r + " → " +
				(br ? "分支 " + br.roll.join("/") + (br.text ? "：" + br.text : "") : "无对应分支"))
			if (!br) return
			const sub = Object.assign({}, br); delete sub.roll
			applyStep(g, sub, phase)
			return
		}
		case "CHOICE": {
			const cNow = g.current ? card(g, g.current) : null
			const cardAp = cNow && typeof cNow.ap === "number" ? cNow.ap : 0
			const opts = (st.options || []).map((o, i) => {
				let zh = o.zh || o.text || o.op || ("选项 " + (i + 1))
				let dis = false, keep = false
				// 卡 #46 的「2 行动点」就是本卡自带的行动点（卡面 = 2 点 or 要塞），不是额外加成
				if (o.gain_ap) {
					if (Number(o.gain_ap) === cardAp) { zh = "保留本卡的 " + o.gain_ap + " 点行动点（不强化）"; keep = true }
					else zh = "获得 " + o.gain_ap + " 点行动点"
				}
				if (o.op === "PLACE_MARKER" && o.marker === "FORTRESS") {
					if (petrogradTaken(g)) { dis = true; zh = "强化彼得格勒（已被占领，不可选）" }
					else if (g.ap < 2) { dis = true; zh = "强化彼得格勒（行动点不足 2）" }
					else zh = "放弃 2 点行动点，在彼得格勒放置要塞标记"
				}
				return { key: "o" + i, zh: zh, disabled: dis, keep: keep, step: o }
			})
			setPending(g, "choice", (st.text || "卡牌给出两个选项") + "（[10.2]）", opts)
			return
		}
		case "LOOP_STEPS":
			g.moscowLoop = true
			log(g, "循环生效：" + (st.steps || []).join("、") + "（失败则重复前两步）")
			return
		case "LOSE_GAME":
			checkEnd(g)
			if (g.state !== "game_over") log(g, "南方战线尚未抵达莫斯科，暂不判负（[10.2] #40）")
			return
		case "SPECIAL_EVENT":
			specialEvent(g, st)
			return
		case "CHECK_LOSE": {
			// #47 高尔察克拒绝合作：政见分歧阶段若波罗的仍在彼得格勒，本回合必须赶出，否则直接输
			const fa = st.condition && st.condition.front_at
			if (fa && condOK(g, st.condition)) {
				const f = g.front[fa.front]
				const nm = (spaceOf(fa.front, f.order) || {}).name || "彼得格勒"
				finish(g, "失败", frontZH(fa.front) + "战线本回合已抵达" + nm + "且未被赶出，按卡牌要求直接失败", "military_loss")
			} else if (fa) {
				log(g, frontZH(fa.front) + "未抵达彼得格勒，无需判定（本卡 CHECK_LOSE）")
			}
			return
		}
		default:
			log(g, "[TODO] 未实现 op：" + op)
			return
	}
}

function applyOps(g, phase) {
	if (g.pending) return
	if (!g.current) return
	const c = card(g, g.current)
	if (!c) return
	// #8：头条阶段先做条约抉择，本阶段不结算卡面（效果在政见分歧阶段）
	if (c.id === "10" && phase === "headline" && !g.treaty) {
		pendingTreaty(g); return
	}
	// #8 拒绝条约：整张卡改用地图印卡 #49 的结算（[10.2] #8 / P-030②）
	if (c.id === "10" && g.treaty === "reject") {
		const dq = g.deferred[phase] || []
		g.deferred[phase] = []
		dq.forEach(st => { if (!g.pending) applyStep(g, st, phase) })
		return
	}
	if (extraPhase(g, c, phase)) return
	phaseOf(c.ops || [], phase, c.id).forEach(st => { if (!g.pending) applyStep(g, st, phase) })
	const dq = g.deferred[phase]
	if (dq && dq.length) { g.deferred[phase] = []; dq.forEach(st => { if (!g.pending) applyStep(g, st, phase) }) }
}

/* 规则层补充：数据里的 effect_args 表达不了的 [10.2] 效果。
 * 返回 true = 本卡该阶段的 data ops 全部由这里接管（如 #40 的整段循环）。 */
function extraPhase(g, c, phase) {
	const id = c.id
	if (id === "38") {                        // #40 目标：莫斯科（R104）
		if (phase === "white_move") moscowStart(g)
		return true
	}
	if (id === "28" && phase === "headline") { // #27 德国投降矣：推进世界大战状态标记
		g.worldWar = "GERMANY_CAPITULATES"
		log(g, "世界大战状态标记推进到「德国投降」，黎明牌组加入（[5.2] / [10.2] #27）")
	}
	/* #53 高尔察克被俘（row_id 35）/ #57 克里米亚孤岛（row_id 47）的「战线换面」不实现。
	 * 用户 2026-11-08 裁决：算子不存在，就当不用换。依据三条——
	 *   ① 规则书 [10.2] 自述「这两面的战斗值都是一样的，所以在游戏中并无效果，仅仅是为了表现历史」；
	 *   ② 原版素材 43 张贴图 = 28 枚物理算子的正反面，本来就没有 Semyonov / Wrangel 面，
	 *      硬换只会让版图上出现一枚「素材里不存在的算子」；
	 *   ③ 卡面文本也没写换面（#53 只有「进攻东线 +1」，#57 只有「撤退可移除 / 进攻波兰和南线 -1」）。
	 * 两卡的实际效果由 data.js 的 effect_args 负责，与这里无关。
	 * board.js 的 tileIdOf 保留「未知 unit 退回初始面」的兜底，仅为兼容 0.6.0/0.6.1 的旧存档。 */
	if (id === "39") {                          // #32 法国军队占领敖德萨：两条「进攻南线时」的效果挂起，
		if (phase === "soviet_action") {        // 不能按阶段开头直接结算（否则南线每回合白退一格）
			g.southPenalty = true
			g.mods.push({ turn: g.turn, target: "rebuild", delta: 1, duration: "turn" })
			log(g, "本回合进攻南方：正常花 1 点行动点即自动成功、南线后撤 1 格；重建红军 +1DRM")
			return true
		}
	}
	return false
}

/* [10.2] 特殊事件入口 */
function specialEvent(g, st) {
	const no = Number(st.event_no)
	g.events.push({ card: g.current, no: no, phase: g.phase })
	if (no === 21) { czarEvent(g); return }
	if (no === 40) { moscowStart(g); return }
	log(g, "触发特殊事件 #" + no + "（[10.2]）：本卡无额外结算")
}

/* #21 沙皇的命运（R101）：东方在「4」「5」格→处决；在「1」「2」「3」格→白军解救 */
function czarEvent(g) {
	const f = g.front.EASTERN
	if (!f || f.removed) { log(g, "东方战线已移除，#21 沙皇判定跳过（[10.1.3] 特例）"); return }
	const sp = spaceOf("EASTERN", f.order)
	const v = sp ? sp.value : 9
	if (v >= 4) {
		g.mods.push({ turn: g.turn, target: "attack", fronts: null, delta: 1, duration: "turn", except_reserve: true })
		log(g, "东方战线在「" + v + "」格：沙皇一家被处决 → 本回合所有苏维埃攻势 +1DRM（储备攻势除外）")
	} else {
		g.markers.CZAR_LIBERATED = true
		log(g, "东方战线在「" + v + "」格：沙皇被白军解救 → 放置「沙皇获得自由」标记，此后所有苏维埃攻势 -1DRM（储备攻势除外）")
	}
}

/* #40 目标：莫斯科（R104）——南线每个白军阶段推进 1 格并给 1 点行动点 */
function moscowStart(g) {
	const f = g.front.SOUTHERN
	if (!f || f.removed) {
		g.apExtra += 1
		log(g, "南方战线已移除：不再推进，仅获得 1 点行动点（[10.2] #40）")
		return
	}
	g.moscowLoop = true
	g.moscowCount = 1
	moveFront(g, "SOUTHERN", 1, 1)
	g.apExtra += 1
	log(g, "『目标：莫斯科』生效：南线每回合推进 1 格并给 1 点行动点，直到你把它打退（当前累计 +" + g.apExtra + "）")
}
function moscowTick(g) {
	if (!g.moscowLoop) return
	const f = g.front.SOUTHERN
	if (!f || f.removed) { g.moscowLoop = false; log(g, "南方战线已移除，『目标：莫斯科』结束"); return }
	g.moscowCount += 1
	moveFront(g, "SOUTHERN", 1, 1)
	g.apExtra += 1
	log(g, "『目标：莫斯科』持续：南线再推进 1 格，行动点 +1（累计 +" + g.apExtra + "）")
}

function shiftPolitical(g, delta, why) {
	const before = g.political
	g.political = Math.max(0, Math.min(polWin(g), g.political + delta))
	log(g, "政治等级 " + before + " → " + g.political + (delta > 0 ? "（+" + delta + "）" : "（" + delta + "）") + (why ? "：" + why : ""))
	checkEnd(g)
}

function moveFront(g, id, dir, steps) {
	const f = g.front[id]
	if (!f || f.removed) return
	if (!f.active) { log(g, frontZH(id) + "战线未激活，不移动（[6.1]）"); return }
	if (dir > 0 && id === "ALLIED" && g.political >= 7) {
		log(g, "政治等级 ≥7，协约国战线畏缩，本回合不推进（[7.4.2] / [10.1]）")
		return
	}
	for (let i = 0; i < steps; i++) {
		const next = f.order + dir
		if (dir < 0) {
			if (f.order <= 1) { log(g, frontZH(id) + "已在起始格，无法后撤（[6.2]）"); break }
			f.order = Math.max(1, f.order - 1)
			log(g, frontZH(id) + "后撤 1 格 → 第 " + f.order + " 格")
		} else {
			if (next > maxOrder(id)) { f.order = maxOrder(id) + 1; log(g, frontZH(id) + "推进至莫斯科"); break }
			// #46 强化彼得格勒：芬兰/波罗的不能直接推进到彼得格勒，须掷骰 < 战斗值
			if (next === maxOrder(id) && (id === "FINLAND" || id === "BALTIC") && g.markers.FORTRESS) {
				const r = d6(g)
				if (r >= (f.combat || 0)) {
					log(g, "彼得格勒已强化：推进掷骰 " + r + " ≥ 战斗值 " + f.combat + "，战线留在「" + (spaceOf(id, f.order) || {}).value + "」格（[10.2] #46）")
					break
				}
				log(g, "彼得格勒已强化：推进掷骰 " + r + " < 战斗值 " + f.combat + "，允许推进（[10.2] #46）")
			}
			f.order = next
			const sp = spaceOf(id, f.order)
			log(g, frontZH(id) + "推进 1 格 → " + (sp ? sp.name + "（" + sp.value + "）" : "第 " + f.order + " 格"))
			if (sp && sp.crisis) {
				// [6.3.2] 彼得格勒已被占领：另一条战线已在同名格时不重复扣
				let already = false
				for (const other in g.front) {
					if (other === id) continue
					const of = g.front[other]
					if (of.removed) continue
					const osp = spaceOf(other, of.order)
					if (osp && osp.name === sp.name) already = true
				}
				if (already) log(g, sp.name + "已被另一条战线占领，不扣政治等级（[6.3.2]）")
				else shiftPolitical(g, -1, "政治危机格「" + sp.name + "」[6.3]")
			}
		}
	}
}

/* ---------------- 政见分歧表 [8.0] ---------------- */
function dissentDRM(g) {
	const c = g.current ? card(g, g.current) : null
	const no = c ? Number(c.no) : null
	let drm = 0, why = []
	if (no !== null && SPECIAL_DISSENT_CARD_NO.indexOf(no) >= 0) {
		if (g.ap > 0) { drm += g.ap; why.push("未使用行动点 " + g.ap) }
	} else if (no === 41) {
		why.push("#41 马赫诺不适用 7.6 DRM")
	}
	// [7.5.6] 共产国际不得用于政见分歧
	return { drm: drm, why: why, special: no !== null && SPECIAL_DISSENT_CARD_NO.indexOf(no) >= 0 }
}

function rollDissent(g) {
	if (g.state === "game_over") return
	const d = dissentDRM(g)
	const base = d6(g)
	const roll = base + d.drm
	const row = trow("DISSENT", roll)
	log(g, "政见分歧掷骰：" + base + (d.drm ? " DRM+" + d.drm + "（" + d.why.join("，") + "）" : (d.why.length ? "（" + d.why.join("，") + "）" : "")) + " = " + roll +
		" → " + (row ? row.zh : "（表外）") + "（[8.0]" + (d.special ? "，7.6 特殊政见分歧行动" : "") + "）")
	if (!row) return
	if (row.key === "POL_MINUS_1") shiftPolitical(g, -1, "政见分歧表")
	else if (row.key === "POL_PLUS_1") shiftPolitical(g, 1, "政见分歧表")
	else if (row.key === "POL_PLUS_2") shiftPolitical(g, 2, "政见分歧表")
	else log(g, "政见分歧无修正")
}

/* [7.4] 政治等级掷骰（卡 #30/#25 的「直到失败或获胜」循环） */
function rollPoliticalLevel(g, st) {
	// [7.1] 政治等级 DRM 永远不超过 +1；#30 卡面也写明「不可叠加」
	const drm = Math.min(1, (st.drm || 0) + (has(g, "COMINTERN") ? 1 : 0))
	if (drm !== (st.drm || 0) + (has(g, "COMINTERN") ? 1 : 0)) log(g, "政治等级 DRM 上限 +1（[7.1]），共产国际不再叠加")
	for (let i = 0; i < 20; i++) {
		/* G54：C3i「政治 10 获胜」局在 9 格沿用 8 格抵抗值，详见 politicalResist() */
		const resist = politicalResist(g, g.political)
		if (resist == null) { log(g, "政治等级 " + g.political + " 无抵抗值，停止掷骰"); return }
		const base = d6(g)
		const roll = base + drm
		log(g, "政治等级掷骰：" + base + (drm ? " DRM+" + drm : "") + " = " + roll + " vs 抵抗值 " + resist)
		if (roll <= resist) { log(g, "掷骰失败，循环结束（[7.4]）"); return }
		shiftPolitical(g, 1, "政治等级掷骰成功")
		if (g.state === "game_over") return
	}
}

/* ---------------- 战线移除 [10.1.3] ---------------- */
function removeFrontRoll(g, st) {
	const f = g.front[st.front]
	if (!f || f.removed) return
	/* 0.10.9：[10.1] 战线在激活前不可被移除（冰上行军/东线/协约国/南线/波兰撤退卡的 REMOVE_FRONT_ROLL
	 * 只应作用于已激活战线）。未激活战线直接跳过，避免「还没开打就被移出棋盘」。 */
	if (!f.active) { log(g, frontZH(st.front) + " 尚未激活，不可被移除（[10.1]）"); return }
	if (g.front["BALTIC"] === f && f.unit && /Germany/.test(f.unit)) { log(g, "波罗的战线（Germany 面）永不移除（[10.1]）"); return }
	// 「轨道最大数值格」按**印在格上的数值**算（= 战线被赶回的最深一格，order 最小那格），不是 order 最大
	const maxV = data.BOARD.spaces.filter(s => s.track === st.front).reduce((m, s) => Math.max(m, s.value), 0)
	const sp = spaceOf(st.front, f.order)
	const v = sp ? sp.value : f.order
	if (v >= maxV) {
		f.removed = true
		log(g, frontZH(st.front) + "已在轨道最大数值格（" + (sp ? sp.name : "?") + " " + v + "），直接移除（[10.1.3]）")
		return
	}
	const r = d6(g)
	if (r < v) { f.removed = true; log(g, frontZH(st.front) + "移除掷骰 " + r + " < 格值 " + v + " → 移除（[10.1.3]）") }
	else log(g, frontZH(st.front) + "移除掷骰 " + r + " ≥ 格值 " + v + " → 保留（[10.1.3]）")
}

/* ---------------- DRM 与三个掷骰 ---------------- */
/* isReserve / noDrm：储备攻势与政治法令「卡牌的其他限制和DRM 不适用」（[7.7]） */
function drmOf(g, target, front, isReserve) {
	let n = 0
	if (!isReserve) g.mods.forEach(m => {
		if (m.target !== target) return
		if (m.per_front) { if (m.per_front[front]) n += m.per_front[front]; return }
		if (!m.fronts || m.fronts.indexOf(front) >= 0) n += m.delta
	})
	if (target === "attack") {
		if (g.markers.CZAR_LIBERATED && !isReserve) n -= 1        // [10.2] #21 沙皇获得自由（储备攻势除外）
		if (g.markers.CZECH_LEGION && front === "EASTERN" && !isReserve) n -= 1  // [9] #09 捷克军团叛乱（储备攻势除外；标记存在即生效，【42】帆船移除即终止）
		if (g.tankFront && front === g.tankFront) n += 1          // [7.5.2] 红色坦克军
		if (has(g, "TRAIN") && g.trainArmed && !isReserve) n += 1  // [7.5.3] 装甲列车（只限非储备攻势）
	} else if (target === "political") {
		if (has(g, "COMINTERN")) n += 1                            // [7.5.6] 共产国际（不用政见分歧）
		if (n > 1) n = 1                                           // [7.1] 政治等级 DRM 永远不会超过 +1
	}
	return n
}

function spend(g, n) {
	if (g.ap < n) { log(g, "行动点不足（需要 " + n + "，现有 " + g.ap + "）"); return false }
	g.ap -= n
	return true
}

function forbidden(g, front) {
	/* 0.10.9：forbid 列表只禁「当前面别与 unit_hint 匹配」的战线；unit_hint 为空（未指定面别）时按旧逻辑全禁。
	 * 例：霍夫曼攻势 forbid:[BALTIC] unit_hint:GERMANY → 波罗的换面为非德国后不再被禁。 */
	const fu = g.front[front]
	return g.restrict.some(r => r.turn === g.turn && (r.all || (r.forbid && r.forbid.indexOf(front) >= 0 && (!r.unit_hint || (fu && normUnit(fu.unit) === normUnit(r.unit_hint))))))
}

/* 军事经验 [7.5.4]：攻势掷骰后再掷 1 次（无修正），1–2 无效果 / 3–4 +1 / 5–6 +2 */
function expBonus(g) {
	if (!has(g, "EXP")) return 0
	const r = d6(g)
	const b = r <= 2 ? 0 : r <= 4 ? 1 : 2
	log(g, "军事经验掷骰 " + r + " → 攻势 DRM +" + b)
	return b
}

/* [7.5.7]B 帝国黄金储备：任意掷骰结果出来后重掷 1 次。
 * 只挂在「攻势 / 政治行动 / 重建红军」三处（都是玩家最在意的成败判定），
 * 掷表、战线移除掷骰不提供 —— 见 05 P-039。 */
function askReroll(g, kind, label, ctx) {
	if (!has(g, "GOLD") || g.pending) return false
	g.goldReroll = { kind: kind, label: label, ctx: ctx }
	setPending(g, "gold_reroll", "帝国黄金储备：是否重掷「" + label + "」？（当前 " + ctx.roll + "）", [
		{ key: "reroll", zh: "重掷这次掷骰（黄金储备标记移出游戏）" },
		{ key: "keep", zh: "保留这个结果" },
	])
	return true
}

function attack(g, front, free, noRestrict, isReserve) {
	const f = g.front[front]
	if (!f || f.removed) { log(g, "[无效] 没有这条战线"); return false }
	if (!f.active) { log(g, frontZH(front) + "战线未激活，不能进攻（[6.1]）"); return false }
	/* 0.3.15：战线已在轨道底部（order 1 = 起始格，离莫斯科最远那端），攻势成功也
	 * 无法再后撤（[6.2]）。以前仍扣 1 行动点并掷骰 → 白花行动点（用户反馈），
	 * 这里直接拦下：不扣 AP、不掷骰、不消耗储备标记。 */
	if (f.order <= 1) {
		log(g, frontZH(front) + "战线已在轨道底部（起始格），无法再后撤，进攻只会白费行动点，已阻止（[6.2]）")
		return false
	}
	if (!noRestrict && forbidden(g, front)) { log(g, "本回合不允许对" + frontZH(front) + "发动攻势"); return false }
	/* 0.12.35 用户裁决：#32 法国军队占领敖德萨的「进攻南线时」不额外扣行动点，
	 * 只付正常进攻的 1 点（免费的储备攻势仍不花点），并且自动成功。
	 * g.southPenalty 保留为该回合「南线攻势自动成功」的触发旗标，回合末清除。 */
	if (!free && !spend(g, 1)) return false
	if (front === "SOUTHERN" && g.southPenalty) {
		/* 卡面「南线后撤 1 格」是无条件结果 = 进攻自动成功（用户裁决）。不掷骰，
		 * 直接按成功结算；装甲列车 / 坦克军的掷骰 DRM 不消耗，黄金储备重掷不触发。 */
		log(g, "法国军队占领敖德萨：南线攻势自动成功（不掷骰），南线后撤 1 格")
		return attackSettle(g, { front: "SOUTHERN", drm: 0, exp: 0, base: 0, roll: 99, cv: f.combat })
	}
	const usedTrain = has(g, "TRAIN") && g.trainArmed && !isReserve
	const drm = drmOf(g, "attack", front, isReserve)
	const exp = has(g, "EXP") ? expBonus(g) : 0
	if (usedTrain) g.trainArmed = false
	const base = d6(g)
	const ctx = { front: front, drm: drm, exp: exp, base: base, roll: base + drm + exp, cv: f.combat }
	log(g, "进攻" + frontZH(front) + "：" + base + (drm ? " DRM" + (drm > 0 ? "+" : "") + drm : "") +
		(exp ? " 经验+" + exp : "") + " = " + ctx.roll + " vs 战斗值 " + ctx.cv)
	// 失败才问重掷（成功时没有「结果不是你想要的」）
	if (ctx.roll <= ctx.cv && askReroll(g, "attack", "进攻" + frontZH(front), ctx)) return false
	return attackSettle(g, ctx)
}

function attackSettle(g, ctx) {
	const front = ctx.front, roll = ctx.roll, cv = ctx.cv
	// [10.2] #51 寇松线：对位于「3」格的波兰战线发起的所有攻势（不论成败）→ 政治危机
	if (front === "POLAND" && g.markers.KURZON_LINE) {
		const psp = spaceOf("POLAND", g.front.POLAND.order)
		if (psp && psp.value === 3) shiftPolitical(g, -1, "越过寇松线发动攻势（[6.3] / [10.2] #51）")
		if (g.state === "game_over") return false
	}
	if (roll <= cv) {
		log(g, "攻势失败（掷骰 ≤ 战斗值），无效果（[7.3]）")
		// #32 法国军队占领敖德萨的「南线后撤 1 格」走自动成功分支（见 attack），不在这里
		// [10.2] #40：失败要「重复以上两个步骤」= 南线再推进 1 格 + **立即**获得 1 点行动点。
		// 0.10.3 修：以前用 apExtra += 1，那是下回合才发放的额度，当回合 AP 已花光 →
		// 玩家第一下没打动就无点可用、循环卡死（用户反馈）。
		if (g.moscowLoop && front === "SOUTHERN") {
			moveFront(g, "SOUTHERN", 1, 1)
			g.ap += 1
			log(g, "『目标：莫斯科』：攻势失败 → 南线再推进 1 格，立即获得 1 点行动点 → " + g.ap)
		}
		checkEnd(g)
		return false
	}
	log(g, "攻势成功：战线后撤 1 格")
	moveFront(g, front, -1, 1)
	if (g.moscowLoop && front === "SOUTHERN") {
		g.moscowLoop = false
		log(g, "南线被击退，『目标：莫斯科』循环结束（[10.2] #40）")
	}
	checkEnd(g)
	return true
}

function politicalAction(g, free, noDrm) {
	/* G54：C3i「政治 10 获胜」局 9 格不再是终局格，详见 politicalResist() */
	const resist = politicalResist(g, g.political)
	if (resist == null) { log(g, "当前政治等级 " + g.political + " 无法再做政治行动"); return }
	if (!free && !spend(g, 1)) return
	const drm = noDrm ? 0 : drmOf(g, "political", null)
	const base = d6(g)
	const ctx = { drm: drm, base: base, roll: base + drm, resist: resist }
	log(g, "政治行动：掷骰 " + base + (drm ? " DRM+" + drm : "") + " = " + ctx.roll + " vs 抵抗值 " + ctx.resist)
	if (ctx.roll <= ctx.resist && askReroll(g, "political", "政治行动", ctx)) return
	politicalSettle(g, ctx)
}

function politicalSettle(g, ctx) {
	if (ctx.roll <= ctx.resist) { log(g, "政治行动失败（掷骰 ≤ 抵抗值）（[7.4]）"); checkEnd(g); return }
	shiftPolitical(g, 1, "政治行动成功")
}

function rebuild(g, free, noDrm) {
	if (!free && !spend(g, 1)) return
	const drm = noDrm ? 0 : drmOf(g, "rebuild", null)
	const base = d6(g)
	const ctx = { drm: drm, base: base, roll: base + drm }
	log(g, "重建红军：掷骰 " + base + (drm ? " DRM+" + drm : "") + " = " + ctx.roll + "（≥6 成功）")
	if (ctx.roll < 6 && askReroll(g, "rebuild", "重建红军", ctx)) return
	rebuildSettle(g, ctx)
}

function rebuildSettle(g, ctx) {
	if (ctx.roll < 6) { log(g, "重建失败，无效果（[7.5]）"); return }
	const r2 = d6(g)
	const row = trow("REORG", r2)
	log(g, "重建成功，第二次掷骰 " + r2 + " → " + (row ? row.zh : "（表外）") + "（[7.5]）")
	if (!row || row.key === "GOLD") { log(g, "直接取得黄金储备（[7.5]）"); gainMark(g, "GOLD"); return }
	gainMark(g, row.key)
}

/* [7.5] 对应标记已获得 → 改取黄金储备；黄金储备也有 → 一无所获 */
function gainMark(g, key) {
	if (!has(g, key)) { g.res[key] = true; log(g, "获得标记：" + MARK_ZH[key] + "（放入可用资源格）"); return }
	if (!has(g, "GOLD")) { g.res.GOLD = true; log(g, MARK_ZH[key] + "已有，改取帝国黄金储备"); return }
	log(g, MARK_ZH[key] + "与帝国黄金储备均已拥有：一无所获")
}

/* ---------------- [7.7] 一次性行动 ---------------- */
function useReserve(g, front) {
	if (g.reserve <= 0) { log(g, "没有储备攻势标记了"); return }
	const f = g.front[front]
	if (!f || f.removed) { log(g, "[无效] 没有这条战线（未消耗标记）"); return }
	if (!f.active) { log(g, frontZH(front) + "未激活，不能进攻（未消耗标记）"); return }
	if (forbidden(g, front)) { log(g, "本回合卡牌禁止对该战线发动攻势（储备攻势也不能用，[7.7]）"); return }
	/* 0.3.15：底部（order 1）同样打不动，先于扣标记拦截（未消耗储备攻势） */
	if (f.order <= 1) { log(g, frontZH(front) + "战线已在轨道底部（起始格），储备攻势也无法后撤（未消耗标记）"); return }
	g.reserve -= 1
	log(g, "使用储备攻势标记（剩余 " + g.reserve + "）")
	attack(g, front, true, false, true)
}

function useDecree(g, what) {
	if (g.decree <= 0) { log(g, "没有政治法令标记了"); return }
	g.decree -= 1
	log(g, "使用政治法令标记（剩余 " + g.decree + "）：" + (what === "rebuild" ? "重建红军" : "政治行动") + "，不受卡牌限制与 DRM")
	if (what === "rebuild") rebuild(g, true, true)
	else politicalAction(g, true, true)
}

/* ---------------- 白军阶段：计划队列（K-06） ----------------
 * 白军阶段是一串自动推进。为了能在「会用掉黄金储备」的那一次推进前停下来问玩家，
 * 先把本阶段的推进列成队列再逐条执行；待决打断时队列留在 g.whiteQueue，
 * 回答完 runWhite() 从断点续跑（moveFront 不幂等，绝不能重放整段）。 */
function whitePlan(g) {
	const c = card(g, g.current)
	const q = []
	if (g.moscowLoop) q.push({ op: "moscow" })
	if (c && c.id !== "38") {
		const adv = c.advance || {}
		const baseSteps = adv.steps || 1
		/* 2026-11-11（用户裁决·执行卡1）：per-front 推进格数。默认回落整卡 adv.steps，
		 * 旧存档/旧快照无 frontSteps 时自然回落旧行为（整卡同格数），不主动改写。
		 * 例：印刷号 #60「波兰人发起反攻」= 波兰 2 格、东线/南线各 1 格。 */
		const stepsFor = id => (adv.frontSteps && adv.frontSteps[id] != null) ? adv.frontSteps[id] : baseSteps
		const dice = ADVANCE_DICE[c.id]
		if (dice) {
			/* 牌面写「掷骰」的卡：#41 / #52。骰点同时决定推进与（#52）进攻限制，
			 * 所以整张卡只掷一次 —— 存在 g.cardRoll，CONDITIONAL 复用同一结果。 */
			const r = cardDieRoll(g)
			const br = dice.branches.filter(b => b.roll.indexOf(r) >= 0)[0]
			log(g, "【白军阶段】本卡掷骰 " + r + " → " + (br ? br.zh : "无对应分支"))
			if (br) {
				;(br.push || []).forEach(id => q.push({ op: "move", id: id, dir: 1, steps: stepsFor(id), from: "card" }))
				;(br.pull || []).forEach(id => q.push({ op: "move", id: id, dir: -1, steps: stepsFor(id), from: "card" }))
			}
		} else {
			;(c.advance.push || []).forEach(id => q.push({ op: "move", id: id, dir: 1, steps: stepsFor(id), from: "card" }))
			;(c.advance.pull || []).forEach(id => q.push({ op: "move", id: id, dir: -1, steps: stepsFor(id), from: "card" }))
		}
	}
	return q
}

/* 本卡的骰点只掷一次（#52 的推进与禁攻共用）。
 * 抽新牌时 drawCard() 会把 g.cardRoll 清空，所以不会串到下一张卡。 */
function cardDieRoll(g) {
	if (g.cardRoll && g.cardRoll.id === g.current) return g.cardRoll.roll
	const r = d6(g)
	g.cardRoll = { id: g.current, roll: r }
	return r
}

/* 这次推进会造成的后果：moscow＝攻入莫斯科（直接失败）/ crisis＝进危机格（政治 -1）/ null＝无所谓 */
function goldWhy(g, it) {
	if (!it || it.dir <= 0) return null
	const f = g.front[it.id]
	if (!f || f.removed || !f.active) return null
	const next = f.order + 1
	if (next > maxOrder(it.id)) return "moscow"
	const sp = spaceOf(it.id, next)
	if (sp && sp.crisis) return "crisis"
	return null
}

function whiteForecast(g, q) {
	if (!q.length) { log(g, "【白军阶段】本卡不推进任何战线"); return }
	/* 用户裁决：普通推进不预告（紧随其后的 moveFront 已有真实推进行），
	 * 只有【致命】/【政治危机】预警才值得提前提示，避免日志重复刷屏。 */
	const warns = []
	q.forEach(it => {
		if (it.op === "moscow") return
		const f = g.front[it.id]
		if (!f || f.removed || !f.active) return
		const why = goldWhy(g, it)
		if (why !== "moscow" && why !== "crisis") return
		const dir = it.dir > 0 ? "推进" : "后撤"
		const tgt = spaceOf(it.id, f.order + it.dir)
		warns.push(frontZH(it.id) + dir + (tgt ? "至 " + tgt.name + "（" + tgt.value + "）" : (it.dir > 0 ? "至莫斯科" : "（已在起始格）")) +
			(why === "moscow" ? "【致命】" : "【政治危机】"))
	})
	if (warns.length) log(g, "【白军阶段】预计：" + warns.join("；"))
}

function runWhite(g) {
	const q = g.whiteQueue || []
	g.whiteQueue = q
	while (q.length) {
		if (g.pending || g.state === "game_over") return
		const it = q[0]
		if (it.op === "moscow") { q.shift(); moscowTick(g); continue }
		const why = goldWhy(g, it)
		// 卡面文字里的强制推进（from="op"）只在会攻入莫斯科时才拦，免得打断整段 op 结算
		const worth = why && has(g, "GOLD") && (it.from !== "op" || why === "moscow")
		if (worth && (g.goldAsked || 0) < GOLD_ASK_MAX) {
			g.goldAsked = (g.goldAsked || 0) + 1
			g.goldCtx = it
			setPending(g, "gold_block", "帝国黄金储备：是否阻止「" + frontZH(it.id) + "」这次推进？", [
				{ key: "block", zh: "阻止推进（黄金储备移出游戏）" + (why === "moscow" ? "——否则该战线攻入莫斯科、直接失败" : "——否则进入政治危机格，政治等级 -1") },
				{ key: "allow", zh: "放行这次推进" },
			])
			return
		}
		q.shift()
		moveFront(g, it.id, it.dir, it.steps)
	}
	g.whiteQueue = null
}

/* 卡牌基础行动点：基础值取 c.ap；个别卡的行动点随局面变化（如 #22 邓斯特部队：
 * 「德国投降」已激活时 3 点，否则 1 点），在此统一计算，保证苏维埃行动阶段开场即正确显示。 */
function cardBaseAp(g, c) {
	if (!c) return 0
	if (c.id === "26") return g.worldWar === "GERMANY_CAPITULATES" ? 3 : 1
	return typeof c.ap === "number" ? c.ap : 0
}

/* ---------------- 回合阶段 ---------------- */
function enterPhase(g, phase) {
	g.phase = phase
	log(g, "—— " + PHASE_ZH[phase] + " ——")
	if (phase === "headline") {
		g.restrict = []          // 卡牌限制按回合累计（头条阶段写入，政见分歧阶段失效）
		applyOps(g, "headline")
		maybeAskSubv(g)          // [7.5.5] 有颠覆活动标记时，卡牌一翻出来就问要不要颠倒阶段
	} else if (phase === "white_move") {
		// 防御性守卫：白军阶段每回合只执行一次。颠倒阶段（swapPhases）一旦在中途被置位，
		// 回合序可能把 white_move 再次排入 soviet_action 之后，这里拦截重复进入，避免双白军移动。
		if (g.whiteMoved) { g.phase = "white_move"; return }
		g.whiteMoved = true
		// #40 的推进由规则层整段接管（见 extraPhase / moscowTick），whitePlan 不重复推
		g.goldAsked = 0
		g.whiteQueue = whitePlan(g)   // 掷骰分支的卡在这里掷骰并写日志（cardDieRoll）
		whiteForecast(g, g.whiteQueue)
		runWhite(g)
		if (!g.pending) applyOps(g, "white_move")
		} else if (phase === "soviet_action") {
			const c = card(g, g.current)
			g.ap = cardBaseAp(g, c) + g.apExtra
		g.trainArmed = false
		log(g, "行动点 " + g.ap + "（本卡" + (c ? c.ap_raw : "—") + (g.apExtra ? "，额外 +" + g.apExtra : "") + "）")
		applyOps(g, "soviet_action")
	} else if (phase === "political") {
		applyOps(g, "political")
	}
	checkEnd(g)
}

function nextPhase(g) {
	if (g.state === "game_over") return
	if (g.pending) {
		if (g.pendingWarn !== g.pending.prompt) { log(g, "请先用 resolve_choice 回答待决（" + g.pending.prompt + "）"); g.pendingWarn = g.pending.prompt }
		return
	}
	g.pendingWarn = null
	const order = orderOfTurn(g)
	const i = order.indexOf(g.phase)
	if (i < 0 || i === order.length - 1) { endTurn(g); return }
	enterPhase(g, order[i + 1])
}

function endTurn(g) {
	log(g, "======== 第 " + g.turn + " 回合结束 ========")
	g.turn += 1
	g.mods = g.mods.filter(m => m.duration !== "turn")
	g.swapPhases = false
	g.subvAsked = false
	g.whiteMoved = false
	g.trainArmed = false
	g.apExtra = 0
	g.southPenalty = false
	g.deferred = {}
	g.goldAsked = 0
	g.goldCtx = null
	g.goldReroll = null
	g.whiteQueue = null
	// 结算完的卡进弃牌堆；卡 #41 自己洗回牌堆的不算
	if (g.current && !g.selfShuffled) g.discard.push(g.current)
	g.selfShuffled = false
	if (g.state === "game_over") return
	drawCard(g)
	logDrawn(g)
	maybeCheka(g)
	enterPhase(g, "headline")
}

/* ---------------- view.actions 倒排（SD 专属） ---------------- */
/* 平台协议：`view.actions` 必须是对象 `{verb: 1 | [合法参数]}`（不是数组）。
 * `common/client.js` 的 `send_action(verb, noun)` 会先校验 `view.actions[verb]` 里
 * 是否含 noun，再发 `["action", [verb, noun, cookie]]`。写成数组会让所有按钮失效。 */
function viewActions(g, fronts) {
	/* 0.3.6：撤销是规则层 verb，必须出现在 view.actions 里平台 send_action 才放行 */
	if (g.state === "game_over") return canUndo(g) ? { undo: 1 } : null
	if (g.pending) {
		const keys = g.pending.options.filter(o => !o.disabled).map(o => o.key)
		const p = keys.length ? { resolve_choice: keys } : {}
		if (canUndo(g)) p.undo = 1
		return Object.keys(p).length ? p : null
	}
	/* 0.10.9：被本回合禁止（forbidden）的战线不再出现在攻势下拉，实现「事前就禁止」而非事后日志拦截 */
	const live = fronts.filter(f => f.active && !f.removed && !forbidden(g, f.id)).map(f => f.id)
	const a = { next_phase: 1, concede: 1 }
	if (canUndo(g)) a.undo = 1
	/* [7.5.5] 共产党员颠覆活动：颠倒阶段顺序必须在「白军移动前」即头条阶段宣布，
	 * 否则白军本回合已移动过、颠倒既达不到「先行动再白军」的本意，又会把回合
	 * 重排回 white_move 触发双白军移动。故只放在 headline 暴露。 */
	if (g.phase === "headline") a.use_subv = 1
	if (g.phase === "soviet_action") {
		a.attack = live.slice()
		a.political_action = 1
		a.rebuild = 1
		a.use_reserve = live.slice()
		a.use_decree = ["political", "rebuild"]
		a.use_train = 1
		a.use_tank = live.slice()
		// 空数组的 verb 会被平台当成「有这个动作但参数不合法」，直接去掉更干净
		if (!a.attack.length) { delete a.attack; delete a.use_reserve; delete a.use_tank }
	}
	return a
}

/* ---------------- 对外接口 ---------------- */
api.scenario_list = data.SCENARIOS
api.roles = function (scenario, options) { return [ROLE] }
api.setup = function (seed, scenario, options) {
	const g = {
		seed: (seed === undefined ? 1 : seed) >>> 0,
		scenario: scenario || "soviet-dawn",
		options: Object.assign({}, options || {}),
		roles: [ROLE],
		log: [], undo: [],
		state: "turn", active: ROLE,
		turn: 1, phase: "headline",
		political: data.RULES.political_start,
		ap: 0, current: null, epoch: null, pile: null,
		decks: { 白昼: [], 黑夜: [], 黎明: [] },
		deckAdded: { 白昼: true, 黑夜: false, 黎明: false },
		heldForDeck: {}, cardRoll: null,
		discard: [], drawn: [], chekaReturned: null, markers: {}, mods: [], restrict: [], events: [],
		res: {}, reserve: data.RULES.reserve_offensive, decree: data.RULES.political_decree,
		tankFront: null, trainArmed: false, swapPhases: false, subvAsked: false, subvMute: false, whiteMoved: false,
		pending: null, apExtra: 0, treaty: null, worldWar: "俄国在一战", deferred: {},
		moscowLoop: false, moscowCount: 0, selfShuffled: false, southPenalty: false,
		epochUsed: {}, goldAsked: 0, goldCtx: null, goldReroll: null, whiteQueue: null,
		front: {}, result: null, victory: null, final: null,
	}
	g.decks["白昼"] = shuffle(g, data.DECKS["白昼"].slice())
	data.FRONTS.forEach(f => {
		g.front[f.id] = { order: f.start_order, active: f.active, unit: f.unit, combat: f.combat, removed: false }
	})
	log(g, "开局：政治等级 " + g.political + "；白昼牌堆 15 张；东方在第 5 格、南方/波罗的/芬兰/波兰/协约国在第 4 格")
	log(g, "可用资源格：储备攻势 " + g.reserve + "、政治法令 " + g.decree)
	drawCard(g)
	logDrawn(g)
	maybeCheka(g)
	enterPhase(g, "headline")
	return g
}
api.action = function (state, player, action, arg) {
	const g = state
	/* 0.3.6：撤销放在终局 / 权限闸门之前 —— 单人局允许撤销「投降 / 致命一步」 */
	if (action === "undo") { doUndo(g, player); return g }
	if (g.state === "game_over") return g
	if (player !== g.active && player !== "Observer") {
		log(g, "[忽略] " + player + " 不是当前行动者")
		return g
	}
	if (typeof arg === "string" && /^\d+$/.test(arg)) arg = Number(arg)
	/* 快照必须在整个 action 进入之前取：resolve_choice 会触发非幂等续跑链 */
	if (UNDOABLE.indexOf(action) >= 0) pushUndo(g, player)
	switch (action) {
		case "resolve_choice":
			resolvePending(g, String(arg || ""))
			return g
		case "next_phase":
			nextPhase(g)
			return g
		case "end_turn":
			while (g.state !== "game_over" && !g.pending && g.phase !== "political") nextPhase(g)
			if (g.state !== "game_over" && !g.pending) nextPhase(g)
			return g
		case "attack":
			attack(g, String(arg || ""), false, false)
			return g
		case "political_action":
			politicalAction(g, false)
			return g
		case "rebuild":
			rebuild(g, false)
			return g
		case "use_reserve":
			useReserve(g, String(arg || ""))
			return g
		case "use_decree":
			useDecree(g, String(arg || "political"))
			return g
		case "use_train":
			if (!has(g, "TRAIN")) { log(g, "没有装甲列车标记"); return g }
			if (g.trainArmed) { log(g, "装甲列车本回合已就绪，等待下一次攻势"); return g }
			if (g.trainUsedTurn === g.turn) { log(g, "装甲列车本回合已用过（[7.5.3] 每回合 1 次）"); return g }
			g.trainArmed = true; g.trainUsedTurn = g.turn
			log(g, "装甲列车就绪：下一次攻势 +1DRM")
			return g
		case "use_tank":
			if (!has(g, "TANK")) { log(g, "没有红色坦克军标记"); return g }
			if (!spend(g, 1)) return g
			g.tankFront = String(arg || "") || null
			log(g, "红色坦克军移至 " + (g.tankFront ? frontZH(g.tankFront) : "（未指定）") + " 战线：对该战线攻势 +1DRM")
			return g
		case "use_subv":
			if (!has(g, "SUBV")) { log(g, "没有共产党员颠覆活动标记"); return g }
			g.swapPhases = !g.swapPhases
			log(g, g.swapPhases ? "共产党员颠覆活动：本回合先行动阶段、再白军阶段（[7.5.5]）" : "取消阶段颠倒")
			return g
		case "concede":
			return finish(g, "失败", "玩家投降", "concede")
		default:
			log(g, "[未实现] 动作 " + action)
			return g
	}
}
api.view = function (state, player) {
	const g = state
	const c = g.current ? card(g, g.current) : null
	const fronts = data.FRONTS.map(f => {
		const st = g.front[f.id]
		const mx = maxOrder(f.id)
		const sp = spaceOf(f.id, st.order)
		/* 0.3.21：order 越过末格 = 攻入莫斯科（[6.4]/[9.2]）。以前这里 cellId 给 null，
		 * 前端按 id 找不到格子 → 算子直接从版图上消失（用户：「进入莫斯科的算子直接消失了」）。
		 * 现在落到坐标表的 CITY_MOSCOW（data.BOARD.moscow），判负画面也能看见是谁进的城。 */
		const overrun = !sp && st.order > mx
		return {
			id: f.id, zh: f.zh, unit: st.unit, combat: st.combat, active: !!st.active, order: st.order,
			removed: !!st.removed, value: sp ? sp.value : null,
			/* 0.10.9：yc = 该战线当前所在印刷格的版图 y 坐标，供攻势下拉按真实版面孔序排序/标注 */
			yc: sp ? (sp.center ? sp.center[1] : null) : (overrun ? -1 : null),
			cell: sp ? sp.name : (overrun ? "莫斯科" : ""),
			cellId: sp ? sp.id : (overrun ? "CITY_MOSCOW" : null),
			overrun: overrun, crisis: sp ? !!sp.crisis : false,
			maxOrder: mx,
		}
	})
	const res = Object.keys(g.res).filter(k => g.res[k])
	return {
		state: g.state, active: g.active, phase: g.phase, phaseZh: PHASE_ZH[g.phase] || "",
		turn: g.turn, political: g.political, politicalWin: polWin(g), ap: g.ap,
		epoch: g.epoch,
		card: c ? {
			id: c.id, no: c.no, name: c.name, ap: c.ap_raw, effect: c.effect, epoch: c.epoch,
			advance: (c.advance && c.advance.raw) || "",
			/* 0.3.14：当前事件牌的各阶段结算项，供「点击事件牌堆」弹窗展开 */
			steps: (c.ops || []).map(o => ({
				phase: (PHASE_FIX[c.id] && PHASE_FIX[c.id][String((c.ops || []).indexOf(o))]) || o.phase || "",
				text: o.text || o.op,
			})),
			roll: (g.cardRoll && g.cardRoll.id === g.current) ? g.cardRoll.roll : null,
		} : null,
		fronts: fronts,
		decks: { 白昼: g.decks["白昼"].length, 黑夜: g.decks["黑夜"].length, 黎明: g.decks["黎明"].length },
		discard: g.discard.length,
		drawn: (g.drawn || []).slice(),
		deckCards: { 白昼: g.decks["白昼"].slice(), 黑夜: g.decks["黑夜"].slice(), 黎明: g.decks["黎明"].slice() },
		discardCards: g.discard.slice(),
		markers: Object.keys(g.markers),
		markerAt: Object.assign({}, g.markers),   // 0.3.6：FORTRESS 的值是 "PETROGRAD"，供前端定位
		markerZh: Object.keys(g.markers).map(k => MARK_ZH[k] || k),
		undo: canUndo(g),                          // 0.3.6：撤销按钮可见性（不依赖 view.actions）
		res: res, resZh: res.map(k => MARK_ZH[k]),
		reserve: g.reserve, decree: g.decree,
		tankFront: g.tankFront, trainArmed: g.trainArmed, trainUsedTurn: g.trainUsedTurn, swapPhases: g.swapPhases,
		events: g.events.slice(),
		pending: g.pending ? {
			kind: g.pending.kind, prompt: g.pending.prompt,
			options: g.pending.options.map(o => ({ key: o.key, zh: o.zh, disabled: !!o.disabled })),
		} : null,
		treaty: g.treaty, worldWar: g.worldWar,
		moscowLoop: !!g.moscowLoop, moscowCount: g.moscowCount,
		fortress: !!g.markers.FORTRESS, czarLiberated: !!g.markers.CZAR_LIBERATED, kurzon: !!g.markers.KURZON_LINE,
		// K-06：契卡 / 黄金储备的状态位（标记本体仍在 res 里）+ 白军阶段剩余队列
		cheka: !!g.res.CHEKA, gold: !!g.res.GOLD,
		whiteQueue: (g.whiteQueue || []).map(it => it.op === "moscow" ? "目标：莫斯科" : (frontZH(it.id) + (it.dir > 0 ? "推进" : "后撤"))),
		/* G54：与 politicalAction / rollPoliticalLevel 同一口径，避免 UI 把 9 格显示成终局格 */
		resist: politicalResist(g, g.political),
		mods: g.mods.map(m => ({ target: m.target, fronts: m.fronts, per_front: m.per_front, delta: m.delta })),
		restrict: g.restrict.map(r => ({ forbid: r.forbid, all: r.all })),
		log: g.log,
		prompt: g.state === "game_over" ? (g.victory || "") : (g.pending ? g.pending.prompt : (PHASE_ZH[g.phase] || "")),
		actions: viewActions(g, fronts),
		result: g.result, victory: g.victory,
		/* 0.3.19：终局结算明细（政治/军事胜负的 VP 与等级、失败的张数与等级） */
		final: g.final || null,
	}
}
api.query = function (state, player, q) {
	if (q === "board") return data.BOARD
	if (q === "decks") return Object.keys(data.DECKS).map(k => ({ deck: k, count: data.DECKS[k].length }))
	if (q === "tables") return { dissent: TABLES.DISSENT, reorg: TABLES.REORG }
	return null
}
api.finish = function (g, result, message, kind) { return finish(g, result, message, kind) }
api.static_view = { board: data.BOARD, meta: data.META, markers: MARK_ZH }
api.dont_snap = function () { return false }

/* 仅本地原型与测试驱动用（平台不会调用）：需要「直接把某张卡放到某个阶段」时用 */
api.__debug = {
	applyOps: applyOps, applyStep: applyStep, enterPhase: enterPhase, moveFront: moveFront,
	runWhite: runWhite, whitePlan: whitePlan, maybeCheka: maybeCheka,
	/* [9.1.3]：不依赖掷骰即可验证政治胜利阈值 / clamp / 终局判定 */
	polWin: polWin, checkEnd: checkEnd, shiftPolitical: shiftPolitical,
}

return api
})
