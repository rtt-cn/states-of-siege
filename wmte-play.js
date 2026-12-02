"use strict"
/* ============================================================================
 * 我们必须禀报天皇 · 前端分派层 0.10.0（P6 UI）
 *
 * 本文件排在 os-play.js **之后**加载，链式覆盖 window.on_init / on_update / on_log：
 *   - 非 WMTE 剧本：原样回落到 os-play.js 的钩子（它再分派 OS / FJ / SD），零回归；
 *   - WMTE 剧本：**不调用 PREV.init**（否则一路回落到 play.js 的 SD 渲染器，
 *     它读 wmte 的 view 会抛错），自建版图与工具条，并自行绑定 #nextphase。
 *
 * 版图坐标：全部来自 wmte-data.js 的 BOARD（S2 实测 4 框 / 3×7 轨道 + 34 区域格推定），
 * 本文件只做等比缩放（SCALE = 3300/7500 = 0.44，OFFSET_Y 垂直居中），不新造任何坐标。
 * ⚠ 不改 #map 固有尺寸：平台 pan_zoom 在初始化时读 clientWidth/Height，运行时改尺寸会让
 *   缩放链路卡死（本会话实测：改成 5100×3300 后主线程被平台布局循环堵住）。
 * 规则依据写进按钮 title / 面板注释，便于对照 02_规则书-中文.md。
 * ========================================================================== */
;(function () {
const SCENARIO = "wmte"
const D = window.WMTE_DATA
if (!D) return
const PREV = { init: window.on_init, update: window.on_update, log: window.on_log }

/* 模块基准目录：由脚本自身 src 反推，兼容无尾斜杠路径与站点前缀注入 */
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
function esc(s) {
	return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
		return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
	})
}
function A(verb) { const v = window.view; return (v && v.actions && v.actions[verb]) || null }
function can(verb, arg) {
	const a = A(verb)
	if (!a) return false
	return Array.isArray(a) ? a.indexOf(arg) >= 0 : true
}
function send(verb, arg) {
	if (typeof window.send_action !== "function") return
	if (arg === undefined) window.send_action(verb)
	else window.send_action(verb, arg)
}

let curScenario = null
let built = false
let boardLayer = null, pieceLayer = null, markerLayer = null, cellLayer = null
const SCALE = 3300 / 7500
const OFFSET_Y = Math.round((2551 - 4852 * SCALE) / 2)
/* 算子尺寸按「1:1 版图坐标」客观换算：art/wmte/units/*.jpg 原始 250×250 版图 px，
 * 屏幕尺寸 = 250 * SCALE = 110px。旧硬编码 92/74/66 是屏幕 px，换算回版图只有
 * 209/168/150px，和印刷文字块几乎同宽 → 实机上算子像是被格里的文字卡住。
 * 工事按视觉层级取 0.8 / 0.7 系数，仍由同一 1:1 基准派生，不额外猜数值。 */
/* 2026-11-16 · H39：用户「算子应该再大一些，到格子的大小」。实测满洲格印刷高亮区
 * ≈290×320 版图 px，原 250 只有格子的 86% → 提到 290（1:1 换算，屏幕 290*0.44≈128px）。
 * 工事仍按 0.8 / 0.7 系数派生，不另编数值。 */
const UNIT_SRC_PX = 290
const PIECE_PX = Math.round(UNIT_SRC_PX * SCALE)
const FORT_PX = Math.round(UNIT_SRC_PX * SCALE * 0.8)
const SMALL_FORT_PX = Math.round(UNIT_SRC_PX * SCALE * 0.7)

function isWM() {
	if (curScenario && String(curScenario).indexOf(SCENARIO) === 0) return true
	const v = window.view
	return !!(v && String(v.scenario || "").indexOf(SCENARIO) === 0)
}
function inReplay() {
	try { return typeof window.inReplay === "function" ? !!window.inReplay() : false } catch (e) { return false }
}
function toMap(x, y) { return { x: Math.round(x * SCALE), y: Math.round(OFFSET_Y + y * SCALE) } }
function setDocTitle(txt) {
	try { document.title = txt; if (typeof window.game_title !== "undefined") window.game_title = txt } catch (e) { }
}

/* ---------------- 版图层（底图 + 印刷框提示 + 算子 + 标记） ---------------- */
function buildBoard() {
	const map = $("map")
	if (!map) return
	while (map.firstChild) map.removeChild(map.firstChild)
	document.body.classList.remove("sd", "fj", "os")
	document.documentElement.classList.remove("fjpre", "ospre")
	document.body.classList.add("wmte")
	/* #map 上的 SD 底图（body.sd #map）会在窄屏/整屏适配时被平台重新挂上；
	 * 用内联样式钉死为纯色底板，避免露出苏维埃版图（实测手机端会漏出）。 */
	map.style.backgroundImage = "none"
	map.style.backgroundColor = "var(--board-bg)"

	boardLayer = document.createElement("div")
	boardLayer.id = "wmteboard"
	boardLayer.style.backgroundImage = "url(" + img((D.BOARD && D.BOARD.img) || "art/wmte/board.jpg") + ")"
	boardLayer.style.top = OFFSET_Y + "px"
	boardLayer.style.width = Math.round((D.BOARD && D.BOARD.w ? D.BOARD.w : 7500) * SCALE) + "px"
	boardLayer.style.height = Math.round((D.BOARD && D.BOARD.h ? D.BOARD.h : 4852) * SCALE) + "px"
	map.appendChild(boardLayer)

	cellLayer = document.createElement("div")
	cellLayer.id = "wmtecells"
	map.appendChild(cellLayer)

	pieceLayer = document.createElement("div")
	pieceLayer.id = "wmtepieces"
	map.appendChild(pieceLayer)

	markerLayer = document.createElement("div")
	markerLayer.id = "wmtemarkers"
	map.appendChild(markerLayer)

	/* 区域格提示：默认只在 hover/title 里给，不画整片虚线框（A2 规范：不给算子自绘描边） */
	const fronts = (D.BOARD && D.BOARD.fronts) || {}
	if (!window.__wmteNoCells) Object.keys(fronts).forEach(function (k) {
		if (k === "japan") return
		;(fronts[k].cells || []).forEach(function (c) {
			const p = toMap(c.x, c.y)
			const d = document.createElement("div")
			d.className = "w-cell" + (c.coordStatus === "estimated" ? " est" : "")
			d.style.left = (p.x - PIECE_PX / 2) + "px"
			d.style.top = (p.y - PIECE_PX / 2) + "px"
			d.dataset.front = k
			d.title = fronts[k].zh + " 第 " + c.pos + " 格 " + (c.zh || c.en) +
				"（" + (c.island ? "圆形岛屿区域" : "方形领土区域") + " · 框型 " + (c.frame || "-") + "）" +
				(c.coordStatus === "estimated" ? " · 位置供参考" : " · 实测")
			cellLayer.appendChild(d)
		})
	})
	built = true
}

/* ---------------- 算子 / 标记 ---------------- */
function el(cls, css) {
	const d = document.createElement("div")
	if (cls) d.className = cls
	if (css) d.style.cssText = css
	return d
}
function piece(cx, cy, size, src, title, cls) {
	const p = toMap(cx, cy)
	const d = el("w-piece" + (cls ? " " + cls : ""))
	d.style.left = (p.x - size / 2) + "px"
	d.style.top = (p.y - size / 2) + "px"
	d.style.width = size + "px"
	d.style.height = size + "px"
	if (src) {
		const im = document.createElement("img")
		im.src = img(src)
		im.alt = ""
		d.appendChild(im)
	}
	d.title = title || ""
	return d
}
function chip(cx, cy, text, cls, title) {
	const p = toMap(cx, cy)
	const d = el("w-chip" + (cls ? " " + cls : ""))
	d.style.left = p.x + "px"
	d.style.top = p.y + "px"
	d.textContent = text
	d.title = title || text
	return d
}

const FORT_IMG = {
	"homeland:fort": "art/wmte/units/homeland-fort-3.jpg",
	"homeland:invasion": "art/wmte/units/invasion-prep-4.jpg",
	"homeland:ii": "art/wmte/units/imperial-intervention-3.jpg",
	"island:map": "art/wmte/units/island-fort-2.jpg",
	"solomons:map": "art/wmte/units/solomons-fort-3.jpg",
	"burma_malaya:map": "art/wmte/units/burma-malaya-fort-3.png",
}

function renderPieces(v) {
	if (!pieceLayer) return
	if (markerLayer) markerLayer.innerHTML = ""
	/* 所有算子/标记先攒进 fragment，最后一次性替换 —— 逐个 appendChild 会触发平台
	 * 对 #map 子节点的观察回调（实测会拖到主线程卡死），批量替换只产生一次变更。 */
	const frag = document.createDocumentFragment()
	const pieceLayer0 = pieceLayer
	pieceLayer = frag

	/* 1) 五条盟军战线（被击出的不在版图，进侧栏「未使用」） */
	;(v.fronts || []).forEach(function (f) {
		if (!f.inPlay || f.knocked) return
		const cx = f.cell ? f.cell.x : (v.mapBox.home || {}).x
		const cy = f.cell ? f.cell.y : (v.mapBox.home || {}).y
		if (cx == null) return
		const n = piece(cx, cy, PIECE_PX, f.icon,
			f.zh + "（BV" + f.bv + "）· 第 " + f.pos + " 格 " + (f.cell ? (f.cell.zh || f.cell.en) : "日本本岛") +
			(f.rotated ? " · 本回合已击退（旋转）" : "") +
			(f.frameDrm ? " · 设防区域 " + f.frameDrm + "DRM" : ""), f.rotated ? "rot" : "")
		if (f.rotated) n.style.transform = "rotate(90deg)"
		const bv = document.createElement("span")
		bv.className = "w-bv"
		bv.textContent = "BV" + f.bv
		n.appendChild(bv)
		const ps = document.createElement("span")
		ps.className = "w-pos"
		ps.textContent = String(f.pos)
		n.appendChild(ps)
		n.addEventListener("click", function () { openFront(f.id) })
		pieceLayer.appendChild(n)

		/* 卡面 DRM / 石油生产 +1 / 神风支援 挂起 全部显形 */
		let drm = (v.drm.front[f.id] || 0) + (v.drm.all || 0)
		if (v.drmOil && v.drmOil.front === f.id) drm += 1
		if (v.kamiSupport === f.id) drm += 1
		if (drm) pieceLayer.appendChild(chip(cx + 70, cy - 60, (drm > 0 ? "+" : "") + drm, "drm",
			"本回合攻击该战线的 DRM 合计 " + drm + "（[8.2.4]）"))
	})

	/* 2) 防御工事（本土要塞恒在版图；岛屿/所罗门在可用格或已放置） */
	const fu = v.fortUnits || {}
	const home = v.mapBox.home || {}
	const hf = fu.homeland
	if (hf && hf.state === "map") {
		const srcKey = hf.face === "invasion" ? "homeland:invasion"
			: (v.flags && v.flags.imperialIntervention ? "homeland:ii" : "homeland:fort")
		pieceLayer.appendChild(piece(home.x, home.y + 46, FORT_PX, FORT_IMG[srcKey],
			"本土要塞[" + (v.forts.homeland || 3) + "] " +
			(hf.face === "invasion" ? "入侵准备面（不阻挡挺进、禁万岁突击）" : "要塞面（挺进需掷骰 > BV）") +
			" [6.4]/[9.4]", "fort"))
	}
	;["island", "solomons", "burma_malaya"].forEach(function (u) {
		const st = fu[u]
		if (!st) return
		const fimg = FORT_IMG[u + ":map"]
		const zh = u === "island" ? "岛屿防御工事[2]" : u === "solomons" ? "Solomons 防御工事[3]" : "缅甸/马来亚防御工事[3]"
		if (st.state === "box" && v.mapBox.fort) {
			const b = v.mapBox.fort
			const offX = u === "island" ? -34 : u === "solomons" ? 34 : 0
			const offY = u === "burma_malaya" ? 46 : 0
			pieceLayer.appendChild(piece(b.x + offX, b.y + offY, SMALL_FORT_PX, fimg,
				zh + " · 可用格（可筑垒）" + (u === "burma_malaya" ? " [12.5]" : " [8.4.2]"), "fort"))
		} else if (st.state === "map") {
			const c = cellCenter(v, st.front, st.pos)
			if (c) pieceLayer.appendChild(piece(c.x, c.y - 40, SMALL_FORT_PX, fimg,
				zh + " 已放置于 " + (c.zh || "") +
				(u === "burma_malaya" ? "（[12.5] 阻碍挺进；[8.4.5] 与盟军同区时永久移出游戏）" : "（[6.4] 阻碍挺进；[9.2] 与盟军同区时回收）"), "fort"))
		}
	})

	/* 3) 资源轨道标记（数字由轨道印刷格读，标记只做定位块，不用固定值贴图） */
	const rt = v.resourceTracks || {}
	;["army", "prestige", "oil"].forEach(function (k) {
		const cells = (rt[k] || {}).cells || []
		const pos = v.resources[k]
		const c = cells.filter(function (x) { return x.pos === pos })[0]
		if (!c) return
		const face = (k === "oil" && !v.oilFlowing) ? "oil" : (k === "army" ? "army" : k)
		const label = (k === "oil" && !v.oilFlowing) ? "无油" : String(pos)
		pieceLayer.appendChild(chip(c.x, c.y, label, "res " + face,
			(k === "oil" ? "石油" : k === "army" ? "陆-海军" : "威望") + " = " + pos +
			(k === "oil" && !v.oilFlowing ? "（No Oil Rolls 面：ABDA 未到 Java 前不能获取石油 [8.5.2]）" : "") +
			(k === "army" && (v.withdraw.placed || []).length ? "（撤退标记占用 " + v.withdraw.placed.length + " 格 [8.6.1]）" : "")))
	});
	/* 撤退标记占掉的陆-海军格
	 * 前导分号必需：上一行以 } 结尾时 ASI 不会插入分号，两段会被连成
	 * ["army","prestige","oil"].forEach(cb1)(...).forEach(cb2)，
	 * forEach 返回 undefined 被当函数调用 → 整局渲染抛 TypeError、无法游戏。 */
	;(v.withdraw.placed || []).forEach(function (slot) {
		const c = ((rt.army || {}).cells || []).filter(function (x) { return x.pos === slot })[0]
		if (!c) return
		pieceLayer.appendChild(chip(c.x, c.y - 34, "×" + slot, "wd",
			"撤退标记：陆-海军第 " + slot + " 格永久停用 [8.6.1]"))
	})

	/* 4) 美国潜艇（单槽，[8.5.3] 1/2 档由标记面表示） */
	if (v.mapBox.subs) {
		const b = v.mapBox.subs
		pieceLayer.appendChild(chip(b.x, b.y, "-" + (v.resources.us_subs || 0), "subs",
			"美国潜艇 " + (v.resources.us_subs || 0) + " 档：石油资源掷骰 " + (-(v.resources.us_subs || 0)) + "DRM [8.5.3]"))
	}

	/* 5) 神风标记（可用格，最多 3 枚） */
	if (v.mapBox.kamikaze) {
		const b = v.mapBox.kamikaze
		for (let i = 0; i < (v.kamikaze.available || 0); i++) {
			const p = toMap(b.x0 + 160 + i * 180, b.y0 + 250)
			const d = el("w-kami")
			d.style.left = p.x + "px"
			d.style.top = p.y + "px"
			d.textContent = "神风"
			d.title = "神风攻击标记（每回合最多用 1 个，免行动点/免资源 [10.0]）"
			pieceLayer.appendChild(d)
		}
	}
	pieceLayer = pieceLayer0
	pieceLayer.innerHTML = ""
	pieceLayer.appendChild(frag)
}
function cellCenter(v, id, pos) {
	if (pos === 0) return v.mapBox.home
	const f = (v.fronts || []).filter(function (x) { return x.id === id })[0]
	if (f && f.cell && f.pos === pos) return f.cell
	const t = (D.BOARD.fronts || {})[(id === "soviet" ? "china" : id)]
	const c = ((t && t.cells) || []).filter(function (x) { return x.pos === pos })[0]
	return c || null
}

/* ---------------- 顶栏工具条 ---------------- */
const TOOLS = [
	{ id: "wbAtk", zh: "攻击", verb: "attack", pri: 1, cost: "1 行动", tip: "花 1 行动：掷骰 + DRM > 目标 BV → 后退一格并旋转 [8.2]" },
	{ id: "wbKO", zh: "击出", verb: "knockout", pri: 1, cost: "2 行动+1 石油+≥1 陆-海军", tip: "对轨道最高格前线：2 行动 + 1 石油 + ≥1 陆-海军，成功 +1 威望 [8.2.3]" },
	{ id: "wbFort", zh: "筑垒", verb: "fortify", pri: 1, cost: "1 行动", tip: "花 1 行动：可用防御工事放进日本控制的岛屿区，掷骰 > 工事 BV [8.4.2]" },
	{ id: "wbGain", zh: "资源", verb: "gain", pri: 1, cost: "1 行动", tip: "花 1 行动：掷骰 > 当前格号 → +1 该资源 [8.5]" },
	{ id: "wbBattle", zh: "战斗表", verb: "battle", pri: 1, cost: "1 行动 或 1 神风标记", tip: "带「见战斗表」的卡：掷 1d6 取 1-2/3-4/5-6 档并自动结算（花 1 行动点或 1 枚神风标记）[8.3]" },
	{ id: "wbDrm", zh: "± DRM", verb: "drm", pri: 1, tip: "按卡面「-2…+2DRM 对某战线/资源」手动登记；【9.2】管理阶段自动收回 [8.2.4]" },
	/* 0.11.3 移除「➜ 挺进 / ➜ 撤退」两个手动补正按钮：[6.0]/[6.2]/[6.3] 的部队移动
	 * 只由卡牌事件或战斗结果触发，玩家没有自由挪战线的行动；卡面移动已由 autoMoves()
	 * 自动执行。规则层 action case 仍保留（供未来卡面未识别补正），但 view.actions
	 * 默认不再给这两个 verb，留着按钮只会是永久灰色、还容易被当成可以随便挪。 */
	{ id: "wbKamiA", zh: "✈ 神风攻击", verb: "kamikaze_attack", tip: "免费：对岛屿区未旋转前线掷骰，仅原始 6 成功 [8.2.6]" },
	{ id: "wbKamiS", zh: "✈ 神风支援", verb: "kamikaze_support", tip: "免费：下一次对岛屿区攻击 +1DRM [10.3]" },
	{ id: "wbBanzai", zh: "⚑ 万岁突击", verb: "banzai", tip: "指令阶段第一个行动：对进入日本本岛的前线掷骰，仅原始 6 成功 [8.2.6]" },
	{ id: "wbWd", zh: "⇤ 撤军", verb: "withdraw", cost: "1 行动", tip: "1 行动：放最高号撤退标记 → 自动 +1 陆-海军；中国挺进的回合禁用 [8.6]" },
]
/* 会话 3 · 五槽契约（基准 os-play.js）：#actionbar 只放本帧合法动作、
 * #infobar 只放 KPI、#topbar 放低频工具钮、#stagebar 放静态「下一阶段」；
 * 文档 / 说明 / 牌表 / 局面 全部收进齿轮菜单。 */
const WMTE_TOPTOOLS = [
	{ act: "card", label: "当前卡", short: "卡", tip: "查看当前事件卡（中文效果 + 命令）" },
	{ act: "undo", label: "撤销", short: "撤销", tip: "撤销上一步（整状态快照，含掷骰随机数）" },
]
function applyToolLabels() {
	/* 与 os-play.js 同款：≤1280 宽时切短标签，避免 #infobar 被挤到静默裁切。 */
	const narrow = window.innerWidth <= 1280
	WMTE_TOPTOOLS.forEach(function (t) {
		const n = document.querySelector('#topbar button[data-act="' + t.act + '"]')
		if (n) n.textContent = narrow ? t.short : t.label
	})
}
function openDoc(file) { window.open(docBase() + file, "_blank") }
/* 牌表总览（会话 3）：数据只取 D.CARDS，按卡面印刷号排序，不新增数据源。 */
/* 2026-11-16 · H37/H40 补：用户要「随时能看到战斗表」。数据源 = wmte-data.js CHART.battles
 * （9 张，含各档英文原文），只读呈现，不改规则、不掷骰；实际掷骰仍走顶栏「⚔ 战斗表」。 */
function openBattleCharts() {
	const B = (D.CHART || {}).battles || {}
	const keys = Object.keys(B)
	let html = "<p class='w-dim'>共 <b>" + keys.length + "</b> 张「见战斗表」卡。掷 1d6 按 1-2 / 3-4 / 5-6 取档；" +
		"无 DRM、不可重掷，消耗 1 行动或 1 枚神风标记 [8.3]。掷骰入口是顶栏「⚔ 战斗表」——仅在对应卡已打出且本卡未结算时可用。</p>"
	html += "<table class='wmte-decktable'><thead><tr><th>卡号</th><th>战斗表</th><th>消耗</th><th>1-2</th><th>3-4</th><th>5-6</th></tr></thead><tbody>"
	keys.sort(function (a, b) { return Number(B[a].card) - Number(B[b].card) }).forEach(function (k) {
		const b = B[k], r = b.rolls || {}
		html += "<tr><td>" + esc(b.card || "—") + "</td><td><b>" + esc(b.zh || b.en || k) +
			"</b><br><span class='w-dim'>" + esc(b.en || "") + "</span></td><td>" +
			esc(typeof b.ap === "number" ? b.ap + " 行动点" : "—") +
			"</td><td>" + esc(r["1-2"] || "—") + "</td><td>" + esc(r["3-4"] || "—") +
			"</td><td>" + esc(r["5-6"] || "—") + "</td></tr>"
	})
	html += "</tbody></table>"
	openInfo("战斗表总览 [8.3]", html)
}

/* 2026-11-16 · H36：原来是一张纯文字表，用户「卡牌都是文本没有图案，仿照 HE 重新制作布局」。
 * 改为 HE 同款「卡牌样式」网格：卡面缩略图 + 卡号角标 + 卡名 / 时段 / 命令 / 效果摘要。
 * 数据仍只取 D.CARDS（不新增数据源），卡图走 art/wmte/cards/NN.jpg（既有素材）。 */
function openDeckTable() {
	const cards = (D.CARDS || []).slice().sort(function (a, b) {
		return Number(a.printed_card_no) - Number(b.printed_card_no)
	})
	const ep = { early: "早期", mid: "中期", late: "晚期" }
	let html = "<p class='w-dim'>共 <b>" + cards.length +
		"</b> 张事件卡，按卡面印刷号排序；点卡面可看大图，效果以卡面英文原文为准。</p>"
	html += "<div class='wmte-deckgrid'>"
	cards.forEach(function (c) {
		const eff = String(c.effect_text || "").replace(/\s+/g, " ").trim()
		const nm = c.title_zh || c.title || "—"
		html += "<div class='wmte-mini' title='#" + esc(c.printed_card_no || c.no) + " " + esc(nm) +
			"&#10;命令：" + esc(c.command_text || "—") + "&#10;效果：" + esc(eff) + "'>" +
			"<span class='wmte-mn'>" + esc(c.printed_card_no || c.no) + "</span>" +
			"<div class='wmte-mpic'>" + (c.img ? "<img src='" + esc(img(c.img)) + "' alt=''>" : "") + "</div>" +
			"<div class='wmte-mt'>" + esc(nm) + "</div>" +
			"<div class='wmte-mb'>" + wcRows(c, false) +
			"<div class='wc-eff1' title='" + esc(eff) + "'>" + esc(eff.length > 80 ? eff.slice(0, 80) + "…" : eff) + "</div>" +
			"</div>" +
			"<div class='wmte-mf'><span>" + esc(ep[c.epoch] || c.epoch || "—") +
			"</span><span>AP " + esc(c.ap != null ? c.ap : "—") + "</span></div>" +
			"</div>"
	})
	html += "</div><p class='w-dim'>卡名与效果文本以实体卡为准；本网格为卡面版式复刻（缩略图非高清扫描）。</p>"
	openInfo("牌表总览 · " + cards.length + " 张", html)
}
function buildWMTEMenu() {
	const menu = document.querySelector("#toolbar details menu")
	if (!menu) return
	/* 本剧本不跑 PREV.init：菜单里只有平台项。这里隐藏模块追加项、只追加本剧本项。 */
	Array.prototype.slice.call(menu.children).forEach(function (li) {
		if (li.dataset && li.dataset.wmte) return
		if (li.dataset && li.dataset.act) li.style.display = "none"
		else if (li.classList && (li.classList.contains("title") || li.classList.contains("separator"))) li.style.display = "none"
	})
	if (menu.querySelector('[data-wmte="wmtetitle"]')) return
	const t = document.createElement("li")
	t.className = "title"; t.dataset.wmte = "wmtetitle"; t.textContent = "我们必须禀报天皇 · 说明"
	menu.appendChild(t)
	;[["简易流程（10 分钟上手）", function () { openDoc("wmte-quickstart-zh.html") }],
		["中文规则", function () { openDoc("wmte-rules-zh.html") }],
		["规则书原件（中文 PDF）", function () { openDoc("wmte-rules-original.pdf") }],
		["辅助卡（Play Aid）", function () { openDoc("wmte-aide-zh.html") }],
		["本作说明", function () { openHelp() }],
		["牌表总览（60 张）", function () { openDeckTable() }],
		["⚔ 战斗表（掷骰结算 [8.3]）", function () {
			/* H37/H40：齿轮菜单补战斗表入口，复用顶栏 ⚔ 战斗表的 onTool("battle")；
			 * 当前没有可掷的战斗卡时给一句说明，避免点了没反应。 */
			if (!A("battle")) {
				openInfo("战斗表 [8.3]", "<p>当前没有可结算的「见战斗表」卡；翻到带「见战斗表」的事件卡后再点此项掷 1d6 取 1-2 / 3-4 / 5-6 档。</p>")
				return
			}
			onTool("battle")
		}],
		/* 2026-11-16 · H37/H40：随时可查的只读战斗表总览（9 张），与掷骰入口互补。 */
		["战斗表总览（9 张）", function () { openBattleCharts() }],
		["局面摘要", function () { openSummary() }],
		["当前事件卡", function () { openCard() }]].forEach(function (it, i) {
			const li = document.createElement("li")
			li.className = "menu_item"; li.dataset.wmte = "wmte" + i; li.textContent = it[0]
			li.addEventListener("click", function () { it[1]() })
			menu.appendChild(li)
		})
}
function buildTools() {
	const bar = $("actionbar"), info = $("infobar"), top = $("topbar")
	if (bar && !bar.dataset.wmteBuilt) {
		bar.dataset.wmteBuilt = "1"
		bar.innerHTML = ""
		const wrap = document.createElement("div")
		wrap.id = "wmtetools"
		bar.appendChild(wrap)
		const more = document.createElement("button")
		more.type = "button"; more.id = "wbMore"; more.className = "ghost w-btn"
		more.textContent = "⋯ 更多"; more.title = "其余行动（手机端窄屏时收纳到这里）"
		more.addEventListener("click", openMore)
		wrap.appendChild(more)
		wrap.addEventListener("click", function (ev) {
			const n = ev.target && ev.target.closest ? ev.target.closest("button[data-act]") : null
			if (n) onTool(n.dataset.act, n.title)
		})
	}
	if (info && !info.dataset.wmteBuilt) {
		info.dataset.wmteBuilt = "1"
		info.innerHTML = ""
		const kpi = document.createElement("div")
		kpi.id = "wmteinfo"
		info.appendChild(kpi)
	}
	if (top && !top.dataset.wmteBuilt) {
		top.dataset.wmteBuilt = "1"
		top.innerHTML = ""
		WMTE_TOPTOOLS.forEach(function (t) {
			const n = document.createElement("button")
			n.type = "button"; n.dataset.act = t.act; n.textContent = t.label; n.title = t.tip
			top.appendChild(n)
		})
		top.addEventListener("click", function (ev) {
			const n = ev.target && ev.target.closest ? ev.target.closest("button[data-act]") : null
			if (!n) return
			if (n.dataset.act === "card") openView("card")
			else onTool(n.dataset.act)
		})
		applyToolLabels()
		if (!window.__wmteToolResize && typeof window.addEventListener === "function") {
			window.__wmteToolResize = 1
			window.addEventListener("resize", applyToolLabels)
		}
	}
	bindInfo()
	buildWMTEMenu()
	if (window.SOS_TIP) window.SOS_TIP.installMenu()

	/* 「下一阶段」是 play.html 的静态按钮；本剧本不跑 play.js 的 init，故自行绑定 */
	const np = $("nextphase")
	if (np && !np.dataset.bound && !np.dataset.wmteBound) {   /* H14：平台链已绑定则不重复绑 */
		np.dataset.wmteBound = "1"
		np.addEventListener("click", function () {
			if (np.disabled) return
			if (np.dataset.act === "resolve") return
			send("next_phase")
		})
	}
}
function onTool(verb, tip) {
	const v = window.view
	if (!v) return
	if (verb === "undo") { if (can("undo")) send("undo"); return }
	if (verb === "withdraw") { if (can("withdraw")) send("withdraw"); return }
	if (verb === "battle") {
		const a = A("battle")
		if (!a) return
		if (Array.isArray(a) && a.length > 1) {
			const left = ((window.view || {}).kamikaze || {}).available || 0
			openInfo("战斗表支付 [8.3]", '<div class="w-chooser"><p>掷 1d6 取档后按英文原文自动结算（无 DRM、不可重掷）。请选择支付方式。</p>' +
				'<button type="button" class="w-opt" data-verb="battle" data-arg="ap">花 1 行动点</button>' +
				'<button type="button" class="w-opt" data-verb="battle" data-arg="kami">消耗 1 枚神风标记（剩 ' + left + ' 枚）</button></div>')
			return
		}
		send("battle", Array.isArray(a) ? a[0] : "ap")
		return
	}
	const list = A(verb)
	if (!list && list !== 1) return
	const meta = {
		attack: { t: "攻击 [8.2]", h: "掷骰 + DRM：> 目标 BV 则后退一格并旋转（本回合不能再打）；原始 1 必败 / 6 必胜" },
		knockout: { t: "击出攻击 [8.2.3]", h: "2 行动 + 1 石油：把轨道最高格的前线移出游戏；3 个即军事胜利" },
		fortify: { t: "强化 [8.4.2]", h: "掷骰 > 防御工事 BV 才能放置；只能放日本控制的岛屿区（无敌军）" },
		gain: { t: "资源行动 [8.5]", h: "掷骰 > 当前格号 → +1；石油需 ABDA 已到 Java [8.5.2]" },
		advance: { t: "挺进 [6.0]", h: "按当前事件卡单位区自动执行；0.11.3 起玩家不能自行挺进（手动补正已停用）" },
		retreat: { t: "撤退 [8.2.2]", h: "按卡牌 / 战斗结果自动执行；已在最高格转免费击出（原始 5/6 成功，每回合限一次且 ABDA 不适用）" },
		kamikaze_attack: { t: "神风攻击 [8.2.6]", h: "免费、无 DRM、不可重掷；仅原始 6 成功；每回合限 1 个标记" },
		kamikaze_support: { t: "神风支援 [10.3]", h: "对岛屿区的下一次攻击 +1DRM；标记会被消耗" },
		banzai: { t: "万岁突击 [8.2.6]", h: "指令阶段的第一个行动；仅原始 6 成功；入侵准备面时禁用" },
	}
	const m = meta[verb] || { t: verb, h: tip || "" }
	openChooser(m.t, list, m.h, verb)
}
function openMore() {
	const v = window.view
	if (!v) return
	const rows = TOOLS.filter(function (b) { return !b.pri }).map(function (b) {
		const a = A(b.verb)
		const on = !!a
		return '<button type="button" class="w-opt" data-verb="' + esc(b.verb) + '"' + (on ? "" : " disabled") +
			' title="' + esc(b.tip) + '">' + esc(b.zh) + (b.cost ? SOS_costBadge(" " + b.cost) : "") + "</button>"
	}).join("")
	/* 会话 3：查看类项已全部收进齿轮菜单，「更多」只收纳本帧非高频动作。 */
	openInfo("更多行动", '<div class="w-chooser"><p>' + esc(v.phaseZh) + " · 行动点 " + v.ap + "/" + v.apTotal + "</p>" + rows + "</div>")
}
let lastActSig = ""
function renderTools(v) {
	if (!$("actionbar") || !$("actionbar").dataset.wmteBuilt) buildTools()
	/* 动作条：只放本帧合法动作；集合变化才重建，避免每帧重绑 */
	const wrap = $("wmtetools")
	if (wrap) {
		const list = TOOLS.filter(function (b) {
			const a = A(b.verb)
			return Array.isArray(a) ? a.length > 0 : !!a
		})
		const sig = list.map(function (b) { return b.verb }).join(",") + "|" + v.phase + "|" + v.ap
		if (sig !== lastActSig) {
			lastActSig = sig
			Array.prototype.slice.call(wrap.querySelectorAll("button[data-act]")).forEach(function (n) {
				if (n.parentNode) n.parentNode.removeChild(n)
			})
			const more = $("wbMore")
			list.forEach(function (b) {
				const n = document.createElement("button")
				n.type = "button"; n.id = b.id; n.className = "ghost w-btn"
				n.dataset.act = b.verb; n.dataset.pri = b.pri ? "1" : "0"
				n.textContent = b.zh; n.title = b.tip
				if (b.cost) {
					const cs = document.createElement("span")
					cs.className = "sos-cost"; cs.textContent = " " + b.cost
					n.appendChild(cs)
				}
				if (more) wrap.insertBefore(n, more)
				else wrap.appendChild(n)
			})
		}
	}
	const top = $("topbar")
	if (top) {
		const u = top.querySelector('button[data-act="undo"]')
		if (u) u.disabled = !can("undo")
	}
	const i = $("wmteinfo")
	if (i) {
		const c = v.card
		i.innerHTML =
			'<span class="w-k">回合</span><b>' + v.turn + "</b>" +
			'<span class="w-k">行动</span><b>' + v.ap + "/" + v.apTotal + "</b>" +
			'<span class="w-k">卡</span><b>#' + (c ? c.printed_card_no : "—") + " " + esc(c ? c.title : "—") + "</b>" +
			'<span class="w-k">牌堆</span><b>' + v.deck.remaining + " 张</b>"
	}
	if ($("nextphase")) {
		const np = $("nextphase")
		np.disabled = !can("next_phase")
		np.textContent = v.phase === "admin" ? "结束回合" : "下一阶段"
		const nx = { headline: "军事行动", military: "资源", resource: "指令", command: "管理", admin: "下一回合" }
		np.title = "推进到" + (nx[v.phase] || "下一阶段")
	}
	/* 侧栏 */
	if ($("roles")) {
		$("roles").innerHTML = '<div class="w-role"><b>日本</b><span>单人 · 帝国存亡</span></div>'
	}
	if ($("turn_info")) {
		const res = v.resources
		const una = []
		;(v.fronts || []).forEach(function (f) { if (f.knocked) una.push(f.zh + "（击出）") })
		const fu = v.fortUnits || {}
		;["island", "solomons", "burma_malaya"].forEach(function (u) {
			const st = fu[u] || {}
			if (st.state === "out" || st.state === "oil") una.push((u === "island" ? "岛屿工事" : u === "solomons" ? "Solomons 工事" : "缅甸/马来亚工事") + "（未启用）")
		})
		$("turn_info").innerHTML =
			'<div class="w-ti">' +
			'<div class="w-ti-h">第 ' + v.turn + " 回合 · " + esc(v.phaseZh) + "</div>" +
			'<div class="w-ti-r"><span>陆-海军</span><b>' + res.army + "</b></div>" +
			'<div class="w-ti-r"><span>威望</span><b>' + res.prestige + "</b></div>" +
			'<div class="w-ti-r"><span>石油</span><b>' + res.oil + (v.oilFlowing ? "" : "（未流动）") + "</b></div>" +
			'<div class="w-ti-r"><span>美国潜艇</span><b>-' + res.us_subs + " DRM</b></div>" +
			'<div class="w-ti-r"><span>神风</span><b>' + v.kamikaze.available + " / 3</b></div>" +
			'<div class="w-ti-r"><span>撤退标记</span><b>' + (v.withdraw.enabled ? v.withdraw.markers + " 枚可用" : "未开放") + "</b></div>" +
			'<div class="w-ti-r"><span>行动点</span><b>' + v.ap + " / " + v.apTotal + "</b></div>" +
			(una.length ? '<div class="w-ti-u">未使用格：' + esc(una.join("、")) + "</div>" : "") +
			"</div>"
	}
}

/* ---------------- 卡面条（指令阶段必须能读卡面文字，否则手动作业无从下手） ---------------- */
/* 2026-11-16 · 卡面重组：分区卡牌版式。数据只取既有字段，不臆造；chip 文案均来自卡面/规则层。 */
const WMTE_ZH = { nimitz:"尼米兹", macarthur:"麦克阿瑟", abda:"ABDA", british:"英国", china:"中国",
	soviet:"苏联", japan:"日军", prestige:"国威", army:"陆-海军", oil:"石油", all:"所有战线", other:"其他战线" }
function wName(k) { return WMTE_ZH[k] || k }
function wChip(txt, tone) {
	return "<span class='wc-chip" + (tone ? " wc-" + tone : "") + "'>" + esc(txt) + "</span>"
}
function wcRes(c) {
	if (c && c.res && typeof c.res === "object") {
		const map = { army:"陆-海军", prestige:"国威", oil:"石油" }
		const out = Object.keys(c.res).map(function (k) {
			const v = c.res[k]
			return wChip((map[k] || k) + (v >= 0 ? " +" : " ") + v, v >= 0 ? "plus" : "minus")
		}).join("")
		if (out) return out
	}
	const raw = String((c && c.res_text) || "")
	if (!raw || raw === "（无）") return "<span class='wc-none'>无</span>"
	return raw.split(/[，,]/).map(function (t) {
		t = t.trim()
		if (!t) return ""
		return wChip(t, /-\d/.test(t) ? "minus" : (/\+\d/.test(t) ? "plus" : ""))
	}).join("")
}
function wcDrm(c) {
	const list = (c && c.drm_effects) || []
	if (!list.length) {
		const raw = String((c && c.effect_text) || "")
		return raw && raw !== "（无）" ? "<span class='wc-raw'>" + esc(raw) + "</span>" : "<span class='wc-none'>无</span>"
	}
	return list.map(function (x) {
		const n = Number(x.n || 0)
		return wChip(wName(x.target) + " " + (n > 0 ? "+" : "") + n, n > 0 ? "plus" : "minus")
	}).join("")
}
function wcMove(c) {
	const m = c && c.moves
	if (!m) return "<span class='wc-none'>无（卡面单位区为空）</span>"
	if (m.choose_one) return wChip("选 1 条战线挺进（军事阶段弹选项）")
	if (m.all_advance_roll) return wChip("所有战线挺进 · 掷骰决定哪条不前进")
	const ad = (m.advance || []).map(function (k) { return wName(k) })
	const rt = (m.retreat || []).map(function (k) { return wName(k) })
	if (!ad.length && !rt.length) return "<span class='wc-none'>无</span>"
	return ad.map(function (k) { return wChip("挺进 " + k, "move") }).join("") +
		rt.map(function (k) { return wChip("撤退 " + k, "move") }).join("")
}
function wcRows(c, full) {
	let h = "<div class='wc-row'><span class='wc-k'>命令</span>" +
		wChip(String((c && c.command_text) || "—"), "cmd") +
		((c && c.ap != null) ? wChip(c.ap + " 行动点", "cmd") : "") + "</div>"
	h += "<div class='wc-row'><span class='wc-k'>资源</span>" + wcRes(c) + "</div>"
	h += "<div class='wc-row'><span class='wc-k'>DRM</span>" + wcDrm(c) + "</div>"
	h += "<div class='wc-row'><span class='wc-k'>挺进</span>" + wcMove(c) + "</div>"
	if (full && c && c.effect_text) h += "<div class='wc-row wc-eff'><span class='wc-k'>效果原文</span>" + esc(c.effect_text) + "</div>"
	return h
}
function wcFace(c, full) {
	if (!c) return ""
	const no = c.printed_card_no || c.no || "—"
	const nm = c.title || c.title_zh || "—"
	const ep = { early:"早期战争", mid:"中期战争", late:"晚期战争" }[c.epoch] || ""
	return "<div class='wc-face'>" +
		"<div class='wc-rail'><b class='wc-no'>" + esc(no) + "</b>" +
		"<span class='wc-vert'>" + esc(nm) + "</span></div>" +
		"<div class='wc-body'><div class='wc-head'>" +
		(ep ? "<span class='wc-epoch'>" + esc(ep) + "</span>" : "") +
		"<span class='wc-title'>" + esc(nm) + "</span></div>" +
		wcRows(c, full) + "</div></div>"
}
function battleRows(c) {
	if (!c || !c.chart_ref || c.chart_ref === "pending") return ""
	const b = ((D.CHART || {}).battles || {})[c.chart_ref]
	if (!b) return ""
	return '<div class="w-chart"><b>⚔ ' + esc(b.zh || b.en) + ' 战斗表 [8.3]</b>' +
		'<div><span>1-2</span>' + esc(b.rolls["1-2"]) + '</div>' +
		'<div><span>3-4</span>' + esc(b.rolls["3-4"]) + '</div>' +
		'<div><span>5-6</span>' + esc(b.rolls["5-6"]) + '</div>' +
		'<em>掷骰取档后自动结算</em></div>'
}
function renderCardBar(v) {
	const c = v.card
	let bar = $("wmtecardbar")
	const main = document.querySelector("main")
	if (!c || !main) { if (bar) bar.remove(); return }
	if (!bar) {
		bar = document.createElement("div")
		bar.id = "wmtecardbar"
		main.appendChild(bar)
		bar.addEventListener("click", function (ev) {
			const t = ev.target
			if (t && t.id === "wcbToggle") {
				bar.classList.toggle("mini")
				if (bar.classList.contains("mini")) bar.dataset.userMini = "1"
				return
			}
			if (t && t.id === "wcbCard") { openView("card"); return }
		})
	}
	if (!bar.dataset.initMini) {
		bar.dataset.initMini = "1"
		if (window.matchMedia && window.matchMedia("(max-width:820px)").matches) bar.classList.add("mini")
	}
	if (bar.classList.contains("mini") && !bar.dataset.userMini) bar.classList.add("mini")
	const head = "#" + c.printed_card_no + " " + c.title +
		"（" + ({ early: "早期", mid: "中期", late: "晚期" })[c.epoch] + " · " + (c.ap == null ? c.command_text : c.ap + " 行动点") + "）"
	bar.innerHTML =
		'<div class="wcb-h"><button type="button" id="wcbToggle" class="w-x" title="收起/展开">▾</button>' +
		'<button type="button" id="wcbCard" class="w-link">' + esc(head) + "</button></div>" +
		'<div class="wcb-b">' +
		wcRows(c, false) +
		(c.res_pending ? '<div class="w-warn">资源行卡面未识别，请按实体卡手动结算</div>' : "") +
		(c.chart_ref === "pending" ? '<div class="w-warn">见战斗表：本版请按实体卡手动结算</div>' : "") +
		battleRows(c) +
		"</div>"
}

/* ---------------- 弹窗 / 待决 / 终局 ---------------- */
function openInfo(title, html) {
	const box = $("infoview")
	if (!box) return
	if (box.classList.contains("compact")) box.classList.remove("compact", "wide")
	box.querySelector("h3").textContent = title
	box.querySelector(".ibody").innerHTML = html
	box.hidden = false
}
function bindInfo() {
	const box = $("infoview")
	if (!box || box.dataset.wmteBound) return
	box.dataset.wmteBound = "1"
	box.addEventListener("click", function (ev) {
		const t = ev.target
		if (t && t.classList && t.classList.contains("w-opt")) {
			if (t.dataset.view) { box.hidden = true; openView(t.dataset.view); return }
			const verb = t.dataset.verb, arg = t.dataset.arg
			box.hidden = true
			if (arg === undefined) { if (can(verb)) send(verb) }
			else if (can(verb, arg)) send(verb, arg)
			return
		}
		if (t && (t.id === "infoclose" || t === box)) box.hidden = true
	})
	const c = $("infoclose")
	if (c) c.addEventListener("click", function () { box.hidden = true })
}
function openChooser(title, list, hint, verb) {
	if (!Array.isArray(list) || !list.length) {
		openInfo(title, '<div class="w-chooser"><p>' + esc(hint) + '</p><p class="w-warn">当前没有可选项。</p></div>')
		return
	}
	openInfo(title, '<div class="w-chooser"><p>' + esc(hint) + "</p>" +
		list.map(function (k) {
			return '<button type="button" class="w-opt" data-verb="' + esc(verb) + '" data-arg="' + esc(k) + '">' +
				esc(labelOf(verb, k)) + "</button>"
		}).join("") + "</div>")
}
function labelOf(verb, k) {
	const v = window.view || {}
	const f = (v.fronts || []).filter(function (x) { return x.id === k })[0]
	const fz = f ? f.zh + "（BV" + f.bv + " · 第 " + f.pos + " 格 " + (f.cell ? (f.cell.zh || f.cell.en) : "日本本岛") + "）" : k
	if (verb === "attack" || verb === "advance" || verb === "retreat" || verb === "banzai" ||
		verb === "kamikaze_attack" || verb === "kamikaze_support" || verb === "knockout") return fz
	if (verb === "gain") {
		const zh = { army: "陆-海军", prestige: "威望", oil: "石油" }[k] || k
		const cur = (v.resources || {})[k]
		let why = ""
		if (k === "oil" && !v.oilFlowing) why = " · 需 ABDA 先到 Java [8.5.2]"
		return zh + "（当前 " + cur + (why ? "，" + why : "") + "）"
	}
	if (verb === "fortify") {
		const parts = String(k).split("|")
		const unit = parts[0] === "island" ? "岛屿工事[2]" : parts[0] === "solomons" ? "Solomons 工事[3]" : "缅甸/马来亚工事[3]"
		const fp = (parts[1] || "").split(":")
		const ff = (v.fronts || []).filter(function (x) { return x.id === fp[0] })[0]
		const cell = ff && D.BOARD.fronts[fp[0]] ? (D.BOARD.fronts[fp[0]].cells || []).filter(function (c) { return c.pos === Number(fp[1]) })[0] : null
		return unit + " → " + (ff ? ff.zh : fp[0]) + " 第 " + fp[1] + " 格 " + (cell ? (cell.zh || cell.en) : "")
	}
	if (verb === "drm") return k
	return k
}
function openView(act) {
	const v = window.view
	if (!v) return
	if (act === "card") return openCard()
	if (act === "summary") return openSummary()
	if (act === "help") return openHelp()
}
function openCard() {
	const v = window.view
	const c = v && v.card
	if (!c) { openInfo("当前卡", "<p>尚未翻牌。</p>"); return }
	openInfo("当前卡 #" + c.printed_card_no + " " + c.title,
		'<div class="w-card">' +
		'<div class="w-cardimg"><img src="' + esc(img(c.img)) + '" alt=""></div>' +
		'<div class="w-cardtxt">' +
		wcFace(c, true) +
		(c.special ? "<div class='wc-row'><span class='wc-k'>特殊</span>" + esc(c.special.text) + "</div>" : "") +
		battleRows(c) +
		((c.note_ref && c.note_ref.length) || c.res_pending ? "<div class='w-warn'>本卡部分效果请按实体卡结算</div>" : "") +
		"<div class='wc-foot'>译文供参考，实体卡面为准；挺进/DRM 已按卡面结构化自动执行，如需补正用「➜ 挺进 / ➜ 撤退」「± DRM」或撤销。</div>" +
		"</div></div>")
}
function moveSummary(c) {
	const m = c && c.moves
	if (!m) return "<div class='w-dim'>本卡无挺进单位行（卡面单位区为空）。</div>"
	const nm = { nimitz: "尼米兹", macarthur: "麦克阿瑟", abda: "ABDA", british: "英国", china: "中国", soviet: "苏联" }
	if (m.choose_one) return "<div><span class='w-k'>自动移动</span>选择 1 个战线前进（军事阶段弹选项）</div>"
	if (m.all_advance_roll) return "<div><span class='w-k'>自动移动</span>所有战线前进，掷骰决定哪条不前进（1-2 英国 / 3 中国 / 4 麦克阿瑟 / 5 尼米兹 / 6 全部）</div>"
	const ad = (m.advance || []).map(function (k) { return nm[k] || k }).join("、")
	const rt = (m.retreat || []).map(function (k) { return nm[k] || k }).join("、")
	return "<div><span class='w-k'>自动移动</span>" + (ad ? "挺进：" + esc(ad) : "") + (rt ? (ad ? "；" : "") + "撤退：" + esc(rt) : "") + "</div>"
}
function openSummary() {
	const v = window.view
	if (!v) return
	const rows = (v.fronts || []).map(function (f) {
		return "<tr><td>" + esc(f.zh) + "</td><td>BV" + f.bv + "</td><td>" +
			(f.knocked ? "未使用格（击出）" : "第 " + f.pos + " 格 " + esc(f.cell ? (f.cell.zh || f.cell.en) : "日本本岛")) + "</td><td>" +
			(f.rotated ? "已旋转" : (f.active ? "激活" : "非激活")) + "</td><td>" +
			(f.frameDrm ? f.frameDrm + "DRM" : "—") + "</td><td>" +
			((v.knockedDrm || {})[f.id] ? "+" + v.knockedDrm[f.id] : "—") + "</td></tr>"
	}).join("")
	const fu = v.fortUnits || {}
	const fortRow = ["homeland", "island", "solomons", "burma_malaya"].map(function (u) {
		const st = fu[u] || {}
		const zh = { homeland: "本土要塞[3]", island: "岛屿工事[2]", solomons: "Solomons[3]", burma_malaya: "缅甸/马来亚[3]" }[u]
		const face = u === "homeland" ? (st.face === "invasion" ? "入侵准备面" : "要塞面")
			: (u === "burma_malaya" ? (st.state === "map" ? ("已放置于" + (st.front === "british" ? "英国" : st.front) + "第" + st.pos + "格") : "可用格") : "")
		const pos = st.state === "map" ? ("已放置 → " + st.front + " 第 " + st.pos + " 格") :
			st.state === "box" ? "可用格" : st.state === "oil" ? "石油轨道 3 格（No Oil Rolls 面）" : "未使用格"
		return "<tr><td>" + zh + "</td><td>" + esc(face) + "</td><td>" + esc(pos) + "</td></tr>"
	}).join("")
	const un = v.deck ? (v.deck.piles.early + v.deck.piles.mid + v.deck.piles.late) : 0
	openInfo("局面摘要",
		"<p><b>第 " + v.turn + " 回合 · " + esc(v.phaseZh) + "</b>（" + esc(v.epochZh) + "）行动 " + v.ap + "/" + v.apTotal +
		"；抽牌堆 " + v.deck.remaining + " 张，未洗入 " + un + " 张，弃牌堆 " + v.deck.discard + " 张</p>" +
		"<table class='w-tbl'><tr><th>战线</th><th>BV</th><th>位置</th><th>状态</th><th>设防</th><th>重组DRM</th></tr>" + rows + "</table>" +
		"<table class='w-tbl'><tr><th>防御工事</th><th>面</th><th>状态</th></tr>" + fortRow + "</table>" +
		"<p class='w-dim'>资源：陆-海军 " + v.resources.army + " / 威望 " + v.resources.prestige + " / 石油 " + v.resources.oil +
		(v.oilFlowing ? "（已流动）" : "（未流动）") + "；美国潜艇 -" + v.resources.us_subs + "DRM；神风 " + v.kamikaze.available + " 枚" +
		"；撤军：" + (v.withdraw.enabled ? "已开放（剩 " + v.withdraw.markers + " 枚，已占 " + v.withdraw.placed.length + " 格）" : "未开放") + "</p>")
}
function docBase() {
	/* 平台可能以 /ga/states-of-siege（无尾斜杠）serve 对局页，相对链接会 404；
	 * 与 about.html 同款推导：末段带扩展名才回退到上一级。 */
	var p = location.pathname
	if (/\/$/.test(p)) return p
	var last = p.slice(p.lastIndexOf("/") + 1)
	return last.indexOf(".") < 0 ? p + "/" : p.slice(0, p.lastIndexOf("/") + 1)
}
function openHelp() {
	const base = docBase()
	openInfo("我们必须禀报天皇 · 说明",
		"<p class='w-docs'><a href='" + base + "wmte-quickstart-zh.html' target='_blank'><b>📖 简易流程（10 分钟上手）</b></a>　·　" +
		"<a href='" + base + "wmte-aide-zh.html' target='_blank'><b>辅助卡（速查）</b></a>　·　" +
		"<a href='" + base + "wmte-rules-zh.html' target='_blank'><b>规则书全文</b></a></p>" +
		"<p><b>单人 · 1941–1945 太平洋战争</b>：你是日本，靠事件卡的资源、行动点与 DRM 支撑战线，撑到 60 张卡打完（生存性胜利），" +
		"或把 3 个盟军前线「击出」（军事胜利）。任一盟军进入日本本岛（格 0），或陆-海军与威望同时为 0，立即战败 [9.1]/[11.0]。</p>" +
		"<p><b>一次翻牌＝一个回合</b>：头条（翻牌）→ 军事（按卡面挺进/撤退 + 潜艇）→ 资源（卡面增减）→ 指令（按卡面行动点动手）→ 管理（战败判定 / 重置 / 石油）[4.0]。</p>" +
		"<p><b>事件卡自动化</b>：卡面「挺进单位」与「DRM」两行已结构化，进入军事阶段按卡面自动移动，" +
		"抽卡即自动登记 DRM（管理阶段自动收回 [9.2]）。#42/#53 会弹「选 1 条战线前进」，#58 掷骰决定哪条不前进。" +
		"卡面未写明的效果不自动执行，请按实体卡结算；DRM 可用「± DRM」手动登记。</p>" +
		"<p><b>战线移动</b>：战线只由卡牌事件或战斗结果推动，不能自行挪动；最高格撤退转为免费击出时按 [8.2.3] 每回合限一次，ABDA 不适用。</p>" +
		"<p><b>战斗表 [8.3]</b>：带「见战斗表」的 9 张卡，指令阶段点「⚔ 战斗表」，花 1 行动点（或 1 枚神风标记）" +
		"掷 1d6 取 1-2 / 3-4 / 5-6 档，资源增减、战线撤退、防御工事放置自动执行；" +
		"需玩家选目标的（#49 选哪条撤退、#22 选放置格）弹待决。未识别效果原样留日志，请按实体卡手动结算；" +
		"战斗表结果以英文原版卡面为准。</p>" +
		"<p><b>手动结算</b>：入侵准备抵抗值与资源行动判定值由玩家按实体卡裁定；Luzon 按规则书例文取 −1 DRM。</p>")
}
function renderPending(v) {
	const box = $("pending")
	if (!box) return
	const p = v.pending
	if (!p || inReplay()) { box.hidden = true; return }
	box.hidden = false
	const pr = $("pendprompt")
	if (pr) pr.textContent = p.prompt
	const opts = $("pendopts")
	if (opts) {
		opts.innerHTML = ""
		p.options.forEach(function (o) {
			const b = document.createElement("button")
			b.type = "button"; b.className = "primary"
			b.textContent = o.zh
			b.disabled = !!o.disabled
			b.addEventListener("click", function () { send("resolve_choice", o.key) })
			opts.appendChild(b)
		})
	}
	const pc = $("pendcard")
	if (pc) {
		const c = v.card
		pc.hidden = !c
		if (c) pc.innerHTML = '<img src="' + esc(img(c.img)) + '" alt=""><span>#' + c.printed_card_no + " " + esc(c.title) + "</span>"
	}
}
function renderOver(v) {
	const box = $("over")
	if (!box) return
	if (v.state !== "game_over" || inReplay()) { box.hidden = true; return }
	/* S10（配套 S5 final.schema）：按 schema 分派 full / vp / survival / cn-score。
	 * 本渲染只认 survival；旧存档无 schema 按 survival 处理（行为不变）；
	 * 其余 schema 属别的剧本，只给通用显示，不读专属字段。 */
	const fSchema = (v.final && v.final.schema) || "survival"
	if (fSchema !== "survival") {
		const h0 = box.querySelector("h3"); if (h0) h0.textContent = v.result || "终局"
		const p0 = box.querySelector("p"); if (p0) p0.textContent = "第 " + v.turn + " 回合结束"
		const s0 = $("overscore"); if (s0) s0.textContent = ""
		const b0 = $("overbreak"); if (b0) b0.innerHTML = ""
		box.hidden = false
		return
	}
	box.hidden = false
	const h = box.querySelector("h3")
	if (h) h.textContent = v.result + (v.victory ? " · " + v.victory : "")
	const p = box.querySelector("p")
	if (p) {
		p.textContent = (v.final && v.final.degree ? v.final.degree + "。" : "") +
			"共打出 " + v.deck.discard + " 张卡，第 " + v.turn + " 回合结束。"
	}
	const sc = $("overscore")
	if (sc) {
		const s = v.score
		sc.textContent = s ? "锦标赛 VP：" + (s.vp > 0 ? "+" : "") + s.vp : ""
		sc.title = s ? (s.parts || []).join("；") : ""
	}
	const br = $("overbreak")
	if (br) {
		br.innerHTML = s2rows(v)
	}
	const hint = $("overhint")
	if (hint) hint.textContent = "冠军计分为 03 扩展 [11.0]；「重新开局」= 回大厅重建一局。"
	const close = $("overclose")
	if (close && !close.dataset.b) { close.dataset.b = "1"; close.addEventListener("click", function () { box.hidden = true }) }
	const rl = $("overreload")
	if (rl && !rl.dataset.b) {
		rl.dataset.b = "1"
		rl.addEventListener("click", function () { location.href = "create.html?scenario=" + SCENARIO })
	}
}
function s2rows(v) {
	const s = v.score
	if (!s) return ""
	return "<div class='w-dim'>" + esc((s.parts || []).join("；")) + "</div>"
}
function openFront(id) {
	const v = window.view
	if (!v) return
	const f = (v.fronts || []).filter(function (x) { return x.id === id })[0]
	if (!f) return
	const acts = []
	;["attack", "knockout", "advance", "retreat", "banzai", "kamikaze_attack", "kamikaze_support"].forEach(function (verb) {
		if (can(verb, id)) acts.push(verb)
	})
	const info =
		"<p><b>" + esc(f.zh) + "</b>（BV" + f.bv + "）· 第 " + f.pos + " 格 " + esc(f.cell ? (f.cell.zh || f.cell.en) : "日本本岛") +
		(f.frameDrm ? " · 设防区域 " + f.frameDrm + "DRM" : "") + (f.knocked ? " · 已被击出（未使用格）" : "") + "</p>"
	const html = "<div class='w-chooser'>" + info +
		(acts.length ? acts.map(function (verb) {
			return '<button type="button" class="w-opt" data-verb="' + esc(verb) + '" data-arg="' + esc(id) + '">' +
				esc({ attack: "攻击 [8.2]", knockout: "击出攻击 [8.2.3]", advance: "挺进一格 [6.0]", retreat: "撤退一格 [8.2.2]", banzai: "万岁突击 [8.2.6]", kamikaze_attack: "神风攻击 [8.2.6]", kamikaze_support: "神风支援 +1DRM [10.3]" }[verb]) + "</button>"
		}).join("") : "<p class='w-warn'>当前阶段没有可用行动。</p>") + "</div>"
	openActionPopup(f.zh, html, { wide: true })
}

/* ---------------- 主渲染 ---------------- */
function render() {
	const v = window.view
	if (!v || String(v.scenario || "").indexOf(SCENARIO) !== 0) return
	if (!built) buildBoard()
	renderPieces(v)
	renderTools(v)
	renderCardBar(v)
	renderPending(v)
	renderOver(v)
	setDocTitle("四面楚歌 · 我们必须禀报天皇")
}

/* ---------------- 链式分派（三钩子 PREV 回落） ---------------- */
window.on_init = function (scenario, options, static_view) {
	curScenario = (typeof scenario === "string") ? scenario : (scenario && scenario.id) || null
	if (!isWM()) {
		if (typeof PREV.init === "function") PREV.init(scenario, options, static_view)
		return
	}
	/* 2026-11-16 · H14：与 OS 同款——先跑平台共用 init 链，再建本剧本版图。
	 * WMTE 与 HE 是五剧本里仅有的两个原本完全不跑 PREV.init 的（平台开局序列
	 * 依赖的绑定因此没被安装）。try/catch 兜底，失败也照常自建渲染。 */
	try { if (typeof PREV.init === "function") PREV.init(scenario, options, static_view) } catch (e) { }
	try { sessionStorage.setItem("sos:scenario", SCENARIO) } catch (e) { }
	document.documentElement.classList.add("wmte-mode")
	document.documentElement.classList.remove("fjpre", "ospre")
	bindInfo()
	buildTools()
	buildBoard()
	render()
}
window.on_update = function () {
	if (!isWM()) {
		if (typeof PREV.update === "function") PREV.update()
		return
	}
	render()
	/* G31（S4）：WMTE 无独立闲置算子数据（inPlay 是战线状态位，不作算子列）
	 * → 只挂空托盘标待核，绝不编造算子（裁决 3）。 */
	if (window.SOSTray) window.SOSTray.mount($("map"), [], "未上场算子 · 我们必须禀报天皇")
}
window.on_log = function (text, i) {
	const s = String(text == null ? "" : text)
	/* 执行卡4：本剧本分支交给 play.js 的统一分类（WM 表 + 旧 w-log-* 别名）。
	 * 非 WM 仍原样回落 PREV.log（os → fj → sd），链式分派不断。 */
	if (!isWM()) {
		if (typeof PREV.log === "function") return PREV.log(text, i)
		const d0 = document.createElement("div"); d0.textContent = s; return d0
	}
	if (typeof window.makeLogNode === "function") return window.makeLogNode(text, i)
	const d = document.createElement("div")
	d.textContent = s
	d.dataset.kind = "other"
	return d
}

/* 竞态兜底：client.js 只要 on_init/on_update 存在就先连 WS / 调 on_init，
 * 而这两个函数在 play.js 执行完就存在 —— 若 players 消息来得早，平台可能已经用
 * 苏维埃的 on_init 渲染过一遍（本文件尚未执行）。这里在加载后自查：若已进入 wmte 局，
 * 补做分派并重建版图；不依赖平台文件，也不影响其他剧本。 */
function takeoverIfNeeded() {
	try {
		const v = window.view
		if (!v || String(v.scenario || "").indexOf(SCENARIO) !== 0) return
		const ok = document.body.classList.contains("wmte") && $("wmteboard")
		if (ok) return
		curScenario = SCENARIO
		try { sessionStorage.setItem("sos:scenario", SCENARIO) } catch (e) { }
		document.documentElement.classList.add("wmte-mode")
		document.documentElement.classList.remove("fjpre", "ospre")
		bindInfo()
		buildTools()
		buildBoard()
		render()
	} catch (e) { }
}
takeoverIfNeeded()
setTimeout(takeoverIfNeeded, 400)
setTimeout(takeoverIfNeeded, 1500)
})()
