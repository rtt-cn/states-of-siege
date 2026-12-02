"use strict"
/* ============================================================================
 * HE×OS 双人合战（Two Player Combined Game）· 规则引擎 S1
 *
 * 同一个模块内新增 scenario id = he-os-combined；不重写 HE / OS，只组合两个
 * 现成引擎并处理规则书 [14.0]–[14.10] 的跨图条款。联机两席位：奥匈 / 奥斯曼。
 *
 * 规则依据：02_素材/剧本/哈布斯堡的月蚀/_work/rules_full.txt
 *   L1549–1923 [14.0]–[14.10]；L2170–2197 Two Player Combined Game Effect Table。
 * 已定口径（用户 2026-11-30 前序会话）：
 *   联机两席位；#48 移除保加利亚标记 = 永久关闭铁路；Skopje 被占 = 暂时关闭；
 *   Till Death / Turkish Naval Effort / Resources Theft 默认关；所有掷骰走同一 seed。
 *
 * UMD：CommonJS 走 module.exports（平台回放 Function(module,exports,require,src)），
 *   浏览器走 root.HEOS_RULES；规则层不依赖 window/document。
 * 本文件是 S1 源码态：尚未在 rules.js 注册，未升版本串、未出包。
 * ========================================================================== */
;(function (root, factory) {
	if (typeof module !== "undefined" && module.exports) module.exports = factory(
		require("./he-rules.js"), require("./os-rules.js"),
		require("./he-data.js"), require("./os-data.js"))
	else root.HEOS_RULES = factory(root.HE_RULES, root.OS_RULES, root.HE_DATA, root.OS_DATA)
})(typeof globalThis !== "undefined" ? globalThis : this, function (HE, OS, HD, OD) {
const E = {}
const SC = "he-os-combined"
const ROLE_HE = "奥匈"
const ROLE_OS = "奥斯曼"
const OS_ROLE = "土耳其"
const UNDO_MAX = 80
const COMB_OPTS = ["till_death", "turkish_naval", "resources_theft"]

/* Iron Cross 卡表（规则书 L2172–2197）。OS 侧 Vittorio Veneto 印刷号 #49，
 * 本项目 os-data.js 实卡为 #48，按实卡号取，不臆造第 49 张卡。 */
const OFFMAP = {
	os: [
		{ no: 12, bv: 2, loc: "Tarnow" },
		{ no: 13, bv: 3, loc: "Udine" },
		{ no: 29, bv: 3, loc: "Przemysl" },
		{ no: 48, bv: 4, loc: "Vittorio Veneto" }
	],
	he: [
		{ no: 14, bv: 3, loc: "Chunuk Bair", front: "gallipoli" },
		{ no: 19, bv: 3, loc: "Kut", front: "mesopotamia" },
		{ no: 41, bv: 5, loc: "Jerusalem", front: "sinai" }
	]
}
const RUSSIAN_CARDS = { he: { 27: "provisional", 36: "bolshevik" }, os: { 35: "provisional", 43: "bolshevik" } }
const KAISER_CARDS = { he: 42, os: 45 }

/* ---------------- 基础工具 ---------------- */
function clone(o) { return JSON.parse(JSON.stringify(o)) }
function log(g, s) { g.log.push(String(s)) }
function rnd(g) { g.rng = (Math.imul(g.rng >>> 0, 1664525) + 1013904223) >>> 0; return g.rng }
function d6(g) { return 1 + Math.floor((rnd(g) / 4294967296) * 6) }
function other(side) { return side === "he" ? "os" : "he" }
function sideOf(g) { return g.active === ROLE_HE ? "he" : "os" }
function sub(g, side) { return side === "he" ? g.he : g.os }
function engine(side) { return side === "he" ? HE : OS }
function engineRole(side) { return side === "he" ? ROLE_HE : OS_ROLE }
function roleOf(side) { return side === "he" ? ROLE_HE : ROLE_OS }
function hasOpt(g, key) { return g.combined.opts.indexOf(key) >= 0 }
function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "") }

function parseOpts(options) {
	const out = []
	const raw = [].concat((options && options.combinedOpt) || [], (options && options.combined) || [], (options && options.opt) || [])
	raw.forEach(function (v) {
		String(v).split(/[,\s]+/).forEach(function (k) {
			if (COMB_OPTS.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k)
		})
	})
	return out
}

function snapshot(g) {
	const c = clone(g)
	/* 0.12.83：记下合并日志长度，撤销时把该步产生的 HE/OS 子日志一起撤掉，
	 * 避免 logCursor 回退后旧条目残留在 g.log 里。 */
	c.logLen = g.log.length
	delete c.log
	delete c.undo
	return c
}
function pushUndo(g) {
	g.undo.push(snapshot(g))
	if (g.undo.length > UNDO_MAX) g.undo.shift()
}
function doUndo(g) {
	const s = g.undo.pop()
	if (!s) { log(g, "[忽略] 没有可撤销的步骤"); return }
	const keepLog = g.log
	const logLen = s.logLen || keepLog.length
	const keys = Object.keys(s)
	keys.forEach(function (k) { delete g[k] })
	keys.forEach(function (k) { g[k] = s[k] })
	g.log = keepLog.slice(0, logLen)
	log(g, "撤销一步 [14.0]")
}

/* ---------------- 初始化 ---------------- */
E.setup = function (seed, scenario, options) {
	const s = (seed === undefined ? 1 : seed) >>> 0
	const o = Object.assign({}, options || {})
	const h = HE.setup(s, "he", o)
	const t = OS.setup(((s ^ 0x85ebca6b) >>> 0) || 1, "ottoman-sunset", o)
	const g = {
		seed: s, rng: (s ^ 0x9e3779b9) >>> 0, rngVer: 2,
		scenario: SC, options: o, roles: [ROLE_HE, ROLE_OS],
		active: ROLE_HE, state: "playing", turnSlot: 0,
		he: h, os: t,
		combined: {
			opts: parseOpts(o),
			seen: { he: h.current, os: t.current },
			bulgariaIn: false, railPermanent: false,
			kaiserArmed: { he: false, os: false }, kaiserTriggered: false,
			kaiserFought: {}, kaiserTurnFought: false,
			narrowsReady: false, narrowsUsed: false,
			offmapQueue: [], theftUsed: false,
			eliminated: [], survivor: null, railAid: null,
			pending: null, pendingSide: null, pendingQueue: [],
			penalties: { balkanDrm: 0, russiaExitBlocked: false, victoryLevelBonus: 0 }
		},
		pending: null, result: null, victory: null, final: null,
		log: [], undo: []
	}
	log(g, "HE×OS 双人合战开局 [14.0]：两席位 = 奥匈 / 奥斯曼；联机按 ?role= 入座，非当前方动作由规则层拒绝")
	log(g, "回合序列 [14.1]：奥匈 ×2 → 奥斯曼 → 此后交替；一方出局后幸存方按单人局继续")
	syncSubLogs(g)
	return g
}
/* 0.12.83：把子局新增日志按发生时刻搬进合并日志。
 * 旧实现在 view() 里先 concat HE 全部 tail 再 concat OS 全部 tail，
 * 导致 HE 推进两回合后底部仍是 OS 开局条目（用户截图反馈）。
 * 现在子局每产一行就即时搬入 g.log，合并日志天然按时间排序。 */
function syncSubLogs(g, only) {
	const c = g.combined
	if (!c) return
	if (!c.logCursor) c.logCursor = { he: 0, os: 0 }
	;(only ? [only] : ["he", "os"]).forEach(function (s) {
		const arr = (sub(g, s) || {}).log || []
		const from = c.logCursor[s] || 0
		for (let i = from; i < arr.length; i++) log(g, "[" + s.toUpperCase() + "] " + arr[i])
		c.logCursor[s] = arr.length
	})
}

function normalizeState(g) {
	if (!g || !g.combined) return
	const c = g.combined
	if (!c.opts) c.opts = parseOpts(g.options)
	if (!c.seen) c.seen = { he: g.he && g.he.current, os: g.os && g.os.current }
	if (!c.logCursor) { c.logCursor = { he: 0, os: 0 }; syncSubLogs(g) }
	if (!c.kaiserArmed) c.kaiserArmed = { he: false, os: false }
	if (!c.kaiserFought) c.kaiserFought = {}
	if (!Array.isArray(c.offmapQueue)) c.offmapQueue = []
	if (!Array.isArray(c.eliminated)) c.eliminated = []
	if (!c.penalties) c.penalties = { balkanDrm: 0, russiaExitBlocked: false, victoryLevelBonus: 0 }
	if (!Array.isArray(c.pendingQueue)) c.pendingQueue = []
}

/* ---------------- 调用底层引擎 ---------------- */
function callSub(g, side, verb, arg, player) {
	const st = sub(g, side)
	if (!st) return null
	/* [14.8] 幸存方对巴尔干战线的永久 −1 DRM：底层 beginTurn 会重置 drm，
	 * 因此在每次下发攻势前注入，保证当次判定读到该惩罚。 */
	if (verb === "offensive" && g.combined.survivor === side) {
		const front = typeof arg === "string" ? arg : (arg && arg.front)
		if (side === "he" && front === "Balkan") {
			st.drm.offFront.Balkan = (st.drm.offFront.Balkan || 0) - 1
			log(g, "[14.8] 幸存方巴尔干攻势 −1 DRM 已注入底层判定")
		} else if (side === "os" && (front === "salonika" || front === "Salonika")) {
			st.drm[front] = (st.drm[front] || 0) - 1
			log(g, "[14.8] 幸存方巴尔干（Salonika）攻势 −1 DRM 已注入底层判定")
		}
	}
	/* [14.8] 同一惩罚也要作用于**推进尝试**的掷骰（HE 巴尔干 5→4 壕沟检定；
	 * 原文 “all advance attempts by the Balkan Front”）。底层 stepFront 读 g.drm.advDrm，
	 * 而 beginTurn 会整体重置 drm，故同样每次下发动作前重注入。
	 * OS 的 Salonika 战线在本引擎是纯自动推进、无掷骰，故无对应注入点（不臆造检定）。 */
	if (g.combined.survivor === side) {
		const pen = (g.combined.penalties && g.combined.penalties.balkanDrm) || -1
		st.drm = st.drm || {}
		st.drm.advDrm = st.drm.advDrm || {}
		if (side === "he") st.drm.advDrm.Balkan = pen
	}
	const before = { turn: st.turn, state: st.state, current: st.current }
	const p = player === "Observer" ? "Observer" : engineRole(side)
	const r = engine(side).action(st, p, verb, arg)
	if (side === "he") g.he = st
	else g.os = st
	syncSubLogs(g, side)
	if (st.current !== before.current) applyCard(g, side, st.current)
	trackTurnEnd(g, side, before)
	return r || st
}

/* ---------------- 抽牌触发的跨图条款 ---------------- */
function suppressSubKaiser(g, side) {
	const st = sub(g, side)
	if (side === "he") { if (st.kaiser) { st.kaiser.phase = false; st.kaiser.allDone = false } }
	else if (st.kaiser) { st.kaiser.active = false }
}
function applyRussian(g, from, cardNo) {
	const kind = RUSSIAN_CARDS[from][cardNo]
	if (!kind) return
	const target = other(from)
	if (g.combined.survivor === target && g.combined.penalties.russiaExitBlocked) {
		log(g, "[14.8] " + roleOf(target) + " 为幸存方，俄国不可退出：忽略 #" + cardNo + " 的俄退出效果")
		return
	}
	if (kind === "provisional") {
		if (target === "os") {
			const f = g.os.fronts.caucasus
			if (f.active) f.pos = Math.max(1, f.pos - 1)
			else { f.active = true; f.pos = 5; g.os.caucasusOutByRevolution = false }
			f.reduced = true
			f.bv = Math.max(1, (f.bv || 2) - 1)
			log(g, "[14.7] 临时政府接管同步至 OS：Caucasus 翻减面并后退/重返（#" + cardNo + "）")
		} else {
			["Polish", "Carpathian"].forEach(function (id) {
				const f = g.he.fronts[id]
				if (f.inPlay && !f.removed) f.pos = Math.max(1, f.pos - 1)
				else { f.inPlay = true; f.removed = false; f.pos = f.max }
				f.weak = true
				f.bv = id === "Polish" ? 2 : 3
				f.unit = id === "Polish" ? "Provisional(2)" : "Brusilov Provisional(3)"
			})
			log(g, "[14.7] 临时政府接管同步至 HE：Polish / Carpathian 翻弱面并后退/重返（#" + cardNo + "）")
		}
	} else {
		if (target === "os") {
			g.os.fronts.caucasus.active = false
			g.os.caucasusOutByRevolution = true
			log(g, "[14.7] 俄国革命同步至 OS：Caucasus 移出地图，可经 #35 重返 [#" + cardNo + "]")
		} else {
			["Polish", "Carpathian"].forEach(function (id) {
				const f = g.he.fronts[id]
				f.inPlay = false; f.removed = true; f.pos = null
			})
			log(g, "[14.7] 俄国革命同步至 HE：Polish / Carpathian 永久移除 [#" + cardNo + "]")
		}
	}
}
function applyCard(g, side, cardNo) {
	const c = g.combined
	const no = Number(cardNo)
	c.seen[side] = cardNo
	if (!no) return
	if (side === "he") {
		if (no === 17) { c.bulgariaIn = true; log(g, "[14.2] HE #17 保加利亚入场：铁路开放条件之一满足") }
		if (no === 42) { c.kaiserArmed.he = true; suppressSubKaiser(g, "he"); log(g, "[14.5] HE 已抽到 Kaiser 卡；底层皇帝会战阶段由合并层接管") }
		if (RUSSIAN_CARDS.he[no]) applyRussian(g, "he", no)
	} else {
		if (no === 45) { c.kaiserArmed.os = true; suppressSubKaiser(g, "os"); log(g, "[14.5] OS 已抽到 Kaiser 卡；底层皇帝会战阶段由合并层接管") }
		if (no === 8) { c.narrowsReady = true; c.narrowsUsed = false; log(g, "[14.4] OS #8 强闯海峡：奥匈可弃最多 2 枚海军资源降低英军 Fortitude") }
		if (RUSSIAN_CARDS.os[no]) applyRussian(g, "os", no)
	}
	const entry = (OFFMAP[side] || []).filter(function (x) { return x.no === no })[0]
	if (entry && c.offmapQueue.indexOf(no) < 0) c.offmapQueue.push(no)
	if (c.kaiserArmed.he && c.kaiserArmed.os && !c.kaiserTriggered) {
		c.kaiserTriggered = true
		log(g, "[14.5] 双方均已抽到 Kaiser 卡 → 皇帝会战触发：奇数战奥匈打、偶数战奥斯曼打，结果同时影响双方")
	}
}

/* ---------------- 回合切换 / 败方惩罚 ---------------- */
function checkBulgariaExit(g) {
	const c = g.combined
	const f = g.he.fronts.Balkan
	if (f && f.inPlay && !f.removed && f.pos >= 4 && !c.railPermanent) {
		c.railPermanent = true
		log(g, "[14.2 / #48] 巴尔干战线回合结束时位于第 4 格或更前 → 保加利亚退出，柏林–巴格达铁路永久关闭")
	}
}
function railOpen(g) {
	const c = g.combined
	const f = g.he.fronts.Balkan
	const skopjeOccupied = !!(f && f.inPlay && !f.removed && f.pos === 3)
	return !!(c.bulgariaIn && !c.railPermanent && !skopjeOccupied)
}
function checkElimination(g) {
	const c = g.combined
	;["he", "os"].forEach(function (side) {
		const st = sub(g, side)
		if (st && st.state === "game_over" && st.result === "失败" && c.eliminated.indexOf(side) < 0) c.eliminated.push(side)
	})
	if (c.eliminated.length && hasOpt(g, "till_death")) {
		;["he", "os"].forEach(function (side) {
			const st = sub(g, side)
			if (st && st.state !== "game_over") {
				engine(side).finish(st, "失败", "团队胜负 [14.10.1]：一方败北，双方同败", "till_death")
				syncSubLogs(g, side)
			}
		})
		E.finish(g, "失败", "[14.10.1] Till Death Do Us Part：一方出局，团队失败", "till_death")
		return
	}
	if (c.eliminated.length === 1 && !c.survivor) {
		const dead = c.eliminated[0], surv = other(dead)
		c.survivor = surv
		c.penalties = { balkanDrm: -1, russiaExitBlocked: true, victoryLevelBonus: 1 }
		if (surv === "he") {
			g.he.battles.defeats.push("对方国家意志")
			g.he.nw = (g.he.nw || 0) - 1
		} else {
			g.os.boxes.Defeats = (g.os.boxes.Defeats || 0) + 1
			if (!g.os.boxMarkers) g.os.boxMarkers = []
			g.os.boxMarkers.push({ box: "Defeats", name: "对方国家意志", src: "combined" })
		}
		log(g, "[14.8] " + roleOf(dead) + " 出局；" + roleOf(surv) + " 按单人局继续，承受巴尔干 −1 DRM、对方 NW 作 Defeat、俄国不可退、胜级 +1")
	}
	if (g.he.state === "game_over" && g.os.state === "game_over" && g.state !== "game_over") {
		const heWin = g.he.result === "胜利", osWin = g.os.result === "胜利"
		finish(g, heWin && osWin ? "胜利" : "失败",
			"两图均结束 [14.8]：HE " + g.he.result + " / OS " + g.os.result, "combined")
	}
}
function advanceTurn(g) {
	const c = g.combined
	if (c.survivor) { g.active = roleOf(c.survivor); return }
	g.turnSlot += 1
	const slot = g.turnSlot
	const side = slot === 0 ? "he" : slot === 1 ? "he" : slot === 2 ? "os" : (slot % 2 === 1 ? "he" : "os")
	g.active = roleOf(side)
	log(g, "[14.1] 切换行动方 → " + g.active + "（turnSlot " + slot + "）")
}
function trackTurnEnd(g, side, before) {
	const st = sub(g, side)
	if (!st) return
	if (side === "he" && st.turn !== before.turn) checkBulgariaExit(g)
	const ended = st.turn !== before.turn || st.state === "game_over"
	if (!ended) return
	checkElimination(g)
	if (g.state !== "game_over") advanceTurn(g)
}
function pendingView(p) {
	return { kind: p.kind, prompt: p.prompt, options: (p.options || []).map(function (o) {
		return { key: o.key, zh: o.zh, disabled: !!o.disabled }
	}) }
}
function drainPendingQueue(g) {
	const c = g.combined
	if (c.pending || !c.pendingQueue.length) return
	const entry = c.pendingQueue.shift()
	c.pending = entry.pending
	c.pendingSide = entry.side
	g.pending = entry.pending
}
function syncPending(g) {
	const c = g.combined
	if (c.pending) { g.pending = c.pending; return }
	const order = g.active === ROLE_HE ? ["he", "os"] : ["os", "he"]
	order.forEach(function (side) {
		const p = sub(g, side) && sub(g, side).pending
		if (!p) return
		const pv = pendingView(p)
		if (!c.pending) { c.pending = pv; c.pendingSide = side; g.pending = pv }
		else if (!c.pendingQueue.some(function (e) { return e.side === side })) c.pendingQueue.push({ side: side, pending: pv })
	})
	if (!c.pending && c.pendingQueue.length) drainPendingQueue(g)
	if (!c.pending) { c.pendingSide = null; g.pending = null }
}

/* ---------------- 跨图动作 ---------------- */
function putResult(g, side, box) {
	const st = sub(g, side)
	if (side === "he") st.battles[box].push("IronCross")
	else {
		const key = box === "victories" ? "Victories" : box === "defeats" ? "Defeats" : "Stalemates"
		st.boxes[key] = (st.boxes[key] || 0) + 1
	}
}
function frontBox(g, side, loc, forcedFront) {
	const V = engine(side).view(sub(g, side), engineRole(side))
	const fronts = V.fronts || []
	const key = norm(loc)
	let candidates = fronts.filter(function (f) {
		return (f.cells || []).some(function (c) { return norm(c.name) === key })
	})
	if (forcedFront) {
		const f = candidates.filter(function (x) { return x.id === forcedFront })[0]
		if (f) candidates = [f]
	}
	if (!candidates.length) return null
	const f = candidates[0]
	const cell = (f.cells || []).filter(function (c) { return norm(c.name) === key })[0]
	return { id: f.id, front: f, pos: cell ? cell.pos : null }
}
function resolveOffmap(g, side, cardNo) {
	const entry = (OFFMAP[side] || []).filter(function (x) { return x.no === Number(cardNo) })[0]
	if (!entry) { log(g, "[忽略] #" + cardNo + " 不在 Iron Cross 跨图战斗表内"); return false }
	const target = other(side)
	const st = sub(g, target)
	if (g.combined.eliminated.indexOf(target) >= 0) {
		putResult(g, side, "defeats")
		log(g, "[14.3-5] #" + entry.no + " 对方已出局：战斗自动判负，结果放 Defeats 盒")
		return true
	}
	const info = frontBox(g, target, entry.loc, entry.front)
	if (!info || !info.pos) {
		putResult(g, side, "stalemates")
		log(g, "[14.3-4] #" + entry.no + " 对方战线未入场/已移除：战斗不发生，结果放 Stalemates 盒")
		return true
	}
	const f = info.front
	const live = target === "he" ? !!f.inPlay && !f.removed : !!f.active
	if (!live) {
		putResult(g, side, "stalemates")
		log(g, "[14.3-4] #" + entry.no + " 对方战线未入场/已移除：战斗不发生，结果放 Stalemates 盒")
		return true
	}
	const pos = Number(f.pos)
	const drm = pos > info.pos ? -(pos - info.pos) : pos < info.pos ? (info.pos - pos) : 0
	const roll = d6(g)
	const total = roll + drm
	const box = roll === 1 || total < entry.bv ? "defeats" : roll === 6 || total > entry.bv ? "victories" : "stalemates"
	putResult(g, side, box)
	log(g, "[14.3] #" + entry.no + " 跨图战斗：" + entry.loc + " 位于第 " + info.pos + " 格，对方在第 " + pos +
		" 格 → DRM " + (drm >= 0 ? "+" : "") + drm + "；掷 " + roll + " = " + total + " vs BV " + entry.bv +
		" → " + ({ victories: "Victory", stalemates: "Stalemate", defeats: "Defeat" }[box]))
	return true
}
function applyRailAid(g, aid) {
	const from = aid.from, to = other(from)
	if (!railOpen(g)) { log(g, "[忽略] [14.2] 铁路未开放，援助无效"); return false }
	if (aid.kind === "reserve") {
		if ((sub(g, from).reserveAp || 0) < 1) { log(g, "[忽略] 发起方无 Reserve Action"); return false }
		sub(g, from).reserveAp -= 1
		sub(g, to).reserveAp = (sub(g, to).reserveAp || 0) + 1
		log(g, "[14.2] 铁路援助：奥匈/奥斯曼双方同意，1 个 Reserve Action 用于对方战区")
		return true
	}
	if (aid.kind === "action") {
		if ((sub(g, from).ap || 0) < 2) { log(g, "[忽略] 发起方不足 2 个行动"); return false }
		sub(g, from).ap -= 2
		sub(g, to).ap = (sub(g, to).ap || 0) + 1
		log(g, "[14.2] 铁路援助：2 换 1，对方获得 1 个行动")
		return true
	}
	if (aid.kind === "marker") {
		const m = aid.marker
		if (m === "asia_korps") {
			if (from !== "os" || !g.os.markers.asiaKorps) { log(g, "[忽略] Asia Korps 只能由 OS 转给 HE"); return false }
			g.os.markers.asiaKorps = false
			g.he.markers.asiaKorps = true
		} else if (m === "german_aid") {
			if (from !== "he" || (g.he.markers.germanAid || 0) < 1) { log(g, "[忽略] German Aid 只能由 HE 转给 OS"); return false }
			g.he.markers.germanAid -= 1
			g.os.markers.germanAid = (g.os.markers.germanAid || 0) + 1
		} else {
			log(g, "[忽略] [14.2] Mackensen / Radio Intercepts / Yildirim 标记不可转移")
			return false
		}
		log(g, "[14.2] 铁路援助：标记 " + m + " 已转入对方战区")
		return true
	}
	log(g, "[忽略] 未知铁路援助类型 " + aid.kind)
	return false
}
function combinedKaiser(g) {
	const c = g.combined
	if (!c.kaiserTriggered) { log(g, "[忽略] [14.5] 双方尚未都抽到 Kaiser 卡"); return false }
	if (c.kaiserTurnFought) { log(g, "[忽略] [14.5] 本回合皇帝会战已打过一次"); return false }
	let no = null
	for (let i = 1; i <= 6; i++) if (!c.kaiserFought[i]) { no = i; break }
	if (no === null) no = d6(g)
	const fighter = c.survivor || (no % 2 === 1 ? "he" : "os")
	const b = HD.KAISER[no - 1]
	const res = fighter === "he" ? (g.he.theaters.Western.resources || 0) : (g.os.resources.Western || 0)
	const drm = Math.min(res, 2)
	const roll = d6(g)
	const total = roll + drm
	const box = roll === 1 || total < b.bv ? "defeats" : roll === 6 || total > b.bv ? "victories" : "stalemates"
	;["he", "os"].forEach(function (side) { putResult(g, side, box) })
	c.kaiserFought[no] = box === "victories" ? "victory" : box === "stalemates" ? "stalemate" : "defeat"
	if (sub(g, "he").kaiser) sub(g, "he").kaiser.results[no] = c.kaiserFought[no]
	if (sub(g, "os").kaiser) sub(g, "os").kaiser.results[no] = box === "victories" ? "Victories" : box === "stalemates" ? "Stalemates" : "Defeats"
	c.kaiserTurnFought = true
	log(g, "[14.5] 皇帝会战第 " + no + " 战由" + roleOf(fighter) + "进行：BV " + b.bv + "，资源 DRM +" + drm +
		"，掷 " + roll + " = " + total + " → " + c.kaiserFought[no] + "（结果同时记入双方）")
	return true
}
function forcingNarrows(g, n) {
	if (!g.combined.narrowsReady || g.combined.narrowsUsed) { log(g, "[忽略] [14.4] 当前不是强闯海峡的弃资源窗口"); return false }
	const count = Math.max(0, Math.min(2, Number(n) || 0))
	if (g.he.theaters.Naval.resources < count) { log(g, "[忽略] [14.4] 奥匈海军资源不足 " + count + " 枚"); return false }
	g.he.theaters.Naval.resources -= count
	if (g.os.narrows.fortitude != null) g.os.narrows.fortitude -= count
	g.combined.narrowsUsed = true
	log(g, "[14.4] 奥匈弃 " + count + " 枚海军资源，英军 Fortitude −" + count)
	return true
}
/* [14.10.2] Turkish Naval Effort（可选规则，默认关）：奥斯曼玩家可弃**海军战区**的 Resources，
 * 每弃 1 枚英军 Fortitude −1（原文 “reduce British Fortitude by one per marker so discarded”）。
 * 本引擎把 #8 强闯海峡原子结算（放 Fortitude → 逐防御掷骰 → 判成败），故把弃资源窗口
 * 前移到 #8 打出之前：弃掉的枚数记在 g.os.narrows.discount，开打时从 Fortitude 起点扣减
 * （os-rules.js forcing_narrows 读取）；等价于原文效果，不新增规则数值。 */
function turkishNaval(g, n) {
	if (!hasOpt(g, "turkish_naval")) { log(g, "[忽略] [14.10.2] Turkish Naval Effort 未启用"); return false }
	const nw = g.os.narrows || (g.os.narrows = {})
	if (nw.resolved) { log(g, "[忽略] [14.10.2] 强闯海峡已结算完，不再弃资源"); return false }
	const avail = (g.os.resources || {}).Naval || 0
	const count = Math.max(0, Math.min(Number(n) || 0, avail))
	if (!count) { log(g, "[忽略] [14.10.2] 海军战区没有可弃的 Resources"); return false }
	g.os.resources.Naval -= count
	nw.discount = (nw.discount || 0) + count
	log(g, "[14.10.2] 土耳其海军出击：弃海军战区 " + count + " 枚 Resources → 强闯海峡（#8）时英军 Fortitude 起点 −" + count +
		"（累计 −" + nw.discount + "，当前海军战区剩 " + g.os.resources.Naval + " 枚）")
	return true
}
function resourceList(g, side) {
	if (side === "he") return Object.keys(g.he.theaters).filter(function (k) { return (g.he.theaters[k].resources || 0) > 0 })
	return Object.keys(g.os.resources).filter(function (k) { return (g.os.resources[k] || 0) > 0 })
}
function resourcesTheft(g, arg) {
	const from = sideOf(g), to = other(from)
	const targetPool = typeof arg === "string" ? arg : (arg && arg.theater)
	if (!targetPool || resourceList(g, to).indexOf(targetPool) < 0) { log(g, "[忽略] [14.10.3] 目标战区无对方 Resources"); return false }
	const roll = d6(g)
	if (roll >= 5) {
		if (to === "he") g.he.theaters[targetPool].resources -= 1
		else g.os.resources[targetPool] -= 1
		const dest = targetPool
		if (from === "he") g.he.theaters[dest].resources = (g.he.theaters[dest].resources || 0) + 1
		else g.os.resources[dest] = (g.os.resources[dest] || 0) + 1
		log(g, "[14.10.3] 偷取 Resources：掷 " + roll + "（5–6 成功），对方 " + targetPool + " −1，己方离屏盒 +1")
	} else {
		let moved = false
		if (from === "he") {
			if (g.he.battles.victories.length) { g.he.battles.stalemates.push(g.he.battles.victories.shift()); moved = true }
		} else if ((g.os.boxes.Victories || 0) > 0) {
			g.os.boxes.Victories -= 1
			g.os.boxes.Stalemates = (g.os.boxes.Stalemates || 0) + 1
			const i = (g.os.boxMarkers || []).findIndex(function (m) { return m.box === "Victories" })
			if (i >= 0) g.os.boxMarkers.splice(i, 1)
			moved = true
		}
		log(g, "[14.10.3] 偷取 Resources：掷 " + roll + "（1–4 失败）" + (moved ? "，己方 1 个 Victory → Stalemate" : "，己方无 Victory，无事发生"))
	}
	return true
}

/* ---------------- 待决 ---------------- */
function startRailAid(g, aid) {
	const c = g.combined
	if (!railOpen(g)) { log(g, "[忽略] [14.2] 铁路未开放，无法援助"); return false }
	if (["reserve", "action", "marker"].indexOf(aid.kind) < 0) { log(g, "[忽略] 未知铁路援助类型"); return false }
	c.railAid = Object.assign({}, aid, { from: sideOf(g) })
	c.railReturnSide = sideOf(g)
	c.pending = { kind: "rail_agree", prompt: "[14.2] 对方请求通过柏林–巴格达铁路援助：" + aid.kind + "，是否同意？",
		options: [{ key: "rail:yes", zh: "同意" }, { key: "rail:no", zh: "不同意" }] }
	g.active = roleOf(other(sideOf(g)))
	c.pendingSide = other(c.railReturnSide)
	log(g, "[14.2] 铁路援助需双方同意：已切到对方席位等待裁决")
	return true
}
function resolvePending(g, key) {
	const c = g.combined
	if (c.pending && c.pending.kind === "rail_agree") {
		const aid = c.railAid
		c.pending = null
		g.pending = null
		c.pendingSide = null
		if (c.railReturnSide) g.active = roleOf(c.railReturnSide)
		if (key === "rail:yes" && aid) applyRailAid(g, aid)
		else log(g, "[14.2] 对方拒绝铁路援助，不发生转移")
		c.railAid = null
		return
	}
	const side = c.pendingSide
	c.pending = null
	g.pending = null
	c.pendingSide = null
	if (side) callSub(g, side, "resolve_choice", key, engineRole(side))
}

/* ---------------- 视图动作 ---------------- */
function viewActions(g) {
	if (g.state === "game_over") return null
	if (g.pending) {
		const keys = (g.pending.options || []).filter(function (o) { return !o.disabled }).map(function (o) { return o.key })
		return keys.length ? { resolve_choice: keys } : {}
	}
	const c = g.combined
	const side = sideOf(g)
	const A = { next_phase: 1, concede: 1 }
	if (g.undo.length) A.undo = 1
	const sv = engine(side).view(sub(g, side), engineRole(side))
	Object.keys(sv.actions || {}).forEach(function (k) {
		if (["next_phase", "resolve_choice", "undo", "concede"].indexOf(k) < 0) A[side + "_" + k] = sv.actions[k]
	})
	if (c.offmapQueue.length) A.combined_offmap = c.offmapQueue.slice()
	if (railOpen(g)) A.combined_rail_aid = ["reserve", "action", "marker"]
	if (c.kaiserTriggered && !c.kaiserTurnFought) A.combined_kaiser = 1
	if (c.narrowsReady && !c.narrowsUsed) A.combined_narrows = 1
	if (hasOpt(g, "resources_theft") && !c.theftUsed) A.combined_theft = resourceList(g, other(side))
	/* [14.10.2] Turkish Naval Effort：只在奥斯曼行动时列出（原文由土耳其玩家操作），
	 * 参数 = 一次弃几枚；上限取海军战区现有 Resources（#8 已结算完则不再列）。 */
	if (hasOpt(g, "turkish_naval") && side === "os" && !(g.os.narrows && g.os.narrows.resolved)) {
		const naval = (g.os.resources || {}).Naval || 0
		if (naval > 0) A.combined_naval = [1, 2, 3].filter(function (n) { return n <= naval })
	}
	return A
}

/* ---------------- 对外接口 ---------------- */
E.roles = function () { return [ROLE_HE, ROLE_OS] }
E.scenarios = [SC]
E.scenario_list = [{
	id: SC, zh: "哈布斯堡的月蚀·双人合战", name: "哈布斯堡的月蚀·双人合战",
	sub: "1914–1918 HE + OS 合并局 · 联机两席位 · 规则书 [14.0]–[14.10]",
	board: "art/he/board.png"
}]
E.default_scenario = SC
E.is_random_scenario = function () { return false }
E.dont_snap = function () { return false }
E.static_view = { board: "art/he/board.png", meta: { combined: true }, markers: [] }
E.finish = function (g, result, message, kind) {
	if (!g || g.state === "game_over") return g
	g.state = "game_over"
	g.result = result || "失败"
	g.victory = message || ""
	g.final = { schema: "combined", kind: kind || "", result: g.result, turnSlot: g.turnSlot, he: g.he && g.he.result, os: g.os && g.os.result }
	log(g, "======== 终局：" + g.result + (g.victory ? " · " + g.victory : "") + " ========")
	return g
}
E.action = function (g, player, verb, arg) {
	if (!g) return null
	normalizeState(g)
	if (verb === "undo") { doUndo(g); syncPending(g); return g }
	if (g.state === "game_over") return g
	const pendingRole = g.combined.pendingSide ? roleOf(g.combined.pendingSide) : null
	const allowed = player === g.active || player === "Observer" || (verb === "resolve_choice" && player === pendingRole)
	if (!allowed) {
		log(g, "[忽略] " + player + " 不是当前行动者（当前 " + g.active + "）[14.1]")
		return g
	}
	const A = viewActions(g) || {}
	if (!(verb in A)) { log(g, "[忽略] 当前不可执行 " + verb); return g }
	/* 参数校验按字符串比对：平台 serialize 后参数可能是 "12" 而不是 12（0.12.78 起兼容） */
	if (Array.isArray(A[verb]) && !(arg && typeof arg === "object") &&
		!A[verb].some(function (x) { return String(x) === String(arg) })) { log(g, "[忽略] " + verb + " 参数 " + arg + " 不在可选项内"); return g }
	pushUndo(g)
	if (verb === "resolve_choice") resolvePending(g, arg)
	else if (verb === "next_phase") callSub(g, sideOf(g), "next_phase", undefined, player)
	else if (verb === "concede") {
		engine(sideOf(g)).finish(sub(g, sideOf(g)), "失败", "主动投降", "concede")
		syncSubLogs(g, sideOf(g))
		checkElimination(g)
	} else if (verb.indexOf("he_") === 0 || verb.indexOf("os_") === 0) {
		const side = verb.slice(0, 2)
		callSub(g, side, verb.slice(3), arg, player)
	} else if (verb === "combined_offmap") {
		const c = g.combined
		const side = sideOf(g)
		if (c.offmapQueue.indexOf(Number(arg)) < 0) log(g, "[忽略] 该 Iron Cross 卡未在本回合抽出")
		else { resolveOffmap(g, side, arg); c.offmapQueue.splice(c.offmapQueue.indexOf(Number(arg)), 1) }
	} else if (verb === "combined_rail_aid") {
		startRailAid(g, Object.assign({}, arg || {}, { kind: typeof arg === "string" ? arg : (arg && arg.kind) }))
	} else if (verb === "combined_kaiser") combinedKaiser(g)
	else if (verb === "combined_narrows") forcingNarrows(g, arg)
	else if (verb === "combined_naval") turkishNaval(g, arg)
	else if (verb === "combined_theft") { if (resourcesTheft(g, arg)) g.combined.theftUsed = true }
	checkElimination(g)
	syncPending(g)
	return g
}
E.view = function (g, player) {
	normalizeState(g)
	const c = g.combined
	const side = sideOf(g)
	const hv = HE.view(g.he, ROLE_HE)
	const ov = OS.view(g.os, OS_ROLE)
	return {
		state: g.state, scenario: SC, active: g.active,
		yourRole: player === ROLE_OS ? ROLE_OS : player === ROLE_HE ? ROLE_HE : "Observer",
		turn: g.turnSlot + 1, turnSlot: g.turnSlot, phase: (side === "he" ? g.he.phase : g.os.phase),
		he: hv, os: ov, combined: clone(c),
		pending: g.pending ? clone(g.pending) : null,
		prompt: g.pending ? g.pending.prompt : "",
		actions: viewActions(g),
		log: g.log.slice(),
		undo: g.undo.length,
		result: g.result, victory: g.victory, final: g.final ? clone(g.final) : null,
		railOpen: railOpen(g)
	}
}
E.query = function (g, player, q) {
	if (!g) return null
	if (q === "board") return { he: HE.query(g.he, ROLE_HE, "board"), os: OS.query(g.os, OS_ROLE, "board") }
	if (q === "notes") return { rule: "[14.0]–[14.10]", combined: clone(g.combined) }
	return null
}
E.__data = { he: HD, os: OD }
E.__debug = {
	SC: SC, ROLE_HE: ROLE_HE, ROLE_OS: ROLE_OS, OS_ROLE: OS_ROLE,
	rnd: rnd, d6: d6, railOpen: railOpen, applyCard: applyCard,
	checkBulgariaExit: checkBulgariaExit, resolveOffmap: resolveOffmap, combinedKaiser: combinedKaiser,
	applyRussian: applyRussian, checkElimination: checkElimination,
	setRng: function (g, n) { g.rng = n >>> 0 },
	forceCard: function (g, side, no) { applyCard(g, side, no); sub(g, side).current = no },
	setRail: function (g, o) { Object.assign(g.combined, o || {}) }
}
return E
})
