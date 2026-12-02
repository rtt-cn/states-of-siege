"use strict"
/* ============================================================================
 * 残酷的必要性 · 前端分派层 0.12.25（第六剧本）
 *
 * 排在 he-play.js 之后加载，链式覆盖 window.on_init / on_update / on_log：
 *   - 非 CN 剧本原样回落 PREV；
 *   - CN 剧本先跑平台共用 PREV.init（try/catch，总纲 §3.10 61 / H14），再建本剧版图。
 *
 * 版图：唯一权威源 art/cn/board.png（680×588 底图，放大铺 #map）。6 要塞中心、
 *   Zeal 格心、政治轨表 cols_x/rows_y、成就展示区 box 来自 board_coords.json（实测/推定）；
 *   4 军区域格无逐格坐标，按 regions_v2 的区心落位。无印刷坐标的算子仍不上图，
 *   一律进状态面板/陈列层（不臆造）。
 *   卡面 0.12.44 起为「实体卡式」文本排版（卡号/牌堆/日期/分色效果栏），卡名仍占位。
 * 玩法信息：玩家侧只讲规则结论；卡名占位、待核、条款号内部化，不进玩家 UI（U-01 / T-12）。
 * ========================================================================== */
;(function () {
const SCENARIO = "cruel-necessity"
const DOC_VER = "0.12.85"   /* 与 play.html 的 ?v= 同号；发布脚本 build_deploy_zip.py 校验 */
const D = window.CN_DATA
if (!D) return
const PREV = { init: window.on_init, update: window.on_update, log: window.on_log }

const BASE = (function () {
	try {
		const s = document.currentScript
		if (s && s.src) { const i = s.src.lastIndexOf("/"); if (i > 0) return s.src.slice(0, i + 1) }
	} catch (e) { }
	const p = location.pathname
	if (/\/$/.test(p)) return p
	const last = p.slice(p.lastIndexOf("/") + 1)
	return last.indexOf(".") < 0 ? p + "/" : p.slice(0, p.lastIndexOf("/") + 1)
})()
function img(rel) { return BASE + rel }
function $(id) { return document.getElementById(id) }
/* 2026-11-18：齿轮菜单整理（沿用 HE/OS 模式）。CN 走 PREV.init，平台 buildMenu 注入的
 * rules(PDF)/help/tables/deck/decktable/event/summary/counters 全是苏维埃剧本的内容，
 * 在 CN 里点开会读到错误结构 → 隐藏这些；保留通用项 about/hl/faces/undo/reload/concede。
 * 再追加确有文件的三份 CN 文档。 */
const CN_HIDE_ACTS = { rules: 1, help: 1, tables: 1, deck: 1, decktable: 1, event: 1, summary: 1, counters: 1 }
function openCNDoc(file) { window.open(BASE + file, "_blank") }
function buildCNMenu() {
	const menu = document.querySelector("#toolbar details menu")
	if (!menu) return
	Array.prototype.slice.call(menu.children).forEach(function (li) {
		if (li.dataset && CN_HIDE_ACTS[li.dataset.act]) li.style.display = "none"
	})
	if (menu.querySelector('[data-cn="cntitle"]')) return
	/* 2026-11-23 S2：四钮删除后，局面/算子/卡面改从齿轮菜单进入（复用平台小窗） */
	;[[ "局面摘要", function () {
		openActionPopup("局面摘要", '<div class="cn-panel">' + renderPanelHTML(window.view || {}) + '</div>', { wide: true })
	} ], [ "算子一览", function () {
		openActionPopup("算子一览", trayHTML(), { wide: true })
	} ], [ "当前事件卡", function () {
		const c = $("cncards"); if (c) c.classList.add("on")
	} ], [ "隐藏/显示地图算子", function () {
		toggleCNEntities()
	} ]].forEach(function (it) {
		const li = document.createElement("li")
		li.className = "menu_item"; li.dataset.cn = "cnmenu_" + it[0]; li.textContent = it[0]
		li.addEventListener("click", it[1]); menu.appendChild(li)
	})
	/* 0.12.42：信息统计入口（当前暂计分 + 7 档胜败等级） */
	const st = document.createElement("li")
	st.className = "menu_item"; st.dataset.cn = "cnstats"; st.textContent = "信息统计 · 当前计分与胜败等级"
	st.addEventListener("click", function () { openCNStats() })
	menu.appendChild(st)
	/* 0.12.42：可选规则说明（本局启用状态 + 四条原文） */
	const op = document.createElement("li")
	op.className = "menu_item"; op.dataset.cn = "cnopts"; op.textContent = "可选规则 · 本局启用状态"
	op.addEventListener("click", function () { openCNOptions() })
	menu.appendChild(op)
	const t = document.createElement("li")
	t.className = "title"; t.dataset.cn = "cntitle"; t.textContent = "残酷的必要性 · 文档"
	menu.appendChild(t)
	;[["简易流程（10 分钟上手）", "cn-quickstart-zh.html"],
		["中文规则", "cn-rules-zh.html"],
		["规则书原件（英文 PDF）", "cn-rules-original.pdf"],
		["辅助卡（Play Aid）", "cn-aide-zh.html"]].forEach(function (it, i) {
		const li = document.createElement("li")
		li.className = "menu_item"; li.dataset.cn = "cn" + i; li.textContent = it[0]
		li.addEventListener("click", function () { openCNDoc(it[1]) })
		menu.appendChild(li)
	})
}
/* ---------------- 信息统计（0.12.42）----------------
 * 当前暂计分：口径与 cn-rules.js endGameScore 完全一致（成就卡 ▲−▼ + 政治轨格内三角），
 * 只在呈现层实时估算，不改规则层任何数值。终局有正式 score 时以正式结算为准。
 * 政治轨三角按各轨标记所在格内印刷三角求和（规则 [5.0]；数据 board_coords 的 groups[].vp）。 */
function cnScoreEstimate(v) {
	let plus = 0, minus = 0
	const defs = v.achDefs || []
	;(v.achPile || []).forEach(function (no) {
		let a = null
		for (let i = 0; i < defs.length; i++) if (defs[i].no === no) { a = defs[i]; break }
		if (!a || a.cost == null && a.vp == null) return
		const vp = a.cost != null ? a.cost - 1 : a.vp
		if (vp >= 0) plus += vp; else minus += -vp
	})
	let pol = 0
	/* 2026-11-24：与规则层一致——按各轨标记所在格内印刷三角求和（规则 [5.0]）。 */
	const ptbl = ((window.CN_DATA || {}).BOARD || {}).political_table || {}
	const grps = ptbl.groups || []
	const order = ptbl.track_order || {}
	;(v.tracks || []).forEach(function (t) {
		const st = (v.pol || {})[t.id] || {}
		const grp = grps.filter(function (x) { return x.name === t.group })[0]
		if (!grp || !grp.vp) return
		const cell = (grp.vp[st.r || 0] || [])[Math.max(0, (order[t.group] || []).indexOf(t.id))]
		if (!cell) return
		pol += (cell[0] || 0) - (cell[1] || 0)
	})
	/* v0.12.69：与规则层 endGameScore 一致——要塞按归属取印刷蓝▲/红▼（london 0/0 自然为 0）。 */
	let fort = 0
	const fdefs = ((window.CN_DATA || {}).BOARD || {}).forts || {}
	;(v.fortDefs || []).forEach(function (fd) {
		const st = (v.forts || {})[fd.id] || {}
		const fvp = (fdefs[fd.id] || {}).vp || {}
		if (st.owner === "parliament") fort += (fvp.blue || 0)
		else fort -= (fvp.red || 0)
	})
	return { plus: plus, minus: minus, pol: pol, fort: fort, total: plus - minus + pol + fort }
}
function openCNStats() {
	const v = window.view
	if (!v || String(v.scenario || "").indexOf(SCENARIO) !== 0) return
	const m = $("infoview")
	if (!m) return
	const e = cnScoreEstimate(v)
	const formal = !!(v.score && v.score.total != null)
	const total = formal ? v.score.total : e.total
	const table = (window.CN_DATA && window.CN_DATA.VP_TABLE) || []
	let level = ""
	for (let i = 0; i < table.length; i++) if (total <= table[i].max) { level = table[i].zh; break }
	let rows = ""
	table.forEach(function (t, i) {
		let lo
		if (i === 0) lo = "≤ " + t.max
		else if (i === table.length - 1) lo = "≥ " + (table[i - 1].max + 1)
		else lo = (table[i - 1].max + 1) + " ~ " + t.max
		const on = t.zh === level
		rows += "<tr" + (on ? " style='background:#fff2b2;font-weight:bold'" : "") + ">" +
			"<td style='border:1px solid #ccc;padding:3px 8px'>" + esc(lo) + "</td>" +
			"<td style='border:1px solid #ccc;padding:3px 8px'>" + esc(t.zh) + "</td>" +
			"<td style='border:1px solid #ccc;padding:3px 8px'>" + (on ? "◀ 当前" : "") + "</td></tr>"
	})
	const ach = (v.achPile || []).map(function (no) {
		let zh = "#" + no
		;(v.achDefs || []).forEach(function (a) { if (a.no === no && a.zh) zh = a.zh })
		return zh
	}).join("、") || "无"
	const html = '<div class="cnstats">' +
		"<p style='font-size:15px;margin:6px 0'>" + (formal ? "终局正式结算" : "当前暂计分（估算）") +
			"：<b>" + (total >= 0 ? "+" : "") + total + "</b> 分 · " + esc(level || "-") + "</p>" +
		"<p style='margin:4px 0'>成就卡 ▲" + e.plus + " / ▼" + e.minus +
			" · 政治轨 " + (e.pol >= 0 ? "+" : "") + e.pol + "（标记所在格三角）" +
			" · 要塞 " + (e.fort >= 0 ? "+" : "") + e.fort + "</p>" +
		"<p style='margin:4px 0'>第 " + v.turn + " 回合 · " + esc(v.phase || "") +
			" · 热忱 " + v.zeal + " · 已购成就卡 " + (v.achPile || []).length + " 张</p>" +
		"<p style='margin:4px 0'>已购成就：" + esc(ach) + "</p>" +
		'<div class="dh2">胜败等级（7 档）</div>' +
		"<table style='border-collapse:collapse;font-size:12px;width:100%'><tr>" +
		"<th style='border:1px solid #ccc;padding:3px 8px'>VP</th>" +
		"<th style='border:1px solid #ccc;padding:3px 8px'>等级</th>" +
		"<th style='border:1px solid #ccc;padding:3px 8px'></th></tr>" + rows + "</table>" +
		"<p style='font-size:12px;color:#555;margin-top:10px'>" +
			"正式分在事件卡用尽后结算，当前为实时估算；政治轨按标记所在格印刷三角计分 [5.0]；要塞按归属取蓝▲/红▼（伦敦印 3 Zeal 不计）；" +
			"成就卡 VP 按卡面花费−1；费用/VP 待核的成就卡不参与计分。</p>" +
		"</div>"
	const h = m.querySelector("h3"), b = m.querySelector(".ibody")
	if (h) h.textContent = "信息统计 · 当前计分与胜败等级"
	if (b) b.innerHTML = html
	m.hidden = false
}
/* ---------------- 可选规则说明（0.12.42）----------------
 * 只读呈现：view.opts = 本局实际勾选项；view.optionalDefs = 数据层规则原文。
 * 不在前端做任何规则判定，避免与 rules.js 双份口径。 */
function openCNOptions() {
	const v = window.view
	if (!v || String(v.scenario || "").indexOf(SCENARIO) !== 0) return
	const m = $("infoview")
	if (!m) return
	const on = v.opts || []
	const defs = v.optionalDefs || []
	let h = "<div class='cnstats'>"
	h += "<p style='margin:6px 0'>本局启用：" + (on.length ? esc(on.join("、")) : "无（核心规则局）") + "</p>"
	if (v.optState && (v.optState.leagueBonus || v.optState.zealWaveOut)) {
		h += "<p style='margin:4px 0'>当前状态：" +
			(v.optState.leagueBonus ? "天主教同盟 CV +" + esc(v.optState.leagueBonus) + "　" : "") +
			(v.optState.zealWaveOut ? "热忱+1 DRM 标记离场中" : "") + "</p>"
	}
	defs.forEach(function (o) {
		h += "<p style='margin:8px 0'><b>" + esc(o.id + " " + o.name) + "</b>（" + esc(o.type) + "）" +
			(on.indexOf(o.id) >= 0 ? " <b>[已启用]</b>" : "") +
			"<br><span style='font-size:12px;color:#555'>" + esc(o.text) + "</span></p>"
	})
	h += "<p style='font-size:12px;color:#555'>创建对局时勾选；试玩稿机制非最终稿，未实现。</p></div>"
	const head = m.querySelector("h3"), body = m.querySelector(".ibody")
	if (head) head.textContent = "可选规则 · 本局启用状态"
	if (body) body.innerHTML = h
	m.hidden = false
}
function esc(s) {
	return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
		return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
	})
}
function A(verb) { const v = window.view; return (v && v.actions && v.actions[verb]) || null }
function can(verb, arg) {
	const a = A(verb)
	if (!a) return false
	if (!Array.isArray(a)) return true
	/* 0.12.44：与 OS 同口径——不带 arg 表示「有没有可选项」，不能拿 undefined 去 indexOf。 */
	if (arg === undefined || arg === null) return a.length > 0
	return a.indexOf(arg) >= 0
}
function send(verb, arg) {
	if (typeof window.send_action !== "function") return
	if (arg === undefined) window.send_action(verb)
	else window.send_action(verb, arg)
}
/* ---------------- 算子旁点击弹窗（与 #fjpopup / #sdpopup 同款） ----------------
 * 灰标题条 + 信息行 + 真按钮 + 脚注；无遮罩、锚定点击点、点外/Esc 收起。
 * 动作从 view.actions 倒排：{verb:[合法 id]} → 该 id 可用 verb；按钮复用既有动作。 */
const VERB_ZH = {
	infuse_zeal: "注入热忱", politics: "介入政治", desperate_times: "绝望时刻",
	fortify: "设防", campaign_army: "征讨军队", campaign_deviltry: "清剿恶行",
	suppress: "镇压叛乱", besiege: "围攻", buy_achievement: "购买成就",
	resolve_choice: "选择", next_phase: "下一阶段", concede: "认输", undo: "撤销",
}
function verbZh(v) { return VERB_ZH[v] || v }
let piecePopMem = null
function ensurePiecePop() {
	let box = $("cnpiecePop")
	if (!box) {
		box = document.createElement("div")
		box.id = "cnpiecePop"; box.hidden = true
		box.addEventListener("click", function (e) { e.stopPropagation() })
		document.body.appendChild(box)
	}
	return box
}
function hidePiecePop() {
	const b = $("cnpiecePop")
	if (b) b.hidden = true
	piecePopMem = null
}
/* 2026-11-24 v0.12.63：按算子种类限定可用 verb。政治轨 id（ireland/scotland…）与
 * 同名军队 id 撞车，旧版按 id 盲反查会把「征讨军队」挂到政治算子弹窗上。 */
function pieceActions(id, opts) {
	opts = opts || {}
	const acts = (window.view && window.view.actions) || {}
	const out = []
	Object.keys(acts).forEach(function (verb) {
		if (opts.verbs && opts.verbs.indexOf(verb) < 0) return
		const val = acts[verb]
		const arg = opts.argFor && opts.argFor[verb] ? opts.argFor[verb](id) : id
		if (Array.isArray(val) && val.indexOf(arg) >= 0) out.push({ verb: verb, arg: arg })
	})
	return out
}
function showPiecePop(ev, title, rows, id, opts) {
	opts = opts || {}
	const box = ensurePiecePop()
	const acts = (id != null && !opts.noActs) ? pieceActions(id, opts) : []
	let h = "<div class='cpp-h'>" + esc(title) + "</div>"
	if (rows && rows.length) {
		h += "<div class='cpp-body'>"
		rows.forEach(function (r, i) {
			h += "<div class='cpp-row" + (i === 0 ? " cpp-lead" : "") + "'>" + esc(r) + "</div>"
		})
		h += "</div>"
	}
	if (!opts.noActs) {
		h += "<div class='cpp-acts'>" + (acts.length
			? acts.map(function (a) {
				return "<button type='button' data-verb='" + esc(a.verb) + "' data-arg='" + esc(String(a.arg)) + "'>" + esc(verbZh(a.verb)) + "</button>"
			}).join("")
			: "<span class='cpp-none'>当前无可用动作</span>") + "</div>"
	}
	h += "<div class='cpp-foot'>点按钮执行 · 点别处或按 Esc 收起</div>"
	box.innerHTML = h
	box.hidden = false
	const anchor = opts.anchor != null ? String(opts.anchor) : (id == null ? "" : String(id))
	box.dataset.anchor = anchor
	Array.prototype.forEach.call(box.querySelectorAll("[data-verb]"), function (b) {
		b.addEventListener("click", function () {
			send(b.dataset.verb, b.dataset.arg != null ? b.dataset.arg : id)
			hidePiecePop()
		})
	})
	const vw = window.innerWidth || 1440, vh = window.innerHeight || 900
	const w = box.offsetWidth || 200, hh = box.offsetHeight || 120
	const cx = ev && ev.clientX != null ? ev.clientX : vw / 2
	const cy = ev && ev.clientY != null ? ev.clientY : vh / 2
	box.style.left = Math.max(5, Math.min(cx - w / 2, vw - w - 5)) + "px"
	box.style.top = Math.max(5, Math.min(cy - 12, vh - hh - 40)) + "px"
	piecePopMem = { pt: { clientX: cx, clientY: cy }, id: id, anchor: anchor, rebuild: opts.rebuild || null,
		noActs: !!opts.noActs, verbs: opts.verbs || null, argFor: opts.argFor || null }
}
/* 状态变化后就地重放（军队 pos / 政治评级），避免弹窗停留在旧值。 */
function refreshPiecePop() {
	const p = piecePopMem
	const box = $("cnpiecePop")
	if (!p || !box || box.hidden || !p.rebuild) return
	const d = p.rebuild()
	if (!d) { hidePiecePop(); return }
	showPiecePop(p.pt, d.title, d.rows, d.id != null ? d.id : p.id,
		{ noActs: p.noActs, rebuild: p.rebuild, anchor: p.anchor, verbs: p.verbs, argFor: p.argFor })
}
function togglePiecePop(ev, id, title, rows, opts) {
	const box = $("cnpiecePop")
	const anchor = opts && opts.anchor != null ? String(opts.anchor) : String(id)
	if (box && !box.hidden && box.dataset.anchor === anchor) { hidePiecePop(); return }
	showPiecePop(ev, title, rows, id, opts)
}
function setDocTitle(txt) {
	try { document.title = txt; if (typeof window.game_title !== "undefined") window.game_title = txt } catch (e) { }
}

/* 底图 680×588 等比铺进 #map（3300×2551）；居中留白 */
const SCALE = Math.min(3300 / 680, 2551 / 588)
const BOARD_W = Math.round(680 * SCALE)
const BOARD_H = Math.round(588 * SCALE)
const OFFSET_X = Math.round((3300 - BOARD_W) / 2)
const OFFSET_Y = Math.round((2551 - BOARD_H) / 2)
function toMap(x, y) { return { x: OFFSET_X + Math.round(x * SCALE), y: OFFSET_Y + Math.round(y * SCALE) } }

/* 0.12.44 用户要求「事件卡面仿实体卡、加日期区分」：
 * 60 卡史实日期取自 02_事件卡.md §7.2（BGG 卡表，B 级参考）。只放界面层，
 * 不写入 cards_data.json，也不当作已核史实——卡面 title 注明来源。 */
const CN_DATES = {
	1: "28 Aug 1640", 2: "26 Oct 1640", 3: "May 1641", 4: "Aug 1641", 5: "May 1641",
	6: "1 Sep 1641", 7: "23 Oct 1641", 8: "22 Nov 1641", 9: "1628 – 1641", 10: "4 Jan 1642",
	11: "5 Mar 1642", 12: "2 Jun 1642", 13: "22 Aug 1642", 14: "23 Oct 1642", 15: "13 Nov 1642",
	16: "19 Jan 1643", 17: "Apr 1645", 18: "16 May 1643", 19: "30 Jun 1643", 20: "26 Jul 1643",
	21: "Aug 1643", 22: "25 Sep 1643", 23: "Jan 1644", 24: "29 Mar 1644", 25: "2 Jul 1644",
	26: "30 Aug 1644", 27: "Nov 1644", 28: "17 Feb 1645", 29: "3 Apr 1645", 30: "14 Jun 1645",
	31: "11 Sep 1645", 32: "13 Aug 1645", 33: "5 May 1646", 34: "5 Jun 1646", 35: "Summer 1647",
	36: "Oct 1647", 37: "11 Nov 1647", 38: "Oct 1647", 39: "Spring 1648", 40: "17–19 Aug 1648",
	41: "Oct 1648", 42: "6 Dec 1648", 43: "20 Jan 1649", 44: "Jan 1649", 45: "30 Jan 1649",
	46: "6 Feb 1649", 47: "Feb 1649", 48: "Mar 1649", 49: "Jun 1649", 50: "11 Sep 1649",
	51: "13 Dec 1649", 52: "26 Apr 1650", 53: "1 May 1650", 54: "22 Jul 1650", 55: "3 Sep 1650",
	56: "1 Jan 1651", 57: "5 Aug 1651", 58: "Aug 1652", 59: "3 Sep 1651", 60: "16 Dec 1653",
}
/* 0.12.44：事件卡给的具名算子贴图（D.COUNTERS 已 A 级实读；只显示，不接战斗加成）。 */
const UNIT_FACE = {
	ltb: { zh: "伦敦训练团", file: "cn.af.41" },
	cromwell: { zh: "克伦威尔", file: "cn.af.29" },
	ironsides: { zh: "铁骑军", file: "cn.af.28" },
	nma: { zh: "新模范军", file: "cn.af.43" },
}
const TRACK_CODE = { ireland: "爱", monarchy: "君", catholicism: "天", scotland: "苏", parliament: "议", puritanism: "清" }
/* 政治轨移动角标：纯 UI diff（上一次 render 对比本次），不加规则账本。 */
let polMoveMem = { turn: 0, last: null, mv: {} }
let cnCardKey = null, cnCardDismissed = {}

let curScenario = null
let built = false

function isCN() {
	if (curScenario && String(curScenario).indexOf(SCENARIO) === 0) return true
	const v = window.view
	return !!(v && String(v.scenario || "").indexOf(SCENARIO) === 0)
}

/* ---------------- 自带样式（不碰共享 CRLF play.css） ---------------- */
function injectStyle() {
	if ($("cnstyle")) return
	const st = document.createElement("style")
	st.id = "cnstyle"
	st.textContent = `
	/* 2026-11-17 重做：局面/卡面/算子三浮层默认隐藏、可拖动，统一由左上小坞开关，
	 * 绝不默认压在地图上（用户反馈"移不掉的框把地图挡住了"）。 */
	.cn-float{display:none;position:fixed;background:#f7f7f7;border:1px solid #333;
		font:12px/1.5 sans-serif;box-shadow:2px 2px 6px rgba(0,0,0,.25)}
	.cn-float.on{display:block}
	.cn-float .cf-h{background:#e6e6e6;border-bottom:1px solid #333;padding:4px 8px;font-weight:700;
		cursor:move;user-select:none;display:flex;justify-content:space-between;align-items:center}
	.cn-float .cf-h .cf-x{font:12px sans-serif;padding:0 4px;border:1px solid #999;background:#fff;cursor:pointer}
	/* 2026-11-24 反馈：隐藏地图算子（区框/红圈/军队/要塞/事件标记），区名已常隐。 */
	body.cn-hideent .cn-reg,body.cn-hideent .cn-rlbl,body.cn-hideent .cn-maparmy,
	body.cn-hideent .cnb-chip,body.cn-hideent .cn-fort,body.cn-hideent .cn-evt,body.cn-hideent .cn-rname{display:none!important}
	.cn-panel{width:100%;font:12px/1.5 sans-serif}
	.cn-panel .cn-sec{padding:5px 8px;border-bottom:1px solid #ccc}
	.cn-panel .cn-sec b{display:block;margin-bottom:3px}
	.cn-track{display:flex;align-items:center;gap:3px;margin:2px 0}
	.cn-track .cn-tn{width:62px;flex:none}
	.cn-rating{display:inline-block;width:18px;height:18px;line-height:18px;text-align:center;border:1px solid #666;background:#fff}
	.cn-rating.on{background:#2f5d8a;color:#fff;border-color:#1b3a5c}
	.cn-rating.flip{outline:2px solid #a33}
	.cn-army{display:flex;align-items:center;gap:5px;margin:2px 0}
	.cn-army .cn-cell{display:inline-block;min-width:16px;height:16px;line-height:16px;text-align:center;border:1px solid #666;background:#fff}
	.cn-army .cn-cell.here{background:#7a3b3b;color:#fff}
	.cn-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#888;margin-right:2px}
	.cn-dot.on{background:#2f5d8a}
	.cn-ach{display:inline-block;padding:1px 4px;margin:1px;border:1px solid #8a6d2f;background:#faf3dc}
	/* 2026-11-20 用户反馈：要塞不再用 CSS 假六边形，改贴实卡算子贴图——
	 * 议会控制 = 红十字设防标记（cn.af.22）、王党控制 = 皇家纹章六边形（cn.ab.21）。
	 * 底图印刷的 0-4 强度环缩到 27% 后不可读，故保留角标数字，不臆造新数值（每座要塞环刻度 0-4、初始档位不同）。 */
	.cn-fort{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;cursor:pointer;
		width:150px;height:140px}
	.cn-fort .cn-fimg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);
		width:126px;height:auto;filter:drop-shadow(0 0 3px rgba(0,0,0,.55));pointer-events:none}
	.cn-fort .cn-fv{position:absolute;left:50%;bottom:0;transform:translateX(-50%);box-sizing:border-box;
		min-width:42px;height:34px;padding:0 6px;background:#fff;border:2px solid #111;border-radius:2px;
		text-align:center;font:700 25px/30px sans-serif;color:#111;white-space:nowrap}
	/* 2026-11-22 C 段：要塞标两个数值——强度 / 环档位读数（实体环印刷数字，不臆造） */
	.cn-fort .cn-fv .cn-ring{color:#666;font:700 15px/30px sans-serif;margin-left:2px}
	.cn-fort.roy .cn-fv{border-color:#5a1b12;color:#5a1b12}
	.cn-fort .cn-fn{position:absolute;left:50%;top:calc(100% - 2px);transform:translateX(-50%);
		white-space:nowrap;font:700 14px/1.25 sans-serif;color:#111;
		background:rgba(255,255,255,.8);padding:0 3px}
	.cn-fort.clickable{filter:drop-shadow(0 0 5px #2f5d8a) drop-shadow(0 0 1px #2f5d8a)}
	/* v0.12.69：要塞计分箭头——议会占取显蓝▲(+1VP)、王党占取显红▼(−1VP)；伦敦印 3 Zeal 不计 VP，两枚皆隐。 */
	.cn-fort .cn-fa-blue,.cn-fort .cn-fa-red{position:absolute;left:50%;top:-6px;transform:translateX(-50%);
		font:700 18px/1 sans-serif;pointer-events:none;text-shadow:0 0 2px #fff}
	.cn-fort .cn-fa-blue{color:#15507a}
	.cn-fort .cn-fa-red{color:#a01b1b}
	/* 2026-11-23 S2：热忱轨改实体算子 cn.bf.03（semantic_map Zeal Points 标记）+ 数字角标 */
	.cn-zeal{position:absolute;transform:translate(-50%,-50%);width:46px;height:46px;z-index:5}
	.cn-zeal img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 0 2px rgba(0,0,0,.5))}
	.cn-zeal .cn-zv{position:absolute;right:-9px;bottom:-8px;min-width:22px;height:22px;box-sizing:border-box;
		line-height:20px;text-align:center;background:#fff;border:2px solid #1b3a5c;color:#123;
		font:700 calc(13px * var(--cn-inv,1))/20px sans-serif}
	/* 2026-11-18：不规则区域层改为默认显示（4 个大区 × 5 格，编号 5→1，另伦敦 0 区）。
	 * 样式压到最轻：只留虚线包络 + 大号编号 + 区名，不填色不挡地图；坞上"区域"可整层关掉。
	 * 坐标仍 conf=pending（用户手绘标注 ground truth），玩家侧不写"待核"字样。 */
	#cnregions{position:absolute;inset:0;pointer-events:none;display:block}
	#cnregions:not(.on){display:none}
	.cn-reg{position:absolute;box-sizing:border-box;border:1.5px dashed rgba(35,35,35,.45);border-radius:10px;
		background:rgba(255,255,255,.06);pointer-events:none}
	.cn-reg.blue{border-color:rgba(27,95,191,.65);border-style:dashed;border-width:2px}
	.cn-rlbl{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;box-sizing:border-box;
		border-radius:50%;background:#8c1d1d;border:2px solid #fff;color:#fff;text-align:center;
		font:700 26px/40px sans-serif;box-shadow:0 0 3px rgba(0,0,0,.6);pointer-events:auto;cursor:help}
	/* 2026-11-24 反馈：区域名常显太乱，改只悬浮显示；DOM 保留供 title/tip。 */
	.cn-rname{display:none;position:absolute;transform:translate(-50%,-50%);white-space:nowrap;pointer-events:none;
		background:rgba(255,255,255,.78);border:1px solid rgba(0,0,0,.35);padding:0 3px;color:#111;
		font:700 calc(16px * clamp(1, var(--cn-inv,1), 3))/1.15 sans-serif;text-shadow:0 1px 1px #fff;z-index:2;
		max-width:calc(60px * clamp(1, var(--cn-inv,1), 3));overflow:hidden;text-overflow:ellipsis}
	/* ---------------- v0.12.66 [7.0] 九步战术战斗：版图右上区呈现 ----------------
	 * 只画 view.battle 的纯数据投影，整层 pointer-events:none（推进仍在 #pending）。
	 * 四区按印刷行序上→下 FIRST/THIRD/FOURTH/SECOND；结算顺序 1→2→3→4 不同，
	 * 故 .cnb-on 高亮取「下一待结算区」，不按行序递进。 */
	#cnbattle{position:absolute;inset:0;pointer-events:none;z-index:4}
	.cnb-sec{position:absolute;box-sizing:border-box;border:2px solid transparent;border-radius:6px}
	.cnb-sec.cnb-on{border-color:#8a1c14;background:rgba(255,240,220,.35)}
	.cnb-lab{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;pointer-events:none;
		background:rgba(255,255,255,.88);border:1px solid rgba(0,0,0,.45);padding:1px 4px;color:#111;
		font:700 calc(11px * clamp(1, var(--cn-inv,1), 2.4))/1.2 sans-serif;text-align:center}
	.cnb-lab i{display:block;font:700 calc(10px * clamp(1, var(--cn-inv,1), 2.4))/1.2 sans-serif;font-style:normal}
	.cnb-lab i.win{color:#8a1c14}.cnb-lab i.lose{color:#1b5f1b}.cnb-lab i.draw{color:#444}
	.cnb-chip{position:absolute;transform:translate(-50%,-50%);box-sizing:border-box;pointer-events:none}
	.cnb-chip img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 0 2px rgba(0,0,0,.55))}
	.cnb-chip .cnb-str{position:absolute;right:-7px;bottom:-7px;min-width:26px;height:26px;box-sizing:border-box;
		text-align:center;background:#fff;border:2px solid #111;color:#111;border-radius:3px;
		font:700 calc(13px * var(--cn-inv,1))/22px sans-serif}
	.cnb-chip.parl .cnb-str{border-color:#1b3a5c;color:#123}
	.cnb-chip.roy .cnb-str{border-color:#5a1b12;color:#4a120c}
	.cnb-chip.empty{border:1px dashed rgba(0,0,0,.38);background:rgba(255,255,255,.2)}
	.cnb-panel{position:absolute;box-sizing:border-box;background:rgba(255,255,255,.94);
		border:1px solid rgba(0,0,0,.5);padding:2px 4px;color:#111;overflow:hidden;
		font:400 calc(11px * clamp(1, var(--cn-inv,1), 2.2))/1.3 sans-serif}
	.cnb-panel b{display:block;font-size:calc(12px * clamp(1, var(--cn-inv,1), 2.2));margin-bottom:1px}
	.cnb-panel .cnb-row{display:flex;justify-content:space-between;gap:6px;white-space:nowrap}
	.cnb-panel .cnb-row span:last-child{font-weight:700}
	.cnb-panel .roy{color:#5a1b12}.cnb-panel .parl{color:#1b3a5c}
	.cnb-panel i{display:block;font-style:normal;color:#444;margin-top:1px}
	.cnb-score{position:absolute;box-sizing:border-box;text-align:center;color:#111;
		border:1px solid rgba(0,0,0,.4);background:rgba(255,255,255,.95);
		font:400 calc(11px * clamp(1, var(--cn-inv,1), 2.2))/1.2 sans-serif}
	.cnb-score b{display:block;font-weight:700}
	.cnb-score .n{display:block;font:700 calc(22px * clamp(1, var(--cn-inv,1), 2.6))/1.05 sans-serif}
	.cnb-score i{font-style:normal;color:#8a1c14}
	.cnb-score.on{background:rgba(255,240,220,.62);outline:2px solid #8a1c14}
	/* 战斗待决时 #pending 居中会压住右上战斗区：桌面挪到左下角、减淡遮罩；窄屏保持居中 */
	body.cnb-fight #pending{align-items:flex-end;justify-content:flex-start;background:rgba(0,0,0,.18)}
	body.cnb-fight #pending .mbox{width:min(520px,44vw);max-width:44vw;margin:0 0 12px 12px}
	@media (max-width:900px){
	body.cnb-fight #pending{align-items:center;justify-content:center;background:rgba(0,0,0,.5)}
	body.cnb-fight #pending .mbox{width:auto;max-width:100%;margin:0}}
	/* 战斗期间事件卡面板默认居中，会压住右上战斗区：桌面贴左上，窄屏保持居中 */
	body.cnb-fight #cncards{left:8px;top:84px;transform:none}
	@media (max-width:900px){body.cnb-fight #cncards{left:50%;top:50%;transform:translate(-50%,-50%)}}
	/* 2026-11-18 标注回填：8 个红圈事件标记（卡号含 ? = 待核）。ground truth 坐标 conf=pending，
	 * 玩家侧只显卡号、不写"待核"字样；随区域层同显隐，默认与区域层一起显示。 */
	.cn-evt{position:absolute;transform:translate(-50%,-50%);box-sizing:border-box;pointer-events:none;
		width:36px;height:36px;border-radius:50%;border:3px solid #d22;background:rgba(255,255,255,.82);
		color:#b11;text-align:center;font:700 18px/28px sans-serif;box-shadow:0 0 3px rgba(0,0,0,.45)}
	/* 2026-11-20 用户反馈：战线算子太小 → 76 宽放到 150（≈印刷算子实际比例），
	 * 「N 区」角标同步加大；pointer-events:auto 才能出悬浮文本（此前 none，title 永远不弹）。 */
	.cn-maparmy{position:absolute;transform:translate(-50%,-50%);width:150px;pointer-events:auto;cursor:help}
	.cn-maparmy img{width:100%;height:auto;object-fit:contain;filter:drop-shadow(0 0 4px rgba(0,0,0,.6));pointer-events:none}
	.cn-maparmy .cn-ab{position:absolute;left:50%;bottom:-30px;transform:translateX(-50%);white-space:nowrap;
		background:#fff;border:2px solid #111;color:#111;font:700 19px/1 sans-serif;padding:2px 7px;border-radius:3px}
	.cn-maparmy.dis img{filter:grayscale(.35) drop-shadow(0 0 3px rgba(0,0,0,.55))}
	/* 2026-11-26：实体 +1 STRENGTH 标记（cn.af.11）贴在被修正军队算子右上角；印刷面值不变。 */
	.cn-maparmy img.cn-strmk{position:absolute;right:-10px;top:-10px;width:34px;height:38px;object-fit:contain;
		filter:drop-shadow(0 0 2px rgba(0,0,0,.7));pointer-events:none;z-index:2}
	.cn-maparmy .cn-strmk-n{position:absolute;right:-14px;top:22px;background:#fff;border:1px solid #111;
		color:#111;font:700 12px/1 sans-serif;padding:1px 3px;z-index:3;pointer-events:none}
	/* 2026-11-20 用户反馈「按钮整合一下」：动作条按动作组收成 9 个按钮，
	 * 组内成员点开小菜单（直角 1px 黑边、无遮罩，沿用 FJ/SD 的算子旁弹窗范式）。 */
	.cn-menu{position:fixed;z-index:960;min-width:170px;max-width:300px;background:#f7f7f7;
		border:1px solid #111;box-shadow:2px 2px 6px rgba(0,0,0,.3);padding:2px 0}
	.cn-menu button{display:block;width:100%;text-align:left;font:12px/1.5 sans-serif;padding:4px 10px;
		border:0;background:transparent;cursor:pointer;color:#111;white-space:normal}
	.cn-menu button:hover{background:#2f5d8a;color:#fff}
	/* 区域悬浮文本：固定在视口，不进 #map，不随 pan_zoom 缩放 */
	.cn-tip{position:fixed;z-index:970;pointer-events:none;background:#fff;border:1px solid #111;
		padding:3px 7px;font:12px/1.5 sans-serif;color:#111;box-shadow:1px 1px 4px rgba(0,0,0,.35);white-space:nowrap}
	/* 印刷区热点：细粒度、纯功能文案；一个区只登记一次 */
	#cnspots{position:absolute;inset:0;pointer-events:none;z-index:2}
	.cn-spot{position:absolute;box-sizing:border-box;border:1px dashed transparent;pointer-events:auto}
	.cn-spot:hover{border-color:rgba(0,0,0,.35);background:rgba(255,255,255,.10)}
	/* 事件牌堆：2026-11-24 换真卡背 art/cn/event-back.png（取自 pic1839302 左上角标题卡；矩形粗切，非精细抠图） */
	#cndeck{position:absolute;inset:0;pointer-events:none;z-index:6}
	/* 2026-11-24：注入热忱的实体 +1 DRM 算子（cn.bf.14 面）贴到目标算子旁。 */
	#cninfuselayer{position:absolute;inset:0;pointer-events:none;z-index:7}
	.cn-infuse-mark{position:absolute;width:34px;height:38px;pointer-events:none;
		filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 1px #000)}
	.cn-infuse-mark img{width:100%;height:100%;display:block}
	.cn-pile{position:absolute;box-sizing:border-box;pointer-events:auto;cursor:pointer;overflow:hidden}
	/* 2026-11-24：真卡背铺满牌堆框；::before/::after 的 CSS 拟真卡背已撤。 */
	.cn-stack{position:absolute;left:2px;top:2px;right:2px;bottom:2px;
		background:#222 url('${img("art/cn/event-back.png")}') center/100% 100% no-repeat;
		border:1px solid #2b2b2b;box-shadow:1px 1px 0 rgba(0,0,0,.35)}
	.cn-stack.s2{transform:translate(4px,4px)}
	.cn-stack.s3{transform:translate(8px,8px)}
	.cn-pile-n{position:absolute;right:6px;bottom:6px;background:#fff;border:1px solid #111;
		font:700 14px/1.45 sans-serif;padding:0 6px;color:#111;white-space:nowrap}
	/* 2026-11-23 S3：弃牌堆每枚是 mini 卡面，不再是裸「#号」。 */
	.cn-mini{position:absolute;width:58px;height:78px;box-sizing:border-box;background:#fbf5e4;
		border:1px solid #5e441c;box-shadow:0 0 0 2px #fbf5e4 inset,0 0 0 3px #b28a43 inset,1px 1px 0 rgba(0,0,0,.4);
		padding:3px;cursor:pointer;display:flex;flex-direction:column;gap:2px;color:#2b2b2b;overflow:hidden}
	.cn-mini-band{font:700 7px/1.25 sans-serif;color:#fff;background:#8a5a2b;padding:0 2px;
		white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	.cn-mini-band.s{background:#7c8794}
	.cn-mini-band.t{background:#b08a2e}
	.cn-mini-no{font:700 15px/1.1 Georgia,serif;color:#7a2018}
	.cn-mini-date{font:700 8px/1.2 sans-serif;color:#5a4a2a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	/* 2026-11-24：弃牌堆铺满灰框（仿抽牌堆），旧 .cn-mini 保留仅为回放兼容。 */
	.cn-discback{position:absolute;left:4px;top:4px;right:4px;bottom:4px;background:#f1e6c8;
		border:1px solid #8a6d2f;box-shadow:1px 1px 0 rgba(0,0,0,.3)}
	.cn-discback.b1{transform:translate(4px,4px)}
	.cn-discback.b2{transform:translate(8px,8px)}
	.cn-discface{position:absolute;left:2px;top:2px;right:2px;bottom:2px;box-sizing:border-box;
		background:#fbf5e4;border:1px solid #6f5324;box-shadow:0 0 0 2px #fbf5e4 inset,0 0 0 3px #b28a43 inset;
		padding:5px;cursor:pointer;display:flex;flex-direction:column;gap:3px;color:#2b1c0c;overflow:hidden}
	/* 0.12.65：弃牌堆也要读得出「是哪张」——色带 + 卡号/日期 + 效果摘要，
	 * 字号同样按 --cn-inv 反缩放（地图缩小时屏幕字高恒定）。 */
	.cn-disc-band{font:700 calc(12px * clamp(1, var(--cn-inv,1), 2.4))/1.25 sans-serif;color:#fff;
		background:#8a5a2b;padding:2px 5px;overflow:hidden;
		display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
	.cn-disc-band.s{background:#7c8794}
	.cn-disc-band.t{background:#b08a2e}
	.cn-disc-top{display:flex;align-items:baseline;gap:5px;flex-wrap:nowrap}
	.cn-disc-no{font:700 calc(21px * clamp(1, var(--cn-inv,1), 2.6))/1 Georgia,serif;color:#7a2018}
	.cn-disc-date{font:700 calc(10px * clamp(1, var(--cn-inv,1), 2.8))/1.25 sans-serif;color:#5a4a2a;
		flex:1 1 auto;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	.cn-disc-eff{font:calc(11.5px * clamp(1, var(--cn-inv,1), 2.6))/1.35 sans-serif;color:#4b3212;
		overflow:hidden;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical}
	/* 0.12.66 用户反馈「多行带色块才像实体卡」：效果不再用「· 」串成一段，
	 * 改为逐条信息行——左色块短标签（军/堡/政/D/热/标/战/特/前）+ 内容 + 右对齐数值。
	 * 弃牌堆与成就槽共用；字号继续按 --cn-inv 反缩放（地图缩小时屏幕字高不变）。 */
	/* 0.12.67 用户反馈「小色块不明显、空间没利用好、数字不够明显」：
	 * 照实体卡（豪华版成就卡）改**整行色带**——颜色即信息类型（君主黄 / 议会红 /
	 * 清教黑 / 爱尔兰绿 / 苏格兰蓝 / 天主教紫 / 军队各色 / 要塞棕 / 热忱黑），
	 * 数值放大加粗、行高等分剩余空间。 */
	.cn-irs{display:flex;flex-direction:column;gap:1px;min-height:0;overflow:hidden}
	.cn-disc-rows{flex:1 1 auto;margin-top:2px;
		padding-bottom:calc(16px * clamp(1, var(--cn-inv,1), 3.2))}
	/* 0.12.67：弃牌堆张数改为横贯底部的信息条（旧角标会压住最后一行）。 */
	#cnpile_discard .cn-pile-n{left:4px;right:4px;bottom:4px;padding:1px 0;text-align:center;
		background:#2b1c0c;border:1px solid #2b1c0c;color:#f5e9c8;
		font:700 calc(9px * clamp(1, var(--cn-inv,1), 2.6))/1.3 sans-serif;letter-spacing:.04em}
	.cn-disc-rows .cn-ir,.cn-as-req .cn-ir{flex:1 1 0}
	.cn-ir{display:flex;align-items:center;justify-content:space-between;gap:4px;
		box-sizing:border-box;min-height:0;
		max-height:calc(30px * clamp(1, var(--cn-inv,1), 3.2));
		padding:calc(1px * clamp(1, var(--cn-inv,1), 2.6)) calc(4px * clamp(1, var(--cn-inv,1), 3))}
	.cn-ir-t{flex:1 1 auto;min-width:0;
		font:700 calc(9.5px * clamp(1, var(--cn-inv,1), 2.7))/1.15 sans-serif;
		white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	.cn-ir-v{flex:0 0 auto;font:700 calc(13px * clamp(1, var(--cn-inv,1), 2.7))/1 Georgia,serif;
		letter-spacing:.02em}
	.cn-disc-top{border-bottom:1px solid #c9b27a;padding-bottom:2px}
	/* 2026-11-17：算子陈列层——169 枚切图全部上图，按四块板面分组，逐枚带 id/语义待核。
	 * 这些算子除 6 要塞外无实测格坐标(N-06)，故只做陈列供逐枚核对，不臆造游戏格位置；默认展开可收起。 */
	.cn-tray{width:100%;font:12px/1.5 sans-serif}
	.cn-tray .ct-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:4px 6px}
	.cn-tray .ct-cell{border:1px solid #bbb;background:#efefef;display:flex;flex-direction:column;
		align-items:center;justify-content:center;min-height:58px;padding:2px;overflow:hidden}
	.cn-tray .ct-cell img{max-width:100%;max-height:46px;width:auto;height:auto;object-fit:contain;display:block}
	.cn-tray .ct-id{font:9px/1.12 monospace;color:#333;margin-top:2px;text-align:center;
		max-width:100%;max-height:21px;overflow:hidden}
	.cn-tray .ct-id.cB{color:#556}
	.cn-tray .ct-id.cC{color:#a33}
	.cn-tray .ct-cat{padding:3px 6px;background:#dfe6ee;border-top:1px solid #999;border-bottom:1px solid #ccc;
		font-weight:700;color:#234}
	.cn-tray .ct-note{font-size:11px;color:#555;padding:4px 6px;line-height:1.4}
	/* 2026-11-23 S3：卡面完整铺开，桌面与窄屏均不出现滚动条（靠换行/缩字号适配）。 */
	#cncards{left:50%;top:50%;transform:translate(-50%,-50%);width:400px;max-width:calc(100vw - 24px);max-height:none;overflow:visible;padding:6px 8px;z-index:39}
	#cncards h4{margin:0 0 4px;font-size:12px;font-weight:400;background:#e6e6e6;padding:2px 5px;border:1px solid #999}
	#cncards .cn-eff{margin:1px 0}
	/* 0.12.47 政治轨：6 枚实体算子（正面 / 议会侧 FREE 背面 + 效果标记）+ 36 格逐格命中区 */
	#cnpoltrack{position:absolute;inset:0;pointer-events:none;z-index:3}
	#cnpolcells{position:absolute;inset:0;pointer-events:none}
	.cn-polcell{position:absolute;box-sizing:border-box;border:1px dashed transparent;pointer-events:auto;cursor:help}
	.cn-polcell:hover{border-color:rgba(0,0,0,.55);background:rgba(255,255,255,.18)}
	.cn-polcell.cur{box-shadow:0 0 0 2px rgba(255,213,74,.85) inset}
	.cn-polmark{position:absolute;transform:translate(-50%,-50%);width:88px;height:74px;z-index:2;
		pointer-events:auto;cursor:help;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}
	.cn-polmark .cn-pm-img{width:100%;height:100%;object-fit:contain;display:block}
	.cn-polmark .cn-pm-lb{display:none}
	.cn-polmark .cn-pm-ar{position:absolute;right:-7px;top:-7px;background:#fff;border:1px solid #111;
		font:700 11px/1.3 sans-serif;padding:0 3px;color:#a01b1b}
	.cn-polmark.up .cn-pm-ar{color:#15507a}
	.cn-polmark.mv{filter:drop-shadow(0 0 5px rgba(255,213,74,.95))}
	.cn-polmark .cn-pm-fx{position:absolute;right:-12px;bottom:-10px;width:34px;height:34px;object-fit:contain;
		filter:drop-shadow(0 0 1px #000)}
	/* 2026-11-23 S2：A–F 行标签 + 每格印刷目标数徽标（用 --cn-inv 抗地图缩放） */
	.cn-polrow{position:absolute;transform:translate(-50%,-50%);pointer-events:none;z-index:2;white-space:nowrap;
		background:rgba(255,255,255,.85);border:1px solid #333;padding:0 3px;color:#111;
		font:700 calc(14px * clamp(1, var(--cn-inv,1), 3))/1.15 sans-serif}
	.cn-polflip{position:absolute;transform:translate(-50%,-50%);pointer-events:none;z-index:2;white-space:nowrap;
		background:rgba(255,255,255,.85);border:1px solid #8a6d2f;padding:0 3px;color:#6b4f16;
		font:700 calc(12px * clamp(1, var(--cn-inv,1), 3))/1.15 sans-serif}
	.cn-pt{display:none;position:absolute;transform:translate(-50%,-50%);pointer-events:none;z-index:2;
		min-width:calc(15px * clamp(1, var(--cn-inv,1), 3));height:calc(15px * clamp(1, var(--cn-inv,1), 3));box-sizing:border-box;
		line-height:calc(13px * clamp(1, var(--cn-inv,1), 3));text-align:center;background:rgba(255,255,255,.82);
		border:1px solid #333;color:#111;font:700 calc(11px * clamp(1, var(--cn-inv,1), 3))/1 sans-serif}
	/* 2026-11-23 七行版：版图每行左缘印刷评级字母（上组 AABCCDF / 下组 ABCDDFF） */
	.cn-pr{display:none;position:absolute;transform:translate(-50%,-50%);pointer-events:none;z-index:2;white-space:nowrap;
		background:rgba(255,255,255,.88);border:1px solid #333;padding:0 2px;color:#111;
		font:700 calc(12px * clamp(1, var(--cn-inv,1), 3))/1.15 sans-serif}
	.cn-itcell{position:absolute;box-sizing:border-box;border:1px dashed transparent;pointer-events:auto;cursor:help}
	.cn-itcell:hover{border-color:rgba(0,0,0,.5);background:rgba(255,255,255,.18)}
	.cn-itcell.cur{box-shadow:0 0 0 2px rgba(40,120,60,.8) inset}
	.cn-itcell.bottom{border-color:rgba(40,120,60,.25)}
	/* 2026-11-24 用户反馈：去掉地图上叠加的格子虚线框；命中区保留，悬浮文本照常。 */
	.cn-reg,.cn-polcell,.cn-itcell,.cn-spot{border-color:transparent!important;background:transparent!important}
	.cn-polcell.cur,.cn-itcell.cur{box-shadow:none!important}
	.cn-reg.blue{border-color:transparent!important}
	/* 0.12.45 用户裁决：Irish Troubles 绿底方标换实体贴图 cn.af.42（conf A，semantic_map 直读）。
	 * 长条牌按比例缩放到 p98 三格之一；仍保留 title 说明，位置逻辑不变。 */
	#cnitmark{position:absolute;transform:translate(-50%,-50%);box-sizing:border-box;width:100px;height:56px;
		pointer-events:auto;cursor:help}
	#cnitmark img{width:100%;height:100%;object-fit:contain;display:block;
		filter:drop-shadow(0 0 2px rgba(0,0,0,.45))}
	/* 0.12.44 成就展示区三槽（版图印刷 AVAILABLE ACHIEVEMENTS） */
	#cnachbox{position:absolute;inset:0;pointer-events:none;z-index:4}
	.cn-achslot{position:absolute;box-sizing:border-box;pointer-events:auto;cursor:pointer;
		border:1px solid #5e441c;background:#fbf5e4;
		box-shadow:0 0 0 2px #fbf5e4 inset,0 0 0 3px #b28a43 inset;padding:4px 6px;overflow:hidden;
		display:flex;flex-direction:column;gap:2px;font:calc(14px * var(--cn-inv,1))/1.35 sans-serif;color:#111}
	.cn-achslot.empty{border:2px dashed rgba(255,255,255,.88);background:rgba(255,255,255,.10);color:#fff;
		align-items:center;justify-content:center;font-size:20px;text-shadow:0 1px 2px #000}
	.cn-achslot.buy{border-color:#1f6b3a;box-shadow:0 0 0 2px #9ed7a8 inset;cursor:pointer}
	.cn-achslot .cn-achslot-k{font:700 calc(19px * var(--cn-inv,1))/1.1 Georgia,serif;color:#7a2018;letter-spacing:.03em}
	.cn-achslot .cn-achslot-n{font:700 calc(15px * var(--cn-inv,1))/1.25 Georgia,"Songti SC",serif;color:#2b1c0c;
		overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
	.cn-achslot .cn-achslot-c{font:700 calc(13.5px * var(--cn-inv,1))/1.3 sans-serif;color:#8a5a2b}
	.cn-achslot .cn-achslot-c .cn-av{color:#8a1d1d;font-size:calc(15px * var(--cn-inv,1))}
	.cn-achslot .cn-achslot-c .cn-ap{color:#1f6b3a;font-size:calc(15px * var(--cn-inv,1))}
	.cn-achslot .cn-achslot-b{font:700 calc(12px * var(--cn-inv,1))/1.3 sans-serif;color:#1f6b3a;background:#e6f3e6;padding:0 3px;align-self:flex-start}
	/* 0.12.65：槽内改「摘要卡」——旧版把 300px 完整卡面 scale(.9) 塞进小槽，整幅地图
	 * 缩放后正文只剩 4-5px（用户反馈看不清）。现按 --cn-inv 反缩放排四行关键信息：
	 * 卡号+VP / 卡名 / 热忱 / 前提；完整卡面留给点击弹窗。 */
	.cn-achslot-face{pointer-events:none;display:flex;flex-direction:column;gap:2px;min-height:0;overflow:hidden;
		flex:1 1 0}
	.cn-as-ch{display:flex;align-items:baseline;justify-content:space-between;gap:4px}
	.cn-as-no{font:700 calc(18px * clamp(1, var(--cn-inv,1), 3.2))/1.1 Georgia,serif;color:#7a2018}
	.cn-as-vp{font:700 calc(11px * clamp(1, var(--cn-inv,1), 2.4))/1.2 sans-serif;color:#fff;
		background:#7a2018;padding:0 3px;white-space:nowrap}
	.cn-as-name{font:700 calc(14px * clamp(1, var(--cn-inv,1), 3.4))/1.2 Georgia,"Songti SC",serif;
		color:#2b1c0c;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
	.cn-as-cost{flex:1 1 0}
	.cn-as-req{display:flex;flex-direction:column;min-height:0;overflow:hidden;gap:1px;flex:1 1 auto}
	.cn-as-buy{font:700 calc(10.5px * clamp(1, var(--cn-inv,1), 2.2))/1.2 sans-serif;color:#1f6b3a;
		background:#e6f3e6;padding:0 3px;align-self:flex-start}
	/* 2026-11-24：成就卡前提对应轨道格/要塞高亮（display 覆盖 A3 的常隐）。 */
	.cn-ach-hl{display:block!important;outline:3px solid #e8b000!important;outline-offset:-2px;
		background:rgba(255,214,0,.45)!important;box-shadow:0 0 12px 4px rgba(232,176,0,.7)!important;z-index:40!important}
	.cn-achslot .cn-achslot-q{font:calc(12px * var(--cn-inv,1))/1.3 sans-serif;color:#5a4a2a;overflow:hidden;
		display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
	/* 2026-11-23 S3：成就卡完整卡面（点三槽打开），沿用同一套羊皮纸双线框。 */
	.cn-achface{width:300px;max-width:100%;background:#fbf5e4;border:1px solid #6f5324;
		box-shadow:0 0 0 2px #fbf5e4 inset,0 0 0 3px #b28a43 inset;padding:7px 9px;color:#111}
	.cn-af-h{display:flex;align-items:center;gap:6px;padding-bottom:3px;border-bottom:1px solid #c9b27a}
	.cn-af-no{font:700 13px/1.2 Georgia,serif;background:#7a2018;color:#fff;padding:1px 5px}
	.cn-af-kind{font:700 10px/1.4 sans-serif;color:#7a5a2a;letter-spacing:.05em}
	.cn-af-name{font:700 16px/1.3 Georgia,"Songti SC",serif;color:#2b1c0c;padding:5px 0 2px}
	.cn-af-en{font:italic 10px/1.3 Georgia,serif;color:#6b5630;padding-bottom:4px}
	.cn-af-req{font:700 11px/1.45 sans-serif;color:#fff;background:#8a5a2b;padding:2px 5px;margin-bottom:3px}
	.cn-af-num{font:11.5px/1.5 sans-serif;color:#5a4a2a}
	.cn-af-num b{font:700 14px/1 Georgia,serif;color:#7a2018}
	.cn-af-sp{font:11.5px/1.45 sans-serif;color:#4b3212;background:rgba(255,255,255,.62);
		border-left:3px solid #a8862a;padding:3px 5px;margin-top:4px}
	.cn-ach-buy{font:700 12px/1.4 sans-serif;background:#e6e6e6;color:#111;border:1px solid #333;
		padding:3px 10px;margin-top:8px;cursor:pointer}
	/* 算子旁弹窗：与 #fjpopup / #sdpopup 同款（灰标题条 + 按钮 + 脚注），fixed、无遮罩 */
	#cnpiecePop{position:fixed;z-index:975;background:#fff;color:#111;border:1px solid #000;
		box-shadow:0 2px 6px rgba(0,0,0,.35);font:calc(12px * clamp(1, var(--cn-pop,1), 1.5))/1.5 sans-serif;
		min-width:180px;max-width:min(310px,92vw);padding:0;display:flex;flex-direction:column;gap:2px}
	#cnpiecePop[hidden]{display:none}
	#cnpiecePop .cpp-h{background:gainsboro;border-bottom:1px solid #000;padding:4px 8px;font-weight:700;font-size:calc(12px * clamp(1, var(--cn-pop,1), 1.5))}
	#cnpiecePop .cpp-body{padding:6px 8px 0}
	#cnpiecePop .cpp-row{margin:0 0 2px}
	#cnpiecePop .cpp-row.cpp-lead{color:#333}
	#cnpiecePop .cpp-acts{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:4px 8px}
	#cnpiecePop .cpp-acts button{font-family:inherit;font-size:calc(12px * clamp(1, var(--cn-pop,1), 1.5));line-height:1.4;min-width:96px;text-align:left;
		background:gainsboro;color:#111;border:1px solid #333;border-radius:0;outline:1px solid #000;
		padding:3px 8px;cursor:pointer}
	#cnpiecePop .cpp-acts button:hover{background:#222;color:#fff}
	#cnpiecePop .cpp-none{font-size:calc(11.5px * clamp(1, var(--cn-pop,1), 1.5));color:#555}
	#cnpiecePop .cpp-foot{padding:4px 8px;margin-top:2px;font-size:calc(10.5px * clamp(1, var(--cn-pop,1), 1.5));color:#555;border-top:1px dotted #999}
	#cnachvp{position:absolute;transform:translate(-100%,0);background:#fff;border:1px solid #111;
		padding:1px 6px;font:700 12px/1.4 sans-serif;color:#111;pointer-events:none;white-space:nowrap}
	/* 2026-11-23 S3：仿 pic7439498——羊皮纸双线框 / 顶部卡号+牌堆色带 / 大号史实日期为主标题 /
	 * 效果两列（军队、要塞、政治、DRM、热忱、标记），特别事件与战术战斗整行。卡名缺源不臆造。 */
	.cn-card{position:relative;background:#fbf5e4;border:1px solid #6f5324;
		box-shadow:0 0 0 2px #fbf5e4 inset,0 0 0 3px #b28a43 inset;padding:6px 8px 7px}
	.cn-card-h{display:flex;align-items:center;gap:5px;padding:0 0 4px;border-bottom:1px solid #c9b27a}
	.cn-card-no{font:700 14px/1.2 Georgia,serif;background:#7a2018;color:#fff;padding:1px 7px}
	.cn-card-deck{font:700 10.5px/1.4 sans-serif;padding:0 6px;color:#fff;background:#8a5a2b}
	.cn-card-deck.s{background:#7c8794}
	.cn-card-deck.t{background:#b08a2e}
	.cn-card-unk{font:10.5px/1.4 sans-serif;color:#7a5a2a}
	.cn-card-date-title{font:700 22px/1.18 Georgia,"Songti SC",serif;color:#2b1c0c;letter-spacing:.01em;
		padding:5px 0 3px;border-bottom:2px double #b28a43}
	.cn-card-name{font:700 13.5px/1.35 Georgia,"Songti SC",serif;color:#4b3212;padding:3px 0 0}
	.cn-cols{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:5px}
	.cn-col{min-width:0}
	.cn-card-wide .cn-sec{margin-top:2px}
	.cn-card-date{font:10.5px/1.3 sans-serif;color:#7a5a2a;padding-top:3px;border-top:1px dotted #c9b27a;margin-top:4px}
	.cn-card .cn-sec{margin:0 0 4px;padding:2px 5px;border-left:3px solid #999;background:rgba(255,255,255,.62);
		font-size:13.5px;line-height:1.35}
	.cn-card .cn-sec b{display:block;font-size:11.5px;letter-spacing:.02em}
	.cn-eff{display:flex;align-items:flex-start;gap:5px;margin:1px 0}
	.cn-card .cn-sec .cn-chip{display:inline-block;padding:1px 6px;margin:2px 4px 0 0;color:#fff;
		font:700 12px/1.5 sans-serif;border:1px solid rgba(0,0,0,.3)}
	.cn-ef-ic{flex:0 0 16px;width:16px;height:16px;margin-top:1px;color:#444;
		display:flex;align-items:center;justify-content:center}
	.cn-ef-ic svg{display:block;width:16px;height:16px}
	.cn-dot{display:block;width:9px;height:9px;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
	.cn-ef-tx{flex:1;min-width:0}
	.cn-sec-army{border-left-color:#2f5d8a}
	.cn-sec-fort{border-left-color:#8a6d2f}
	.cn-sec-pol{border-left-color:#6b3f8a}
	.cn-sec-drm{border-left-color:#2f7f7a}
	.cn-sec-zeal{border-left-color:#c96a2b}
	.cn-sec-mark{border-left-color:#666}
	.cn-sec-battle{border-left-color:#b04444}
	.cn-sec-special{border-left-color:#a8862a;background:#fdf6df}
	.cn-card .cn-sec-army b{color:#1f4a78}
	.cn-card .cn-sec-fort b{color:#6b4f16}
	.cn-card .cn-sec-pol b{color:#4e2a70}
	.cn-card .cn-sec-drm b{color:#1f5f5a}
	.cn-card .cn-sec-zeal b{color:#a0500f}
	.cn-card .cn-sec-battle b{color:#8c2f2f}
	.cn-card .cn-sec-special b{color:#7a5f12}
	.cn-unit{display:inline-flex;align-items:center;gap:4px;border:1px solid #bbb;background:#fff;
		padding:1px 5px;margin:3px 4px 0 0;font-size:12px;vertical-align:middle}
	.cn-unit img{width:30px;height:auto;display:block}
	.cn-unit.off{opacity:.45}
	.cn-unit.off span{text-decoration:line-through}
	.cn-unit-grid{display:flex;flex-wrap:wrap;gap:3px;padding:4px 6px}
	.cn-units{border-bottom:1px solid #ccc;background:#eef4ee}
	.cn-units .cn-units-h{padding:4px 6px;font-weight:700;color:#1f4a2a;background:#dfeade;border-bottom:1px solid #b9cbb9}
	#cnunits .cn-units-note{padding:3px 6px;font-size:11px;color:#555}
	/* 0.12.44 撤销按钮（动作条末尾；不做成动作组） */
	#cnundo{background:#eee;color:#333;font-weight:700}
	#cnundo:disabled{opacity:.45;cursor:default}
	/* 0.12.44 日志分类标记（CN 专属；不改 play.css 的 10 类色板） */
	#log .cn-lg-army{color:#7a1f1f;font-weight:700}
	#log .cn-lg-unit{color:#7a4a1f;font-weight:700}
	#log .cn-lg-loc{color:#1f6b3a;border-bottom:1px dotted #1f6b3a}
	#log .cn-lg-card{background:#e8eefb;border:1px solid #9db2d8;border-radius:3px;padding:0 3px;color:#1b3a6b}
	#log .cn-lg-dice{font-family:monospace;font-weight:700;background:#fff3c4;padding:0 3px;color:#111}
	#log .cn-lg-zeal{color:#b35a12;font-weight:700}
	#log .cn-lg-track{color:#5b2f8a;font-weight:700}
	#log .cn-lg-mark{color:#1f5f5a}
	@media(max-width:820px){.cn-float{left:8px!important;right:8px!important;width:auto!important;
		top:auto!important;bottom:8px!important;max-height:52vh}
		#cncards{max-height:none;overflow:visible;bottom:42px!important}
		.cn-card{padding:4px 6px}
		.cn-card-date-title{font-size:18px}
		.cn-cols{grid-template-columns:1fr}
		.cn-card .cn-sec{font-size:12.5px;line-height:1.3}
		.cn-card-title{font-size:15px}
		.cn-achslot{font-size:12px;padding:4px 5px}
		.cn-achslot .cn-achslot-n{font-size:13px}
		.cn-achslot .cn-achslot-k{font-size:16px}
		/* 2026-11-20：动作条收成 6 个组按钮后，窄屏用 11px 字号一行放得下；
		 * 四钮已删；窄屏动作条由共享样式保持单行。 */
		body.cn #actionbar{gap:4px}
		body.cn #actionbar button{font-size:11px;padding:0 5px;height:25px;line-height:23px}
	}
	`
	document.head.appendChild(st)
}

/* 拖动浮层：标题栏 pointer 拖动，位置记忆到 sessionStorage。
 * 不用指针捕获（H43：捕获会把 click 目标改写成坞自身）；move/up 挂 document。 */
/* 2026-11-24：成就卡/小窗弹窗可拖动（CN 局部，不改公共 play.js）。
 * 给 #infoview.compact .mbox 的标题栏绑拖动 + sessionStorage 位置记忆。 */
function cnMakePopupDraggable() {
	const m = $("infoview"), box = m && m.querySelector(".mbox"), h3 = m && m.querySelector("h3")
	if (!box || !h3) return
	/* 0.12.65：位置记忆每次打开都要套用。旧实现 dataset 提前 return，只有首次生效，
	 * 之后每次点开都回默认位置、继续压政治轨。 */
	try {
		const p = sessionStorage.getItem("cn:float:infoview")
		if (p) {
			const q = p.split("|")
			const lx = parseInt(q[0], 10) || 0, ly = parseInt(q[1], 10) || 0
			box.style.left = Math.max(0, Math.min(lx, (window.innerWidth || 1440) - 60)) + "px"
			box.style.top = Math.max(0, Math.min(ly, (window.innerHeight || 900) - 40)) + "px"
		}
	} catch (err) { }
	if (box.dataset.cnDrag === "1") return
	box.dataset.cnDrag = "1"
	let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false
	h3.style.cursor = "move"; h3.style.userSelect = "none"
	h3.addEventListener("pointerdown", function (e) {
		if (e.target && e.target.tagName === "BUTTON") return
		dragging = true; const r = box.getBoundingClientRect()
		ox = r.left; oy = r.top; sx = e.clientX; sy = e.clientY
		box.style.left = ox + "px"; box.style.top = oy + "px"
		if (e.preventDefault) e.preventDefault()
	})
	document.addEventListener("pointermove", function (e) {
		if (!dragging) return
		box.style.left = Math.max(0, Math.min(ox + e.clientX - sx, window.innerWidth - 80)) + "px"
		box.style.top = Math.max(0, Math.min(oy + e.clientY - sy, window.innerHeight - 40)) + "px"
	})
	document.addEventListener("pointerup", function () {
		if (!dragging) return; dragging = false
		try { sessionStorage.setItem("cn:float:infoview", box.style.left + "|" + box.style.top) } catch (err) { }
	})
}
function makeDraggable(el, handle) {
	if (!el || !handle) return
	let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false
	handle.addEventListener("pointerdown", function (e) {
		if (e.target && e.target.classList && e.target.classList.contains("cf-x")) return
		dragging = true
		const r = el.getBoundingClientRect()
		ox = r.left; oy = r.top; sx = e.clientX; sy = e.clientY
		el.style.left = ox + "px"; el.style.top = oy + "px"; el.style.right = "auto"; el.style.bottom = "auto"
		if (e.preventDefault) e.preventDefault()
	})
	document.addEventListener("pointermove", function (e) {
		if (!dragging) return
		let nx = ox + (e.clientX - sx), ny = oy + (e.clientY - sy)
		nx = Math.max(0, Math.min(nx, window.innerWidth - 80))
		ny = Math.max(0, Math.min(ny, window.innerHeight - 40))
		el.style.left = nx + "px"; el.style.top = ny + "px"
	})
	document.addEventListener("pointerup", function (e) {
		if (!dragging) return
		dragging = false
		try { sessionStorage.setItem("cn:float:" + el.id, el.style.left + "|" + el.style.top) } catch (err) { }
	})
	try {
		const pos = sessionStorage.getItem("cn:float:" + el.id)
		if (pos) { const p = pos.split("|"); el.style.left = p[0]; el.style.top = p[1]; el.style.right = "auto"; el.style.bottom = "auto" }
	} catch (err) { }
}

/* ---------------- 版图层 ---------------- */
function buildBoard() {
	const map = $("map")
	if (!map) return
	polMoveMem = { turn: 0, last: null, mv: {} }
	cnCardKey = null; cnCardDismissed = {}
	while (map.firstChild) map.removeChild(map.firstChild)
	document.body.classList.remove("fj", "os", "wmte")
	/* 会话 6：给共享 SOS_TIP 版图文字提示一个可识别的 body 类（currentKey() 据此选 cruel-necessity 热区）。 */
	document.body.classList.add("cn")
	document.documentElement.classList.remove("fjpre", "ospre", "wmtepre")
	map.style.backgroundImage = "url('" + img(D.BOARD.img) + "')"
	map.style.backgroundSize = BOARD_W + "px " + BOARD_H + "px"
	map.style.backgroundPosition = OFFSET_X + "px " + OFFSET_Y + "px"
	map.style.backgroundRepeat = "no-repeat"

	/* 要塞标记（实测 med 点位） */
	const forts = document.createElement("div")
	for (const id in D.BOARD.forts) {
		const f = D.BOARD.forts[id]
		const p = toMap(f.cx, f.cy)
		const el = document.createElement("div")
		el.className = "cn-fort"
		el.id = "cnfort_" + id
		el.style.left = p.x + "px"
		el.style.top = p.y + "px"
		el.dataset.fort = id
		/* 实卡算子贴图 + 强度角标 + 小字城名（归属由算子面区分，不再写文字） */
		const fi = document.createElement("img")
		fi.className = "cn-fimg"; fi.alt = f.zh || id; fi.draggable = false
		const fv = document.createElement("span"); fv.className = "cn-fv"
		const fvStrong = document.createElement("span"); fvStrong.className = "cn-str"; fv.appendChild(fvStrong)
		const fvRing = document.createElement("span"); fvRing.className = "cn-ring"; fv.appendChild(fvRing)
		const fn = document.createElement("span"); fn.className = "cn-fn"; fn.textContent = f.zh || id
		const faBlue = document.createElement("span"); faBlue.className = "cn-fa-blue"; faBlue.textContent = "▲"
		const faRed = document.createElement("span"); faRed.className = "cn-fa-red"; faRed.textContent = "▼"
		el.appendChild(fi); el.appendChild(fv); el.appendChild(fn)
		el.appendChild(faBlue); el.appendChild(faRed)
		el.dataset.cnpiece = "1"
		el.addEventListener("click", function (ev) {
			const vv = window.view || {}
			const st = (vv.forts || {})[id] || {}
			togglePiecePop(ev, id, f.zh || id, [
				"归属：" + (st.owner === "parliament" ? "议会派" : "王党"),
				"强度：" + (st.strength == null ? "?" : st.strength),
				"环档位：" + (st.ring == null ? "?" : st.ring)
			])
		})
		forts.appendChild(el)
	}
	map.appendChild(forts)
	/* Zeal 标记：实体算子 cn.bf.03 + 数字角标（S2） */
	const z = document.createElement("div")
	z.className = "cn-zeal"
	z.id = "cnzeal"
	const zi = document.createElement("img")
	zi.className = "cn-z-image"; zi.alt = "热忱"; zi.draggable = false
	zi.src = img("art/cn/counters/cn.bf.03.png")
	const zv = document.createElement("span"); zv.className = "cn-zv"; zv.textContent = "0"
	z.appendChild(zi); z.appendChild(zv)
	map.appendChild(z)
	buildRegions(map)
	buildSpots(map)
	buildDeckLayer(map)
	buildPoliticalLayer(map)
	buildAchievementsLayer(map)
	buildInfuseLayer(map)
	bindRegionTip(map)
	/* 2026-11-23 S2：#cncards 保留固定卡面面板（自动弹出、× 关闭、菜单重开）。
	 * #cnpanel / #cntray 两个 .cn-float 容器与 #cndock 四钮均已删除，
	 * 局面/算子改由齿轮菜单调用 openActionPopup(...,{wide:true})。 */
	if (!$("cncards")) {
		const cards = document.createElement("div")
		cards.id = "cncards"
		cards.className = "cn-float"
		const ch = document.createElement("div")
		ch.className = "cf-h"
		const cl = document.createElement("span"); cl.textContent = "当前事件卡"
		const cx = document.createElement("span"); cx.className = "cf-x"; cx.textContent = "×"
		ch.appendChild(cl); ch.appendChild(cx)
		cards.appendChild(ch)
		const cbody = document.createElement("div"); cbody.id = "cncardsbody"; cards.appendChild(cbody)
		document.body.appendChild(cards)
		cx.addEventListener("click", function () { cnCloseCards() })
	}
	/* 2026-11-24：恢复「隐藏地图算子」记忆。 */
	try { if (sessionStorage.getItem("cn:hideent") === "1") document.body.classList.add("cn-hideent") } catch (err) { }
	built = true
}

/* ---------------- 顶栏 KPI（CN 专用） ----------------
 * play.js 的 renderInfoBar 是苏联黎明的字段（时代 / 政治 / 行动点 / 昼黑夜牌堆），
 * CN 的 view 没有这些字段 → 顶栏会显示「时代 undefined 经济阶段 undefined」。
 * 本剧本自填 infobar，不动平台文件；#prompt 仍归平台。 */
function renderInfo(v) {
	const bar = $("infobar")
	if (!bar) return
	const kpi = function (cls, label, val) {
		return SOS_kpi(cls, label, val)
	}
	let low = null
	;(v.tracks || []).forEach(function (t) {
		const st = v.pol[t.id] || {}
		if (!low || (st.r || 0) > (low.r || 0)) low = { id: t.id, zh: t.zh, r: st.r || 0 }
	})
	const parts = []
	parts.push(kpi("turn", "回合", v.turn))
	parts.push(kpi("ap", "热忱", v.zeal + "/" + v.zealMax))
	parts.push(kpi("pol", "最低轨", low ? (esc(low.zh) + " " + printRowRating(low.id, low.r)) : "-"))
	parts.push(kpi("decks", "牌堆", esc((v.deck && v.deck.zh) || "") + " 余 " + ((v.deck && v.deck.remaining) || 0)))
	parts.push(kpi("epoch", "战况", "胜 " + v.battles.wins + " · 负 " + v.battles.losses))
	if (v.infuseTarget) parts.push(kpi("drm", "+1 DRM", esc(argLabel("infuse_zeal", v.infuseTarget, v))))
	bar.innerHTML = parts.join("")
	bar.title = "回合数据：热忱越高越能买成就卡；任一政治轨落到 F 即败。"
}

/* ---------------- 渲染：要塞 / Zeal ---------------- */
function renderMapPieces(v) {
	;(v.fortDefs || []).forEach(function (fd) {
		const el = $("cnfort_" + fd.id)
		if (!el) return
		const st = v.forts[fd.id] || {}
		const owner = st.owner === "parliament" ? "议会" : "王党"
		/* 实卡算子贴图：议会面 = 红十字设防标记，王党面 = 皇家纹章；强度走角标。 */
		const fi = el.querySelector(".cn-fimg")
		if (fi) {
			const src = img("art/cn/counters/" + (st.owner === "parliament" ? FORT_IMG.parliament : FORT_IMG.royalist) + ".png")
			if (fi.getAttribute("src") !== src) fi.setAttribute("src", src)
		}
		const num = el.querySelector(".cn-str")
		if (num) num.textContent = String(st.strength == null ? "?" : st.strength)
		const ring = el.querySelector(".cn-ring")
		if (ring) ring.textContent = (st.ring == null || st.ring === st.strength) ? "" : ("/" + st.ring)
		el.title = (fd.zh || fd.id) + " · 强度 " + st.strength + " · 环档位 " + (st.ring == null ? "?" : st.ring) + " · " + owner +
			" · 可设防/围攻时点击"
		el.classList.toggle("roy", st.owner !== "parliament")
		/* v0.12.69：计分箭头按 D.BOARD.forts[].vp + 当前归属切显隐；london 0/0 两枚皆隐。 */
		const fvp = (((D.BOARD || {}).forts || {})[fd.id] || {}).vp || {}
		const faB = el.querySelector(".cn-fa-blue")
		const faR = el.querySelector(".cn-fa-red")
		if (faB) faB.style.display = (st.owner === "parliament" && (fvp.blue || 0) > 0) ? "" : "none"
		if (faR) faR.style.display = (st.owner !== "parliament" && (fvp.red || 0) > 0) ? "" : "none"
		const a = A("fortify"), b = A("besiege")
		const clickable = (a && Array.isArray(a) && a.indexOf(fd.id) >= 0) || (b && Array.isArray(b) && b.indexOf(fd.id) >= 0)
		el.classList.toggle("clickable", !!clickable)
	})
	const zc = (v.board.zeal_cells || []).filter(function (c) { return c.n === v.zeal })[0]
	const z = $("cnzeal")
	if (z) {
		if (zc) {
			const p = toMap(zc.cx, zc.cy)
			z.style.left = p.x + "px"
			z.style.top = p.y + "px"
		}
		const zi = z.querySelector(".cn-z-image")
		if (zi) zi.src = img("art/cn/counters/cn.bf.03.png")
		const zv = z.querySelector(".cn-zv")
		if (zv) zv.textContent = String(v.zeal)
		z.title = "热忱 " + v.zeal + "/" + v.zealMax + " · 实体算子 Zeal Points"
	}
}

/* ---------------- 不规则区域层：4 大区 × 5 格（编号 5→1）+ 伦敦 0 区 ----------------
 * 用户 2026-11-17 澄清：旗子所在的"格子"=深色粗线(部分蓝线)隔开的不规则区域，
 * 红数字=区域推进编号 0-5；旗徽本身不定位。用户 2026-11-18 补充：每个大区都是 5-4-3-2-1
 * 五格，Hull 等 6 城是要塞（点），不是推进格。区域中心/编号来自用户标注 ground truth，
 * 坐标 conf=pending；本层默认显示，坞上"区域"可整层关掉。 */
/* 军队切图：语义表 semantic_map.json 的 army 类逐枚实读文字（正面 Ready / 背面 DISORDERED）。
 * 印刷数字是原算子面值，不随事件修正变化；当前区号由 .cn-ab 徽标显示。 */
const ARMY_IMG = {
	north: { ready: "cn.bf.18", dis: "cn.bb.21" },     /* 4 NORTH / 3 NORTH DISORDERED */
	west: { ready: "cn.bf.19", dis: "cn.bb.20" },      /* 4 WEST / 3 WEST DISORDERED */
	ireland: { ready: "cn.bf.20", dis: "cn.bb.18" },   /* 3 IRELAND / 3 IRELAND DISORDERED */
	scotland: { ready: "cn.af.21", dis: "cn.ab.18" },  /* SCOTLAND 3 / 2 SCOTLAND DISORDERED */
}
/* 要塞控制算子贴图（04 §三）：红十字会设防标记 / 皇家纹章六边形，两枚一组，按归属换面 */
const FORT_IMG = { parliament: "cn.af.22", royalist: "cn.ab.21" }
/* 0.12.45 区域用途标注：依据 01_规则提取.md §5.1 [6.1] 推进/设防口径与 03_版图坐标.md。
 * 只写玩家侧可读的规则说明，不臆造印刷卡名/坐标。 */
function regionUse(r) {
	if (r.num === 0) return "伦敦外围入口：北/西军抵达 0 格即可围攻伦敦 [6.1.5]"
	if (r.zone === "ireland" && r.num === 1) return "爱尔兰军 1 格：再推进改为设防都柏林，满则 Irish Troubles [6.1.4]"
	if (r.zone === "scotland" && r.num === 1) return "苏格兰军 1 格：再推进改为北军推进 [6.1.4]"
	return "数字为推进格序，5→0 依次逼近伦敦 [6.1]"
}
/* 区域显示名：zh 已带数字（如「西部0区」）就不再拼 num，避免「西部0区 · 2 区」。 */
function regionLabel(r) {
	const zh = String((r && r.zh) || (r && r.id) || "")
	if (!zh) return ((r && r.num) != null ? r.num + " 区" : "")
	return /[0-9０-９]/.test(zh) ? zh : zh + " · " + r.num + " 区"
}
function armyPopData(r) {
	const vv = window.view || {}
	const st = (vv.armies || {})[r.zone] || {}
	const where = regionLabel(r)
	return {
		id: r.zone,
		title: (ARMY_ZH[r.zone] || r.zone) + " · " + where,
		rows: [
			"阵营：议会派对抗军 · 所在：" + where,
			"状态：" + (st.disordered ? "Disordered（混乱面）" : "Ready（待命）"),
			"强度：" + (st.strength == null ? "初始（无修正）" : "+" + st.strength + "（战败后果累积）"),
		],
	}
}
function buildRegions(map) {
	if ($("cnregions")) return
	const rv = D.BOARD && D.BOARD.regions_v2
	if (!rv || !rv.regions) return
	const layer = document.createElement("div")
	layer.id = "cnregions"
	layer.classList.add("on")
	rv.regions.forEach(function (r) {
		const p = toMap(r.cx, r.cy)
		const bx0 = toMap(r.box[0], r.box[1]), bx1 = toMap(r.box[2], r.box[3])
		const el = document.createElement("div")
		el.className = "cn-reg" + (r.blue ? " blue" : "")
		el.style.left = bx0.x + "px"; el.style.top = bx0.y + "px"
		el.style.width = (bx1.x - bx0.x) + "px"; el.style.height = (bx1.y - bx0.y) + "px"
		el.title = regionLabel(r) + " · " + regionUse(r)
		layer.appendChild(el)
		const lab = document.createElement("div")
		lab.className = "cn-rlbl"; lab.id = "cnrl_" + r.id
		lab.dataset.cnpiece = "1"
		lab.title = regionLabel(r) + " · " + regionUse(r)
		lab.addEventListener("click", function (ev) {
			togglePiecePop(ev, "region_" + r.id, regionLabel(r), [regionUse(r)], { noActs: true })
		})
		lab.style.left = p.x + "px"; lab.style.top = p.y + "px"
		lab.textContent = String(r.num)
		layer.appendChild(lab)
		const nm = document.createElement("div")
		nm.className = "cn-rname"; nm.id = "cnrn_" + r.id
		nm.style.left = p.x + "px"; nm.style.top = (p.y + 24) + "px"
		nm.textContent = r.zh
		layer.appendChild(nm)
		/* 军队算子（切图）：每区最多一支，army.pos==num 且 zone 匹配时显示 */
		const army = document.createElement("div")
		army.className = "cn-maparmy"; army.id = "cnarmy_" + r.zone + "_" + r.num
		army.dataset.cnpiece = "1"
		army.dataset.zone = r.zone
		army.dataset.num = String(r.num)
		/* 0.12.47：战线算子点击弹窗——标题用当前 pos，不拿区格号冒充；状态每帧可重放 */
		army.addEventListener("click", function (ev) {
			const d = armyPopData(r)
			togglePiecePop(ev, r.zone, d.title, d.rows, {
				verbs: ["campaign_army", "infuse_zeal"],
				argFor: { infuse_zeal: function (id) { return "army:" + id } },
				rebuild: function () {
					const vv = window.view || {}
					const st = (vv.armies || {})[r.zone] || {}
					if (st.pos !== r.num) return null
					return armyPopData(r)
				}
			})
		})
		/* 2026-11-21：150 宽算子居中压住本区；被占时红圈数字隐藏（算子自带「N 区」角标），
		 * 空区仍显示数字。偏移到 p.x+80 会整枚跨进邻区，是「地图与日志不符」的观感来源。 */
		const mid = { x: (bx0.x + bx1.x) / 2, y: (bx0.y + bx1.y) / 2 }
		army.style.left = mid.x + "px"; army.style.top = mid.y + "px"
		army.style.display = "none"
		layer.appendChild(army)
	})
	/* 8 个红圈事件标记（用户标注 ground truth，conf=pending）：只显卡号，不臆造语义 */
	const evs = rv.event_markers && rv.event_markers.markers
	if (evs && evs.length) evs.forEach(function (m) {
		const p = toMap(m.cx, m.cy)
		const el = document.createElement("div")
		el.className = "cn-evt"; el.id = "cnev_" + m.id
		el.style.left = p.x + "px"; el.style.top = p.y + "px"
		el.textContent = String(m.label)
		el.title = "事件标记 " + m.label
		layer.appendChild(el)
	})
	map.appendChild(layer)
}
function renderRegions(v) {
	const layer = $("cnregions"); if (!layer) return
	const rv = D.BOARD && D.BOARD.regions_v2
	if (!rv || !rv.regions) return
	rv.regions.forEach(function (r) {
		const zone = rv.zone_army && rv.zone_army[r.zone]
		if (!zone || !v.armies || !v.armies[zone]) return
		const st = v.armies[zone]
		const el = $("cnarmy_" + r.zone + "_" + r.num)
		if (!el) return
		const here = st.pos === r.num
		el.style.display = here ? "block" : "none"
		/* 被占区隐藏红圈数字：算子自带「N 区」角标，避免两套数字叠在一起 */
		const lab = $("cnrl_" + r.id)
		if (lab) lab.style.display = here ? "none" : "block"
		if (!here) return
		const spec = ARMY_IMG[zone] || {}
		const file = st.disordered ? (spec.dis || spec.ready) : spec.ready
		const zh = ARMY_ZH[zone] || zone
		el.className = "cn-maparmy " + zone + (st.disordered ? " dis" : "")
		el.innerHTML = ""
		if (file) {
			const im = document.createElement("img")
			im.src = img("art/cn/counters/" + file + ".png")
			im.alt = zh
			el.appendChild(im)
		}
		const b = document.createElement("span")
		b.className = "cn-ab"
		b.textContent = r.num + " 区"
		el.appendChild(b)
		/* 实体 +1 STRENGTH 标记：cn.af.11 真素材，不用自造角标；印在算子上的面值仍保持原样。 */
		if ((st.strength || 0) > 0) {
			const mk = document.createElement("img")
			mk.className = "cn-strmk"
			mk.src = img("art/cn/counters/cn.af.11.png")
			mk.alt = "+1 STRENGTH ×" + st.strength
			mk.title = "实体 +1 STRENGTH 标记 ×" + st.strength + "（战败后果累积）"
			el.appendChild(mk)
			if (st.strength > 1) {
				const mn = document.createElement("span")
				mn.className = "cn-strmk-n"
				mn.textContent = "×" + st.strength
				el.appendChild(mn)
			}
		}
		el.dataset.tip = zh + " · " + regionLabel(r) + (st.disordered ? " · 混乱面" : "") +
			((st.strength || 0) > 0 ? " · +1 STRENGTH ×" + st.strength : "")
	})
}

/* ---------------- 0.12.44 版图政治轨标记 ----------------
 * 用户反馈「没标记移动」：6 条政治轨此前只在隐藏面板画字母行，版图印刷表空着。
 * 坐标全部来自 board_coords.political_table（行 y 印刷实测/推定、列 x 推定），
 * 不新增坐标、不臆造。移动角标用「上次 render 对比本次」的纯 UI diff。 */
function polMoveInfo(v) {
	const cur = {}
	;(v.tracks || []).forEach(function (t) { cur[t.id] = (v.pol[t.id] || {}).r | 0 })
	if (!polMoveMem.last || v.turn !== polMoveMem.turn) {
		polMoveMem = { turn: v.turn, last: cur, mv: {} }
		return polMoveMem.mv
	}
	Object.keys(cur).forEach(function (k) {
		const d = cur[k] - polMoveMem.last[k]
		if (!d) return
		const net = (polMoveMem.mv[k] || 0) + d
		if (net) polMoveMem.mv[k] = net; else delete polMoveMem.mv[k]
	})
	polMoveMem.last = cur
	return polMoveMem.mv
}
function itCells() {
	const boxes = (D.BOARD && D.BOARD.regions && D.BOARD.regions.user_boxes && D.BOARD.regions.user_boxes.boxes) || []
	const b = boxes.filter(function (x) { return x && x.id === "p98" })[0]
	if (!b) return null
	const w = (b.x1 - b.x0) / 3
	const out = {}
	;["scotland", "parliament", "puritanism"].forEach(function (k, i) {
		const p = toMap(b.x0 + w * (i + 0.5), (b.y0 + b.y1) / 2)
		out[k] = p
	})
	return out
}
function trackGroup(tid) {
	const pt = D.BOARD && D.BOARD.political_table
	if (!pt || !pt.track_order) return "royalist"
	return (pt.track_order.parliament || []).indexOf(tid) >= 0 ? "parliament" : "royalist"
}
function ratingName(v, r) {
	return ((v && v.ratingNames) || ["A", "B", "C", "D", "E", "F"])[r] || String(r)
}
function polTarget(tid, r, ci) {
	const pt = D.BOARD.political_table
	const grp = (pt.groups || []).filter(function (x) { return x.name === trackGroup(tid) })[0]
	return grp && grp.targets && grp.targets[r] ? grp.targets[r][ci] : "?"
}
/* 目的格（上一行）的印刷数字；[8.7] 判定用这一格，不是当前格。 */
function polDest(tid, r, ci) {
	if (r <= 0) return null
	const n = polTarget(tid, r - 1, ci)
	return (typeof n === "number") ? n : null
}
/* 2026-11-23：评级提示按版图印刷行标签取（每组7行，上组 AABCCDF / 下组 ABCDDFF），
 * 规则层 ratingNames 仍是 A-F 六档，勿混用；第7行是翻面格，印刷字母 F。 */
function polRowCount(tid) {
	const pt = D.BOARD.political_table
	const grp = (pt.groups || []).filter(function (x) { return x.name === trackGroup(tid) })[0]
	return grp && grp.rows_y ? grp.rows_y.length : 6
}
function printRowRating(tid, r) {
	const pt = D.BOARD.political_table
	const grp = (pt.groups || []).filter(function (x) { return x.name === trackGroup(tid) })[0]
	return grp && grp.ratings && grp.ratings[r] ? grp.ratings[r] : ratingName(window.view || {}, r)
}
/* v0.12.69：F 格中文 flip.cells[].effect（用户确认）与英文 FLIP_CELL_EFFECTS 印刷转录同源重复，
 * 三处拼串统一走本 helper：F 行有中文 effect 时不再追加英文印刷效果；A 行无中文对应，照旧保留。 */
function flipPrintedList(tid, end) {
	const cells = ((D.BOARD.political_table || {}).flip || {}).cells || {}
	if (end === "F" && (cells[tid] || {}).effect) return []
	const fe = D.FLIP_CELL_EFFECTS || {}
	return ((fe[trackGroup(tid)] || {})[end] || []).filter(function (x) {
		return x.cell && x.cell.track === tid && x.cell.end === end
	})
}
function polCellTip(v, tid, r, ci) {
	const pt = D.BOARD.political_table
	const frow = (pt.flip && typeof pt.flip.row === "number") ? pt.flip.row : 6
	const f = ((pt.flip || {}).cells || {})[tid] || {}
	const n = polTarget(tid, r, ci)
	let s = (TRACK_ZH[tid] || tid) + " · 评级 " + printRowRating(tid, r) + " · 本格数字 " + (n == null ? "—" : n)
	/* [8.7] 介入政治掷 1d6 ± DRM > 目的格数字；注入热忱 +1 可挂该政治标记并计入
	 * （规则书全本 p16 实例）。翻面行无掷骰目标数，不再拼 "null"。 */
	if (n == null) s += " · 翻面格（无掷骰目标）"
	else if (r > 0) s += " · 从下一行进入本格需掷 1d6 > " + n
	else s += " · 顶格 A，不能再上移"
	if (r === frow) s += f.effect ? (" · 翻面效果：" + f.effect) : " · 翻面效果：转 FREE 面"
	/* A/F 格印刷效果按 cell.track/end 精确落位展示；格位已按用户口头定位标记，规则数值零改动 */
	if (r === 0 || r === frow) {
		const end = r === 0 ? "A" : "F"
		const list = flipPrintedList(tid, end)
		if (list.length) s += " · " + end + " 格印刷效果：" + list.map(function (x) { return x.text }).join(" / ")
	}
	if (v && v.pol && v.pol[tid] && (v.pol[tid].r | 0) === r) s += "　← 当前"
	return s
}
function polCellData(v, tid, r, ci) {
	return {
		id: tid,
		title: (TRACK_ZH[tid] || tid) + " · 评级 " + printRowRating(tid, r),
		rows: [polCellTip(v, tid, r, ci).replace(/^[^·]+· /, "")],
	}
}
function polMarkData(v, tid) {
	const st = (v.pol || {})[tid] || {}
	/* 2026-11-24 修：行号≠字母档。政治轨上下各 7 行（第 7 行=翻面格），
	 * 印刷字母上组 AABCCDF / 下组 ABCDDFF；旧代码按 6 行钳到 5、且用行号索引 A-F 当评级。 */
	const r = Math.max(0, Math.min(polRowCount(tid) - 1, st.r | 0))
	const order = (D.BOARD.political_table.track_order || {})[trackGroup(tid)] || []
	const ci = Math.max(0, order.indexOf(tid))
	const f = ((D.BOARD.political_table.flip || {}).cells || {})[tid] || {}
	const frow = (D.BOARD.political_table.flip && typeof D.BOARD.political_table.flip.row === "number")
		? D.BOARD.political_table.flip.row : 6
	const nCur = polTarget(tid, r, ci)
	const rows = [
		"当前 " + printRowRating(tid, r) + "（本格数字 " + (nCur == null ? "—（翻面格）" : nCur) + "）" +
			(polDest(tid, r, ci) != null ? " · 上移到 " + printRowRating(tid, r - 1) + " 需掷 1d6 > " + polDest(tid, r, ci) : " · 已在顶格 A"),
		"翻面：" + (st.flipped ? "已翻面，效果生效" : "未翻面") + (f.effect ? "（" + f.effect + "）" : ""),
	]
	/* v0.12.63：A 顶格 / F 翻面格的印刷效果同时进点击弹窗（悬浮文本口径一致） */
	;[["A", 0], ["F", frow]].forEach(function (pair) {
		const end = pair[0]
		const list = flipPrintedList(tid, end)
		if (list.length) rows.push(end + " 格印刷效果：" + list.map(function (x) { return x.text }).join(" / "))
	})
	return { id: tid, title: (TRACK_ZH[tid] || tid) + " · 评级 " + printRowRating(tid, r), rows: rows }
}
function itCellData(v, k, i) {
	const cur = (v && v.irishTroubles) || "puritanism"
	const cycle = "清教→苏格兰→议会"
	return {
		title: "Irish Troubles · " + (TRACK_ZH[k] || k) + " 列",
		rows: [
			"爱尔兰军在 1 区被激活：都柏林未满 → 都柏林 +1 设防；已满 → 当前列政治轨 ▼1。",
			"满级后的列按 " + cycle + " 循环右移；当前列：" + (TRACK_ZH[cur] || cur) + (cur === k ? "（此格）" : ""),
		],
	}
}
function buildPoliticalLayer(map) {
	if ($("cnpoltrack") || !map) return
	const pt = D.BOARD && D.BOARD.political_table
	if (!pt || !pt.groups) return
	const layer = document.createElement("div")
	layer.id = "cnpoltrack"
	const flip = (pt.flip && pt.flip.cells) || {}
	pt.groups.forEach(function (grp) {
		const order = (pt.track_order && pt.track_order[grp.name]) || []
		order.forEach(function (tid, ci) {
			const spec = flip[tid] || {}
			const el = document.createElement("div")
			el.className = "cn-polmark" + (grp.name === "parliament" ? " pb" : "")
			el.id = "cnpol_" + tid
			el.dataset.track = tid
			el.dataset.ci = String(ci)
			el.dataset.cnpiece = "1"
			if (spec.front) {
				const im = document.createElement("img")
				im.className = "cn-pm-img"; im.alt = TRACK_ZH[tid] || tid; im.draggable = false
				im.src = img("art/cn/counters/" + spec.front + ".png")
				el.appendChild(im)
			}
			const lb = document.createElement("span")
			lb.className = "cn-pm-lb"; lb.style.display = "none"
			const ar = document.createElement("span")
			ar.className = "cn-pm-ar"; ar.style.display = "none"
			el.appendChild(lb); el.appendChild(ar)
			/* 王党侧无 FREE 背面：翻面时在算子右下贴效果标记（cn.ab.06/07、cn.bb.05） */
			if (spec.counter) {
				const fx = document.createElement("img")
				fx.className = "cn-pm-fx"; fx.alt = ""; fx.draggable = false; fx.style.display = "none"
				fx.src = img("art/cn/counters/" + spec.counter + ".png")
				el.appendChild(fx)
			}
			el.addEventListener("click", function (ev) {
				const d = polMarkData(window.view || {}, tid)
				togglePiecePop(ev, tid, d.title, d.rows, {
					verbs: ["infuse_zeal", "politics", "desperate_times"],
					argFor: { infuse_zeal: function (id) { return "pol:" + id } },
					rebuild: function () { return polMarkData(window.view || {}, tid) }
				})
			})
			layer.appendChild(el)
		})
	})
	/* 36 格逐格命中区（在算子下层）：评级 / 目标数 / 翻面效果 / 当前格 */
	const cells = document.createElement("div")
	cells.id = "cnpolcells"
	pt.groups.forEach(function (grp) {
		const order = (pt.track_order && pt.track_order[grp.name]) || []
		const cw = (grp.cols_x[1] - grp.cols_x[0]) * SCALE * 0.9
		const ch = ((grp.rows_y[grp.rows_y.length - 1] - grp.rows_y[0]) / (grp.rows_y.length - 1)) * SCALE * 0.9
		order.forEach(function (tid, ci) {
			for (let r = 0; r < grp.rows_y.length; r++) {
				const p = toMap(grp.cols_x[ci], grp.rows_y[r])
				const el = document.createElement("div")
				el.className = "cn-polcell"
				el.id = "cnpolc_" + tid + "_" + r
				el.dataset.track = tid; el.dataset.row = String(r); el.dataset.ci = String(ci)
				el.dataset.cnpiece = "1"
				el.style.left = (p.x - cw / 2) + "px"; el.style.top = (p.y - ch / 2) + "px"
				el.style.width = cw + "px"; el.style.height = ch + "px"
				el.addEventListener("click", function (ev) {
					const d = polCellData(window.view || {}, tid, r, ci)
					togglePiecePop(ev, tid, d.title, d.rows, {
						noActs: true,
						anchor: "cell_" + tid + "_" + r,
						rebuild: function () { return polCellData(window.view || {}, tid, r, ci) }
					})
				})
				cells.appendChild(el)
			}
		})
	})
	layer.appendChild(cells)
	/* 2026-11-23 七行版：每行左缘印刷字母（上组 AABCCDF / 下组 ABCDDFF）
	 * + 7×3 格印刷目标数徽标（第7行翻面格不显示数字）+ 翻面行下「翻面效果」标签。
	 * 行 y 用 rows_y（7 行，前6行数字格中心 + 第7行翻面格）。 */
	pt.groups.forEach(function (grp) {
		const order = (pt.track_order && pt.track_order[grp.name]) || []
		/* 2026-11-23 用户指认：版图每行左缘印刷字母为 7 个（上组 AABCCDF /
		 * 下组 ABCDDFF），旧 ABCDEF 6 行是臆造 E 且把翻面行错当数字 F 行。
		 * 现按 grp.ratings 逐行贴印刷字母，位置在首列格左缘，与格心同高。 */
		order.forEach(function (tid, ci) {
			for (let r = 0; r < grp.rows_y.length; r++) {
				const p = toMap(grp.cols_x[ci], grp.rows_y[r])
				const n = grp.targets && grp.targets[r] ? grp.targets[r][ci] : null
				if (n != null) {
					const bg = document.createElement("div")
					bg.className = "cn-pt"; bg.id = "cnpt_" + tid + "_" + r
					bg.textContent = String(n)
					bg.style.left = (p.x + 26) + "px"; bg.style.top = (p.y - 22) + "px"
					layer.appendChild(bg)
				}
				/* 每组只在首列贴一次印刷行字母，避免三列重复 */
				if (ci === 0) {
					const rb = document.createElement("div")
					rb.className = "cn-pr"; rb.id = "cnpr_" + grp.name + "_" + r
					rb.textContent = (grp.ratings && grp.ratings[r]) || "?"
					const rp = toMap(grp.cols_x[0] - 9, grp.rows_y[r])
					rb.style.left = rp.x + "px"; rb.style.top = (rp.y - 10) + "px"
					layer.appendChild(rb)
				}
			}
		})
	})
	/* Irish Troubles 绿框三格（p98）：每格独立悬浮/点击；标记贴图在格上移动 */
	const ub = ((D.BOARD.regions || {}).user_boxes || {}).boxes || []
	const pb = ub.filter(function (x) { return x && x.id === "p98" })[0]
	if (pb) {
		const w = (pb.x1 - pb.x0) / 3
		;["scotland", "parliament", "puritanism"].forEach(function (k, i) {
			const p0 = toMap(pb.x0 + w * i, pb.y0), p1 = toMap(pb.x0 + w * (i + 1), pb.y1)
			const el = document.createElement("div")
			el.className = "cn-itcell"; el.id = "cnit_" + k
			el.dataset.cnpiece = "1"
			el.dataset.tip = itCellData(null, k, i).rows.join("；")
			el.style.left = p0.x + "px"; el.style.top = p0.y + "px"
			el.style.width = (p1.x - p0.x) + "px"; el.style.height = (p1.y - p0.y) + "px"
			el.addEventListener("click", function (ev) {
				const d = itCellData(window.view || {}, k, i)
				togglePiecePop(ev, "it", d.title, d.rows, { noActs: true, anchor: "it_" + k })
			})
			layer.appendChild(el)
		})
	}
	/* 下组底部 3 个印刷格位（p95-97）：与绿框三格配套，文案不硬说等同 */
	const pts = ((D.BOARD.regions || {}).user_points || {}).points || []
	const bottomTrack = { p95: "scotland", p96: "parliament", p97: "puritanism" }
	pts.filter(function (p) { return p && ["p95", "p96", "p97"].indexOf(p.id) >= 0 }).forEach(function (p) {
		const q = toMap(p.x, p.y)
		const tk = bottomTrack[p.id]
		const fx = flip[tk] || {}
		const list = flipPrintedList(tk, "F")
		let tip = "下组 F 格 · " + (TRACK_ZH[tk] || tk)
		if (fx.effect) tip += " · 翻面效果：" + fx.effect
		if (list.length) tip += " · F 格印刷效果：" + list.map(function (x) { return x.text }).join(" / ")
		const el = document.createElement("div")
		el.className = "cn-itcell bottom"; el.id = "cnitb_" + p.id
		el.style.left = (q.x - 40) + "px"; el.style.top = (q.y - 28) + "px"
		el.style.width = "80px"; el.style.height = "56px"
		el.dataset.tip = tip
		layer.appendChild(el)
	})
	const itPos = itCells()
	if (itPos) {
		const it = document.createElement("div")
		it.id = "cnitmark"
		/* 实体算子贴图：cn.af.42（BGG 扫描切图，semantic_map conf A） */
		const itImg = document.createElement("img")
		itImg.src = img("art/cn/counters/cn.af.42.png")
		itImg.alt = "Irish Troubles 爱尔兰问题"
		itImg.draggable = false
		it.appendChild(itImg)
		it.dataset.cnpiece = "1"
		it.addEventListener("click", function (ev) {
			const vv = window.view || {}
			const keys = ["scotland", "parliament", "puritanism"]
			const cur = vv.irishTroubles || "puritanism"
			const i = Math.max(0, keys.indexOf(cur))
			const d = itCellData(vv, cur, i)
			togglePiecePop(ev, "it", "Irish Troubles · 当前列：" + (TRACK_ZH[cur] || cur), d.rows, { noActs: true })
		})
		layer.appendChild(it)
	}
	map.appendChild(layer)
}
function renderPolitical(v) {
	const layer = $("cnpoltrack"); if (!layer) return
	const pt = D.BOARD && D.BOARD.political_table
	if (!pt || !pt.groups) return
	const flip = (pt.flip && pt.flip.cells) || {}
	const mv = polMoveInfo(v)
	pt.groups.forEach(function (grp) {
		const order = (pt.track_order && pt.track_order[grp.name]) || []
		order.forEach(function (tid, ci) {
			const el = $("cnpol_" + tid); if (!el) return
			const st = (v.pol || {})[tid] || {}
			/* 2026-11-24 修：7 行轨（第 7 行=翻面格），旧钳位 5 会把翻面格画到第 6 行。 */
			const r = Math.max(0, Math.min(polRowCount(tid) - 1, st.r | 0))
			const p = toMap(grp.cols_x[ci], grp.rows_y[r])
			el.style.left = p.x + "px"; el.style.top = p.y + "px"
			const spec = flip[tid] || {}
			const im = el.querySelector(".cn-pm-img")
			if (im && spec.front) {
				const file = (st.flipped && spec.back) ? spec.back : spec.front
				const src = img("art/cn/counters/" + file + ".png")
				if (im.getAttribute("src") !== src) im.setAttribute("src", src)
			}
			const fx = el.querySelector(".cn-pm-fx")
			if (fx) fx.style.display = (st.flipped && spec.counter) ? "block" : "none"
			el.classList.toggle("flipped", !!st.flipped)
			el.dataset.tip = (TRACK_ZH[tid] || tid) + " · 评级 " + printRowRating(tid, r) + (st.flipped ? " · 已翻面" : "")
			el.title = ""
			const d = mv[tid] || 0
			const ar = el.querySelector(".cn-pm-ar")
			el.classList.toggle("mv", !!d)
			el.classList.toggle("up", d < 0)
			el.classList.toggle("dn", d > 0)
			if (ar) {
				ar.style.display = d ? "block" : "none"
				ar.textContent = d ? (d < 0 ? "▲" + (-d) : "▼" + d) : ""
				ar.title = d ? ("第 " + v.turn + " 回合" + (d < 0 ? "上移 " : "下移 ") + Math.abs(d) + " 格") : ""
			}
			el.style.cursor = can("politics", tid) ? "pointer" : "help"
			for (let rr = 0; rr < grp.rows_y.length; rr++) {
				const c = $("cnpolc_" + tid + "_" + rr)
				if (!c) continue
				c.dataset.tip = polCellTip(v, tid, rr, ci)
				c.classList.toggle("cur", rr === r)
			}
		})
	})
	const it = $("cnitmark")
	const cells = itCells()
	const cur = (v.irishTroubles || "puritanism")
	if (it && cells && cells[cur]) {
		const p = cells[cur]
		it.style.left = p.x + "px"; it.style.top = p.y + "px"
		it.dataset.tip = "Irish Troubles · 当前影响列：" + (TRACK_ZH[cur] || cur)
	}
	;["scotland", "parliament", "puritanism"].forEach(function (k, i) {
		const c = $("cnit_" + k); if (!c) return
		c.classList.toggle("cur", k === cur)
		c.dataset.tip = itCellData(v, k, i).rows.join("；")
	})
}

/* ---------------- 0.12.44 成就展示区三槽 ----------------
 * 用户反馈「没放到展示区」：v.display 只在隐藏面板列文字，版图 AVAILABLE ACHIEVEMENTS
 * 三格空着。box 为整块包络，内部三等分为推定；不写玩家侧「待核」。 */
const ACH_FRAME = D.BOARD && D.BOARD.regions && D.BOARD.regions.achievements
function buildAchievementsLayer(map) {
	if ($("cnachbox") || !map) return
	const bx = ACH_FRAME && ACH_FRAME.box
	if (!bx) return
	const layer = document.createElement("div")
	layer.id = "cnachbox"
	const y0 = bx[1] + 14
	/* 卡槽只覆盖三张印刷卡背，不压下面的说明文字（box 底边含说明行）。 */
	const y1 = bx[3] - 14
	const w = (bx[2] - bx[0]) / 3
	for (let i = 0; i < 3; i++) {
		const p0 = toMap(bx[0] + w * i, y0), p1 = toMap(bx[0] + w * (i + 1), y1)
		const el = document.createElement("div")
		el.className = "cn-achslot empty"
		el.id = "cnachslot_" + i
		el.dataset.i = String(i)
		el.style.left = (p0.x + 4) + "px"; el.style.top = (p0.y + 4) + "px"
		el.style.width = Math.max(40, p1.x - p0.x - 8) + "px"
		el.style.height = Math.max(40, p1.y - p0.y - 8) + "px"
		el.textContent = "空位"
		el.addEventListener("click", function () {
			const no = Number(el.dataset.no || 0)
			if (!no) return
			const defs = (window.view && window.view.achDefs) || []
			const a = defs.filter(function (x) { return x.no === no })[0] || { no: no }
			openActionPopup("成就卡 #" + ("0" + no).slice(-2),
				achFaceHTML(a, { buyable: can("buy_achievement", no) }), { wide: true, place: "right" })
			try { cnMakePopupDraggable() } catch (err) { }
			cnHighlightAchievement(a)
		})
		layer.appendChild(el)
	}
	const vp = document.createElement("div")
	vp.id = "cnachvp"
	const pv = toMap(bx[2], bx[1] + 1)
	vp.style.left = pv.x + "px"; vp.style.top = pv.y + "px"
	vp.textContent = "展示 0/3 · VP 堆 0"
	layer.appendChild(vp)
	map.appendChild(layer)
}
/* 2026-11-24：点成就卡 → 高亮其前提对应的轨道格/要塞（只读展示，零规则改动）。
 * req 键 = 轨 id，值 = 评级档索引(A=0/B=1/C=2)；用当前 view 把档位换算到印刷行 r。 */
function cnHighlightAchievement(a) {
	try {
		if (window.cnClearAchHL) window.cnClearAchHL()
		const req = (a && a.req) || {}
		const pts = (D.BOARD && D.BOARD.political_table && D.BOARD.political_table.groups) || []
		/* 2026-11-24 用户纠正：上组印刷行评分为 AABCCDF，A 占两行；
		 * 前提「君主=A」必须把两行都高亮，旧实现只取第一行。 */
		const ratingRows = function (tid, grade) {
			const rows = []
			for (let i = 0; i < pts.length; i++) {
				const g = pts[i], order = ((D.BOARD.political_table.track_order || {})[g.name]) || []
				if (order.indexOf(tid) < 0) continue
				const letters = g.ratings || []
				for (let r = 0; r < letters.length; r++) if (letters[r] === grade) rows.push(r)
			}
			return rows
		}
		const hits = []
		Object.keys(req).forEach(function (tid) {
			/* 评级档仍是 A-F 六档（规则层 ratingNames）；版图无 E → 匹配 0 行即不高亮，
			 * 旧表漏 E 会把 E 档误当 F 高亮。 */
			const grade = ["A", "B", "C", "D", "E", "F"][req[tid]]
			const rows = grade ? ratingRows(tid, grade) : []
			rows.forEach(function (r) {
				hits.push($("cnpolc_" + tid + "_" + r), $("cnpt_" + tid + "_" + r),
					$("cnpr_" + (tid === "ireland" || tid === "monarchy" || tid === "catholicism" ? "royalist" : "parliament") + "_" + r))
			})
		})
		if (a && a.reqFortOwn) hits.push($("cnfort_" + a.reqFortOwn))
		hits.forEach(function (el) { if (el) { el.classList.add("cn-ach-hl"); el.dataset.cnHl = "1" } })
		window.cnClearAchHL = function () {
			if (!document.querySelectorAll) return
			Array.prototype.forEach.call(document.querySelectorAll(".cn-ach-hl"), function (e) { e.classList.remove("cn-ach-hl") })
		}
	} catch (err) { }
}
function renderAchievements(v) {
	const layer = $("cnachbox"); if (!layer) return
	const defs = v.achDefs || []
	for (let i = 0; i < 3; i++) {
		const el = $("cnachslot_" + i); if (!el) continue
		const no = (v.display || [])[i]
		if (!no) {
			el.className = "cn-achslot empty"
			el.dataset.no = ""
			el.textContent = "空位"
			el.title = "成就展示区没有卡"
			continue
		}
		const a = defs.filter(function (x) { return x.no === no })[0] || {}
		const buyable = can("buy_achievement", no)
		const zh = a.zh || "卡名待核"
		const cost = a.cost
		const req = a.reqRaw && a.reqRaw.indexOf("待核") !== 0 ? a.reqRaw : ""
		/* 0.12.65 用户反馈「成就卡这样看不清楚」：槽内不再嵌 300px 完整卡面（缩放后正文 4-5px），
		 * 改为摘要卡——卡号+VP / 卡名 / 热忱 / 前提，字号按 --cn-inv 反缩放。 */
		const vp = a.vp != null ? a.vp : (cost != null ? cost - 1 : null)
		/* 0.12.66：热忱 / 前提改实体卡信息行（左侧色块），前提按「；」逐条成行；
		 * 第一条给「前」色块，后续用透明占位保持左侧对齐。 */
		const reqRows = req ? req.split(/[；;]/).map(function (t) { return t.trim() })
			.filter(function (t) { return t }) : []
		el.innerHTML = "<div class='cn-achslot-face'>" +
			"<div class='cn-as-ch'><span class='cn-as-no'>#" + ("0" + no).slice(-2) + "</span>" +
			"<span class='cn-as-vp'>" + (vp == null ? "VP 待核" : "VP " + (vp >= 0 ? "+" + vp : vp) + " ▲") + "</span></div>" +
			"<div class='cn-as-name'>" + esc(zh) + "</div>" +
			"<div class='cn-as-req'>" +
			cnRowHTML({ kind: "zeal", key: "zeal", label: "热忱",
				val: cost == null ? "待核" : String(cost) }, "cn-as-cost") +
			reqRows.map(function (t) { return cnRowHTML(cnReqRow(t)) }).join("") +
			"</div>" +
			(buyable ? "<div class='cn-as-buy'>可购 · 点开</div>" : "") +
			"</div>"
		el.className = "cn-achslot" + (buyable ? " buy" : "")
		el.dataset.no = String(no)
		el.title = "成就 #" + ("0" + no).slice(-2) + " " + zh +
			(cost != null ? " · 费用 " + cost + " 热忱 · VP " + (cost - 1) : " · 费用/VP 待核") +
			(req ? " · 前提：" + req : "") +
			(can("buy_achievement", no) ? " · 点击购买" : "")
	}
	const vpEl = $("cnachvp")
	if (vpEl) vpEl.textContent = "展示 " + (v.display || []).length + "/3 · VP 堆 " + (v.achPile || []).length
}

/* ---------------- 0.12.44 本局已获得算子 ----------------
 * 用户反馈「获得的算子呢？」：事件卡 special 只写日志。这里只做登记+显示，
 * 不接战斗加成（用户裁决）；贴图来自 D.COUNTERS 的 A 级具名单位。 */
function renderUnits(v) {
	const box = $("cnunits"); if (!box) return
	const us = v.units || []
	const active = us.filter(function (e) { return !e.removed }).length
	const off = us.length - active
	const head = box.querySelector(".cn-units-h")
	if (head) head.textContent = "本局已获得 · " + active + " 枚" + (off ? "（已移除 " + off + "）" : "")
	const grid = box.querySelector(".cn-unit-grid")
	if (!grid) return
	grid.innerHTML = ""
	if (!us.length) {
		const d = document.createElement("div")
		d.className = "cn-units-note"
		d.textContent = "本局尚未从事件卡获得算子。"
		grid.appendChild(d)
	} else us.forEach(function (u) {
		const f = UNIT_FACE[u.key]
		const chip = document.createElement("span")
		chip.className = "cn-unit" + (u.removed ? " off" : "")
		chip.title = (f ? f.zh : u.key) + (u.removed ? " · 已移除（保留登记）" : " · 事件卡获得，战斗加成未接")
		if (f) {
			const im = document.createElement("img")
			im.src = img("art/cn/counters/" + f.file + ".png")
			im.alt = f.zh
			im.draggable = false
			chip.appendChild(im)
		}
		const s = document.createElement("span")
		s.textContent = (f ? f.zh : u.key) + (u.removed ? "（已移除）" : "")
		chip.appendChild(s)
		grid.appendChild(chip)
	})
}


/* ---------------- v0.12.66 [7.0] 九步战术战斗：版图右上区呈现 ----------------
 * 数据只读 view.battle（cn-rules.js battleView 的纯投影）；整层 pointer-events:none，
 * 九步推进仍走 #pending 按钮，不新造点击层。
 * 四区按印刷行序上→下 FIRST / THIRD / FOURTH / SECOND；[7.0] 结算顺序是 1→2→3→4，
 * 两者不同 → .cnb-on 取「下一待结算区」，不能按行序递进。 */
const CNB_ROWS = [["first", "第一区"], ["third", "第三区"], ["fourth", "第四区"], ["second", "第二区"]]
const CNB_ORDER = ["first", "second", "third", "fourth"]
const CNB_FATE = { v: "胜", d: "平", l: "负" }
function cnbSideZh(side) { return side === "royalist" ? "王党" : "议会" }
function cnbUnitName(key) {
	const c = (D.COUNTERS || []).filter(function (x) { return x.id === "cn." + key })[0]
	const t = c ? String(c.semantic_text || "").replace(/^\d+\s*/, "") : ""
	return t || ("编队 " + key)
}
function cnbPlace(el, box, autoH) {
	const p0 = toMap(box[0], box[1]), p1 = toMap(box[2], box[3])
	el.style.left = p0.x + "px"; el.style.top = p0.y + "px"
	el.style.width = (p1.x - p0.x) + "px"
	if (!autoH) el.style.height = (p1.y - p0.y) + "px"
	return el
}
function cnbChip(layer, side, s, cx, cy, w, h) {
	const el = document.createElement("div")
	el.className = "cnb-chip " + (side === "royalist" ? "roy" : "parl") + (s.id ? "" : " empty")
	el.style.left = cx + "px"; el.style.top = cy + "px"
	el.style.width = w + "px"; el.style.height = h + "px"
	if (!s.id) {
		el.dataset.empty = "1"
		el.title = "空席：第 3 步从抽牌池补满"
		layer.appendChild(el)
		return
	}
	const im = document.createElement("img")
	im.src = img("art/cn/counters/" + s.id + ".png")
	im.alt = s.name || s.id; im.draggable = false
	el.appendChild(im)
	const bd = document.createElement("span")
	bd.className = "cnb-str"; bd.textContent = String(s.eff)
	el.appendChild(bd)
	el.title = cnbSideZh(side) + " · " + s.name + " · 强度 " + s.eff +
		(s.mod ? "（基础 " + s.str + " +" + s.mod + "）" : "") +
		(s.named ? " · 具名单位" : "") + (s.box ? " · 已入" + CNB_FATE[s.box] + "框" : "")
	layer.appendChild(el)
}
function renderBattle(v) {
	const map = $("map")
	if (!map) return
	let layer = $("cnbattle")
	const b = v && v.battle
	/* 桌面端把待决框挪开战斗区（仅战斗帧存在时；样式见 #pending 覆盖） */
	try { document.body.classList.toggle("cnb-fight", !!b) } catch (e) { }
	if (!b) { if (layer) layer.hidden = true; return }
	if (!layer) {
		layer = document.createElement("div")
		layer.id = "cnbattle"
		map.appendChild(layer)
	}
	layer.hidden = false
	while (layer.firstChild) layer.removeChild(layer.firstChild)
	const B = D.BOARD || {}
	const bd = B.battle_display || {}
	const ebox = (bd.era_bars || {}).box || [455, 30, 570, 205]
	const SECS = bd.sections || null
	const qh = (ebox[3] - ebox[1]) / 4
	/* 印刷红框 459–480 / 蓝框 543–565（色相剖面实测），按 era_bars 左边换算偏移 */
	const royX = (ebox[0] + 4 + ebox[0] + 25) / 2
	const parX = (ebox[0] + 88 + ebox[0] + 110) / 2
	const active = (b.step === 5 && b.sections.length < CNB_ORDER.length) ? CNB_ORDER[b.sections.length] : null
	CNB_ROWS.forEach(function (row, i) {
		const sec = row[0]
		/* 2026-11-25 用户实测：四区是整条框，高度随席位数（1/2/2/1），不是四等分 */
		const bx = (SECS && SECS[sec]) || [ebox[0], ebox[1] + qh * i, ebox[2], ebox[1] + qh * (i + 1)]
		const y0 = bx[1], y1 = bx[3]
		const rec = (b.sections || []).filter(function (s) { return s.sec === sec })[0]
		const cell = document.createElement("div")
		cell.id = "cnbsec_" + sec
		cell.className = "cnb-sec" + (sec === active ? " cnb-on" : "")
		cnbPlace(cell, bx)
		layer.appendChild(cell)
		const lab = document.createElement("div")
		lab.className = "cnb-lab"
		const mid = toMap((bx[0] + bx[2]) / 2, (y0 + y1) / 2)
		lab.style.left = mid.x + "px"; lab.style.top = mid.y + "px"
		lab.textContent = row[1] + (sec === active ? " · 交锋中" : "")
		if (rec) {
			const sub = document.createElement("i")
			sub.className = rec.res === "v" ? "win" : rec.res === "l" ? "lose" : "draw"
			sub.textContent = rec.pt + " : " + rec.rt + " " + CNB_FATE[rec.res]
			lab.appendChild(sub)
		}
		layer.appendChild(lab)
		;[["royalist", royX], ["parliament", parX]].forEach(function (sd) {
			const side = sd[0]
			const list = b.pool[side].filter(function (s) { return s.sec === sec })
			const cx = toMap(sd[1], 0).x
			/* 尺寸按印刷席位自适应：单席行（FIRST/SECOND 仅 23–29px 高）不会撑出框 */
			const cap = Math.max(18, (toMap(0, y1).y - toMap(0, y0).y) / Math.max(1, list.length) * 0.86)
			list.forEach(function (s, k) {
				const cy = toMap(0, y0 + (y1 - y0) * (k + 0.5) / list.length).y
				const sz = Math.min(s.cav ? 120 : 84, cap)
				cnbChip(layer, side, s, cx, cy, sz, sz)
			})
		})
	})
	/* 兵力池：2026-11-25 用户实测——王党在战斗板左侧（x356–444），议会分三块（x580–668）；
	 * 旧版把双方余量塞进议会池一块面板，等于盖住印刷池 */
	const pv2 = bd.pools_v2
	const sf = b.surplus || {}
	const prow = function (side, kind, zh) {
		return "<div class='cnb-row'><span class='" + (side === "royalist" ? "roy" : "parl") + "'>" + zh +
			"</span><span>" + (((sf[side] || {})[kind]) | 0) + " 枚</span></div>"
	}
	if (pv2) {
		const rb = [pv2.royalist.cav[0], pv2.royalist.cav[1], pv2.royalist.inf[2], pv2.royalist.inf[3]]
		const rp = document.createElement("div")
		rp.id = "cnbpools_roy"
		rp.className = "cnb-panel cnb-pools"
		cnbPlace(rp, rb, true)
		rp.innerHTML = "<b>王党兵种池</b>" + prow("royalist", "cav", "骑兵") + prow("royalist", "inf", "火枪长矛") +
			"<i>第 3 步各抽满 6 席（2 骑 4 步）</i>"
		layer.appendChild(rp)
		const pb = [pv2.parliament.named[0], pv2.parliament.named[1], pv2.parliament.inf[2], pv2.parliament.inf[3]]
		const pp = document.createElement("div")
		pp.id = "cnbpools_parl"
		pp.className = "cnb-panel cnb-pools"
		cnbPlace(pp, pb, true)
		const sbn = (b.standby && b.standby.parliament) | 0
		pp.innerHTML = "<b>议会兵种池</b>" +
			"<div class='cnb-row'><span class='parl'>具名待命</span><span>" + sbn + " 枚</span></div>" +
			prow("parliament", "cav", "骑兵") + prow("parliament", "inf", "火枪长矛") +
			"<i>第 3 步各抽满 6 席（2 骑 4 步）</i>"
		layer.appendChild(pp)
	} else {
		const pbox = ((bd.pools || {}).box) || [570, 10, 665, 205]
		const pool = document.createElement("div")
		pool.id = "cnbpools"
		pool.className = "cnb-panel cnb-pools"
		cnbPlace(pool, [pbox[0] + 2, pbox[1] + 2, pbox[2] - 2, pbox[3] - 2], true)
		pool.innerHTML = "<b>兵力池余量</b>" +
			prow("royalist", "cav", "王党骑兵") + prow("royalist", "inf", "王党火枪长矛") +
			prow("parliament", "cav", "议会骑兵") + prow("parliament", "inf", "议会火枪长矛") +
			"<i>第 3 步各抽满 6 席（2 骑 4 步）</i>"
		layer.appendChild(pool)
	}
	/* 结果三列（印刷 VICTORY / DRAW / DEFEAT，2026-11-25 用户实测框）
	 * 第 5 步 tally 还没算，按已结算各席的 box 实时数，玩家能看到逐区累积 */
	const live = { v: 0, d: 0, l: 0 }
	b.pool.parliament.forEach(function (s) { if (s.box) live[s.box]++ })
	const sbox = ((B.regions || {}).score || {}).box || [450, 210, 665, 280]
	const sw = (sbox[2] - sbox[0]) / 3
	const t = b.step >= 6 ? (b.tally || live) : live
	const outKey = b.outcome === "victory" ? "v" : b.outcome === "defeat" ? "l" : b.outcome === "draw" ? "d" : null
	;["v", "d", "l"].forEach(function (k, i) {
		const el = document.createElement("div")
		el.id = "cnbscore_" + k
		el.className = "cnb-score" + (outKey === k ? " on" : "")
		cnbPlace(el, [sbox[0] + sw * i, sbox[1], sbox[0] + sw * (i + 1), sbox[3]])
		el.innerHTML = "<b>" + CNB_FATE[k] + "</b><span class='n'>" + (t[k] | 0) + "</span>" +
			(k === "v" && b.bp ? "<i>+" + b.bp + " BP</i>" : "")
		el.title = "我方 6 个单位落在" + CNB_FATE[k] + "框的数量；多数框定胜负，并列最多为平"
		layer.appendChild(el)
	})
	/* Recovery 名单（2026-11-25 用户实测框：单位留在框里，下一场才回池） */
	const rbox = ((B.regions || {}).recovery || {}).box ||
		(function () {
			const be = (B.regions || {}).battle_events || {}
			return be.box ? [be.box[0], be.box[1], (be.box[0] + be.box[2]) / 2, be.box[1] + (be.box[3] - be.box[1]) * 0.44]
				: [450, 285, 560, 362]
		})()
	const nam = function (side) {
		const arr = (b.recovery && b.recovery[side]) || []
		return arr.length ? arr.map(cnbUnitName).join("、") : "（空）"
	}
	const lostTxt = ["parliament", "royalist"].map(function (side) {
		return ((b.lost && b.lost[side]) || []).map(cnbUnitName).join("、")
	}).filter(function (s) { return s }).join("、")
	const rec = document.createElement("div")
	rec.id = "cnbrecovery"
	rec.className = "cnb-panel cnb-recovery"
	cnbPlace(rec, rbox, true)
	rec.innerHTML = "<b>Recovery · 下一场缺席</b>" +
		"<div class='cnb-row'><span class='parl'>议会</span><span>" + esc(nam("parliament")) + "</span></div>" +
		"<div class='cnb-row'><span class='roy'>王党</span><span>" + esc(nam("royalist")) + "</span></div>" +
		(lostTxt ? "<i>永久移除：" + esc(lostTxt) + "</i>" : "")
	layer.appendChild(rec)
}


/* ---------------- 版图热点注册表 ----------------
 * 一个印刷区只能有一个归属层：spots / cnregions / cnpoltrack / cndeck / cnachbox。
 * 文案只写功能，禁止「版图印刷区（放大后印刷字较小…）」这类套话。 */
function spotDefs() {
	const B = D.BOARD || {}
	const R = B.regions || {}
	const out = []
	const add = function (id, box, tip) { if (box) out.push({ id: id, box: box, tip: tip }) }
	/* 2026-11-25：四区/池/计分/Recovery 改用 board_coords 用户实测框（sections / pools_v2 / recovery） */
	const bdv = (B.battle_display || {})
	const secs = bdv.sections
	const eb = (bdv.era_bars || {}).box
	;[["era-first", "first", "FIRST"], ["era-third", "third", "THIRD"],
		["era-fourth", "fourth", "FOURTH"], ["era-second", "second", "SECOND"]].forEach(function (s, i) {
			const bx = (secs && secs[s[1]]) || (eb ? [eb[0], eb[1] + (eb[3] - eb[1]) / 4 * i,
				eb[2], eb[1] + (eb[3] - eb[1]) / 4 * (i + 1)] : null)
			if (bx) add(s[0], bx, s[2] + "：同一场战斗的分区；按 1→2→3→4 顺序结算；左王党/右议会")
		})
	const pv = bdv.pools_v2
	if (pv) {
		add("pools-roy", [pv.royalist.cav[0], pv.royalist.cav[1], pv.royalist.inf[2], pv.royalist.inf[3]],
			"王党兵种池：上骑兵 / 下火枪长矛；第 3 步补满 6 席（2 骑 4 步），余量即框内数字")
		add("pools-parl", [pv.parliament.named[0], pv.parliament.named[1], pv.parliament.inf[2], pv.parliament.inf[3]],
			"议会兵种池：具名待命 / 骑兵 / 火枪长矛；具名单位第 2 步手动投入，不入随机池")
	} else {
		add("pools", (bdv.pools || {}).box,
			"王党骑兵 / 王党火枪长矛 / 议会骑兵 / 议会火枪长矛 / 议会具名单位待命框；第 3 步从这里抽满 6 席")
	}
	add("polhead", [18, 128, 100, 146],
		"上组王党 / 下组议会；A 强 F 弱；格内数字=介入政治目的格阈值")
	const sc = (R.score || {}).box
	if (sc) {
		const w = (sc[2] - sc[0]) / 3
		add("score-v", [sc[0], sc[1], sc[0] + w, sc[3]],
			"战斗结果·胜利：本方单位占多数 → 受影响军 Disordered；第 3 个之后每单位 +1 BP")
		add("score-d", [sc[0] + w, sc[1], sc[0] + w * 2, sc[3]],
			"战斗结果·平局：单位数持平 → 状态不变；−1 热忱")
		add("score-l", [sc[0] + w * 2, sc[1], sc[2], sc[3]],
			"战斗结果·失败：对方占多数 → 受影响军 +1 强度；−1 热忱；君主制标记下移 1 格")
	}
	const rc = (R.recovery || {}).box
	if (rc) {
		add("recovery", rc, "此区单位到下一场战斗后才回抽牌池/待命框")
	}
	const bc = R.battle_cards
	if (bc) {
		add("be-l", bc.discard, "战斗事件弃牌堆；第 4 步「抽战斗事件卡」整段未实装（仅保留 4c 付 1 热忱 +1 强度）")
		add("be-r", bc.draw, "战斗事件抽牌堆；第 4 步「抽战斗事件卡」整段未实装（仅保留 4c 付 1 热忱 +1 强度）")
	} else {
		const be = (R.battle_events || {}).box
		if (be) {
			const mid = (be[0] + be[2]) / 2
			add("recovery", [be[0], be[1], mid, be[1] + (be[3] - be[1]) * 0.45],
				"此区单位到下一场战斗后才回抽牌池/待命框")
			add("be-l", [be[0], be[1] + (be[3] - be[1]) * 0.45, mid, be[3]],
				"战斗事件弃牌堆；第 4 步「抽战斗事件卡」整段未实装（仅保留 4c 付 1 热忱 +1 强度）")
			add("be-r", [mid, be[1], be[2], be[3]],
				"战斗事件抽牌堆；第 4 步「抽战斗事件卡」整段未实装（仅保留 4c 付 1 热忱 +1 强度）")
		}
	}
	;(B.zeal_cells || []).forEach(function (z) {
		const p = toMap(z.cx, z.cy)
		out.push({ id: "zeal" + z.n, at: p, tip: "热忱 " + z.n + "/9：购买成就卡与执行行动消耗" })
	})
	return out
}
function buildSpots(map) {
	if ($("cnspots") || !map) return
	const layer = document.createElement("div")
	layer.id = "cnspots"
	spotDefs().forEach(function (s) {
		const el = document.createElement("div")
		el.className = "cn-spot"; el.id = "cnspot_" + s.id
		if (s.at) {
			el.style.left = (s.at.x - 22) + "px"; el.style.top = (s.at.y - 22) + "px"
			el.style.width = "44px"; el.style.height = "44px"
		} else {
			const p0 = toMap(s.box[0], s.box[1]), p1 = toMap(s.box[2], s.box[3])
			el.style.left = p0.x + "px"; el.style.top = p0.y + "px"
			el.style.width = (p1.x - p0.x) + "px"; el.style.height = (p1.y - p0.y) + "px"
		}
		el.dataset.tip = s.tip
		layer.appendChild(el)
	})
	map.appendChild(layer)
}

/* ---------------- 事件牌堆：版图印刷 DRAW / DISCARD 两堆 ----------------
 * 坐标来自 board_coords.regions.event_deck.piles（像素实测）；没有 piles 时退化为整块单堆。
 * 牌背用 art/cn/event-back.png（pic1839302 左上角标题卡，2026-11-24 用户指认）。 */
function buildDeckLayer(map) {
	if ($("cndeck") || !map) return
	const ed = (D.BOARD && D.BOARD.event_deck) || {}
	const piles = ed.piles || {}
	const specs = (piles.draw && piles.discard)
		? [["draw", piles.draw], ["discard", piles.discard]]
		: (ed.box ? [["all", ed.box]] : [])
	if (!specs.length) return
	const layer = document.createElement("div")
	layer.id = "cndeck"
	specs.forEach(function (s) {
		const b = s[1]
		const p0 = toMap(b[0], b[1]), p1 = toMap(b[2], b[3])
		const el = document.createElement("div")
		el.className = "cn-pile pile-" + s[0]; el.id = "cnpile_" + s[0]
		el.dataset.cnpiece = "1"
		el.style.left = p0.x + "px"; el.style.top = p0.y + "px"
		el.style.width = (p1.x - p0.x) + "px"; el.style.height = (p1.y - p0.y) + "px"
		el.addEventListener("click", function (ev) {
			const d = deckPopData(s[0] === "discard" ? "discard" : "draw")
			togglePiecePop(ev, "deck_" + s[0], d.title, d.rows, { noActs: true, anchor: "deck_" + s[0] })
		})
		layer.appendChild(el)
	})
	map.appendChild(layer)
}
function deckPopData(which) {
	const dk = (window.view || {}).deck || {}
	if (which === "discard") {
		const recent = (dk.discard || []).map(function (c) {
			return "#" + c.no + "（" + ((D.DECK_ZH || {})[c.deck] || c.deck) + "）"
		}).join("、")
		return {
			title: "弃牌堆",
			rows: ["已结算 " + (dk.discardTotal || 0) + " 张", "最近：" + (recent || "无"),
				"点每枚 mini 卡面看完整卡面（史实日期取自 BGG 卡表）"],
		}
	}
	return {
		title: "事件牌堆",
		rows: [
			"当前牌堆：" + (dk.zh || ""),
			"余 " + (dk.remaining || 0) + " / " + (dk.total || 0) + " 张（成就卡混洗在内）",
			"牌堆更替：第一次内战（铜）→ 第二次（银）→ 第三次（金）",
		],
	}
}
/* 2026-11-24 用户问「注入热忱是不是有一个实体算子？」：
 * 是——规则 [8.1] 的「Zeal +1 DRM / +1 Strength」双面标记，贴图 cn.bf.14（+1 DRM 面）。
 * 放到目标单位/标记旁做纯展示；场上标记（Deviltry/Revolt/Clubmen）无独立坐标，只在顶栏显示。 */
function buildInfuseLayer(map) {
	if ($("cninfuselayer") || !map) return
	const layer = document.createElement("div")
	layer.id = "cninfuselayer"
	const im = document.createElement("div")
	im.className = "cn-infuse-mark"; im.id = "cninfusemark"
	im.title = "注入热忱：+1 DRM 实体标记（cn.bf.14）"
	im.style.display = "none"
	const pic = document.createElement("img")
	pic.src = img("art/cn/counters/cn.bf.14.png")
	pic.alt = "+1 DRM"
	im.appendChild(pic)
	layer.appendChild(im)
	map.appendChild(layer)
}
function renderInfuse(v) {
	const el = $("cninfusemark")
	if (!el) return
	const t = String((v && v.infuseTarget) || "")
	const P1 = "army", P2 = "pol"
	let host = null
	if (t.slice(0, 5) === P1 + ":") {
		const zone = t.slice(5)
		const st = ((v && v.armies) || {})[zone] || {}
		host = $("cnarmy_" + zone + "_" + st.pos)
	} else if (t.slice(0, 4) === P2 + ":") host = $("cnpol_" + t.slice(4))
	if (!host || host.style.display === "none") { el.style.display = "none"; return }
	el.style.display = "block"
	el.style.left = (host.offsetLeft + host.offsetWidth / 2 - 6) + "px"
	el.style.top = (host.offsetTop - host.offsetHeight / 2 - 8) + "px"
	el.title = "注入热忱：+1 DRM 实体标记放在 " + argLabel("infuse_zeal", t, v)
}

/* 0.12.67：照实体卡——信息行整行色带，颜色=信息类型；君主黄底用深字，其余白字。
	* 色值取自版图（六轨列头色）与豪华版成就卡（MONARCHY 黄 / PARLIAMENT 红 /
	* PURITANISM 黑 / IRELAND 绿 / SCOTLAND 蓝）。 */
	const CN_ROW_STYLE = {
		army_north: { bg: "#1f4a78" }, army_west: { bg: "#14624a" },
		army_ireland: { bg: "#2e7d32" }, army_scotland: { bg: "#6b2f6b" },
		fort: { bg: "#8a6d2f" }, drm: { bg: "#2f7f7a" },
		ireland: { bg: "#2e7d32" }, monarchy: { bg: "#e0b93c", fg: "#3a2a08" },
		catholicism: { bg: "#6b3f8a" }, scotland: { bg: "#2a5f9e" },
		parliament: { bg: "#a9261c" }, puritanism: { bg: "#3a3a3a" },
		zeal: { bg: "#2b2b2b" }, mark: { bg: "#666" }, battle: { bg: "#b04444" },
		special: { bg: "#a8862a" }, neutral: { bg: "#6b5b3a" }
	}
	const CN_REQ_KEY = { "议会": "parliament", "清教": "puritanism", "君主": "monarchy",
		"天主教": "catholicism", "苏格兰": "scotland", "爱尔兰": "ireland" }
	function cnRowHTML(r, extra) {
		r = r || {}
		const st = CN_ROW_STYLE[r.key] || CN_ROW_STYLE.neutral
		return "<div class='cn-ir k-" + (r.kind || "special") + (extra ? " " + extra : "") + "'" +
			(r.tip ? " title='" + esc(r.tip) + "'" : "") +
			" style='background:" + (r.bg || st.bg) + ";color:" + (r.fg || st.fg || "#fff") + "'>" +
			"<span class='cn-ir-t'>" + esc(r.label || "") + "</span>" +
			(r.val ? "<b class='cn-ir-v'>" + esc(r.val) + "</b>" : "") + "</div>"
	}
	/* 前提行按首个轨道名取色；认不出的条件（要塞/成就/战斗）用中性褐。 */
	function cnReqRow(t) {
		const s = String(t || "")
		const k = Object.keys(CN_REQ_KEY).filter(function (n) { return s.indexOf(n) === 0 })[0]
		return { kind: "req", key: k ? CN_REQ_KEY[k] : "neutral", label: s }
	}
	function cnCardRows(c) {
	c = c || {}
	const rows = []
	Object.keys(c.advances || {}).forEach(function (k) {
		const n = c.advances[k]
		if (n) rows.push({ kind: "army", key: "army_" + k, label: ARMY_ZH[k] || k, val: (n > 0 ? "+" : "") + n })
	})
	Object.keys(c.forts || {}).forEach(function (k) {
		const n = c.forts[k]
		if (n) rows.push({ kind: "fort", key: "fort", label: FORT_ZH[k] || k, val: (n > 0 ? "+" : "") + n })
	})
	Object.keys(c.pol || {}).forEach(function (k) {
		const n = c.pol[k]
		if (n) rows.push({ kind: "pol", key: k, label: TRACK_ZH[k] || k, val: (n > 0 ? "▲" : "▼") + Math.abs(n) })
	})
	Object.keys(c.drm || {}).forEach(function (k) {
		const n = c.drm[k]
		if (n) rows.push({ kind: "drm", key: "drm", label: TRACK_ZH[k] || k, val: (n > 0 ? "+" : "") + n + "D" })
	})
	if (c.zeal) rows.push({ kind: "zeal", key: "zeal", label: "热忱", val: (c.zeal > 0 ? "+" : "") + c.zeal })
	Object.keys(c.markers || {}).forEach(function (k) {
		const n = c.markers[k]
		if (n) rows.push({ kind: "mark", key: "mark", label: (k === "uprising" || k === "mutiny") ? "Revolt" :
			(k === "deviltry" ? "Deviltry" : k === "clubmen" ? "Clubmen" : k), val: "×" + n })
	})
	if (c.battle) rows.push({ kind: "battle", key: "battle", label: "战术战斗", val: "" })
	if (c.special) rows.push({ kind: "special", key: "special", label: cnSpecialShort(c.special), val: "", tip: c.special })
	return rows
}
/* 0.12.65：弃牌堆卡面摘要（纯文字，字段顺序稳定；无源字段不出现）。 */
function cnCardSummary(c) {
	c = c || {}
	const p = []
	Object.keys(c.advances || {}).forEach(function (k) { const n = c.advances[k]; if (n) p.push((ARMY_ZH[k] || k) + "▸" + n) })
	Object.keys(c.forts || {}).forEach(function (k) { const n = c.forts[k]; if (n) p.push((FORT_ZH[k] || k) + (n > 0 ? "+" : "") + n) })
	Object.keys(c.pol || {}).forEach(function (k) { const n = c.pol[k]; if (n) p.push((TRACK_ZH[k] || k) + (n > 0 ? "▲" : "▼") + Math.abs(n)) })
	Object.keys(c.drm || {}).forEach(function (k) { const n = c.drm[k]; if (n) p.push((TRACK_ZH[k] || k) + (n > 0 ? "+" : "") + n + "D") })
	if (c.zeal) p.push("热忱" + (c.zeal > 0 ? "+" : "") + c.zeal)
	Object.keys(c.markers || {}).forEach(function (k) {
		const n = c.markers[k]
		if (n) p.push((k === "uprising" || k === "mutiny" ? "Revolt" : k === "deviltry" ? "Deviltry" : k === "clubmen" ? "Clubmen" : k) + "×" + n)
	})
	if (c.battle) p.push("战术战斗")
	if (c.special) p.push(cnSpecialShort(c.special))
	return p.join(" · ")
}
function renderDeck(v) {
	const dk = (v && v.deck) || {}
	const drawEl = $("cnpile_draw") || $("cnpile_all")
	const discEl = $("cnpile_discard")
	if (drawEl) {
		drawEl.innerHTML = "<div class='cn-stack'></div><div class='cn-stack s2'></div><div class='cn-stack s3'></div>" +
			"<div class='cn-pile-n'>余 " + (dk.remaining || 0) + (discEl ? "" : " · 弃 " + (dk.discardTotal || 0)) + "</div>"
		drawEl.dataset.tip = "事件牌堆 · " + (dk.zh || "") + " · 余 " + (dk.remaining || 0) + "/" + (dk.total || 0) + " 张"
	}
	if (discEl) {
		/* 2026-11-24 用户反馈：弃牌堆的卡要像抽牌堆一样铺满灰框，不再缩在左上角。
		 * 只展示最近一张（view 给的最新在前），下面垫两层卡背示意牌堆厚度；点卡面仍看完整卡。 */
		const last = (dk.discard || [])[0]
		let h = ""
		if (last) {
			const dcls = last.deck === "Second" ? " s" : last.deck === "Third" ? " t" : ""
			const band = esc((D.DECK_ZH && D.DECK_ZH[last.deck]) || last.deck || "牌堆")
			/* 0.12.65 用户反馈「弃牌堆怎么没卡面」：补一行效果摘要，堆面能读出是哪张牌。 */
			const lastFull = (D.CARDS || []).filter(function (x) { return x.no === last.no && x.deck === last.deck })[0]
			const summ = lastFull ? cnCardSummary(lastFull) : ""
			/* 0.12.66：摘要由一段串字改逐行色块（实体卡信息行）；全文仍进 title。 */
			const rowsAll = lastFull ? cnCardRows(lastFull) : []
			/* 0.12.66：卡面只剩 5 行高度；更多效果折叠成末行提示，全卡点开看。 */
			const rows = rowsAll.length > 5
				? rowsAll.slice(0, 4).concat([{ kind: "special", label: "⋯另 " + (rowsAll.length - 4) + " 项", val: "" }])
				: rowsAll
			const rowsHTML = rows.length ? "<div class='cn-irs cn-disc-rows'>" +
				rows.map(function (r) { return cnRowHTML(r) }).join("") + "</div>" : ""
			h += "<div class='cn-discback b2'></div><div class='cn-discback b1'></div>"
			h += "<div class='cn-discface" + dcls + "' data-no='" + esc(last.no) + "' data-deck='" +
				esc(last.deck || "") + "'" + (summ ? " title='" + esc(summ) + "'" : "") + ">" +
				"<span class='cn-disc-band'>" + band + "</span>" +
				"<div class='cn-disc-top'><span class='cn-disc-no'>#" + esc(last.no) + "</span>" +
				"<span class='cn-disc-date'>" + esc(CN_DATES[last.no] || "") + "</span></div>" +
				rowsHTML + "</div>"
		}
		h += "<div class='cn-pile-n'>已结算 " + (dk.discardTotal || 0) + " 张</div>"
		discEl.innerHTML = h
		/* 卡面数据从 D.CARDS 按印刷号+牌堆回查（view 只给 no/deck），不臆造效果。 */
		if (discEl.querySelectorAll) Array.prototype.forEach.call(discEl.querySelectorAll(".cn-discface"), function (el) {
			el.addEventListener("click", function (ev) {
				if (ev && ev.stopPropagation) ev.stopPropagation()
				const no = Number(el.dataset.no || 0)
				const deck = el.dataset.deck || ""
				const full = (D.CARDS || []).filter(function (x) { return x.no === no && x.deck === deck })[0]
				const c = full || { no: no, deck: deck }
				openActionPopup("弃牌卡 #" + ("0" + no).slice(-2), eventFaceHTML(c, v), { wide: true, place: "right" })
			})
		})
		discEl.dataset.tip = "弃牌堆 · 已结算 " + (dk.discardTotal || 0) + " 张" +
			((dk.discard || []).length ? " · 最近 " + dk.discard.map(function (c) { return "#" + c.no }).join("、") : "") +
			" · 点卡面看完整卡面"
	}
}

function bindRegionTip(map) {
	if (!map || map.dataset.cnTip === "1") return
	map.dataset.cnTip = "1"
	const tip = document.createElement("div")
	tip.className = "cn-tip"; tip.id = "cntip"; tip.hidden = true
	document.body.appendChild(tip)
	const hide = function () { tip.hidden = true }
	const place = function (e, txt) {
		tip.textContent = txt
		tip.hidden = false
		const tw = tip.offsetWidth || 120
		tip.style.left = Math.max(4, Math.min(e.clientX + 16, (window.innerWidth || 1440) - tw - 8)) + "px"
		tip.style.top = (e.clientY + 14) + "px"
	}
	map.addEventListener("mousemove", function (e) {
		/* 军队算子优先：算子画在本区中心，鼠标落在算子上时永远说这支部队自己的位置，
		 * 不再用「最小面积命中」把邻近区名套上去（2026-11-21 地图/日志不符的观感来源）。 */
		const t = e.target
		const tipEl = t && t.closest ? t.closest("[data-tip]") : null
		if (tipEl && tipEl.dataset.tip) { place(e, tipEl.dataset.tip); return }
		const layer = $("cnregions")
		const rv = D.BOARD && D.BOARD.regions_v2
		if (!layer || !layer.classList.contains("on") || !rv || !rv.regions) { hide(); return }
		const r = map.getBoundingClientRect()
		if (!r.width) { hide(); return }
		const k = r.width / 3300
		const bx = ((e.clientX - r.left) / k - OFFSET_X) / SCALE
		const by = ((e.clientY - r.top) / k - OFFSET_Y) / SCALE
		let best = null, bestA = 1e9
		rv.regions.forEach(function (g) {
			const b = g.box
			if (!b || bx < b[0] || bx > b[2] || by < b[1] || by > b[3]) return
			const a = (b[2] - b[0]) * (b[3] - b[1])
			if (a < bestA) { bestA = a; best = g }
		})
		if (!best) { hide(); return }
		const v = window.view
		let txt = regionLabel(best)
		const zone = rv.zone_army && rv.zone_army[best.zone]
		const st = v && v.armies && zone && v.armies[zone]
		if (st && st.pos === best.num) txt += " · " + (ARMY_ZH[zone] || zone) + (st.disordered ? "（混乱面）" : " 在此")
		place(e, txt)
	})
	map.addEventListener("mouseleave", hide)
}

/* ---------------- 算子陈列层：197 枚切图（逐格模切框，按语义分组，逐枚标语义+置信，不臆造格位） ---------------- */
const CAT_ZH = { portrait: "政治头像（方）", hex: "六边形标记", circle: "圆形标记",
	rect: "小矩形标记", army: "军队大矩形", cross: "红十字要塞标记", card: "卡背细长条", bigcard: "三色大卡" }
/* 语义分类兜底（正常来自 cn-data.js 的 D.SEM_CLASSES = 残酷的必要性/semantic_map.json） */
const SEM_FALLBACK = { pol: { zh: "政治/轨道标记", order: 1 }, army: { zh: "军队算子（含混乱面）", order: 2 },
	fort: { zh: "要塞与设防（六边形）", order: 3 }, mod: { zh: "强度/DRM 修正", order: 4 },
	mark: { zh: "Zeal 与叛乱/动乱", order: 5 }, unit: { zh: "编队卡与战斗单位", order: 6 },
	back: { zh: "卡背/纹章面", order: 7 }, misc: { zh: "徽记/未定", order: 8 } }
const CONF_ZH = { A: "卡面直接可读", B: "图案+印刷规律推定", C: "待核" }
const CONF_RANK = { A: 0, B: 1, C: 2 }
function semShort(c) {
	const s = String(c.semantic || "").replace(/（[^）]*）/g, "").trim()
	return s || c.id
}
/* 2026-11-23 S2：原 #cntray 浮层删除，改为返回 HTML 供齿轮菜单 openActionPopup 打开。
 * 内容仍按 semantic_map 语义分组，逐枚标 id/语义/置信；按当前 view 重算「本局已获得」。 */
function unitsBlock(v) {
	const us = (v && v.units) || []
	const active = us.filter(function (e) { return !e.removed }).length
	const off = us.length - active
	let inner = ""
	if (!us.length) inner = "<div class='cn-units-note'>本局尚未从事件卡获得算子。</div>"
	else us.forEach(function (u) {
		const f = UNIT_FACE[u.key]
		const tip = (f ? f.zh : u.key) + (u.removed ? " · 已移除（保留登记）" : " · 事件卡获得，战斗加成未接")
		inner += "<span class='cn-unit" + (u.removed ? " off" : "") + "' title='" + esc(tip) + "'>" +
			(f ? "<img src='" + img("art/cn/counters/" + f.file + ".png") + "' alt='" + esc(f.zh) + "'>" : "") +
			"<span>" + esc((f ? f.zh : u.key) + (u.removed ? "（已移除）" : "")) + "</span></span>"
	})
	return { head: "本局已获得 · " + active + " 枚" + (off ? "（已移除 " + off + "）" : ""), inner: inner }
}
function trayHTML() {
	const all = D.COUNTERS || []
	const ub = unitsBlock(window.view || {})
	let h = "<div class='cn-tray'>"
	h += "<div class='cn-units'><div class='cn-units-h'>" + esc(ub.head) + "</div><div class='cn-unit-grid'>" + ub.inner + "</div></div>"
	h += "<div class='ct-note'>按语义分组（来自 semantic_map.json 逐枚实读）；黑=卡面直接可读，灰=推定，红=待核。尚未按游戏格位摆放（坐标未定，不臆造）。</div>"
	const classes = (D.SEM_CLASSES && Object.keys(D.SEM_CLASSES).length) ? D.SEM_CLASSES : SEM_FALLBACK
	const order = Object.keys(classes).sort(function (a, b) { return (classes[a].order || 99) - (classes[b].order || 99) })
	order.forEach(function (cls) {
		const items = all.filter(function (c) { return (c.semantic_class || "misc") === cls })
		if (!items.length) return
		items.sort(function (a, b) {
			const d = (CONF_RANK[a.semantic_conf] || 2) - (CONF_RANK[b.semantic_conf] || 2)
			return d || String(a.id).localeCompare(String(b.id))
		})
		const cnt = { A: 0, B: 0, C: 0 }
		items.forEach(function (c) { cnt[c.semantic_conf || "C"] = (cnt[c.semantic_conf || "C"] || 0) + 1 })
		h += "<div class='ct-cat'>" + esc((classes[cls].zh || cls) + " · " + items.length + " 枚（A" + cnt.A + "/B" + cnt.B + "/C" + cnt.C + "）") + "</div>"
		h += "<div class='ct-grid'>"
		items.forEach(function (c) {
			const tip = c.id + " · " + (c.semantic || "待核") + (c.semantic_text ? " · 原文「" + c.semantic_text + "」" : "") +
				" · " + (CONF_ZH[c.semantic_conf] || "待核")
			h += "<div class='ct-cell' title='" + esc(tip) + "'>" +
				"<img src='" + img("art/cn/counters/" + c.file) + "' alt='" + esc(c.id) + "' loading='lazy'>" +
				"<span class='ct-id" + (c.semantic_conf === "B" ? " cB" : c.semantic_conf === "C" ? " cC" : "") + "'>" +
				esc(semShort(c)) + "</span></div>"
		})
		h += "</div>"
	})
	return h + "</div>"
}

/* ---------------- 渲染：状态面板（无实测坐标的信息一律在此） ---------------- */
function renderPanelHTML(v) {
	let h = ""
	/* 军队（格号面板显示，不臆造版图坐标） */
	h += "<div class='cn-sec'><b>入侵军队（区 5→0 逼近伦敦）</b>"
	;(v.armyDefs || []).forEach(function (ad) {
		const a = v.armies[ad.id] || {}
		h += "<div class='cn-army'><span style='width:60px'>" + esc(ad.zh) + "</span>"
		for (let n = 5; n >= 0; n--) h += "<span class='cn-cell" + (n === a.pos ? " here" : "") + "'>" + n + "</span>"
		if (a.disordered) h += "<span style='color:#a33'>混乱</span>"
		h += "</div>"
	})
	h += "</div>"
	/* 政治轨 6 条 */
	h += "<div class='cn-sec'><b>政治轨道（每行照版图印刷字母；4 轨落 F 即败）</b>"
	;(v.tracks || []).forEach(function (t) {
		const st = v.pol[t.id] || {}
		const mv = polMoveMem.mv[t.id] || 0
		h += "<div class='cn-track'><span class='cn-tn'>" + esc(t.zh) + "</span>"
		for (let i = 0; i < polRowCount(t.id); i++) {
			h += "<span class='cn-rating" + (i === st.r ? " on" : "") + (st.flipped ? " flip" : "") + "'>" + printRowRating(t.id, i) + "</span>"
		}
		if (mv) h += "<span style='font:700 12px sans-serif;color:" + (mv < 0 ? "#15507a" : "#a01b1b") + "'>" + (mv < 0 ? "▲" + (-mv) : "▼" + mv) + "</span>"
		h += "</div>"
	})
	h += "<div class='cn-track'><span class='cn-tn'>爱尔兰问题</span><span>当前列：" +
		esc(TRACK_ZH[v.irishTroubles || "puritanism"] || "清教") + "</span></div>"
	h += "</div>"
	/* 成就展示区 / VP 堆
	 * 0.12.43：成就卡与事件卡虽然混洗在同一牌堆，但信息格式不同——
	 * 成就卡按「前提 / Zeal 费用 / VP 箭头 / 特别事件」呈现，绝不套事件卡的
	 * advances/zeal 效果栏。前提/特别事件有卡表依据就照实显示；费用/VP 缺卡面
	 * 数值时单独标待核——不臆造，也不把已回填的前提一并藏掉。 */
	h += "<div class='cn-sec'><b>成就展示区 " + v.display.length + "/3 · VP 堆 " + v.achPile.length + "</b></div>"
	if (!v.display.length) h += "<div style='color:#888'>空</div>"
	v.display.forEach(function (no) {
		const a = (v.achDefs || []).filter(function (x) { return x.no === no })[0] || {}
		h += "<div style='border:1px solid #ccc;padding:4px 6px;margin:3px 0'>"
		h += "<b>成就 #" + ("0" + no).slice(-2) + " " + esc(a.zh || "卡名待核") + "</b>"
		const req = a.reqRaw && a.reqRaw.indexOf("待核") !== 0 ? a.reqRaw : ""
		if (req) h += "<div style='font-size:12px'>政治前提：" + esc(req) + "</div>"
		if (a.cost != null && a.vp != null) {
			const avp = a.cost - 1
			h += "<div style='font-size:12px'>费用 " + esc(a.cost) + " 热忱 · VP " + (avp > 0 ? "+" + avp + "▲" : esc(avp) + "▼") + "（按花费−1）</div>"
		} else {
			h += "<div style='font-size:12px;color:#888'>费用 / VP 待核（卡表无此两栏，不臆造）</div>"
		}
		h += "<div style='font-size:12px'>特别事件：" + esc(a.special || (a.pending ? "卡表未列（待核）" : "无")) + "</div></div>"
	})
	/* 标记 / 战斗 */
	h += "<div class='cn-sec'><b>标记与战况</b>热忱 <b style='display:inline'>" + v.zeal + "/" + v.zealMax + "</b>　"
	h += "Revolt " + v.markers.revolt + "　Deviltry " + v.markers.deviltry + "　Clubmen " + v.markers.clubmen
	h += "<br>已获得算子 " + (v.units || []).filter(function (e) { return !e.removed }).length + " 枚"
	h += "<br>战斗 胜 " + v.battles.wins + " / 负 " + v.battles.losses + "　牌堆 " + esc((v.deck && v.deck.zh) || "") + " 余 " + ((v.deck && v.deck.remaining) || 0)
	h += "</div>"
	return h
}

/* ---------------- 渲染：当前事件卡（纯文字，卡名占位） ---------------- */
/* ---------------- 渲染：当前事件卡（0.12.44 仿实体卡） ----------------
 * 用户反馈「卡面优化、各类信息加点颜色」：卡号/牌堆色带/卡名/日期/分色效果栏。
 * 卡名仍占位（源数据 namePending），绝不拼成「卡 #11 #11（#11（卡面待核））」三层。
 * 原卡卡面待核，名称不臆造；日期行来自 BGG 卡表 B 级参考，仅作区分。 */
function cnCardTitle(c) {
	const raw = String((c && (c.nameZh || c.name)) || "")
		.replace(/^#\s*\d+\s*/, "")
		.replace(/（[^（）]*卡面待核[^（）]*）/g, "")
		.trim()
	return raw || "卡名待核"
}
function cnSpecialShort(s) { return String(s || "").split("（原文")[0].trim() }
function unitChipsForCard(no, v) {
	const us = (v.units || []).filter(function (e) { return e.no === no })
	if (!us.length) return ""
	let h = ""
	us.forEach(function (e) {
		const f = UNIT_FACE[e.key] || { zh: e.key }
		h += "<span class='cn-unit" + (e.removed ? " off" : "") + "' title='" +
			esc(f.zh + (e.removed ? " · 已移除（保留登记）" : " · 事件卡获得，战斗加成未接")) + "'>"
		if (f.file) h += "<img src='" + esc(img("art/cn/counters/" + f.file + ".png")) + "' alt='" + esc(f.zh) + "'>"
		h += "<span>" + esc(f.zh) + (e.removed ? "（已移除）" : "") + "</span></span>"
	})
	return h
}
/* 卡面效果图标（内联 SVG，随 currentColor；不用 emoji，跨端字形不稳）。
 * 只做「实体卡的图标语言」：图形表示效果类别，数值仍取已核数据。 */
const SEC_ICON = {
	army: "<svg viewBox='0 0 16 16' aria-hidden='true'><path d='M3 13 8 3l5 10' fill='none' stroke='currentColor' stroke-width='1.5'/><path d='M5.5 10.5h5' stroke='currentColor' stroke-width='1.5'/></svg>",
	fort: "<svg viewBox='0 0 16 16' aria-hidden='true'><path d='M8 1.8 13.4 4.9v6.2L8 14.2 2.6 11.1V4.9z' fill='none' stroke='currentColor' stroke-width='1.4'/></svg>",
	pol: "<svg viewBox='0 0 16 16' aria-hidden='true'><path d='M5 11.5 8 4l3 7.5' fill='none' stroke='currentColor' stroke-width='1.5'/><path d='M5.6 9.4h4.8' stroke='currentColor' stroke-width='1.4'/></svg>",
	drm: "<svg viewBox='0 0 16 16' aria-hidden='true'><rect x='2.6' y='2.6' width='10.8' height='10.8' rx='1.6' fill='none' stroke='currentColor' stroke-width='1.4'/><circle cx='5.7' cy='5.7' r='1'/><circle cx='10.3' cy='10.3' r='1'/></svg>",
	zeal: "<svg viewBox='0 0 16 16' aria-hidden='true'><path d='M8 1.8c2.4 3 3.6 4.5 3.6 6.4a3.6 3.6 0 0 1-7.2 0c0-1.3.6-2.3 1.7-3.4.3 1 .8 1.6 1.4 2 .3-1.7.3-3.2.5-5z' fill='none' stroke='currentColor' stroke-width='1.3'/></svg>",
	mark: "<svg viewBox='0 0 16 16' aria-hidden='true'><path d='M4 14V2.5' stroke='currentColor' stroke-width='1.5'/><path d='M4 3h7l-1.6 2.4L11 8H4z' fill='none' stroke='currentColor' stroke-width='1.3'/></svg>",
	battle: "<svg viewBox='0 0 16 16' aria-hidden='true'><path d='M3 3l7 7M13 3l-7 7' stroke='currentColor' stroke-width='1.5'/><path d='M11.6 10.2 14 12.6M3.4 10.2 1 12.6' stroke='currentColor' stroke-width='1.3'/></svg>",
	special: "<svg viewBox='0 0 16 16' aria-hidden='true'><path d='M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z' fill='none' stroke='currentColor' stroke-width='1.2'/></svg>",
}
const ARMY_COLOR = { north: "#1f4a78", west: "#14624a", ireland: "#2e7d32", scotland: "#6b2f6b" }
const TRACK_GROUP_COLOR = { royalist: "#7a1f1f", parliament: "#1f3f7a" }
function trackColor(id) {
	const t = (D.TRACKS || []).filter(function (x) { return x.id === id })[0]
	return TRACK_GROUP_COLOR[(t && t.group) || "royalist"] || "#666"
}
/* ---------------- 2026-11-23 S3：实体卡面 ----------------
 * 卡名缺源不臆造：CN_DATES 只作区分，史实日期即主标题；效果取已核数据。
 * 同一张卡面用于 #cncards 固定面板与弃牌堆弹窗，避免两套口径。 */
function eventFaceHTML(c, v) {
	if (!c) return ""
	const vv = v || {}
	const deckCls = c.deck === "Second" ? " s" : c.deck === "Third" ? " t" : ""
	const date = CN_DATES[c.no] || ""
	const title = cnCardTitle(c)
	let h = "<div class='cn-card'>"
	h += "<div class='cn-card-h'><span class='cn-card-no'>#" + esc(c.no) + "</span>"
	h += "<span class='cn-card-deck" + deckCls + "'>" + esc((D.DECK_ZH && D.DECK_ZH[c.deck]) || c.deck || "牌堆") + "</span>"
	h += "<span class='cn-card-unk'>" + (title === "卡名待核" ? "卡名待核" : "") + "</span></div>"
	if (date) h += "<div class='cn-card-date-title' title='史实日期取自 BGG 卡表（B 级参考），仅作区分'>" + esc(date) + "</div>"
	if (title !== "卡名待核") h += "<div class='cn-card-name'>" + esc(title) + "</div>"
	/* 2026-11-23 返工①：仿实体卡分栏、内容抽象成 HE 式彩色 chip（省「推进 N 区」等冗字） */
	const chip = function (label, color, tip) {
		return "<span class='cn-chip' style='background:" + color + "' title='" + esc(tip || "") + "'>" + esc(label) + "</span>"
	}
	const sec = function (cls, label, items, tip) {
		return "<div class='cn-sec cn-sec-" + cls + "' title='" + esc(tip || "") +
			"'><b>" + label + "</b>" + items.join("") + "</div>"
	}
	const left = [], right = []
	const put = function (html) { (left.length <= right.length ? left : right).push(html) }
	const adv = [], fort = [], pol = [], drm = []
	Object.keys(c.advances || {}).forEach(function (k) {
		const n = c.advances[k]
		if (n) adv.push(chip((ARMY_ZH[k] || k) + " ▸" + n, ARMY_COLOR[k] || "#333", "推进 " + n + " 区（5→0 逼近伦敦）"))
	})
	Object.keys(c.forts || {}).forEach(function (k) {
		const n = c.forts[k]
		if (n) fort.push(chip((FORT_ZH[k] || k) + " " + (n > 0 ? "+" : "") + n, "#8a6d2f", "要塞强度 " + (n > 0 ? "+" : "") + n))
	})
	Object.keys(c.pol || {}).forEach(function (k) {
		const n = c.pol[k]
		if (n) pol.push(chip((TRACK_ZH[k] || k) + (n > 0 ? " ▲" : " ▼") + Math.abs(n), trackColor(k), "政治轨 " + (n > 0 ? "▲ 向 A" : "▼ 向 F") + " " + Math.abs(n)))
	})
	Object.keys(c.drm || {}).forEach(function (k) {
		const n = c.drm[k]
		if (n) drm.push(chip((TRACK_ZH[k] || k) + " " + (n > 0 ? "+" : "") + n + "D", "#2f7f7a", "掷骰修正 " + n + "（本回合）"))
	})
	if (adv.length) put(sec("army", "军队推进", adv, "区号 5→0 逼近伦敦"))
	if (fort.length) put(sec("fort", "要塞", fort, "正值加强、负值削弱"))
	if (pol.length) put(sec("pol", "政治轨", pol, "▲ 向 A（增强），▼ 向 F（削弱）"))
	if (drm.length) put(sec("drm", "掷骰修正", drm, "本回合有效"))
	if (c.zeal) put(sec("zeal", "热忱", [chip("热忱 " + (c.zeal > 0 ? "+" : "") + c.zeal + " → " +
		clampZeal(vv.zeal + c.zeal, vv.zealMax), "#c96a2b", "热忱用于购买成就卡与执行行动")], "热忱用于购买成就卡与执行行动"))
	const mk = []
	Object.keys(c.markers || {}).forEach(function (k) {
		const n = c.markers[k]
		if (!n) return
		const zh = (k === "uprising" || k === "mutiny") ? "Revolt" : (k === "deviltry" ? "Deviltry" : k === "clubmen" ? "Clubmen" : k)
		mk.push(chip(zh + " ×" + n, "#666", "放置到对应区域/标记池"))
	})
	if (mk.length) put(sec("mark", "标记", mk, "放置到对应区域/标记池"))
	let wide = ""
	if (c.battle) wide += sec("battle", "战术战斗", [chip("战术战斗", "#b04444", "卡面出现红色步兵+火炮图标")], "卡面出现红色步兵+火炮图标")
	if (c.special) {
		wide += sec("special", "特别事件", [chip(cnSpecialShort(c.special), "#a8862a", c.special)], c.special)
		wide += unitChipsForCard(c.no, vv)
	}
	if (!left.length && !right.length && !wide) wide = sec("mark", "效果", [], "卡牌效果见规则书")
	h += "<div class='cn-cols'><div class='cn-col'>" + left.join("") + "</div><div class='cn-col'>" + right.join("") + "</div></div>"
	if (wide) h += "<div class='cn-card-wide'>" + wide + "</div>"
	h += "<div class='cn-card-date'>史实日期取自 BGG 卡表（B 级参考）；卡名缺源不臆造</div>"
	h += "</div>"
	return h
}
/* 成就卡完整卡面：三槽点击弹窗用；字段缺源照实留空，不补造。 */
function achFaceHTML(a, opts) {
	a = a || {}
	opts = opts || {}
	const no = a.no
	const cost = a.cost
	const vp = a.vp != null ? a.vp : (cost != null ? cost - 1 : null)
	const req = a.reqRaw && a.reqRaw.indexOf("待核") !== 0 ? a.reqRaw : ""
	let h = "<div class='cn-achface'>"
	h += "<div class='cn-af-h'><span class='cn-af-no'>#" + ("0" + no).slice(-2) + "</span>" +
		"<span class='cn-af-kind'>" + esc(a.kind || "成就卡") + "</span></div>"
	h += "<div class='cn-af-name'>" + esc(a.zh || a.en || "卡名待核") + "</div>"
	if (a.zh && a.en) h += "<div class='cn-af-en'>" + esc(a.en) + "</div>"
	/* 2026-11-23 返工②：仿实体卡 pic7439498——前提按「；」逐条一行，ZEAL COST 单独一行，
	 * 字号整体缩小，弹窗不再需要滚动。字段缺源照实留空，不补造。 */
	if (req) req.split(/[；;]/).forEach(function (line) {
		const t = line.trim()
		if (t) h += "<div class='cn-af-req'>" + esc(t) + "</div>"
	})
	h += "<div class='cn-af-num'>ZEAL COST <b>" + esc(cost == null ? "待核" : cost) + "</b> 热忱 · VP <b>" +
		(cost == null ? "待核" : (vp >= 0 ? "+" + vp : vp)) + "</b> ▲</div>"
	if (a.special) h += "<div class='cn-af-sp'>" + esc(a.special) + "</div>"
	if (opts.buyable && no != null) h += "<button class='cn-ach-buy' data-no='" + esc(no) +
		"' type='button'>购买成就卡</button>"
	h += "</div>"
	return h
}
function renderCards(v) {
	const box = $("cncardsbody") || $("cncards")
	if (!box) return
	const c = v.card
	const h = "<h4>当前事件卡 · 第 " + v.turn + " 回合 · " + esc(v.phaseZh || "") + "</h4>"
	if (!c) { box.innerHTML = h + "<div>（本阶段无事件卡）</div>"; return }
	box.innerHTML = h + eventFaceHTML(c, v)
	autoShowCard(v)
}
function clampZeal(n, max) { return Math.max(0, Math.min(max || 9, n)) }
function toggleCNEntities() {
	const on = document.body.classList.toggle("cn-hideent")
	try { sessionStorage.setItem("cn:hideent", on ? "1" : "") } catch (err) { }
}
function cnCloseCards() {
	const box = $("cncards"); if (box) box.classList.remove("on")
	if (cnCardKey) cnCardDismissed[cnCardKey] = 1
}
function autoShowCard(v) {
	if (typeof inReplay === "function" && inReplay()) return
	if (!v || v.phase !== "events" || !v.card || v.card.no == null) return
	const key = v.turn + ":" + v.card.no
	if (key === cnCardKey || cnCardDismissed[key]) return
	cnCardKey = key
	const box = $("cncards")
	if (!box) return
	box.classList.add("on")
}

/* ---------------- 动作条 ---------------- */
const ARMY_ZH = { north: "北军", west: "西军", ireland: "爱尔兰军", scotland: "苏格兰军" }
const FORT_ZH = { hull: "赫尔", bristol: "布里斯托尔", edinburgh: "爱丁堡", dublin: "都柏林", oxford: "牛津", london: "伦敦" }
const TRACK_ZH = { ireland: "爱尔兰", monarchy: "君主制", catholicism: "天主教", scotland: "苏格兰", parliament: "议会", puritanism: "清教" }
/* 2026-11-20 用户反馈「按钮整合一下」：平铺 20 个按钮 → 9 个动作组。
 * 组内 >1 项点开小菜单选参数；只有 1 项直接执行。顺序按使用频率排。 */
const ACTION_GROUPS = [
	{ verb: "infuse_zeal", zh: "注入热忱" },
	{ verb: "politics", zh: "介入政治" },
	{ verb: "desperate_times", zh: "绝望时刻" },
	{ verb: "fortify", zh: "设防" },
	{ verb: "besiege", zh: "围攻" },
	{ verb: "campaign_army", zh: "征讨" },
	{ verb: "campaign_deviltry", zh: "清剿恶行" },
	{ verb: "suppress", zh: "镇压叛乱" },
	{ verb: "buy_achievement", zh: "购买成就" },
]
function argLabel(verb, arg, v) {
	switch (verb) {
		case "infuse_zeal": {
			const p = String(arg).split(":")
			if (p[0] === "army") return (ARMY_ZH[p[1]] || p[1]) + "军"
			if (p[0] === "pol") return (TRACK_ZH[p[1]] || p[1]) + "政治标记"
			return ({ deviltry: "恶行", revolt: "叛乱", clubmen: "Clubmen" })[p[0]] + " #" + (Number(p[1]) + 1)
		}
		case "politics":
		case "desperate_times": return TRACK_ZH[arg] || String(arg)
		case "fortify":
		case "besiege": return FORT_ZH[arg] || String(arg)
		case "campaign_army": return ARMY_ZH[arg] || String(arg)
		case "campaign_deviltry": return "恶行 #" + arg
		case "suppress": return "叛乱 #" + arg
		case "buy_achievement": {
			const ac = (v.achDefs || []).filter(function (x) { return x.no === arg })[0] || {}
			return "成就 #" + ("0" + arg).slice(-2) + " " + (ac.zh || "卡名待核")
		}
	}
	return String(arg)
}
function actionGroups(v) {
	const a = v.actions || {}
	const out = []
	ACTION_GROUPS.forEach(function (g) {
		const raw = a[g.verb]
		if (!raw) return
		if (!Array.isArray(raw)) { out.push({ verb: g.verb, zh: g.zh, items: [{ arg: undefined, label: g.zh }] }); return }
		const items = raw.map(function (arg) { return { arg: arg, label: argLabel(g.verb, arg, v) } })
		if (!items.length) return
		if (g.verb === "buy_achievement") items.forEach(function (it) {
			const ac = (v.achDefs || []).filter(function (x) { return x.no === it.arg })[0] || {}
			if (ac.cost != null) it.cost = ac.cost + " 热忱 / +" + (ac.cost - 1) + "▲"
		})
		out.push({ verb: g.verb, zh: g.zh, items: items })
	})
	return out
}
function closeActionMenu() { const m = $("cnmenu"); if (m && m.parentNode) m.parentNode.removeChild(m) }
function openActionMenu(btn, g) {
	closeActionMenu()
	const m = document.createElement("div")
	m.className = "cn-menu"; m.id = "cnmenu"
	g.items.forEach(function (it) {
		const b = document.createElement("button")
		b.type = "button"
		b.textContent = it.label + (it.cost ? "　" + it.cost : "")
		b.addEventListener("click", function () { send(g.verb, it.arg) })
		m.appendChild(b)
	})
	document.body.appendChild(m)
	const r = btn.getBoundingClientRect()
	const w = m.offsetWidth, h = m.offsetHeight
	let x = Math.min(r.left, window.innerWidth - w - 8)
	let y = r.bottom + 2
	if (y + h > window.innerHeight - 8) y = Math.max(8, r.top - h - 2)
	m.style.left = Math.max(4, x) + "px"; m.style.top = y + "px"
}
function renderActions(v) {
	const bar = $("actionbar")
	if (!bar) return
	closeActionMenu()
	if (!v.actions) { bar.innerHTML = ""; return }
	const groups = actionGroups(v)
	bar.innerHTML = ""
	groups.forEach(function (g, gi) {
		const b = document.createElement("button")
		b.type = "button"
		b.dataset.cnG = String(gi)
		b.textContent = g.zh + (g.items.length > 1 ? " ▾" : "")
		b.title = g.items.length > 1
			? g.zh + "：" + g.items.map(function (x) { return x.label }).join(" / ")
			: g.zh
		b.addEventListener("click", function (ev) {
			if (g.items.length === 1) { send(g.verb, g.items[0].arg); return }
			ev.stopPropagation()
			openActionMenu(b, g)
		})
		bar.appendChild(b)
	})
	/* 0.12.44 用户反馈「没有撤销按钮」：CN 不渲染平台顶栏，单独补一个显性入口。
	 * view.undo 是规则层 canUndo() 的布尔；无参动作必须 send(verb, undefined)。 */
	const u = document.createElement("button")
	u.id = "cnundo"
	u.type = "button"
	u.textContent = "撤销"
	u.disabled = !v.undo
	u.title = v.undo ? "撤销上一步（含 seed 的整状态快照）" : "没有可撤销的动作"
	u.addEventListener("click", function () { if (!u.disabled) send("undo", undefined) })
	bar.appendChild(u)
}
/* 点别处 / Esc / 窗口尺寸变化 → 关掉组菜单（组按钮自身不关，便于再次点开） */
document.addEventListener("pointerdown", function (e) {
	const t = e.target
	const pop = $("cnpiecePop")
	if (pop && !pop.hidden && !(t && t.closest &&
		(t.closest("#cnpiecePop") || t.closest("[data-cnpiece]")))) hidePiecePop()
	const m = $("cnmenu")
	if (!m) return
	if (m.contains(t)) return
	if (t && t.closest && t.closest("[data-cn-g]")) return
	closeActionMenu()
}, true)
document.addEventListener("keydown", function (e) { if (e && e.key === "Escape") { closeActionMenu(); cnCloseCards(); hidePiecePop() } })
/* 桩 DOM（node 测试）没有 window.addEventListener，不能裸调 */
if (typeof window.addEventListener === "function") window.addEventListener("resize", closeActionMenu)

/* ---------------- 待决 / 终局 ---------------- */
function renderPending(v) {
	const box = $("pending")
	if (!box) return
	if (!v.pending) { box.hidden = true; return }
	const p = $("pendprompt"), o = $("pendopts")
	if (p) p.textContent = v.pending.prompt
	if (o) {
		o.innerHTML = ""
		;(v.pending.options || []).forEach(function (op) {
			const b = document.createElement("button")
			b.type = "button"
			b.textContent = op.zh || op.key
			b.disabled = !!op.disabled
			b.addEventListener("click", function () { send("resolve_choice", op.key) })
			o.appendChild(b)
		})
	}
	box.hidden = false
}
function renderOver(v) {
	const box = $("over")
	if (!box) return
	if (v.state !== "game_over" || (typeof inReplay === "function" && inReplay())) { box.hidden = true; return }
	/* S10（配套 S5 final.schema）：按 schema 分派 full / vp / survival / cn-score。
	 * 本渲染只认 cn-score；旧存档无 schema 按 cn-score 处理（行为不变）；
	 * 其余 schema 属别的剧本，只给通用显示，不读专属字段。 */
	const fSchema = (v.final && v.final.schema) || "cn-score"
	if (fSchema !== "cn-score") {
		const h0 = box.querySelector("h3"); if (h0) h0.textContent = v.result || "终局"
		const p0 = box.querySelector("p"); if (p0) p0.textContent = "第 " + v.turn + " 回合结束"
		const s0 = $("overscore"); if (s0) s0.textContent = ""
		const b0 = $("overbreak"); if (b0) b0.innerHTML = ""
		box.hidden = false
		return
	}
	const head = box.querySelector("h3")
	if (head) head.textContent = v.result + " · " + (v.victory || "")
	const p = box.querySelector("p")
	if (p) p.textContent = "第 " + v.turn + " 回合结束"
	const sc = $("overscore")
	if (sc) sc.innerHTML = v.score ? ("<b>" + esc(v.score.level) + "</b>　计分 " + esc(v.score.total)) : ""
	const br = $("overbreak")
	if (br) br.innerHTML = v.score ? esc((v.score.parts || []).join("；")) : ""
	const hint = $("overhint")
	if (hint) hint.textContent = "撑过全部事件卡后按成就卡 ▲−▼ 与政治轨计分。"
	const poster = $("overposter")
	if (poster) poster.hidden = true   /* 无 CN 结算海报素材，不臆造 */
	const close = $("overclose")
	if (close && !close.dataset.cn) { close.dataset.cn = "1"; close.addEventListener("click", function () { box.hidden = true }) }
	const rl = $("overreload")
	if (rl && !rl.dataset.cn) { rl.dataset.cn = "1"; rl.addEventListener("click", function () { location.href = "create.html?scenario=" + SCENARIO }) }
	box.hidden = false
}

function render() {
	const v = window.view
	if (!v || String(v.scenario || "").indexOf(SCENARIO) !== 0) return
	if (!built) buildBoard()
	renderInfo(v)
	renderMapPieces(v)
	renderRegions(v)
	renderBattle(v)
	renderPolitical(v)
	renderAchievements(v)
	renderUnits(v)
	renderCards(v)
	renderDeck(v)
	renderInfuse(v)
	renderActions(v)
	/* 0.12.44：CN 的 on_update 走自己的 render()，不经过平台 render()，
	 * 顶栏 #nextphase 的 disabled 便一直停在 HTML 初始的 disabled —— 开局点不动
	 * （用户反馈「CN 开局就卡住」）。这里按 view.actions 重算，并让地图坞同步。 */
	const np = $("nextphase")
	if (np) {
		const acts = v.actions || {}
		np.disabled = !!v.pending || !acts.next_phase || v.state === "game_over"
		np.title = v.pending ? "请先完成当前待决" : "推进到下一阶段"
	}
	if (typeof dockSync === "function") dockSync()
	renderPending(v)
	renderOver(v)
	buildCNMenu()
	refreshPiecePop()
	setDocTitle("四面楚歌 · 残酷的必要性")
}

/* ---------------- 2026-11-23 S2：地图缩放巡检 ----------------
 * 平台缩放入口多于一种（祖先 transform / #map 自身 transform / 视口缩放），事件覆盖不全；
 * 照 fj-play.js syncCoordBadges 用 250ms 巡检，只在缩放比变化 >0.005 时写 CSS 变量。
 * --cn-zoom 供浮窗字号，--cn-inv 供版图内文字与角标反缩放，--cn-pop 限幅 1~1.5。 */
const CN_MAP_W = 3300
let cnScaleTimer = 0, cnScaleLast = 0
function syncCNScale() {
	const map = $("map")
	if (!map || typeof map.getBoundingClientRect !== "function") return
	const w = map.getBoundingClientRect().width
	if (!w) return
	const s = w / CN_MAP_W
	if (Math.abs(s - cnScaleLast) < 0.005) return
	cnScaleLast = s
	const inv = Math.max(1, Math.min(10, 1 / s))
	const st = document.body.style
	if (st && typeof st.setProperty === "function") {
		st.setProperty("--cn-zoom", s.toFixed(4))
		st.setProperty("--cn-inv", inv.toFixed(4))
		st.setProperty("--cn-pop", Math.min(1.5, Math.max(1, s)).toFixed(4))
	}
}
function watchCNScale() {
	if (cnScaleTimer || typeof setInterval !== "function") return
	cnScaleTimer = setInterval(function () {
		if (document.hidden) return
		syncCNScale()
	}, 250)
}

/* ---------------- 链式分派与竞态兜底 ---------------- */
window.on_init = function (scenario, options, static_view) {
	curScenario = (typeof scenario === "string") ? scenario : (scenario && scenario.id) || null
	if (!isCN()) { if (typeof PREV.init === "function") PREV.init(scenario, options, static_view); return }
	injectStyle()
	/* 总纲 §3.10 61 / H14：先跑平台共用 init（try/catch），再建本剧版图 */
	try { if (typeof PREV.init === "function") PREV.init(scenario, options, static_view) } catch (e) { }
	try { sessionStorage.setItem("sos:scenario", SCENARIO) } catch (e) { }
	document.documentElement.classList.remove("fjpre", "ospre", "wmtepre")
	buildBoard()
	watchCNScale()
	render()
}
window.on_update = function () {
	if (!isCN()) { if (typeof PREV.update === "function") PREV.update(); return }
	render()
}
/* 0.12.44 用户要求「日志里对各类信息加区分标记」：CN 专属装饰。
 * 只改呈现，不改 makeLogNode 的 dataset；先做「只转 &<>」的转义（避免 &#39; 被
 * 卡号正则 #\d 误吞），再单趟替换——替换出的 span 不再参与匹配，不会嵌套。 */
function escText(s) {
	return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}
function decorateLogNode(node) {
	if (!node || node.tagName !== "DIV" || !node.dataset) return
	const kind = node.dataset.kind || "other"
	if (kind === "turn" || kind === "phase") return
	if (node.children && node.children.length) return
	const s = String(node.textContent == null ? "" : node.textContent)
	if (!s) return
	const allowTrack = kind === "pol" || /^(介入政治|绝望时刻)/.test(s)
	const re = /(伦敦训练团|克伦威尔|铁骑军|新模范军)|(爱尔兰军|苏格兰军|北军|西军)|(布里斯托尔|爱丁堡|都柏林|赫尔|牛津|伦敦)|(卡\s*#\d{1,2}|#\d{1,2})|(\d+d6|掷\s*\d+(?:\s*[+−-]\s*\d+)?|DRM\s*[+−-]?\d+)|(热忱\s*[+−-]?\d+(?:\s*\/\s*\d+)?)|(Irish\s*Troubles|Deviltry|Clubmen|Revolt)|(爱尔兰(?!军)|苏格兰(?!军)|君主制|天主教|议会|清教)/g
	const safe = escText(s)
	const html = safe.replace(re, function (m, unit, army, loc, card, dice, zeal, mark, track) {
		let cls = ""
		if (unit) cls = "cn-lg-unit"
		else if (army) cls = "cn-lg-army"
		else if (loc) cls = "cn-lg-loc"
		else if (card) cls = "cn-lg-card"
		else if (dice) cls = "cn-lg-dice"
		else if (zeal) cls = "cn-lg-zeal"
		else if (mark) cls = "cn-lg-mark"
		else if (track) { if (!allowTrack) return m; cls = "cn-lg-track" }
		return "<span class='" + cls + "'>" + m + "</span>"
	})
	if (html !== safe) node.innerHTML = html
}
window.on_log = function (text, i) {
	const s = String(text == null ? "" : text)
	if (!isCN()) {
		if (typeof PREV.log === "function") return PREV.log(text, i)
		const d0 = document.createElement("div"); d0.textContent = s; return d0
	}
	const node = (typeof window.makeLogNode === "function")
		? window.makeLogNode(text, i)
		: (function () { const d = document.createElement("div"); d.textContent = s; d.dataset.kind = "other"; return d })()
	try { decorateLogNode(node) } catch (e) { }
	return node
}
/* 局面面板里点成就卡 → 直接购买（若可买） */
function cnBuyAch(no) {
	no = parseInt(no, 10)
	if (no && can("buy_achievement", no)) send("buy_achievement", no)
}
window.cnBuyAch = cnBuyAch
document.addEventListener("click", function (e) {
	if (!isCN()) return
	const t = e.target
	if (!t || !t.closest) return
	const buy = t.closest(".cn-ach-buy")
	if (buy) {
		cnBuyAch(buy.dataset.no || buy.getAttribute("data-no"))
		return
	}
	if (!t.closest(".cn-ach")) return
	const el = t.closest(".cn-ach")
	const v = window.view
	if (!v || !v.achDefs) return
	const no = parseInt(String(el.textContent).replace(/[^0-9]/g, ""), 10)
	if (can("buy_achievement", no)) send("buy_achievement", no)
})
function takeoverIfNeeded() {
	try {
		const v = window.view
		if (!v || String(v.scenario || "").indexOf(SCENARIO) !== 0) return
		if (built && $("cncards")) return
		curScenario = SCENARIO
		injectStyle()
		try { sessionStorage.setItem("sos:scenario", SCENARIO) } catch (e) { }
		document.documentElement.classList.remove("fjpre", "ospre", "wmtepre")
		buildBoard()
		watchCNScale()
		/* 共用 info 弹窗关闭绑定（避免 CN 未跑过绑定时点 X 无效） */
		try {
			const m = $("infoview")
			if (m && !m.dataset.cnBound) {
				m.dataset.cnBound = "1"
				const c = $("infoclose"); if (c) c.addEventListener("click", function () { m.hidden = true })
				m.addEventListener("click", function (ev) { if (ev.target === m) m.hidden = true })
			}
		} catch (e) { }
		render()
	} catch (e) { }
}
takeoverIfNeeded()
setTimeout(takeoverIfNeeded, 400)
setTimeout(takeoverIfNeeded, 1500)
})()
