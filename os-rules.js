"use strict"
/* ============================================================================
 * 奥斯曼的日落（Ottoman Sunset）· RTT 规则引擎 0.9.0
 * 四面楚歌模块 states-of-siege 的第三个 scenario（同模块 scenario 变体）。
 *
 * 版本口径（用户 2026-11-10 确认）：规则书 OS_Rules_2.5 是**新版**，TTS 素材是**旧版**。
 * RTT 以旧版素材 48 张卡面 + 版图为可玩基线，规则书只作机制裁定依据；
 * 两者对不上的一律登记 D.NOTES 待核，不擅自统一、不互相覆盖。
 *
 * 规则依据（条款号写进日志，便于逐条核对）：
 *   [4.0] 六阶段回合  [5.0] 事件卡 / 洗入新牌堆  [6.1] 战线入场
 *   [6.2] 政变  [6.3] 离屏战斗  [6.4] 强闯海峡
 *   [7.1] 未入场不移动  [7.2] 撤退上限  [7.3] 西奈缺水检定
 *   [7.4] 加沙要塞 / Yildirim  [7.5] 战略要地  [7.6] 君士坦丁堡陷落
 *   [8.0] 四类行动  [8.1] DRM / 自然 1 必败 6 必胜  [8.2] 攻势
 *   [8.3] 多次努力  [8.4] 资源  [8.5] 情报局  [8.6] 海峡防御
 *   [8.7] 德军总参  [8.8] 亚洲军团  [9.0] Kaiserschlacht
 *   [10.0] 国家意志  [11.0] 胜负与 VP
 *   [12.0] 可选规则 13 条（创建页开关，仅 ottoman-sunset；0.9.0 全部程序化）
 *
 * 0.9.0 变更（功能补全会话 2026-11-10）：
 *   - 基础修正：#47 受 DEFEAT 分支不清零行动 / #24 萨洛尼卡翻面以加里波利在场为条件 /
 *     #17·#33 换将保留旗面态（N-06）/ #43→#35 重返撤销终局 +2 VP / #27 激活未入盘美索（12.12）。
 *   - 基础补漏：情报局在 Turkey 框 → 对 1 格战线攻势 +2 DRM（标记正面 +2 实读，N-11；12.3 降为 +1）。
 *   - Yildirim 按 [7.4] 原文：缺水/要塞检定后、移动提交前待决（原为检定前）。
 *   - Narrows 槽位化：印刷 4 防御 + 放置槽 2 雷 3 炮（容量实测），结算顺序按 [6.4] 明文 + 西南角距离排序。
 *   - 可选规则 [12.1]–[12.13] 全部实装（g.opts，创建页 options.opt 多选）。
 *   - 旧存档兼容：normalizeState 把 v0.8.0 的 narrows.minefield/gun 数量迁移到槽位字典。
 * ========================================================================== */
;(function (root, factory) {
	if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./os-data.js"))
	else root.OS_RULES = factory(root.OS_DATA)
})(typeof globalThis !== "undefined" ? globalThis : this, function (D) {
const E = {}
const SC = D.SCENARIO.id
const ROLE = D.ROLE
const UNDO_MAX = 60
const FRONT = {}
D.FRONTS.forEach(function (f) { FRONT[f.id] = f })
const PHASES = {}
D.PHASES.forEach(function (p) { PHASES[p.id] = p })
const CARD = {}
D.CARDS.forEach(function (c) { CARD[c.no] = c })
const NAR = D.NARROWS
const MK = D.MARKERS
/* 算子英文名 → 中文（日志与换将标签用，避免中英混排） */
const UNIT_ZH = {
	"Dashkov": "达什科夫", "Nicholas": "尼古拉大公", "Yudenich": "尤登尼奇",
	"Hamilton": "汉密尔顿", "Hamilton (Post Suvla)": "汉密尔顿（苏夫拉后）",
	"Townshend": "汤申德", "Maude": "莫德", "Murray": "默里", "Allenby": "艾伦比",
	"Sarrail": "萨拉伊", "D'Esperey": "德斯佩雷", "Faisal Hussein": "费萨尔", "Lawrence": "劳伦斯",
}

/* ---------------- 随机数（LCG，随状态快照一起撤销 / 回放） ----------------
 * 旧版 roll 取 rnd(g) % 6：LCG 的 a、c 都是奇数 → 最低位每步必翻转（xₙ₊₁ ≡ xₙ + 1 mod 2），
 * 于是骰面奇偶严格交替、洗牌最后一步也被奇偶锁死，玩家会感到「骰子有规律」。
 * rngVer >= 2 改用高位定点（x / 2^32）取骰与洗牌；旧存档无 rngVer → 走旧路径。
 * 注意：回放是按 seed 重跑 setup，会拿到新序列 —— 2026-11-12 之前的对局其回放骰序会变。 */
function rnd(g) {
	g.rng = (Math.imul(g.rng >>> 0, 1664525) + 1013904223) >>> 0
	return g.rng
}
function rndUnit(g) { return rnd(g) / 4294967296 }
function roll(g) {
	if ((g.rngVer || 1) < 2) return (rnd(g) % 6) + 1
	return 1 + Math.floor(rndUnit(g) * 6)
}
function shuffle(g, arr) {
	const a = arr.slice()
	const v2 = (g.rngVer || 1) >= 2
	for (let i = a.length - 1; i > 0; i--) {
		const j = v2 ? Math.floor(rndUnit(g) * (i + 1)) : rnd(g) % (i + 1)
		const t = a[i]; a[i] = a[j]; a[j] = t
	}
	return a
}

/* ---------------- 基础工具 ---------------- */
function log(g, s) { g.log.push(s) }
function note(g, s) { g.eventNotes.push(s) }
function cardOf(no) { return CARD[no] || null }
function fz(id) { const f = FRONT[id]; return f ? f.zh : id }
function fmax(id) { return FRONT[id] ? FRONT[id].max : 0 }
function F(g, id) { return g.fronts[id] }
function isActive(g, id) { const f = F(g, id); return !!f && !!f.active }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v) }
function mergeDrm(g, obj) {
	if (!obj) return
	Object.keys(obj).forEach(function (k) { g.drm[k] = (g.drm[k] || 0) + obj[k] })
}
function siteKey(s) { return s.name }
function hasOpt(g, id) { return !!(g.opts && g.opts.indexOf(id) >= 0) }

/* ---------------- 旧存档兼容：v0.8.0 narrows.minefield/gun 数量 → 槽位字典 ---------------- */
function normalizeState(g) {
	if (!g || !g.narrows) return
	const n = g.narrows
	if (typeof n.minefield === "number" || typeof n.gun === "number") {
		const placed = {}
		NAR.slots.forEach(function (s) { placed[s.key] = 0 })
		let mi = 0, gi = 0
		const mines = Math.min(typeof n.minefield === "number" ? n.minefield : 0, NAR.capacity.Minefield)
		const guns = Math.min(typeof n.gun === "number" ? n.gun : 0, NAR.capacity.Gun)
		NAR.slots.forEach(function (s) {
			if (s.kind === "Minefield" && mi < mines) { placed[s.key] = 1; mi++ }
			if (s.kind === "Gun" && gi < guns) { placed[s.key] = 1; gi++ }
		})
		n.placed = placed
		delete n.minefield; delete n.gun
		if (!n.attempts) n.attempts = n.resolved ? 1 : 0
	}
	if (!g.battles) g.battles = []
	if (!g.boxMarkers) g.boxMarkers = []
	if (!g.opts) g.opts = []
	if (!g.unitChanges) g.unitChanges = []
	if (!g.drawn) g.drawn = (g.discard || []).slice()
	/* 2026-11-30：旧存档无预备行动池，补 0（旧局的总参行动已并入 ap，不追溯拆分） */
	if (typeof g.reserveAp !== "number") g.reserveAp = 0
	if (g.fronts) Object.keys(g.fronts).forEach(function (k) {
		if (g.fronts[k].fallen === undefined) g.fronts[k].fallen = false
	})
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

/* ---------------- 终局 ---------------- */
function finish(g, result, message, kind) {
	if (g.state === "game_over") return g
	g.state = "game_over"
	g.result = result || "失败"
	g.victory = message || ""
	g.finalKind = kind || ""
	log(g, "======== " + g.result + "：" + g.victory + " ========")
	return g
}
function unrevealed(g) {
	let n = g.deck.length
	D.EPOCHS.forEach(function (ep) { if (!g.unlocked[ep]) n += (g.pools[ep] || []).length })
	return n
}
function levelOf(table, v) {
	/* 兜底：表缺失 / 空表时返回空串而不是抛异常；末条作越界回退（R11 会话3） */
	if (!table || !table.length) return ""
	for (let i = 0; i < table.length; i++) {
		const r = table[i]
		if ((r.min === undefined || v >= r.min) && (r.max === undefined || v <= r.max)) return r.zh || r.en || ""
	}
	return table[table.length - 1].zh || ""
}
function controlledSites(g) {
	const seen = {}
	D.SITES.forEach(function (s) {
		const fid = s.front
		if (!isActive(g, fid)) return
		if (F(g, fid).pos <= s.pos) seen[siteKey(s)] = s
		/* Sinai/Arab 共享格：任一战线控制都算，但按 site 名去重（[7.5] Damascus 明文） */
		if (s.shared) s.shared.forEach(function (oid) {
			if (isActive(g, oid) && F(g, oid).pos <= s.pos) seen[siteKey(s)] = s
		})
	})
	return Object.keys(seen).map(function (k) { return seen[k] })
}
function finalVictory(g) {
	const parts = []
	let vp = 0
	D.FRONTS.forEach(function (f) {
		const st = F(g, f.id)
		if (st.active) { vp += st.pos; parts.push(f.zh + " 第 " + st.pos + " 格 = +" + st.pos) }
		else parts.push(f.zh + " 未入场 = +0")
	})
	vp += g.will
	parts.push("国家意志 " + (g.will >= 0 ? "+" : "") + g.will)
	if (g.caucasusOutByRevolution) { vp += 2; parts.push("高加索因俄国革命离场 [11.2] = +2") }
	if (g.narrowsRepelled) { vp += 1; parts.push("强闯海峡被击退 [11.2] = +1") }
	if (g.flankUsed) { vp += 1; parts.push("[12.1] 侧翼迂回要塞 = +1") }
	const lvl = levelOf(D.FINAL.vpLevels, vp)
	g.final = { schema: "vp", kind: "victory", vp: vp, level: lvl, parts: parts }
	log(g, "终局 VP = " + vp + "（" + parts.join("；") + "）→ " + lvl)
	return finish(g, "胜利", "撑过全部事件卡 · " + lvl + "（VP " + vp + "）", "victory")
}
function constantinopleFalls(g, id) {
	const v = unrevealed(g) - g.will
	const lvl = levelOf(D.FINAL.defeatByCards, v)
	g.final = { kind: "defeat", reason: "君士坦丁堡陷落 [7.6]/[11.1.2]",
		score: v, unrevealed: unrevealed(g), will: g.will, level: lvl }
	log(g, fz(id) + " 攻入君士坦丁堡 [7.6]：未翻卡 " + unrevealed(g) +
		" − 国家意志 " + g.will + " = " + v + " → " + lvl)
	return finish(g, "失败", lvl + "（君士坦丁堡陷落）", "constantinople")
}

/* ---------------- 抽牌 / 牌堆 ---------------- */
function poolOf(ep) { return D.CARDS.filter(function (c) { return c.epoch === ep }).map(function (c) { return c.no }) }
function shuffleIn(g, ep) {
	if (g.unlocked[ep]) { log(g, "[注意] " + ep + " 卡堆已在抽牌堆序中，无需重洗"); return }
	g.unlocked[ep] = true
	const add = g.pools[ep].slice()
	g.pools[ep] = []
	g.deck = shuffle(g, g.deck.concat(add))
	log(g, "洗入 " + ep + " 卡堆 " + add.length + " 张 [5.0]，当前抽牌堆 " + g.deck.length + " 张")
	/* [12.6] Additional German Assistance：新牌堆首卡翻开时免费得 1 Resources（排入待触发队列） */
	if (hasOpt(g, "12.6")) g.freeResQueue.push(ep)
}
function drawCard(g) {
	if (!g.deck.length) {
		/* 健壮兜底：牌堆空但还有未解锁卡堆时按 epoch 顺序洗入（正常流程由 #3/#23 触发） */
		const ep = D.EPOCHS.filter(function (e) { return !g.unlocked[e] })[0]
		if (ep) { log(g, "[注意] 抽牌堆已空但 " + ep + " 未洗入，按 [5.0] 补洗"); shuffleIn(g, ep) }
	}
	if (!g.deck.length) { finalVictory(g); return }
	g.current = g.deck.shift()
	g.discard.push(g.current)
	const c = cardOf(g.current)
	/* 每卡重置本回合状态 */
	g.ap = 0
	g.actionsTotal = c.actions
	g.drmAll = 0
	g.kaiserDrm = 0          /* #45「+1 including Kaiserschlacht」按用户 2026-11-12 裁决：仅当回合 */
	g.drm = {}
	g.noOffensive = []
	g.onlyOffensive = null   // 执行卡2：[8.2] #4 的 onlyOffensive 仅当卡生效（每卡重置），避免漏清变成持续效果；否则革命后 caucasus 离场会令 viewActions 的 legal=[] 卡死攻势按钮
	g.advList = c.adv.slice()
	g.retList = c.retreat.slice()
	g.eventNotes = []
	g.asiaKorpsFront = null
	g.movedThisPhase = false
	g.kemalArmed = null
	g.cannibalArmed = false
	g.tafilahJustTaken = false
	g.offenseTakenArab = false
	/* #22 / #47 的选择在事件结算阶段做出，到行动阶段发 AP 时才生效 */
	g.fortChoice = null
	g.dunsChoice = null
	/* [12.10] 强闯海峡延后态复位 */
	g.deferCard = false
	g.endTurnNow = false
	log(g, "第 " + g.turn + " 回合 · 抽到 #" + c.no + " " + (c.zh_name ? c.zh_name + "（" + c.title + "）" : c.title))
	log(g, "时代 " + c.epoch + " · " + c.actionsRaw + " · 推进 " +
		(c.adv.length ? c.adv.map(fz).join("、") : "无") +
		(c.retreat.length ? " · 撤退 " + c.retreat.map(fz).join("、") : ""))
	/* [12.6] 新牌堆首卡翻开 → 免费资源（放待决，玩家选剧场） */
	if (hasOpt(g, "12.6") && g.freeResQueue.length && g.state !== "game_over") {
		const ep = g.freeResQueue.shift()
		const open = D.THEATERS.filter(function (t) { return (g.resources[t] || 0) < 2 })
		if (!open.length) { log(g, "[12.6] 免费德国援助：三个剧场资源均满 2，无法放置"); return }
		setPending(g, "free_res", "[12.6] " + ep + " 牌堆洗入后首卡翻开：免费获得 1 个 Resources，放入哪个剧场？[8.4]",
			open.map(function (t) { return { key: "free:" + t, zh: t + " 战区（现有 " + (g.resources[t] || 0) + "）" } }))
	}
}
function nextTurn(g) {
	if (g.state === "game_over") return
	if (!g.deck.length && D.EPOCHS.every(function (e) { return g.unlocked[e] })) {
		log(g, "全部事件卡已结算完 [11.2]")
		finalVictory(g)
		return
	}
	g.turn += 1
	g.phase = "headline"
	log(g, "—— " + PHASES.headline.zh + "阶段 ——")
	drawCard(g)
}

/* ---------------- 军队移动（含 [12.7]/[12.12]/Yildirim/君堡韧性 分步机） ---------------- */
function cellName(id, pos) {
	const cells = FRONT[id].cells
	const c = cells.filter(function (x) { return x.pos === pos })[0]
	return c ? c.name : "—"
}
function tafilahControlled(g) {
	/* [12.1] Allies control Tafilah（Arab 3 格；且非本移动阶段刚攻占） */
	return isActive(g, "arab") && F(g, "arab").pos <= 3 && !g.tafilahJustTaken
}
function persiaDrm(g, id) {
	let m = 0
	if (g.persiaCoupVictory) m += 1
	if (id === "caucasus" && F(g, "caucasus").reduced) m += 1
	if (g.unlocked.Dusk) m -= 1
	if (id === "mesopotamia" && g.gallipoliEvacuated) m -= 1
	return m
}
function persiaIntervention(g, id) {
	/* [12.7]：高加索/美索推进前掷表；≤1 推进并消耗标记；2-3 推进；≥4 不推进 */
	if (!hasOpt(g, "12.7") || !g.persiaResource || g.persiaSpent) return true
	const raw = roll(g)
	const m = persiaDrm(g, id)
	const v = raw + m
	if (v <= 1) {
		g.persiaResource = 0
		g.persiaSpent = true
		log(g, "波斯干预 [12.7]：" + fz(id) + " 掷 " + raw + (m ? "（" + (m > 0 ? "+" : "") + m + "）" : "") + " = " + v +
			" ≤1 → 照常推进，Persia 资源消耗")
		return true
	}
	if (v <= 3) {
		log(g, "波斯干预 [12.7]：" + fz(id) + " 掷 " + raw + (m ? "（" + (m > 0 ? "+" : "") + m + "）" : "") + " = " + v +
			" → 照常推进")
		return true
	}
	log(g, "波斯干预 [12.7]：" + fz(id) + " 掷 " + raw + (m ? "（" + (m > 0 ? "+" : "") + m + "）" : "") + " = " + v +
		" ≥4 → 本回合不推进，Persia 资源保留")
	return false
}
function commitAdvance(g, id, to, fortAction) {
	const f = F(g, id)
	if (fortAction === "flip") { g.markers.fortification = 2; log(g, "要塞翻为 Weakened [7.4]") }
	if (fortAction === "remove") { g.markers.fortification = 0; log(g, "要塞标记移除 [7.4]") }
	if (to <= 0) {
		/* [12.9] Capital Resilience：Victories 非空 → 退回 1 格 + 胜转败；否则照常败 */
		if (hasOpt(g, "12.9") && (g.boxes.Victories || 0) > 0) {
			f.pos = 1
			addBox(g, "Victories", -1)
			addBox(g, "Defeats", 1)
			moveBoxMarker(g, "Victories", "Defeats")
			log(g, "[12.9] 首都韧性：" + fz(id) + " 攻入君堡 → 退回第 1 格，Victories 1 枚移入 Defeats（国家意志 −2 摆动）")
			return
		}
		f.fallen = true
		f.fallTurn = g.turn
		constantinopleFalls(g, id)
		return
	}
	f.pos = to
	if (id === "arab" && to === 3) g.tafilahJustTaken = true
	log(g, fz(id) + " 前进 1 → 第 " + to + " 格 " + cellName(id, to))
}
function tryAdvance(g, id) {
	/* 返回 "hold"（挂起等 Yildirim 待决）或 true（本步已处理完） */
	const f = F(g, id)
	if (!f || !f.active) { log(g, fz(id) + " 未入场，忽略前进 [7.1]"); return true }
	let to = f.pos - 1
	/* [12.12] Basra Landing：美索未入盘且卡面要求推进 → 直接放 Basra（第 5 格） */
	if (id === "mesopotamia" && hasOpt(g, "12.12")) {
		f.active = true; f.pos = 5
		log(g, "[12.12] Basra Landing：" + fz(id) + " 首次被要求推进 → 放入 Basra 第 5 格")
		return true
	}
	/* [12.7] 波斯干预（高加索/美索推进前） */
	if ((id === "caucasus" || id === "mesopotamia") && !persiaIntervention(g, id)) return true
	/* [7.3] 西奈缺水：进入 5 / 4 格前，未建 Pipeline 须过未修正 Attrition */
	if (id === "sinai" && (to === 5 || to === 4) && !g.markers.pipeline) {
		const r = roll(g)
		if (r >= f.bv) { log(g, "西奈缺水检定 [7.3]：掷 " + r + " ≥ BV" + f.bv + "，停在 " + fz(id) + " 第 " + f.pos + " 格"); return true }
		log(g, "西奈缺水检定 [7.3]：掷 " + r + " < BV" + f.bv + "，通过")
	}
	/* [7.4] 加沙-贝尔谢巴要塞：再过一次 Attrition；第一次通过 → 翻 Weakened 且停；第二次通过 → 移除并前进。
	 * [12.1] Flanking：同盟国控 Tafilah（非本阶段刚攻占）→ 自动通过要塞检定。 */
	let fortAction = null
	if (id === "sinai" && to === 4 && g.markers.fortification > 0) {
		if (hasOpt(g, "12.1") && tafilahControlled(g)) {
			g.flankUsed = true
			log(g, "[12.1] 侧翼迂回：同盟国控制 Tafilah，西奈自动通过要塞 Attrition 检定（终局 +1 VP 若获胜）")
		} else {
			const r = roll(g)
			if (r >= f.bv) { log(g, "要塞检定 [7.4]：掷 " + r + " ≥ BV" + f.bv + "，未通过，停在原格"); return true }
			if (g.markers.fortification === 1) {
				g.markers.fortification = 2
				log(g, "要塞检定 [7.4]：掷 " + r + " 通过，要塞翻为 Weakened，西奈单位仍停在原格")
				return true
			}
			fortAction = "remove"
			log(g, "要塞检定 [7.4]：掷 " + r + " 通过（要塞将在前进提交时移除）")
		}
	}
	/* [7.4] Yildirim：规则明文可等检定结果出来后再决定是否消耗（Sinai / Mesopotamia 限定）。
	 * 2026-11-11 修：原条件额外带 `!g.yildirimUsed`，导致 3 枚标记用掉 1 枚后永久失效
	 *（剩 2 枚成死筹码）。规则为「每用 1 枚移除」，故只按剩余枚数判定。 */
	if ((id === "sinai" || id === "mesopotamia") && g.markers.yildirim > 0) {
		g.moveHold = { id: id, to: to, fortAction: fortAction }
		setPending(g, "yildirim_move",
			"Yildirim 标记 " + g.markers.yildirim + " 枚：" + fz(id) + " 已通过全部检定，即将前进到第 " + to +
			" 格（" + (to <= 0 ? "君士坦丁堡！" : cellName(id, to)) + "）。是否消耗 1 枚抵消这次前进？[7.4]",
			[{ key: "yil:use", zh: "用 1 枚 Yildirim 抵消（单位留在第 " + f.pos + " 格" + (fortAction ? "，要塞不受影响" : "") + "）" },
			 { key: "yil:pass", zh: "不使用，照常前进" }])
		return "hold"
	}
	commitAdvance(g, id, to, fortAction)
	return true
}
function retreatOne(g, id, quiet) {
	const f = F(g, id)
	if (!f || !f.active) { if (!quiet) log(g, fz(id) + " 未入场，忽略撤退 [7.1]"); return }
	const mx = fmax(id)
	if (f.pos >= mx) { log(g, fz(id) + " 已在最高格 " + mx + "，无法再退 [7.2]"); return }
	f.pos = f.pos + 1
	log(g, fz(id) + " 后退 1 → 第 " + f.pos + " 格 " + cellName(id, f.pos))
}
function continueMovement(g) {
	/* 处理移动队列（Yildirim 待决后续跑 / 首次进入） */
	const q = g.moveQueue
	while (q && (q.adv.length || q.ret.length)) {
		if (g.state === "game_over") { g.moveQueue = null; return }
		if (q.adv.length) {
			const id = q.adv.shift()
			const r = tryAdvance(g, id)
			if (r === "hold") return   /* 挂起：resolveChoice 后再续 */
		} else {
			retreatOne(g, q.ret.shift())
		}
	}
	g.moveQueue = null
	g.movedThisPhase = true
}
function armyMovement(g) {
	if (g.state === "game_over") return
	log(g, "—— " + PHASES.movement.zh + "阶段 ——")
	/* [12.7] 波斯干预在场且两条战线同卡推进时，先结算高加索 [12.7] 明文 */
	const adv = g.advList.slice()
	if (hasOpt(g, "12.7") && g.persiaResource && adv.indexOf("caucasus") >= 0 && adv.indexOf("mesopotamia") >= 0) {
		adv.sort(function (a, b) {
			return (a === "caucasus" ? -1 : a === "mesopotamia" ? 1 : 0) - (b === "caucasus" ? -1 : b === "mesopotamia" ? 1 : 0)
		})
	}
	g.moveQueue = { adv: adv, ret: g.retList.slice() }
	continueMovement(g)
}

/* ---------------- 待决 ---------------- */
function setPending(g, kind, prompt, options) {
	g.pending = { kind: kind, prompt: prompt,
		options: options.map(function (o) { return { key: o.key, zh: o.zh, disabled: !!o.disabled } }) }
	log(g, "【待决】" + prompt)
}
function resolveChoice(g, key) {
	const p = g.pending
	if (!p) { log(g, "[忽略] 当前没有待决"); return }
	const ok = p.options.filter(function (o) { return !o.disabled && o.key === key })[0]
	if (!ok) { log(g, "[忽略] 无效的待决选项 " + key); return }
	g.pending = null
	log(g, "选择：" + ok.zh)
	const k = String(key)
	switch (p.kind) {
		case "fortification":
			/* 记下选择，等行动阶段发 AP 时再扣（事件结算阶段 g.ap 仍为 0） */
			g.fortChoice = (k === "fort:yes")
			log(g, g.fortChoice ? "已选择放弃 2 行动放置要塞，将在行动阶段生效" : "保留本卡的 2 行动")
			return
		case "dunsterforce":
			g.dunsChoice = k
			log(g, k === "duns:forfeit" ? "已选择放弃本卡 2 行动" : "已选择接受 Dunsterforce DEFEAT 标记（保留 2 行动）")
			return
		case "free_minefield":
			if (k === "fm:yes") {
				const slot = NAR.slots.filter(function (s) { return s.kind === "Minefield" && !g.narrows.placed[s.key] })[0]
				if (slot) {
					g.narrows.placed[slot.key] = 1
					g.markers.minefieldFreeUsed = true
					log(g, "免费放置 Minefield（BV4）→ " + slot.name + " [8.6 / #7]")
				} else log(g, "[忽略] Minefield 放置槽已满（容量 " + NAR.capacity.Minefield + "）[8.6]")
			} else log(g, "不放置免费 Minefield [8.6 / #7]")
			return
		case "free_res":
			if (k.indexOf("free:") === 0) {
				const t = k.slice(5)
				if ((g.resources[t] || 0) < 2) {
					g.resources[t] = (g.resources[t] || 0) + 1
					log(g, "[12.6] 免费 Resources → " + t + " 战区（共 " + g.resources[t] + "），当回合离屏战斗即可生效")
				} else log(g, "[忽略] " + t + " 已满 2 个 [8.4]")
			}
			return
		case "yildirim_move": {
			const hold = g.moveHold
			g.moveHold = null
			if (hold) {
				if (k === "yil:use") {
					g.markers.yildirim -= 1
					g.yildirimUsed = true
					g.yildirimTarget = hold.id
					log(g, "Yildirim 抵消 " + fz(hold.id) + " 的前进 [7.4]，单位留在第 " + F(g, hold.id).pos +
						" 格" + (hold.fortAction ? "；要塞不受影响 [7.4]" : ""))
				} else {
					commitAdvance(g, hold.id, hold.to, hold.fortAction)
				}
			}
			continueMovement(g)
			return
		}
		case "sub_remove": {
			if (k.indexOf("subrm:") === 0) {
				const t = k.slice(6)
				if (t === "Persia") { g.persiaResource = 0; log(g, "[12.11] 英潜艇战果：Persia Coup 框 Resources 被移除") }
				else if (g.resources[t] > 0) { g.resources[t] -= 1; log(g, "[12.11] 英潜艇战果：" + t + " 战区 1 个 Resources 被移除") }
			}
			return
		}
		case "lenin_other": {
			if (k.indexOf("lspend:") === 0) {
				const t = k.slice(7)
				if (g.resources[t] > 0) {
					g.resources[t] -= 1
					g.markers.leninReduced = true
					const f = F(g, "caucasus")
					f.reduced = true
					f.bv = Math.max(1, f.bv - 1)
					log(g, "[12.5] 列宁调兵·降级：清算 " + t + " 1 个 Resources；Caucasus 翻临时政府面（BV " + f.bv + "）")
				}
			}
			return
		}
		default:
			log(g, "[未实现] 待决类型 " + p.kind)
			return
	}
}

/* ---------------- 结果框 / 离屏战斗 ---------------- */
function addBox(g, box, n) { g.boxes[box] = (g.boxes[box] || 0) + n }
/* 结果框具名标记台账 [6.2]/[6.3]/[10.0]：与 g.boxes 计数同步，供前端逐枚上板 */
function putBoxMarker(g, box, img, name, src) {
	if (!g.boxMarkers) g.boxMarkers = []
	g.boxMarkers.push({ box: box, img: img, name: name, src: src, turn: g.turn })
}
function dropBoxMarker(g, box, src) {
	if (!g.boxMarkers) return
	let i = -1
	if (src) i = g.boxMarkers.findIndex(function (m) { return m.box === box && m.src === src })
	if (i < 0) i = g.boxMarkers.findIndex(function (m) { return m.box === box })
	if (i >= 0) g.boxMarkers.splice(i, 1)
}
function moveBoxMarker(g, from, to) {
	if (!g.boxMarkers) return
	const m = g.boxMarkers.filter(function (x) { return x.box === from })[0]
	if (m) m.box = to
}
function modifiedBattleRoll(g, theater, extra) {
	const raw = roll(g)
	let mod = Math.min(2, g.resources[theater] || 0) + (extra || 0)
	if (g.markers.warWeariness) mod -= 1
	let v = raw + mod
	if (raw === 1) v = 0                    /* [8.1] 自然 1 必败 */
	if (raw === 6) v = 99                   /* [8.1] 自然 6 必胜 */
	return { raw: raw, mod: mod, value: v }
}
function battleResult(g, r, bv, label, theater, key, img) {
	let box
	if (r.value < bv) box = "Defeats"
	else if (r.value === bv) box = "Stalemates"
	else box = "Victories"
	addBox(g, box, 1)
	g.battles.push({ key: key || (label + "@" + g.turn), name: label, theater: theater, box: box, turn: g.turn })
	if (img) putBoxMarker(g, box, img, label, key)
	log(g, label + " [6.3]：掷 " + r.raw + (r.mod ? "（" + (r.mod > 0 ? "+" : "") + r.mod + "）" : "") +
		" = " + (r.value === 0 ? "自然 1 必败" : r.value === 99 ? "自然 6 必胜" : r.value) +
		" vs BV" + bv + " → " + box)
	return box
}

/* ---------------- 事件处理器表（依据旧版卡面 effect + 规则书条款） ---------------- */
const H = {
	none: function () {},
	intel_bureau: function (g) {
		g.markers.intel = "Turkey"
		/* 0.12.17 S6 · G11：按中文 [8.5]/卡 #1 补「获得 / 初始放置」文本标识；只写日志与
		 * eventNotes（os-play.js 牌表「本卡事件处理记录」已有渲染），数值与放置逻辑零改动。 */
		log(g, "获得 Intelligence Bureau for the East 标记，放 Turkey 框 [8.5]（东方情报局标记 · 卡 #1 事件）")
		note(g, "东方情报局标记（卡 #1 获得，初始放 Turkey 框）[8.5]：对 1 格战线攻势 +2 DRM（标记正面印刷）。之后可花 1 行动移到 India / Persia / Afghanistan。")
	},
	shuffle_midday: function (g) { shuffleIn(g, "Mid-Day") },
	shuffle_dusk: function (g) { shuffleIn(g, "Dusk") },
	coup: function (g, c, a) {
		let mod = (g.markers.intel && g.markers.intel === a.coup) ? 2 : 0
		const raw = roll(g)
		const v = raw + mod
		if (v > 5) {
			if (!g.markers.coup) g.markers.coup = {}
			g.markers.coup[a.coup] = true
			addBox(g, "Victories", 1)
			putBoxMarker(g, "Victories", "art/os/units/marker-coup-" + a.coup.toLowerCase() + ".png",
				a.coup + " Coup 政变成功 [6.2]", "coup:" + a.coup)
			if (a.coup === "Persia") g.persiaCoupVictory = true
			log(g, a.coup + " 政变 [6.2]：掷 " + raw + (mod ? " +2 情报局" : "") + " = " + v + " > 5 → 成功，标记放 Victories 框")
			/* 0.12.17 S6 · G12：三政变 #5/#6/#21 的「发生文本标识」走 eventNotes，禁改数值。 */
			note(g, a.coup + " 政变（卡 #" + (c && c.no != null ? c.no : "?") + "）成功 [6.2]：标记放 Victories 框" +
				(mod ? "；东方情报局标记在该国框 → +2 DRM [8.5]" : ""))
		} else {
			/* 2026-11-16 · H07：失败也记账（coupOut），供显示层在情报局框角标「移出游戏」。
			 * 纯记账位，不参与任何判定、不改数值。 */
			if (!g.markers.coupOut) g.markers.coupOut = {}
			g.markers.coupOut[a.coup] = true
			log(g, a.coup + " 政变 [6.2]：掷 " + raw + (mod ? " +2 情报局" : "") + " = " + v + " ≤ 5 → 无效果，标记移出游戏")
			note(g, a.coup + " 政变（卡 #" + (c && c.no != null ? c.no : "?") + "）未成功 [6.2]：标记移出游戏")
		}
	},
	free_minefield: function (g) {
		/* 卡面 #7「You may immediately place one Minefield marker for free, if available」：玩家选择 */
		const open = NAR.slots.filter(function (s) { return s.kind === "Minefield" && !g.narrows.placed[s.key] }).length
		if (g.markers.minefieldFreeUsed) { log(g, "[忽略] 免费雷区已用过 [8.6]"); return }
		if (!open) { log(g, "[忽略] Minefield 放置槽已满 [8.6]"); return }
		setPending(g, "free_minefield", "Turkish Mining：是否免费放置 1 个 Minefield（BV4）？[8.6 / #7]",
			[{ key: "fm:yes", zh: "免费放置（剩余空槽 " + open + "）" }, { key: "fm:no", zh: "不放置" }])
	},
	forcing_narrows: function (g) {
		const n = g.narrows
		/* [12.10] Early German U-Boat Arrival：Dusk 未洗入 + U 艇在场 → #8 转入 Dusk 堆延后 */
		if (hasOpt(g, "12.10") && g.markers.uboats && n.attempts === 0 && !g.unlocked.Dusk) {
			g.pools.Dusk.push(8)
			g.deferCard = true
			log(g, "[12.10] U 艇先制：Forcing the Narrows（#8）本次不打出，卡转入 Dusk 堆；重打时 Fortitude 起点按 U 艇规则降为 3")
			note(g, "本卡推迟到 Dusk 堆重抽 [12.10]。")
			return
		}
		if (g.markers.uboats && !hasOpt(g, "12.10")) { log(g, "U-boats 已在 Narrows，强闯海峡事件跳过 [6.4 / #14]"); return }
		if (n.resolved) { log(g, "[忽略] 强闯海峡本局已结算完（无第三次尝试）"); return }
		n.attempts = (n.attempts || 0) + 1
		/* Fortitude 起点：重打（第 2 次尝试）且 U 艇在场 → 3 [12.10]；否则 4 [6.4] */
		n.fortitude = (n.attempts >= 2 && g.markers.uboats) ? NAR.fortitudeStartUBoats : NAR.fortitudeStart
		/* 0.12.78 · [14.10.2] Turkish Naval Effort：本引擎把强闯海峡原子结算，故把「弃海军战区
		 * Resources 降 Fortitude」的窗口前移到 #8 打出之前，弃掉的枚数记在 n.discount，开打时从起点扣减
		 * （等价于原文「每弃 1 枚 Fortitude −1」）。单人局 n.discount 恒为 0，行为不变。 */
		const discount = Math.max(0, Number(n.discount) || 0)
		if (discount) {
			n.fortitude = Math.max(0, n.fortitude - discount)
			log(g, "[14.10.2] 土耳其海军出击：已弃 " + discount + " 枚海军战区 Resources → Fortitude 起点 −" + discount)
		}
		log(g, "强闯海峡 [6.4]（第 " + n.attempts + " 次尝试）：British Fortitude 置于 " + n.fortitude +
			" 格" + (n.attempts >= 2 && g.markers.uboats ? "（[12.10] U 艇在场降为 3 起点）" : ""))
		const attacked = []
		/* 结算顺序：NAR.printed + NAR.slots 合并后按版图位置排序（[6.4] 西南角起、君堡最后 —— N-09 实测排序） */
		const defs = NAR.printed.map(function (d) {
			return { key: d.key, name: d.name, bv: d.bv, printed: true, destroyable: !!d.destroyable, x: d.x, y: d.y }
		}).concat(NAR.slots.map(function (s) {
			return { key: s.key, name: s.name, bv: s.bv, printed: false, x: s.x, y: s.y }
		})).sort(function (a, b) {
			const dx1 = a.x - 30, dy1 = a.y - 1050, dx2 = b.x - 30, dy2 = b.y - 1050
			return (dx1 * dx1 + dy1 * dy1) - (dx2 * dx2 + dy2 * dy2)
		})
		defs.forEach(function (d) {
			if (n.fortitude <= 0) return
			if (d.printed && d.destroyable && g.markers.seddulbahirDestroyed) { log(g, "  跳过已摧毁的 " + d.name + " [8.6 / #11]"); return }
			if (!d.printed && !n.placed[d.key]) return   /* 空槽不开火 */
			attacked.push(d.key)
			const r = roll(g)
			if (r > d.bv) log(g, "  " + d.name + "(BV" + d.bv + ")：掷 " + r + " > " + d.bv + "，Fortitude 不减")
			else { n.fortitude -= 1; log(g, "  " + d.name + "(BV" + d.bv + ")：掷 " + r + " ≤ " + d.bv + "，Fortitude → " + n.fortitude) }
		})
		if (n.fortitude <= 0) {
			g.narrowsRepelled = true
			log(g, "英军舰队撤回，任务放弃；终局 +1 VP [6.4]/[11.2]")
			/* [12.10] A Second Attempt：Dusk 未洗入的首次失败 → 立即结束该回合 + #8 转入 Dusk 堆；
			 * 开过火的放置防御被消灭（两次尝试之间可重建 [8.6] 恢复） */
			if (hasOpt(g, "12.10") && n.attempts === 1 && !g.unlocked.Dusk) {
				let eliminated = 0
				attacked.forEach(function (k) {
					if (n.placed[k]) { n.placed[k] = 0; eliminated++ }
				})
				g.pools.Dusk.push(8)
				g.endTurnNow = true
				log(g, "[12.10] 首次尝试失败且 Dusk 未洗入：#8 转入 Dusk 堆，立即结束本回合；开过火的放置防御 " +
					eliminated + " 个被消灭（可重建），Seddulbahir 重建需加里波利撤离后花 1 行动")
			} else {
				n.resolved = true
			}
		} else {
			log(g, "英军舰队突破全部防御，Fortitude " + n.fortitude + " ≥ 1 → 首都陷落 [11.1.1]")
			n.resolved = true
			finish(g, "失败", "Crushing Defeat（英军强闯海峡成功 [11.1.1]）", "narrows")
		}
	},
	theater: function (g, c, a) {
		battleResult(g, modifiedBattleRoll(g, a.theater), a.bv, a.theater + " 离屏战斗 · " + a.name, a.theater, a.name, a.img)
	},
	gallipoli_landings: function (g) {
		placeFront(g, "gallipoli", 4, "Hamilton", 2)
		g.markers.seddulbahirDestroyed = true
		log(g, "Seddulbahir 炮台标记 Destroyed [8.6 / #11]")
	},
	uboats: function (g) {
		g.markers.uboats = true
		log(g, "U-boats 标记放入 Narrows；此后不可再放海峡防御、#8 强闯海峡跳过 [8.6 / #14]")
	},
	flip_gallipoli_suvla: function (g) {
		const f = F(g, "gallipoli")
		if (!f.active) { log(g, "[忽略] Gallipoli 未入场 [卡 #16]"); return }
		const from = f.unit
		f.bv = 3; f.unit = "Hamilton (Post Suvla)"
		g.unitChanges.push({ turn: g.turn, front: "gallipoli", from: from, to: f.unit, bv: 3 })
		log(g, "加里波利 翻为 Post Suvla 面，BV 2 → 3 [卡 #16]")
	},
	replace_caucasus: function (g, c, a) {
		const f = F(g, "caucasus")
		if (!f.active) { log(g, "[忽略] Caucasus 未入场 [卡 #" + c.no + "]"); return }
		/* 卡面 #17「showing the same flag it currently shows」：换将保留旗面（临时政府态 BV −1）[N-06] */
		const from = f.unit
		f.unit = a.unit
		f.bv = f.reduced ? Math.max(1, a.bv - 1) : a.bv
		g.unitChanges.push({ turn: g.turn, front: "caucasus", from: from, to: a.unit, bv: f.bv })
		log(g, "高加索 换将：" + UNIT_ZH[from] + " → " + UNIT_ZH[a.unit] + "（" +
			(f.reduced ? "临时政府旗" : "帝俄旗") + "，BV " + f.bv + "）[卡 #" + c.no + "]")
	},
	place_salonika: function (g) { placeFront(g, "salonika", 4, "Sarrail", 2) },
	place_arab: function (g) {
		if (isActive(g, "arab")) { log(g, "[忽略] Arab 已在场 [卡 #23/#32]"); return }
		placeFront(g, "arab", 6, "Faisal Hussein", 2)
	},
	pipeline: function (g) {
		g.markers.pipeline = true
		log(g, "Sinai Pipeline 建成：此后西奈进入 5 / 4 格不再做缺水检定 [7.3 / #23]")
	},
	fortification_choice: function (g) {
		setPending(g, "fortification", "是否放弃本卡 2 个行动，在西奈 4 格放置 Gaza/Beersheba 要塞？[7.4 / #22]",
			[{ key: "fort:yes", zh: "放弃 2 行动，放置要塞" }, { key: "fort:no", zh: "保留 2 行动" }])
	},
	gallipoli_evacuation: function (g) {
		const f = F(g, "gallipoli")
		if (f.active) {
			f.active = false
			g.gallipoliEvacuated = true
			log(g, "Gallipoli 单位移出地图 [卡 #24]；[12.8] 凯末尔解锁西奈/阿拉伯、[12.7] 美索干预 −1、[12.10] Seddulbahir 可重建")
		} else {
			log(g, "[卡 #24] Gallipoli 未在场，Salonika 不翻面（卡面明文「If it is in play」）")
			return
		}
		const s = F(g, "salonika")
		if (s.active) { s.bv = 3; s.unit = "D'Esperey"; log(g, "萨洛尼卡 翻为德斯佩雷面，BV3 [卡 #24]") }
	},
	mesopotamia_maude: function (g) {
		const f = F(g, "mesopotamia")
		f.unit = "Maude"; f.bv = 4; f.pos = 5
		if (!f.active) { f.active = true; log(g, "[卡 #27] 美索未入盘（[12.12]），随本卡激活于 Basra") }
		addBox(g, "Victories", 1)
		putBoxMarker(g, "Victories", "art/os/units/marker-siege-of-kut-victory.png", "Siege of Kut VICTORY [卡 #27]", "kut")
		log(g, "Mesopotamia 翻为 Maude (BV4) 并放 Basra 第 5 格；获得 Siege of Kut VICTORY 标记 [卡 #27]")
	},
	yildirim: function (g) {
		g.markers.yildirim = 3
		log(g, "获得 3 枚 Yildirim 标记：可在后续军队移动阶段抵消 Sinai / Mesopotamia 的前进（检定后可再决定）[7.4 / #34]")
	},
	provisional_gov: function (g) {
		if (hasOpt(g, "12.5")) { log(g, "[12.5] 列宁规则：#35 事件文本忽略（2 行动照常）"); return }
		const f = F(g, "caucasus")
		if (f.active) retreatOne(g, "caucasus")
		else { f.active = true; f.pos = 5; g.caucasusOutByRevolution = false; log(g, "Caucasus 重返 Kars 第 5 格 [卡 #35 /「it might re-enter play」]；终局 +2 VP 撤销") }
		f.reduced = true
		f.bv = Math.max(1, f.bv - 1)
		log(g, "高加索 翻为减面（当前 BV −1 = " + f.bv + "）[12.5 / 卡 #35]")
	},
	sandstorms: function (g) {
		const r = roll(g)
		const id = r <= 3 ? "mesopotamia" : "sinai"
		log(g, "Sandstorms [卡 #36]：掷 " + r + " → " + fz(id) + " 后退一格（1-3 美索 / 4-6 西奈）")
		retreatOne(g, id)
		g.noOffensive.push(id)
	},
	flip_sinai_allenby: function (g) {
		const f = F(g, "sinai")
		if (!f.active) { log(g, "[忽略] Sinai 未入场 [卡 #39]"); return }
		f.unit = "Allenby"; f.bv = 4
		log(g, "西奈 翻为艾伦比（BV4）[卡 #39]")
	},
	flip_arab_lawrence: function (g) {
		const f = F(g, "arab")
		if (!f.active) { log(g, "[忽略] Arab 未入场 [卡 #40]"); return }
		f.unit = "Lawrence"; f.bv = 3
		log(g, "阿拉伯 翻为劳伦斯（BV3）[卡 #40]")
	},
	war_weariness: function (g) {
		g.markers.warWeariness = true
		const r = roll(g)
		let list
		if (r === 1) list = ["sinai"]
		else if (r === 2) list = ["mesopotamia"]
		else if (r <= 4) list = ["arab"]
		else list = ["gallipoli", "salonika"]
		g.advList = list.slice()
		log(g, "War Weariness [卡 #41]：掷 " + r + " → 自动推进 " + list.map(fz).join("、") + "；此后离屏战斗 −1 DRM [6.3]")
	},
	remove_caucasus: function (g) {
		if (hasOpt(g, "12.5")) { log(g, "[12.5] 列宁规则：#43 事件文本忽略（2 行动照常；改由「列宁调兵」动作控制）"); return }
		const f = F(g, "caucasus")
		if (f.active) { f.active = false; g.caucasusOutByRevolution = true; log(g, "Caucasus 因俄国革命移出地图（可经 #35 重返）[卡 #43]；终局 +2 VP [11.2]") }
	},
	kaiserschlacht: function (g) {
		if (!g.kaiser.active) { g.kaiser.active = true; log(g, "Kaiserschlacht 启动：此后每回合第 5 阶段进行西线离屏战斗 [9.0 / 卡 #45]") }
		note(g, "规则书 [9.0] 写 #46 触发，旧版卡面为 #45 —— 已按卡面 #45 定案。")
	},
	asia_korps: function (g) {
		g.markers.asiaKorps = true
		log(g, "获得 Asia Korps 标记：可在任意回合指定 1 条战线，本回合对其所有攻势 +1 DRM [8.8 / #30]")
		/* 0.12.17 S6 · G15：按中文 [8.8]/卡 #30 补「获得」文本标识（eventNotes），显示层实体
		 * 贴图由 S5 已上板；规则层数值与触发条件零改动。 */
		note(g, "Asia Korps（亚洲军团，卡 #30）标记已获得 [8.8]：可在任意后续回合（含到达当回合）对某战线所有 Offensive +1 DRM 一回合。")
	},
	dunsterforce_choice: function (g) {
		setPending(g, "dunsterforce", "Dunsterforce [卡 #47]：放弃本卡 2 个行动，还是接受 DEFEAT 标记？",
			[{ key: "duns:forfeit", zh: "放弃 2 行动" }, { key: "duns:defeat", zh: "接受 DEFEAT 标记（保留 2 行动）" }])
	},
}
function placeFront(g, id, pos, unit, bv) {
	const f = F(g, id)
	if (f.active) { log(g, "[忽略] " + fz(id) + " 已在场"); return }
	f.active = true; f.pos = pos; f.unit = unit; f.bv = bv; f.reduced = false
	log(g, fz(id) + " 入场：第 " + pos + " 格（" + cellName(id, pos) + "），" + unit + " BV" + bv + " [6.1]")
}

/* ---------------- 事件结算 ---------------- */
function resolveEvent(g) {
	const c = cardOf(g.current)
	if (!c) return
	log(g, "—— " + PHASES.event.zh + "阶段 ——")
	/* [12.10] 强闯海峡延后态：本卡不执行，直接跳过事件 */
	if (g.deferCard) { log(g, "—— 本卡已延后 [12.10]，事件/移动/行动跳过 ——"); return }
	/* #2 / #19：同一卡面同时印有 Advance 行与 Retreat 行（卡面实读 2026-11-10，用户确认），
	 * 两行都按 [4.0].3 Army Movement 执行：Advance 行推进、Retreat 行撤退，不做「选面」。 */
	/* 卡面「全战线 +N」：数据键 drmAll。旧版生成器曾写 drm_all（#3/#45/#46），两种都读，
	 * 否则条件为假会静默跳过（2026-11-12 修 C1/R05）。 */
	const dAll = c.opArg ? (c.opArg.drmAll != null ? c.opArg.drmAll : (c.opArg.drm_all != null ? c.opArg.drm_all : 0)) : 0
	if (dAll) { g.drmAll += dAll; log(g, "本回合所有攻势 " + (dAll > 0 ? "+" : "") + dAll + " DRM [卡 #" + c.no + "]") }
	/* #45 卡面「+1 to all Offensives including Kaiserschlacht」：用户 2026-11-12 裁为「仅当回合」，
	 * 因此本回合稍后的 Kaiserschlacht 阶段也要吃这 +1（#3/#46 无 including 字样，不进 Kaiser）。 */
	if (c.no === 45 && dAll) g.kaiserDrm = dAll
	if (c.opArg && c.opArg.drm) { mergeDrm(g, c.opArg.drm); log(g, "本回合战线 DRM：" + Object.keys(c.opArg.drm).map(function (k) { return fz(k) + (c.opArg.drm[k] > 0 ? "+" : "") + c.opArg.drm[k] }).join("、") + " [卡 #" + c.no + "]") }
	if (c.opArg && c.opArg.no_offensive) { g.noOffensive = c.opArg.no_offensive.slice(); log(g, "本回合禁止对 " + g.noOffensive.map(fz).join("、") + " 发动攻势 [卡 #" + c.no + "]") }
	/* #4：两个行动都必须用于 Caucasus 攻势 */
	if (c.no === 4) { g.onlyOffensive = ["caucasus"]; log(g, "本卡 2 个行动必须全部用于对 Caucasus 的攻势 [卡 #4]") }
	const fn = H[c.op] || H.none
	fn(g, c, c.opArg || {})
	if (c.opArg && c.opArg.also) c.opArg.also.forEach(function (op) { if (H[op]) H[op](g, c, {}) })
	if (c.effect) note(g, "卡面正文：" + c.effect)
	if (c.special) note(g, "卡面注记：" + c.special)
	/* [12.11] 英潜艇：#9 翻开进驻 Kaiserschlacht 盒；#14/#24/Kaiserschlacht（本基线 #45）翻开则除役 */
	if (hasOpt(g, "12.11") && c.no === 9 && !g.subsActive) {
		g.subsActive = true
		log(g, "[12.11] Armenian Volunteer Units（#9）翻开：英潜艇进驻 Kaiserschlacht 盒，每回合 Kaiser 阶段掷骰")
	}
	if (hasOpt(g, "12.11") && g.subsActive && (c.no === 14 || c.no === 24 || c.no === 45)) {
		g.subsActive = false
		log(g, "[12.11] 英潜艇除役（#" + c.no + " 翻开），本规则结束")
	}
}

/* ---------------- Kaiserschlacht 阶段 [9.0] ---------------- */
function kaiserPhase(g) {
	if (hasOpt(g, "12.11") && g.subsActive) {
		/* [12.11] 英潜艇：每回合 Kaiser 阶段掷骰（≥2 无事 / 1 失败 → 玩家选 1 个资源移除） */
		const r = roll(g)
		if (r >= 2) log(g, "英潜艇袭击 [12.11]：掷 " + r + " ≥2 → 无事")
		else {
			const targets = D.THEATERS.filter(function (t) { return (g.resources[t] || 0) > 0 })
			if (g.persiaResource) targets.push("Persia")
			if (!targets.length) log(g, "英潜艇袭击 [12.11]：掷 1 → 失败，但盘上无 Resources 可移除，无效果")
			else {
				log(g, "英潜艇袭击 [12.11]：掷 1 → 失败，须移除 1 个 Resources")
				setPending(g, "sub_remove", "[12.11] 英潜艇战果：移除哪个 Resources？",
					targets.map(function (t) {
						return { key: "subrm:" + t, zh: t === "Persia" ? "Persia Coup 框的资源" : t + " 战区（现有 " + g.resources[t] + "）" }
					}))
				return
			}
		}
	}
	if (!g.kaiser.active) { log(g, "—— " + PHASES.kaiserschlacht.zh + "阶段 —— 未触发，跳过 [9.0]"); return }
	log(g, "—— " + PHASES.kaiserschlacht.zh + "阶段 ——")
	const idx = g.kaiser.results.findIndex(function (r) { return r == null })
	if (idx >= 0) {
		const b = D.KAISER[idx]
		const box = battleResult(g, modifiedBattleRoll(g, "Western", g.kaiserDrm || 0), b.bv,
			"Kaiserschlacht 第 " + (idx + 1) + " 战（" + b.nation + "旗，序号 " + b.seq + "）", "Kaiser", "kaiser" + idx, b.img)
		g.kaiser.results[idx] = box
	} else {
		const r = roll(g)
		const pick = clamp(r, 1, 6) - 1
		const b = D.KAISER[pick]
		const old = g.kaiser.results[pick]
		addBox(g, old, -1)
		dropBoxMarker(g, old, "kaiser" + pick)
		const box = battleResult(g, modifiedBattleRoll(g, "Western", g.kaiserDrm || 0), b.bv,
			"Kaiserschlacht 重打 掷 " + r + " → 第 " + (pick + 1) + " 战（" + b.nation + "旗）", "Kaiser", "kaiser" + pick, b.img)
		g.kaiser.results[pick] = box
	}
	const done = g.kaiser.results.filter(function (r) { return r != null }).length
	if (done === 6 && g.kaiser.results.every(function (r) { return r === "Victories" }) ||
		done === 6 && g.kaiser.results.every(function (r) { return r === "Defeats" })) {
		g.kaiser.active = false
		log(g, "6 战全在同一种结果框，Kaiserschlacht 战役结束 [9.0]")
	}
}

/* ---------------- 国家意志 [10.0] ---------------- */
function nationalWill(g) {
	if (g.state === "game_over") return
	log(g, "—— " + PHASES.will.zh + "阶段 ——")
	const sites = controlledSites(g)
	const will = (g.boxes.Victories || 0) - (g.boxes.Defeats || 0) - sites.length
	g.will = will
	log(g, "国家意志 [10.0] = Victories " + (g.boxes.Victories || 0) + " − Defeats " + (g.boxes.Defeats || 0) +
		" − 协约国控制战略要地 " + sites.length + (sites.length ? "（" + sites.map(function (s) { return s.name }).join("、") + "）" : "") +
		" = " + will)
	if (will < D.WILL.collapseBelow) {
		/* [10.1.3]/[11.1.3]：国家意志 < −3 直接判 Crushing Defeat（惨败），
		 * 不走 [11.1.2] 的「未翻卡 − 意志」差值表（那张表只用于君士坦丁堡陷落）。
		 * R11（会话3）：此前 final 缺 level / 判定阈值，前端 levelTable 取不到 score
		 * → 表头显示「= —」且无命中行；这里补齐字段，并给 final.rule 让前端区分两种战败。 */
		const crush = D.FINAL.defeatByCards.filter(function (r) { return r.en === "Crushing Defeat" })[0]
		const lvl = crush ? crush.zh : levelOf(D.FINAL.defeatByCards, Infinity)
		g.final = { kind: "defeat", reason: "国家意志崩溃 [10.0]/[11.1.3]",
			will: will, threshold: D.WILL.collapseBelow, level: lvl, rule: "will" }
		log(g, "国家意志 " + will + " < " + D.WILL.collapseBelow + " [10.1.3] → " + lvl)
		finish(g, "失败", lvl + "（国家意志崩溃 " + will + " < " +
			D.WILL.collapseBelow + " [11.1.3]）", "will")
	}
}

/* ---------------- 行动阶段 ---------------- */
function easternVictories(g) {
	return g.battles.filter(function (b) { return b.theater === "Eastern" && b.box === "Victories" }).length
}
function kaiserVictories(g) {
	return g.kaiser.results.filter(function (r) { return r === "Victories" }).length
}
/* 攻势预览：只读，给 UI 显示「BV / DRM 来源 / 需要掷几点」。不参与结算。 */
function offensivePlan(g, id) {
	const f = F(g, id)
	if (!f) return null
	const parts = []
	if (g.drmAll) parts.push("卡面全战线 " + (g.drmAll > 0 ? "+" : "") + g.drmAll)
	if (g.drm[id]) parts.push("本卡该战线 " + (g.drm[id] > 0 ? "+" : "") + g.drm[id])
	if (g.asiaKorpsFront === id) parts.push("亚洲军团 +1 [8.8]")
	if (hasOpt(g, "12.3") && g.markers.intel === "Turkey" && f.pos === 1) parts.push("东方情报局 +1 [12.3]")
	if (g.markers.warWeariness) parts.push("（离屏战斗才 −1，攻势不受影响）")
	const drm = offensiveDrm(g, id)
	return { drm: drm, bv: f.bv, need: Math.max(2, f.bv - drm + 1), parts: parts }
}
function offensiveDrm(g, id) {
	let d = g.drmAll + (g.drm[id] || 0)
	if (g.asiaKorpsFront === id) d += 1
	/* 2026-11-18 修订：规则书 [12.3] 明文「+1 DRM (not +2)」；[8.5] 的 +2 是政变加成。
	 * 原 N-11 补漏把政变 +2 外推到攻势属过度解读，已收回：未启用 12.3 时攻势无此加成。 */
	if (hasOpt(g, "12.3") && g.markers.intel === "Turkey" && F(g, id) && F(g, id).pos === 1) d += 1
	return d
}
/* [8.7] / [12.4] 2026-11-30：预备行动（Reserve Action）与普通行动分池。
 * 总参行动产出的是 reserveAp，不再并入 ap；用预备行动发动的攻势豁免 [12.4] 阿拉伯佯攻
 * （规则书原文：「German Staff Operations are not limited in this manner.」），
 * 但仍受当前事件卡限制（[8.7]：「subject to any and all restrictions on the Current Event card」）。
 * useReserve=true 表示本次攻势由预备行动支付。 */
function doOffensive(g, id, useReserve) {
	if (!FRONT[id]) { log(g, "[忽略] 未知战线 " + id); return }
	if (!isActive(g, id)) { log(g, "[忽略] " + fz(id) + " 未入场"); return }
	if (g.noOffensive.indexOf(id) >= 0) { log(g, "[忽略] 本回合禁止对 " + fz(id) + " 发动攻势 [卡面限制]"); return }
	if (g.onlyOffensive && g.onlyOffensive.indexOf(id) < 0) { log(g, "[忽略] 本卡行动只能用于 " + g.onlyOffensive.map(fz).join("、") + " [卡 #4]"); return }
	/* [12.4] Arab Feints：阿拉伯军 ≤3 格时，须先攻阿拉伯军才能攻西奈。
	 * 仅普通行动受限；预备行动（German Staff Operation）明文豁免。 */
	if (!useReserve && hasOpt(g, "12.4") && id === "sinai" && isActive(g, "arab") && F(g, "arab").pos <= 3 && !g.offenseTakenArab) {
		log(g, "[忽略] [12.4] 阿拉伯佯攻：阿拉伯军在第 3 格或更低，须先对阿拉伯军发动一次攻势才能攻西奈（可用「预备攻势」豁免）")
		return
	}
	if (useReserve) {
		if ((g.reserveAp || 0) < 1) { log(g, "[忽略] 预备行动不足 [8.7]"); return }
		g.reserveAp -= 1
	} else {
		if (g.ap < 1) { log(g, "[忽略] 行动点不足"); return }
		g.ap -= 1
	}
	if (id === "arab") g.offenseTakenArab = true
	/* [12.8] 凯末尔 / [12.13] 拆炮台：一次性 +1 DRM，攻势结算时消耗 */
	let extraNote = ""
	if (g.kemalArmed === id) {
		g.kemalUses += 1
		g.kemalArmed = null
		g.drm[id] = (g.drm[id] || 0) + 1
		extraNote += "；凯末尔 +1（第 " + g.kemalUses + "/3 次）"
	}
	if (g.cannibalArmed) {
		g.cannibalArmed = false
		g.drm[id] = (g.drm[id] || 0) + 1
		extraNote += "；拆炮台 +1"
	}
	const raw = roll(g)
	let v = raw + offensiveDrm(g, id)
	if (raw === 1) v = 0
	if (raw === 6) v = 99
	const f = F(g, id)
	const ok = v > f.bv
	log(g, "攻势 " + fz(id) + (useReserve ? "（预备行动 [8.7]" + (hasOpt(g, "12.4") ? "，[12.4] 豁免" : "") + "）" : "") + " [8.2]：掷 " + raw + (offensiveDrm(g, id) ? "（" + (offensiveDrm(g, id) > 0 ? "+" : "") + offensiveDrm(g, id) + "）" : "") +
		" = " + (v === 0 ? "自然 1 必败" : v === 99 ? "自然 6 必胜" : v) +
		(v === 0 || v === 99 ? "" : (v > f.bv ? " > BV" : " ≤ BV") + f.bv) +
		" → " + (ok ? "成功" : "失败") + extraNote)
	if (ok) retreatOne(g, id, true)
}
function doResources(g, t) {
	/* [12.7] Persia Coup 框：上限 1、不影响政变判定 */
	if (t === "Persia") {
		if (!hasOpt(g, "12.7")) { log(g, "[忽略] Persia 干预未启用 [12.7]"); return }
		if (g.ap < 2) { log(g, "[忽略] 调配资源需 2 行动 [8.4]"); return }
		if (g.persiaResource) { log(g, "[忽略] Persia 框已有 1 个资源（上限 1）[12.7]"); return }
		g.ap -= 2
		g.persiaResource = 1
		g.persiaSpent = false
		log(g, "Persia Coup 框放置 1 个 Resources（干预检定重新可用）[12.7]")
		return
	}
	if (D.THEATERS.indexOf(t) < 0) { log(g, "[忽略] 未知离屏战区 " + t); return }
	if (g.ap < 2) { log(g, "[忽略] 调配资源需 2 行动 [8.4]"); return }
	if ((g.resources[t] || 0) >= 2) { log(g, "[忽略] " + t + " 框已有 2 个资源标记 [8.4]"); return }
	g.ap -= 2; g.resources[t] = (g.resources[t] || 0) + 1
	log(g, t + " 战区放置 1 个 Resources 标记（共 " + g.resources[t] + "）[8.4]")
}
function doIntelligence(g, box) {
	if (D.COUP_BOXES.indexOf(box) < 0) { log(g, "[忽略] 未知情报局框 " + box); return }
	if (!g.markers.intel) { log(g, "[忽略] 尚未获得情报局标记（卡 #1）[8.5]"); return }
	/* [8.5]「from which it can again be redeployed at the cost of another two Actions on a future turn」
	 * → 从外国框再转移须等后续回合（用户 2026-11-12 裁决「禁掉」） */
	if (g.markers.intel !== "Turkey" && g.intelTurn === g.turn) {
		log(g, "[忽略] 情报局本回合已转移过，从外国框再转移须等后续回合 [8.5]")
		return
	}
	const cost = g.markers.intel === "Turkey" ? 1 : 2
	if (g.ap < cost) { log(g, "[忽略] 需要 " + cost + " 行动 [8.5]"); return }
	if (g.markers.intel === box) { log(g, "[忽略] 标记已在该框"); return }
	g.ap -= cost
	const from = g.markers.intel
	g.markers.intel = box
	g.intelTurn = g.turn
	log(g, "情报局从 " + from + " 移到 " + box + " 框，花 " + cost + " 行动 [8.5]")
}
function narrowsPlaceable(g) {
	/* [8.6]：U 艇后 / 首次尝试后不可再放；[12.10] 两次尝试之间恢复放置 */
	if (g.markers.uboats) return false
	if (g.narrows.resolved) return false
	const at = g.narrows.attempts || 0
	if (at === 0) return true
	return hasOpt(g, "12.10") && at === 1
}
function doNarrows(g, kind) {
	/* kind 形如 "Minefield:Mine1" / "Gun:Dardanos"（旧存档兼容裸 "Minefield"/"Gun"） */
	if (!narrowsPlaceable(g)) { log(g, "[忽略] U-boats 已出现或英军已尝试强闯，不可再放防御 [8.6" + (hasOpt(g, "12.10") ? "；12.10 仅限两次尝试之间" : "") + "]"); return }
	const parts = String(kind || "").split(":")
	const kindName = parts[0]
	let slotKey = parts[1]
	if (kindName !== "Minefield" && kindName !== "Gun") { log(g, "[忽略] 未知防御类型"); return }
	let slots = NAR.slots.filter(function (s) { return s.kind === kindName })
	if (slotKey) slots = slots.filter(function (s) { return s.key === slotKey })
	const slot = slots.filter(function (s) { return !g.narrows.placed[s.key] })[0]
	if (!slot) {
		log(g, "[忽略] " + kindName + " 放置槽已满或该槽被占用（容量 " + NAR.capacity[kindName] + "）[8.6]")
		return
	}
	if (g.ap < 1) { log(g, "[忽略] 行动点不足"); return }
	g.ap -= 1
	g.narrows.placed[slot.key] = 1
	log(g, "Narrows 放置 1 个 " + kindName + "（BV" + slot.bv + "）→ " + slot.name + " [8.6]")
}
function doGermanStaff(g, t) {
	if (D.THEATERS.indexOf(t) < 0 || !(g.resources[t] > 0)) { log(g, "[忽略] " + t + " 框没有可清算的 Resources"); return }
	g.resources[t] -= 1; g.reserveAp = (g.reserveAp || 0) + 1
	log(g, "德军总参行动 [8.7]：清算 " + t + " 框 1 个 Resources，获得 1 个预备行动（预备=" + g.reserveAp + "，普通 AP=" + g.ap + "）")
}
function doAsiaKorps(g, id) {
	if (!g.markers.asiaKorps) { log(g, "[忽略] 尚未获得 Asia Korps 标记"); return }
	if (g.asiaKorpsUsed) { log(g, "[忽略] 本局已用过 Asia Korps [8.8]"); return }
	if (!FRONT[id]) { log(g, "[忽略] 未知战线"); return }
	g.asiaKorpsFront = id; g.asiaKorpsUsed = true
	log(g, "Asia Korps 指定 " + fz(id) + "，本回合对其所有攻势 +1 DRM [8.8]")
	note(g, "Asia Korps 标记发生：指定 " + fz(id) + "，本回合对其所有 Offensive +1 DRM 一回合 [8.8]。")
}
function doKemal(g, id) {
	/* [12.8] Mustafa Kemal：3 次/局；撤离前仅加里波利，撤离后仅西奈/阿拉伯 */
	if (!hasOpt(g, "12.8")) return
	if (g.kemalUses >= 3) { log(g, "[忽略] 凯末尔 3 次已用完 [12.8]"); return }
	if (g.kemalArmed) { log(g, "[忽略] 凯末尔已待命于 " + fz(g.kemalArmed)); return }
	const legal = g.gallipoliEvacuated ? ["sinai", "arab"] : ["gallipoli"]
	if (legal.indexOf(id) < 0) {
		log(g, "[忽略] [12.8] 历史限制：" + (g.gallipoliEvacuated ? "撤离后仅限西奈/阿拉伯" : "加里波利撤离前仅限加里波利战线"))
		return
	}
	if (!isActive(g, id) || g.noOffensive.indexOf(id) >= 0 ||
		(g.onlyOffensive && g.onlyOffensive.indexOf(id) < 0)) { log(g, "[忽略] " + fz(id) + " 本回合不是合法攻势目标"); return }
	g.kemalArmed = id
	log(g, "[12.8] 凯末尔待命：对 " + fz(id) + " 的下一次攻势 +1 DRM（发动时消耗，第 " + (g.kemalUses + 1) + "/3 次）")
}
function doCannibalize(g, slotKey) {
	/* [12.13] 永久移除 1 个已放置炮台 → 下一次攻势 +1 DRM */
	if (!hasOpt(g, "12.13")) return
	const slot = NAR.slots.filter(function (s) { return s.kind === "Gun" && s.key === slotKey })[0]
	if (!slot) { log(g, "[忽略] 未知炮台槽 " + slotKey); return }
	if (!g.narrows.placed[slotKey]) { log(g, "[忽略] " + slot.name + " 槽没有已放置的炮台 [12.13]"); return }
	g.narrows.placed[slotKey] = 0
	g.cannibalArmed = true
	log(g, "[12.13] 拆除 " + slot.name + " 炮台（永久移除）→ 下一次攻势 +1 DRM")
}
function doSubNets(g) {
	/* [12.11] 花 2 行动布设防潜网 → 英潜艇除役 */
	if (!hasOpt(g, "12.11") || !g.subsActive) return
	if (g.ap < 2) { log(g, "[忽略] 布设防潜网需 2 行动 [12.11]"); return }
	g.ap -= 2
	g.subsActive = false
	log(g, "[12.11] 防潜网布设完成（花 2 行动），英潜艇移出游戏")
}
function doRebuildSeddulbahir(g) {
	/* [12.10] 加里波利撤离后花 1 行动重建 Seddulbahir */
	if (!hasOpt(g, "12.10")) return
	if (!g.markers.seddulbahirDestroyed) { log(g, "[忽略] Seddulbahir 未被摧毁"); return }
	if (!g.gallipoliEvacuated) { log(g, "[忽略] [12.10] Seddulbahir 重建需在加里波利撤离（#24）之后"); return }
	if (g.ap < 1) { log(g, "[忽略] 行动点不足"); return }
	g.ap -= 1
	g.markers.seddulbahirDestroyed = false
	log(g, "[12.10] Seddulbahir 炮台重建（花 1 行动，清除 Destroyed 标记）")
}
function doLeninReduce(g) {
	/* [12.5] 列宁调兵·降级：Mid-Day 已洗入 + 2 次总参（≥1 东线）+ 东线 ≥2 场胜 */
	if (!hasOpt(g, "12.5")) return
	const f = F(g, "caucasus")
	if (!isActive(g, "caucasus")) { log(g, "[忽略] Caucasus 不在盘上 [12.5]"); return }
	if (f.reduced) { log(g, "[忽略] Caucasus 已是临时政府面 [12.5]"); return }
	if (!g.unlocked["Mid-Day"]) { log(g, "[忽略] [12.5] 需 Mid-Day 卡堆已洗入"); return }
	if (easternVictories(g) < 2) { log(g, "[忽略] [12.5] 需东线 ≥2 场在 Victories 框（现 " + easternVictories(g) + "）"); return }
	if (!(g.resources.Eastern > 0)) { log(g, "[忽略] [12.5] 需东线 1 个 Resources 做总参"); return }
	const others = D.THEATERS.filter(function (t) { return t !== "Eastern" && (g.resources[t] || 0) > 0 })
	if (!others.length) { log(g, "[忽略] [12.5] 需再清算 1 个其他战区 Resources（不足）"); return }
	g.resources.Eastern -= 1
	if (others.length === 1) {
		g.resources[others[0]] -= 1
		g.markers.leninReduced = true
		f.reduced = true
		f.bv = Math.max(1, f.bv - 1)
		log(g, "[12.5] 列宁调兵·降级：清算 Eastern + " + others[0] + " 各 1 个 Resources；Caucasus 翻临时政府面（BV " + f.bv + "）")
	} else {
		setPending(g, "lenin_other", "[12.5] 列宁调兵·降级：第 2 次总参清算哪个战区的 Resources？（东线已扣）",
			others.map(function (t) { return { key: "lspend:" + t, zh: t + " 战区（现有 " + g.resources[t] + "）" } }))
	}
}
function doLeninRemove(g) {
	/* [12.5] 列宁调兵·撤离：Dusk 已洗入 + 1 次东线总参 + 东线 ≥3 或 Kaiser ≥2 场胜（不可混计） */
	if (!hasOpt(g, "12.5")) return
	const f = F(g, "caucasus")
	if (!isActive(g, "caucasus") || !f.reduced) { log(g, "[忽略] [12.5] 需 Caucasus 已在临时政府面"); return }
	if (!g.unlocked.Dusk) { log(g, "[忽略] [12.5] 需 Dusk 卡堆已洗入"); return }
	const ev = easternVictories(g), kv = kaiserVictories(g)
	if (ev < 3 && kv < 2) { log(g, "[忽略] [12.5] 需东线 ≥3 或 Kaiserschlacht ≥2 场在 Victories（现 东" + ev + "/凯" + kv + "，不可混计）"); return }
	if (!(g.resources.Eastern > 0)) { log(g, "[忽略] [12.5] 需东线 1 个 Resources 做总参"); return }
	g.resources.Eastern -= 1
	f.active = false
	g.caucasusOutByRevolution = true
	log(g, "[12.5] 列宁调兵·撤离：清算东线 1 个 Resources；Caucasus 移出地图（终局 +2 VP [11.2]，可经 #35 重返撤销）")
}

/* ---------------- 阶段推进 ---------------- */
function nextPhase(g) {
	if (g.state === "game_over") return
	if (g.pending) { log(g, "[忽略] 请先完成待决"); return }
	/* [12.10] 首次强闯失败 → 立即结束该回合 */
	if (g.endTurnNow) {
		g.endTurnNow = false
		log(g, "[12.10] 本回合立即结束")
		nextTurn(g)
		return
	}
	switch (g.phase) {
		case "headline":
			g.phase = "event"; resolveEvent(g); break
		case "event":
			g.phase = "movement"; armyMovement(g); break
		case "movement":
			g.phase = "action"; g.ap = g.actionsTotal
			log(g, "—— " + PHASES.action.zh + "阶段 —— 获得 " + g.ap + " 个行动 [8.0]")
			/* #22：放弃 2 行动换 Gaza/Beersheba 要塞（要求西奈 4 格仍由土耳其控制 [7.4]） */
			if (g.fortChoice) {
				if (g.ap < 2) log(g, "[忽略] 行动点不足 2，无法放置要塞 [卡 #22]")
				else if (isActive(g, "sinai") && F(g, "sinai").pos <= 4) log(g, "[忽略] 西奈 4 格已非土耳其控制，不能放要塞 [7.4 / #22]")
				else { g.ap -= 2; g.markers.fortification = 1; log(g, "放弃本卡 2 行动，在西奈 4 格放置 Gaza/Beersheba 要塞 [7.4 / #22]") }
			}
			/* #47：放弃 2 行动 或 接受 DEFEAT 标记（卡面 OR 结构：受标记分支不清零行动） */
			if (g.dunsChoice === "duns:forfeit") { g.ap = 0; log(g, "放弃本卡 2 行动 [卡 #47]") }
			else if (g.dunsChoice === "duns:defeat") { addBox(g, "Defeats", 1); putBoxMarker(g, "Defeats", "art/os/units/marker-dunsterforce-defeat.png", "Dunsterforce DEFEAT [卡 #47]", "duns"); log(g, "接受 Dunsterforce DEFEAT 标记，Defeats +1（保留 2 行动）[卡 #47]") }
			g.fortChoice = null; g.dunsChoice = null
			break
		case "action":
			g.phase = "kaiserschlacht"; kaiserPhase(g); break
		case "kaiserschlacht":
			g.phase = "will"; nationalWill(g); break
		case "will":
			nextTurn(g); break
		default:
			log(g, "[未实现] 阶段 " + g.phase)
	}
}

/* ---------------- view.actions（必须是对象） ---------------- */
function viewActions(g) {
	if (g.state === "game_over") return canUndo(g) ? { undo: 1 } : null
	if (g.pending) {
		const keys = g.pending.options.filter(function (o) { return !o.disabled }).map(function (o) { return o.key })
		const p = keys.length ? { resolve_choice: keys } : {}
		if (canUndo(g)) p.undo = 1
		return Object.keys(p).length ? p : null
	}
	const a = { next_phase: 1, concede: 1 }
	if (canUndo(g)) a.undo = 1
	if (g.phase === "action") {
		const live = D.FRONTS.filter(function (f) { return isActive(g, f.id) }).map(function (f) { return f.id })
		const legal = g.onlyOffensive
			? live.filter(function (id) { return g.onlyOffensive.indexOf(id) >= 0 })
			: live.filter(function (id) { return g.noOffensive.indexOf(id) < 0 })
		/* [12.4]：普通攻势不含「须先攻阿拉伯」的西奈；预备行动明文豁免，单独给动作 */
		const arabBlocksSinai = hasOpt(g, "12.4") && isActive(g, "arab") && F(g, "arab").pos <= 3 && !g.offenseTakenArab
		const legalNormal = arabBlocksSinai ? legal.filter(function (id) { return id !== "sinai" }) : legal
		if (g.ap >= 1 && legalNormal.length) a.offensive = legalNormal
		if ((g.reserveAp || 0) >= 1 && legal.length) a.offensive_reserve = legal
		const th = D.THEATERS.filter(function (t) { return (g.resources[t] || 0) < 2 })
		if (g.ap >= 2 && th.length) a.resources = th
		if (hasOpt(g, "12.7") && g.ap >= 2 && !g.persiaResource) {
			a.resources = (a.resources || []).concat(["Persia"])
		}
		const intelLocked = g.markers.intel !== "Turkey" && g.intelTurn === g.turn
		if (g.markers.intel && !intelLocked && g.ap >= (g.markers.intel === "Turkey" ? 1 : 2)) {
			const bx = D.COUP_BOXES.filter(function (b) { return b !== g.markers.intel })
			if (bx.length) a.intelligence = bx
		}
		if (g.ap >= 1 && narrowsPlaceable(g)) {
			const args = []
			NAR.slots.forEach(function (s) { if (!g.narrows.placed[s.key]) args.push(s.kind + ":" + s.key) })
			if (args.length) a.narrows = args
		}
		const st = D.THEATERS.filter(function (t) { return (g.resources[t] || 0) > 0 })
		if (st.length) a.german_staff = st
		if (g.markers.asiaKorps && !g.asiaKorpsUsed && live.length) a.asia_korps = live
		/* [12.8] 凯末尔 */
		if (hasOpt(g, "12.8") && g.kemalUses < 3 && !g.kemalArmed) {
			const legalK = (g.gallipoliEvacuated ? ["sinai", "arab"] : ["gallipoli"])
				.filter(function (id) { return legal.indexOf(id) >= 0 })
			if (legalK.length) a.kemal = legalK
		}
		/* [12.13] 拆炮台 */
		if (hasOpt(g, "12.13")) {
			const guns = NAR.slots.filter(function (s) { return s.kind === "Gun" && g.narrows.placed[s.key] }).map(function (s) { return s.key })
			if (guns.length) a.cannibalize = guns
		}
		/* [12.10] 重建 Seddulbahir */
		if (hasOpt(g, "12.10") && g.markers.seddulbahirDestroyed && g.gallipoliEvacuated && g.ap >= 1) {
			a.rebuild_seddulbahir = 1
		}
		/* [12.11] 防潜网 */
		if (hasOpt(g, "12.11") && g.subsActive && g.ap >= 2) a.sub_nets = 1
		/* [12.5] 列宁调兵 */
		if (hasOpt(g, "12.5")) {
			const f = F(g, "caucasus")
			if (isActive(g, "caucasus") && !f.reduced && g.unlocked["Mid-Day"] && easternVictories(g) >= 2 &&
				(g.resources.Eastern > 0) && D.THEATERS.some(function (t) { return t !== "Eastern" && (g.resources[t] || 0) > 0 })) {
				a.lenin_reduce = 1
			}
			if (isActive(g, "caucasus") && f.reduced && g.unlocked.Dusk && (easternVictories(g) >= 3 || kaiserVictories(g) >= 2) &&
				(g.resources.Eastern > 0)) {
				a.lenin_remove = 1
			}
		}
	}
	return a
}

/* ---------------- 对外接口 ---------------- */
E.scenarios = [SC]
E.scenario_list = [{ id: SC, zh: D.SCENARIO.zh, name: D.SCENARIO.zh }]
E.default_scenario = SC
E.is_random_scenario = function () { return false }
E.roles = function () { return [ROLE] }

E.setup = function (seed, scenario, options) {
	const o = Object.assign({}, options || {})
	/* 可选规则开关：创建页 opt 字段，支持 "12.1,12.5"（表单字符串）与数组两种形态 */
	const optIds = Array.isArray(o.opt) ? o.opt
		: (typeof o.opt === "string" && o.opt.trim()) ? o.opt.trim().split(/[\s,;]+/)
		: []
	const g = {
		seed: (seed === undefined ? 1 : seed) >>> 0,
		rng: ((seed === undefined ? 1 : seed) >>> 0) || 1,
		rngVer: 2,
		scenario: SC, options: o, roles: [ROLE],
		opts: optIds.filter(function (x) { return D.OPTIONAL.some(function (r) { return r.id === x }) }),
		log: [], undo: [], state: "turn", active: ROLE,
		turn: 1, phase: "headline",
		pools: {}, unlocked: {}, deck: [], discard: [], current: null,
		ap: 0, reserveAp: 0, actionsTotal: 0, drmAll: 0, kaiserDrm: 0, drm: {}, noOffensive: [],
		advList: [], retList: [], onlyOffensive: null,
		eventNotes: [], movedThisPhase: false,
		moveQueue: null, moveHold: null,
		fronts: {}, markers: {
			intel: null, uboats: false, pipeline: false, fortification: 0,
			minefieldFreeUsed: false, yildirim: 0, asiaKorps: false, coup: {}, coupOut: {},
			warWeariness: false, seddulbahirDestroyed: false, leninReduced: false,
		},
		yildirimUsed: false, yildirimTarget: null, asiaKorpsFront: null, asiaKorpsUsed: false,
		kemalUses: 0, kemalArmed: null, cannibalArmed: false,
		resources: { Western: 0, Eastern: 0, Naval: 0 },
		persiaResource: 0, persiaSpent: false, persiaCoupVictory: false,
		battles: [],
		boxMarkers: [],
		unitChanges: [],
		drawn: [],
		narrows: { placed: {}, fortitude: null, resolved: false, attempts: 0 },
		freeResQueue: [], deferCard: false, endTurnNow: false,
		flankUsed: false, gallipoliEvacuated: false, tafilahJustTaken: false, offenseTakenArab: false,
		boxes: { Victories: 0, Defeats: 0, Stalemates: 0 },
		will: 0, sites: [], kaiser: { active: false, results: [null, null, null, null, null, null] },
		caucasusOutByRevolution: false, narrowsRepelled: false,
		pending: null, final: null, result: null, victory: "",
	}
	NAR.slots.forEach(function (s) { g.narrows.placed[s.key] = 0 })
	D.FRONTS.forEach(function (f) {
		g.fronts[f.id] = {
			active: f.initialActive, pos: f.initialPos, bv: f.bv,
			unit: f.unit, reduced: false,
		}
	})
	/* [12.12] Basra Landing：美索开局不入盘 */
	if (hasOpt(g, "12.12")) g.fronts.mesopotamia.active = false
	D.EPOCHS.forEach(function (ep) { g.pools[ep] = poolOf(ep); g.unlocked[ep] = (ep === "Morning") })
	/* [12.2] The Historical Game：全部卡按编号顺序 */
	if (hasOpt(g, "12.2")) {
		g.deck = D.CARDS.map(function (c) { return c.no }).sort(function (a, b) { return a - b })
		D.EPOCHS.forEach(function (ep) { g.unlocked[ep] = true; g.pools[ep] = [] })
		log(g, "[12.2] 历史局：全部 48 张卡按编号顺序 #1→#48 打出")
	} else {
		g.deck = shuffle(g, g.pools.Morning.slice())
		g.pools.Morning = []
	}
	if (g.opts.length) log(g, "可选规则：" + g.opts.join("、") + " [12.0]")
	log(g, "======== 奥斯曼的日落 · 开局（" + D.VERSION_POLICY.baseline + "）========")
	log(g, "Morning 13 张洗为抽牌堆；Mid-Day / Dusk 备用 [3.0]/[5.0]")
	log(g, "初始入场：Sinai 6 / Mesopotamia 5 / Caucasus 5；Gallipoli / Salonika / Arab 备用 [3.0]")
	log(g, "—— " + PHASES.headline.zh + "阶段 ——")
	drawCard(g)
	return g
}

E.action = function (state, player, verb, arg) {
	const g = state
	normalizeState(g)
	if (verb === "undo") { doUndo(g); return g }
	if (g.state === "game_over") return g
	if (player !== g.active && player !== "Observer") { log(g, "[忽略] " + player + " 不是当前行动者"); return g }
	if (typeof arg === "string" && /^\d+$/.test(arg)) arg = Number(arg)
	const A = viewActions(g) || {}
	if (!(verb in A)) { log(g, "[忽略] 当前不可执行 " + verb); return g }
	if (Array.isArray(A[verb]) && A[verb].indexOf(arg) < 0) { log(g, "[忽略] " + verb + " 参数 " + arg + " 不在可选项内"); return g }
	pushUndo(g)
	switch (verb) {
		case "resolve_choice": resolveChoice(g, String(arg || "")); break
		case "next_phase": nextPhase(g); break
		case "offensive": doOffensive(g, String(arg || ""), false); break
		case "offensive_reserve": doOffensive(g, String(arg || ""), true); break
		case "resources": doResources(g, String(arg || "")); break
		case "intelligence": doIntelligence(g, String(arg || "")); break
		case "narrows": doNarrows(g, String(arg || "")); break
		case "german_staff": doGermanStaff(g, String(arg || "")); break
		case "asia_korps": doAsiaKorps(g, String(arg || "")); break
		case "kemal": doKemal(g, String(arg || "")); break
		case "cannibalize": doCannibalize(g, String(arg || "")); break
		case "sub_nets": doSubNets(g); break
		case "rebuild_seddulbahir": doRebuildSeddulbahir(g); break
		case "lenin_reduce": doLeninReduce(g); break
		case "lenin_remove": doLeninRemove(g); break
		case "concede": finish(g, "失败", "玩家投降", "concede"); break
		default: log(g, "[未实现] 动作 " + verb)
	}
	return g
}

E.view = function (g, player) {
	normalizeState(g)
	const c = cardOf(g.current)
	const fronts = D.FRONTS.map(function (f) {
		const st = g.fronts[f.id]
		const cell = f.cells.filter(function (x) { return x.pos === st.pos })[0] || null
		const zero = f.cells.filter(function (x) { return x.pos === 0 })[0] || null
		/* 优先本回合记录；旧存档没有 unitChanges 时，用「当前面 ≠ 初始面」兜底，
		 * 保证 #17/#33/#16 的换将/翻面在版图上一眼可见。 */
		let chg = (g.unitChanges || []).filter(function (x) { return x.front === f.id && x.turn === g.turn }).slice(-1)[0] || null
		if (!chg && st.unit !== f.unit) chg = { from: f.unit, to: st.unit, bv: st.bv }
		return {
			id: f.id, zh: f.zh, en: f.en, zhPending: f.zhPending,
			active: st.active, pos: st.pos, max: f.max, bv: st.bv, unit: st.unit,
			reduced: st.reduced, img: f.img, color: f.color,
			cell: cell ? cell.name : "—", x: cell ? cell.x : null, y: cell ? cell.y : null,
			conf: cell ? cell.conf : null,
			fallen: !!st.fallen, zeroCell: zero,
			piece: f.piece || D.SIZES.piece,
			unitChange: chg ? { from: UNIT_ZH[chg.from] || chg.from, to: UNIT_ZH[chg.to] || chg.to, bv: chg.bv } : null,
			cells: f.cells,
		}
	})
	const sites = controlledSites(g)
	return {
		state: g.state, active: g.active, scenario: SC,
		phase: g.phase, phaseZh: (PHASES[g.phase] || {}).zh || g.phase,
		phaseRef: (PHASES[g.phase] || {}).ref || "",
		turn: g.turn, ap: g.ap, reserveAp: g.reserveAp || 0, actionsTotal: g.actionsTotal,
		card: c ? {
			id: c.no, no: c.no, title: c.title, zh_name: c.zh_name, epoch: c.epoch, img: c.img,
			actions: c.actions, actionsRaw: c.actionsRaw,
			effect: c.effect, special: c.special,
			effect_zh: c.effect_zh || "", special_zh: c.special_zh || "", effect_zh_src: c.effect_zh_src || "",
			flavor: c.flavor, flavor_zh: c.flavor_zh,
			adv: c.adv, retreat: c.retreat, op: c.op,
		} : null,
		fronts: fronts, sites: sites,
		drmAll: g.drmAll, drm: Object.assign({}, g.drm), noOffensive: g.noOffensive.slice(),
		offensivePreview: (function () {
			const o = {}
			if (g.phase !== "action") return o
			D.FRONTS.forEach(function (f) {
				if (!g.fronts[f.id].active) return
				const p = offensivePlan(g, f.id)
				if (p) o[f.id] = p
			})
			return o
		})(),
		drawn: (g.drawn && g.drawn.length ? g.drawn : g.discard).slice(-12),
		onlyOffensive: g.onlyOffensive ? g.onlyOffensive.slice() : null,
		advList: g.advList.slice(), retList: g.retList.slice(),
		markers: Object.assign({}, g.markers),
		resources: Object.assign({}, g.resources),
		persiaResource: g.persiaResource, persiaCoupVictory: g.persiaCoupVictory,
		opts: g.opts.slice(), optionalDefs: D.OPTIONAL,
		subsActive: !!g.subsActive, gallipoliEvacuated: !!g.gallipoliEvacuated,
		kemal: { uses: g.kemalUses, armed: g.kemalArmed },
		narrows: Object.assign({}, g.narrows, { placed: Object.assign({}, g.narrows.placed) }),
		boxes: Object.assign({}, g.boxes),
		boxMarkers: (g.boxMarkers || []).map(function (m) { return { box: m.box, img: m.img, name: m.name, src: m.src, turn: m.turn } }),
		battles: (g.battles || []).map(function (b) { return { key: b.key, name: b.name, box: b.box, theater: b.theater, turn: b.turn } }),
		will: g.will, kaiser: { active: g.kaiser.active, results: g.kaiser.results.slice() },
		narrowsRepelled: g.narrowsRepelled, caucasusOutByRevolution: g.caucasusOutByRevolution,
		flankUsed: !!g.flankUsed,
		deck: { remaining: g.deck.length, discard: g.discard.length,
			unlocked: Object.assign({}, g.unlocked),
			poolSizes: D.EPOCHS.reduce(function (o, e) { o[e] = (g.pools[e] || []).length; return o }, {}) },
		discardCards: g.discard.slice(),
		eventNotes: g.eventNotes.slice(),
		notes: D.NOTES, versionPolicy: D.VERSION_POLICY,
		board: D.BOARD, map: D.MAP, phases: D.PHASES, siteDefs: D.SITES,
		kaiserDefs: D.KAISER, narrowsDefs: D.NARROWS, markersDefs: MK,
		pending: g.pending ? { kind: g.pending.kind, prompt: g.pending.prompt,
			options: g.pending.options.map(function (o) { return { key: o.key, zh: o.zh, disabled: !!o.disabled } }) } : null,
		log: g.log,
		prompt: g.state === "game_over" ? (g.result + " · " + g.victory)
			: (g.pending ? g.pending.prompt : ((PHASES[g.phase] || {}).zh || "") + "阶段"),
		actions: viewActions(g),
		undo: canUndo(g), result: g.result, victory: g.victory, final: g.final,
	}
}

E.finish = function (g, result, message, kind) { return finish(g, result, message, kind) }
E.query = function () { return null }
E.static_view = { board: D.BOARD, meta: D.SCENARIO, notes: D.NOTES }
E.dont_snap = function () { return false }
E.__data = D
E.__debug = { hasOpt: hasOpt, easternVictories: easternVictories, kaiserVictories: kaiserVictories,
	forcingNarrows: function (g) { H.forcing_narrows(g) } }

return E
})
