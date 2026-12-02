"use strict"
/* ============================================================================
 * 我们必须禀报天皇（We Must Tell the Emperor · WMTE）· RTT 规则引擎 0.10.0
 * 四面楚歌模块 states-of-siege 的第四个 scenario（同模块 scenario 变体，不新建模块目录）。
 *
 * 实装范围（P5，条款号逐一写进日志便于核对）：
 *   [3.0] 设置            [4.0] 五阶段流程           [5.0] 事件卡与时代牌堆
 *   [6.0]–[6.6] 部队移动 / 挺进阻碍 / 日本被入侵 / 神风获得
 *   [7.0]–[7.3.3] 资源：上限 6、损失溢出、崩溃、奖励面
 *   [8.0]–[8.5.3] 行动：攻击 / 撤退 / 击出 / 战斗 / 强化 / 资源 / 美国潜艇
 *   [9.0]–[9.4] 管理：战败判定 / 重置 / 石油流动与生产 / 入侵准备
 *   [10.0]–[10.3] 神风标记（战斗表 / 神风攻击 / 支援 +1DRM）
 *   [11.0] 胜负（崩溃 / 军事胜利 / 生存性胜利 / 三档失败）
 *   [7.3.2] 威望武士道重掷（0.12.73 后补：格 6 每回合 1 次，攻击/击出/资源/设防/入侵准备）
 *   03 扩展：[8.6] 撤出驻华师团   [9.4] 入侵准备   [11.0] 锦标赛 VP   [12.5] 完整版（滇缅公路）
 *
 * ── 明确**不实装**（数据未识别，红线：绝不臆造）────────────────────────────
 *   · [8.3] 战斗行动结算：CHART 视觉转录（N-04 verified=false）→ 掷 1d6 取档，按英文原文字面解析并自动执行资源/撤退/工事效果；未识别项原样留日志交玩家手动执行。
 *   · [9.4] 入侵准备：扩展包开启时自动掷 1d6，抵抗值 [4]（取自 03_扩展规则-中文.md）→ >4 翻要塞面、否则翻入侵面并禁神风（已实装）；非扩展局不触发。
 *   · [12.0] 可选规则（创建页复选框，g.options 存储）：
 *       · expansion（扩展包总开关）→ 接通 [9.4] 入侵准备自动掷骰；苏联单位[#59]/撤出驻华师团[8.6]/锦标赛 VP[11.0]
 *         三项均已实装（见 playCard / doWithdraw / scoreOf）。
 *       · historical [12.1] → 60 张按印刷号升序排一副（已实现）。
 *       · european_war [12.2] → #41 打出 + 晚期开始英/美军翻 [4] 面（已实现，g.opts12_2）。
 *       · forgotten_theater [12.5] → 完整版：①强制同时采用 12.2（setup 里自动置 opts12_2，规则原文「并且同时采用可选规则12.2」）；
 *         ②缅甸/马来亚防御工事（BV3）开局进可用格，可在英国战线马来亚[3]/缅甸[4]（allied_fortified）筑垒，
 *         [8.4.2] 掷骰 > BV 放置；③**缅甸筑垒成功** → 滇缅公路截断：中国 [4]→[3]，此后每次进攻中国前掷 d6（1–3 则本次 -1DRM）；
 *         ④英军推进到缅甸[4]或更近（pos ≤ 4）→ 中国翻回 [4]。③④ 的边角口径（「美国支援中国」对应卡、击出是否算「进攻」）见 06 §12.D。
 *       · knockout_simple [12.3] → 击出不再算 8.2.3 数值：自然点数 5 或 6 即成功（DRM/BV 不参与判定）。
 *       · kamikaze_unlimited [12.4] → 任一盟军占据日本本岛（格 0）时，取消「每回合仅 1 枚神风」限制，
 *         且单次神风攻击可叠用多枚（n 枚 = +n 修正，规则原文「2 个神风单位可获得 +2 的修正值」按线性推定）。
 *   · 卡面「挺进单位 / 撤退」与「DRM 标记」已于 0.11.0 结构化（N-14 收口）：
 *     45 张有挺进单位、51 张有 DRM；军事阶段入口 autoMoves() 按卡面自动移动，
 *     抽卡即 autoDrm() 自动登记（管理阶段 [9.2] 收回）。卡面没写 / 未识别的一律不猜
 *     （如「对日军」这类规则书无定义的 DRM），仍留手动 DRM 登记口。
 *     0.11.3：手动「挺进 / 撤退」补正**不再在军事阶段常态开放** —— [6.0]/[6.2]/[6.3]
 *     的部队移动只由卡牌事件或战斗结果触发，玩家没有自由挪战线的行动；此前玩家可借
 *     补正按钮反复撤退，在最高格触发免费击出把多条战线移出游戏。
 *   · #39（被压制的特鲁克和拉包尔）：按 [8.4.1] 把岛屿防御工事 Island[2] 放入可用格（永不移出游戏）；
 *     同卡资源行「日军-1 / 石油-1」仍因 res_partial 走手动（N-10），日志分开写明。
 *   · #60（无条件投降）：last_card_only 末张逻辑之外，再实装后半「神风 +1DRM 改为仅对日本本土、掷骰后生效」——
 *     引擎自动结算，「掷骰后生效」等价于直接计入 +1；「先看骰再决定」需手动口径，登记 06 §12.D。
 *   · 资源行动判定值「向上值」规则书未给数值表 → 按当前格号推定（N-15）。
 *   · Luzon 框型：规则书 [8.2.4] 例文明写为盟军设防区域（-1DRM），2026-11-11 读图确认后 BOARD.frame 现判 allied_fortified →
 *     按例文取 -1 并登记 N-16。
 *
 * 三套编号（红线）：printed_card_no 01–60 / row_id 51–110（不参与规则）/ gpid 0–29。
 * ========================================================================== */
;(function (root, factory) {
	if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./wmte-data.js"))
	else root.WMTE_RULES = factory(root.WMTE_DATA || {})
})(typeof globalThis !== "undefined" ? globalThis : this, function (D) {
const E = {}
const SC = "wmte"
/* 玩家阵营：规则书 [1.0]「你作为玩家将领导日本」 */
const ROLE = "日本"
const UNDO_MAX = 60
/* [7.3.2] 武士道：威望标记在（最大）格 6 时生效 */
const BUSHIDO_SPACE = 6

/* [4.0] 五阶段 */
const PHASES = [
	{ id: "headline", zh: "头条阶段", ref: "[4.0] 1" },
	{ id: "military", zh: "军事行动阶段", ref: "[4.0] 2" },
	{ id: "resource", zh: "资源阶段", ref: "[4.0] 3" },
	{ id: "command", zh: "指令阶段", ref: "[4.0] 4" },
	{ id: "admin", zh: "管理阶段", ref: "[4.0] 5" },
]
const PHASE = {}
PHASES.forEach(function (p) { PHASE[p.id] = p })

const FRONT_IDS = ["nimitz", "macarthur", "abda", "british", "china", "soviet"]
const US_FRONTS = ["nimitz", "macarthur"]
/* 苏联与中国共用同一条轨道（03 [5.0]），格位数据取中国战线 */
const TRACK_OF = { soviet: "china" }
const RES_IDS = ["army", "prestige", "oil"]

/* 地图框型 → 攻击 DRM（[8.2.4] / [8.4.6] / 图例）
 * island 深绿椭圆＝Island Space（可筑垒/可神风）；regular 白方框；
 * allied_fortified 黑虚线 -1；hawaii_fortified 红虚线 -2；knock_out 红实线 -2（且可用击出攻击）；
 * java_oil 棕框油井（ABDA 专用）。 */
const FRAME_DRM = {
	island: 0, regular: 0, "-": 0, "": 0,
	allied_fortified: -1, hawaii_fortified: -2, knock_out: -2, java_oil: 0,
}
/* [8.2.4] 例文明写 Luzon 属盟军设防区域（-1DRM）；2026-11-11 BOARD.frame 已判 allied_fortified，FRAME_OVERRIDE 保留为权威 -1 来源（见 N-16） */
const FRAME_OVERRIDE = { "macarthur:2": { drm: -1, src: "[8.2.4] 例文（Luzon 盟军设防区域）" } }

/* ---------------- 随机数（LCG，随状态快照一起撤销 / 回放） ---------------- */
function rnd(g) {
	g.rng = (Math.imul(g.rng >>> 0, 1664525) + 1013904223) >>> 0
	return g.rng
}
function roll(g) { return (rnd(g) % 6) + 1 }
function shuffle(g, arr) {
	const a = arr.slice()
	for (let i = a.length - 1; i > 0; i--) {
		const j = rnd(g) % (i + 1)
		const t = a[i]; a[i] = a[j]; a[j] = t
	}
	return a
}

/* ---------------- 基础工具 ---------------- */
function log(g, s) { g.log.push(s) }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v) }
function cardOf(no) { return D.CARDS.filter(function (c) { return c.no === no })[0] || null }
function cardByPrinted(no) { return D.cardByNo ? D.cardByNo(no) : null }
function trackIdOf(id) { return TRACK_OF[id] || id }
function trackDef(id) { return (D.BOARD.fronts || {})[trackIdOf(id)] || null }
function cellsOf(id) {
	const t = trackDef(id)
	return (t && t.cells) ? t.cells : []
}
function frontMax(id) {
	const cs = cellsOf(id)
	return cs.length ? cs[cs.length - 1].pos : 1
}
function cellAt(id, pos) {
	if (pos === 0) return homeCell()
	const cs = cellsOf(id)
	for (let i = 0; i < cs.length; i++) if (cs[i].pos === pos) return cs[i]
	return null
}
function homeCell() {
	const b = (D.BOARD.boxes || []).filter(function (x) { return x.id === "japan_home" })[0]
	if (b) return { pos: 0, en: "JAPAN", zh: "日本本岛", x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, frame: "regular" }
	return { pos: 0, en: "JAPAN", zh: "日本本岛", x: 3435, y: 985, frame: "regular" }
}
/* [2.1] 版图语汇：方形区域＝（大的、重叠的）领土，圆形区域＝岛屿及其周围区域。
 * 2026-11-29 S-E：形状与框线/DRM 拆成两个正交属性——cell.island 记形状，cell.frame 记框线与设防 DRM。
 * 岛屿类规则（[8.4.2] 岛屿工事可放格 / [10.2] 神风攻击 / [10.3] 神风支援）一律判形状，不看 frame。 */
function isIslandCell(c) { return !!(c && (c.island === true || c.frame === "island")) }
function boxOf(id) {
	const b = (D.BOARD.boxes || []).filter(function (x) { return x.id === id })[0]
	if (!b) return null
	return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, zh: b.zh }
}
function frontZh(id) { return (D.FRONTS[id] || {}).zh || id }
function resZh(k) { return (D.RESOURCES[k] || {}).zh || k }
function F(g, id) { return g.fronts[id] }
function isActive(g, id) {
	const f = F(g, id)
	return !!f && f.inPlay && f.active && f.pos !== null
}
function isKnocked(g, id) {
	const f = F(g, id)
	return !!f && !!f.knocked
}
function armyMax(g) {
	/* [8.6.1] 每个撤退标记占掉陆-海军轨道一格，可用上限随之下降 */
	const used = (g.withdraw && g.withdraw.placed) ? g.withdraw.placed.length : 0
	return Math.max(0, ((D.RESOURCES.army || {}).max || 6) - used)
}
function resMax(g, k) {
	if (k === "army") return armyMax(g)
	const def = D.RESOURCES[k] || {}
	return (typeof def.max === "number") ? def.max : 6
}

/* ---------------- 撤销：整状态 JSON 快照（排除 undo/log，含 seed/rng） ---------------- */
function snapshot(g) {
	const o = {}
	Object.keys(g).forEach(function (k) {
		if (k === "undo" || k === "log") return
		o[k] = JSON.parse(JSON.stringify(g[k]))
	})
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

/* ---------------- 待决（[6.3]/[9.4]/#42 等需要玩家裁决的选项） ---------------- */
function setPending(g, kind, prompt, options) {
	g.pending = {
		kind: kind, prompt: prompt,
		options: options.map(function (o) { return { key: o.key, zh: o.zh, disabled: !!o.disabled } }),
	}
}
function resolveChoice(g, key) {
	const p = g.pending
	if (!p) { log(g, "[忽略] 当前没有待决项"); return }
	const opt = p.options.filter(function (o) { return o.key === key })[0]
	if (!opt || opt.disabled) { log(g, "[忽略] 待决选项 " + key + " 不可用"); return }
	g.pending = null
	const k = String(key)
	if (p.kind === "battle_retreat") {
		log(g, "[8.3] 战斗表结果：选择 " + frontZh(k) + " 撤退一格")
		doRetreat(g, k)
		return
	}
	if (p.kind === "battle_fortify") {
		const q = k.split("|"), st = g.fortUnits[q[0]]
		if (!st || st.state !== "box" || battleFortTargets(g).indexOf(k) < 0) {
			log(g, "[8.3] 该放置格已不可用，" + k + " 按战斗表原文交玩家手动执行"); return
		}
		const fp = (q[1] || "").split(":"), fid = fp[0], fpos = Number(fp[1])
		placeFort(g, q[0], fid, fpos, "（战斗表结果，不掷骰、不额外花行动）")
		return
	}
	if (p.kind === "choose_advance") {
		doAdvance(g, k, true)
		return
	}
	if (p.kind === "invasion_prep") {
		if (k === "repelled") {
			g.fortUnits.homeland.face = "fort"
			log(g, "[9.4] 入侵准备抵抗成功：本土要塞翻回要塞面，恢复阻挡与万岁突击")
		} else {
			g.fortUnits.homeland.face = "invasion"
			g.flags.banzaiForbidden = true
			log(g, "[9.4] 入侵准备抵抗失败：本土要塞保持「入侵准备」面 —— 不阻挡挺进、禁止万岁突击")
		}
		return
	}
	if (p.kind === "british_4") {
		if (k === "yes") {
			g.fronts.british.bv = 4
			g.fronts.british.face4 = true
			log(g, "[#41] 英国战线翻至 [4] 面（可选）")
		} else {
			log(g, "[#41] 英国保持 [3] 面")
		}
		return
	}
	if (p.kind === "oil_drm") {
		if (k === "skip") { log(g, "[7.3.3] 放弃石油生产加成"); return }
		if (k === "fort") {
			g.drmOil = { front: null, fort: true }
			log(g, "[7.3.3] +1DRM 放在可用防御单位上（下次筑垒生效）")
			return
		}
		g.drmOil = { front: k.replace(/^front:/, ""), fort: false }
		log(g, "[7.3.3] +1DRM 放在 " + frontZh(g.drmOil.front) + " 上（下次攻击该战线生效）")
		return
	}
	if (p.kind === "bushido") {
		const ctx = g.bushidoCtx
		g.bushidoCtx = null
		if (k !== "yes" || !ctx) { log(g, "[7.3.2] 放弃武士道重掷，保留原结果"); return }
		bushidoRoll(g, ctx)
		return
	}
	if (p.kind === "kami_count") {
		const ctx = g.kamiCtx
		g.kamiCtx = null
		if (!ctx) { log(g, "[12.4] 神风枚数待决上下文丢失，本次不执行"); return }
		const n = clamp(Number(k) || 1, 1, g.kamikaze.available)
		performKamikazeAttack(g, ctx.id, n)
		return
	}
	if (p.kind === "kami_after_roll") {
		/* [10.0] #60「掷骰后生效」：先掷出 5，再由玩家决定是否追加 1 枚神风 */
		const ctx = g.kamiCtx
		g.kamiCtx = null
		if (!ctx || !ctx.banzaiAfterRoll) { log(g, "[#60] 神风追加待决上下文丢失，本次不追加"); return }
		if (k !== "yes") { log(g, "[#60] 放弃神风追加：万岁突击保持无效果"); return }
		if (g.kamikaze.available <= 0) { log(g, "[10.0] 没有可用神风标记，追加无效"); return }
		g.kamikaze.available -= 1
		g.kamikaze.used += 1
		if (!kamikazeFree(g)) g.kamikazeUsedThisTurn = true
		log(g, "[#60] 掷骰后消耗 1 枚神风：+1DRM → 6，万岁突击转为成功（本回合 1 枚上限已占用）")
		banzaiSuccess(g, ctx.id)
		return
	}
	log(g, "[忽略] 未知待决类型 " + p.kind)
}

/* ---------------- 终局 ---------------- */
function finish(g, result, message, kind) {
	if (g.state === "game_over") return g
	g.state = "game_over"
	g.result = result || "失败"
	g.victory = message || ""
	g.final = { schema: "survival", kind: kind || "", turn: g.turn, card: g.current }
	log(g, "======== 终局：" + g.result + (g.victory ? " · " + g.victory : "") + " ========")
	return g
}

/* ---------------- 牌堆（[3.0] 设置 6 / [5.0] 加牌 / #53 #59 #60 特殊） ---------------- */
function cardsOfEpoch(ep) {
	return D.CARDS.filter(function (c) { return c.epoch === ep }).map(function (c) { return c.no })
}
/* 早期：#1 顶、#19 底；中期：#20 顶、其余洗混；晚期：#41 顶、其余洗混 */
function buildPile(g, ep, src) {
	const all = src || cardsOfEpoch(ep)
	const first = { early: 1, mid: 20, late: 41 }[ep]
	const last = { early: 19, mid: null, late: null }[ep]
	const rest = all.filter(function (n) { return n !== first && n !== last })
	const pile = shuffle(g, rest)
	if (last !== null) pile.push(last)
	pile.unshift(first)
	return pile
}
function unrevealedCount(g) {
	const p = g.piles || {}
	return (g.stack ? g.stack.length : 0) + ((p.early || []).length) + ((p.mid || []).length) + ((p.late || []).length)
}
function nextEpoch(ep) { return ep === "early" ? "mid" : (ep === "mid" ? "late" : null) }

function drawCard(g) {
	if (g.state === "game_over") return
	let guard = 0
	while (guard++ < 8) {
		if (!g.stack.length) {
			const ne = nextEpoch(g.epoch)
			if (!ne) { survival(g); return }
			g.epoch = ne
			const src = (g.piles[ne] && g.piles[ne].length) ? g.piles[ne] : cardsOfEpoch(ne)
			g.stack = buildPile(g, ne, src)
			g.piles[ne] = []
			log(g, "[5.0] " + ({ early: "早期", mid: "中期", late: "晚期" })[ne] + "战争牌堆洗入抽牌堆（" +
				g.stack.length + " 张，" + (ne === "mid" ? "#20 首张" : "#41 首张") + "）")
		}
		const no = g.stack.shift()
		const c = cardOf(no)
		if (!c) { log(g, "[异常] 卡号 " + no + " 不在数据层"); continue }
		/* #59 [03 5.0] / #60：晚期战争最后几张才执行，否则压回牌堆底再抽 */
		if ((c.special && c.special.flags || []).indexOf("conditional_skip") >= 0 && g.stack.length >= 4) {
			g.stack.push(no)
			log(g, "[#" + c.printed_card_no + "] 苏联宣战需在晚期倒数几张打出：仍有 " + g.stack.length +
				" 张未打出 → 压回牌堆底 [03 5.0]")
			continue
		}
		if ((c.special && c.special.flags || []).indexOf("last_card_only") >= 0 && g.stack.length >= 1) {
			g.stack.push(no)
			log(g, "[#" + c.printed_card_no + "] 无条件投降必须是最后一张：仍有 " + g.stack.length +
				" 张未打出 → 压回牌堆底 [03 5.0]")
			continue
		}
		playCard(g, c)
		return
	}
	log(g, "[异常] 连续 8 次未能抽出可执行卡，终止抽卡")
}

function playCard(g, c) {
	g.current = c.no
	g.discard.push(c.no)
	g.ap = 0
	g.apUsed = 0
	g.cardResApplied = false
	g.resManual = false
	g.movedThisPhase = false
	g.movedFronts = {}
	g.attackActionsUsed = 0
	g.battleDone = false
	/* 9 张「见战斗表」卡卡面没有行动点数字（c.ap=null），行动点印在 Chart.jpg 的战役行
	 * （CHART.battles[*].ap = 2/3/4）。旧实现一律取 0 → 这些卡的指令阶段完全没有行动点，
	 * 战斗表也无从支付。此处按已转录的战斗表数值回填，并在日志标明来源待终校。 */
	let cardAp = (typeof c.ap === "number") ? c.ap : 0
	if (c.chart_ref && c.chart_ref !== "pending") {
		const cb = (D.CHART.battles || {})[c.chart_ref]
		if (cb && typeof cb.ap === "number") {
			cardAp = cb.ap
			log(g, "[8.3] #" + c.printed_card_no + " 卡面「见战斗表」未印行动点，按 Chart.jpg 转录取 " +
				cardAp + " 行动点")
		}
	}
	g.apTotal = cardAp
	g.rotatedThisTurn = []
	g.drm = { front: {}, res: {}, fort: 0, all: 0 }
	g.kamiSupport = null
	g.kamikazeUsedThisTurn = false
	g.banzaiDone = false
	g.knockoutThisTurn = false
	g.subsMoved = false
	g.withdrawThisTurn = false
	g.chinaAdvanced = false
	g.oilProduced = false
	/* [7.3.2] 武士道重掷每回合 1 次：随回合（每张头条卡）重置 */
	g.bushidoUsedThisTurn = false
	g.bushidoCtx = null
	g.kamiCtx = null
	log(g, "第 " + g.turn + " 回合 · 头条：#" + c.printed_card_no + " " + c.title_zh +
		"（" + ({ early: "早期", mid: "中期", late: "晚期" })[c.epoch] + "，" +
		(typeof c.ap === "number" ? c.ap + " 行动点" : c.command_text) + "）")

	/* 特殊卡（口径来自 wmte-data.js SPECIAL_CARDS，不在此处新造规则） */
	const flags = (c.special && c.special.flags) || []
	if (flags.indexOf("elite_bonus_lost") >= 0 && g.flags.elite) {
		g.flags.elite = false
		log(g, "[7.3.1] #19 中途岛已打出：陆-海军精锐 +1DRM 永久失效")
	}
	if (flags.indexOf("kamikaze_intro") >= 0) grantKamikaze(g, "#48 神风攻击")
	if (flags.indexOf("enable_china_withdraw") >= 0) {
		g.withdraw.enabled = true
		if (g.fronts.china.bv === 4) {
			g.fronts.china.bv = 3
			log(g, "[8.6] 国共合作破裂：中国战线翻至 [3] 面；本局起可执行撤军行动")
		} else log(g, "[8.6] 国共合作破裂：本局起可执行撤军行动")
	}
	if (flags.indexOf("no_china_withdraw") >= 0) {
		if (g.withdraw.enabled || g.withdraw.markers > 0) {
			g.withdraw.markers = 0
			g.withdraw.enabled = false
			log(g, "[8.6.3] #" + c.printed_card_no + " 打出：此后禁止撤军行动，剩余撤退标记移出游戏")
		} else {
			g.withdraw.enabled = false
			log(g, "[8.6.3] #" + c.printed_card_no + " 打出：此后禁止撤军行动")
		}
	}
	if (flags.indexOf("soviet") >= 0) {
		if (!g.fronts.soviet.inPlay) {
			g.fronts.soviet.inPlay = true
			g.fronts.soviet.pos = 1
			g.fronts.soviet.active = true
			g.fronts.soviet.space = cellAt("china", 1) ? cellAt("china", 1).en : "Manchuria"
			log(g, "[#59] 苏联对日宣战：Manchuria[1] 放置 Soviet[4]（与中国共用轨道，独立运作）[03 5.0]")
		} else log(g, "[#59] 苏联已在场，不重复放置")
	}
	if (flags.indexOf("late_epoch_first") >= 0) {
		US_FRONTS.forEach(function (id) {
			if (g.fronts[id].bv === 3) {
				g.fronts[id].bv = 4
				log(g, "[#41] " + frontZh(id) + " 翻至 [4] 面（美国战线增强）")
			}
		})
		if (g.opts12_2) {
			g.fronts.british.bv = 4
			g.fronts.british.face4 = true
			log(g, "[#41] 欧洲战事（可选）：英国战线翻至 [4] 面（斯利姆将军）")
		} else {
			setPending(g, "british_4", "[#41] 英国战线是否也翻至 [4] 面？（可选，按卡面明文）", [
				{ key: "yes", zh: "翻至 [4]（斯利姆将军）" },
				{ key: "no", zh: "保持 [3]" },
			])
		}
	}
	if (flags.indexOf("next_card_only") >= 0) {
		g.flags.cancelNextAdvance = true
		log(g, "[#51] 仅作用于下一张牌：下回合可取消 1 个军队的挺进（挺进时自动消耗）")
	}
	/* #42/#53「选择 1 个战线前进」由军事阶段的 autoMoves 弹待决（卡面明文，不臆造选项） */
	if (c.pending_choice && !(c.moves && c.moves.choose_one)) {
		log(g, "[提示] #" + c.printed_card_no + " 卡面带「?」选择项，请按实体卡面手动作业")
	}
	if (c.chart_ref === "pending") log(g, "[提示] #" + c.printed_card_no + " 标注「见战斗表」，请按实体战斗表手动结算")
	if (c.res === null) log(g, "[提示] #" + c.printed_card_no + " 资源行未识别，本卡资源不自动结算，请按实体卡手动结算")
	else if (c.res_partial) log(g, "[提示] #" + c.printed_card_no + " 资源行部分未识别，本卡资源不自动结算，请按实体卡手动结算")
	/* 2026-11-16 · H38：明文 [8.5.3] 潜艇轨迹由卡牌事件推进，不是每回合自动、也不是玩家手点。
	 * 卡面 res_text 写的是绝对档位： #35「移动 US Subs 至 -1 DRM」、 #47「至 -2 DRM」→ 直接落到该档。 */
	const SUB_CARD_LEVEL = { 35: 1, 47: 2 }
	if (SUB_CARD_LEVEL[c.no] !== undefined) {
		const target = SUB_CARD_LEVEL[c.no]
		const cur = g.resources.us_subs || 0
		if (target > cur) {
			g.resources.us_subs = target
			log(g, "[8.5.3] #" + c.printed_card_no + " 美国潜艇推进至 " + target + " 档（此后石油掷骰 " + (-target) + " DRM）")
		} else log(g, "[8.5.3] #" + c.printed_card_no + " 美国潜艇已在 " + cur + " 档，不再前进")
	}
	/* [8.4.1] #39（被压制的特鲁克和拉包尔）：岛屿防御工事 Island[2] 放入可用格（永不移出游戏） */
	if (c.no === 39) placeIslandFort(g, "#39 被压制的特鲁克和拉包尔")
	/* [12.5] #50（美国支援中国）：中国战线翻回 [4] 面 —— 与「英军夺回缅甸」并列的第二条恢复路径。
	 * 原文只写「中国重新翻回[4]（或因『美国支援中国』）」，未说滇缅公路随之恢复；
	 * 故只恢复战斗值，公路仍被截断时进攻中国前的 d6 −1DRM 继续（口径见 06 §12.D D-8①）。 */
	if (c.no === 50) {
		if (g.fronts.china.bv === 4) {
			log(g, "[#50] 美国支援中国：中国战线已在 [4] 面，无需翻回")
		} else {
			g.fronts.china.bv = 4
			log(g, "[#50] 美国支援中国：中国战线翻回 [4] 面" +
				(g.flags.burmaRoadCut ? "（滇缅公路仍被截断 → 进攻中国前的 d6 −1DRM 继续）" : ""))
		}
	}
	/* #60（无条件投降）后半：神风 +1DRM 改为「仅对日本本土、掷骰后生效」 */
	if (c.no === 60) {
		g.flags.kamiHomelandOnly = true
		log(g, "[#60] 无条件投降：神风 +1DRM 改为仅对日本本土，且「掷骰后生效」" +
			"（万岁突击掷出 5 时询问是否追加 1 枚；[10.3] 支援对非本土目标一律拒绝）")
	}
	autoDrm(g)
	checkKamikazeGate(g)
}
/* [8.4.1] Island[2] 入可用格：永不移出游戏（与 Solomons 工事不同，#31 不移除它） */
function placeIslandFort(g, why) {
	const st = g.fortUnits.island
	if (!st) return
	if (st.state === "box") { log(g, "[8.4.1] 岛屿防御工事已在可用格，不重复放置"); return }
	if (st.state === "map") { log(g, "[8.4.1] 岛屿防御工事已在版图上，无需再放回可用格"); return }
	const fromOil = (st.state === "oil")
	st.state = "box"; st.front = null; st.pos = null
	log(g, "[8.4.1] " + why + "：" + fortZh("island") + " 放入可用格（永不移出游戏）" +
		(fromOil ? "；它原先压着石油轨道的「No Oil Rolls」格，改为工事后石油能否掷骰仍按 [9.3] 状态判定" : ""))
}

/* ---------------- 神风（[6.5] / [10.0]） ---------------- */
function grantKamikaze(g, why) {
	if (g.kamikaze.given) { log(g, "[10.0] 神风标记已发放过，不重复（" + why + "）"); return }
	g.kamikaze.given = true
	g.kamikaze.available = 3
	log(g, "[6.5]/[10.0] " + why + "：立即获得 3 个神风标记，放入可用格")
}
function checkKamikazeGate(g) {
	if (g.epoch !== "late" || g.kamikaze.given) return
	const hit = US_FRONTS.filter(function (id) {
		const f = g.fronts[id]
		return f.inPlay && f.pos !== null && f.pos <= 2
	})
	if (hit.length) grantKamikaze(g, hit.map(frontZh).join("/") + " 抵达轨道格 2")
}

/* ---------------- 资源（[7.0]–[7.3.3]） ---------------- */
function loseOverflow(g, want) {
	/* [7.1] 损失溢出：先陆-海军，再威望，最后石油（顺序为规则书明文） */
	let rem = want
	const order = ["army", "prestige", "oil"]
	for (let i = 0; i < order.length && rem > 0; i++) {
		const k = order[i]
		const take = Math.min(g.resources[k] || 0, rem)
		if (take > 0) { g.resources[k] -= take; rem -= take }
	}
	if (rem > 0) log(g, "[7.1] 三条轨道均已为 0，剩余 " + rem + " 点损失无法满足")
	return rem
}
function applyRes(g, k, delta, why) {
	const cur = g.resources[k] || 0
	if (delta > 0) {
		const cap = resMax(g, k)
		const nv = Math.min(cap, cur + delta)
		g.resources[k] = nv
		if (nv - cur < delta) log(g, "[7.1] " + resZh(k) + " 已达上限 " + cap + "，溢出 " + (delta - (nv - cur)) + " 点丢失")
	} else if (delta < 0) {
		const take = Math.min(cur, -delta)
		g.resources[k] = cur - take
		const rem = (-delta) - take
		if (rem > 0) {
			log(g, "[7.1] " + resZh(k) + " 只剩 " + take + " 点，损失溢出 " + rem + " 点按「陆-海军→威望→石油」顺序扣除")
			loseOverflow(g, rem)
		}
	}
	if (why) log(g, why)
	checkCollapse(g)
}
function checkCollapse(g) {
	if (g.state === "game_over") return
	if (g.resources.army === 0 && g.resources.prestige === 0 && g.resources.oil === 0)
		finish(g, "失败", "完全崩溃（三条资源轨道同时为 0）[7.2]/[11.0]", "collapse")
}

/* ---------------- 移动（[6.0]–[6.6]） ---------------- */
function fortAt(g, id, pos) {
	const keys = ["homeland", "island", "solomons", "burma_malaya"]
	for (let i = 0; i < keys.length; i++) {
		const u = g.fortUnits[keys[i]]
		if (u && u.state === "map" && u.front === id && u.pos === pos) return keys[i]
	}
	return null
}
function homelandBlocks(g) {
	const h = g.fortUnits.homeland
	return !!h && h.state === "map" && h.face === "fort"
}
/* 挺进一格（pos-1）；[6.4] 目标区有防御工事则先掷骰判定 */
function doAdvance(g, id, quiet) {
	const f = F(g, id)
	if (!f || !f.inPlay) { log(g, "[忽略] " + frontZh(id) + " 不在场"); return false }
	if (f.knocked) { returnRoll(g, id); if (g.movedFronts) g.movedFronts[id] = true; return false }
	if (!f.active) { log(g, "[忽略] " + frontZh(id) + " 非激活"); return false }
	if (f.pos === null || f.pos <= 0) { log(g, "[忽略] " + frontZh(id) + " 已在日本本岛 [6.6]"); return false }
	if (g.movedFronts && g.movedFronts[id] && !quiet) { log(g, "[忽略] 本回合军事阶段已移动过 " + frontZh(id)); return false }
	const to = f.pos - 1
	/* [6.4] 阻碍挺进 */
	if (to === 0 && homelandBlocks(g)) {
		const r = roll(g)
		log(g, "[6.4] " + frontZh(id) + " 挺进日本本岛：掷 " + r + " vs 本土要塞 BV" +
			g.forts.homeland + (r <= g.forts.homeland ? " → 被阻挡，停留原地" : " → 通过"))
		if (r <= g.forts.homeland) return false
	}
	const fid = fortAt(g, id, to)
	if (fid && to !== 0) {
		const bv = g.forts[fid] || 0
		const r = roll(g)
		log(g, "[6.4] " + frontZh(id) + " 挺进第 " + to + " 格有防御工事[" + bv + "]：掷 " + r +
			(r <= bv ? " → 被阻挡，停留原地" : " → 通过，防御工事留在原地 [8.4.5]"))
		if (r <= bv) return false
	}
	f.pos = to
	f.space = (cellAt(id, to) || {}).en || null
	f.active = true
	if (id === "china" && !quiet) g.chinaAdvanced = true
	if (g.flags.cancelNextAdvance) {
		g.flags.cancelNextAdvance = false
		log(g, "[#51] 取消本次挺进：" + frontZh(id) + " 停留原地（下一张牌生效）")
		f.pos = to + 1
		f.space = (cellAt(id, to + 1) || {}).en || null
		return false
	}
	log(g, "[6.0] " + frontZh(id) + " 挺进至第 " + f.pos + " 格 " + (f.space || "日本本岛"))
	g.movedFronts[id] = true
	/* [12.5] 英军位置变化即同步滇缅公路状态（夺回缅甸 → 公路恢复） */
	moveNotify(g, id)
	checkKamikazeGate(g)
	return true
}
function doRetreat(g, id) {
	const f = F(g, id)
	if (!f || !f.inPlay || f.pos === null) { log(g, "[忽略] " + frontZh(id) + " 不在场"); return false }
	if (f.knocked) { log(g, "[8.2.2] " + frontZh(id) + " 已击出（未使用格），撤退无效"); return false }
	const max = frontMax(id)
	if (f.pos >= max) {
		/* [8.2.2] 已在最高编号格：撤退视为一次**免费**击出攻击（不消耗行动 / 资源，
		 * 只有原始骰 5/6 成功）。[8.2.3] 明文「每回合只允许一次击出攻击（这包括 8.2.2）」
		 * 且 ABDA 不适用击出 —— 0.11.3 补齐：此前这三条与 movedFronts 全漏，玩家可在
		 * 军事阶段借「手动补正·撤退」反复触发，把印度 / 澳大利亚 / 中国等逐条击出，
		 * 凑满 3 个直接触发 [11.0] 军事胜利。 */
		if (id === "abda") { log(g, "[8.2.3] ABDA 不适用击出攻击（到 Java 后翻面退出游戏），本次免费击出无效"); return false }
		if (g.knockoutThisTurn) { log(g, "[8.2.3] 每回合只允许一次击出攻击（含 [8.2.2] 免费击出），本次撤退无效"); return false }
		g.knockoutThisTurn = true
		if (g.movedFronts) g.movedFronts[id] = true
		const r = roll(g)
		log(g, "[8.2.2] " + frontZh(id) + " 已在最高格 " + max + "：撤退转为免费击出，掷 " + r +
			(r >= 5 ? " → 击出成功" : " → 未成功"))
		if (r >= 5) {
			knockOut(g, id, "免费击出 [8.2.2]")
		} else {
			/* [7.3.2]「任何失败的攻击（包括击出尝试）」：免费击出同属击出尝试（[8.2.2]「视为一次免费的击出攻击」） */
			offerBushido(g, {
				ref: "8.2.2", label: "免费击出（" + frontZh(id) + "）", kind: "knockout", id: id,
				drm: 0, target: 0, targetLabel: "自然 5/6", natural5: true,
				natural5note: "（[8.2.2] 免费击出：只有原始骰 5 或 6 才成功）",
			})
		}
		return true
	}
	if (!f.active) { log(g, "[8.2.2] " + frontZh(id) + " 非激活，撤退无效果"); return false }
	f.pos = f.pos + 1
	f.space = (cellAt(id, f.pos) || {}).en || null
	if (g.movedFronts) g.movedFronts[id] = true
	/* [8.2.2] 卡牌/战斗导致的撤退不旋转，本回合仍可被攻击 */
	log(g, "[8.2.2] " + frontZh(id) + " 撤退至第 " + f.pos + " 格 " + (f.space || "") + "（不旋转，本回合仍可被攻击）")
	moveNotify(g, id)
	return true
}
function knockOut(g, id, why) {
	const f = F(g, id)
	f.knocked = true
	f.active = false
	g.knocked.push({ id: id, turn: g.turn, why: why || "" })
	applyResNoCheck(g, "prestige", +1)
	log(g, "[8.2.3] " + frontZh(id) + " 被击出：置于未使用格（非激活），威望 +1；被击出累计 " + g.knocked.length + "/3")
	checkMilitaryVictory(g)
}
function applyResNoCheck(g, k, delta) {
	const cur = g.resources[k] || 0
	if (delta > 0) g.resources[k] = Math.min(resMax(g, k), cur + delta)
	else if (delta < 0) g.resources[k] = Math.max(0, cur + delta)
}
function returnRoll(g, id) {
	/* [8.2.3] 非激活单位被要求挺进时掷骰返回：> BV 返回最高格，≤ BV 留在未使用格并累积 +1DRM */
	const f = F(g, id)
	const bv = f.bv || 0
	const bonus = g.knockedDrm[id] || 0
	const r = roll(g)
	const total = r + bonus
	log(g, "[8.2.3] " + frontZh(id) + " 重组检查：掷 " + r + (bonus ? " + 累积 DRM " + bonus : "") +
		" = " + total + " vs BV" + bv + (total > bv ? " → 返回战场" : " → 仍留未使用格"))
	if (total > bv) {
		f.knocked = false
		f.active = true
		f.pos = frontMax(id)
		f.space = (cellAt(id, f.pos) || {}).en || null
		g.knocked = g.knocked.filter(function (k) { return k.id !== id })
		g.knockedDrm[id] = 0
		log(g, "[8.2.3] " + frontZh(id) + " 返回轨道最高格 " + f.pos + " 并重新激活")
	} else {
		g.knockedDrm[id] = bonus + 1
		log(g, "[8.2.3] " + frontZh(id) + " 累积 +1DRM（下次重组检查用）")
	}
}

/* ---------------- 战斗掷骰（攻击 / 击出） ---------------- */
function frameDrm(g, id, pos) {
	const key = trackIdOf(id) + ":" + pos
	if (FRAME_OVERRIDE[key]) return FRAME_OVERRIDE[key].drm
	const c = cellAt(id, pos)
	return FRAME_DRM[(c && c.frame) || "-"] || 0
}
function attackDrm(g, id, extra) {
	let d = 0
	const parts = []
	if (g.flags.elite && g.epoch === "early") { d += 1; parts.push("精锐+1 [7.3.1]") }
	const cardDrm = ((g.drm.front[id] || 0) + (g.drm.all || 0))
	if (cardDrm) { d += cardDrm; parts.push("卡面 DRM " + (cardDrm > 0 ? "+" : "") + cardDrm) }
	if (g.drmOil && g.drmOil.front === id) { d += 1; parts.push("石油生产+1 [7.3.3]") }
	if (g.kamiSupport === id) { d += 1; parts.push("神风支援+1 [10.3]") }
	const fd = frameDrm(g, id, F(g, id).pos)
	if (fd) { d += fd; parts.push("设防区域 " + fd + " [8.2.4]") }
	if (extra) { d += extra.n; parts.push(extra.zh) }
	return { n: d, zh: parts.join("，") }
}
function rollLine(g, raw, drm, target, label) {
	const tot = raw + drm
	const nat = (raw === 1) ? "（原始 1，必失败 [8.1]）" : (raw === 6 ? "（原始 6，必成功 [8.1]）" : "")
	return "[" + label + "] 掷 " + raw + (drm ? (drm > 0 ? "+" : "") + drm + "=" + tot : "") +
		" vs " + target + nat
}
function attackOk(raw, drm, target) {
	if (raw === 1) return false
	if (raw === 6) return true
	return raw + drm > target
}

/* ---------------- [7.3.2] 威望的武士道精神加成（重掷） ----------------
 * 原文：「允许玩家冒险每回合重掷一次任何失败的攻击（包括击出尝试）、资源或设防行动掷骰
 * （仅限这些；不能为战斗或万岁突击/神风攻击重掷）。如果武士道加成的重掷也失败，玩家立即失去 1（-1）威望。把标记移到格 5。」
 * 扩展 [9.4] 另明文「若拥有武士道奖励（详见 7.3.2），可重掷此次骰子」→ 入侵准备抵抗掷骰同样适用。
 * 实现口径：掷骰失败时若威望在格 6 且本回合未用过，弹一次「重掷 / 不重掷」待决（不自动替玩家冒险）；
 * 重掷走同一条判定（原始 1 必失败 / 6 必成功），仍失败则立即 -1 威望。 */
function bushidoReady(g) {
	return (g.resources.prestige || 0) >= BUSHIDO_SPACE && !g.bushidoUsedThisTurn
}
function offerBushido(g, ctx) {
	if (!bushidoReady(g)) return false
	/* 已有一个待决时不叠加（连续自动移动里多张牌都可能失败，只保第一个上下文，避免覆盖丢失） */
	if (g.pending) return false
	g.bushidoCtx = ctx
	setPending(g, "bushido", "[7.3.2] 武士道（威望在格 " + BUSHIDO_SPACE + "）：本次" + ctx.label +
		"掷骰失败，可重掷一次。每回合限 1 次；重掷仍失败则立即 -1 威望（标记回到格 5）；" +
		"战斗表 / 万岁突击 / 神风不可重掷", [
		{ key: "yes", zh: "重掷（仍失败则 -1 威望）" },
		{ key: "no", zh: "不重掷，保留本次结果" },
	])
	log(g, "[7.3.2] 武士道可用：本回合可对这 1 次失败掷骰重掷一次")
	return true
}
function bushidoRoll(g, ctx) {
	g.bushidoUsedThisTurn = true
	const raw = roll(g)
	const ok = ctx.natural5 ? (raw >= 5) : attackOk(raw, ctx.drm || 0, ctx.target)
	let tail
	if (ctx.natural5) tail = ctx.natural5note || "（自然点数 5 或 6 即成功）"
	else {
		tail = (ctx.drm ? (ctx.drm > 0 ? "+" : "") + ctx.drm + "=" + (raw + ctx.drm) : "") +
			" vs " + (ctx.targetLabel || ("BV" + ctx.target)) +
			(raw === 1 ? "（原始 1，必失败 [8.1]）" : raw === 6 ? "（原始 6，必成功 [8.1]）" : "")
	}
	log(g, "[" + ctx.ref + " 武士道重掷] 掷 " + raw + tail + (ok ? " → 成功" : " → 仍失败"))
	if (ok) { bushidoSuccess(g, ctx); return }
	applyResNoCheck(g, "prestige", -1)
	log(g, "[7.3.2] 武士道重掷仍失败：立即 -1 威望（标记移回格 5），现为 " + g.resources.prestige)
	checkCollapse(g)
}
function bushidoSuccess(g, ctx) {
	if (ctx.kind === "attack") { attackSuccess(g, ctx.id, "武士道重掷后"); return }
	if (ctx.kind === "knockout") { knockOut(g, ctx.id, "武士道重掷 [7.3.2]"); return }
	if (ctx.kind === "gain") { applyRes(g, ctx.res, +1, "[8.5] " + resZh(ctx.res) + " +1（武士道重掷成功）"); return }
	if (ctx.kind === "fortify") { placeFort(g, ctx.unit, ctx.id, ctx.pos, "（武士道重掷成功 [7.3.2]）"); return }
	if (ctx.kind === "invasion") {
		g.fortUnits.homeland.face = "fort"
		g.flags.banzaiForbidden = false
		log(g, "[9.4] 武士道重掷成功：入侵准备抵抗成功 → 本土要塞翻回「要塞」面，恢复阻挡与万岁突击")
	}
}

/* ---------------- [12.4] 神风特攻（玩家优势） ----------------
 * 原文：任一盟军部队占据「日本本土区域」时，忽略「每回合仅可使用 1 次神风攻击」的限制（10.0）；
 * 玩家可自由使用所有可用神风标记，甚至可在单次掷骰中使用多个（2 个 = +2 修正值）。 */
function kamikazeFree(g) {
	if (!g.options.kamikaze_unlimited) return false
	return FRONT_IDS.some(function (id) {
		const f = g.fronts[id]
		return f.inPlay && f.pos === 0
	})
}

/* ---------------- 玩家行动（[8.0]） ---------------- */
function spendAp(g, n, label) {
	if (g.ap + n > g.apTotal) {
		log(g, "[忽略] 行动点不足：本卡共 " + g.apTotal + " 点，已用 " + g.ap + "，还需 " + n + "（" + label + "）[8.0]")
		return false
	}
	g.ap += n
	return true
}
/* [8.2.5] 陆-海军或石油为 0 时，本回合只能有 1 个攻击/战斗行动，且禁止击出 */
function attackBlocked(g) {
	const zero = (g.resources.army === 0 || g.resources.oil === 0)
	if (zero && g.attackActionsUsed >= 1)
		return "陆-海军或石油为 0：本回合只能进行 1 次攻击/战斗 [8.2.5]"
	return null
}
function attackSuccess(g, id, tag) {
	/* [8.2] 攻击成功＝目标前线沿轨道「向后」移动一格＝远离日本＝编号 +1（与 [6.0] 挺进 pos-1 相反）。
	 * 旧实现误写 pos-1，把盟军前线往日本推，方向反了（用户 2026-11-11 实机反馈）。 */
	const f = F(g, id)
	const max = frontMax(id)
	f.rotated = true
	g.rotatedThisTurn.push(id)
	if (f.pos >= max) {
		log(g, "[8.2] " + frontZh(id) + " 已在最高格 " + max + "：" + (tag || "") +
			"攻击成功但无格可退（该格应使用击出攻击 [8.2.3]）")
		return
	}
	f.pos = f.pos + 1
	f.space = (cellAt(id, f.pos) || {}).en || null
	log(g, "[8.2] " + frontZh(id) + " " + (tag || "") + "后退一格至第 " + f.pos + " 格 " + (f.space || "") +
		" 并旋转 90°（远离日本；本回合不能再被攻击）")
	if (f.pos >= max) log(g, "[8.2.3] " + frontZh(id) + " 已退至最高格 " + max + "（红框设防）：此后只能以击出攻击处理")
	moveNotify(g, id)
}
function doAttack(g, id) {
	const f = F(g, id)
	if (!f || !f.inPlay) { log(g, "[忽略] " + frontZh(id) + " 不在场"); return }
	if (f.knocked) { log(g, "[忽略] " + frontZh(id) + " 已被击出，先等重组检查 [8.2.3]"); return }
	if (f.rotated) { log(g, "[8.2] " + frontZh(id) + " 本回合已被击退过，不能再攻击"); return }
	if (f.pos === 0) { log(g, "[忽略] " + frontZh(id) + " 已在日本本岛，请用万岁突击 [8.2.6]"); return }
	if (f.pos >= frontMax(id)) { log(g, "[忽略] " + frontZh(id) + " 已在最高格（红框设防），普通攻击无格可退，请用击出攻击 [8.2.3]"); return }
	const blk = attackBlocked(g)
	if (blk) { log(g, "[忽略] " + blk); return }
	if (!spendAp(g, 1, "攻击")) return
	/* [12.5] 滇缅公路截断：每次进攻中国前掷 d6，1–3 则本次 -1DRM（与攻击本身是两次独立掷骰） */
	let extra = null
	if (id === "china" && g.flags.burmaRoadCut) {
		const road = roll(g)
		if (road <= 3) {
			extra = { n: -1, zh: "滇缅公路 -1 [12.5]" }
			log(g, "[12.5] 滇缅公路已被截断：进攻中国前掷 d6 = " + road + " → 本次攻击 -1DRM（驼峰航线/敌后游击）")
		} else log(g, "[12.5] 滇缅公路已被截断：进攻中国前掷 d6 = " + road + " → 本次无修正")
	}
	const d = attackDrm(g, id, extra)
	const raw = roll(g)
	const ok = attackOk(raw, d.n, f.bv)
	log(g, rollLine(g, raw, d.n, "BV" + f.bv, "8.2 攻击 " + frontZh(id)) +
		(d.zh ? "；" + d.zh : "") + (ok ? " → 成功" : " → 失败"))
	g.attackActionsUsed = (g.attackActionsUsed || 0) + 1
	if (g.kamiSupport === id) { g.kamikaze.available -= 1; g.kamikaze.used += 1; log(g, "[10.3] 神风支援标记已消耗"); g.kamiSupport = null }
	if (ok) attackSuccess(g, id, "")
	else offerBushido(g, {
		ref: "8.2", label: "攻击 " + frontZh(id), kind: "attack", id: id,
		drm: d.n, target: f.bv, targetLabel: "BV" + f.bv,
	})
	checkCollapse(g)
}
function doKnockout(g, id) {
	const f = F(g, id)
	if (!f || !f.inPlay) { log(g, "[忽略] " + frontZh(id) + " 不在场"); return }
	if (id === "abda") { log(g, "[8.2.3] ABDA 不适用击出攻击（到 Java 后翻面退出游戏）"); return }
	if (f.knocked) { log(g, "[忽略] " + frontZh(id) + " 已被击出"); return }
	const max = frontMax(id)
	if (f.pos !== max) { log(g, "[8.2.3] 只有位于轨道最高格 " + max + " 的前线才能被击出（" + frontZh(id) + " 在第 " + f.pos + " 格）"); return }
	if (g.knockoutThisTurn) { log(g, "[8.2.3] 每回合只允许一次击出攻击"); return }
	if ((g.resources.army || 0) < 1 || (g.resources.oil || 0) < 1) { log(g, "[8.2.3] 击出需要至少 1 陆-海军 + 1 石油"); return }
	if (attackBlocked(g)) { log(g, "[忽略] " + attackBlocked(g)); return }
	if (!spendAp(g, 2, "击出攻击")) return
	applyResNoCheck(g, "oil", -1)
	g.knockoutThisTurn = true
	g.attackActionsUsed = (g.attackActionsUsed || 0) + 1
	/* [12.3] 简化击出（玩家优势）：不必按 8.2.3 计算击出数值，自然点数 5 或 6 即成功 */
	const simple = !!g.options.knockout_simple
	/* [12.5] 击出同属「进攻」（[8.2.3]「击出是一种特殊的攻击」）→ 进攻中国前同样先掷公路骰。
	 * 2026-11-29 用户确认 D-8②：击出算进攻，公路骰照掷；[12.3] 简化击出不计算 DRM，故公路骰不适用。 */
	let roadNote = null
	if (id === "china" && g.flags.burmaRoadCut) {
		if (simple) {
			log(g, "[12.5] 滇缅公路已被截断：击出中国前本应掷 d6，但 [12.3] 简化击出按自然点数判定、不计算 DRM → 公路骰不适用")
		} else {
			const road = roll(g)
			if (road <= 3) {
				roadNote = { n: -1, zh: "滇缅公路 -1 [12.5]" }
				log(g, "[12.5] 滇缅公路已被截断：击出中国前掷 d6 = " + road + " → 本次击出 -1DRM（驼峰航线/敌后游击）")
			} else log(g, "[12.5] 滇缅公路已被截断：击出中国前掷 d6 = " + road + " → 本次无修正")
		}
	}
	const d = simple ? { n: 0, zh: "" } : attackDrm(g, id, roadNote)
	const raw = roll(g)
	const ok = simple ? (raw >= 5) : attackOk(raw, d.n, f.bv)
	if (simple) {
		log(g, "[12.3] 简化击出 " + frontZh(id) + "：掷 " + raw + "（自然点数 5 或 6 即成功，不计算击出数值/BV）" +
			"；消耗 2 行动 + 1 石油" + (ok ? " → 成功" : " → 失败"))
	} else {
		log(g, rollLine(g, raw, d.n, "BV" + f.bv, "8.2.3 击出 " + frontZh(id)) +
			(d.zh ? "；" + d.zh : "") + "；消耗 2 行动 + 1 石油" + (ok ? " → 成功" : " → 失败"))
	}
	if (ok) knockOut(g, id, simple ? "简化击出 [12.3]" : "击出攻击")
	else offerBushido(g, {
		ref: "8.2.3", label: "击出 " + frontZh(id), kind: "knockout", id: id,
		drm: d.n, target: f.bv, targetLabel: "BV" + f.bv, natural5: simple,
		natural5note: simple ? "（[12.3] 自然点数 5 或 6 即成功，不计算 DRM/BV）" : null,
	})
	checkCollapse(g)
}
/* ---------------- [8.3] 战斗表（Chart.jpg 视觉转录，N-04 verified=false 待英文原版终校） ----------------
 * 三档结果为英文原文（wmte-data.js CHART.battles[*].rolls）。本段按字面把原子效果解析成
 * 结构化动作并自动执行；解析不出来的原样写日志交玩家手动执行，绝不猜语义。
 * 支付依据 CHART.cost「消耗 1 行动 或 1 神风标记；无 DRM、不可重掷」；battles[*].ap 是该卡
 * 的 AP 总额，不是战斗行动的消耗（旧实现把 b.ap 误写成战斗表消耗且只打日志，本轮更正）。
 */
const BATTLE_RES = { "ARMY-NAVY": "army", "PRESTIGE": "prestige", "OIL": "oil" }
const BATTLE_FRONT = { "NIMITZ": "nimitz", "MACARTHUR": "macarthur" }
function parseBattleRoll(text) {
	const out = []
	String(text || "").split(";").forEach(function (seg) {
		const s = seg.trim()
		if (!s) return
		let m
		if (/^No Effect$/i.test(s)) { out.push({ t: "none", raw: s }); return }
		m = /^([+-]\d+)\s+(ARMY-NAVY|PRESTIGE|OIL)$/i.exec(s)
		if (m) { out.push({ t: "res", k: BATTLE_RES[m[2].toUpperCase()], d: Number(m[1]), raw: s }); return }
		m = /^Retreat the (NIMITZ|MACARTHUR) unit to the West Coast space$/i.exec(s)
		if (m) { out.push({ t: "west_coast", id: BATTLE_FRONT[m[1].toUpperCase()], raw: s }); return }
		m = /^Retreat the (NIMITZ) or (MACARTHUR) unit one space \(player's choice\)$/i.exec(s)
		if (m) { out.push({ t: "retreat_choice", ids: [BATTLE_FRONT[m[1].toUpperCase()], BATTLE_FRONT[m[2].toUpperCase()]], raw: s }); return }
		m = /^Retreat the (NIMITZ|MACARTHUR) unit one space$/i.exec(s)
		if (m) { out.push({ t: "retreat", id: BATTLE_FRONT[m[1].toUpperCase()], raw: s }); return }
		if (/^Place a Fortification marker/i.test(s)) { out.push({ t: "fortify", raw: s }); return }
		out.push({ t: "manual", raw: s })
	})
	return out
}
function battleFortTargets(g) {
	return fortTargets(g).filter(function (k) { return k.indexOf("island|") === 0 || k.indexOf("burma_malaya|") === 0 })
}
function execBattleRoll(g, b, text) {
	const name = b.zh || b.en
	log(g, "      → 本档原文：" + text)
	parseBattleRoll(text).forEach(function (e) {
		let f, opts
		switch (e.t) {
			case "none":
				log(g, "[8.3] " + name + "：" + e.raw + " → 无效果"); return
			case "res":
				applyRes(g, e.k, e.d, "[8.3] " + name + "：" + e.raw + " → " + resZh(e.k) + " " + (e.d > 0 ? "+" : "") + e.d)
				return
			case "retreat":
				log(g, "[8.3] " + name + "：" + e.raw)
				doRetreat(g, e.id)
				return
			case "west_coast":
				f = F(g, e.id)
				if (!f || !f.inPlay || f.knocked) { log(g, "[8.3] " + frontZh(e.id) + " 不在场，无法退至 West Coast（此项按原文手动执行）"); return }
				f.pos = frontMax(e.id)
				f.space = (cellAt(e.id, f.pos) || {}).en || null
				if (g.movedFronts) g.movedFronts[e.id] = true
				log(g, "[8.3] " + name + "：" + e.raw + " → " + frontZh(e.id) + " 退至最高格 " + f.pos + "（West Coast，不旋转）")
				return
			case "retreat_choice":
				opts = e.ids.filter(function (id) { const x = F(g, id); return x && x.inPlay && !x.knocked && x.active }).map(function (id) {
					return { key: id, zh: frontZh(id) + " 撤退一格" }
				})
				if (!opts.length) { log(g, "[8.3] 两条战线均不在场/非激活，" + e.raw + " 无效果"); return }
				setPending(g, "battle_retreat", "[8.3] " + name + " 战斗表：" + e.raw + " —— 请选择哪条战线撤退一格", opts)
				log(g, "[待决] 战斗表结果需要玩家选择撤退战线")
				return
			case "fortify":
				opts = battleFortTargets(g).map(function (k) {
					const q = k.split("|")[1].split(":")
					const c = cellAt(q[0], Number(q[1])) || {}
					return { key: k, zh: frontZh(q[0]) + " 第 " + q[1] + " 格 " + (c.zh || c.en || "") }
				})
				if (!opts.length) { log(g, "[8.3] 当前没有可放置的岛屿防御工事目标（可用格无工事 / 无日本控制的岛屿格）→ " + e.raw + " 按原文交玩家手动执行"); return }
				setPending(g, "battle_fortify", "[8.3] " + name + " 战斗表：" + e.raw + " —— 请选择放置格（直接放置，不掷骰、不额外花行动）", opts)
				log(g, "[待决] 战斗表结果需要玩家选择防御工事放置格")
				return
			default:
				log(g, "[提示] 战斗表效果未能按字面解析，按原文手动执行：" + e.raw)
		}
	})
}
function doBattle(g, how) {
	const c = cardOf(g.current)
	if (!c || !c.chart_ref || c.chart_ref === "pending") { log(g, "[8.3] 本卡没有战斗表"); return }
	const b = (D.CHART.battles || {})[c.chart_ref]
	if (!b) { log(g, "[提示] #" + c.printed_card_no + " 战斗表数据未找到，请按实体战斗表手动结算"); return }
	if (g.battleDone) { log(g, "[8.3] 本张卡的战斗表已结算过（一卡一次）"); return }
	const blk = attackBlocked(g)
	if (blk) { log(g, "[忽略] " + blk); return }
	if (how === "kami" && g.kamikaze.available > 0) {
		/* [10.0] 标记级 1 枚/回合：三种用途共用，[10.1] 战斗表支付也占额度 */
		if (!kamikazeFree(g) && g.kamikazeUsedThisTurn) {
			log(g, "[10.0] 本回合已使用过 1 枚神风标记（[10.1]/[10.2]/[10.3] 共用上限）——战斗表请改用 1 行动点")
			return
		}
		g.kamikaze.available -= 1
		g.kamikaze.used += 1
		if (!kamikazeFree(g)) g.kamikazeUsedThisTurn = true
		log(g, "[8.3] 战斗表支付：消耗 1 枚神风标记（不消耗行动点；本回合 1 枚上限已占用）")
	} else {
		if (!spendAp(g, 1, "战斗表 [8.3]")) return
		log(g, "[8.3] 战斗表支付：消耗 1 行动点")
	}
	g.battleDone = true
	g.attackActionsUsed = (g.attackActionsUsed || 0) + 1
	const raw = roll(g)
	const band = raw <= 2 ? "1-2" : (raw <= 4 ? "3-4" : "5-6")
	const name = b.zh || b.en
	log(g, "[8.3] #" + c.printed_card_no + " " + name + "（" + b.en + "）：本卡 AP 总额 " + b.ap +
		"；战斗行动按 CHART.cost 消耗 1 行动 / 1 神风标记，无 DRM、不可重掷")
	log(g, "[8.3] 掷 1d6 = " + raw + " → 档位 " + band)
	execBattleRoll(g, b, b.rolls[band])
	checkCollapse(g)
}
function doGain(g, k) {
	if (RES_IDS.indexOf(k) < 0) { log(g, "[忽略] 未知资源 " + k); return }
	if (k === "oil" && !g.oilFlowing) { log(g, "[8.5.2] 石油必须流动：ABDA 未退到 Java 前不能进行石油资源获取"); return }
	if (!spendAp(g, 1, "资源行动")) return
	const target = g.resources[k] || 0
	let drm = (g.drm.res[k] || 0) + (g.drm.all || 0)
	if (k === "oil") {
		const sub = g.resources.us_subs || 0
		if (sub > 0) drm -= Math.min(2, sub)
	}
	const raw = roll(g)
	const ok = attackOk(raw, drm, target)
	log(g, rollLine(g, raw, drm, "向上值" + target, "8.5 资源行动 " + resZh(k)) +
		(ok ? " → 成功" : " → 失败"))
	if (ok) applyRes(g, k, +1, "[8.5] " + resZh(k) + " +1")
	else offerBushido(g, {
		ref: "8.5", label: "资源行动（" + resZh(k) + "）", kind: "gain", res: k,
		drm: drm, target: target, targetLabel: "向上值" + target,
	})
}
function fortTargets(g) {
	const out = []
	;["island", "solomons", "burma_malaya"].forEach(function (u) {
		const st = g.fortUnits[u]
		if (!st || st.state !== "box") return
		if (u === "burma_malaya") {
			/* [12.5] 被遗忘的战场：缅甸/马来亚筑垒，仅英国战线 allied_fortified 格（马来亚 pos3 / 缅甸 pos4） */
			const f = g.fronts.british
			for (let p = 1; p < f.pos; p++) {
				const c = cellAt("british", p)
				if (!c || c.frame !== "allied_fortified") continue
				if (fortAt(g, "british", p)) continue
				out.push("burma_malaya|british:" + p)
			}
			return
		}
		FRONT_IDS.forEach(function (id) {
			if (!isActive(g, id)) return
			if (u === "solomons" && id !== "nimitz") return
			const f = g.fronts[id]
			for (let p = 1; p < f.pos; p++) {
				const c = cellAt(id, p)
				if (!isIslandCell(c)) continue
				if (fortAt(g, id, p)) continue
				if (u === "solomons" && p !== 5) continue
				out.push(u + "|" + id + ":" + p)
			}
		})
	})
	return out
}
function fortZh(u) {
	return { island: "岛屿工事 Island[2]", solomons: "Solomons 工事[3]", burma_malaya: "缅甸/马来亚工事[3]" }[u] || u
}
function placeFort(g, unit, id, pos, tag) {
	const st = g.fortUnits[unit]
	if (!st) { log(g, "[8.4.2] 未知防御工事 " + unit); return }
	st.state = "map"; st.front = id; st.pos = pos
	log(g, "[8.4.2] " + fortZh(unit) + " 已放置于 " + frontZh(id) + " 第 " + pos + " 格（" +
		((cellAt(id, pos) || {}).en || "") + "）" + (tag || ""))
	syncBurmaRoad(g)
}
/* [12.5] 被遗忘的战场（完整版）：滇缅公路截断/恢复。
 * 触发条件客观化：缅甸/马来亚工事只能筑在「日本控制且无敌军」的格（fortTargets 已限 p < 英军 pos），
 * 因此「工事在英国战线第 4 格（Burma）且英军仍在更高编号格」本身即等价于「日本占领缅甸并保有工事」——
 * 不另造「占领」状态变量；英军推进到 pos ≤ 4（夺回缅甸）、或工事被 [8.4.5]/[9.2] 移走 → 公路恢复。
 * 该函数幂等，任何英军位置变化与阶段切换都可安全调用。 */
function syncBurmaRoad(g) {
	if (!g.options.forgotten_theater) return
	const st = g.fortUnits.burma_malaya
	const brit = g.fronts.british
	const fortAtBurma = !!st && st.state === "map" && st.front === "british" && st.pos === 4
	const cut = fortAtBurma && !!brit && brit.inPlay && brit.pos !== null && brit.pos > 4
	if (cut && !g.flags.burmaRoadCut) {
		g.flags.burmaRoadCut = true
		g.fronts.china.bv = 3
		log(g, "[12.5] 日本占领缅甸（Burma[4]）并保有工事[3]：滇缅公路被截断 → 中国战线翻至 [3] 面；" +
			"此后每次进攻中国前掷 d6，1–3 则本次进攻 -1DRM（驼峰航线 / 敌后游击）")
		return
	}
	if (!cut && g.flags.burmaRoadCut) {
		g.flags.burmaRoadCut = false
		g.fronts.china.bv = 4
		log(g, "[12.5] 滇缅公路恢复（英军已夺回缅甸[4]，或缅甸工事已不在）：中国战线翻回 [4] 面，" +
			"进攻中国的 -1DRM 掷骰取消")
	}
}
function moveNotify(g, id) { if (id === "british") syncBurmaRoad(g) }
function doFortify(g, arg) {
	const parts = String(arg || "").split("|")
	const unit = parts[0]
	const fp = (parts[1] || "").split(":")
	const id = fp[0], pos = Number(fp[1])
	if (["island", "solomons", "burma_malaya"].indexOf(unit) < 0) { log(g, "[忽略] 未知防御工事 " + unit); return }
	const st = g.fortUnits[unit]
	if (!st || st.state !== "box") { log(g, "[8.4.2] " + unit + " 不在可用格"); return }
	if (fortTargets(g).indexOf(arg) < 0) { log(g, "[8.4.2] " + arg + " 不是合法的筑垒目标（需日本控制的岛屿区且无敌军）"); return }
	if (!spendAp(g, 1, "强化行动")) return
	const bv = g.forts[unit] || 0
	let drm = (g.drm.fort || 0)
	if (g.drmOil && g.drmOil.fort) drm += 1
	const raw = roll(g)
	const ok = attackOk(raw, drm, bv)
	log(g, rollLine(g, raw, drm, "防御工事 BV" + bv, "8.4 强化 " + frontZh(id) + " 第 " + pos + " 格") +
		(ok ? " → 放置成功" : " → 失败，仍留可用格"))
	if (ok) placeFort(g, unit, id, pos, "")
	else offerBushido(g, {
		ref: "8.4", label: "强化（" + frontZh(id) + " 第 " + pos + " 格）", kind: "fortify",
		unit: unit, id: id, pos: pos,
		drm: drm, target: bv, targetLabel: "防御工事 BV" + bv,
	})
}
function doBanzai(g, id) {
	if (g.flags.banzaiForbidden || (g.fortUnits.homeland.face === "invasion")) {
		log(g, "[9.4] 本土要塞处于「入侵准备」面：万岁突击被禁止")
		return
	}
	const f = F(g, id)
	if (!f || !f.inPlay || f.pos !== 0) { log(g, "[8.2.6] 万岁突击只能对进入日本本岛（格 0）的盟军单位发动"); return }
	if (g.banzaiDone) { log(g, "[8.2.6] 本回合已进行过万岁突击"); return }
	g.banzaiDone = true
	const raw = roll(g)
	log(g, "[8.2.6] 万岁突击 " + frontZh(id) + "：掷 " + raw + "（无 DRM、不可重掷；仅原始 6 成功）")
	/* #60 无条件投降后半：「神风 +1DRM 改为仅对本土、且掷骰后生效」。
	 * 2026-11-29 D-7② 实装：先掷骰，原始 5 时再问是否追加 1 枚神风（+1 → 6 成功）。
	 * 仅在 #60 已生效、目标即本土格 0、尚有可用标记、且本回合额度未占时给这个待决。 */
	if (raw === 5 && g.flags.kamiHomelandOnly && g.kamikaze.available > 0 &&
		(kamikazeFree(g) || !g.kamikazeUsedThisTurn)) {
		g.kamiCtx = { id: id, banzaiAfterRoll: true }
		setPending(g, "kami_after_roll",
			"[#60] 万岁突击掷出 5：神风 +1DRM「掷骰后生效」—— 是否消耗 1 枚神风标记，把结果提到 6（击退并旋转）？",
			[{ key: "yes", zh: "用 1 枚神风（+1 → 6，击退）" }, { key: "no", zh: "不用，保持无效果" }])
		log(g, "[#60] 掷骰后待决：可用神风追加 +1DRM（当前 " + g.kamikaze.available + " 枚可用）")
		return
	}
	if (raw === 6) { banzaiSuccess(g, id); return }
	log(g, "[8.2.6] → 无效果")
}
function banzaiSuccess(g, id) {
	const f = F(g, id)
	if (!f) return
	f.pos = 1
	f.space = (cellAt(id, 1) || {}).en || null
	f.rotated = true
	log(g, "[8.2.6] 万岁突击成功：击退 " + frontZh(id) + " 并旋转")
}
function doKamikazeAttack(g, id) {
	if (g.kamikaze.available <= 0) { log(g, "[10.0] 没有可用神风标记"); return }
	if (!kamikazeFree(g) && g.kamikazeUsedThisTurn) { log(g, "[10.0] 本回合已使用过 1 枚神风标记（[10.1]/[10.2]/[10.3] 共用上限）"); return }
	const f = F(g, id)
	if (!f || !f.inPlay || f.knocked || f.rotated) { log(g, "[8.2.6] 目标必须是未旋转的在场前线"); return }
	const c = cellAt(id, f.pos)
	const isIsland = (f.pos === 0) || isIslandCell(c)
	if (!isIsland) { log(g, "[8.2.6] 神风攻击只能指定岛屿区域（深绿椭圆，含日本本岛）"); return }
	/* [12.4] 神风特攻：可叠用多枚（使用 2 枚 = +2 修正）→ 先问用几枚，再掷 */
	if (kamikazeFree(g) && g.kamikaze.available > 1) {
		const opts = []
		for (let n = 1; n <= g.kamikaze.available; n++) {
			opts.push({ key: String(n), zh: n + " 枚（+" + n + " 修正，修正后 ≥6 即成功；消耗 " + n + " 枚标记）" })
		}
		g.kamiCtx = { id: id }
		setPending(g, "kami_count", "[12.4] 神风特攻：已有盟军占据日本本岛，本回合不受「仅 1 枚」限制，" +
			"可对 " + frontZh(id) + " 单次掷骰叠用多枚神风标记（使用 2 枚 = +2 修正）。用几枚？", opts)
		log(g, "[12.4] 神风特攻：取消每回合 1 枚限制，请选择本次叠用枚数")
		return
	}
	performKamikazeAttack(g, id, 1)
}
function performKamikazeAttack(g, id, n) {
	const f = F(g, id)
	if (!f) { log(g, "[忽略] 未知战线 " + id); return }
	if (g.kamikaze.available <= 0) { log(g, "[10.0] 没有可用神风标记"); return }
	const free = kamikazeFree(g)
	n = clamp(Number(n) || 1, 1, g.kamikaze.available)
	if (!free) g.kamikazeUsedThisTurn = true
	g.kamikaze.available -= n
	g.kamikaze.used += n
	/* 未启用 [12.4] 时恒为 1 枚、+0 修正（[8.2.6] 无 DRM、不可重掷、仅原始 6 成功） */
	const bonus = free ? n : 0
	const raw = roll(g)
	const tot = raw + bonus
	const ok = tot >= 6
	log(g, "[8.2.6] 神风攻击 " + frontZh(id) + "：用 " + n + " 枚，掷 " + raw + (bonus ? "+" + bonus + "=" + tot : "") +
		"（" + (free ? "[12.4] 修正后 ≥6 即成功；不可重掷" : "无 DRM、不可重掷；仅原始 6 成功") + "）" +
		(ok ? " → 击退并旋转" : " → 无效果"))
	if (!ok) return
	if (f.pos === 0) { f.pos = 1; f.space = (cellAt(id, 1) || {}).en || null }
	else { f.pos = Math.min(frontMax(id), f.pos + 1); f.space = (cellAt(id, f.pos) || {}).en || null }
	f.rotated = true
}
function doKamikazeSupport(g, id) {
	if (g.kamikaze.available <= 0) { log(g, "[10.3] 没有可用神风标记"); return }
	/* [10.0] 2026-11-29 收口：每回合 1 枚是**标记级**上限，[10.1]/[10.2]/[10.3] 三种用途共用；
	 * [12.4] 本土被占时豁免（kamikazeFree）。挂起支援即视为「已使用」，
	 * 与攻击结算时的消耗相呼应，防止同回合先挂支援再特攻。 */
	if (!kamikazeFree(g) && g.kamikazeUsedThisTurn) {
		log(g, "[10.0] 本回合已使用过 1 枚神风标记（[10.1] 战斗表 / [10.2] 神风攻击 / [10.3] 支援 DRM 共用上限；[12.4] 本土被占时豁免）")
		return
	}
	const f = F(g, id)
	if (!f || !f.inPlay) { log(g, "[忽略] " + frontZh(id) + " 不在场"); return }
	/* #60 无条件投降后半：「神风 +1DRM 改为仅对本土、且掷骰后生效」 */
	if (g.flags.kamiHomelandOnly && f.pos !== 0) {
		log(g, "[#60] 无条件投降：神风 +1DRM 已改为仅对日本本土生效（" + frontZh(id) + " 在第 " + f.pos + " 格，不可挂支援）")
		return
	}
	const c = cellAt(id, f.pos)
	if (!(f.pos === 0 || isIslandCell(c))) { log(g, "[10.3] 神风支援只对岛屿区域的攻击有效"); return }
	g.kamiSupport = id
	if (!kamikazeFree(g)) g.kamikazeUsedThisTurn = true
	log(g, "[10.3] 神风支援已挂起：下一次攻击 " + frontZh(id) + " 时 +1DRM（攻击成功/失败后消耗；本回合 1 枚上限已占用）")
}
function doWithdraw(g) {
	const w = g.withdraw
	if (!w.enabled) { log(g, "[8.6] 尚未获得撤军权限（#36 打出后开放）"); return }
	if (g.chinaAdvanced) { log(g, "[8.6.2] 本回合中国战线挺进过：禁止执行撤军行动"); return }
	if (g.withdrawThisTurn) { log(g, "[8.6] 每回合最多 1 次撤军行动"); return }
	if (w.markers <= 0) { log(g, "[8.6.3] 撤退标记已用尽/移出游戏"); return }
	if (!spendAp(g, 1, "撤军行动")) return
	const slot = armyMax(g)
	w.placed.push(slot)
	w.markers -= 1
	g.withdrawThisTurn = true
	applyResNoCheck(g, "army", +1)
	log(g, "[8.6] 撤军行动：撤退标记「×" + slot + "」放入陆-海军轨道第 " + slot +
		" 格（该格永久停用）→ 自动 +1 陆-海军（无需掷骰），现为 " + g.resources.army +
		"；可用上限降为 " + armyMax(g))
}
function placeDrm(g, arg, auto) {
	const parts = String(arg || "").split(":")
	const t = parts[0]
	const n = Number(parts[1])
	if (!t || !isFinite(n) || n === 0) { log(g, "[忽略] DRM 参数应为「目标:±n」"); return }
	if (t === "fort") { g.drm.fort += n; log(g, "[8.2.4] " + (auto ? "自动" : "手动") + "登记 DRM：要塞化 " + (n > 0 ? "+" : "") + n); return }
	if (t === "all") { g.drm.all += n; log(g, "[8.2.4] " + (auto ? "自动" : "手动") + "登记 DRM：所有战线/资源 " + (n > 0 ? "+" : "") + n); return }
	if (RES_IDS.indexOf(t) >= 0) {
		g.drm.res[t] = (g.drm.res[t] || 0) + n
		log(g, "[8.2.4] " + (auto ? "自动" : "手动") + "登记 DRM：" + resZh(t) + " " + (n > 0 ? "+" : "") + n)
		return
	}
	if (FRONT_IDS.indexOf(t) >= 0) {
		g.drm.front[t] = (g.drm.front[t] || 0) + n
		log(g, "[8.2.4] " + (auto ? "自动" : "手动") + "登记 DRM：" + frontZh(t) + " " + (n > 0 ? "+" : "") + n)
		return
	}
	log(g, "[忽略] 未知 DRM 目标 " + t)
}
function autoDrm(g) {
	/* 卡面 DRM 行已结构化（N-14 收口）：抽卡后按 drm_effects 自动放标记。
	 * 「other(s)」= 本卡已点名的战线之外；「res_all」= 三类资源行动都适用。
	 * 未识别目标（如「对日军」）不在数据里，数据层已记入 effect_unparsed，绝不猜。 */
	const c = cardOf(g.current)
	const list = (c && c.drm_effects) || []
	if (!list.length) return
	const named = list.filter(function (d) { return FRONT_IDS.indexOf(d.target) >= 0 })
		.map(function (d) { return d.target })
	list.forEach(function (d) {
		const t = d.target
		if (t === "others") {
			FRONT_IDS.forEach(function (id) {
				if (named.indexOf(id) < 0) placeDrm(g, id + ":" + d.n, true)
			})
		} else if (t === "res_all") {
			RES_IDS.forEach(function (k) { placeDrm(g, k + ":" + d.n, true) })
		} else if (t === "all") {
			g.drm.all += d.n
			log(g, "[8.2.4] 自动登记 DRM：所有战线/资源 " + (d.n > 0 ? "+" : "") + d.n)
		} else {
			placeDrm(g, t + ":" + d.n, true)
		}
	})
	log(g, "[8.2.4] 以上 DRM 由 #" + c.printed_card_no + " 卡面自动登记；与卡面不符时用「± DRM」补正，或撤销本步")
}
/* #58「所有战线前进，但掷骰」：1-2 英国、3 中国、4 麦克阿瑟、5 尼米兹 不前进；6 全部前进 */
const ALL_ADV_SKIP = { 1: "british", 2: "british", 3: "china", 4: "macarthur", 5: "nimitz", 6: null }
function allAdvanceRoll(g) {
	const r = roll(g)
	const skip = ALL_ADV_SKIP[r]
	log(g, "[#58] 千机轰炸：所有战线前进，掷 " + r +
		(skip ? " → " + frontZh(skip) + " 不前进" : " → 无战线不前进（全部挺进）"))
	FRONT_IDS.forEach(function (id) { if (id !== skip) doAdvance(g, id, true) })
}
function autoMoves(g) {
	/* 军事阶段入口按卡面「挺进单位」自动移动（N-14 收口）。数据来源：卡面单位区
	 * （events_zh 括号 + 2026-11-11 卡面拼图核对），未识别的卡不猜、留给玩家手动。 */
	g.manualMoves = false
	const c = cardOf(g.current)
	const m = c && c.moves
	if (!m) return
	if (m.dropped && m.dropped.length) {
		log(g, "[提示] #" + c.printed_card_no + " 卡面单位区有未识别段「" + m.dropped.join(" / ") +
			"」，请按实体卡面结算；本回合不开放自由挪战线（[6.0]）")
	}
	if (m.choose_one) {
		const opts = FRONT_IDS.filter(function (id) { return isActive(g, id) && g.fronts[id].pos > 0 })
			.map(function (id) {
				return { key: id, zh: frontZh(id) + " 挺进一格（当前第 " + g.fronts[id].pos + " 格）" }
			})
		opts.push({ key: "skip", zh: "放弃此次挺进" })
		setPending(g, "choose_advance", "[#" + c.printed_card_no + "] 卡面「选择 1 个战线前进」：选哪条战线？", opts)
		return
	}
	if (m.all_advance_roll) { allAdvanceRoll(g); return }
	log(g, "[6.0] 按 #" + c.printed_card_no + " 卡面「挺进单位」自动移动" +
		((m.advance || []).length ? "；挺进：" + m.advance.map(frontZh).join("、") : "") +
		((m.retreat || []).length ? "；撤退：" + m.retreat.map(frontZh).join("、") : ""))
	;(m.advance || []).forEach(function (id) { doAdvance(g, id, true) })
	;(m.retreat || []).forEach(function (id) { doRetreat(g, id) })
}
function resManual(g, arg) {
	/* 卡面资源行未识别（N-02/N-10）时的手动结算通道，只在资源阶段开 */
	const m = /^(army|prestige|oil)([+-]\d+)$/.exec(String(arg || ""))
	if (!m) { log(g, "[忽略] 手动资源参数应为「资源±n」"); return }
	const k = m[1], n = Number(m[2])
	applyRes(g, k, n, "[记录] 手动结算 #" + (cardOf(g.current) || {}).printed_card_no + "：" + resZh(k) + (n > 0 ? "+" : "") + n)
}

/* ---------------- 阶段推进（[4.0]） ---------------- */
function applyCardRes(g) {
	const c = cardOf(g.current)
	if (!c) return
	if (g.cardResApplied) return
	if (c.res === null || c.res_partial) {
		g.resManual = true
		log(g, "[提示] #" + c.printed_card_no + " 资源行未完整识别：不自动结算，请在资源阶段用「手动结算」按卡面执行")
		return
	}
	g.cardResApplied = true
	const keys = Object.keys(c.res || {})
	if (!keys.length) { log(g, "[7.0] #" + c.printed_card_no + " 本卡无资源增减"); return }
	keys.forEach(function (k) {
		if (RES_IDS.indexOf(k) < 0) {
			if (k === "us_subs") return
			log(g, "[提示] 资源项未在轨道定义内，跳过")
			return
		}
		applyRes(g, k, c.res[k], null)
	})
	log(g, "[7.0] #" + c.printed_card_no + " 资源结算：" + keys.map(function (k) {
		const v = c.res[k]
		return resZh(k) + (v > 0 ? "+" : "") + v
	}).join("、") + " → 陆-海军 " + g.resources.army + " / 威望 " + g.resources.prestige + " / 石油 " + g.resources.oil)
}
function adminPhase(g) {
	/* [9.1] 日本战败 */
	const invaded = FRONT_IDS.filter(function (id) {
		const f = g.fronts[id]
		return f.inPlay && f.pos === 0
	})
	if (invaded.length) {
		finish(g, "失败", "盟军占据日本本岛：" + invaded.map(frontZh).join("、") + " [9.1]", "invaded")
		finishDegree(g)
		return
	}
	if (g.resources.army === 0 && g.resources.prestige === 0) {
		finish(g, "失败", "陆-海军与威望同时为 0 [9.1]", "no_resources")
		finishDegree(g)
		return
	}
	/* [9.2] 重置地图 */
	const cleared = []
	FRONT_IDS.forEach(function (id) {
		const f = g.fronts[id]
		if (f.rotated) { f.rotated = false; cleared.push(frontZh(id)) }
	})
	g.drm = { front: {}, res: {}, fort: 0, all: 0 }
	g.drmOil = { front: null, fort: false }
	if (cleared.length) log(g, "[9.2] 本回合被击退的战线转回：" + cleared.join("、"))
	;["island", "solomons"].forEach(function (u) {
		const st = g.fortUnits[u]
		if (!st || st.state !== "map") return
		let bad = false
		FRONT_IDS.forEach(function (id) {
			const f = g.fronts[id]
			if (f.inPlay && id === st.front && f.pos === st.pos) bad = true
		})
		if (bad) {
			st.state = "box"; st.front = null; st.pos = null
			log(g, "[9.2] 防御工事与盟军同区：返回可用格（" + u + "）[8.4.5]")
		}
	})
	if (g.fortUnits.solomons.state === "box" && g.flags.imperialIntervention) {
		g.fortUnits.solomons.state = "out"
		log(g, "[9.2] #31 御前会议之后，Solomons 防御工事若在可用格则移出游戏 [8.4.1]")
	}
	/* [12.5] 缅甸/马来亚工事：与盟军同区时「如同所罗门[3]一样，移除时永久移除」→ 直接 out，不回可用格 */
	const bm = g.fortUnits.burma_malaya
	if (bm && bm.state === "map" && g.fronts.british.inPlay && g.fronts.british.pos === bm.pos) {
		bm.state = "out"; bm.front = null; bm.pos = null
		log(g, "[8.4.5]/[12.5] 缅甸/马来亚工事与盟军同区：永久移出游戏（不可重建）")
	}
	syncBurmaRoad(g)
	/* [9.3] 检查石油流动与生产 */
	const abda = g.fronts.abda
	if (abda.inPlay && abda.pos === 5 && !g.oilFlowing) {
		g.oilFlowing = true
		g.abdaFlipped = true
		g.oilFace = "normal"
		if (g.fortUnits.island.state === "oil") g.fortUnits.island.state = "out"
		log(g, "[9.3] ABDA 已在 Java：翻至「Oil Rolls Allowed」面，石油开始流动（No Oil Rolls 标记撤下，" +
			"岛屿驻防标记翻面进未使用格，等 #39 再入可用格）")
	}
	if (g.oilFlowing && g.resources.oil >= 6) {
		g.oilProduced = true
		log(g, "[9.3] 石油标记在格 6：本回合生产加成 +1DRM（可放在任一活动盟军单位或可用防御单位上）[7.3.3]")
		const opts = FRONT_IDS.filter(function (id) {
			const f = g.fronts[id]
			return f.inPlay && f.active && !f.knocked
		}).map(function (id) { return { key: "front:" + id, zh: frontZh(id) + "（下次攻击 +1DRM）" } })
		if (g.fortUnits.island.state === "box" || g.fortUnits.solomons.state === "box")
			opts.push({ key: "fort", zh: "可用防御单位（下次筑垒 +1DRM）" })
		opts.push({ key: "skip", zh: "放弃本次加成" })
		setPending(g, "oil_drm", "[7.3.3] 石油生产加成：+1DRM 放在哪里？（不能放在资源标记上）", opts)
	}
	/* [9.4] 入侵准备（扩展包可选）：仅当启用扩展包时每回合检查 */
	if (g.options.expansion) invasionPrep(g)
}

function invasionPrep(g) {
	const us = US_FRONTS.filter(function (id) { return g.fronts[id].inPlay && g.fronts[id].pos === 1 })
	const other = FRONT_IDS.filter(function (id) {
		if (US_FRONTS.indexOf(id) >= 0) return false
		const f = g.fronts[id]
		return f.inPlay && f.pos === 1
	})
	const h = g.fortUnits.homeland
	if (!h) return
	if (!us.length || !other.length) {
		if (h.face === "invasion") {
			const usBack = US_FRONTS.every(function (id) {
				const f = g.fronts[id]
				return !f.inPlay || f.pos === null || f.pos >= 2
			})
			if (usBack) {
				h.face = "fort"
				g.flags.banzaiForbidden = false
				log(g, "[9.4] 美军已退至格 2 或更高：本土要塞恢复「要塞」面，万岁突击解禁")
			} else {
				log(g, "[9.4] 仍有美军停留在格 1 且入侵准备已触发：跳过本步骤，要塞与万岁突击保持禁用")
			}
		}
		return
	}
	if (h.face === "invasion") {
		log(g, "[9.4] 入侵准备已触发且美军仍在格 1：跳过本步骤（要塞与万岁突击保持禁用）")
		return
	}
	h.face = "invasion"
	log(g, "[9.4] 美军 + 其他盟军同时占据各自格 1：本土要塞翻至「入侵准备」面，进行抵抗掷骰")
	/* 抵抗值 [4] 取自扩展规则 [9.4] 原文「抵抗值[4]」。
	 * 原文「应用所有适用的 Fortify DRM」——逐条核对：
	 *   [7.3.1] 精锐仅限攻击行动；[7.3.3] 石油生产仅限攻击/设防；
	 *   [8.4.6] 盟军设防区 DRM 只利盟军；卡面 DRM 均点名某战线或某类行动。
	 * 结论：无一条适用于入侵准备抵抗掷骰 → drm=0（是查完无适用，不是没查）。
	 * 武士道重掷 [7.3.2] 按 [9.4] 原文实装：失败时给待决。 */
	const die = roll(g)
	const success = die > 4
	log(g, "[9.4] 入侵准备抵抗掷骰 = " + die + "（抵抗值 [4]，逐条核对无适用 Fortify DRM：" + (success ? "成功" : "失败") + "）")
	if (success) {
		h.face = "fort"
		g.flags.banzaiForbidden = false
		log(g, "[9.4] 抵抗成功：本土要塞翻回「要塞」面，万岁突击解禁")
	} else {
		h.face = "invasion"
		g.flags.banzaiForbidden = true
		log(g, "[9.4] 抵抗失败：保持「入侵准备」面，禁止万岁突击（[6.4]/[8.2.6]）")
		offerBushido(g, { ref: "9.4", label: "入侵准备抵抗", kind: "invasion", drm: 0, target: 4, targetLabel: "抵抗值[4]" })
	}
}

/* ---------------- 胜负（[11.0]） ---------------- */
function checkMilitaryVictory(g) {
	if (g.knocked.length >= 3) {
		finish(g, "胜利", "军事胜利：3 个盟军前线同时被击出（未使用格）[8.2.3]/[11.0]", "military")
		g.score = scoreOf(g)
	}
}
function finishDegree(g) {
	/* [11.0] 失败程度取决于还有哪个时代的牌没打出 */
	const earlyLeft = g.piles.early.length + (g.epoch === "early" ? g.stack.length : 0)
	const midLeft = g.piles.mid.length + (g.epoch === "mid" ? g.stack.length : 0)
	let deg = "无条件投降失败"
	if (earlyLeft > 0) deg = "毁灭性失败（仍有未打出的早期战争卡）"
	else if (midLeft > 0) deg = "灾难性失败（仍有未打出的中期战争卡）"
	g.final = g.final || {}
	g.final.degree = deg
	log(g, "[11.0] 失败程度：" + deg)
}
function survival(g) {
	if (g.state === "game_over") return
	finish(g, "胜利", "生存性胜利：全部事件卡已打出且日本未败 [11.0]", "survival")
	g.score = scoreOf(g)
}
function scoreOf(g) {
	/* 03 [11.0] 锦标赛计分 */
	let vp = 0
	const parts = []
	FRONT_IDS.forEach(function (id) {
		if (id === "abda") return
		const f = g.fronts[id]
		if (!f.inPlay) return
		if (f.knocked) { vp += 10; parts.push(frontZh(id) + " 击出 +10") }
		else { vp += (f.pos || 0); parts.push(frontZh(id) + " 区 " + (f.pos || 0) + " +" + (f.pos || 0)) }
	})
	RES_IDS.forEach(function (k) { vp += (g.resources[k] || 0); parts.push(resZh(k) + " " + g.resources[k]) })
	vp += g.kamikaze.available
	if (g.kamikaze.available) parts.push("神风 ×" + g.kamikaze.available)
	vp -= g.withdraw.placed.length
	if (g.result === "胜利" && g.final && g.final.kind === "military") vp += 10
	const un = unrevealedCount(g)
	if (un && g.state === "game_over") {
		vp += (g.result === "胜利" && g.final && g.final.kind === "military") ? un : -un
		parts.push("未揭示卡 " + un + (g.result === "胜利" ? " +" : " -") + un)
	}
	return { vp: vp, parts: parts }
}

/* ---------------- 视图（平台契约） ---------------- */
function viewActions(g) {
	if (g.state === "game_over") return null
	if (g.pending) {
		const keys = g.pending.options.filter(function (o) { return !o.disabled }).map(function (o) { return o.key })
		return keys.length ? { resolve_choice: keys } : {}
	}
	const A = {}
	if (canUndo(g)) A.undo = 1
	const ph = g.phase
	if (ph === "headline") {
		A.next_phase = 1
	} else if (ph === "military") {
		/* 0.11.3：规则书 [6.0]/[6.2]/[6.3] 的部队移动只由卡牌事件或战斗结果触发，
		 * 玩家没有「自行挪战线」的行动。卡面移动已由 autoMoves() 在阶段入口自动执行；
		 * 手动补正只在显式置位 g.manualMoves 时开放（当前默认 false），避免玩家借补正
		 * 反复撤退 → 最高格免费击出 → 把多条战线移出游戏。 */
		if (g.manualMoves) {
			const moved = g.movedFronts || {}
			const adv = FRONT_IDS.filter(function (id) {
				const f = g.fronts[id]
				if (moved[id]) return false
				return f.inPlay && f.pos !== null && (f.knocked || (f.active && f.pos > 0))
			})
			if (adv.length) A.advance = adv
			const ret = FRONT_IDS.filter(function (id) {
				const f = g.fronts[id]
				if (moved[id]) return false
				return f.inPlay && f.active && !f.knocked && f.pos !== null && f.pos > 0
			})
			if (ret.length) A.retreat = ret
		}
		/* 2026-11-16 · H38：取消手动「潜艇+1」动作（原每回合最多一次，与 [8.5.3] 不符）；
		 * 潜艇改由 #35/#47 卡牌事件推进，见 playCard() 里的 SUB_CARD_LEVEL。 */
		A.next_phase = 1
	} else if (ph === "resource") {
		if (g.resManual) A.res_manual = 1
		A.next_phase = 1
	} else if (ph === "command") {
		const needBanzai = FRONT_IDS.some(function (id) {
			const f = g.fronts[id]
			return f.inPlay && f.pos === 0
		}) && !g.banzaiDone && !g.flags.banzaiForbidden
		if (needBanzai) {
			A.banzai = FRONT_IDS.filter(function (id) { const f = g.fronts[id]; return f.inPlay && f.pos === 0 })
			A.next_phase = 1
			return A
		}
		const canAct = g.ap < g.apTotal
		const atk = FRONT_IDS.filter(function (id) {
			const f = g.fronts[id]
			if (!f.inPlay || f.knocked || f.rotated || f.pos === 0 || f.pos === null) return false
			if (f.pos >= frontMax(id)) return false /* 最高格红框设防：只能击出 [8.2.3] */
			if (g.resources.army === 0 || g.resources.oil === 0) return (g.attackActionsUsed || 0) < 1
			return true
		})
		if (canAct && atk.length) A.attack = atk
		const ko = FRONT_IDS.filter(function (id) {
			const f = g.fronts[id]
			if (!f.inPlay || f.knocked || id === "abda") return false
			return f.pos === frontMax(id)
		})
		if (canAct && ko.length && !g.knockoutThisTurn && g.resources.army >= 1 && g.resources.oil >= 1) A.knockout = ko
		if (canAct) {
			/* 三个资源都列出：石油未流动/已满时由 doGain 写明确原因（[8.5.2]/[7.1]），
			 * 便于玩家看到「为什么点不动」，而不是静默少一个按钮 */
			A.gain = RES_IDS.slice()
			const ft = fortTargets(g)
			if (ft.length) A.fortify = ft
		}
		const kami = FRONT_IDS.filter(function (id) {
			const f = g.fronts[id]
			if (!f.inPlay || f.knocked || f.rotated) return false
			const c = cellAt(id, f.pos)
			return f.pos === 0 || isIslandCell(c)
		})
		if (g.kamikaze.available > 0) {
			if (kami.length) { A.kamikaze_attack = kami; A.kamikaze_support = kami }
		}
		const c = cardOf(g.current)
		/* 0.11.3 修复：9 张「见战斗表」卡在 N-04 转录后 chart_ref 已从 "pending" 改为具体
		 * battle key，旧条件仍只认 "pending" → 战斗表动作永远不开放，玩家连按钮都看不到。 */
		if (c && c.chart_ref && c.chart_ref !== "pending" && !g.battleDone) {
			const pay = []
			if (g.ap < g.apTotal) pay.push("ap")
			if (g.kamikaze.available > 0) pay.push("kami")
			if (pay.length) A.battle = pay
		}
		if (g.ap < g.apTotal) A.withdraw = 1
		A.drm = 1
		A.next_phase = 1
	} else if (ph === "admin") {
		A.next_phase = 1
	}
	return A
}

E.scenarios = [SC]
E.scenario_list = [{
	id: SC,
	zh: (D.SCENARIO && D.SCENARIO.zh) || "我们必须禀报天皇",
	name: (D.SCENARIO && D.SCENARIO.name) || "我们必须禀报天皇",
	sub: (D.SCENARIO && D.SCENARIO.sub) || "1941-1945 太平洋战争 · 单人 · 60 张事件卡",
	board: "art/wmte/board.jpg",
}]
E.default_scenario = SC
E.is_random_scenario = function () { return false }
E.roles = function () { return [ROLE] }

E.setup = function (seed, scenario, options) {
	/* 可选规则开关解析：创建页 opt 字段，支持 "expansion,historical" 字符串与数组两种形态 */
	const rawOpt = (options && typeof options.opt === "string") ? options.opt
		: (options && Array.isArray(options.opt)) ? options.opt.join(",")
		: "";
	const wmteOptIds = rawOpt ? rawOpt.split(/[\s,;]+/).filter(Boolean) : [];
	const wmteOptSet = {};
	wmteOptIds.forEach(function (x) { wmteOptSet[x] = true });
	/* [12.5] 规则原文「并且同时采用可选规则 12.2（英国在晚期翻至 [4]）」→ 勾 12.5 即强制带上 12.2 */
	const forced122 = !!(wmteOptSet.forgotten_theater && !wmteOptSet.european_war)
	if (forced122) wmteOptSet.european_war = true
	const g = {
		seed: (seed === undefined ? 1 : seed) >>> 0,
		rng: ((seed === undefined ? 1 : seed) >>> 0) ^ 0x9e3779b9,
		scenario: SC,
		options: wmteOptSet,
		opts12_2: !!wmteOptSet.european_war,
		roles: [ROLE],
		state: "playing",
		/* 2026-11-18：补 active，让平台 games.active 有值（大厅判 your_turn / 黄卡）。 */
		active: ROLE,
		turn: 1,
		phase: "headline",
		epoch: "early",
		stack: [],
		piles: { early: [], mid: [], late: [] },
		discard: [],
		current: null,
		ap: 0, apUsed: 0, apTotal: 0,
		attackActionsUsed: 0,
		battleDone: false,
		cardResApplied: false,
		resManual: false,
		movedThisPhase: false,
		rotatedThisTurn: [],
		fronts: {},
		resources: {},
		forts: {},
		fortUnits: {
			homeland: { state: "map", front: "japan", pos: 0, face: "fort" },
			island: { state: "oil", front: null, pos: null },
			solomons: { state: "out", front: null, pos: null },
			burma_malaya: { state: (wmteOptSet.forgotten_theater ? "box" : "out"), front: null, pos: null },
		},
		kamikaze: { available: 0, used: 0, given: false },
		withdraw: { enabled: false, markers: 5, placed: [], note: "5 个撤出驻华师团标记，[8.6.3] 后移出游戏" },
		knocked: [],
		knockedDrm: {},
		drm: { front: {}, res: {}, fort: 0, all: 0 },
		drmOil: { front: null, fort: false },
		kamiSupport: null,
		bushidoUsedThisTurn: false,
		bushidoCtx: null,
		kamiCtx: null,
		oilFlowing: false,
		oilFace: "no_rolls",
		abdaFlipped: false,
		flags: {
			elite: true, cancelNextAdvance: false, banzaiForbidden: false,
			imperialIntervention: false,
			burmaRoadCut: false, kamiHomelandOnly: false,
		},
		deck: { drawn: 0, discard: 0, total: (D.CARDS || []).length },
		notesPending: (D.NOTES || []).filter(function (n) { return n.status === "待核" }).length,
		pending: null,
		result: null, victory: null, final: null, score: null,
		log: [],
		undo: [],
	}
	/* [3.0] 五支盟军前线按起始 BV 放到初始区域 */
	FRONT_IDS.forEach(function (k) {
		const f = D.FRONTS[k] || {}
		const inPlay = (f.start_track !== null && f.start_track !== undefined)
		g.fronts[k] = {
			id: k, zh: f.zh || k, bv: (D.BV.fronts || {})[k] || 0,
			inPlay: inPlay,
			space: inPlay ? (f.start_space || null) : null,
			pos: inPlay ? f.start_track : null,
			active: inPlay, rotated: false, knocked: false, face4: false,
		}
	})
	RES_IDS.forEach(function (k) {
		const r = D.RESOURCES[k] || {}
		g.resources[k] = (typeof r.start_track === "number") ? r.start_track : 0
	})
	g.resources.us_subs = (D.RESOURCES.us_subs && typeof D.RESOURCES.us_subs.start_track === "number")
		? D.RESOURCES.us_subs.start_track : 0
	g.forts = Object.assign({}, (D.BV && D.BV.fortifications) || {})

	/* [3.0] 6：早期牌堆 #1 顶 / #19 底；中期 #20、晚期 #41 待后续洗入 [5.0] */
	if (g.options.historical) {
		/* [12.1] 史实游戏：忽略分段洗牌，全部 60 张按印刷号升序排为一副牌 */
		g.stack = (D.CARDS || []).map(function (c) { return c.no }).sort(function (a, b) { return a - b })
		g.piles.early = []
		g.piles.mid = []
		g.piles.late = []
		log(g, "[12.1] 史实游戏：卡牌按印刷号升序排列一副牌（" + g.stack.length + " 张）")
	} else {
		g.stack = buildPile(g, "early")
		g.piles.early = []
		g.piles.mid = cardsOfEpoch("mid")
		g.piles.late = cardsOfEpoch("late")
	}

	/* 日志：逐条写出开局明文，便于对照规则书 */
	log(g, "======== 我们必须禀报天皇 · 开局（" + ((D.VERSION_POLICY || {}).baseline || "标准版 v1.0") + "）========")
	log(g, "[3.0] 初始布阵：" + FRONT_IDS.filter(function (k) { return g.fronts[k].inPlay })
		.map(function (k) { return frontZh(k) + "(" + g.fronts[k].bv + ") " + g.fronts[k].space + "[" + g.fronts[k].pos + "]" }).join("；"))
	log(g, "[3.0] 资源起点：陆-海军 " + g.resources.army + "、威望 " + g.resources.prestige +
		"、石油 " + g.resources.oil + "（No Oil Rolls 面）、美国潜艇 " + g.resources.us_subs)
	log(g, "[3.0] 要塞 BV：本土 " + g.forts.homeland + " / 岛屿 " + g.forts.island + " / 所罗门 " + g.forts.solomons + (g.options.forgotten_theater ? " / 缅甸·马来亚 " + g.forts.burma_malaya + "（[12.5] 启用）" : ""))
	log(g, "[5.0] 早期牌堆 " + g.stack.length + " 张（#1 顶、#19 底）；中期 " + g.piles.mid.length +
		" 张（#20 首张）、晚期 " + g.piles.late.length + " 张（#41 首张）")
	/* [12.0] 可选规则开局确认：列出本局启用的可选规则；后台钩子项明确标注待实装，避免玩家误以为已生效 */
	let optAct = []
	if (g.options.expansion) optAct.push("扩展包（接通 [9.4] 入侵准备）")
	if (g.options.historical) optAct.push("12.1 史实游戏")
	if (g.options.european_war) optAct.push("12.2 欧洲战事" + (forced122 ? "（[12.5] 强制同时采用）" : ""))
	if (g.options.forgotten_theater) optAct.push("12.5 被遗忘的战场（完整版：缅甸/马来亚防御工事 BV" + (g.forts.burma_malaya || 3) +
		"，可在英国战线马来亚[3]/缅甸[4]筑垒；缅甸筑垒成功后截断滇缅公路 → 中国 [4]→[3]，每次进攻中国前掷 d6（1–3 则 -1DRM），英军夺回缅甸后恢复）")
	if (g.options.knockout_simple) optAct.push("12.3 简化击出（自然点数 5 或 6 即成功，不再计算击出数值）")
	if (g.options.kamikaze_unlimited) optAct.push("12.4 神风特攻（盟军占据日本本岛时取消每回合 1 枚限制，可单次叠用多枚）")
	log(g, "[12.0] 可选规则：" + (optAct.length ? optAct.join("；") : "核心规则局（未启用）"))
	/* 2026-11-13 F01：开局四条纯开发登记（坐标实测进度 / 转录状态 / 推定口径 /
	 * 未实装清单）玩家侧不再显示；只留一条玩家用得上的结算口径。 */
	log(g, "本剧本部分卡面效果需按实体卡手动结算；战斗表结果以英文原版卡面为准")
	/* [4.0] 1 头条阶段：翻开抽牌堆顶牌（#1 突袭珍珠港，[3.0] 明文「抽出的第一张卡」） */
	log(g, "—— " + PHASE.headline.zh + " " + PHASE.headline.ref + " ——")
	drawCard(g)
	return g
}

E.action = function (state, player, verb, arg) {
	const g = state
	if (verb === "undo") { doUndo(g); return g }
	if (g.state === "game_over") return g
	if (player !== ROLE && player !== "Observer") { log(g, "[忽略] " + player + " 不是当前行动者"); return g }
	const A = viewActions(g) || {}
	if (!(verb in A)) { log(g, "[忽略] 当前不可执行 " + verb); return g }
	if (Array.isArray(A[verb]) && A[verb].indexOf(arg) < 0) { log(g, "[忽略] " + verb + " 参数 " + arg + " 不在可选项内"); return g }
	pushUndo(g)
	switch (verb) {
		case "resolve_choice": resolveChoice(g, String(arg || "")); break
		case "next_phase": nextPhase(g); break
		case "advance": doAdvance(g, String(arg || ""), false); break
		case "retreat": doRetreat(g, String(arg || "")); break
		case "res_manual": resManual(g, String(arg || "")); break
		case "attack": doAttack(g, String(arg || "")); break
		case "knockout": doKnockout(g, String(arg || "")); break
		case "battle": doBattle(g, String(arg || "ap")); break
		case "gain": doGain(g, String(arg || "")); break
		case "fortify": doFortify(g, String(arg || "")); break
		case "banzai": doBanzai(g, String(arg || "")); break
		case "kamikaze_attack": doKamikazeAttack(g, String(arg || "")); break
		case "kamikaze_support": doKamikazeSupport(g, String(arg || "")); break
		case "withdraw": doWithdraw(g); break
		case "drm": placeDrm(g, String(arg || "")); break
		case "concede": finish(g, "失败", "玩家投降", "concede"); break
		default: log(g, "[未实现] 动作 " + verb)
	}
	return g
}

function nextPhase(g) {
	const order = ["headline", "military", "resource", "command", "admin"]
	const i = order.indexOf(g.phase)
	if (i < 0) { log(g, "[异常] 未知阶段 " + g.phase); return }
	if (g.phase === "admin") {
		if (g.state === "game_over") return
		g.turn += 1
		g.phase = "headline"
		g.attackActionsUsed = 0
		log(g, "—— 第 " + g.turn + " 回合 ——")
		drawCard(g)
		return
	}
	const nx = order[i + 1]
	g.phase = nx
	log(g, "—— " + PHASE[nx].zh + " " + PHASE[nx].ref + " ——")
	if (nx === "headline") drawCard(g)
	else if (nx === "military") autoMoves(g)
	else if (nx === "resource") applyCardRes(g)
	else if (nx === "command") {
		log(g, "[8.0] 本卡提供 " + g.apTotal + " 个行动点（未用完不保留）")
		const c = cardOf(g.current)
		if (c && c.effect_text) log(g, "[卡面] 效果/DRM 原文：" + c.effect_text)
		if (c && c.res_text) log(g, "[卡面] 资源行原文：" + c.res_text)
	}
	else if (nx === "admin") adminPhase(g)
}

E.view = function (g, player) {
	const c = cardOf(g.current)
	const fronts = FRONT_IDS.map(function (id) {
		const f = g.fronts[id]
		const cell = (f.pos === null) ? null : cellAt(id, f.pos)
		const fort = (f.pos === null) ? null : fortAt(g, id, f.pos)
		return {
			id: id, zh: f.zh, bv: f.bv, inPlay: f.inPlay, pos: f.pos,
			space: f.space, active: f.active, rotated: f.rotated, knocked: f.knocked,
			face4: !!f.face4,
			max: frontMax(id),
			cell: cell ? { en: cell.en, zh: cell.zh, x: cell.x, y: cell.y, frame: cell.frame || "-", island: isIslandCell(cell) } : null,
			fort: fort,
			frameDrm: (f.pos === null) ? 0 : frameDrm(g, id, f.pos),
			icon: frontIcon(g, id),
		}
	})
	return {
		state: g.state, scenario: SC, active: ROLE,
		turn: g.turn, phase: g.phase,
		phaseZh: (PHASE[g.phase] || {}).zh || g.phase,
		phaseRef: (PHASE[g.phase] || {}).ref || "",
		phases: PHASES,
		epoch: g.epoch,
		epochZh: ({ early: "早期战争", mid: "中期战争", late: "晚期战争" })[g.epoch] || g.epoch,
		ap: g.ap, apTotal: g.apTotal, apLeft: Math.max(0, g.apTotal - g.ap),
		card: c ? {
			no: c.no, printed_card_no: c.printed_card_no, epoch: c.epoch,
			title: c.title_zh, title_zh: c.title_zh,
			res_text: c.res_text, effect_text: c.effect_text, command_text: c.command_text,
			ap: c.ap, chart_ref: c.chart_ref, pending_choice: !!c.pending_choice,
			res_pending: (c.res === null || c.res_partial),
			note_ref: c.note_ref || [], special: c.special || null,
			moves: c.moves || null, drm_effects: c.drm_effects || null, effect_unparsed: c.effect_unparsed || null,
			img: "art/wmte/cards/" + c.printed_card_no + ".jpg",
		} : null,
		fronts: fronts,
		resources: Object.assign({}, g.resources),
		resourceDefs: D.RESOURCES || {},
		resourceTracks: (D.BOARD && D.BOARD.resourceTracks) || {},
		forts: Object.assign({}, g.forts),
		fortUnits: {
			homeland: Object.assign({}, g.fortUnits.homeland),
			island: Object.assign({}, g.fortUnits.island),
			solomons: Object.assign({}, g.fortUnits.solomons),
			burma_malaya: Object.assign({}, g.fortUnits.burma_malaya),
		},
		kamikaze: Object.assign({}, g.kamikaze),
		/* [7.3.2] 武士道重掷 / [12.4] 神风特攻：给 UI 与测试读的显式状态 */
		bushido: { space: BUSHIDO_SPACE, ready: bushidoReady(g), used: !!g.bushidoUsedThisTurn, prestige: g.resources.prestige },
		kamikazeFree: kamikazeFree(g),
		options: Object.assign({}, g.options),
		withdraw: { enabled: g.withdraw.enabled, markers: g.withdraw.markers, placed: g.withdraw.placed.slice() },
		knocked: g.knocked.map(function (k) { return Object.assign({}, k) }),
		knockedDrm: Object.assign({}, g.knockedDrm),
		drm: { front: Object.assign({}, g.drm.front), res: Object.assign({}, g.drm.res), fort: g.drm.fort, all: g.drm.all },
		drmOil: Object.assign({}, g.drmOil),
		kamiSupport: g.kamiSupport,
		oilFlowing: g.oilFlowing, oilFace: g.oilFace, abdaFlipped: g.abdaFlipped,
		flags: Object.assign({}, g.flags),
		deck: {
			remaining: g.stack.length, discard: g.discard.length,
			total: (D.CARDS || []).length,
			epoch: g.epoch,
			piles: { early: g.piles.early.length, mid: g.piles.mid.length, late: g.piles.late.length },
		},
		discardCards: g.discard.slice(),
		board: D.BOARD || null,
		boxes: (D.BOARD && D.BOARD.boxes) || [],
		mapBox: { kamikaze: boxOf("available_kamikaze"), fort: boxOf("available_fortification"), subs: boxOf("us_subs"), home: homeCell() },
		frameOverride: FRAME_OVERRIDE,
		notes: D.NOTES || [],
		versionPolicy: D.VERSION_POLICY || {},
		pending: g.pending ? {
			kind: g.pending.kind, prompt: g.pending.prompt,
			options: g.pending.options.map(function (o) { return { key: o.key, zh: o.zh, disabled: !!o.disabled } }),
		} : null,
		log: g.log,
		prompt: g.state === "game_over" ? (g.result + " · " + g.victory)
			: (g.pending ? g.pending.prompt : ((PHASE[g.phase] || {}).zh || "") + " " + ((PHASE[g.phase] || {}).ref || "")),
		actions: viewActions(g),
		undo: canUndo(g),
		result: g.result, victory: g.victory, final: g.final,
		score: g.score || (g.state === "game_over" ? scoreOf(g) : null),
	}
}
function frontIcon(g, id) {
	const f = g.fronts[id]
	if (!f || !f.inPlay) return null
	if (id === "abda") return f.pos === 5 ? "art/wmte/units/abda-allow-oil-roll.jpg" : "art/wmte/units/abda-2.jpg"
	if (id === "soviet") return "art/wmte/units/soviet-4.jpg"
	if (id === "nimitz") return f.bv >= 4 ? "art/wmte/units/nimitz-4.jpg" : "art/wmte/units/nimitz-3.jpg"
	if (id === "macarthur") return f.bv >= 4 ? "art/wmte/units/macarthur-4.jpg" : "art/wmte/units/macarthur-3.jpg"
	if (id === "british") return f.bv >= 4 ? "art/wmte/units/british-4-optional.jpg" : "art/wmte/units/british-3.jpg"
	if (id === "china") return f.bv >= 4 ? "art/wmte/units/china-4.jpg" : "art/wmte/units/china-3.jpg"
	return null
}

/* ---------------- 兼容导出（P1 骨架期的调试入口，测试仍在用） ---------------- */
function cardPendingReason(c) {
	if (!c) return "卡不存在"
	if (c.res === null || c.res === undefined) return "卡面资源行未识别"
	if (c.res_partial) return "卡面资源行部分未识别"
	if (c.pending_choice) return "卡面带「?」选择项，请按实体卡面选择"
	if (c.chart_ref === "pending") return "见战斗表，请按实体战斗表手动结算"
	return null
}
function applyCardResources(g, no) {
	const c = (typeof no === "number") ? cardByPrinted(no) : null
	if (!c) return g
	const why = cardPendingReason(c)
	if (why) {
		log(g, "[提示] #" + c.printed_card_no + " 未结算（" + why + "）")
		return g
	}
	const r = c.res || {}
	Object.keys(r).forEach(function (k) {
		if (RES_IDS.indexOf(k) < 0) return
		applyRes(g, k, r[k], null)
	})
	log(g, "#" + c.printed_card_no + " 资源结算：" +
		Object.keys(r).map(function (k) { return k + (r[k] >= 0 ? "+" : "") + r[k] }).join(" "))
	return g
}

E.finish = function (g, result, message, kind) { return finish(g, result, message, kind) }
E.query = function () { return null }
E.static_view = { board: null, meta: D.SCENARIO || { id: SC }, notes: D.NOTES || [] }
E.dont_snap = function () { return false }
E.__data = D
E.__debug = {
	applyCardResources: applyCardResources, cardPendingReason: cardPendingReason,
	PHASES: PHASES, doAttack: doAttack, doGain: doGain, doFortify: doFortify,
	doKnockout: doKnockout, attackDrm: attackDrm, frameDrm: frameDrm,
	frontMax: frontMax, cellAt: cellAt, scoreOf: scoreOf, drawCard: drawCard,
	fortTargets: fortTargets, frontIcon: frontIcon,
	playCard: playCard, adminPhase: adminPhase, returnRoll: returnRoll,
	doAdvance: doAdvance, doRetreat: doRetreat, doWithdraw: doWithdraw,
	grantKamikaze: grantKamikaze, roll: roll, setPending: setPending,
	buildPile: buildPile, cardsOfEpoch: cardsOfEpoch, resMax: resMax,
	doKamikazeAttack: doKamikazeAttack, doKamikazeSupport: doKamikazeSupport, doBanzai: doBanzai,
	performKamikazeAttack: performKamikazeAttack, kamikazeFree: kamikazeFree,
	bushidoReady: bushidoReady, offerBushido: offerBushido, bushidoRoll: bushidoRoll,
	placeIslandFort: placeIslandFort, placeFort: placeFort,
	checkBurmaRoad: syncBurmaRoad, syncBurmaRoad: syncBurmaRoad,
}

return E
})
