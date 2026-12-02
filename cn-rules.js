"use strict"
/* ============================================================================
 * 残酷的必要性（Cruel Necessity）· RTT 规则引擎 0.12.23
 *
 * 第六个 scenario（同模块变体，不新建模块目录）。数据源 cn-data.js：
 *   cards_data.json（48 事件卡 Manifest 矩阵 + 12 成就卡终卡）/ board_coords.json。
 * 规则依据 01_规则提取.md：[3.0] 设置、[4.0] 4 阶段、[6.0] 事件、[6.1] 军队激活、
 *   [6.3] 政治轨、[7.0] 战术战斗、[8.0] 行动、[9.0] 终局、[10.0] 整理、[11.0] 胜负。
 *
 * 红线：未经用户确认的数值/译名一律不臆造。卡名占位「#NN（卡面待核）」、
 *   政治起始评级/要塞强度/CV 为 B 级推定——全部登记在 D.NOTES（内部记录，不上玩家屏）。
 *   47/49/58 身份/译名仍待实卡；7 张无终卡成就卡的费用/VP 已按 BGG 卡表矢量三角数
 *   B 级回填（v0.12.45），规则层放行购买与计分。
 * 推定机制（内部标待核、玩家侧中性陈述）：翻面格位置、关闭 [13.3] 时的简化检定、
 *   溢出邻轨方向、一张战斗卡的受影响军（取该卡推进最多的军，平手按 ADV_ORDER）。
 *
 * UMD：CommonJS 走 module.exports（回放 Function(module,exports,require,src) 加载），
 *   浏览器走 root.CN_RULES。规则层不依赖 window/document。
 * ========================================================================== */
;(function (root, factory) {
	if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./cn-data.js"))
	else root.CN_RULES = factory(root.CN_DATA || {})
})(typeof globalThis !== "undefined" ? globalThis : this, function (D) {
const E = {}
const SC = "cruel-necessity"
const ROLE = "议会派"
const UNDO_MAX = 60
const C = D.CONST
const TRACKS = D.TRACKS.map(function (t) { return t.id })
const ADJ = D.TRACK_ADJ
const ARMIES = D.ARMIES.map(function (a) { return a.id })
const FORTS = D.FORTS.map(function (f) { return f.id })
const ADV_ORDER = (D.META && D.META.field_order && D.META.field_order.adv) || ["north", "west", "ireland", "scotland"]
const FORT_ORDER = (D.META && D.META.field_order && D.META.field_order.fort) || ["hull", "bristol", "edinburgh", "dublin", "oxford", "london"]
const PHASES = D.PHASES.map(function (p) { return p.id })
const PHASE_ZH = {}
D.PHASES.forEach(function (p) { PHASE_ZH[p.id] = { zh: p.zh, ref: p.ref } })

/* 0.12.44 用户反馈「获得的算子呢？」：事件卡给的具名算子登记表。
 * 键 = 印刷卡号（不是 id；g.discard 存 id，必须 cardOf(id).no 再查）。
 * 只放语义 key，贴图文件名归界面层——规则层不碰素材路径。 */
const UNIT_EVENTS = {
	11: [{ key: "ltb", kind: "gain" }],
	25: [{ key: "cromwell", kind: "gain" }, { key: "ironsides", kind: "gain" }],
	28: [{ key: "nma", kind: "gain" }],
	57: [{ key: "nma", kind: "remove" }],
}
/* ---------------- [7.0] 九步战术战斗：常量 ----------------
 * 2026-11-25 实装（默认开启；opt=!7.0 / no7.0 退回 [13.3] 2d6 速算）。
 * 第 4 步只保留 4c「付 1 热忱给一个议会单位 +1 强度」：15 张战斗事件卡本地仅 5 张有来源（N-15），
 * 抽卡与红/绿标题整段不实装。B 级推定（只登记在 D.NOTES 与本注释，不上玩家屏）：
 *   · 骑/步：无名按 COUNTERS.category==="hex" → 骑兵；具名按 BATTLE_NAMED 手写覆盖
 *     （bf.29 Prince Rupert 的 category 不是 hex，纯尺寸会误判成步兵）。
 *   · 阵地：第一/二区各 1 骑，第三/四区各 2 步（原文只给「2 骑 4 步 6 单位 4 区」）。
 *   · 对方无名单位被我方击败 → 回其抽牌池，不参与框计数（原文只写具名进 Defeat!）。
 *   · 池抽空：先重洗已归队者，仍不足则以另一兵种顶位并写明。
 * 具名一律显示卡面英文名，不臆造中文译名。 */
const BATTLE_NAMED = [
	{ re: /Cromwell's Foot/i, key: "cromwellfoot", cav: false },
	{ re: /Cromwell/i, key: "cromwell", cav: true },
	{ re: /Ironsides/i, key: "ironsides", cav: true },
	{ re: /Prince Rupert/i, key: "rupert", cav: true },
	{ re: /London Trained Bands/i, key: "ltb", cav: false },
	{ re: /New Model Army/i, key: "nma", cav: false },
	{ re: /Bluecoats/i, key: "bluecoats", cav: false },
	{ re: /Whitecoats/i, key: "whitecoats", cav: false },
	{ re: /Guard/i, key: "kingsguard", cav: false },
	{ re: /Hopton/i, key: "hopton", cav: false },
]
const BATTLE_SECTORS = ["first", "second", "third", "fourth"]
const BATTLE_SEC_ZH = { first: "第一区", second: "第二区", third: "第三区", fourth: "第四区" }

/* 0.12.44：Irish Troubles 标记的三列循环（p98 三格左→右 Scotland/Parliament/Puritanism，
 * Start 在 Puritanism；规则书 [6.2.7]：当前列政治轨下移 1，再把标记右移一列）。 */
const IT_ORDER = ["puritanism", "scotland", "parliament"]
/* 2026-11-22 用户据高清版图照片逐座实读（豪华版图片/pic7627256.webp，放大图 _work/forts_each_4x.png）：
 * 每座要塞六边形上印的强度数字不同 → 各自上限不同，不能统一（用户据实卡逐座核定）：
 *   Edinburgh 0/2/2/3/3/3 → 3；Hull 3；Dublin 3；Bristol 3；Oxford 4；London 4。
 * 旧记「统一 0-9 / 0-5 / 全座上限 4」均废止。本作单层 strength，规则书未给全降档序列 → 不臆造，
 * 只按各座实读上限 clamp；初始强度仍按场景 setup 各自取值（可能低于上限）。 */
const FORT_CAP = { london: 4, oxford: 4, hull: 3, bristol: 3, edinburgh: 3, dublin: 3 }
function fortCap(id) { return FORT_CAP[id] == null ? 4 : FORT_CAP[id] }
const DUBLIN_MAX = FORT_CAP.dublin   /* =3，爱尔兰军设防都柏林上限（实读）*/

/* ---------------- 基础工具 ---------------- */
function log(g, s) { g.log.push(String(s)) }
function clone(o) { return JSON.parse(JSON.stringify(o)) }
function cardOf(id) { return id == null ? null : D.CARDS[id - 1] || null }
function achOf(no) { return (D.ACHIEVEMENTS || []).filter(function (a) { return a.no === no })[0] || null }
/* 0.12.41 用户裁决：成就卡 VP 统一按「卡面 Zeal 花费 − 1」计算。
 * 在册 5 张豪华版终卡全部吻合（2→1▲、3→2▲），原版 #09（4→3▲）亦吻合。
 * vp 字段保留作交叉校验；v0.12.45 起 7 张 B 级费用已回填，不再有无费用卡。 */
function achVp(a) {
	if (!a) return null
	if (a.cost != null) return a.cost - 1
	return a.vp == null ? null : a.vp
}
/* 0.12.41：可选规则 [13.0] 开关（与 OS/HE 同一 options.opt 表单契约）。
 * 创建页勾选写进 options.opt（逗号串），setup 过滤成 g.opts；默认全关 = 核心规则局。
 * 快照/撤销整状态含 opts + optState，回放按 seed + options 重演一致。 */
function hasOpt(g, id) { return !!(g.opts && g.opts.indexOf(id) >= 0) }
/* v0.12.45：g.discard 存内部 id，判「印刷 #NN 是否出现过」必须经 cardOf(id).no。
 * 旧代码直接用 discard.indexOf(28/25) 把印刷号当内部 id（内部 28/25 实为 #34/#31）。 */
function discardHasPrinted(g, no) {
	return (g.discard || []).some(function (id) { const c = cardOf(id); return c && c.no === no })
}
/* v0.12.45：一张战斗卡在本作只结算一支军——取该卡推进最多的军，平手按 ADV_ORDER。
 * 卡面没有显式目标字段；此为本作表达口径，日志写明受影响军名，玩家侧不显开发字样。 */
function battleArmyOf(c) {
	const adv = c.advances || {}
	let best = ADV_ORDER[0], top = -1
	ADV_ORDER.forEach(function (id) { const v = adv[id] || 0; if (v > top) { top = v; best = id } })
	return best
}
function gradeZh(i) { return C.ratingNames[i] || String(i) }
function ratingZh(i) { return gradeZh(i) }
/* 2026-11-23 七行政治轨：g.pol[t].r = 版图行号（上/下组各 7 行，0 为顶行）。
 * 印刷字母直接取 board_coords.political_table.groups[].ratings[r]——每组有重复字母、
 * 且没有 E，所以"当前评级"按当前行字母取 A–F 档位，不再用行号索引 ratingNames。 */
function polGroupOf(t) {
	const meta = (D.TRACKS || []).filter(function (x) { return x.id === t })[0] || {}
	const pt = D.BOARD && D.BOARD.political_table
	return (pt && pt.groups && pt.groups.filter(function (x) { return x.name === meta.group })[0]) || null
}
function polRows(t) {
	const grp = polGroupOf(t)
	return grp && grp.rows_y ? grp.rows_y.length : C.ratingMax + 1
}
function rowLetter(t, r) {
	const grp = polGroupOf(t)
	const v = grp && grp.ratings && grp.ratings[r]
	return typeof v === "string" ? v : gradeZh(r)
}
function rowGrade(t, r) {
	const g = C.ratingNames.indexOf(rowLetter(t, r))
	return g < 0 ? C.ratingMax : g
}
/* 2026-11-24 政治轨 VP 口径（用户裁决）：按标记所在格内印刷三角，见规则 [5.0]
 * 「i riquadri dove si trovano i segnalini potrebbero contenere dei triangoli
 *  blu/rossi, e se è così vi faranno incrementare/diminuire il vostro punteggio」。
 * 数据 = board_coords.political_table.groups[].vp[r][col] = [蓝▲, 红▼]，
 * col 按 track_order 列序取；既不是"字母段"也不是"行号段"。 */
function polVpCell(t, r) {
	const grp = polGroupOf(t)
	if (!grp || !grp.vp) return null
	const order = ((D.BOARD.political_table || {}).track_order || {})[grp.name] || []
	const row = grp.vp[r]
	const cell = row ? row[Math.max(0, order.indexOf(t))] : null
	return cell ? { plus: cell[0] || 0, minus: cell[1] || 0 } : null
}
/* 起点：scenario 的 raw 里有印刷目标数，按"同字母且同列目标数"定行；无匹配取该字母首行。
 * 标准开局的 TRACKS[].start 已是圈标行号，直接使用。 */
function rowIndexOfRating(t, letter, raw) {
	const grp = polGroupOf(t)
	if (!grp || !grp.ratings) return C.ratingNames.indexOf(letter)
	const pt = D.BOARD.political_table
	const order = (pt.track_order || {})[grp.name] || []
	const ci = Math.max(0, order.indexOf(t))
	const num = /\d+/.exec(raw || "")
	const want = num ? Number(num[0]) : null
	let first = -1
	for (let i = 0; i < grp.ratings.length; i++) {
		if (grp.ratings[i] !== letter) continue
		if (first < 0) first = i
		const tv = grp.targets && grp.targets[i] ? grp.targets[i][ci] : null
		if (want != null && tv === want) return i
	}
	return first >= 0 ? first : C.ratingNames.indexOf(letter)
}
function trackZh(t) { const x = D.TRACKS.filter(function (y) { return y.id === t })[0]; return x ? x.zh : t }
function armyZh(a) { const x = D.ARMIES.filter(function (y) { return y.id === a })[0]; return x ? x.zh : a }
function fortZh(f) { const x = D.FORTS.filter(function (y) { return y.id === f })[0]; return x ? x.zh : f }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)) }

/* LCG + 高位取骰（与 HE 同口径） */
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
	g.final = { schema: "cn-score", kind: kind || "", turn: g.turn, deck: g.deck, card: g.current }
	g.finalKind = kind || ""
	log(g, "======== 终局：" + g.result + (g.victory ? " · " + g.victory : "") + " ========")
	return g
}

/* ---------------- 牌堆 ----------------
 * 每个 deck = 事件卡 id + 成就卡号 混洗成一条队列（色带卡）。
 * 抽到成就卡 → 入展示区（满 3 则先弃一张）→ 继续抽；抽到事件卡 → 结算并停。
 */
function buildDeck(g, deck) {
	const evs = (D.DECK_EVENT_IDS[deck] || []).slice()
	/* 成就卡以字符串 "a<no>" 编码进队列，与数字事件 id 区分 */
	const achs = ((D.ACH_BY_DECK || {})[deck] || []).map(function (a) { return "a" + a.no })
	g.draw = shuffled(g, evs.concat(achs))
	g.deckQueueTotal = g.draw.length
	log(g, "组建牌堆：" + (D.DECK_ZH[deck] || deck) + " · " + evs.length + " 事件 + " + achs.length + " 成就 = " + g.draw.length + " 张")
}

/* ---------------- 三短剧本 setup patch（[12.0]，数据层 D.SCENARIOS）----------------
 * 2026-11-22：在标准 [3.0] 基态上按场景 id 覆盖字段。红线：
 *   ① 只 override 本局 g 的字段，绝不改全局 D.FORTS / D.TRACKS 源；
 *   ② 要塞档位（最低/中间/最高的 3）随 raw 一并带进 g.forts[id].raw 供 view 展示，
 *      本作单层 strength 无旋转环，档位仅展示不参与判定（实体环降档序列规则书未给全）；
 *   ③ 已购成就卡号直接进 g.achPile、可用进 g.display，计分由 endGameScore 统一算，
 *      vpStart 仅校验记录、绝不重复累加；vpEnd 无源仍 null；
 *   ④ 精锐在场/移出、亮出卡、移除卡只登记到 g.setupInfo 供展示，不接战斗加成、不改牌堆
 *      （单场景牌堆数 27/18/15 已由数据层定死）；
 *   ⑤ 旧档无 g.scenario 字段 → 完整战役默认，本 patch 不生效。 */
function applyScenarioPatch(g, sc) {
	const info = { nameZh: sc.nameZh, namePending: !!sc.namePending, reveal: sc.reveal || null,
		zealStart: sc.zeal, deck: sc.deck,
		elitesIn: (sc.elitesIn || []).slice(), elitesOut: (sc.elitesOut || []).slice(),
		removedCards: (sc.removedCards || []).slice(), vpStart: sc.vpStart, vpEnd: sc.vpEnd, vpPending: !!sc.vpPending,
		deviltryCards: (sc.deviltry || []).slice() }
	/* 起始热忱 */
	if (sc.zeal != null) g.zeal = clamp(sc.zeal, 0, C.zealMax)
	/* 要塞：owner + strength + raw 档位展示（不动 D.FORTS） */
	Object.keys(sc.forts || {}).forEach(function (id) {
		if (!g.forts[id]) return
		const f = sc.forts[id]
		g.forts[id].owner = f.owner
		g.forts[id].strength = f.strength
		if (f.raw) g.forts[id].raw = f.raw
	})
	/* 军队位置 + 区域名（area 仅展示） */
	Object.keys(sc.armies || {}).forEach(function (id) {
		if (!g.armies[id]) return
		const a = sc.armies[id]
		g.armies[id].pos = clamp(a.pos, C.armyMinCell, C.armyMaxCell)
		g.armies[id].disordered = false
		if (a.area) g.armies[id].area = a.area
		if (a.unit) g.armies[id].unit = a.unit
	})
	/* 政治轨：印刷字母 + raw 目标数 → 7 行表中的行号；raw 原文带出 */
	Object.keys(sc.political || {}).forEach(function (id) {
		if (!g.pol[id]) return
		const p = sc.political[id]
		const r = rowIndexOfRating(id, p.rating, p.raw)
		if (r >= 0) { g.pol[id].r = r; updateFlip(g, id) }
		if (p.raw) g.pol[id].raw = p.raw
	})
	/* Irish Troubles 列（数据层 "Parliament"/"Scotland" → 内部小写 IT_ORDER 值） */
	if (sc.irishTroubles) g.irishTroubles = sc.irishTroubles.toLowerCase()
	/* 成就卡：已购 → achPile（计分）；可用 → display（展示/可买）；弃置只登记 */
	;(sc.achievements ? sc.achievements.bought || [] : []).forEach(function (no) {
		if (achOf(no) && g.achPile.indexOf(no) < 0) g.achPile.push(no)
	})
	;(sc.achievements ? sc.achievements.available || [] : []).forEach(function (no) {
		if (achOf(no) && g.display.indexOf(no) < 0 && g.display.length < C.achDisplay) g.display.push(no)
	})
	/* Deviltry：规则书「随机选一张」，用 seed 派生的 rng 定；标记结构同 [6.0] 放置 */
	;(sc.deviltry || []).slice(0, 1).forEach(function (no) {
		const base = (g.pol.monarchy && g.pol.monarchy.flipped) ? 2 : 1
		g.markers.deviltry.push({ v: base, region: null, card: no })
		log(g, "场景 setup：Deviltry 标记（来源卡 #" + no + "，强度 " + base + "）")
	})
	g.setupInfo = info
	log(g, "场景 setup：" + (sc.nameZh || sc.id) + " · 要塞/军队/政治轨/Zeal/成就已按 [12.0] 覆盖，牌堆 " + sc.deck)
	if (sc.reveal) log(g, "场景 setup：开局亮出 #" + sc.reveal + "（背面胜利检定不做，效果已含 setup）")
}

/* ---------------- 初始设置 [3.0] ---------------- */
E.setup = function (seed, scenario, options) {
	const s = (seed === undefined ? 1 : seed) >>> 0
	const o = Object.assign({}, options || {})
	/* 2026-11-22：短剧本 id 来自 D.SCENARIOS；主场景 SC 与未知 id 走完整战役默认。
	 * 平台分派层 rules.js 暂硬编码传 CN_ID（C 段须改 isCN/setup 才能让创建页选到短剧本），
	 * 但直连 CN.setup(seed, "cn-second") 与回放按 g.scenario 再现均已可用。 */
	const sc = (D.SCENARIOS && scenario && D.SCENARIOS[scenario]) ? D.SCENARIOS[scenario] : null
	const scenId = sc ? scenario : SC
	/* [13.0] 创建页 opt 支持 "13.1,13.4" 字符串与数组两种形态 */
	const optIds = Array.isArray(o.opt) ? o.opt
		: (typeof o.opt === "string" && o.opt.trim()) ? o.opt.trim().split(/[\s,;]+/) : []
	/* v0.12.45：[13.3] 2d6 快速战斗曾为默认；opt 传 !13.3 / no13.3 可再退回简化检定。
	 * v0.12.66：默认改为 [7.0] 九步战术战斗。
	 * v0.12.68：退回 [13.3] 速算的入口有三条，语义等价——
	 *   ① 创建页勾选「13.3 快速战斗法」（玩家可见的唯一入口；v0.12.66 前该勾选框对规则层无效，属实装缺口）
	 *   ② opt=!7.0 / no7.0（高级选项，不出现在创建页）
	 *   ③ 再叠 !13.3 / no13.3 → 退到阈值简化检定（仅调试与旧档回放） */
	const simpleBattle = optIds.some(function (x) {
		return x === "!13.3" || x === "no13.3" || x === "simple_battle"
	})
	const nineOff = optIds.some(function (x) { return x === "!7.0" || x === "no7.0" || x === "13.3" })
	const validIds = (D.OPTIONAL || []).map(function (x) { return x.id })
	const opts = optIds.filter(function (x) { return validIds.indexOf(x) >= 0 })
	const pol = {}
	D.TRACKS.forEach(function (t) { pol[t.id] = { r: t.start, flipped: false } })
	const armies = {}
	D.ARMIES.forEach(function (a) { armies[a.id] = { pos: a.start, disordered: false } })
	const forts = {}
	D.FORTS.forEach(function (f) { forts[f.id] = { owner: f.owner, strength: f.strength } })
	const g = {
		seed: s, rng: (s ^ 0x9e3779b9) >>> 0, rngVer: 2,
		scenario: scenId, options: o, roles: [ROLE], opts: opts,
		/* [7.0] 九步战术战斗为默认；opt=13.3 / !7.0 退回 [13.3] 2d6，再叠 !13.3 则走简化检定。
		 * 判定只认 "nine"：无该字段的旧存档一律留在旧分支。 */
		battleMode: nineOff ? (simpleBattle ? "simple" : "fast") : "nine",
		/* 2026-11-18：补 active，让平台 games.active 有值（大厅判 your_turn / 黄卡）。 */
		state: "playing", active: ROLE, turn: 1, phase: "events",
		/* 单场景只建自己一段（deck 固定）；完整战役从 First 起、由 drawOne 自动切段 */
		deck: sc ? sc.deck : D.DECK_ORDER[0], draw: [], discard: [], deckQueueTotal: 0,
		current: null, currentIsAch: false,
		display: [], achPile: [], achDiscount: 0,
		zeal: C.zealStart, zealSpent: 0, apDrm: 0, infuseTarget: null,
		pol: pol, armies: armies, forts: forts,
		drm: {}, markers: { deviltry: [], revolt: [], clubmen: [] },
		infuseUsed: false, fortifyUsed: {}, despUsed: {},
		/* P1-8：CN battles 为胜/负/平/BP 计数对象，与 HE 的分类数组异构；旧回放存档依赖该字段，保持原名不改。 */
		battleRecent: false, lastBattleTurn: 0, battles: { wins: 0, losses: 0, stalemates: 0, bp: 0 },
		/* v0.12.66：[7.0] 九步战斗——本场帧 + 跨场账本（都必须挂在 g 上，撤销/回放才自动正确） */
		battle: null,
		war: { seq: 0, pools: null, standby: { parliament: [], royalist: [] }, recovery: { parliament: [], royalist: [] }, lost: { parliament: [], royalist: [] } },
		/* [13.2] 同盟支援 CV 加成；[13.4] 热忱+1 DRM 标记是否离场 */
		optState: { leagueBonus: 0, zealWaveOut: false },
		freeScotland: 0, terminal: false,
		/* 0.12.44：Irish Troubles 标记当前所在列（Campaign [3.0] 起始=清教）。 */
		irishTroubles: "puritanism",
		pending: null, result: null, victory: null, final: null, finalKind: "", score: null,
		log: [], undo: [],
	}
	buildDeck(g, g.deck)
	if (sc) applyScenarioPatch(g, sc)
	if (opts.length) {
		log(g, "可选规则 [13.0]：" + opts.map(function (id) {
			const x = (D.OPTIONAL || []).filter(function (r) { return r.id === id })[0]
			return id + " " + (x ? x.name : "")
		}).join("；"))
	} else log(g, "可选规则 [13.0]：全部关闭（核心规则局）")
	beginTurn(g)
	return g
}

/* ---------------- 抽牌 / 成就展示 ---------------- */
function achSlotState(g) { return g.display.length }

/* 抽到成就卡：入展示区（满 3 先弃一张），再抽一张 */
function drawOne(g) {
	if (!g.draw.length) {
		/* 单场景：本段牌堆用尽即终局，不切段（DECK_ORDER 自动切段只留完整战役）。 */
		if (D.SCENARIOS && D.SCENARIOS[g.scenario]) return null
		const idx = D.DECK_ORDER.indexOf(g.deck)
		if (idx < D.DECK_ORDER.length - 1) {
			g.deck = D.DECK_ORDER[idx + 1]
			buildDeck(g, g.deck)
		} else return null
	}
	const v = g.draw.shift()
	if (typeof v === "string" && v.charAt(0) === "a") {
		const no = parseInt(v.slice(1), 10)
		if (g.display.length >= C.achDisplay) {
			/* 满 3：待决弃一张（P 口径：弃掉展示区已有的成就卡再放） */
			g.pending = {
				kind: "ach_full", prompt: "成就展示区已满（3/3）。须弃掉一张已有成就卡，再放入 #" + no + "。",
				options: g.display.map(function (x) { return { key: "drop_" + x, zh: "弃置 #" + x + " " + ((achOf(x) || {}).zh || "") } }),
				pendingAch: no,
			}
			log(g, "抽到成就卡 #" + no + "：展示区已满，等待选择弃置一张")
			return "pending"
		}
		g.display.push(no)
		log(g, "抽到成就卡 #" + no + ((achOf(no) || {}).zh ? " " + achOf(no).zh : "") + "：入展示区（" + g.display.length + "/" + C.achDisplay + "），不消耗回合，继续抽")
		return "ach"
	}
	return v
}

/* 事件阶段：循环抽到事件卡，结算其效果 */
function runEvents(g) {
	log(g, "—— 事件阶段 —— " + PHASE_ZH.events.ref)
	let guard = 0
	while (guard++ < 200) {
		const v = drawOne(g)
		if (v === "pending") return false          // 等玩家弃卡，事件阶段挂起
		if (v === "ach") continue
		if (v === null) { endGameScore(g); return false }
		g.current = v
		g.currentIsAch = false
		const c = cardOf(v)
		g.discard.push(v)
		log(g, "第 " + g.turn + " 回合 · 事件：#" + c.no + "（" + D.DECK_ZH[c.deck] + "）")
		applyEventCard(g, c)
		if (hasOpt(g, "13.4") && c.zeal != null && c.zeal !== 0 && g.optState.zealWaveOut) {
			g.optState.zealWaveOut = false
			log(g, "热忱浪潮 [13.4]：事件 #" + c.no + " 含热忱效果 → 热忱+1 DRM 标记归队，下回合可再用")
		}
		if (c.no === 60) g.terminal = true
		if (c.special) log(g, "卡面：" + c.special)
		/* 2026-11-20：卡面「选项」必须由玩家拍板，不能只把文字写进日志
		 * （用户反馈「没有选项？」）。数值只在 cards_data.json 的 opt 里，
		 * 规则层只负责挂待决 + 按选择应用 ↔ 政治轨/热忱，不臆造新效果。 */
		/* v0.12.66：[7.0] 战斗已挂待决 → 事件阶段就地挂起，且不能让卡面选项盖掉它 */
		if (g.battle) return false
		if (openCardOptions(g, c)) return false
		return true
	}
	log(g, "[注意] 抽牌循环达上限，强制结束事件阶段")
	return true
}

function beginTurn(g) {
	g.phase = "events"
	g.zealSpent = 0; g.apDrm = 0; g.infuseTarget = null
	g.infuseUsed = false; g.fortifyUsed = {}; g.despUsed = {}
	g.drm = {}
	g.battleRecent = (g.lastBattleTurn === g.turn - 1)
	log(g, "—— 第 " + g.turn + " 回合 —— 牌堆 " + (D.DECK_ZH[g.deck] || g.deck))
	checkLeague(g)
	runEvents(g)
}

/* ---------------- 事件效果 [6.0] ---------------- */
/* 卡面「选项」→ 待决（数据源 cards_data.json: opt）。返回是否挂了待决。 */
function openCardOptions(g, c) {
	if (!c || !c.opt || !c.opt.options || !c.opt.options.length) return false
	g.pending = {
		kind: "card_opt", cardNo: c.no,
		prompt: c.opt.prompt || ("卡 #" + c.no + " 选项"),
		options: c.opt.options,
	}
	log(g, "等待选择卡面选项（" + c.opt.options.length + " 项）")
	return true
}
function advanceArmy(g, id, steps) {
	if (steps <= 0) return
	const a = g.armies[id]
	if (!a) return
	/* 0.12.44 用户裁决：爱尔兰/苏格兰军止于 1 格——到 1 格后不再进 0，
	 * 改为规则书 [6.1.4] 的两军特例（苏格兰推北军 / 爱尔兰设防都柏林）。 */
	const minCell = (id === "ireland" || id === "scotland") ? 1 : C.armyMinCell
	const from = a.pos
	/* 2026-11-26 v0.12.69 [6.2.4]：起点区同区议会要塞阻挡——不得越过，须先围攻。
	 * 只挡"起点区"（from），不自动结算围攻（围攻是玩家动作，花 1 Zeal）。都柏林 area=ireland #3。 */
	/* 2026-11-26：牛津跨北/西两区 1 格，areas 为多区数组；单区要塞仍走 area。 */
	const blockForts = D.FORTS.filter(function (f) {
		const fd = (D.BOARD.forts || {})[f.id]
		if (!fd || !g.forts[f.id] || g.forts[f.id].owner !== "parliament") return false
		const areas = fd.areas || (fd.area ? [fd.area] : [])
		return areas.some(function (ar) { return ar.zone === id && ar.num === from })
	})
	if (blockForts.length) {
		log(g, fortZh(blockForts[0].id) + " 议会要塞在起点区 " + from + "，须先围攻，不得越过 [6.2.4]")
		return
	}
	if (from <= minCell) {
		if (id === "scotland") {
			log(g, "苏格兰军已在 1 格 → 改作用于北军（北军推进 1 格）[6.1.4]")
			advanceArmy(g, "north", 1)
			return
		}
		if (id === "ireland") {
			log(g, "爱尔兰军已在 1 格 → 改为设防都柏林 [6.1.4]")
			fortifyDublinOrTroubles(g)
			return
		}
		log(g, armyZh(id) + " 已在 " + minCell + " 格，无法再推进")
		return
	}
	a.pos = clamp(from - steps, minCell, C.armyMaxCell)
	log(g, armyZh(id) + " 推进：" + from + " → " + a.pos + " 区" + (a.disordered ? "（Disordered）" : "") + " [6.1]")
	if (a.pos === minCell) {
		if (id === "north" || id === "west") log(g, armyZh(id) + " 抵达 0 格，威胁伦敦 [6.1.5]")
		if (id === "ireland") log(g, "爱尔兰军抵达 1 格，下一张推进将改为设防都柏林 [6.1.4]")
		if (id === "scotland") log(g, "苏格兰军抵达 1 格，下一张推进将改为作用于北军 [6.1.4]")
	}
}

/* 爱尔兰军在 1 格被激活：设防都柏林；都柏林满（实读上限 3）则触发 Irish Troubles。
 * 都柏林环印 0/2/2/3/3/3 → 上限 3，用 fortCap('dublin')。 */
function fortifyDublinOrTroubles(g) {
	const f = g.forts.dublin
	if (!f) return
	if (f.strength < DUBLIN_MAX) {
		const before = f.strength
		f.strength = clamp(f.strength + 1, 0, fortCap("dublin"))
		log(g, "设防都柏林（爱尔兰军 1 格处置）：强度 " + before + " → " + f.strength + "（上限 " + DUBLIN_MAX + "）[6.1.4]")
		return
	}
	irishTroublesStep(g)
}
/* Irish Troubles：当前列政治轨下移 1 格，标记按 p98 循环右移一列（清教→苏格兰→议会）。 */
function irishTroublesStep(g) {
	const cur = IT_ORDER.indexOf(g.irishTroubles || "puritanism")
	const at = cur < 0 ? 0 : cur
	const col = IT_ORDER[at]
	adjustPol(g, col, -1)
	const next = IT_ORDER[(at + 1) % IT_ORDER.length]
	g.irishTroubles = next
	log(g, "Irish Troubles：都柏林已满 → " + trackZh(col) + " 评级下移 1 格，标记移至 " + trackZh(next) + " 列 [6.1.4]")
}

/* 评级调整：delta>0 = 上移(向 A, 指数减小)；溢出邻轨 + 翻面 */
function adjustPolOne(g, t, dir) {
	/* dir=-1 向 A, +1 向 F；返回是否真的移动 */
	const cur = g.pol[t]
	let next = cur.r + dir
	if (next >= C.ratingMin && next <= polRows(t) - 1) {
		cur.r = next
		updateFlip(g, t)
		return true
	}
	/* 溢出邻轨：沿 TRACK_ADJ 找下一个未堵的轨，把该轨标记按同方向推出一格 */
	const idx = ADJ.indexOf(t)
	for (let k = 1; k < ADJ.length; k++) {
		const nt = ADJ[(idx + k * (dir > 0 ? 1 : -1) + ADJ.length * 4) % ADJ.length]
		const nc = g.pol[nt]
		const foreign = nc.r + dir
		if (foreign >= C.ratingMin && foreign <= polRows(nt) - 1) {
			nc.r = foreign
			updateFlip(g, nt)
			log(g, trackZh(t) + " 已到轨道尽头 → 溢出到相邻 " + trackZh(nt) + " " + rowLetter(nt, nc.r) + " [6.3]")
			return true
		}
	}
	log(g, trackZh(t) + " 溢出：相邻轨道均堵，无处移动 [6.3]")
	return false
}

/* 翻面格：按版图印刷格——王党侧在上组 F 行（board_coords.user_points p92-94，
 * 2026-11-21 用户裁决「按版图对齐」）；议会侧仍按 F（内部推定，效果文本取规则书 [6.3]）。 */
function flipAt(t) {
	return polRows(t) - 1
}
function updateFlip(g, t) {
	const cur = g.pol[t]
	const should = cur.r === flipAt(t)
	if (should !== cur.flipped) {
		cur.flipped = should
		log(g, trackZh(t) + (should ? " 标记翻面，特殊效果生效" : " 标记离开翻面格，效果结束") + " [6.3]")
	}
}

function adjustPol(g, t, delta) {
	if (!g.pol[t] || !delta) return
	const dir = delta > 0 ? -1 : +1
	const steps = Math.abs(delta)
	for (let i = 0; i < steps; i++) {
		const before = g.pol[t].r
		adjustPolOne(g, t, dir)
		if (g.pol[t].r === before) {
			/* 本轨溢出了，后续步不再对本轨叠加 */
			break
		}
	}
	log(g, trackZh(t) + " 评级 → " + rowLetter(t, g.pol[t].r) + (delta > 0 ? "（上移" : "（下移") + Math.abs(delta) + "）[6.3]")
}

function applyEventCard(g, c) {
	/* 军队推进（按 ADV_ORDER: north, west, ireland, scotland） */
	ADV_ORDER.forEach(function (id, i) { advanceArmy(g, id, (c.advances || {})[id] || 0) })
	/* 要塞强度 ±（按 FORT_ORDER） */
	FORT_ORDER.forEach(function (id) {
		const d = (c.forts || {})[id] || 0
		if (!d) return
		const f = g.forts[id]
		const before = f.strength
		f.strength = clamp(f.strength + d, 0, fortCap(id))
		/* 要塞被王党攻陷（强度降 0 且玩家为议会控制）→ 转王党 */
		if (d < 0 && f.strength === 0 && f.owner === "parliament") {
			if (id === "london") {
				f.owner = "royalist"
				finish(g, "失败", "伦敦被王党攻陷 [11.0]", "london")
			} else {
				f.owner = "royalist"
				log(g, fortZh(id) + " 强度降至 0 → 转王党控制（最低 -2 强度推定）[6.1.3]")
			}
		} else if (d > 0 && f.owner === "royalist") {
			if (before === fortCap(id)) {
				g.zeal = clamp(g.zeal - 1, 0, C.zealMax)
				log(g, fortZh(id) + " 已满（" + before + "/" + fortCap(id) + "）：损失 1 Zeal → " + g.zeal + "/" + C.zealMax + " [6.2]")
			} else {
				log(g, fortZh(id) + " 王党控制，强度 +" + d + " → " + f.strength + " [6.2]")
			}
		} else log(g, fortZh(id) + " 强度 " + before + " → " + f.strength)
	})
	/* 政治轨评级调整 */
	Object.keys(c.pol || {}).forEach(function (t) { adjustPol(g, t, c.pol[t]) })
	/* 掷骰修正（本回合有效） */
	Object.keys(c.drm || {}).forEach(function (t) { g.drm[t] = (g.drm[t] || 0) + c.drm[t] })
	/* 热忱 ± */
	if (c.zeal) {
		g.zeal = clamp(g.zeal + c.zeal, 0, C.zealMax)
		log(g, "热忱 " + (c.zeal > 0 ? "+" : "") + c.zeal + " → " + g.zeal + "/" + C.zealMax)
	}
	/* 标记：Manifest 列 uprising/mutiny 均归入 Revolt 池；deviltry/clubmen 各自 */
	Object.keys(c.markers || {}).forEach(function (raw) {
		const n = c.markers[raw] || 0
		if (!n) return
		const k = (raw === "uprising" || raw === "mutiny") ? "revolt" : raw
		if (!g.markers[k]) g.markers[k] = []
		/* [6.3] 王权翻面：新放的 Revolt / Deviltry +1 强度（Clubmen 不在该效果内）。 */
		const base = (k !== "clubmen" && g.pol.monarchy && g.pol.monarchy.flipped) ? 2 : 1
		for (let i = 0; i < n; i++) g.markers[k].push({ v: base, region: null })
		log(g, "放置 " + ({ deviltry: "Deviltry", revolt: "Revolt", clubmen: "Clubmen" }[k] || k) + " ×" + n +
			(base > 1 ? "（王权翻面效果：强度 " + base + "）" : ""))
	})
	/* v0.12.66：默认走 [7.0] 九步战术战斗（挂待决，事件阶段就地挂起）；opt=!7.0 走 [13.3] 快速结算 */
	if (c.battle) {
		if (g.battleMode === "nine") startBattle(g, c)
		else resolveTacticalBattle(g, c)
	}
}

/* ---------------- [7.0] 九步战术战斗（默认；opt=!7.0 退回 [13.3]） ----------------
 * 流程与数值见 规则书 p8-p9、玩家辅助卡「CONDUCTING TACTICAL BATTLES」1-9。
 * 玩家侧全部经 g.pending + resolve_choice 推进，因此撤销/回放/存档无需额外机制。 */
function battleNameOf(txt) {
	const s = String(txt || "")
	return BATTLE_NAMED.filter(function (x) { return x.re.test(s) })[0] || null
}
function battleUnitsOf(side) {
	const pre = side === "parliament" ? "cn.af." : "cn.bf."
	return (D.COUNTERS || []).filter(function (c) {
		return c.face === "front" && c.semantic_class === "unit" &&
			String(c.id).indexOf(pre) === 0 && !/EVENT/.test(String(c.semantic_text || ""))
	}).map(function (c) {
		const txt = String(c.semantic_text || "")
		const n = parseInt(txt, 10)
		const nm = battleNameOf(txt)
		return {
			id: c.id, key: String(c.id).slice(3),
			name: nm ? txt.replace(/^\d+\s*/, "") : ("编队 " + (isNaN(n) ? "?" : n)),
			named: nm ? nm.key : null,
			cav: nm ? nm.cav : c.category === "hex",
			str: isNaN(n) ? 1 : n,
			side: side,
		}
	})
}
function battleStrengthOf(id) {
	const u = battleUnitsOf("parliament").concat(battleUnitsOf("royalist")).filter(function (x) { return x.id === id })[0]
	return u ? u.str : null
}
function battlePoolsInit(g) {
	if (!g.war.standby) g.war.standby = { parliament: [], royalist: [] }
	if (g.war.pools) return g.war.pools
	const mk = function (side) {
		const list = battleUnitsOf(side)
		/* 议会具名单位不在抽牌池里：只能由第 2 步从待命框投入（规则 step 2/3 的分工） */
		const standby = side === "parliament" ? list.filter(function (u) { return !!u.named }) : []
		const poolList = side === "parliament" ? list.filter(function (u) { return !u.named }) : list
		g.war.standby[side] = standby
		return { cav: poolList.filter(function (u) { return u.cav }), inf: poolList.filter(function (u) { return !u.cav }) }
	}
	g.war.pools = { parliament: mk("parliament"), royalist: mk("royalist") }
	return g.war.pools
}
function emptySlots() {
	return [
		{ slot: "1", sec: "first", cav: true }, { slot: "2", sec: "second", cav: true },
		{ slot: "3", sec: "third", cav: false }, { slot: "4", sec: "third", cav: false },
		{ slot: "5", sec: "fourth", cav: false }, { slot: "6", sec: "fourth", cav: false },
	].map(function (s) {
		return { slot: s.slot, sec: s.sec, cav: s.cav, id: null, key: null, name: "", named: null, str: 0, mod: 0, box: null }
	})
}
function effStr(s) { return (s.str || 0) + (s.mod || 0) }
function sumStr(arr) { return arr.reduce(function (a, s) { return a + effStr(s) }, 0) }
function fillSlot(sl, u) {
	sl.id = u.id; sl.key = u.key; sl.name = u.name; sl.named = u.named
	sl.str = u.str; sl.mod = 0; sl.box = null
}
function returnToPool(g, side, s) {
	const pool = g.war.pools[side]
	;(s.cav ? pool.cav : pool.inf).push({
		id: s.id, key: s.key, name: s.name, named: s.named, cav: s.cav, str: s.str, side: side,
	})
}
function takePoolUnit(g, side, cav) {
	const pool = g.war.pools[side]
	const rec = (g.war.recovery[side] || []).map(function (r) { return r.key })
	const lost = g.war.lost[side] || []
	const pick = function (arr) {
		for (let i = 0; i < arr.length; i++) {
			const u = arr[i]
			if (u.named && (rec.indexOf(u.named) >= 0 || lost.indexOf(u.named) >= 0)) continue
			return arr.splice(i, 1)[0]
		}
		return null
	}
	const u = pick(cav ? pool.cav : pool.inf)
	if (u) return u
	const other = cav ? pool.inf : pool.cav
	const u2 = pick(other)
	if (u2) {
		log(g, "第 3 步：抽牌池" + (cav ? "骑兵" : "步兵") + "不足 → 以" + (u2.cav ? "骑兵" : "步兵") + "顶位")
		return u2
	}
	return null
}
/* 可投入的议会具名单位：已由事件卡获得（unitsLedger）、未永久移出、未在 Recovery、未在本场阵中 */
function battleAvailableNamed(g) {
	const have = {}
	unitsLedger(g).forEach(function (u) { if (u.kind === "gain" && !u.removed) have[u.key] = true })
	const b = g.battle
	const used = {}
	b.pool.parliament.forEach(function (s) { if (s.named) used[s.named] = true })
	const rec = (g.war.recovery.parliament || []).map(function (r) { return r.key })
	const lost = g.war.lost.parliament || []
	const seen = {}
	const out = []
	;(g.war.standby.parliament || []).forEach(function (u) {
		if (!u.named || !have[u.named]) return
		if (used[u.named] || rec.indexOf(u.named) >= 0 || lost.indexOf(u.named) >= 0) return
		if (seen[u.named]) return
		seen[u.named] = true
		out.push(u)
	})
	return out
}
function startBattle(g, c) {
	if (!g.war) g.war = { seq: 0, pools: null, standby: { parliament: [], royalist: [] }, recovery: { parliament: [], royalist: [] }, lost: { parliament: [], royalist: [] } }
	battlePoolsInit(g)
	g.battle = {
		v: 1, cardNo: (c && c.no != null) ? c.no : 0, army: null, step: 1, sub: null,
		pool: { parliament: emptySlots(), royalist: emptySlots() },
		zeal: [], sections: [], tally: { v: 0, d: 0, l: 0 },
		outcome: null, bp: 0, deadly: [], cardOpt: (c && c.opt) || null, crom: null,
	}
	log(g, "[7.0] 战术战斗 #" + g.battle.cardNo + "：九步流程开始（第 4 步战斗事件卡本作未实装，仅保留 4c 热忱强化）")
	stepArmy(g)
	return true
}
function stepArmy(g) {
	const b = g.battle
	b.step = 1
	g.pending = {
		kind: "battle",
		prompt: "[7.0] 第 1/9 步 · 指定本场战斗的受影响之军（后果只落该军与其所在区；只能是北军或西军）",
		options: [{ key: "b1_north", zh: "北军" }, { key: "b1_west", zh: "西军" }],
	}
}
function stepCommit(g) {
	const b = g.battle
	b.step = 2
	const opts = []
	battleAvailableNamed(g).forEach(function (u) {
		opts.push({ key: "b2_" + u.key, zh: "投入 " + u.name + "（强度 " + u.str + " · " + (u.cav ? "骑兵" : "步兵") + "）" })
	})
	opts.push({ key: "b2_done", zh: opts.length > 1 ? "完成投入" : "不投入具名单位" })
	g.pending = {
		kind: "battle",
		prompt: "[7.0] 第 2/9 步 · 可投入任意数量已获得的具名单位（骑兵占两翼，步兵占中央）",
		options: opts,
	}
}
function stepDraw(g) {
	g.battle.step = 3
	g.pending = {
		kind: "battle",
		prompt: "[7.0] 第 3/9 步 · 双方各从抽牌池暗抽填满 6 席（2 骑 + 4 步），抽后全部揭示",
		options: [{ key: "b3_draw", zh: "抽取双方编队" }],
	}
}
function stepZeal(g) {
	const b = g.battle
	b.step = 4
	if (g.zeal < 1) { log(g, "第 4 步：热忱不足，跳过 4c 强化"); stepClash(g); return }
	const opts = []
	b.pool.parliament.forEach(function (sl) {
		if (!sl.id || b.zeal.indexOf(sl.slot) >= 0) return
		opts.push({ key: "b4_p" + sl.slot, zh: "付 1 热忱 → " + sl.name + " 强度 " + effStr(sl) + "→" + (effStr(sl) + 1) })
	})
	opts.push({ key: "b4_skip", zh: "不强化，进入逐区交锋" })
	g.pending = {
		kind: "battle",
		prompt: "[7.0] 第 4/9 步（4c）· 可付 1 热忱让一个议会单位 +1 强度（每个单位限一次）",
		options: opts,
	}
}
function stepClash(g) {
	const b = g.battle
	b.step = 5
	if (b.sections.length >= BATTLE_SECTORS.length) { stepCompare(g); return }
	const sec = BATTLE_SECTORS[b.sections.length]
	const ps = b.pool.parliament.filter(function (s) { return s.sec === sec })
	const rs = b.pool.royalist.filter(function (s) { return s.sec === sec })
	g.pending = {
		kind: "battle",
		prompt: "[7.0] 第 5/9 步 · " + BATTLE_SEC_ZH[sec] + "兵刃交锋：议会 " + sumStr(ps) + " vs 王党 " + sumStr(rs) +
			"（双方各 1d6 + 区内强度合计；差 ≥2 定胜负，差 ≤1 为平）",
		options: [{ key: "b5_roll", zh: "掷骰结算" + BATTLE_SEC_ZH[sec] }],
	}
}
function stepCompare(g) {
	const b = g.battle
	b.step = 6
	const t = { v: 0, d: 0, l: 0 }
	b.pool.parliament.forEach(function (s) { if (s.box) t[s.box]++ })
	b.tally = t
	const max = Math.max(t.v, t.d, t.l)
	const top = ["v", "d", "l"].filter(function (k) { return t[k] === max })
	const out = top.length === 1 ? (top[0] === "v" ? "victory" : top[0] === "l" ? "defeat" : "draw") : "draw"
	b.outcome = out
	b.bp = out === "victory" ? Math.max(0, t.v - 3) : 0
	g.pending = {
		kind: "battle",
		prompt: "[7.0] 第 6/9 步 · 我方 6 个单位：胜框 " + t.v + " / 平框 " + t.d + " / 负框 " + t.l + " → " +
			(out === "victory" ? "胜利" : out === "defeat" ? "失败" : "平局") + "（多数框判定，并列最多为平）" +
			(b.bp ? "，可得 " + b.bp + "BP" : ""),
		options: [{ key: "b6_ok", zh: "确认结果" }],
	}
}
function stepApply(g) {
	const b = g.battle
	b.step = 7
	if (b.outcome === "victory") g.battles.wins++
	else if (b.outcome === "defeat") g.battles.losses++
	else g.battles.stalemates++
	const kind = b.outcome === "victory" ? "minor" : b.outcome === "defeat" ? "defeat" : "stalemate"
	applyBattleConsequences(g, { no: b.cardNo }, { kind: kind, bp: b.bp }, b.army)
	g.lastBattleTurn = g.turn
	g.battleRecent = true
	stepClean(g)
}
function stepClean(g) {
	const b = g.battle
	b.step = 8
	;["parliament", "royalist"].forEach(function (side) {
		b.pool[side].forEach(function (s) {
			if (!s.id) return
			/* 负框具名留待第 9 步致命结算，这里不归位 */
			if (s.box === "l" && s.named) return
			if (side === "parliament" && s.named) {
				/* 议会具名回待命框（它们不在抽牌池，不能被随机抽到） */
				g.war.standby.parliament.push({ id: s.id, key: s.key, name: s.name, named: s.named, cav: s.cav, str: s.str, side: side })
			} else {
				returnToPool(g, side, s)
			}
			s.box = null
		})
		if (g.war.pools[side].cav.length > 1) g.war.pools[side].cav = shuffled(g, g.war.pools[side].cav)
		if (g.war.pools[side].inf.length > 1) g.war.pools[side].inf = shuffled(g, g.war.pools[side].inf)
	})
	/* Recovery 计数在本场结束后递减：battlesLeft=1 的正好整场缺席一次 */
	;["parliament", "royalist"].forEach(function (side) {
		g.war.recovery[side].forEach(function (r) { r.battlesLeft -= 1 })
		g.war.recovery[side] = g.war.recovery[side].filter(function (r) { return r.battlesLeft > 0 })
	})
	log(g, "第 8 步：整理——无名编队归池，强度修正标记全部回池")
	stepDeadly(g)
}
function deadlyPending(g) {
	const b = g.battle
	const done = {}
	b.deadly.forEach(function (d) { done[d.side + ":" + d.key] = true })
	const out = []
	;["parliament", "royalist"].forEach(function (side) {
		b.pool[side].forEach(function (s) {
			if (s.box !== "l" || !s.named) return
			if (done[side + ":" + s.key]) return
			out.push({ side: side, key: s.key, name: s.name, slot: s.slot })
		})
	})
	return out
}
function stepDeadly(g) {
	g.battle.step = 9
	const pend = deadlyPending(g)
	if (!pend.length) { finishBattle(g); return }
	const u = pend[0]
	g.pending = {
		kind: "battle",
		prompt: "[7.0] 第 9/9 步 · 致命结果：" + u.name + " 在负框 → 掷 1d6（1–2 永久移出 / 3–4 转 Recovery 跳过下一场 / 5–6 回待命框）",
		options: [{ key: (u.side === "parliament" ? "b9_p_" : "b9_r_") + u.key, zh: "为 " + u.name + " 掷骰" }],
	}
}
function finishBattle(g) {
	const b = g.battle
	g.war.seq += 1
	log(g, "[7.0] 战术战斗 #" + b.cardNo + " 结束（九步流程）")
	const opt = b.cardOpt
	g.battle = null
	g.pending = null
	/* 同一张卡若还带卡面选项，战斗后再让玩家拍板（不重跑 runEvents，卡已在弃牌堆） */
	if (opt && opt.options && opt.options.length) {
		g.pending = { kind: "card_opt", cardNo: b.cardNo, prompt: opt.prompt || ("卡 #" + b.cardNo + " 选项"), options: opt.options }
	}
}
function doBattleArmy(g, which) {
	const b = g.battle
	b.army = which === "west" ? "west" : "north"
	log(g, "第 1 步：受影响之军 = " + armyZh(b.army) + "（后果落该军与其所在区）")
	stepCommit(g)
}
function doBattleCommit(g, uid) {
	const u = battleAvailableNamed(g).filter(function (x) { return x.key === uid })[0]
	if (!u) { log(g, "[忽略] 该具名单位当前不可投入"); return }
	const slots = g.battle.pool.parliament
	let sl = null
	slots.forEach(function (s) { if (!sl && !s.id && s.cav === u.cav) sl = s })
	if (!sl) { log(g, "[忽略] 没有空的" + (u.cav ? "骑兵" : "步兵") + "席位"); return }
	fillSlot(sl, u)
	const arr = g.war.standby.parliament
	const i = arr.map(function (x) { return x.id }).indexOf(u.id)
	if (i >= 0) arr.splice(i, 1)
	log(g, "第 2 步：投入 " + u.name + "（强度 " + u.str + " · " + (u.cav ? "骑兵" : "步兵") + "）")
	stepCommit(g)
}
function doBattleDraw(g) {
	const b = g.battle
	;["parliament", "royalist"].forEach(function (side) {
		b.pool[side].forEach(function (sl) {
			if (sl.id) return
			const u = takePoolUnit(g, side, sl.cav)
			if (u) fillSlot(sl, u)
		})
	})
	const fmt = function (side) {
		return b.pool[side].map(function (s) { return (s.id ? s.name + " " + effStr(s) : "空位") }).join("、")
	}
	log(g, "第 3 步：议会 " + fmt("parliament"))
	log(g, "第 3 步：王党 " + fmt("royalist"))
	stepZeal(g)
}
function doBattleZeal(g, slot) {
	const b = g.battle
	const sl = b.pool.parliament.filter(function (s) { return s.slot === slot })[0]
	if (!sl || !sl.id || b.zeal.indexOf(slot) >= 0) { log(g, "[忽略] 该单位不可强化"); return }
	const before = effStr(sl)
	g.zeal = clamp(g.zeal - 1, 0, C.zealMax)
	sl.mod += 1
	b.zeal.push(slot)
	log(g, "第 4 步（4c）：付 1 热忱 → " + sl.name + " 强度 " + before + "→" + effStr(sl) + "，热忱 " + g.zeal + "/" + C.zealMax)
	stepClash(g)
}
function doBattleClash(g) {
	const b = g.battle
	const sec = BATTLE_SECTORS[b.sections.length]
	if (!sec) { stepCompare(g); return }
	const ps = b.pool.parliament.filter(function (s) { return s.sec === sec })
	const rs = b.pool.royalist.filter(function (s) { return s.sec === sec })
	const psum = sumStr(ps), rsum = sumStr(rs)
	const pd = d6(g), rd = d6(g)
	const pt = psum + pd, rt = rsum + rd
	const diff = pt - rt
	const res = diff >= 2 ? "v" : diff <= -2 ? "l" : "d"
	b.sections.push({ sec: sec, psum: psum, rsum: rsum, pd: pd, rd: rd, pt: pt, rt: rt, diff: diff, res: res })
	log(g, "第 5 步 " + BATTLE_SEC_ZH[sec] + "：议会 " + psum + "+" + pd + "=" + pt + " vs 王党 " + rsum + "+" + rd + "=" + rt +
		" → " + (res === "v" ? "胜" : res === "l" ? "负" : "平") + "（差 " + (diff > 0 ? "+" : "") + diff + "）")
	ps.forEach(function (s) { s.box = res === "v" ? "v" : res === "l" ? "l" : "d" })
	if (res === "v") {
		rs.forEach(function (s) {
			if (s.named) s.box = "l"
			else { s.box = null; returnToPool(g, "royalist", s) }
		})
	} else {
		rs.forEach(function (s) { s.box = null; returnToPool(g, "royalist", s) })
	}
	/* [7.1] 克伦威尔侧翼：其骑兵区获胜 → 先不进胜框，+3 加到第三/四区一枚步兵 */
	if (res === "v") {
		const cw = ps.filter(function (s) { return s.named === "cromwell" })[0]
		if (cw) {
			cw.box = null
			/* 翻 +3 面前先移除可能的 +1 热忱标记 */
			if (b.zeal.indexOf(cw.slot) >= 0) {
				cw.mod -= 1
				b.zeal.splice(b.zeal.indexOf(cw.slot), 1)
			}
			b.crom = { slot: cw.slot, sec: sec, granted: false, bonusSec: null }
			g.pending = {
				kind: "battle",
				prompt: "[7.0] [7.1] 克伦威尔侧翼：本区获胜，+3 强度加到第三区或第四区的一枚步兵（该区结算后克伦威尔进胜框）",
				options: [{ key: "b5_crom_3", zh: "加到第三区" }, { key: "b5_crom_4", zh: "加到第四区" }],
			}
			return
		}
	}
	/* 该区结算后，把此前延后的克伦威尔移入胜框 */
	if (b.crom && b.crom.granted && b.crom.bonusSec === sec) {
		const cw = b.pool.parliament.filter(function (s) { return s.slot === b.crom.slot })[0]
		if (cw) {
			cw.box = "v"
			log(g, "[7.1] " + BATTLE_SEC_ZH[sec] + "结算完毕 → 克伦威尔移入胜框")
		}
		b.crom = null
	}
	stepClash(g)
}
function doBattleCrom(g, which) {
	const b = g.battle
	if (!b.crom || b.crom.granted) { log(g, "[忽略] 当前无克伦威尔侧翼待决"); return }
	const sec = which === "3" ? "third" : "fourth"
	const sl = b.pool.parliament.filter(function (s) { return s.sec === sec && !s.cav && s.id })[0]
	if (!sl) { log(g, "[忽略] 该区没有步兵单位"); return }
	sl.mod += 3
	b.crom.granted = true
	b.crom.bonusSec = sec
	log(g, "[7.1] 克伦威尔侧翼 +3 → " + sl.name + "（" + BATTLE_SEC_ZH[sec] + "），克伦威尔暂留胜框外")
	stepClash(g)
}
function doBattleDeadly(g, uid) {
	const p = deadlyPending(g).filter(function (x) { return x.key === uid })[0]
	if (!p) { log(g, "[忽略] 非法致命结算目标"); return }
	const roll = d6(g)
	const fate = roll <= 2 ? "lost" : roll <= 4 ? "recovery" : "pool"
	g.battle.deadly.push({ side: p.side, key: p.key, roll: roll, fate: fate })
	if (fate === "lost") { if (g.war.lost[p.side].indexOf(p.key) < 0) g.war.lost[p.side].push(p.key) }
	else if (fate === "recovery") g.war.recovery[p.side].push({ key: p.key, battlesLeft: 1 })
	/* 非永久移除的具名要归位：议会回待命框，王党回抽牌池（第 8 步曾为致命结算留下它们） */
	if (fate !== "lost") {
		const sl = g.battle.pool[p.side].filter(function (s) { return s.key === p.key })[0]
		if (sl) {
			if (p.side === "parliament") {
				g.war.standby.parliament.push({ id: sl.id, key: sl.key, name: sl.name, named: sl.named, cav: sl.cav, str: sl.str, side: p.side })
			} else returnToPool(g, p.side, sl)
		}
	}
	log(g, "第 9 步：" + p.name + " 掷 " + roll + " → " +
		(fate === "lost" ? "永久移出游戏" : fate === "recovery" ? "Recovery（跳过下一场）" : "回待命框"))
	stepDeadly(g)
}
function battleChoice(g, key) {
	const b = g.battle
	if (!b) { g.pending = null; log(g, "[忽略] 当前无战斗"); return }
	const k = String(key)
	if (k.indexOf("b1_") === 0) { doBattleArmy(g, k.slice(3)); return }
	if (k === "b2_done") { stepDraw(g); return }
	if (k.indexOf("b2_") === 0) { doBattleCommit(g, k.slice(3)); return }
	if (k === "b3_draw") { doBattleDraw(g); return }
	if (k === "b4_skip") { stepClash(g); return }
	if (k.indexOf("b4_p") === 0) { doBattleZeal(g, k.slice(4)); return }
	if (k === "b5_roll") { doBattleClash(g); return }
	if (k === "b5_crom_3" || k === "b5_crom_4") { doBattleCrom(g, k.slice(-1)); return }
	if (k === "b6_ok") { stepApply(g); return }
	if (k.indexOf("b9_p_") === 0 || k.indexOf("b9_r_") === 0) { doBattleDeadly(g, k.slice(5)); return }
	log(g, "[忽略] 未知的战斗选项 " + k)
}
function battleView(g) {
	const b = g.battle
	if (!b) return null
	const proj = function (arr) {
		return arr.map(function (s) {
			return { slot: s.slot, sec: s.sec, cav: s.cav, id: s.id, key: s.key, name: s.name,
				named: s.named, str: s.str, mod: s.mod, eff: effStr(s), box: s.box }
		})
	}
	const cnt = function (side) {
		const p = g.war && g.war.pools ? g.war.pools[side] : null
		return p ? { cav: p.cav.length, inf: p.inf.length } : { cav: 0, inf: 0 }
	}
	const keys = function (side, list) { return ((list || [])[side] || []).map(function (r) { return r.key }) }
	return {
		cardNo: b.cardNo, army: b.army, step: b.step, crom: b.crom ? Object.assign({}, b.crom) : null,
		pool: { parliament: proj(b.pool.parliament), royalist: proj(b.pool.royalist) },
		sections: b.sections.map(function (x) { return Object.assign({}, x) }),
		tally: Object.assign({}, b.tally), outcome: b.outcome, bp: b.bp,
		surplus: { parliament: cnt("parliament"), royalist: cnt("royalist") },
		/* 具名单位待命框余量（议会具名不入随机池，只有第 2 步能投入） */
		standby: {
			parliament: ((g.war && g.war.standby && g.war.standby.parliament) || []).length,
			royalist: ((g.war && g.war.standby && g.war.standby.royalist) || []).length,
		},
		recovery: { parliament: keys("parliament", g.war && g.war.recovery), royalist: keys("royalist", g.war && g.war.recovery) },
		lost: { parliament: (g.war && g.war.lost ? g.war.lost.parliament : []).slice(), royalist: (g.war && g.war.lost ? g.war.lost.royalist : []).slice() },
		deadly: b.deadly.map(function (x) { return Object.assign({}, x) }),
	}
}

/* [13.3] 原书 2d6 快速战斗表（意大利语规则 p19，数值照录，反常处不自行修正） */
function fastBattleOutcome(n) {
	if (n >= 16) return { kind: "minor", bp: 0, zh: "小胜" }
	if (n === 15) return { kind: "major", bp: 3, zh: "大胜" }
	if (n === 14) return { kind: "major", bp: 2, zh: "大胜" }
	if (n === 13) return { kind: "major", bp: 1, zh: "大胜" }
	if (n === 12) return { kind: "major", bp: 3, zh: "大胜" }
	if (n === 11) return { kind: "major", bp: 2, zh: "大胜" }
	if (n >= 8) return { kind: "stalemate", bp: 0, zh: "平局" }
	if (n === 7) return { kind: "major", bp: 1, zh: "大胜" }
	if (n === 6) return { kind: "minor", bp: 0, zh: "小胜" }
	if (n === 5 || n === 2) return { kind: "defeat", bp: 0, zh: "失败" }
	if (n === 4 || n === 3 || n <= 1) return { kind: "stalemate", bp: 0, zh: "平局" }
	return { kind: "stalemate", bp: 0, zh: "平局" }
}
/* v0.12.45：2d6 结果 → 状态后果，逐字依据 00_总览 §21.3（战斗垫高清照定案）。
 * Victory! → 受影响军翻 Disordered；若已 Disordered 则后退 1 格（0=伦敦，退=pos+1）；表内 BP 入账。
 * Draw! → 状态不变、−1 Zeal。Defeat! → 受影响军 +1 强度、−1 Zeal、君主制标记下移 1 格。
 * Benefit Chart 的 BP 开销属玩家选择，本作只累计不代选；不臆造「自动花费」。 */
function applyBattleConsequences(g, c, res, armyId) {
	const id = armyId || battleArmyOf(c)
	const a = g.armies[id]
	const out = []
	if (res.kind === "defeat") {
		if (a) {
			const before = a.strength || 0
			a.strength = before + 1
			out.push(armyZh(id) + " +1 强度（" + before + " → " + a.strength + "）")
		}
		g.zeal = clamp(g.zeal - 1, 0, C.zealMax)
		adjustPol(g, "monarchy", -1)
		out.push("热忱 −1 → " + g.zeal, "君主制标记下移 1 格 [7.0]")
	} else if (res.kind === "stalemate") {
		g.zeal = clamp(g.zeal - 1, 0, C.zealMax)
		out.push(armyZh(id) + " 状态不变", "热忱 −1 → " + g.zeal + " [7.0]")
	} else {
		if (a) {
			if (a.disordered) {
				const from = a.pos
				a.pos = clamp(from + 1, (id === "ireland" || id === "scotland") ? 1 : C.armyMinCell, C.armyMaxCell)
				if (a.pos !== from) out.push(armyZh(id) + " 后退 1 格（" + from + " → " + a.pos + "）[6.10.4]")
			} else out.push(armyZh(id) + " 翻 Disordered [6.10.4]")
			a.disordered = true
		}
		if (res.bp) {
			g.battles.bp += res.bp
			out.push("获 " + res.bp + "BP（累计 " + g.battles.bp + "；Benefit Chart 开销由玩家决定）")
		}
	}
	log(g, "战斗后果 #" + c.no + "：" + out.join("；"))
}

function resolveTacticalBattle(g, c) {
	/* v0.12.45：官方 [13.3] 2d6 快速战斗为默认；opt=!13.3 才走下方简化降级。 */
	if (g.battleMode !== "simple") {
		const a = d6(g), b = d6(g)
		let mod = 0
		const parts = []
		/* 原书三个时代修正只取最近一个：开局 -4 → 印刷 #25 后 +0 → 印刷 #28 后 +3 */
		if (discardHasPrinted(g, 28)) { mod = 3; parts.push("印刷 #28 新模范军 +3") }
		else if (discardHasPrinted(g, 25)) { mod = 0; parts.push("印刷 #25 马斯顿荒野 +0") }
		else { mod = -4; parts.push("第一次内战开局 -4") }
		if (g.achPile && g.achPile.indexOf(17) >= 0) { mod += 1; parts.push("#17 自我克制法令 +1") }
		const total = Math.max(1, a + b + mod)
		const res = fastBattleOutcome(total)
		g.lastBattleTurn = g.turn; g.battleRecent = true
		if (res.kind === "defeat") g.battles.losses++
		else if (res.kind === "stalemate") g.battles.stalemates++
		else g.battles.wins++
		log(g, "快速战斗 [13.3] #" + c.no + "：掷 " + a + "+" + b + " " + (mod >= 0 ? "+" : "") + mod +
			" (" + parts.join("；") + ") = " + total + " → " + res.zh + (res.bp ? " " + res.bp + "BP" : "") +
			"（Zeal+1 标记 / Rupert 等待状态本作未建模）")
		applyBattleConsequences(g, c, res)
		return
	}
	/* opt=!13.3 降级路径：B 级推定阈值，玩家侧标「阈值推定待核」。 */
	const roll = d6(g)
	const threshold = 4   /* B 级推定阈值；兵种池/战斗事件卡待高清素材 */
	const drm = (g.drm.monarchy || 0)
	const total = roll + drm
	const win = (roll === C.naturalPass) || (roll !== C.naturalFail && total > threshold)
	g.lastBattleTurn = g.turn
	g.battleRecent = true
	if (win) { g.battles.wins++; log(g, "战术战斗 #" + c.no + "：掷 " + roll + (drm ? " DRM " + (drm > 0 ? "+" : "") + drm : "") + " = " + total + " > " + threshold + " → 胜利 [7.0]（阈值推定待核）") }
	else { g.battles.losses++; log(g, "战术战斗 #" + c.no + "：掷 " + roll + (drm ? " DRM " + (drm > 0 ? "+" : "") + drm : "") + " = " + total + " ≤ " + threshold + " → 失败 [7.0]（阈值推定待核）") }
}

/* ---------------- 终局阶段 [9.0] ---------------- */
function runEndTimes(g) {
	log(g, "—— 终局阶段 —— " + PHASE_ZH.endtimes.ref)
	if (g.forts.london.owner === "royalist") {
		finish(g, "失败", "伦敦被王党控制 [11.0]", "london")
		return
	}
	const fCount = TRACKS.filter(function (t) { return rowGrade(t, g.pol[t].r) === 5 }).length
	if (fCount >= C.vpFDefeat) {
		finish(g, "失败", fCount + " 条政治轨落 F 评级 [11.0]", "political")
		return
	}
	/* 北/西军在 0 格围攻伦敦：简化为每回合 -1 Zeal */
	const siege = ARMIES.filter(function (a) { return (a === "north" || a === "west") && g.armies[a].pos === 0 })
	if (siege.length) {
		g.zeal = clamp(g.zeal - 1, 0, C.zealMax)
		log(g, siege.map(armyZh).join("、") + " 围攻伦敦 → 热忱 -1 → " + g.zeal + " [6.1.5]")
	}
	if (g.terminal) { endGameScore(g); return }
}

/* ---------------- 整理阶段 [10.0] ---------------- */
function runHousekeeping(g) {
	log(g, "—— 整理阶段 —— " + PHASE_ZH.housekeeping.ref)
	/* 移除临时标记（简化：清空本回合标记池，Deviltry 保留至被清剿） */
	g.markers.revolt = []; g.markers.clubmen = []
	g.apDrm = 0; g.infuseTarget = null
	/* 获得 Zeal */
	let gain = 0
	if (g.forts.london.owner === "parliament") { gain += C.londonZeal; log(g, "控制伦敦 +" + C.londonZeal + " 热忱") }
	;["hull", "oxford", "bristol"].forEach(function (f) {
		if (g.forts[f].owner === "parliament") { gain += C.fortZeal; log(g, "控制" + fortZh(f) + " +" + C.fortZeal + " 热忱") }
	})
	if (g.pol.catholicism.r === flipAt("catholicism") && g.pol.catholicism.flipped) { gain += C.cathFlipZeal; log(g, "天主教翻面效果 +" + C.cathFlipZeal + " 热忱 [6.3]") }
	if (g.pol.puritanism.r === flipAt("puritanism") && g.pol.puritanism.flipped) { gain += C.puritanLowZeal; log(g, "清教翻面效果 " + C.puritanLowZeal + " 热忱 [6.3]") }
	g.zeal = clamp(g.zeal + gain, 0, C.zealMax)
	log(g, "整理阶段热忱：" + (gain >= 0 ? "+" : "") + gain + " → " + g.zeal + "/" + C.zealMax)
	/* 下一回合 */
	g.turn++
	beginTurn(g)
}

/* ---------------- 阶段推进 ---------------- */
function nextPhase(g) {
	if (g.pending) { log(g, "[忽略] 请先完成当前待决"); return }
	const ph = g.phase
	if (ph === "events") {
		/* 事件阶段在 beginTurn 已结算；mull 抽牌待决需在 resolve 里清 */
		g.phase = "action"
		log(g, "—— 行动阶段 —— " + PHASE_ZH.action.ref + "（热忱 " + g.zeal + "）")
	} else if (ph === "action") {
		/* 行动阶段可跳过，进入终局 */
		log(g, "结束行动，进入终局判定")
		runEndTimes(g)
		if (g.state === "game_over") return
		g.phase = "endtimes"
	} else if (ph === "endtimes") {
		g.phase = "housekeeping"
		runHousekeeping(g)
	}
}

/* ---------------- 行动阶段动作 [8.0] ---------------- */
function spendZeal(g, n) {
	if (g.zeal < n) return false
	g.zeal -= n; g.zealSpent += n
	return true
}

/* [8.1] 注入热忱：英文规则书 §Action Phase「pay 1 Zeal Point to place the
 * +1 Zeal Influence marker onto any on-map unit (Army, etc) or marker to affect
 * its impact for the rest of this Action Phase」；意大利全本 [8.1] 明言可放到
 * 已被其它修正影响的标记上，且「对该对象做的一切」本行动阶段掷骰均 +1。
 * [8.7] 介入政治掷 1d6 ± DRM；全本 p16 实例即「+1 DRM 放 Puritanism 标记 → 3+1=4 成功上移」。
 * 目标编码：army:<id>（四军）、pol:<id>（六政治标记）、deviltry/revolt/clubmen:<i>（场上标记）。 */
function infuseTargets(g) {
	const out = ARMIES.map(function (a) { return "army:" + a })
		.concat(TRACKS.map(function (t) { return "pol:" + t }))
	;["deviltry", "revolt", "clubmen"].forEach(function (k) {
		;(g.markers[k] || []).forEach(function (_, i) { out.push(k + ":" + i) })
	})
	return out
}
function infuseTargetZh(s) {
	const p = String(s || "").split(":")
	if (p[0] === "army") return armyZh(p[1]) + "军"
	if (p[0] === "pol") return trackZh(p[1]) + "政治标记"
	if (["deviltry", "revolt", "clubmen"].indexOf(p[0]) >= 0) {
		return ({ deviltry: "恶行", revolt: "叛乱", clubmen: "Clubmen" })[p[0]] + " #" + (Number(p[1]) + 1)
	}
	return String(s)
}
function doInfuse(g, target) {
	if (g.phase !== "action") { log(g, "[忽略] 仅行动阶段可注入热忱"); return }
	if (g.infuseUsed) { log(g, "[忽略] 注入热忱每行动阶段限 1 次"); return }
	if (hasOpt(g, "13.4") && g.optState.zealWaveOut) {
		log(g, "[忽略] 热忱浪潮 [13.4]：热忱+1 DRM 标记已离场，需事件卡出现热忱效果才归队"); return
	}
	if (infuseTargets(g).indexOf(target) < 0) { log(g, "[忽略] 注入热忱须指定场上的单位或标记"); return }
	if (!spendZeal(g, 1)) { log(g, "[忽略] 热忱不足，无法注入热忱"); return }
	g.infuseUsed = true
	g.infuseTarget = target
	log(g, "注入热忱：花 1 热忱，+1 DRM 标记放到 " + infuseTargetZh(target) + "，本行动阶段该对象的掷骰 +1（含介入政治）[8.1]")
	if (hasOpt(g, "13.4")) {
		g.optState.zealWaveOut = true
		log(g, "热忱浪潮 [13.4]：本回合整理阶段热忱+1 DRM 标记移出游戏，待含热忱效果的事件卡归队")
	}
}
/* 该掷骰对象是否吃到注入热忱的 +1 DRM（规则书 [8.1]：放到谁身上谁受益，政治标记亦然）。 */
function infuseBonus(g, target) { return (g && g.infuseTarget === target) ? 1 : 0 }

/* 政治轨目的格印刷数字（[8.7]：掷 1d6+DRM > 目的格数字才上移）。
 * row 为 7 行版图的目标行号（0 顶行，最后一行翻面格无数字）；数据在
 * board_coords.political_table.groups[].targets。 */
function polTargetAt(t, row) {
	const pt = D.BOARD && D.BOARD.political_table
	if (!pt || !pt.groups || row < 0) return null
	const meta = (D.TRACKS || []).filter(function (x) { return x.id === t })[0] || {}
	const grp = (pt.groups || []).filter(function (x) { return x.name === meta.group })[0]
	if (!grp) return null
	const order = (pt.track_order || {})[grp.name] || []
	const ci = Math.max(0, order.indexOf(t))
	const v = grp.targets && grp.targets[row] ? grp.targets[row][ci] : null
	return (typeof v === "number") ? v : null
}

function doPolitics(g, t) {
	if (g.phase !== "action" || TRACKS.indexOf(t) < 0) { log(g, "[忽略] 非法政治介入"); return }
	const r0 = g.pol[t].r
	if (r0 === C.ratingMin) { log(g, "[忽略] " + trackZh(t) + " 已在顶行，不能介入"); return }
	const target = polTargetAt(t, r0 - 1)
	if (target == null) { log(g, "[忽略] " + trackZh(t) + " 目的格目标数缺失，无法介入"); return }
	if (!spendZeal(g, 1)) { log(g, "[忽略] 热忱不足，无法介入政治"); return }
	const roll = d6(g)
	/* [8.7] 介入政治掷 1d6 ± DRM > 目的格数字；+1 DRM 放到该政治标记上时其掷骰 +1
	 * （意大利全本 p16 实例），与事件卡明示的该轨 DRM（g.drm[t]）叠加。 */
	const bonus = infuseBonus(g, "pol:" + t)
	const total = roll + bonus + (g.drm[t] || 0)
	const destZh = rowLetter(t, r0 - 1)
	const dTxt = (bonus ? " +1注入热忱" : "") + (g.drm[t] ? " DRM " + (g.drm[t] > 0 ? "+" : "") + g.drm[t] : "")
	if (roll === C.naturalFail) log(g, "介入政治 " + trackZh(t) + "：掷 " + roll + " 自然失败 [8.7]")
	else if (total > target) {
		adjustPol(g, t, 1)
		log(g, "介入政治 " + trackZh(t) + "：掷 " + roll + dTxt + " = " + total + " > 目的格 " + destZh + " 的 " + target + " → 上移一格 [8.7]")
	} else {
		log(g, "介入政治 " + trackZh(t) + "：掷 " + roll + dTxt + " = " + total + " ≤ 目的格 " + destZh + " 的 " + target + " → 无效果 [8.7]")
	}
}

function doDesperate(g, t) {
	if (g.phase !== "action") { log(g, "[忽略] 仅行动阶段可宣布绝望时刻"); return }
	const eligible = ["puritanism", "parliament"]
	if (g.forts.dublin.owner === "parliament") eligible.push("ireland")
	if (g.forts.edinburgh.owner === "parliament") eligible.push("scotland")
	if (eligible.indexOf(t) < 0 || g.pol[t].r === 0 || g.despUsed[t]) {
		log(g, "[忽略] 该轨不可用于绝望时刻（每轨每回合限 1 次）[8.0]"); return
	}
	g.despUsed[t] = 1
	adjustPol(g, t, -1)
	g.zeal = clamp(g.zeal + 1, 0, C.zealMax)
	log(g, "绝望时刻：" + trackZh(t) + " 降一格换 +1 热忱 → " + g.zeal + " [8.0]")
}

function doFortify(g, f) {
	if (g.phase !== "action" || FORTS.indexOf(f) < 0) { log(g, "[忽略] 非法设防"); return }
	if (g.forts[f].owner !== "parliament") { log(g, "[忽略] " + fortZh(f) + " 非议会控制，不能设防"); return }
	if (f === "london" && g.pol.parliament.flipped) { log(g, "[忽略] 议会标记翻面：不能设防伦敦 [6.3]"); return }
	if ((g.fortifyUsed[f] || 0) >= C.fortPerTurnMax) { log(g, "[忽略] " + fortZh(f) + " 本回合设防已达 2 次上限"); return }
	if (!spendZeal(g, 1)) { log(g, "[忽略] 热忱不足，无法设防"); return }
	g.fortifyUsed[f] = (g.fortifyUsed[f] || 0) + 1
	g.forts[f].strength = clamp(g.forts[f].strength + 1, 0, fortCap(f))
	log(g, "设防" + fortZh(f) + "：强度 → " + g.forts[f].strength + "（本回合第 " + g.fortifyUsed[f] + " 次）[8.0]")
}

/* [13.2] 天主教同盟干预：条件成立掷骰入场；爱尔兰军 Disordered 即撤下 */
function checkLeague(g) {
	if (!hasOpt(g, "13.2")) return
	if (g.optState.leagueBonus && g.armies.ireland.disordered) {
		log(g, "天主教同盟干预 [13.2]：爱尔兰军 Disordered → 支援标记撤下（CV 恢复）")
		g.optState.leagueBonus = 0
		return
	}
	if (g.optState.leagueBonus) return
	if (rowGrade("catholicism", g.pol.catholicism.r) !== 5 || rowGrade("ireland", g.pol.ireland.r) !== 5) return
	if (g.armies.ireland.disordered) return
	const r = d6(g)
	g.optState.leagueBonus = r <= 4 ? 1 : 2
	log(g, "天主教同盟干预 [13.2]：天主教与爱尔兰均落 F 且爱尔兰军未溃 → 掷 " + r +
		" → 爱尔兰军 CV +" + g.optState.leagueBonus + "（Disordered 即撤下）")
}
/* 军队 Combat Value：基础 + [13.2] 同盟 + 翻面 +1（爱尔兰/苏格兰，[6.3]）。
 * 抽成纯函数便于测试断言；翻面效果只在 F 格生效（updateFlip 同步）。 */
function armyCvParts(g, id) {
	const meta = (D.ARMIES || []).filter(function (x) { return x.id === id })[0] || {}
	const role = g.armies && g.armies[id]
	/* 算子 Ready / Disordered 两面印不同 CV：混乱面取 meta.cvDis（4/4/3/5 → 3/3/2/4） */
	let cv = (role && role.disordered && meta.cvDis != null) ? meta.cvDis : (meta.cv != null ? meta.cv : C.cv)
	const parts = ["CV" + cv]
	if (role && role.disordered) parts.push("混乱")
	if (id === "ireland" && g.optState && g.optState.leagueBonus) {
		cv += g.optState.leagueBonus
		parts.push("同盟 +" + g.optState.leagueBonus)
	}
	if ((id === "ireland" || id === "scotland") && g.pol && g.pol[id] && g.pol[id].flipped) {
		cv += 1
		parts.push("翻面 +1")
	}
	return { cv: cv, note: parts.join(" · ") }
}
function armyCv(g, id) { return armyCvParts(g, id).cv }

function doCampaignArmy(g, a) {
	if (g.phase !== "action" || ARMIES.indexOf(a) < 0) { log(g, "[忽略] 非法征讨"); return }
	/* 区域优先规则：本区域 Revolt 标记须先清除（简化：只要有 revolt 标记就阻断对应军） */
	if (g.markers.revolt.length) {
		log(g, "[忽略] 须先清除本区域 Revolt 标记，才能征讨 [8.0]"); return
	}
	const free = g.freeScotland > 0 && a === "scotland"
	if (!free && !spendZeal(g, 1)) { log(g, "[忽略] 热忱不足，无法征讨"); return }
	if (free) g.freeScotland--
	const role = g.armies[a]
	const cvinfo = armyCvParts(g, a)
	const cv = cvinfo.cv
	const cvExtra = cvinfo.note.replace(/^CV\d+\s*(·\s*)?/, "")
	const cvTxt = "CV" + cv + (cvExtra ? "（" + cvExtra + "）" : "")
	const roll = d6(g)
	const bonus = infuseBonus(g, "army:" + a)
	const total = roll + bonus + (g.drm.monarchy || 0)
	if (hasOpt(g, "13.1")) {
		const limit = (a === "north" || a === "west") ? 1 : 2
		if (roll <= limit) {
			const before = g.zeal
			g.zeal = clamp(g.zeal - 1, 0, C.zealMax)
			log(g, "探索限制 [13.1]：征讨" + armyZh(a) + "掷 " + roll + " ≤ " + limit +
				" → 热忱 " + before + "→" + g.zeal + "（征讨结果仍照常结算）")
		}
	}
	let ok
	if (roll === C.naturalFail) ok = false
	else if (roll === C.naturalPass) ok = true
	else ok = total > cv
	if (ok) {
		const before = role.pos
		/* 0.12.44 用户反馈「战线后退怎么是往前」：征讨成功 = 军队远离伦敦，
		 * 区号应 +1（0=伦敦，5=入侵起点）；旧代码 -1 会把军队推向伦敦。 */
		role.pos = clamp(role.pos + 1, C.armyMinCell, C.armyMaxCell)
		if (role.pos === before) {
			log(g, "征讨" + armyZh(a) + "：掷 " + roll + " DRM " + (bonus + (g.drm.monarchy || 0)) + " = " + total + " > " + cvTxt + " → 已在 5 格，无法再退 [8.0]")
		} else {
			log(g, "征讨" + armyZh(a) + "：掷 " + roll + " DRM " + (bonus + (g.drm.monarchy || 0)) + " = " + total + " > " + cvTxt + " → 后退 1 格：" + before + " → " + role.pos + " 区 [8.0]")
		}
	} else {
		if (role.pos === C.armyMaxCell && !role.disordered) {
			role.disordered = true
			if (a === "ireland" && g.optState.leagueBonus) {
				g.optState.leagueBonus = 0
				log(g, "天主教同盟干预 [13.2]：爱尔兰军 Disordered → 支援标记撤下（CV 恢复）")
			}
			log(g, "征讨" + armyZh(a) + "：掷 " + roll + " = " + total + " ≤ " + cvTxt + " → 在 5 格翻为 Disordered [8.0]")
		} else log(g, "征讨" + armyZh(a) + "：掷 " + roll + " = " + total + " ≤ " + cvTxt + " → 失败 [8.0]")
	}
}

function doCampaignDeviltry(g, i) {
	if (g.phase !== "action") { log(g, "[忽略] 仅行动阶段可清剿恶行"); return }
	if (!g.markers.deviltry[i]) { log(g, "[忽略] 该 Deviltry 标记不存在"); return }
	if (!spendZeal(g, 1)) { log(g, "[忽略] 热忱不足，无法清剿恶行"); return }
	const dv = g.markers.deviltry[i]
	const roll = d6(g)
	const bonus = infuseBonus(g, "deviltry:" + i)
	const total = roll + bonus
	if (roll !== C.naturalFail && total > dv.v) {
		g.markers.deviltry.splice(i, 1)
		log(g, "清剿 Deviltry：掷 " + roll + " DRM " + bonus + " = " + total + " > " + dv.v + " → 翻面移除得奖励 [8.0]")
	} else log(g, "清剿 Deviltry：掷 " + roll + " = " + total + " ≤ " + dv.v + " → 失败 [8.0]")
}

function doSuppress(g, i) {
	if (g.phase !== "action") { log(g, "[忽略] 仅行动阶段可镇压叛乱"); return }
	if (!g.markers.revolt[i]) { log(g, "[忽略] 该 Revolt 标记不存在"); return }
	if (!spendZeal(g, 1)) { log(g, "[忽略] 热忱不足，无法镇压"); return }
	const rv = g.markers.revolt[i]
	const roll = d6(g)
	if (roll !== C.naturalFail && roll > rv.v) {
		g.markers.revolt.splice(i, 1)
		log(g, "镇压叛乱：掷 " + roll + " > " + rv.v + " → 移除 [8.0]")
	} else log(g, "镇压叛乱：掷 " + roll + " ≤ " + rv.v + " → 失败 [8.0]")
}

function besiegeCheck(g, f) {
	if (g.forts[f].owner !== "royalist") return false
	/* Oxford 须 #13/#26 已出且 N/W 军在 2 格以上（简化：仅提示，不硬门槛，避免臆造） */
	return true
}
function doBesiege(g, f) {
	if (g.phase !== "action" || FORTS.indexOf(f) < 0 || !besiegeCheck(g, f)) { log(g, "[忽略] 围攻条件不满足"); return }
	if (g.markers.revolt.length) { log(g, "[忽略] 须先清除 Revolt 标记才能围攻 [8.0]"); return }
	if (!spendZeal(g, 1)) { log(g, "[忽略] 热忱不足，无法围攻"); return }
	/* [8.4] 玩家围攻只掷 1 颗骰（意大利语 solo uno；中文规则 p6「只能攻击 1 次」）。
	 * 与王党围攻我方要塞掷 2 骰不同——原实现误用 2 骰，v0.12.58 修正。 */
	const roll = d6(g)
	const ft = g.forts[f]
	let reduced = 0
	if (roll > ft.strength) reduced = 1
	ft.strength = clamp(ft.strength - reduced, 0, fortCap(f))
	log(g, "围攻" + fortZh(f) + "：掷 " + roll + " vs 强度 → 降 " + reduced + " 格，现强度 " + ft.strength + " [8.4]")
	if (ft.strength === 0 && ft.owner === "royalist") {
		ft.owner = "parliament"
		ft.strength = 2
		log(g, fortZh(f) + " 强度降至 0 → 翻议会面、强度设为 2 [8.4]")
	}
}

/* ---------------- 成就卡购买 [8.0] ---------------- */
function achReqOk(g, a) {
	if (!a || a.cost == null || a.vp == null) return { ok: false, why: "费用/VP 待核，暂不可购买" }
	for (const t in (a.req || {})) {
		if (g.pol[t] && rowGrade(t, g.pol[t].r) > a.req[t]) return { ok: false, why: trackZh(t) + " 未达 " + gradeZh(a.req[t]) + "（现 " + rowLetter(t, g.pol[t].r) + "）" }
	}
	if (a.reqAch && g.achPile.indexOf(a.reqAch) < 0) return { ok: false, why: "前提成就 #" + a.reqAch + " 未获得" }
	/* 2026-11-24 新增：reqAny = [[轨, 档], …] 任一满足即可（#44「君主或天主教≥B」）；
	 * reqFortMin = { fort, min } 要塞强度下限（#21「伦敦要塞≥3」）。 */
	if (a.reqAny && a.reqAny.length) {
		const okAny = a.reqAny.some(function (p) { return g.pol[p[0]] && rowGrade(p[0], g.pol[p[0]].r) <= p[1] })
		if (!okAny) return { ok: false, why: a.reqAny.map(function (p) { return trackZh(p[0]) + "≥" + gradeZh(p[1]) }).join(" 或 ") + " 未满足" }
	}
	if (a.reqFortMin && g.forts[a.reqFortMin.fort] && g.forts[a.reqFortMin.fort].strength < a.reqFortMin.min)
		return { ok: false, why: fortZh(a.reqFortMin.fort) + " 强度 " + g.forts[a.reqFortMin.fort].strength + " < " + a.reqFortMin.min }
	if (a.reqBattleRecent && !g.battleRecent) return { ok: false, why: "本回合或上回合未打过战斗" }
	if (a.reqFortOwn && g.forts[a.reqFortOwn] && g.forts[a.reqFortOwn].owner !== "parliament") return { ok: false, why: fortZh(a.reqFortOwn) + " 非己方" }
	if (g.zeal < a.cost) return { ok: false, why: "热忱不足（需 " + a.cost + "）" }
	return { ok: true }
}

function doBuyAch(g, no) {
	if (g.phase !== "action") { log(g, "[忽略] 仅行动阶段可购买成就卡"); return }
	const di = g.display.indexOf(no)
	if (di < 0) { log(g, "[忽略] 成就卡 #" + no + " 不在展示区"); return }
	const a = achOf(no)
	const chk = achReqOk(g, a)
	if (!chk.ok) { log(g, "[忽略] 无法购买 #" + no + "：" + chk.why); return }
	const cost = Math.max(0, a.cost - g.achDiscount)
	if (!spendZeal(g, cost)) { log(g, "[忽略] 热忱不足"); return }
	g.achDiscount = 0
	g.display.splice(di, 1)
	g.achPile.push(no)
	log(g, "购买成就卡 #" + no + " " + (a.zh || "") + "：花 " + cost + " 热忱 → 获 " + a.vp + " ▲，入 VP 堆 [8.0]")
	applyAchSpecial(g, a)
}

function applyAchSpecial(g, a) {
	switch (a.no) {
		case 3: g.achDiscount = 2; log(g, "特别事件：下一张成就卡少花 2 热忱"); break
		case 5: {
			const reveal = g.draw.slice(0, 3).length
			log(g, "特别事件：揭示牌堆顶 " + reveal + " 张事件卡后按任意顺序放回（简化：原位放回）")
			break
		}
		case 9: {
			const f = ["london", "hull", "bristol", "edinburgh", "dublin"].filter(function (x) { return g.forts[x].owner === "parliament" })[0]
			if (f) { g.forts[f].strength = clamp(g.forts[f].strength + 1, 0, fortCap(f)); log(g, "特别事件：设防" + fortZh(f) + " → 强度 " + g.forts[f].strength) }
			break
		}
		case 17: log(g, "特别事件：永久移除两个 1 兵力议会火枪长矛单位（简化登记，兵种池待高清素材）"); break
		case 23: g.freeScotland = 2; log(g, "特别事件：立即免费攻击苏格兰军队两次"); break
		default:
			if (a.special) log(g, "特别事件：" + a.special)
	}
}

/* ---------------- 待决 ---------------- */
/* 应用一条卡面选项：只做 ↔ 政治轨评级与热忱，数值全部来自数据层 opt。
 * 选项可带 next（原文「A 或 B」的二级选择），由 resolveChoice 继续挂待决。 */
function applyCardOption(g, o) {
	if (!o) return
	Object.keys(o.pol || {}).forEach(function (t) { adjustPol(g, t, o.pol[t]) })
	if (o.zeal) {
		g.zeal = clamp(g.zeal + o.zeal, 0, C.zealMax)
		log(g, "热忱 " + (o.zeal > 0 ? "+" : "") + o.zeal + " → " + g.zeal + "/" + C.zealMax)
	}
}
function resolveChoice(g, key) {
	const p = g.pending
	if (!p) { log(g, "[忽略] 当前无待决"); return }
	const opt = (p.options || []).filter(function (o) { return o.key === key })[0]
	if (!opt) { log(g, "[忽略] 非法选项 " + key); return }
	if (p.kind === "battle") { battleChoice(g, key); return }
	if (p.kind === "card_opt") {
		log(g, "卡 #" + p.cardNo + " 选项：" + (opt.zh || key))
		applyCardOption(g, opt)
		if (opt.next && opt.next.length) {
			g.pending = {
				kind: "card_opt", cardNo: p.cardNo,
				prompt: "卡 #" + p.cardNo + " 选项：选择要降级的政治轨",
				options: opt.next,
			}
			return
		}
		g.pending = null
		return
	}
	if (p.kind === "ach_full") {
		const dropNo = parseInt(String(key).slice(5), 10)
		const di = g.display.indexOf(dropNo)
		if (di >= 0) { g.display.splice(di, 1); log(g, "弃置展示区成就卡 #" + dropNo) }
		g.display.push(p.pendingAch)
		log(g, "放入成就卡 #" + p.pendingAch + "（" + g.display.length + "/" + C.achDisplay + "）")
		g.pending = null
		/* 继续事件阶段抽牌 */
		runEvents(g)
		return
	}
	g.pending = null
}

/* ---------------- 胜负计分 [11.0] ---------------- */
function endGameScore(g) {
	let plus = 0, minus = 0
	g.achPile.forEach(function (no) {
		const a = achOf(no)
		const vp = achVp(a)
		if (vp == null) return
		if (vp >= 0) plus += vp; else minus += -vp
	})
	/* 政治轨 VP：按各轨标记所在格内印刷三角求和（[5.0] 原文；7 行版图无 E 行，
	 * 旧的"议会 r≤1 / 王党 r≥4"与"A/B、E/F"注释一并作废） */
	let polScore = 0
	const polDetail = []
	D.TRACKS.forEach(function (t) {
		const r = g.pol[t.id].r
		const c = polVpCell(t.id, r)
		if (!c) return
		const v = c.plus - c.minus
		polScore += v
		if (v !== 0) polDetail.push(trackZh(t.id) + " " + rowLetter(t.id, r) + "(" + (v > 0 ? "+" : "") + v + ")")
	})
	if (polDetail.length) log(g, "政治轨计分（标记所在格三角）：" + polDetail.join(" · ") + " = " + (polScore >= 0 ? "+" : "") + polScore)
	/* 2026-11-26 v0.12.69：要塞印刷箭头计分（勘误 C + 规则书 p15）。议会占取蓝▲ +VP，王党占取红▼ −VP；伦敦印 3 Zeal 例外不计（vp 0/0）。 */
	let fortScore = 0
	const fortDetail = []
	FORT_ORDER.forEach(function (fid) {
		const fd = (D.BOARD.forts || {})[fid]
		const vp = fd && fd.vp
		const st = g.forts[fid]
		if (!vp || !st) return
		const v = st.owner === "parliament" ? (vp.blue || 0) : -(vp.red || 0)
		if (!v) return
		fortScore += v
		fortDetail.push(fortZh(fid) + " " + (v > 0 ? "+" : "") + v)
	})
	if (fortDetail.length) log(g, "要塞计分（红蓝箭头）：" + fortDetail.join(" · ") + " = " + (fortScore >= 0 ? "+" : "") + fortScore)
	const total = plus - minus + polScore + fortScore
	let level = D.VP_TABLE[D.VP_TABLE.length - 1].zh
	for (let i = 0; i < D.VP_TABLE.length; i++) if (total <= D.VP_TABLE[i].max) { level = D.VP_TABLE[i].zh; break }
	g.score = { parts: ["成就卡 ▲" + plus, "成就卡 ▼" + minus, "政治轨 " + (polScore >= 0 ? "+" : "") + polScore, "要塞 " + (fortScore >= 0 ? "+" : "") + fortScore], total: total, level: level }
	finish(g, "胜利", "撑过全部事件卡 · " + level + "（VP " + total + "）[11.0]", "victory")
}

/* ---------------- action 主入口 ---------------- */
E.action = function (g, player, verb, arg) {
	if (!g || (g.state !== "playing" && verb !== "undo")) return g
	if (verb === "undo") { doUndo(g); return g }
	pushUndo(g)
	const before = g.state
	switch (verb) {
		case "next_phase": nextPhase(g); break
		case "resolve_choice": resolveChoice(g, arg); break
		case "infuse_zeal": doInfuse(g, arg); break
		case "politics": doPolitics(g, arg); break
		case "desperate_times": doDesperate(g, arg); break
		case "fortify": doFortify(g, arg); break
		case "campaign_army": doCampaignArmy(g, arg); break
		case "campaign_deviltry": doCampaignDeviltry(g, arg); break
		case "suppress": doSuppress(g, arg); break
		case "besiege": doBesiege(g, arg); break
		case "buy_achievement": doBuyAch(g, arg); break
		case "concede": finish(g, "失败", "主动投降", "concede"); break
		default: log(g, "[忽略] 当前不可执行 " + verb)
	}
	if (g.state === before && g.log[g.log.length - 1] && g.log[g.log.length - 1].indexOf("[忽略]") === 0) g.undo.pop()
	return g
}

/* ---------------- view ---------------- */
/* 0.12.44：本局已获得算子——由弃牌堆顺序推导，不新增对局状态。
 * 旧档立即生效、撤销自动截断、无存档迁移；战斗加成未接（用户裁决）。 */
function unitsLedger(g) {
	const out = []
	;(g.discard || []).forEach(function (id) {
		const c = cardOf(id)
		const list = c && UNIT_EVENTS[c.no]
		if (!list) return
		list.forEach(function (u) {
			out.push({ no: c.no, key: u.key, kind: u.kind, removed: false })
		})
	})
	for (let i = 0; i < out.length; i++) {
		if (out[i].kind !== "remove") continue
		for (let j = i - 1; j >= 0; j--) {
			const e = out[j]
			if (e.key === out[i].key && e.kind === "gain" && !e.removed) { e.removed = true; break }
		}
	}
	return out
}

function viewActions(g) {
	if (g.state === "game_over") return null
	if (g.pending) {
		const keys = (g.pending.options || []).map(function (o) { return o.key })
		return keys.length ? { resolve_choice: keys } : {}
	}
	const A = { next_phase: 1, concede: 1 }
	if (canUndo(g)) A.undo = 1
	if (g.phase === "action") {
		if (g.zeal >= 1 && !g.infuseUsed && !(hasOpt(g, "13.4") && g.optState.zealWaveOut)) A.infuse_zeal = infuseTargets(g)
		const pol = TRACKS.filter(function (t) { return g.pol[t].r > 0 })
		if (g.zeal >= 1 && pol.length) A.politics = pol
		const desp = TRACKS.filter(function (t) {
			const ok = t === "puritanism" || t === "parliament" ||
				(t === "ireland" && g.forts.dublin.owner === "parliament") ||
				(t === "scotland" && g.forts.edinburgh.owner === "parliament")
			return ok && g.pol[t].r > 0 && !g.despUsed[t]
		})
		if (desp.length) A.desperate_times = desp
		const fort = FORTS.filter(function (f) {
			return g.forts[f].owner === "parliament" && !(f === "london" && g.pol.parliament.flipped) && (g.fortifyUsed[f] || 0) < C.fortPerTurnMax
		})
		if (g.zeal >= 1 && fort.length) A.fortify = fort
		if (g.zeal >= 1 && g.markers.revolt.length === 0) A.campaign_army = ARMIES.slice()
		if (g.freeScotland > 0) A.campaign_army = ["scotland"]
		if (g.zeal >= 1 && g.markers.deviltry.length) A.campaign_deviltry = g.markers.deviltry.map(function (_, i) { return i })
		if (g.zeal >= 1 && g.markers.revolt.length) A.suppress = g.markers.revolt.map(function (_, i) { return i })
		if (g.zeal >= 1) {
			const bes = FORTS.filter(function (f) { return besiegeCheck(g, f) })
			if (bes.length && g.markers.revolt.length === 0) A.besiege = bes
		}
		const buyable = g.display.filter(function (no) { return achReqOk(g, achOf(no)).ok })
		if (buyable.length) A.buy_achievement = buyable
		Object.keys(A).forEach(function (k) { if (Array.isArray(A[k]) && !A[k].length) delete A[k] })
	}
	return A
}

E.view = function (g, player) {
	const c = cardOf(g.current)
	return {
		state: g.state, scenario: g.scenario || SC, active: ROLE,
		setupInfo: g.setupInfo ? clone(g.setupInfo) : null,
		turn: g.turn, phase: g.phase, phaseZh: (PHASE_ZH[g.phase] || {}).zh, phaseRef: (PHASE_ZH[g.phase] || {}).ref,
		phases: D.PHASES,
		deck: {
			name: g.deck, zh: D.DECK_ZH[g.deck], remaining: g.draw.length, total: g.deckQueueTotal,
			/* 弃牌堆只给卡号 + 牌堆：卡名仍是占位（N-01），不把「待核」抛给玩家 */
			discardTotal: (g.discard || []).length,
			discard: (g.discard || []).slice(-3).reverse().map(function (id) {
				const c = cardOf(id)
				return c ? { no: c.no, deck: c.deck } : null
			}).filter(Boolean),
		},
		card: c ? {
			no: c.no, name: c.name, nameZh: c.nameZh, namePending: c.namePending,
			known: c.known, deck: c.deck, battle: c.battle,
			advances: c.advances, forts: c.forts, pol: c.pol, drm: c.drm, zeal: c.zeal,
			markers: c.markers, special: c.special, img: null,
		} : null,
		zeal: g.zeal, zealMax: C.zealMax,
		/* 2026-11-24：给前端展示实体「+1 DRM」标记放到谁身上（纯展示，规则数值零改）。 */
		infuseTarget: g.infuseTarget || null, infuseUsed: !!g.infuseUsed,
		pol: clone(g.pol), tracks: D.TRACKS, ratingNames: C.ratingNames,
		armies: clone(g.armies), armyDefs: D.ARMIES,
		forts: (function () {
			/* 2026-11-22 C 段：要塞显示两个数值——当前 strength + 实体环档位读数 ring。
			 * ring 有 raw（短剧本）时取原文数字，否则回退初始 strength（完整战役），均来自已提取数据，不臆造。 */
			const out = {}
			Object.keys(g.forts).forEach(function (id) {
				const f = g.forts[id]
				const m = /(\d+)/.exec(f.raw || "")
				const def = (D.FORTS || []).filter(function (x) { return x.id === id })[0]
				out[id] = Object.assign({}, f, { ring: m ? Number(m[1]) : (def ? def.strength : f.strength) })
			})
			return out
		})(), fortDefs: D.FORTS,
		markers: { deviltry: g.markers.deviltry.length, revolt: g.markers.revolt.length, clubmen: g.markers.clubmen.length },
		battles: Object.assign({}, g.battles),
		battle: battleView(g),
		opts: (g.opts || []).slice(), optionalDefs: D.OPTIONAL || [], optState: clone(g.optState || {}),
		display: g.display.slice(), achPile: g.achPile.slice(),
		achDefs: D.ACHIEVEMENTS,
		irishTroubles: g.irishTroubles || "puritanism",
		units: unitsLedger(g),
		board: D.BOARD,
		pending: g.pending ? { kind: g.pending.kind, prompt: g.pending.prompt,
			options: g.pending.options.map(function (o) { return { key: o.key, zh: o.zh, disabled: !!o.disabled } }) } : null,
		log: g.log,
		prompt: g.state === "game_over" ? (g.result + " · " + g.victory)
			: (g.pending ? g.pending.prompt : "第 " + g.turn + " 回合 · " + (PHASE_ZH[g.phase] || {}).zh + " " + (PHASE_ZH[g.phase] || {}).ref),
		actions: viewActions(g), undo: canUndo(g),
		result: g.result, victory: g.victory, final: g.final, finalKind: g.finalKind, score: g.score,
		notes: D.NOTES, meta: D.META,
	}
}

/* ---------------- 导出 ---------------- */
/* 2026-11-22 C 段：对齐 FJ 骨架——平台下拉只注册 1 个主 id，三短剧本靠创建页「战役」下拉
 * 写进 options.mode，由 rules.js 的 cnScenarioOf() 映射成 cn-first/second/third 再进 setup。
 * E.scenarios 保留 4 id + D.SCENARIOS 保留 4 组数据供直连/回放；scenario_list 只露主 id。
 * 短剧本显示名 namePending=true 待用户确认——只在战役下拉里说明，不进平台场景下拉。 */
E.scenarios = [SC, "cn-first", "cn-second", "cn-third"]
E.scenario_list = [{ id: SC, zh: "残酷的必要性", name: "残酷的必要性",
	sub: "1640–1653 英国内战 · 单人 · 48 事件卡 / 成就卡 / 6 政治轨；创建后选「战役」可打完整战役或三场短局", board: D.BOARD.img }]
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
	d6: d6, rnd: rnd, cardOf: cardOf, achOf: achOf, adjustPol: adjustPol,
	hasOpt: hasOpt, achVp: achVp, checkLeague: checkLeague, resolveTacticalBattle: resolveTacticalBattle, fastBattleOutcome: fastBattleOutcome, runEvents: runEvents,
	startBattle: startBattle, battleChoice: battleChoice, battleView: battleView, battleUnitsOf: battleUnitsOf, battleStrengthOf: battleStrengthOf,
	stepArmy: stepArmy, stepCommit: stepCommit, stepDraw: stepDraw, stepZeal: stepZeal, stepClash: stepClash, stepCompare: stepCompare,
	doBattleClash: doBattleClash, doBattleDeadly: doBattleDeadly, deadlyPending: deadlyPending, BATTLE_NAMED: BATTLE_NAMED,
	discardHasPrinted: discardHasPrinted, battleArmyOf: battleArmyOf, applyBattleConsequences: applyBattleConsequences,
	openCardOptions: openCardOptions, applyCardOption: applyCardOption,
	advanceArmy: advanceArmy, endGameScore: endGameScore, applyEventCard: applyEventCard,
	unitsLedger: unitsLedger, irishTroublesStep: irishTroublesStep, fortifyDublinOrTroubles: fortifyDublinOrTroubles,
	drawOne: drawOne, buildDeck: buildDeck, achReqOk: achReqOk, flipAt: flipAt,
	armyCv: armyCv, armyCvParts: armyCvParts, doCampaignArmy: doCampaignArmy, polTargetAt: polTargetAt,
	rowLetter: rowLetter, rowGrade: rowGrade, polRows: polRows, rowIndexOfRating: rowIndexOfRating,
	polVpCell: polVpCell,
	setZeal: function (g, n) { g.zeal = n },
	setPol: function (g, t, n) { g.pol[t].r = n; updateFlip(g, t) },
	setFort: function (g, f, o) { Object.assign(g.forts[f], o) },
	setArmy: function (g, a, o) { Object.assign(g.armies[a], o) },
	setDeck: function (g, d) { g.deck = d; buildDeck(g, d) },
	giveAch: function (g, no) { if (g.display.indexOf(no) < 0) g.display.push(no) },
}
return E
})
