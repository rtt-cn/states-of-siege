"use strict"
/* ============================================================================
 * 哈布斯堡的月蚀（Hapsburg Eclipse）· RTT 规则引擎 0.12.11
 *
 * 第五个 scenario（同模块变体，不新建模块目录）。数据源 he-data.js：
 *   cards_data.json（50 张卡，社区 xlsx 权威）/ board_coords.json（新地图实物 900x581）。
 * 规则依据 01_规则提取.md（规则书 v3.6 编号）：[3.0] 设置、[4.0] 8 阶段、[5.0] 三时段、
 *   [6.2] 离屏战斗、[6.3] 杂项战斗、[7.x] 移动/要塞/壕沟/电台/战略要地、
 *   [8.x] 民族忠诚、[9.x] 玩家行动、[10.0] 皇帝会战、[11.0] 国家意志、[12.0] 胜负、
 *   [13.0] 可选规则七条（0.12.1 实装；创建页 opt 多选，默认全关 = 核心规则）。
 *
 * 红线：未经用户确认的数值一律不臆造。弱面 BV / NIR 骰面 / Revolt 框文字 / 卡↔战斗绑定 /
 *   译名 / #38 Notes / #43 勘误 等全部登记在 D.NOTES（内部记录，不上玩家屏）。
 * 明确不实装：双人合战 [14.0]、卡面 headline 史实文字、贴图算子。
 *
 * UMD：CommonJS 走 module.exports（平台回放用 Function(module,exports,require,src) 加载），
 *   浏览器走 root.HE_RULES。规则层不依赖 window/document。
 * ========================================================================== */
;(function (root, factory) {
	if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./he-data.js"))
	else root.HE_RULES = factory(root.HE_DATA || {})
})(typeof globalThis !== "undefined" ? globalThis : this, function (D) {
const E = {}
const SC = "he"
const ROLE = "奥匈"
const UNDO_MAX = 60
const C = D.CONST
const FRONT_IDS = ["Polish", "Carpathian", "Romanian", "Balkan", "Italian"]
const THEATER_IDS = ["Western", "Naval", "Eastern"]
const NATS = D.NATION_ORDER
const PHASES = D.PHASES.map(function (p) { return p.id })
const PHASE_ZH = {}
D.PHASES.forEach(function (p) { PHASE_ZH[p.id] = { zh: p.zh, ref: p.ref } })

/* ---------------- 基础工具 ---------------- */
function log(g, s) { g.log.push(String(s)) }
function setPending(g, kind, prompt, options, extra) {
	g.pending = Object.assign({ kind: kind, prompt: prompt, options: options }, extra || {})
	log(g, "[待决] " + prompt)
	return g.pending
}
function clone(o) { return JSON.parse(JSON.stringify(o)) }
function cardOf(id) { return id == null ? null : D.CARDS[id - 1] || null }
function frontZh(id) { return (D.BOARD.fronts[id] || {}).zh || id }
function nationZh(k) { return D.NATION_ZH[k] || k }

/* ---------------- 可选规则 [13.0]（0.12.1） ----------------
 * 规则书 [13.0] 只列七条、未分条编号；13.1–13.7 为电子版自编，仅用于创建页与日志引用。
 * 创建页把勾选项合并为 options.opt（逗号分隔字符串，与 OS 同一套表单契约）。
 * 默认不勾 = 核心规则；快照/撤销含 opts，回放按 seed + options 重演一致。 */
function hasOpt(g, id) { return !!(g.opts && g.opts.indexOf(id) >= 0) }
/* [13.3] War Weariness handicap 与 [13.7] Fair Weather Friends 的忠诚骰 DRM。
 * 只作用于 [8.1] 忠诚检定与 [9.6] 提升尝试（不作用于 [10.0] 离屏战斗、不含 [8.2] Random 选族骰）。 */
function loyaltyDrm(g) {
	let d = 0
	const parts = []
	if (hasOpt(g, "13.3")) { d -= 1; parts.push("[13.3] -1") }
	if (hasOpt(g, "13.7")) {
		if (g.nw < -3) { d -= 1; parts.push("[13.7] NW" + g.nw + " < -3 → -1") }
		else if (g.nw > 3) { d += 1; parts.push("[13.7] NW" + g.nw + " > 3 → +1") }
	}
	return { d: d, txt: parts.join("；") }
}

/* LCG + 高位取骰（与 OS rngVer=2 同口径；低位奇偶交替会污染骰序） */
function rnd(g) { g.rng = (Math.imul(g.rng >>> 0, 1664525) + 1013904223) >>> 0; return g.rng }
function d6(g) { return 1 + Math.floor((rnd(g) / 4294967296) * 6) }
function shuffled(g, arr) {
	const a = arr.slice()
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor((rnd(g) / 4294967296) * (i + 1))
		const t = a[i]; a[i] = a[j]; a[j] = t
	}
	return a
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)) }

/* 撤销：整状态 JSON 快照（排除 undo/log，必含 seed/rng） */
function snapshot(g) {
	const o = {}
	Object.keys(g).forEach(function (k) { if (k !== "undo" && k !== "log") o[k] = clone(g[k]) })
	return o
}
function pushUndo(g) {
	g.undo.push({ snap: snapshot(g), logLen: g.log.length })
	if (g.undo.length > UNDO_MAX) g.undo.shift()
}
function canUndo(g) { return g.undo.length > 0 }
function doUndo(g) {
	const u = g.undo.pop()
	if (!u) { log(g, "[忽略] 没有可撤销的动作"); return }
	Object.keys(g).forEach(function (k) { if (k !== "undo" && k !== "log") delete g[k] })
	Object.assign(g, u.snap)
	g.log.length = u.logLen
	log(g, "已撤销一步")
}

function finish(g, result, message, kind) {
	if (g.state === "game_over") return g
	g.state = "game_over"
	g.result = result || "失败"
	g.victory = message || ""
	g.final = { schema: "survival", kind: kind || "", turn: g.turn, card: g.current }
	g.finalKind = kind || ""
	log(g, "======== 终局：" + g.result + (g.victory ? " · " + g.victory : "") + " ========")
	return g
}

/* ---------------- 初始设置 [3.0] ---------------- */
/* BV 变化后把单位名同步到该 BV 对应的那枚算子（贴图/日志按 f.unit 与 f.bv 选面）。
 * 弱面已由卡 #27 指定单位名，不再被覆盖。 */
function syncUnitByBv(f) {
	const cf = (D.BOARD.fronts || {})[f.id]
	const m = cf && cf.unitByBv
	if (m && !f.weak && m[String(f.bv)]) f.unit = m[String(f.bv)]
}
function makeFront(id) {
	const f = D.BOARD.fronts[id]
	return {
		id: id, zh: f.zh, bv: f.bv, bvMax: f.bvMax, max: f.max,
		inPlay: (id === "Polish" || id === "Carpathian"),
		pos: (id === "Polish" ? 5 : id === "Carpathian" ? 6 : null),
		unit: f.unit, weak: false, removed: false,
	}
}
E.setup = function (seed, scenario, options) {
	const s = (seed === undefined ? 1 : seed) >>> 0
	const o = Object.assign({}, options || {})
	/* 可选规则开关：接受 "13.1,13.6"（创建页表单字符串）与数组两种形态 */
	const optIds = Array.isArray(o.opt) ? o.opt
		: (typeof o.opt === "string" && o.opt.trim()) ? o.opt.trim().split(/[\s,;]+/) : []
	const validIds = (D.OPTIONAL || []).map(function (x) { return x.id })
	const opts = optIds.filter(function (x) { return validIds.indexOf(x) >= 0 })
	const historical = opts.indexOf("13.1") >= 0
	const piles = { "Morning": [], "Mid-Day": [], "Dusk": [] }
	D.CARDS.forEach(function (c) { piles[c.epoch].push(c.id) })
	const g = {
		seed: s, rng: (s ^ 0x9e3779b9) >>> 0, rngVer: 2,
		scenario: SC, options: o, roles: [ROLE], opts: opts,
		/* 2026-11-18：补 active —— 平台把 state.active 写进 games.active，大厅据此判 your_turn
		 * （黄卡）。HE 原来只有 state:"playing" 没有 active → 该列 NULL → 房间卡永不黄。 */
		state: "playing", active: ROLE, turn: 1, phase: "headline",
		warStatus: 0, epochUnlocked: { "Mid-Day": false, "Dusk": false },
		piles: piles, draw: [], discard: [], current: null,
		historical: historical,
		ap: 0, apMax: 0, reserveAp: 0, actionsUsed: 0,
		fronts: {}, fortress: { level: C.fortressStart },
		loyalty: { czech: C.loyalMax, croat: C.loyalMax, hungarian: C.loyalMax },
		/* P1-8：HE battles 为按结果分类的数组（victories/stalemates/defeats），与 CN 的计数对象异构；旧回放存档依赖该字段，保持原名不改。 */
		battles: { victories: [], stalemates: [], defeats: [] },
		theaters: {}, resources: { purchased: 0 },
		markers: {
			radio: 0, germanAid: 0, mackensen: 0, warWeariness: false,
			bulgarianEntry: false, bulgarianTrench: false, russianRetreat: false,
			kaiser: false, flightOverVienna: false,
		},
		flags: { treatySpa: false, przemyslLost: false, emergencyAid: 0 },
		kaiser: { phase: false, fought: [], results: {}, allDone: false },
		nw: C.nwStart, nwParts: null,
		drm: { offAll: 0, offFront: {}, noOffFront: [], noOffensive: false, allowStaff: false, noActions: false, kaiser: 0 },
		turnFlags: {}, loop48: null,
		pending: null, result: null, victory: null, final: null, finalKind: "", score: null,
		log: [], undo: [],
	}
	FRONT_IDS.forEach(function (id) { g.fronts[id] = makeFront(id) })
	THEATER_IDS.forEach(function (id) { g.theaters[id] = { resources: 0 } })
	if (historical) {
		/* [13.1] 历史顺序：50 张按编号升序组成队列，War Status 加牌节点不再洗入 */
		g.draw = D.CARDS.slice().sort(function (a, b) { return a.no - b.no }).map(function (c) { return c.id })
		log(g, "第 1 回合 · 头条阶段准备：[13.1] Historical Game —— 50 张按编号 #1→#50 顺序打出，不洗混")
	} else {
		g.draw = shuffled(g, piles["Morning"])
		log(g, "第 1 回合 · 头条阶段准备：Morning 15 张洗混（War Status = Mobilization）")
	}
	if (opts.length) {
		log(g, "可选规则 [13.0]：" + opts.map(function (id) {
			const x = (D.OPTIONAL || []).filter(function (r) { return r.id === id })[0]
			return id + " " + (x ? x.name : "")
		}).join("；"))
	} else log(g, "可选规则 [13.0]：全部关闭（核心规则局）")
	/* 2026-11-13 F01：开局日志不再把内部待核登记数报给玩家。 */
	beginTurn(g)
	return g
}

/* ---------------- 抽牌 / 时段 [5.0] ---------------- */
function advanceWarStatus(g, steps, toLevel) {
	const before = g.warStatus
	g.warStatus = (toLevel === undefined) ? clamp(before + steps, 0, 3) : Math.max(before, toLevel)
	if (g.warStatus === before) { log(g, "War Status 无变化（已是 " + D.WAR_STATUS[before] + "）"); return }
	log(g, "War Status：" + D.WAR_STATUS[before] + " → " + D.WAR_STATUS[g.warStatus])
	if (g.warStatus >= 1) unlockEpoch(g, "Mid-Day")
	if (g.warStatus >= 3) unlockEpoch(g, "Dusk")
}
function unlockEpoch(g, ep) {
	if (g.epochUnlocked[ep]) return
	g.epochUnlocked[ep] = true
	if (g.historical) {
		log(g, "[13.1] 历史顺序：War Status 达 " + ep + " 不洗入新卡，按编号顺延")
		return
	}
	const add = g.piles[ep] || []
	g.draw = shuffled(g, g.draw.concat(add))
	log(g, "加牌：" + ep + " " + add.length + " 张洗入 Draw Pile（当前 " + g.draw.length + " 张）")
}
function drawCard(g) {
	if (g.draw.length === 0) {
		log(g, "牌堆已空，按 [12.0] 撑过全部事件卡，进入终局计分")
		endGameVictory(g)
		return
	}
	const id = g.draw.shift()
	g.current = id
	g.discard.push(id)
	const c = cardOf(id)
	log(g, "第 " + g.turn + " 回合 · 头条：#" + c.no + " " + (c.nameZh || c.name) + "（" + c.epoch + (c.nameZh ? " · " + c.name : "") + "）")
}
function beginTurn(g) {
	g.phase = "headline"
	/* 0.12.17 S6 · G46：按中文 8 阶段表 [4.0] 补阶段分隔；条款号照抄 he-data.js PHASES[].ref，
	 * 不新造条款号。原有 event/movement/loyalty/kaiser/fortress/will 六条分隔日志保持不变。 */
	log(g, "—— 头条阶段 —— [4.0-1]")
	g.ap = 0; g.apMax = 0; g.reserveAp = 0; g.actionsUsed = 0
	g.drm = { offAll: 0, offFront: {}, noOffFront: [], noOffensive: false, allowStaff: false, noActions: false, kaiser: 0 }
	g.turnFlags = { mackensenFront: null, germanAidUsed: false, radioUsed: [], eot: [], lastOffensive: null, staffApUsed: 0 }
	g.loop48 = null
	drawCard(g)
}

/* ---------------- 战斗 [6.2] / [6.3] ---------------- */
function theaterBox(t) { return D.THEATER_OF[t] || t }
function battleDrm(g, battle, isKaiser) {
	let d = 0
	if (battle.resource) {
		const box = theaterBox(battle.theater)
		const n = (g.theaters[box] || {}).resources || 0
		d += Math.min(n, 2)
		if (n) log(g, "离屏战斗 DRM：" + box + " 盒 " + n + " 枚 Resources → +" + Math.min(n, 2))
	}
	if (g.markers.warWeariness) { d -= 1; log(g, "离屏战斗 DRM：War Weariness -1") }
	if (isKaiser && g.drm.kaiser) { d += g.drm.kaiser; log(g, "皇帝会战 DRM：卡面 +" + g.drm.kaiser) }
	if (battle.positional) {
		/* [6.3] Trentino：Italian 在 Udine(3) 之后（更靠维也纳，pos<3）每格 +1；
		   在 Udine 之前（pos>3）每格 -1。 */
		const f = g.fronts.Italian
		if (f.inPlay) {
			const delta = 3 - f.pos
			d += delta
			log(g, "特伦蒂诺地理修正：Italian 在 " + f.pos + " 格 → " + (delta >= 0 ? "+" : "") + delta + " DRM [6.3]")
		}
	}
	return d
}
function conductBattle(g, key, opt) {
	const b = D.BATTLES[key]
	if (!b) { log(g, "[提示] 本卡对应战斗未登记，请按实体卡手动结算"); return }
	const isKaiser = !!(opt && opt.kaiser)
	const roll = isKaiser ? (opt.roll || d6(g)) : d6(g)
	const drm = battleDrm(g, b, isKaiser)
	const total = roll + drm
	let box
	if (roll === 1 || total < b.bv) box = "defeats"
	else if (roll === 6 || total > b.bv) box = "victories"
	else box = "stalemates"
	g.battles[box].push(key + (isKaiser ? "(K" + opt.no + ")" : ""))
	log(g, "离屏战斗 " + b.zh + "（" + b.theater + " BV" + b.bv + "）：掷 " + roll +
		(drm ? " DRM " + (drm > 0 ? "+" : "") + drm + " = " + total : "") + " → " +
		({ victories: "Victory", stalemates: "Stalemate", defeats: "Defeat" }[box]) + " [6.2]")
	if (b.pending) log(g, "[提示] 本战 BV 以实体卡为准（当前取 BV" + b.bv + "）")
	if (isKaiser) {
		g.kaiser.results[opt.no] = box === "victories" ? "victory" : box === "stalemates" ? "stalemate" : "defeat"
		if (g.kaiser.fought.indexOf(opt.no) < 0) g.kaiser.fought.push(opt.no)
	}
	return box
}

/* ---------------- 战线移动 [7.0] ---------------- */
function cellOf(front, pos) {
	const cells = (D.BOARD.fronts[front] || {}).cells || []
	return cells.filter(function (c) { return c.pos === pos })[0] || null
}
function stepFront(g, id, dir, opts) {
	const f = g.fronts[id]
	if (!f || !f.inPlay || f.removed) return false
	const from = f.pos
	if (dir < 0) {
		/* 0.12.78 · [14.8] 双人合战：幸存方「巴尔干战线推进尝试」永久 −1 DRM。
		 * 单人局 g.drm.advDrm 恒为空（beginTurn 重置 drm 时不设此键），掷骰与日志与此前一致；
		 * 合战引擎在每次下发动作前把惩罚写进 g.drm.advDrm（见 heos-rules.js callSub）。 */
		const advDrm = (g.drm && g.drm.advDrm && g.drm.advDrm[id]) || 0
		/* Bulgarian Trench [7.4]：Balkan 5→4 需掷骰（阈值按 [7.5] Isonzo 同口径 < BV） */
		if (id === "Balkan" && g.markers.bulgarianTrench && from === 5 && !(opts && opts.ignoreTrench)) {
			const roll = d6(g), r = roll + advDrm
			const ok = r < f.bv
			log(g, "保加利亚壕沟 [7.4]：掷 " + roll + (advDrm ? " DRM " + advDrm + " = " + r : "") + " vs BV" + f.bv + " → " +
				(ok ? "可推进 Veles" : "被壕沟阻拦") + "（阈值按 [7.5] Isonzo 同口径）")
			if (!ok) return false
		}
		/* Isonzo [7.5]：Italian 3(Udine)→2(Gorizia) 需掷骰 < BV */
		if (id === "Italian" && from === 3 && !(opts && opts.ignoreRiver)) {
			const r = d6(g)
			const ok = r < f.bv
			log(g, "伊松佐河防线 [7.5]：掷 " + r + " vs BV" + f.bv + " → " + (ok ? "越过" : "止步"))
			if (!ok) return false
		}
		const to = from - 1
		if (to <= C.vienna) {
			f.pos = 0
			log(g, frontZh(id) + " 战线攻入 Vienna（0 格）[7.8]")
			viennaFalls(g)
			return true
		}
		f.pos = to
	} else {
		const to = Math.min(f.max, from + 1)   /* [7.2] 不得退过最高编号格 */
		if (to === from) { log(g, frontZh(id) + " 已在最高格，无法再后退 [7.2]"); return false }
		f.pos = to
	}
	const cell = cellOf(id, f.pos)
	log(g, frontZh(id) + " 战线 " + (dir < 0 ? "推进" : "后退") + "：" + from + " → " + f.pos +
		(cell ? " " + cell.name : ""))
	/* 壕沟移除条件：Balkan 越过 Veles(4) 且回合结束仍在其外 */
	if (id === "Balkan" && from === 4 && dir < 0) g.turnFlags.trenchCrossed = true
	return true
}
function viennaFalls(g) {
	const undrawn = g.historical ? g.draw.length
		: g.draw.length + (g.epochUnlocked["Mid-Day"] ? 0 : g.piles["Mid-Day"].length) +
		(g.epochUnlocked["Dusk"] ? 0 : g.piles["Dusk"].length)
	const revolts = NATS.filter(function (n) { return g.loyalty[n] === C.revolt }).length
	const score = undrawn - g.nw + Math.min(revolts, 2)
	let level = D.VIENNA_TABLE[D.VIENNA_TABLE.length - 1].zh
	for (let i = 0; i < D.VIENNA_TABLE.length; i++) if (score <= D.VIENNA_TABLE[i].max) { level = D.VIENNA_TABLE[i].zh; break }
	g.score = { parts: ["未翻开卡 " + undrawn, "国家意志 " + g.nw, "叛乱民族 +" + Math.min(revolts, 2)], total: score, level: level }
	finish(g, "失败", "Vienna 陷落 · " + level + " [12.1.2]", "vienna")
}

/* ---------------- 卡面事件 handler 表 ---------------- */
const H = {
	none: function () {},
	battle: function (g, c, a) { conductBattle(g, a.battle) },
	gain_marker: function (g, c, a) {
		g.markers[a.marker] += a.n
		log(g, "获得标记：" + ({ radio: "无线电侦听", mackensen: "马肯森", germanAid: "德国援助" }[a.marker] || a.marker) + " ×" + a.n)
	},
	treaty_london: function (g) {
		advanceWarStatus(g, 0, 1)
		placeFront(g, "Italian", 3, "Cadorna(2)")
	},
	bulgaria_joins: function (g) {
		advanceWarStatus(g, 1)
		placeFront(g, "Balkan", 5, "Sarrail(2)")
		g.markers.bulgarianEntry = true
		log(g, "放置 Bulgarian Entry 标记：对 Romanian 攻势永久 +1 DRM [8.3.2]")
				setPending(g, "trench", "卡 #17：是否放弃本卡全部 Actions，在 Balkan 4 格(Veles) 放置 Bulgarian Trench Line？", [{ key: "trench_yes", zh: "放弃行动点，放置壕沟" }, { key: "trench_no", zh: "保留行动点（不放壕沟）" }])
	},
	romania_joins: function (g) {
		advanceWarStatus(g, 1)
		placeFront(g, "Romanian", 3, "Prezan(2)")
		g.turnFlags.romaniaEntered = true
	},
	brusilov: function (g) { g.turnFlags.eot.push("brusilov") },
	provisional_gov: function (g) {
		;["Polish", "Carpathian"].forEach(function (id) {
			const f = g.fronts[id]
			const cf = D.BOARD.fronts[id]
			f.weak = true
			/* 弱面 BV 已由算子板切图实物确认（2026-11-13）：Polish 2 / Carpathian 3 */
			if (typeof cf.bvWeak === "number") {
				const before = f.bv
				f.bv = cf.bvWeak
				if (cf.weakUnit) f.unit = cf.weakUnit
				log(g, frontZh(id) + " 翻至弱面：" + (cf.weakUnit || "") + " BV" + before + " → " + f.bv)
			} else {
				log(g, "[提示] " + frontZh(id) + " 翻至弱面；弱面 BV 未登记，暂保留 BV" + f.bv + "，请按实体卡核对")
			}
			if (f.inPlay) stepFront(g, id, +1)
			else { f.inPlay = true; f.removed = false; f.pos = f.max; log(g, frontZh(id) + " 不在盘 → 回到最高格 " + f.max) }
		})
	},
	romanian_reformed: function (g) {
		const f = g.fronts.Romanian
		if (f.inPlay) { f.bv = 4; f.unit = "Averescu(4)"; log(g, "Romanian 翻为 Averescu(4) [卡 #28]") }
		else { f.inPlay = true; f.removed = false; f.pos = 5; f.bv = 2; f.unit = "Prezan(2)"; log(g, "Romanian 不在盘 → Prezan(2) 回到 5 格 [卡 #28]") }
	},
	bv_plus: function (g, c, a) {
		const f = g.fronts[a.front]
		const before = f.bv
		f.bv = Math.min(f.bvMax, f.bv + a.n)
		syncUnitByBv(f)
		log(g, frontZh(a.front) + " Battle Value " + before + " → " + f.bv + "（物理上限 " + f.bvMax + "）")
		if (f.bv === before) log(g, "[提示] " + frontZh(a.front) + " 已到计数器上限，第二次 +1 无更高面可翻")
	},
	bv_plus_if_inplay: function (g, c, a) {
		if (!g.fronts[a.front].inPlay) { log(g, frontZh(a.front) + " 不在盘，卡面 +1 BV 不生效"); return }
		H.bv_plus(g, c, a)
	},
	remove_fronts: function (g, c, a) {
		a.fronts.forEach(function (id) {
			const f = g.fronts[id]
			f.inPlay = false; f.removed = true; f.pos = null
			log(g, frontZh(id) + " 战线永久移除 [卡 #36]")
		})
	},
	caporetto: function (g) { g.turnFlags.eot.push("caporetto") },
	focsani: function (g) { g.turnFlags.eot.push("focsani") },
	kaiser_begins: function (g) {
		g.markers.kaiser = true; g.kaiser.phase = true
		log(g, "放置 Kaiserschlacht Phase 标记：此后每回合第 6 阶段打一次西线离屏战 [10.0]")
		if (hasOpt(g, "13.4")) { g.flags.treatySpa = true; log(g, "[13.4] Treaty of Spa：Kaiserschlacht Begins 已抽出 → 本局不可再用 German Aid") }
	},
	peace_feelers: function (g) {
		NATS.forEach(function (n) { g.loyalty[n] = Math.max(C.revolt, g.loyalty[n] - 1) })
		log(g, "和平试探：三族忠诚各 -1（无级联）[卡 #43]")
		if (hasOpt(g, "13.4")) { g.flags.treatySpa = true; log(g, "[13.4] Treaty of Spa：Peace Feelers 已抽出 → 本局不可再用 German Aid") }
		const opts = FRONT_IDS.filter(function (id) { return g.fronts[id].inPlay })
			.map(function (id) { return { key: "peace_" + id, zh: "撤退 " + frontZh(id) } })
		if (!opts.length) { log(g, "[忽略] 无在盘战线可撤退"); return }
				setPending(g, "peace", "卡 #43：选择任意 1 条战线后退 1 格", opts)
	},
	war_weariness: function (g) {
		g.markers.warWeariness = true
		log(g, "放置 War Weariness 标记：此后离屏战斗 -1 DRM [卡 #45]")
	},
	flight_over_vienna: function (g) {
		g.markers.flightOverVienna = true
		g.battles.defeats.push("FlightOverVienna")
		log(g, "[#47] Flight Over Vienna：加入 1 个 Defeat")
	},
	desperey: function (g) {
		/* #48：推进 Balkan 1 格（无视壕沟）→ 给 1 AP → 若该行动未击退 Balkan 则重复 */
		if (g.fronts.Balkan.inPlay && g.fronts.Balkan.pos !== 5) {
			g.markers.bulgarianTrench = false
			log(g, "卡 #48：Balkan 不在 Salonika(5) → 移除 Bulgarian Entry / Trench 修正")
		}
		g.loop48 = { active: true, count: 0 }
		g.ap = 1; g.apMax = 1
		log(g, "卡 #48 D'Esperey Breaks Out：推进 Balkan 1 格并给 1 Action（循环至被击退或攻入 Vienna）")
		if (g.fronts.Balkan.inPlay) stepFront(g, "Balkan", -1, { ignoreTrench: true })
	},
	parliament: function (g) { g.turnFlags.parliament = true; log(g, "卡 #49：本回合每次忠诚提升自动成功（德军参谋追加的 Action 不适用）") },
	czech_declaration: function (g) { g.turnFlags.czechDeclaration = true; log(g, "卡 #50：忠诚阶段对 Czech 反复检定；行动点 = 当前 Czech Loyalty（勘误 0–3）") },
}
function placeFront(g, id, pos, unit) {
	const f = g.fronts[id]
	f.inPlay = true; f.removed = false; f.pos = pos; f.unit = unit
	const cell = cellOf(id, pos)
	log(g, frontZh(id) + " 战线入场：" + unit + " 置于 " + pos + " 格" + (cell ? " " + cell.name : ""))
}

/* ---------------- 阶段 2：事件结算 ---------------- */
function applyCardMods(g, c) {
	const m = c.mods || {}
	g.drm.offAll = m.offAll || 0
	g.drm.offFront = Object.assign({}, m.offFront || {})
	g.drm.noOffFront = (m.noOffFront || []).slice()
	g.drm.noOffensive = !!m.noOffensive
	g.drm.allowStaff = !!m.allowStaff
	g.drm.noActions = !!m.noActions
	g.drm.kaiser = m.kaiser || 0
	if (m.notePending) log(g, "[提示] " + m.notePending)
	/* 2026-11-17 反馈：c.errata 是资料核对的内部说明（xlsx 原文 vs 规则书/勘误帖），
	 * 不是卡牌效果，不写进对局日志给玩家看；he-data.js 仍保留原字段供内部查证。 */
}
function runEvent(g) {
	const c = cardOf(g.current)
	if (!c) return
	log(g, "—— 事件阶段 —— [6.0] #" + c.no + " " + (c.nameZh || c.name) + "（" + c.name + "）")
	applyCardMods(g, c)
	let acts = c.actions
	if (c.actionsSpecial && c.actionsSpecial.dynamic === "czechLoyalty") {
		acts = clamp(g.loyalty.czech, 0, 3)
		log(g, "卡 #50：Actions 动态 = Czech Loyalty " + g.loyalty.czech + "（勘误 0–3）")
	}
	g.apMax = g.drm.noActions ? 0 : (acts || 0)
	g.ap = g.apMax
	/* #38：全打意大利=3 AP，打其他=1 AP（非意累计上限）；每回合重算，不跨回合残留。 */
	if (c.id === 38 && !g.drm.noActions) {
		g.card38 = { active: true, nonItalianSpent: 0 }
		log(g, "卡 #38：本回合 3 Actions；全部用于意大利战线，若用于其他战线则仅 1 Action [卡面 Notes]")
	} else g.card38 = null
	const fn = H[c.op] || H.none
	fn(g, c, c.opArg || {})
	/* 2026-12-01 反馈：卡面正文优先中文（effectZh），英文原文仍可由「当前事件卡」面板查看；
	 * 与上面事件阶段/头条的「中文主名 + 英文括注」口径一致。 */
	if (c.effect && c.effect !== "No Event this turn.") log(g, "卡面正文：" + (c.effectZh || c.effect))
	if (c.notes) log(g, "卡面注释：" + (c.notesZh || c.notes))
}

/* ---------------- 阶段 3：军队移动 ---------------- */
function moveListOf(g) {
	const c = cardOf(g.current)
	if (!c) return []
	if (c.id === 45) {
		const r = d6(g)
		let list
		if (r === 1) list = [{ front: "Polish", dir: -1 }]
		else if (r === 2) list = [{ front: "Balkan", dir: -1 }]
		else if (r === 3 || r === 4) list = [{ front: "Italian", dir: -1 }]
		else list = [{ front: "Romanian", dir: -1 }, { front: "Carpathian", dir: -1 }]
		log(g, "卡 #45 War Weariness 推进骰：" + r + " → " + list.map(function (m) { return frontZh(m.front) }).join("、"))
		return list
	}
	const list = []
	c.advances.forEach(function (a) { for (let i = 0; i < a.times; i++) list.push({ front: a.front, dir: -1 }) })
	c.retreats.forEach(function (a) { for (let i = 0; i < a.times; i++) list.push({ front: a.front, dir: +1 }) })
	return list
}
function applyMoves(g, moves, cancelled) {
	for (let i = 0; i < moves.length; i++) {
		if (g.state === "game_over") return
		const m = moves[i]
		if ((cancelled || []).indexOf(m.front) >= 0) continue
		stepFront(g, m.front, m.dir)
	}
}
function runMovement(g) {
	log(g, "—— 军队移动阶段 —— [7.0]")
	const moves = moveListOf(g)
	if (!moves.length) { log(g, "本卡无移动指令（未激活战线忽略推进 [7.1]）"); return }
	const eligible = []
	moves.forEach(function (m) {
		if (m.dir === -1 && m.front !== "Balkan" && g.fronts[m.front].inPlay && eligible.indexOf(m.front) < 0) eligible.push(m.front)
	})
	if (g.markers.radio > 0 && eligible.length) {
		const opts = eligible.map(function (id) {
			return { key: "radio_" + id, zh: "取消 " + frontZh(id) + " 的一次推进（无线电侦听）" }
		})
		opts.push({ key: "radio_pass", zh: "不使用无线电侦听" })
				setPending(g, "radio", "无线电侦听剩 " + g.markers.radio + " 枚：每战线每回合最多用 1 枚取消一次推进（不可用于 Balkan）[7.6]", opts, { moves: moves, eligible: eligible, cancelled: [] })
		return
	}
	applyMoves(g, moves, [])
}

/* ---------------- 阶段 4：忠诚调整 [8.0] ---------------- */
function cascadeNation(g, n) {
	if (g.loyalty[n] !== C.revolt) return n
	let idx = NATS.indexOf(n)
	for (let k = 0; k < NATS.length; k++) {
		const t = NATS[(idx + k + 1) % NATS.length]
		if (g.loyalty[t] !== C.revolt) return t
	}
	return n
}
function loyaltyCheck(g, n, label) {
	const nir = D.NIR[n]
	const dm = loyaltyDrm(g)
	const r = d6(g)
	const total = r + dm.d
	const head = "忠诚检定 " + label + nationZh(n) + "：掷 " + r +
		(dm.d ? " DRM " + (dm.d > 0 ? "+" : "") + dm.d + "（" + dm.txt + "）= " + total : "") +
		" vs NIR" + nir
	if (total <= nir) {
		g.loyalty[n] = Math.max(C.revolt, g.loyalty[n] - 1)
		log(g, head + " → 左移一格（当前 " + g.loyalty[n] + "）[8.1]")
		if (g.loyalty[n] === C.revolt) log(g, nationZh(n) + " 进入 Revolt* [8.3]")
	} else {
		log(g, head + " → 无影响 [8.1]")
	}
}
function runLoyalty(g) {
	const c = cardOf(g.current)
	if (!c) return
	log(g, "—— 忠诚调整阶段 —— [8.0]")
	if (g.turnFlags.czechDeclaration) {
		/* #50：反复掷 Czech，直到进入 Revolt 或掷骰未使其左移（[13.3]/[13.7] 的忠诚 DRM 同样适用） */
		let guard = 0
		const dm = loyaltyDrm(g)
		while (g.state === "playing" && guard++ < 12) {
			const before = g.loyalty.czech
			const r = d6(g)
			const total = r + dm.d
			if (total > D.NIR.czech) { log(g, "卡 #50 Czech 连掷：掷 " + r + (dm.d ? " DRM " + dm.d + " = " + total : "") + " > NIR" + D.NIR.czech + " → 停止"); break }
			g.loyalty.czech = Math.max(C.revolt, g.loyalty.czech - 1)
			log(g, "卡 #50 Czech 连掷：掷 " + r + (dm.d ? " DRM " + dm.d + " = " + total : "") + " → 忠诚 " + before + " → " + g.loyalty.czech)
			if (g.loyalty.czech === C.revolt) { log(g, "卡 #50：Czech 进入 Revolt，停止连掷"); break }
		}
	}
	;(c.triggers || []).forEach(function (t) {
		for (let i = 0; i < t.times; i++) {
			if (g.state === "game_over") return
			let n = t.nation
			if (t.kind === "random") {
				const r = clamp(d6(g) + t.drm, 1, 6)
				n = r <= 3 ? "czech" : r <= 5 ? "croat" : "hungarian"
				log(g, "Random 选族：掷 " + r + "（含选族 DRM " + (t.drm > 0 ? "+" : "") + t.drm + "）→ " + nationZh(n) + " [8.2]")
			}
			const target = cascadeNation(g, n)
			if (target !== n) log(g, nationZh(n) + " 已 Revolt → 级联到 " + nationZh(target) + " [8.2]")
			loyaltyCheck(g, target, "")
		}
	})
	const rev = NATS.filter(function (n) { return g.loyalty[n] === C.revolt }).length
	if (rev >= 3) finish(g, "失败", "三族同时叛乱，帝国民族崩溃 [12.1.1]", "revolt")
	if (g.turnFlags.czechDeclaration) {
		g.ap = clamp(g.loyalty.czech, 0, 3); g.apMax = g.ap
		log(g, "卡 #50：按当前 Czech Loyalty 重设 Actions = " + g.ap)
	}
}

/* ---------------- 阶段 5：玩家行动 [9.0] ---------------- */
/* 2026-11-18 反馈：攻势日志只给一个合计数，玩家看不出 +1 是哪来的。
 * 拆成「不写日志的纯取值」+「写日志的包装」两层，供 offensiveDrmParts 复用，数值零改动。 */
function revoltDrmValue(g, id) {
	let d = 0
	if (g.loyalty.czech === C.revolt && (id === "Polish" || id === "Carpathian")) d -= 1
	if (g.loyalty.croat === C.revolt && (id === "Balkan" || id === "Italian")) d -= 1
	if (g.loyalty.hungarian === C.revolt && (id === "Romanian" || id === "Carpathian")) d -= 1
	if (g.markers.bulgarianEntry && id === "Romanian") d += 1
	return d
}
function revoltDrm(g, id) {
	const d = revoltDrmValue(g, id)
	if (d) log(g, "攻势 DRM：叛乱/Bulgarian Entry " + (d > 0 ? "+" : "") + d + " [8.3.2]")
	return d
}
/* 逐条列出攻势 DRM 来源（与 offensiveDrm 完全同口径，纯读取、不写日志、不改数值）。
 * 返回 [{v, why}]，供日志、viewFor（前端弹窗）共用。 */
function offensiveDrmParts(g, id) {
	const out = []
	const push = function (v, why) { if (v) out.push({ v: v, why: why }) }
	push(g.drm.offAll, "卡面·全局")
	push(g.drm.offFront[id] || 0, "卡面·本战线")
	if (g.loyalty.czech === C.revolt && (id === "Polish" || id === "Carpathian")) push(-1, "捷克叛乱 [8.3.2]")
	if (g.loyalty.croat === C.revolt && (id === "Balkan" || id === "Italian")) push(-1, "克罗地亚叛乱 [8.3.2]")
	if (g.loyalty.hungarian === C.revolt && (id === "Romanian" || id === "Carpathian")) push(-1, "匈牙利叛乱 [8.3.2]")
	if (g.markers.bulgarianEntry && id === "Romanian") push(1, "保加利亚参战 [8.3.2]")
	if (g.turnFlags.germanAidUsed && g.turnFlags.germanAidFront === id) push(2, "德国援助 [9.2]")
	if (id === "Carpathian" && g.fortress.level > 0 && g.fronts.Carpathian.inPlay && g.fronts.Carpathian.pos <= 3) push(1, "Przemyśl 要塞 [7.3]")
	/* 罗兹战役胜利 → Polish 攻势 +1 DRM：规则书 [8.3.2] 明文「cumulative with … the Lodz victory」，
	   算子实物「LODZ +1DRM on Polish」。此前只画标记不算数值，此处补齐。 */
	if (id === "Polish" && g.battles.victories.indexOf("lodz") >= 0) push(1, "罗兹战役胜利 [8.3.2]")
	return out
}
function offensiveDrm(g, id) {
	let d = g.drm.offAll + (g.drm.offFront[id] || 0) + revoltDrm(g, id)
	if (g.turnFlags.germanAidUsed && g.turnFlags.germanAidFront === id) d += 2
	/* [7.3] 要塞在场时攻击 1/2/3 格的 Carpathian +1 DRM */
	if (id === "Carpathian" && g.fortress.level > 0 && g.fronts.Carpathian.inPlay && g.fronts.Carpathian.pos <= 3) d += 1
	/* 罗兹胜利 Polish +1：与 offensiveDrmParts 完全同口径。
	   总参攻势无 +1：规则书 [9.8] 只给 Reserve Action，[9.1] 要求 DRM 只按指明方式应用。 */
	if (id === "Polish" && g.battles.victories.indexOf("lodz") >= 0) d += 1
	return d
}
function canOffensive(g, id) {
	const f = g.fronts[id]
	if (!f || !f.inPlay) return false
	if (g.drm.noActions) return false
	if (g.drm.noOffensive && !(g.drm.allowStaff && g.reserveAp > 0)) return false
	if ((g.drm.noOffFront || []).indexOf(id) >= 0) return false
	const cost = (id === "Italian" && (f.pos === C.udinePos || f.pos === C.piavePos)) ? 2 : 1
	if (!card38Allows(g, id === "Italian", cost)) return false
	return (g.ap + g.reserveAp) >= cost
}
function doOffensive(g, id) {
	if (!canOffensive(g, id)) { log(g, "[忽略] 当前不可对 " + frontZh(id) + " 发动攻势"); return }
	const f = g.fronts[id]
	const cost = (id === "Italian" && (f.pos === C.udinePos || f.pos === C.piavePos)) ? 2 : 1
	if (cost === 2) log(g, "Italian 河流格（" + f.pos + "）攻势耗 2 Actions [9.2]")
	/* 优先花 Reserve Action（德军参谋），再花普通 AP */
	let staff = 0
	if (g.drm.noOffensive && g.drm.allowStaff && g.reserveAp > 0) staff = 1
	let left = cost
	if (staff) { g.reserveAp -= 1; left -= 1; g.turnFlags.staffApUsed++ }
	else if (g.reserveAp > 0) { g.reserveAp -= 1; left -= 1; g.turnFlags.staffApUsed++ }
	g.ap = Math.max(0, g.ap - left)
	card38Mark(g, id === "Italian", left)
	g.actionsUsed++
	const two = (g.turnFlags.mackensenFront === id && g.markers.mackensen > 0)
	let r
	if (two) {
		const d1 = d6(g), d2 = d6(g)
		r = Math.max(d1, d2)
		log(g, "马肯森：掷两骰 " + d1 + "/" + d2 + " 取优 → " + r + " [9.2]")
	} else r = d6(g)
	const drm = offensiveDrm(g, id)
	/* 2026-11-18 反馈：把 DRM 逐条来源写出来（「+1」到底来自要塞、卡面还是叛乱）。 */
	const drmParts = offensiveDrmParts(g, id)
	log(g, "DRM 来源：" + (drmParts.length
		? drmParts.map(function (p) { return (p.v > 0 ? "+" : "") + p.v + " " + p.why }).join("，")
		: "无修正") + " → 合计 " + (drm > 0 ? "+" : "") + drm + " [9.2]")
	let success
	if (r === 1) success = false
	else if (r === 6) success = true
	else success = (r + drm) > f.bv
	log(g, "攻势 " + frontZh(id) + "（BV" + f.bv + "）：掷 " + r + " DRM " + (drm > 0 ? "+" : "") + drm +
		" → " + (success ? "成功，后退一格" : "失败") + " [9.2]")
	if (success) stepFront(g, id, +1)
	g.turnFlags.lastOffensive = { front: id, success: success }
}
function doAllocate(g, t) {
	if (THEATER_IDS.indexOf(t) < 0) return
	if (g.ap + g.reserveAp < 2 || g.resources.purchased >= C.resourceMax || g.theaters[t].resources >= 2) {
		log(g, "[忽略] 调配资源条件不足（2 Actions / 每盒≤2 / 总数≤6）[9.5]"); return
	}
	spendAp(g, 2, false)
	g.theaters[t].resources++
	g.resources.purchased++
	log(g, "调配 Resources：1 枚放入 " + t + " 盒（当前 " + g.theaters[t].resources + " 枚）[9.5]")
}
/* 卡 #38（Rommel's Alpine Korps）Notes 实装（2026-11-22 用户裁决）：
 * 本回合 3 AP，全部用于意大利战线则全额可用；一旦有非意大利行动，非意战线的 AP 累计上限为 1。
 * 用「非意已花 AP」记账并前置拦截，避免追溯撤销已经结算过的行动。 */
function card38On(g) { return !!(g.card38 && g.card38.active) }
function card38Allows(g, isItalian, n) {
	if (!card38On(g) || isItalian) return true
	return (g.card38.nonItalianSpent || 0) + n <= 1
}
function card38Mark(g, isItalian, n) {
	if (!card38On(g) || isItalian || !n) return
	g.card38.nonItalianSpent = Math.min(1, (g.card38.nonItalianSpent || 0) + n)
}
function spendAp(g, n, isItalian) {
	let left = n
	if (g.reserveAp > 0) { const k = Math.min(left, g.reserveAp); g.reserveAp -= k; left -= k; g.turnFlags.staffApUsed++ }
	g.ap = Math.max(0, g.ap - left)
	card38Mark(g, isItalian, n)
}
function doLoyaltyUp(g, n) {
	if (NATS.indexOf(n) < 0 || g.ap + g.reserveAp < 1) { log(g, "[忽略] 无法提升忠诚"); return }
	const auto = g.turnFlags.parliament && g.reserveAp === 0
	spendAp(g, 1, false)
	if (auto) {
		g.loyalty[n] = Math.min(C.loyalMax, g.loyalty[n] + 1)
		log(g, "调整民族忠诚 " + nationZh(n) + "：卡 #49 自动成功 → " + g.loyalty[n] + " [9.6]")
	} else {
		const dm = loyaltyDrm(g)
		const r = d6(g)
		const total = r + dm.d
		if (total >= D.NIR[n]) {
			g.loyalty[n] = Math.min(C.loyalMax, g.loyalty[n] + 1)
			log(g, "调整民族忠诚 " + nationZh(n) + "：掷 " + r +
				(dm.d ? " DRM " + (dm.d > 0 ? "+" : "") + dm.d + "（" + dm.txt + "）= " + total : "") +
				" ≥ NIR" + D.NIR[n] + " → " + g.loyalty[n] + " [9.6]")
		} else log(g, "调整民族忠诚 " + nationZh(n) + "：掷 " + r +
			(dm.d ? " DRM " + (dm.d > 0 ? "+" : "") + dm.d + " = " + total : "") +
			" < NIR" + D.NIR[n] + " → 无效果 [9.6]")
	}
}
function doRefortify(g) {
	if (hasOpt(g, "13.6") && g.flags && g.flags.przemyslLost) { log(g, "[忽略] [13.6] Przemyśl Must Hold：要塞已陷落，本局不可重建"); return }
	if (g.fortress.level >= C.fortressMax) { log(g, "[忽略] Przemyśl 已达 3/3 [9.7]"); return }
	const c = g.fronts.Carpathian
	if (c.inPlay && c.pos <= C.przemyslPos) { log(g, "[忽略] Carpathian 占据 Przemysl 或其前格，不合格 [9.7]"); return }
	if (g.ap + g.reserveAp < 2 && !(g.reserveAp > 0)) { log(g, "[忽略] 加固需 2 Actions 或 1 German Staff Operation [9.7]"); return }
	if (g.reserveAp > 0) { g.reserveAp--; g.turnFlags.staffApUsed++ } else spendAp(g, 2, false)
	g.fortress.level++
	log(g, "加固 Przemyśl：强度 " + (g.fortress.level - 1) + " → " + g.fortress.level + " [9.7]")
}
function doGreatRetreat(g) {
	if (g.warStatus < 1) { log(g, "[忽略] Great Retreat 需 War Status 达 Expanded War [9.4]"); return }
	if (!g.fronts.Polish.inPlay) { log(g, "[忽略] Polish 已不在盘 [9.4]"); return }
	const useRes = g.ap + g.reserveAp < 2
	if (useRes) {
		const t = THEATER_IDS.filter(function (x) { return g.theaters[x].resources > 0 })[0]
		if (!t) { log(g, "[忽略] Great Retreat 需 2 Actions 或 1 Resource [9.4]"); return }
		g.theaters[t].resources--; log(g, "Great Retreat 消耗 " + t + " 盒 1 枚 Resource [9.4]")
	} else spendAp(g, 2, false)
	const f = g.fronts.Polish
	if (g.battles.victories.length) g.battles.defeats.push(g.battles.victories.shift())
	const steps = Math.max(0, 5 - f.pos)
	for (let i = 0; i < steps; i++) if (g.battles.victories.length) g.battles.stalemates.push(g.battles.victories.shift())
	f.inPlay = false; f.removed = true; f.pos = null
	g.markers.russianRetreat = true
	log(g, "Great Retreat：Polish 永久移除，Russian Retreat 标记置于 Brest-Litovsk(5) [9.4]；" + steps + " 个 Victory → Stalemate")
}
function doGermanStaff(g, t) {
	if (THEATER_IDS.indexOf(t) < 0 || g.theaters[t].resources <= 0) { log(g, "[忽略] 该战区无 Resources 可回收 [9.8]"); return }
	g.theaters[t].resources--
	g.reserveAp++
	/* 2026-11-18 反馈：「资源 +1」到底加在哪要写清。
	 * Resources 在盒中只修正离屏战斗 [6.2]；兑换成 Reserve Action 后，该战区离屏 DRM 同步少 1。
	 * [9.8] 只给 Reserve Action，不进攻势 DRM；[9.1] 要求 DRM 只按指明方式应用。 */
	log(g, "German Staff Operations：移除 " + t + " 盒 1 枚 Resource → +1 Reserve Action [9.8]；" +
		"该战区离屏战斗 +1 DRM 随之失去（现 " + g.theaters[t].resources + " 枚 → +" +
		Math.min(g.theaters[t].resources, 2) + " DRM）[6.2]")
}

/* ---------------- 阶段 6-8 ---------------- */
function runKaiser(g) {
	if (!g.kaiser.phase) return
	log(g, "—— 皇帝会战阶段 —— [10.0]")
	let no = null
	for (let i = 1; i <= 6; i++) if (g.kaiser.fought.indexOf(i) < 0) { no = i; break }
	if (no === null) {
		g.kaiser.allDone = true
		no = d6(g)
		log(g, "六战已全部打过，掷骰重打第 " + no + " 战 [10.0]")
	}
	const k = D.KAISER[no - 1]
	const b = { zh: "皇帝会战 第" + no + "战（" + k.flag + "）", theater: "Western", bv: k.bv, resource: true }
	const roll = d6(g)
	const drm = battleDrm(g, b, true)
	const total = roll + drm
	let box = (roll === 1 || total < b.bv) ? "defeats" : (roll === 6 || total > b.bv) ? "victories" : "stalemates"
	g.battles[box].push("Kaiser" + no)
	g.kaiser.results[no] = box === "victories" ? "victory" : box === "stalemates" ? "stalemate" : "defeat"
	if (g.kaiser.fought.indexOf(no) < 0) g.kaiser.fought.push(no)
	log(g, "皇帝会战 第" + no + "战（" + k.flag + " BV" + k.bv + "）：掷 " + roll + " DRM " + (drm > 0 ? "+" : "") + drm +
		" = " + total + " → " + ({ victories: "Victory", stalemates: "Stalemate", defeats: "Defeat" }[box]))
	const vals = [1, 2, 3, 4, 5, 6].map(function (i) { return g.kaiser.results[i] })
	const coa = hasOpt(g, "13.2")
	if (vals.every(function (v) { return v === "victory" })) {
		finish(g, "胜利", (coa ? "皇帝会战六战全胜 · Coalition Victory（[13.2] 可选）" : "皇帝会战六战全胜，游戏结束 [10.0]"), "kaiser")
	}
	if (vals.every(function (v) { return v === "defeat" })) {
		finish(g, "失败", (coa ? "皇帝会战六战全败 · Coalition Defeat（[13.2] 可选）" : "皇帝会战六战全败，游戏结束 [10.0]"), "kaiser")
	}
}
function runFortress(g) {
	log(g, "—— 要塞削弱阶段 —— [7.3]")
	const c = g.fronts.Carpathian
	if (g.fortress.level <= 0) { log(g, "Przemyśl 已 Destroyed，跳过削弱"); return }
	if (c.inPlay && c.pos <= 3) {
		g.fortress.level--
		log(g, "Carpathian 在 Przemyśl 之前（" + c.pos + " 格）→ 要塞 " + (g.fortress.level + 1) + " → " + g.fortress.level)
		if (g.fortress.level === 0) {
			if (hasOpt(g, "13.6")) {
				/* [13.6] Przemyśl Must Hold：两枚 Strategic Site 标记全作 Defeats，且本局不可重建 */
				g.flags.przemyslLost = true
				g.battles.defeats.push("PrzemyslSite", "PrzemyslSite")
				log(g, "[13.6] Przemyśl Must Hold：要塞陷落 → 两枚 Strategic Site 标记全作 Defeats（2 个 Defeat），本局不可重建")
			} else log(g, "Przemyśl 要塞 Destroyed：格上双 Strategic Site 可能被联军控制 [7.7]")
		}
	} else log(g, "要塞不降级（Carpathian 不在其前格）")
}
function strategicSites(g) {
	let n = 0
	D.STRATEGIC_SITES.forEach(function (s) {
		let owned = false
		const ids = s.shared ? [s.front, s.shared] : [s.front]
		ids.forEach(function (id) {
			const f = g.fronts[id]
			if (f.inPlay && f.pos !== null && f.pos <= s.pos) owned = true
		})
		if (s.conditional === "fortressDestroyed") {
			if (hasOpt(g, "13.6") && g.flags && g.flags.przemyslLost) return   /* 两枚标记已作 Defeats，不再重复扣 NW [13.6] */
			owned = owned && g.fortress.level === 0
			if (owned) log(g, "Przemyśl 双 Strategic Site 计入（要塞 Destroyed 且 Carpathian 占该格/前格）")
		}
		if (owned) n += s.value
	})
	return n
}
function endOfTurnCards(g) {
	g.turnFlags.eot.forEach(function (k) {
		if (k === "brusilov") {
			const c = g.fronts.Carpathian
			if (c.inPlay && c.pos <= 4) {
				g.battles.victories.push("RussiaTires")
				log(g, "卡 #21：Carpathian 回合结束时在 Przemysl 或更前 → Russia Tires 作为 Victory")
			}
		}
		if (k === "caporetto") {
			const f = g.fronts.Italian
			if (f.inPlay && f.pos === 6) {
				f.inPlay = false; f.removed = true; f.pos = null
				log(g, "卡 #37：Italian 回合结束时在 6 格 → 移除")
			} else if (f.inPlay) {
				const before = f.bv; f.bv = Math.min(f.bvMax, f.bv + 1)
				syncUnitByBv(f)
				log(g, "卡 #37：Italian BV " + before + " → " + f.bv + "（物理上限 " + f.bvMax + "）")
			}
		}
		if (k === "focsani") {
			const f = g.fronts.Romanian
			if (f.inPlay && f.pos === 5) {
				f.inPlay = false; f.removed = true; f.pos = null
				log(g, "卡 #40：Romanian 回合结束时在 5 格 → 移除")
			}
		}
	})
	if (g.turnFlags.romaniaEntered && g.fronts.Romanian.inPlay && g.fronts.Romanian.pos >= 3) {
		g.nw -= 1
		log(g, "Romanian 入场回合未推出 Bucharest → National Will -1 [7.7]")
	}
	if (g.turnFlags.trenchCrossed && g.fronts.Balkan.inPlay && g.fronts.Balkan.pos <= 3) {
		g.markers.bulgarianTrench = false
		log(g, "Balkan 越过 Veles 且回合结束仍在其外 → 移除壕沟 [7.4]")
	}
}
function totalResources(g) {
	return THEATER_IDS.reduce(function (s, t) { return s + ((g.theaters[t] || {}).resources || 0) }, 0)
}
function computeNw(g) {
	const rev = NATS.filter(function (n) { return g.loyalty[n] === C.revolt }).length
	const sites = strategicSites(g)
	const v = g.battles.victories.length, d = g.battles.defeats.length
	const nw = v - d - rev - sites
	g.nw = nw
	g.nwParts = { victories: v, defeats: d, revolts: rev, sites: sites, total: nw }
	log(g, "National Will = Victories " + v + " − Defeats " + d + " − 叛乱 " + rev + " − 战略要地 " + sites + " = " + nw + " [11.0]")
	return nw
}
function finishTurn(g) { g.turn++; beginTurn(g) }
function emergencyPending(g, nw) {
		setPending(g, "emergency", "[13.5] Emergency Aid：National Will 将跌至 " + nw + "（≤ -6）。是否耗 1 枚离屏 Resources 放入 Victories 盒以避免崩溃？（剩 " + totalResources(g) + " 枚）", [
			{ key: "emg_yes", zh: "耗 1 枚 Resources，Victories +1" },
			{ key: "emg_no", zh: "不使用，接受失败" },
		])
	log(g, "[13.5] Emergency Aid 待决：现有离屏 Resources " + totalResources(g) + " 枚")
}
function runWill(g) {
	log(g, "—— 国家意志阶段 —— [11.0]")
	endOfTurnCards(g)
	const nw = computeNw(g)
	if (nw <= C.nwDefeat) {
		if (hasOpt(g, "13.5") && totalResources(g) > 0) { emergencyPending(g, nw); return }
		finish(g, "失败", "National Will 跌至 " + nw + "（≤ -6）[12.1.3]", "will"); return
	}
	finishTurn(g)
}
function endGameVictory(g) {
	let pos = 0
	FRONT_IDS.forEach(function (id) {
		const f = g.fronts[id]
		pos += (f.removed || !f.inPlay) ? f.max : f.pos
	})
	let loy = 0
	NATS.forEach(function (n) { loy += g.loyalty[n] })
	const vp = pos + g.nw + loy
	let level = D.VP_TABLE[D.VP_TABLE.length - 1].zh
	for (let i = 0; i < D.VP_TABLE.length; i++) if (vp <= D.VP_TABLE[i].max) { level = D.VP_TABLE[i].zh; break }
	g.score = { parts: ["战线格编号合计 " + pos, "National Will " + g.nw, "忠诚距 Revolt 合计 " + loy], total: vp, level: level }
	finish(g, "胜利", "撑过全部事件卡 · " + level + "（VP " + vp + "）[12.2]", "victory")
}
function nextPhase(g) {
	if (g.pending) { log(g, "[忽略] 请先完成当前待决"); return }
	const ph = g.phase
	if (ph === "headline") g.phase = "event"
	else if (ph === "event") { runEvent(g); if (g.state === "game_over") return; g.phase = "movement" }
	else if (ph === "movement") { runMovement(g); if (g.state === "game_over" || g.pending) return; g.phase = "loyalty" }
	else if (ph === "loyalty") {
		runLoyalty(g)
		if (g.state === "game_over") return
		/* 0.12.17 S6 · G46：用户反馈「忠诚阶段与行动阶段之间无分隔」→ 按 [4.0] 阶段表补第 5 阶段分隔。 */
		log(g, "—— 玩家行动阶段 —— [9.0]")
		g.phase = "action"
	}
	else if (ph === "action") {
		if (g.loop48 && g.loop48.active) {
			const last = g.turnFlags.lastOffensive
			const f = g.fronts.Balkan
			if (last && last.front === "Balkan" && last.success) { g.loop48.active = false; log(g, "卡 #48 循环结束：Balkan 已被击退") }
			else if (!f.inPlay || f.pos <= C.vienna) { g.loop48.active = false }
			else if (g.loop48.count++ >= 20) { g.loop48.active = false; log(g, "卡 #48 循环达 20 次上限，强制结束") }
			else {
				stepFront(g, "Balkan", -1, { ignoreTrench: true })
				if (g.state !== "game_over") { g.ap = 1; g.apMax = 1; g.turnFlags.lastOffensive = null; log(g, "卡 #48：再推进 Balkan 1 格并给 1 Action（第 " + g.loop48.count + " 次）"); return }
			}
		}
		g.phase = "kaiser"
	}
	else if (ph === "kaiser") { runKaiser(g); if (g.state === "game_over") return; g.phase = "fortress" }
	else if (ph === "fortress") { runFortress(g); g.phase = "will" }
	else if (ph === "will") { runWill(g) }
}

/* ---------------- 待决 ---------------- */
function resolveChoice(g, key) {
	const p = g.pending
	if (!p) { log(g, "[忽略] 当前无待决"); return }
	const opt = (p.options || []).filter(function (o) { return o.key === key && !o.disabled })[0]
	if (!opt) { log(g, "[忽略] 非法选项 " + key); return }
	if (p.kind === "radio") {
		if (key === "radio_pass") { log(g, "无线电侦听：本回合不使用") ; applyMoves(g, p.moves, p.cancelled || []) }
		else {
			const id = key.slice(6)
			p.cancelled = p.cancelled || []
			if (p.cancelled.indexOf(id) >= 0 || p.eligible.indexOf(id) < 0 || g.markers.radio <= 0 || g.turnFlags.radioUsed.indexOf(id) >= 0) {
				log(g, "[忽略] 该战线不可再取消一次推进 [7.6]")
				return
			}
			p.cancelled.push(id)
			g.turnFlags.radioUsed.push(id)
			g.markers.radio--
			log(g, "无线电侦听：取消 " + frontZh(id) + " 的一次推进（剩 " + g.markers.radio + " 枚）[7.6]")
			const rest = p.eligible.filter(function (x) { return p.cancelled.indexOf(x) < 0 })
			if (g.markers.radio > 0 && rest.length) {
				p.options = rest.map(function (x) { return { key: "radio_" + x, zh: "取消 " + frontZh(x) + " 的一次推进（无线电侦听）" } })
				p.options.push({ key: "radio_pass", zh: "结束无线电侦听" })
				return   /* 仍待决：可继续取消其它战线 */
			}
			applyMoves(g, p.moves, p.cancelled)
		}
	} else if (p.kind === "trench") {
		if (key === "trench_yes") {
			g.ap = 0; g.apMax = 0
			g.markers.bulgarianTrench = true
			log(g, "卡 #17：放弃全部 Actions，Balkan 4 格(Veles) 放置 Bulgarian Trench Line")
		} else log(g, "卡 #17：保留 Actions，不放置壕沟")
	} else if (p.kind === "peace") {
		const id = key.slice(6)
		if (g.fronts[id] && g.fronts[id].inPlay) stepFront(g, id, +1)
	} else if (p.kind === "emergency") {
		/* [13.5] Emergency Aid：耗 1 枚离屏 Resources → Victories +1，重算 NW；可连续使用至资源耗尽 */
		if (key === "emg_yes") {
			const t = THEATER_IDS.filter(function (x) { return g.theaters[x].resources > 0 })[0]
			if (!t) { log(g, "[忽略] 无离屏 Resources 可支付 [13.5]"); return }
			g.theaters[t].resources--
			g.battles.victories.push("EmergencyAid")
			g.flags.emergencyAid = (g.flags.emergencyAid || 0) + 1
			log(g, "[13.5] Emergency Aid：移除 " + t + " 盒 1 枚 Resources → Victories 盒 +1（本局第 " + g.flags.emergencyAid + " 次）")
			g.pending = null
			const nw = computeNw(g)
			if (nw <= C.nwDefeat) {
				if (totalResources(g) > 0) { emergencyPending(g, nw); return }
				g.pending = null
				finish(g, "失败", "National Will 跌至 " + nw + "（≤ -6），Emergency Aid 用尽 [12.1.3]", "will"); return
			}
			finishTurn(g)
			return
		}
		g.pending = null
		finish(g, "失败", "National Will 跌至 " + g.nw + "（≤ -6），放弃 Emergency Aid [12.1.3]", "will")
		return
	}
	g.pending = null
	if (g.state === "game_over") return
	if (p.kind === "radio") g.phase = "loyalty"
}

/* ---------------- action 主入口 ---------------- */
E.action = function (g, player, verb, arg) {
	if (!g || g.state !== "playing" && verb !== "undo") return g
	if (verb === "undo") { pushUndoIfAny(g); doUndo(g); return g }
	pushUndo(g)
	const before = g.state
	switch (verb) {
		case "next_phase": nextPhase(g); break
		case "resolve_choice": resolveChoice(g, arg); break
		case "offensive": doOffensive(g, arg); break
		case "allocate": doAllocate(g, arg); break
		case "loyalty_up": doLoyaltyUp(g, arg); break
		case "refortify": doRefortify(g); break
		case "great_retreat": doGreatRetreat(g); break
		case "german_staff": doGermanStaff(g, arg); break
		case "use_german_aid": useGermanAid(g, arg); break
		case "use_mackensen": useMackensen(g, arg); break
		case "concede": finish(g, "失败", "主动投降", "concede"); break
		default: log(g, "[忽略] 当前不可执行 " + verb)
	}
	if (g.state === before && g.log[g.log.length - 1] && g.log[g.log.length - 1].indexOf("[忽略]") === 0) {
		/* 非法动作不压快照（与 WMTE 同口径） */
		g.undo.pop()
	}
	return g
}
function pushUndoIfAny(g) { /* undo 本身不压快照 */ }
function useGermanAid(g, id) {
	if (hasOpt(g, "13.4") && g.flags && g.flags.treatySpa) {
		log(g, "[忽略] [13.4] Treaty of Spa：Kaiserschlacht Begins / Peace Feelers 已抽出，German Aid 不可用"); return
	}
	if (g.markers.germanAid <= 0 || g.turnFlags.germanAidUsed || FRONT_IDS.indexOf(id) < 0) {
		log(g, "[忽略] 本阶段不可使用 German Aid（每 Action 阶段最多 1 枚）[9.2]"); return
	}
	g.markers.germanAid--; g.turnFlags.germanAidUsed = true; g.turnFlags.germanAidFront = id
	log(g, "德国援助：本阶段对 " + frontZh(id) + " 攻势 +2 DRM（自然 1 仍败）[9.2]")
}
function useMackensen(g, id) {
	if (g.markers.mackensen <= 0 || g.turnFlags.mackensenFront || FRONT_IDS.indexOf(id) < 0) {
		log(g, "[忽略] 本回合不可使用 Mackensen（每攻势最多 1 枚、同回合不可用于不同 Front）[9.2]"); return
	}
	g.turnFlags.mackensenFront = id
	g.markers.mackensen--
	/* 0.12.17 S6 · G47：S2 已确认两骰取优 by-design 且接线（doOffensive 的 Math.max(d1,d2)），
	 * 这里只把成功日志补成中文 [9.2] 明文全文，数值与掷骰逻辑零改动。 */
	log(g, "马肯森：本回合对 " + frontZh(id) + " 的攻势掷两骰取优（剩 " + g.markers.mackensen + " 枚；同回合不可用于不同 Front）[9.2]")
}

/* ---------------- view ---------------- */
function viewActions(g) {
	if (g.state === "game_over") return null
	if (g.pending) {
		const keys = (g.pending.options || []).filter(function (o) { return !o.disabled }).map(function (o) { return o.key })
		return keys.length ? { resolve_choice: keys } : {}
	}
	const A = { next_phase: 1, concede: 1 }
	if (canUndo(g)) A.undo = 1
	if (g.phase === "action") {
		const off = FRONT_IDS.filter(function (id) { return canOffensive(g, id) })
		if (off.length) A.offensive = off
		if (card38Allows(g, false, 2) && (g.ap + g.reserveAp) >= 2 && g.resources.purchased < C.resourceMax) {
			const t = THEATER_IDS.filter(function (x) { return g.theaters[x].resources < 2 })
			if (t.length) A.allocate = t
		}
		if (card38Allows(g, false, 1) && (g.ap + g.reserveAp) >= 1) A.loyalty_up = NATS.filter(function (n) { return g.loyalty[n] < C.loyalMax })
		if (card38Allows(g, false, 2) && g.fortress.level < C.fortressMax && !(g.flags && g.flags.przemyslLost) &&
			!(g.fronts.Carpathian.inPlay && g.fronts.Carpathian.pos <= 4) &&
			(g.ap + g.reserveAp >= 2 || g.reserveAp > 0)) A.refortify = 1
		if (card38Allows(g, false, 2) && g.warStatus >= 1 && g.fronts.Polish.inPlay && (g.ap + g.reserveAp >= 2 || THEATER_IDS.some(function (x) { return g.theaters[x].resources > 0 }))) A.great_retreat = 1
		const staff = THEATER_IDS.filter(function (x) { return g.theaters[x].resources > 0 })
		if (staff.length) A.german_staff = staff
		/* H28 二次反馈（2026-11-17）：German Aid / Mackensen 是「对某条战线攻势」的修正，
		 * 旧版直接 FRONT_IDS.slice() 把未进场战线也列出来（截图里罗马尼亚/巴尔干/意大利
		 * 尚未进场却出现 5 个「2股取优」）。这里只按 inPlay 收窄**可选参数**，不改
		 * useGermanAid()/useMackensen() 的合法性判定、掷骰与数值，规则语义零改。 */
		const liveFronts = FRONT_IDS.filter(function (id) { return g.fronts[id] && g.fronts[id].inPlay })
		if (g.markers.germanAid > 0 && !g.turnFlags.germanAidUsed && !(g.flags && g.flags.treatySpa) && liveFronts.length) A.use_german_aid = liveFronts.slice()
		if (g.markers.mackensen > 0 && !g.turnFlags.mackensenFront && liveFronts.length) A.use_mackensen = liveFronts.slice()
		Object.keys(A).forEach(function (k) { if (Array.isArray(A[k]) && !A[k].length) delete A[k] })
	}
	return A
}
E.view = function (g, player) {
	const c = cardOf(g.current)
	const fronts = FRONT_IDS.map(function (id) {
		const f = g.fronts[id]
		const b = D.BOARD.fronts[id]
		const cell = (f.pos === null) ? null : (b.cells || []).filter(function (x) { return x.pos === f.pos })[0]
		/* 0.12.18 · S6 · H34：战线攻入 Vienna（pos<=C.vienna=0）时 cells 无 pos 0 的格，
		 * 旧版 cell=null → 前端 frontCell() 回退到最高格，算子看起来「从版图消失」。
		 * 复用 SD「攻入莫斯科」同款修法：落到端点坐标（he-data.js BOARD.vienna），
		 * overrun 标识供前端 tooltip 显示「已攻入维也纳」。不另造逻辑、不改规则层状态。 */
		const overrun = f.inPlay && f.pos !== null && f.pos <= C.vienna
		const vienna = D.BOARD.vienna
		const viewCell = (!cell && overrun && vienna)
			? { name: "Vienna", x: vienna.x, y: vienna.y, conf: "vienna" }
			: cell
		return {
			id: id, zh: f.zh, color: b.color, bv: f.bv, bvMax: f.bvMax, max: f.max,
			inPlay: f.inPlay, pos: f.pos, unit: f.unit, weak: f.weak, removed: f.removed,
			overrun: !!overrun,
			/* 2026-11-18：攻势 DRM 明细下发前端（纯读取，不触发 revoltDrm 的日志）。 */
			drmParts: offensiveDrmParts(g, id),
			cell: viewCell ? { name: viewCell.name, x: viewCell.x, y: viewCell.y, conf: viewCell.conf } : null,
			cells: b.cells,
		}
	})
	return {
		state: g.state, scenario: SC, active: ROLE,
		turn: g.turn, phase: g.phase, phaseZh: (PHASE_ZH[g.phase] || {}).zh, phaseRef: (PHASE_ZH[g.phase] || {}).ref,
		phases: D.PHASES,
		card: c ? {
			no: c.no, name: c.name, nameZh: c.nameZh, nameZhDraft: true, epoch: c.epoch,
			effect: c.effect, effectZh: c.effectZh || "", advanceRaw: c.advanceRaw, triggerRaw: c.triggerRaw,
			advances: (c.advances || []).slice(), triggers: (c.triggers || []).slice(),
			retreats: (c.retreats || []).slice(), mods: c.mods || null,
			actions: c.actions, actionsSpecial: c.actionsSpecial, notes: c.notes, notesZh: c.notesZh || "", errata: c.errata,
			img: null,
		} : null,
		fronts: fronts, board: D.BOARD,
		warStatus: { level: g.warStatus, zh: D.WAR_STATUS[g.warStatus] },
		epochUnlocked: Object.assign({}, g.epochUnlocked),
		deck: { remaining: g.draw.length, discard: g.discard.length, total: D.CARDS.length },
		ap: g.ap, apMax: g.apMax, reserveAp: g.reserveAp, actionsUsed: g.actionsUsed,
		card38: g.card38 ? Object.assign({}, g.card38) : null,
		loyalty: Object.assign({}, g.loyalty), nir: D.NIR,
		revolts: NATS.filter(function (n) { return g.loyalty[n] === C.revolt }),
		fortress: { level: g.fortress.level },
		markers: Object.assign({}, g.markers),
		theaters: Object.assign({}, g.theaters), resources: Object.assign({}, g.resources),
		battles: { victories: g.battles.victories.length, stalemates: g.battles.stalemates.length, defeats: g.battles.defeats.length },
		/* 0.12.8：结果盒内的具体标记（前端按名字取 art/he/counters 贴图） */
		battleMarks: {
			victories: g.battles.victories.slice(),
			stalemates: g.battles.stalemates.slice(),
			defeats: g.battles.defeats.slice(),
		},
		kaiser: { phase: g.kaiser.phase, fought: g.kaiser.fought.slice(), results: Object.assign({}, g.kaiser.results), list: D.KAISER },
		nw: g.nw, nwParts: g.nwParts,
		drm: Object.assign({}, g.drm),
		pending: g.pending ? { kind: g.pending.kind, prompt: g.pending.prompt,
			options: g.pending.options.map(function (o) { return { key: o.key, zh: o.zh, disabled: !!o.disabled } }) } : null,
		log: g.log,
		prompt: g.state === "game_over" ? (g.result + " · " + g.victory)
			: (g.pending ? g.pending.prompt : "第 " + g.turn + " 回合 · " + (PHASE_ZH[g.phase] || {}).zh + " " + (PHASE_ZH[g.phase] || {}).ref),
		actions: viewActions(g), undo: canUndo(g),
		result: g.result, victory: g.victory, final: g.final, finalKind: g.finalKind, score: g.score,
		opts: (g.opts || []).slice(), optionalDefs: D.OPTIONAL || [],
		historical: !!g.historical, flags: Object.assign({}, g.flags || {}),
		notes: D.NOTES, meta: D.META,
	}
}

/* ---------------- 导出 ---------------- */
E.scenarios = [SC]
E.scenario_list = [{ id: SC, zh: "哈布斯堡的月蚀", name: "哈布斯堡的月蚀",
	sub: "1914–1918 奥匈帝国 · 单人 · 50 张事件卡 / 五战线 / 民族忠诚", board: D.BOARD.img }]
E.default_scenario = SC
E.is_random_scenario = function () { return false }
E.roles = function () { return [ROLE] }
E.finish = function (g, result, message, kind) { return finish(g, result, message, kind) }
E.query = function (g, player, q) {
	if (q === "board") return D.BOARD
	if (q === "notes") return D.NOTES
	return null
}
E.static_view = { board: D.BOARD, meta: D.META, notes: D.NOTES }
E.dont_snap = function () { return false }
E.__data = D
E.__debug = {
	d6: d6, rnd: rnd, cardOf: cardOf, conductBattle: conductBattle, stepFront: stepFront,
	strategicSites: strategicSites, offensiveDrm: offensiveDrm, runWill: runWill,
	advanceWarStatus: advanceWarStatus, endGameVictory: endGameVictory,
	loyaltyDrm: loyaltyDrm, computeNw: computeNw, totalResources: totalResources, hasOpt: hasOpt,
	setNw: function (g, n) { g.nw = n }, setLoyalty: function (g, n, v) { g.loyalty[n] = v },
	setFront: function (g, id, o) { Object.assign(g.fronts[id], o) },
	setMarker: function (g, k, v) { g.markers[k] = v },
}
return E
})
