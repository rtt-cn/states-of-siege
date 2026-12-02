"use strict"
/* ============================================================================
 * HE×OS 双人合战 · 前端分派层（0.12.78 起随 he-os-combined 注册出包）
 *
 * 排在 cn-play.js 之后加载，链式覆盖 window.on_init / on_update / on_log：
 *   - 非 he-os-combined 剧本原样回落 PREV（cn → he → wmte → os → fj → sd → 核心）；
 *   - 合战局不调用 PREV.init 的版图渲染（会落到 SD 渲染器读不到 view 而抛错）。
 *
 * 界面：同一张 #map（3300×2551 固有尺寸，platform pan_zoom 读它，绝不改）内画两块等比
 * 版图——奥匈 art/he/board.png(900×581) 与奥斯曼 art/os/board.png(1660×1057)，各自等比
 * 映射到自己的画布；主图/副图可切换（点版图头部或工具钮），窄屏改单栏堆叠 + 抽屉。
 * 两席位视角由 view.yourRole 决定：高亮本席位、只把属于本席位的动作放进动作条；
 * 非当前行动方的席位显示「等待」而非动作。规则层的席位校验不动，UI 只做呈现。
 *
 * 按钮一律纯文字（2026-11-30 裁决）：无 ⚔✚▣ 等装饰前缀；状态符号（✓ ▾）仅用于语义。
 * view.actions 契约：对象 {verb:1|[args]}；终局 null；待决只给 resolve_choice。
 * ========================================================================== */
;(function () {
const SCENARIO = "he-os-combined"
const DOC_VER = "0.12.85"     /* 与 play.html 的 ?v= 同号；发布脚本 build_deploy_zip.py 校验 */
const ROLE_HE = "奥匈", ROLE_OS = "奥斯曼"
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
	/* noun 契约：无参动作必须传 undefined（null 会静默失效） */
	if (arg === undefined) window.send_action(verb)
	else window.send_action(verb, arg)
}
function setDocTitle(txt) {
	try { document.title = txt; if (typeof window.game_title !== "undefined") window.game_title = txt } catch (e) { }
}
function openDoc(file) {
	try { window.open(BASE + file + "?v=" + DOC_VER, "_blank") } catch (e) { try { window.open(BASE + file, "_blank") } catch (e2) { } }
}

let curScenario = null
let built = false
let mainSide = "he"           /* 'he' | 'os'：当前主图席位（同一时刻只显示一块） */
let seatView = ROLE_HE         /* 席位视角（本席位）；与 view.yourRole 同步，Observer 时默认奥匈 */
let autoMainSide = true        /* 行动方变化时自动把该方版图置主图；手动点主图钮后本回合不再自动跟进 */
let lastActiveSide = "he"      /* 上次渲染的行动方，用于检测「换人」以恢复自动跟进 */

function isCombined() {
	if (curScenario && String(curScenario).indexOf(SCENARIO) === 0) return true
	const v = window.view
	return !!(v && String(v.scenario || "").indexOf(SCENARIO) === 0)
}
function inReplay() {
	try { return typeof window.inReplay === "function" ? !!window.inReplay() : false } catch (e) { return false }
}

/* ---------------- 悬浮说明（0.12.87 · 对齐单剧本） ----------------
 * 单剧本（HE / OS）用 window.SOS_TIP 即时出富文本（<b> / <br>），合战此前只挂原生 title：
 * ① 悬停约 1 秒才出；② 单剧本导出的描述里 tip 本身是 HTML，直接塞进 title 会把
 * <b> / <br> 当字面字符显示。这里统一成「data-tip 存富文本 + title 存纯文本」：
 * 渲染完一面板后由 applyTips() 一次性绑定，不逐个函数里写绑定代码。 */
function plainTip(s) {
	return String(s == null ? "" : s).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}
/* 拼进 HTML 字符串的属性串；无内容时返回空串（不写空 title，避免浏览器显示空白气泡） */
function tipAttr(s, extra) {
	const html = String(s == null ? "" : s)
	if (!html) return ""
	return " data-tip='" + esc(html) + "' title='" + esc(plainTip(html)) + "'" +
		(extra ? " " + extra : "")
}
/* 版图标记层整体 pointer-events:none，不逐枚打开就永远收不到 hover（同 os-play.js tipify）。
 * 只打开「有说明的只读标记」，不碰战线算子的点击委托。 */
function applyTips(root) {
	if (!root || !root.querySelectorAll) return
	const bind = (window.SOS_TIP && typeof window.SOS_TIP.bind === "function") ? window.SOS_TIP.bind : null
	Array.prototype.forEach.call(root.querySelectorAll("[data-tip]"), function (el) {
		if (!el || !el.dataset || el.dataset.tipBound) return
		el.dataset.tipBound = "1"
		if (el.classList && (el.classList.contains("heos-track") || el.classList.contains("heos-count")))
			el.style.pointerEvents = "auto"
		if (!bind) return
		try { bind(el, el.dataset.tip) } catch (e) { }
	})
}

/* ---------------- 版图几何：各自等比映射到自己的窗格，不新造坐标 ---------------- */
const HE_SRC = { w: 900, h: 581 }, OS_SRC = { w: 1660, h: 1057 }
/* 2026-12-01 大主图切换：窗格铺满 #map（3300×2551，padding 20 + border 2×2）。
 * 两块 pane 同尺寸、等比映射到各自画布；toPane 的标记坐标随 scale 一起放大，不改规则数据。 */
const PANE_W = 3256, PANE_H = 2507
function paneGeom(side) {
	const src = side === "he" ? HE_SRC : OS_SRC
	const scale = Math.min(PANE_W / src.w, (PANE_H - 92) / src.h)
	return { w: Math.round(src.w * scale), h: Math.round(src.h * scale), scale: scale }
}
function toPane(side, x, y) {
	const g = paneGeom(side)
	return { x: Math.round(Number(x) * g.scale), y: Math.round(Number(y) * g.scale) }
}

/* ---------------- 建壳 ---------------- */
function buildBoard() {
	const map = $("map")
	if (!map) return
	while (map.firstChild) map.removeChild(map.firstChild)
	document.body.classList.remove("sd", "fj", "os", "wmte", "he", "cn")
	document.body.classList.add("heos")
	document.documentElement.classList.remove("fjpre", "ospre", "wmtepre", "hepre", "cnpre", "heospre")
	document.documentElement.classList.add("heos-mode")
	map.style.backgroundImage = "none"
	map.style.backgroundColor = "var(--board-bg)"

	const dual = document.createElement("div")
	dual.id = "heosdual"
	map.appendChild(dual)
	/* 0.12.78：核心的地图坞（#mapdock 下一阶段/动作）是给单图剧本贴边操作用的；
	 * 合战局的下一阶段在顶栏、动作在 #heosacts，坞再出现只会重复且「动作」按钮走的是
	 * 核心 renderActionBar（读不到合战动作）。这里直接收起。 */
	const dock = $("mapdock")
	if (dock) { dock.hidden = true; dock.style.display = "none" }
	;["he", "os"].forEach(function (side) {
		const pane = document.createElement("div")
		pane.id = "heos" + side
		pane.className = "heos-pane"
		pane.dataset.side = side
		const head = document.createElement("div")
		head.className = "heos-pane-head"
		head.dataset.side = side
		const board = document.createElement("div")
		board.id = "heos" + side + "board"
		board.className = "heos-board"
		board.style.backgroundImage = "url(" + img(side === "he" ? "art/he/board.png" : "art/os/board.png") + ")"
		const g = paneGeom(side)
		board.style.width = g.w + "px"
		board.style.height = g.h + "px"
		const marks = document.createElement("div")
		marks.id = "heos" + side + "marks"
		marks.className = "heos-marks"
		pane._head = head
		pane.appendChild(head); pane.appendChild(board); pane.appendChild(marks)
		dual.appendChild(pane)
	})
	/* 0.12.83：地图右侧灰带（#map 与侧栏之间）放副图略图 + 双方简略信息。
	 * 挂到 main（#map 的祖容器）而非 #map 内，避免被 pan_zoom 的 0.29 缩放缩没。 */
	const main = map.parentNode && map.parentNode.parentNode ? map.parentNode.parentNode : document.querySelector("main")
	if (main && main.appendChild && !$("heosside")) {
		const strip = document.createElement("div")
		strip.id = "heosside"
		main.appendChild(strip)
	}
	built = true
}

function buildTools() {
	const bar = $("actionbar"), info = $("infobar"), top = $("topbar")
	if (bar && !bar.dataset.heosBuilt) {
		bar.dataset.heosBuilt = "1"; bar.innerHTML = ""
		const acts = document.createElement("div"); acts.id = "heosacts"; bar.appendChild(acts)
	}
	if (info && !info.dataset.heosBuilt) {
		info.dataset.heosBuilt = "1"; info.innerHTML = ""
		const k = document.createElement("div"); k.id = "heosinfo"; info.appendChild(k)
	}
	if (top && !top.dataset.heosBuilt) {
		top.dataset.heosBuilt = "1"; top.innerHTML = ""
		const sw = document.createElement("div"); sw.id = "heosswitch"; top.appendChild(sw)
	}
}

function buildPanel() {
	if ($("heospanel")) return
	const p = document.createElement("div")
	p.id = "heospanel"
	/* 面板放地图右侧灰带 #heosside（与双方状态卡同栏、分行显示、不占地图宽度）。
	 * 灰带由 renderSide 每次 innerHTML 重设，故那里会先把本节点摘下再接回，见 renderSide。
	 * 窄屏灰带 display:none，改由顶栏「局面信息」按钮弹窗复用同一 panelHtml。 */
	const side = $("heosside")
	if (side && side.appendChild) side.appendChild(p)
	else {
		const aside = document.querySelector("aside")
		if (aside && aside.appendChild) aside.appendChild(p)
	}
}

/* ---------------- 渲染：两席位视角 + 主图切换 ---------------- */
function sideOf(v) { return v && v.active === ROLE_OS ? "os" : "he" }
function seatName(side) { return side === "he" ? ROLE_HE : ROLE_OS }
function otherSide(side) { return side === "he" ? "os" : "he" }

function renderHeads(v) {
	const activeSide = sideOf(v)
	;["he", "os"].forEach(function (side) {
		const pane = $("heos" + side)
		const head = pane && (pane._head || document.querySelector(".heos-pane-head[data-side='" + side + "']"))
		if (!head) return
		const sub = v[side] || {}
		const nm = seatName(side)
		const isMain = mainSide === side
		const isSeat = seatView === nm
		const isActive = activeSide === side
		const tag = []
		if (isSeat) tag.push("本席位")
		if (isActive) tag.push("当前行动")
		if (sub.state === "game_over") tag.push("终局")
		head.innerHTML = "<button type='button' class='heos-mainbtn' data-side='" + side + "'" +
			tipAttr("把" + esc(nm) + "版图切成主图（放大显示）") + ">" +
			(isMain ? "主图" : "设为副图") + " · " + esc(nm) + "</button>" +
			"<span class='heos-pane-sub'" + tipAttr("<b>" + esc(nm) + " 这一侧</b><br>第 " + esc(sub.turn || 1) + " 回合 · " +
				esc(sub.phaseZh || (sub.phase || "") + "阶段") + "<br>两侧各走自己的单人局流程，只在 [14.x] 条款处互相影响") + ">" +
			esc("第 " + (sub.turn || 1) + " 回合 · " + (sub.phaseZh || (sub.phase || "") + "阶段")) + "</span>" +
			(tag.length ? "<span class='heos-tags'>" + tag.map(function (t) { return "<i>" + esc(t) + "</i>" }).join("") + "</span>" : "")
		if (pane) pane.classList.toggle("heos-main", isMain)
	})
}

/* 0.12.83：合战局复用单剧本的算子贴图选择（he-play.js / os-play.js 导出的纯函数），
 * 这里只做 pane 坐标换算与落位；HE 未上场战线同单剧本 frontCell() 落在轨道最高格。 */
function heEntryCell(f, board) {
	const cells = ((((board || {}).fronts || {})[f.id] || {}).cells) || []
	let best = null
	cells.forEach(function (c) { if (!best || c.pos > best.pos) best = c })
	return best
}
function renderMarks(v) {
	pileStore = []
	const trays = { he: [], os: [] }
	;["he", "os"].forEach(function (side) {
		const box = $("heos" + side + "marks")
		if (!box) return
		const sub = v[side] || {}
		const g = paneGeom(side)
		const list = []
		const counts = {}
		;(sub.fronts || []).forEach(function (f) {
			if (f.removed) return
			/* HE 未上场战线也要占位（单剧本 frontCell 口径），不画成空图 */
			let cell = f.cell
			if (!cell && side === "he") cell = heEntryCell(f, sub.board)
			let pt = null
			if (cell && cell.x != null && cell.y != null) pt = toPane(side, cell.x, cell.y)
			else if (side === "os" && f.x != null && f.y != null) pt = toPane(side, f.x, f.y)
			if (!pt) return
			const key = pt.x + "," + pt.y
			counts[key] = (counts[key] || 0) + 1
			list.push({ f: f, pt: pt, key: key, slot: counts[key] - 1 })
		})
		const sm = sideMarksHtml(side, v)
		/* 托盘：HE 取描述里的 kind=tray；OS 没有 tray 描述，按单剧本口径反算闲置算子 */
		trays[side] = side === "os" ? sm.tray.concat(osTrayItems(sub, sm.marks)) : sm.tray
		box.innerHTML = list.map(function (x) {
			const f = x.f
			const size = Math.round((side === "he" ? 36 : (f.piece || 68)) * g.scale)
			const stack = counts[x.key]
			const off = stack > 1 ? (x.slot - (stack - 1) / 2) * size * 0.2 : 0
			const left = Math.round(x.pt.x - size / 2 + off)
			const top = Math.round(x.pt.y - size / 2)
			const art = side === "he"
				? (typeof window.SOS_heUnitArt === "function" ? window.SOS_heUnitArt(f, sub.board) : null)
				: (typeof window.SOS_osUnitImg === "function" ? window.SOS_osUnitImg(f) : f.img)
			const name = esc(f.zh || f.en || f.id || "")
			const offPlay = side === "he" ? f.inPlay === false : f.active === false
			const bv = f.bv == null ? "—" : esc(f.bv)
			/* 0.12.87：与单剧本同款富文本说明（战线名 / BV / 面 / 位置 / 可点提示） */
			const posTxt = offPlay
				? (side === "he" ? "未上场（算子占位在入场格）" : "未入场（算子占位在起始格）")
				: "第 " + (f.pos == null ? "—" : esc(f.pos)) + " 格"
			const tip = "<b>" + name + "</b> · BV" + bv + (f.weak ? " · 弱面" : "") +
				(f.reduced ? " · 减面" : "") + "<br>" + posTxt + "<br>点击查看该战线与可用行动"
			if (art) {
				const src = side === "he" ? img("art/he/counters/" + art) : img(art)
				const pos = f.inPlay === false ? "—" : esc(f.pos == null ? "—" : f.pos)
				return "<span class='heos-piece" + (offPlay ? " off" : "") + (f.weak || f.reduced ? " weak" : "") +
					"' data-side='" + side + "' data-front='" + esc(f.id) + "'" +
					" style='left:" + left + "px;top:" + top + "px;width:" + size + "px;height:" + size +
					"px;background-image:url(" + src + ")'" + tipAttr(tip) + ">" +
					"<span class='heos-pos'>" + pos + "</span></span>"
			}
			/* 贴图缺失时保留纯文字算子（不臆造美术，信息与单剧本 CSS 算子一致） */
			return "<span class='heos-f" + (f.weak ? " weak" : "") + (offPlay ? " off" : "") +
				"' data-side='" + side + "' data-front='" + esc(f.id) + "'" +
				" style='left:" + x.pt.x + "px;top:" + x.pt.y + "px'" + tipAttr(tip) + ">" +
				name + " <b>" + bv + "</b></span>"
		}).join("") + sm.html
	})
	renderTray(trays)
}

/* 0.12.85：状态算子不再各写一套坐标——直接消费单剧本导出的描述数组：
 *   window.SOS_heMarks(v.he) → 900×581 底图 px；window.SOS_osMarks(v.os) → 1660×1057 底图 px。
 * 这里只做 pane 换算：toPane() 统一乘一次 pane scale；尺寸取描述里的版图 px（w/h），
 * 与 pane 3256 ≈ 底图 3300 同量级，不再乘第二个 scale（S23 双重 scale 的坑）。
 *
 * 0.12.86（S26 · 第 3 步）：描述里的五类 kind 全部接入，摆放按用户 2026-12-01 裁决：
 *   ① 有印刷落点的堆叠留在版图原框（HE 西线/海战/东线盒、皇帝会战框、Yildirim 框、
 *      OS 各战线战区待打堆叠、结果框）——kind=img / badge / pile / chip 一律原位落；
 *   ② 只有没有印刷落点的才进托盘（未上场算子、算子板、闲置计数）——kind=tray 进 #heostray；
 *   ③ 托盘按方分区（左奥匈 / 右奥斯曼），默认收起只显示「未上场 N」，点开才铺贴图；
 *   ④ 不做底部通栏（主图 pane 已 2507 高），托盘贴 #map 左下/右下，不动 #map 固有尺寸。 */
const PILE_MAX_SHOW = 3        /* 一摞最多铺 3 枚，其余收成 ×N 角标（同单剧本 OS_PILE_MAX） */
let pileStore = []             /* 本帧 pile 的条目明细，供点击展开（只读视图，不参与结算） */
let trayState = { he: false, os: false }
let trayCount = { he: 0, os: 0 }

/* 落位盒子：统一按**中心**锚点。
 * SOS_osMarks 的 anchor 字段写 "tl"，但单剧本的 .os-mk 由 CSS translate(-50%,-50%) 以
 * (x,y) 为格心落位（will_track 的 x 就是格心、pushImg(f[2]-size/2) 也是中心语义），
 * 照 tl 落会整体偏右下半个算子、与同一 pane 里按中心落位的战线算子错开 —— 故这里按单剧本
 * 实际视觉取中心，HE 的 anchor="c" 同口径。 */
function markBox(side, m) {
	const p = toPane(side, m.x, m.y)
	const w = Math.max(10, Math.round(m.w || 26)), h = Math.max(10, Math.round(m.h || w))
	return {
		x: Math.round(p.x - w / 2), y: Math.round(p.y - h / 2),
		cx: Math.round(p.x), cy: Math.round(p.y), w: w, h: h,
	}
}
function markHtml(side, m) {
	const b = markBox(side, m)
	/* 0.12.87：描述里的 tip 本身是 HTML（<b>/<br>），交给 tipAttr 统一处理；
	 * 旧写法 esc 后塞进 title，气泡里会显示字面的 <b>…</b>。 */
	const tip = m.tip || ""
	if (m.kind === "badge") {
		/* ×N 角标贴在这一摞的右下角（单剧本口径：中心下移半枚） */
		const bt = tip || ("<b>共 " + esc(m.n == null ? String(m.text || "").replace(/^\u00d7/, "") : m.n) +
			" 枚</b><br>同一落点超过 3 枚时只铺前 3 枚，其余以此角标计数")
		return "<span class='heos-count' style='left:" + b.cx + "px;top:" +
			Math.round(b.cy + b.h / 2) + "px'" + tipAttr(bt) + ">" + esc(m.text || "") + "</span>"
	}
	if (!m.file) {
		/* 无贴图的实物算子（马肯森 / 紧急援助）按「纯文字也算算子」兜底，不臆造美术 */
		return "<span class='heos-piece heos-track heos-mktext' style='left:" + b.x + "px;top:" + b.y +
			"px;width:" + b.w + "px;height:" + b.h + "px'" + tipAttr(tip) + ">" + esc(m.label || "援") + "</span>"
	}
	return "<span class='heos-piece heos-track' style='left:" + b.x + "px;top:" + b.y +
		"px;width:" + b.w + "px;height:" + b.h + "px;background-image:url(" + markSrc(side, m.file) + ")'" +
		tipAttr(tip) + "></span>"
}
/* 贴图路径：HE 描述只给文件名（单剧本由 markEl 拼 art/he/counters/），OS 描述已是完整相对路径 */
function markSrc(side, file) {
	return side === "he" ? img("art/he/counters/" + file) : img(file)
}
/* chip = 纯文字小牌（OS 的 (unbuilt) 注记 / 旧存档 ×N），落印刷框原位不改贴图。
 * m.html 是单剧本生成的纯文字（"(unbuilt)" / "×N"），非外部输入；style 是底图 px 字号，
 * pane 与底图同量级，直接沿用（camelCase 转 kebab 才能写进 style 属性）。 */
function cssKebab(k) { return String(k).replace(/[A-Z]/g, function (c) { return "-" + c.toLowerCase() }) }
function chipHtml(side, m) {
	const b = markBox(side, m)
	let st = "left:" + b.x + "px;top:" + b.y + "px;width:" + b.w + "px;height:" + b.h + "px;"
	if (m.style) Object.keys(m.style).forEach(function (k) { st += cssKebab(k) + ":" + m.style[k] + ";" })
	return "<span class='heos-chip " + esc(m.cls || "") + "' style='" + st + "'" + tipAttr(m.tip) + ">" +
		(m.html || "") + "</span>"
}
/* pile = 实体算子堆叠（OS 结果框 / 战区待打 / 资源 / Yildirim / 闲置算子）。
 * 这些都有印刷框，故一律原位落，不进托盘；点击任意一枚开纯文字明细弹窗（单剧本是 openStack）。
 *   mode="row"  —— 横排不压字（资源标记，每盒 ≤2 枚）
 *   mode="pile" —— 错位叠一摞，最多 3 枚 + ×N 角标 */
function pileHtml(side, m) {
	const items = m.items || []
	if (!items.length) return ""
	const b = markBox(side, m)
	const row = m.mode === "row"
	const show = row ? items.length : Math.min(items.length, PILE_MAX_SHOW)
	const step = row ? b.w * 1.04 : b.w * 0.12
	const idx = pileStore.push({ side: side, m: m }) - 1
	const plain = function (s) { return esc(String(s == null ? "" : s).replace(/<[^>]*>/g, " ")) }
	let out = ""
	for (let i = 0; i < show; i++) {
		const k = i - (show - 1) / 2
		const dx = k * step, dy = row ? 0 : k * step
		const it = items[i] || {}
		const left = Math.round(b.cx - b.w / 2 + dx), top = Math.round(b.cy - b.h / 2 + dy)
		/* 0.12.87：单剧本给的 it.tip 是富文本，保留标签交 tipAttr（旧写法 plain() 把说明拍平） */
		const tip = it.tip || it.name
		if (!it.img) {
			out += "<span class='heos-piece heos-pile heos-mktext' data-pile='" + idx + "' style='left:" + left +
				"px;top:" + top + "px;width:" + b.w + "px;height:" + b.h + "px'" + tipAttr(tip) + ">" +
				plain(it.name || "算") + "</span>"
			continue
		}
		out += "<span class='heos-piece heos-pile' data-pile='" + idx + "' style='left:" + left + "px;top:" + top +
			"px;width:" + b.w + "px;height:" + b.h + "px;background-image:url(" + img(it.img) + ")'" + tipAttr(tip) + "></span>"
	}
	if (!row && items.length > show) {
		const last = (show - 1) / 2 * step
		out += "<span class='heos-count heos-pile' data-pile='" + idx + "' style='left:" +
			Math.round(b.cx + last + b.w / 2 - 22) + "px;top:" + Math.round(b.cy + last + b.h / 2 - 22) +
			"px'" + tipAttr(m.title || ("共 " + items.length + " 枚 · 只铺前 " + show + " 枚，点开看明细")) + ">\u00d7" + items.length + "</span>"
	}
	return out
}
/* 一方的状态算子：img / badge / chip / pile 四类都落版图，tray 单独回传给托盘。
 * 返回 { html, marks, tray }：marks 是原始描述（OS 托盘要据此反算「本帧已上板」的贴图）。 */
function sideMarksHtml(side, v) {
	const fn = side === "he" ? window.SOS_heMarks : window.SOS_osMarks
	if (typeof fn !== "function") return { html: "", marks: [], tray: [] }
	let list = []
	try { list = fn(v[side] || {}) || [] } catch (e) { return { html: "", marks: [], tray: [] } }
	const tray = []
	const html = list.map(function (m) {
		if (!m) return ""
		if (m.kind === "tray") {
			/* 算子板 + 无印刷落点的未上场算子：描述里只有文件名（HE 口径），补 art/he/counters/ */
			;(m.items || []).forEach(function (it) {
				if (!it) return
				tray.push({
					file: it.file ? img("art/he/counters/" + it.file) : null,
					label: it.label || "", tip: it.tip || "",
				})
			})
			return ""
		}
		if (m.kind === "pile") return pileHtml(side, m)
		if (m.kind === "chip") return chipHtml(side, m)
		if (m.kind === "img" || m.kind === "badge") return markHtml(side, m)
		return ""
	}).join("")
	return { html: html, marks: list, tray: tray }
}
/* OS 没有 tray 描述：按单剧本 mountOSTray 同口径，从 D.COUNTERS 的 idle 项反算
 * 「本帧没上板的闲置算子」（已在版图上的 img/pile 贴图 + 战线算子贴图都算已上场）。
 * 已上板的不重复、不编造新算子；未建成的输油管实体标记同样只放托盘（与单剧本一致）。 */
function osTrayItems(v, marks) {
	const D = window.OS_DATA || {}
	const used = {}
	const put = function (f) { if (f) used[String(f).split("/").pop().split("?")[0]] = true }
	;(marks || []).forEach(function (m) {
		if (m.kind === "img") put(m.file)
		else if (m.kind === "pile") (m.items || []).forEach(function (it) { put(it && it.img) })
	})
	;((v || {}).fronts || []).forEach(function (f) {
		if (f.removed) return
		put(typeof window.SOS_osUnitImg === "function" ? window.SOS_osUnitImg(f) : f.img)
	})
	const items = []
	;(D.COUNTERS || []).forEach(function (c) {
		if (!c.idle || c.key === "kaiser-gb1") return    /* 备用印刷件，规则层从不使用 */
		if (c.key === "marker-asia-korps" && v.markers && v.markers.asiaKorps) return
		if (used[c.img.split("/").pop()]) return
		items.push({ file: img(c.img), label: c.zh, title: c.zh + " · " + c.source + " · 暂未上场" })
	})
	if (!(v.markers && v.markers.pipeline)) {
		const pk = (D.COUNTERS || []).filter(function (c) { return c.key === "marker-pipeline" })[0]
		if (pk) items.push({
			file: img(pk.img), label: "输油管（未建成）",
			title: pk.zh + " · " + pk.source + " · 放旁边，卡 #23 建成后上格 [7.3]",
		})
	}
	return items
}
/* 托盘：按方分区，默认收起只显示「未上场 N」，点开才铺贴图（不是底部通栏） */
function trayPieceHtml(it) {
	/* 0.12.87：托盘算子也给富文本悬浮（单剧本算子板同款 bindTip） */
	const tip = it.tip || it.title || it.label || ""
	if (it.file) return "<span class='heos-tray-piece' style='background-image:url(" + it.file + ")'" + tipAttr(tip) + "></span>"
	return "<span class='heos-tray-piece heos-tray-text'" + tipAttr(tip) + ">" + esc(it.label || "—") + "</span>"
}
function trayHtml(side, items) {
	const open = !!trayState[side]
	const head = "<button type='button' class='heos-tray-head' data-tray='" + side + "'" +
		tipAttr("<b>" + esc(seatName(side)) + " · 未上场算子</b><br>没有印刷落点的算子（算子板 / 闲置）收在这里，<br>点标题展开或收起；不占版图格位") + ">" +
		"未上场 " + items.length + " · " + esc(seatName(side)) + (open ? " \u25b4" : " \u25be") + "</button>"
	const body = open ? "<div class='heos-tray-body'>" +
		(items.length ? items.map(trayPieceHtml).join("") : "<span class='heos-tray-none'>本局暂无未上场算子</span>") +
		"</div>" : ""
	return "<div class='heos-tray" + (open ? " open" : "") + "' data-side='" + side + "'>" + head + body + "</div>"
}
function renderTray(trays) {
	const host = $("map")
	if (!host) return
	let box = $("heostray")
	if (!box) {
		box = document.createElement("div")
		box.id = "heostray"
		host.appendChild(box)
	}
	trayCount.he = (trays.he || []).length
	trayCount.os = (trays.os || []).length
	box.innerHTML = trayHtml("he", trays.he || []) + trayHtml("os", trays.os || [])
}
/* 点堆叠 → 纯文字明细弹窗（单剧本 openStack 的等价物，不新造美术、不改规则层） */
function openPilePopup(i) {
	const rec = pileStore[i]
	if (!rec || typeof window.openActionPopup !== "function") return
	const m = rec.m || {}
	const items = m.items || []
	const html = "<div class='heos-pile-pop'><p>" + esc(m.title || "算子堆叠") + "</p><ul>" +
		items.map(function (it) {
			return "<li>" + esc(it.name || it.tip || "—") +
				(it.detail ? "<span class='heos-dim'> · " + esc(it.detail) + "</span>" : "") + "</li>"
		}).join("") + "</ul>" +
		(m.note ? "<p class='heos-dim'>" + esc(m.note) + "</p>" : "") + "</div>"
	window.openActionPopup(seatName(rec.side) + " · 算子堆叠", html)
}

/* 把 view.actions 的动词翻成纯文字按钮；he_ / os_ 前缀转成席位标签，参数用中文名 */
const VERB_ZH = {
	next_phase: "下一阶段", concede: "投降", undo: "撤销", resolve_choice: "确认",
	offensive: "攻势", offensive_reserve: "预备行动", allocate: "调拨资源", loyalty_up: "忠诚",
	refortify: "修复要塞", great_retreat: "大撤退", german_staff: "德军参谋",
	use_german_aid: "德军援助", use_mackensen: "马肯森", resources: "调拨资源",
	intelligence: "情报行动", narrows: "海峡设防", asia_korps: "亚洲军团", kemal: "凯末尔",
	cannibalize: "拆用火炮", combined_offmap: "离屏战斗", combined_rail_aid: "铁路援助",
	combined_kaiser: "皇帝会战", combined_narrows: "强闯海峡", combined_theft: "偷取资源",
	combined_naval: "土耳其海军出击",
}
const FRONT_ZH = {
	Polish: "波兰", Carpathian: "喀尔巴阡", Balkan: "巴尔干", Italian: "意大利", Romanian: "罗马尼亚",
	galipoli: "加里波利", sinai: "西奈", arab: "阿拉伯", caucasus: "高加索", persia: "波斯",
	mesopotamia: "美索不达米亚", eastern: "东线",
	/* 0.12.83：离屏战区 / 民族轨 / 铁路援助档位，动作条与弹窗统一中文 */
	Western: "西线战区", Naval: "海战战区", Eastern: "东线战区",
	czech: "捷克", croat: "克罗地亚", hungarian: "匈牙利",
	reserve: "预备行动", action: "普通行动", marker: "标记",
}
function verbLabel(verb, short) {
	if (VERB_ZH[verb]) return VERB_ZH[verb]
	let side = "", body = verb
	/* 0.12.83：动作条/弹窗按钮用短标签（顶栏已标本席位），与单剧本同款纯动词中文。 */
	if (verb.indexOf("he_") === 0) { side = short ? "" : "奥匈·"; body = verb.slice(3) }
	else if (verb.indexOf("os_") === 0) { side = short ? "" : "奥斯曼·"; body = verb.slice(3) }
	return side + (VERB_ZH[body] || body.replace(/_/g, " "))
}
function argLabel(arg, verb) {
	if (verb === "combined_naval") return "弃 " + arg + " 枚"
	if (arg && typeof arg === "object") return argLabel(arg.kind || arg.type || "", verb)
	return FRONT_ZH[arg] || String(arg)
}
function actionButtons(v) {
	const out = []
	const A = v.actions
	if (!A || v.state === "game_over" || v.pending) return out
	Object.keys(A).forEach(function (verb) {
		if (verb === "resolve_choice" || verb === "next_phase" || verb === "concede" || verb === "undo") return
		const val = A[verb]
		/* 0.12.83：动作条只列动词，参数交给点按钮后的 chooser / 点算子的弹窗，
		 * 与 HE/OS 单剧本同口径；不再把「攻势：波兰」「调拨资源：Western」逐枚平铺。 */
		out.push({ verb: verb, args: Array.isArray(val) ? val.slice() : null, label: verbLabel(verb, true) })
	})
	return out
}

/* 0.12.87：动作按钮的悬浮说明，与单剧本 data-tip 同款。
 * 合战专有动词的文案逐条对齐 heos-rules-zh.html 的 [14.x] 原文，不自行补规则。 */
const VERB_TIP = {
	combined_offmap: "跨图离屏战斗 [14.3]：铁十字卡要求的战斗在对方版图上结算，胜负看对方战线位置。",
	combined_rail_aid: "铁路援助 [14.2]：铁路开放时双方同意才成立（预备行动 / 2 换 1 / 转标记）。",
	combined_kaiser: "皇帝会战 [14.5]：双方都抽到 Kaiser 卡后每回合打一次，奇数战奥匈打、偶数战奥斯曼打。",
	combined_narrows: "强闯海峡 [14.4]：奥匈弃最多 2 枚海军 Resources，每弃 1 枚英军 Fortitude −1。",
	combined_theft: "偷取资源 [14.10.3]：掷 1 骰，5–6 成功拿走对方 1 枚 Resources；1–4 失败则己方 1 个 Victory → Stalemate。",
	combined_naval: "土耳其海军出击 [14.10.2]：弃已放置的海军 Resources，每弃 1 枚英军 Fortitude −1。",
}
function verbTip(b) {
	const n = b.args ? b.args.length : 0
	const tail = n ? "<br>可用目标 " + n + " 个：点开选目标后执行" : "<br>点击直接执行"
	return "<b>" + esc(b.label) + "</b><br>" + (VERB_TIP[b.verb] || "当前阶段可用的动作。") + tail
}

function renderTools(v) {
	const box = $("heosacts")
	if (box) {
		const list = actionButtons(v)
		const activeSide = sideOf(v)
		/* 非本席位不给动作：规则层也会拒绝，但 UI 不摆出来误导 */
		box.innerHTML = list.map(function (b) {
			const side = b.verb.indexOf("he_") === 0 ? "he" : b.verb.indexOf("os_") === 0 ? "os" : activeSide
			const mine = seatView === seatName(side)
			return "<button type='button' class='heos-act" + (mine ? "" : " foreign") + "' data-verb='" + esc(b.verb) + "'" +
				(mine ? tipAttr(verbTip(b)) : " title='" + esc("非本席位动作：" + seatName(side) + " 才可执行") + "'") +
				(mine ? "" : " disabled") + ">" + esc(b.label) + "</button>"
		}).join("") || "<span class='heos-wait'>等待行动方操作…</span>"
	}
	/* 平台 #nextphase 的可用态由核心 render 每帧同步；合战局不跑核心 render（避免落到 SD 渲染器），
	 * 这里自己对齐同一口径：待决未答 / 无 next_phase 动作 / 终局 → 置灰。
	 * 0.12.87：再加一层「不是本席位回合」——规则层对非行动方的 next_phase 只回一行
	 * [忽略] 并把日志刷满（双人联机时另一位玩家点了也这样），UI 直接不给点。 */
	const np = $("nextphase")
	if (np) {
		const myTurn = !v.yourRole || v.yourRole === v.active
		np.disabled = !!v.pending || !A("next_phase") || v.state === "game_over" || !myTurn
		np.title = v.pending ? "待决未回答：阶段不会推进"
			: (!myTurn ? "当前是" + (v.active || "对方") + "的回合：轮到你时再推进 [14.1]" : "推进到下一阶段")
	}
	const sw = $("heosswitch")
	if (sw) {
		/* 顶栏工具组加「撤销 / 事件卡」，与 HE / OS 单剧本顶栏同位置同口径。
		 * 0.12.87：事件卡钮带当前卡号（HE 单剧本「事件卡 #17」同款），窄屏回退纯文字。 */
		const as = sideOf(v)
		const curCard = (v[as] || {}).card || {}
		const cardLabel = "事件卡" + (curCard.no != null && window.innerWidth > 1280 ? " #" + esc(curCard.no) : "")
		sw.innerHTML = "<button type='button' data-seat='" + ROLE_HE + "'" + (seatView === ROLE_HE ? " class='on'" : "") + ">" + ROLE_HE + "席位</button>" +
			"<button type='button' data-seat='" + ROLE_OS + "'" + (seatView === ROLE_OS ? " class='on'" : "") + ">" + ROLE_OS + "席位</button>" +
			"<button type='button' data-act='swap'" + tipAttr("在主图 / 副图之间切换两方版图") + ">切换主图</button>" +
			"<button type='button' data-act='undo'" + (A("undo") ? tipAttr("撤销上一步（整状态快照）") : " disabled title='当前没有可撤销的步骤'") + ">撤销</button>" +
			"<button type='button' class='heos-info-btn' data-side='" + as + "'" +
				tipAttr("<b>" + esc(seatName(as)) + " 当前事件卡</b><br>卡面效果 / 推进 / 触发 / 行动数" +
					(curCard.no == null ? "" : "<br>当前 #" + esc(curCard.no))) + ">" + cardLabel + "</button>" +
			"<button type='button' class='heos-info-toggle' data-act='info'" + tipAttr("窄屏时灰带隐藏，点此弹窗看合战状态面板") + ">局面信息</button>"
	}
	const info = $("heosinfo")
	if (info) {
		/* 顶栏只放「随局面变动」的常用 KPI，口径与单剧本一致：
		 * 回合 / 阶段 / 行动方 / 行动 / 国家意志 / 牌堆（取当前行动方那一侧）。
		 * 本席位、铁路、主图、视角等不常变的项移到右侧灰带 / 局面信息弹窗。 */
		const as = sideOf(v)
		const sub = as === "he" ? (v.he || {}) : (v.os || {})
		const phaseZh = sub.phaseZh || v.phase || "—"
		const will = as === "he" ? sub.nw : sub.will
		const dk = sub.deck || {}
		const deckTxt = dk.remaining == null ? "—" : (dk.remaining +
			(dk.total != null ? "/" + dk.total : "") + (dk.discard != null ? "（弃" + dk.discard + "）" : ""))
		info.innerHTML =
			"<span class='kpi'" + tipAttr("<b>合并局回合</b><br>奥匈 ×2 → 奥斯曼 → 此后交替 [14.1]") + "><i>回合</i><b>" + (v.turn || 1) + "</b></span>" +
			"<span class='kpi'" + tipAttr("<b>当前阶段</b><br>取当前行动方那一侧单人局的阶段名") + "><i>阶段</i><b>" + esc(phaseZh) + "</b></span>" +
			"<span class='kpi'" + tipAttr("<b>行动方</b><br>本回合只有一个席位能行动；非行动方的动作不可用 [14.1]") + "><i>行动方</i><b>" + esc(v.active || "—") + "</b></span>" +
			"<span class='kpi'" + tipAttr("<b>行动</b><br>当前行动方本阶段剩余的行动点") + "><i>行动</i><b>" + esc(sub.ap == null ? "—" : sub.ap) + "</b></span>" +
			"<span class='kpi'" + tipAttr("<b>国家意志</b><br>当前行动方那一侧的意志值；跌到崩溃格即判负") + "><i>国家意志</i><b>" + esc(will == null ? "—" : will) + "</b></span>" +
			"<span class='kpi'" + tipAttr("<b>牌堆</b><br>余牌 / 总牌（括号内为已弃张数）；牌堆用尽进入终局计分") + "><i>牌堆</i><b>" + esc(deckTxt) + "</b></span>"
	}
}

/* ---------------- 0.12.83：动作 chooser + 算子弹窗（与单剧本同款交互） ----------------
 * 复用共用层 openActionPopup/#infoview（PREV.init 中性 id 已装好绑定），规则层零改动：
 * 动作条只给动词，点动词弹参数 chooser；点版图算子弹该战线详情 + 针对它的合法动作。 */
function bindHeosOpts() {
	const box = $("infoview")
	const body = box && box.querySelector ? box.querySelector(".ibody") : null
	if (!body || !body.querySelectorAll) return
	Array.prototype.forEach.call(body.querySelectorAll("button.heos-opt"), function (b) {
		b.addEventListener("click", function () {
			if (typeof window.closeActionPopup === "function") window.closeActionPopup()
			send(b.dataset.verb, b.dataset.arg === undefined ? undefined : b.dataset.arg)
		})
	})
}
function openVerbChooser(verb, args) {
	const label = verbLabel(verb, true)
	/* 0.12.83：与单剧本对象菜单同款结构（.sos-obj-menu/.sos-obj-acts），
	 * 按钮仍走本文件的 heos-opt 委托，send 合并局动词。 */
	const html = "<div class='sos-obj-menu'><div class='sos-obj-head'><b>" + esc(label) +
		"</b> · " + args.length + " 项可用目标</div><div class='sos-obj-acts'>" +
		args.map(function (a) {
			return "<button type='button' class='heos-opt' data-verb='" + esc(verb) + "' data-arg='" +
				esc(typeof a === "object" ? JSON.stringify(a) : a) + "'>" + esc(argLabel(a, verb)) + "</button>"
		}).join("") + "</div></div>"
	if (typeof window.openActionPopup === "function") window.openActionPopup(label, html)
	bindHeosOpts()
}
/* 0.12.83：直接调用单剧本 he-play.js / os-play.js 导出的 openFront，
 * 弹窗 HTML / 文案 / 按钮样式与单剧本逐字一致；只注入合并局的视图、动作前缀和发送出口。
 * 导出函数缺失时保留旧版本地弹窗作为兜底（测试沙箱 / 旧包兼容）。 */
function openHeosFront(side, id) {
	const v = window.view
	if (!v) return
	const sv = (v[side] || {})
	const f = ((sv.fronts) || []).filter(function (x) { return x.id === id })[0]
	if (!f) return
	const fn = side === "he" ? window.SOS_heFrontPopup : window.SOS_osFrontPopup
	if (typeof fn === "function") {
		fn(id, {
			view: Object.assign({}, sv, { actions: v.actions || {} }),
			prefix: side + "_",
			sendFn: function (verb, arg) { send(verb, arg) }
		})
		return
	}
	/* ---- 兜底：旧版本地弹窗 ---- */
	const prefix = side === "he" ? "he_" : "os_"
	const acts = []
	Object.keys(v.actions || {}).forEach(function (verb) {
		const val = v.actions[verb]
		if (verb.indexOf(prefix) === 0 && Array.isArray(val) && val.indexOf(id) >= 0) acts.push(verb)
	})
	const bv = f.bv == null ? "—" : f.bv
	const where = side === "he"
		? (f.inPlay ? "第 " + esc(f.pos) + " 格 · " + esc((f.cell && f.cell.name) || "") : "未上场（占位在入场格）")
		: (f.active ? "第 " + esc(f.pos) + " 格 · " + esc(f.cell) : "未入场")
	let html = "<div class='heos-front'><p><b>" + esc(f.zh || f.en || f.id) + "</b> · BV" + esc(bv) +
		" · " + where + (f.weak ? " · 弱面" : "") + (f.reduced ? " · 减面" : "") + "</p>"
	if (acts.length) {
		html += "<div class='heos-opts'>" + acts.map(function (verb) {
			return "<button type='button' class='heos-opt' data-verb='" + esc(verb) + "' data-arg='" + esc(id) + "'>" +
				esc(verbLabel(verb, true)) + "</button>"
		}).join("") + "</div>"
	} else html += "<p class='heos-wait'>当前阶段没有针对该战线的可用行动。</p>"
	html += "</div>"
	if (typeof window.openActionPopup === "function") {
		window.openActionPopup(seatName(side) + " · " + (f.zh || f.id), html)
	}
	bindHeosOpts()
}
/* [14.10.2] 侧栏一行：未启用 / 已弃 N 枚（海军战区剩 M 枚）/ 已结算 */
function navalLine(c, o) {
	const opts = c.opts || []
	if (opts.indexOf("turkish_naval") < 0) return "未启用"
	const nw = (o && o.narrows) || {}
	const left = ((o && o.resources) || {}).Naval || 0
	if (nw.resolved) return "已结算"
	return "已弃 " + (nw.discount || 0) + " 枚 · 剩 " + left + " 枚"
}
/* 0.12.83：右侧灰带 = 副图略图 + 双方简略信息（纯呈现层，点击略图可切主图）。 */
function miniDots(side, v) {
	const sub = (v[side] || {})
	const g = paneGeom(side)
	return ((sub.fronts) || []).map(function (f) {
		if (f.removed) return ""
		let c = f.cell
		if (side === "he" && !c) c = heEntryCell(f, sub.board)
		let x, y
		if (c && c.x != null && c.y != null) { x = c.x; y = c.y }
		else if (side === "os" && f.x != null && f.y != null) { x = f.x; y = f.y }
		else return ""
		const off = side === "he" ? f.inPlay === false : f.active === false
		return "<i class='" + (off ? "off" : "") + (f.weak || f.reduced ? " weak" : "") +
			"' style='left:" + (x / g.w * 100).toFixed(1) + "%;top:" + (y / g.h * 100).toFixed(1) +
			"%' title='" + esc(f.zh || f.en || f.id || "") + " BV" + esc(f.bv == null ? "—" : f.bv) + "'></i>"
	}).join("")
}
function frontBrief(v) {
	return ((v.fronts) || []).filter(function (f) { return !f.removed && (f.inPlay !== false && f.active !== false) })
		.map(function (f) { return esc(f.zh || f.en || f.id || "") + (f.bv == null ? "" : f.bv) })
		.join(" ")
}
function renderSide(v) {
	const box = $("heosside")
	if (!box) return
	const main = document.querySelector ? document.querySelector("main") : null
	const mw = $("mapwrap")
	const avail = (main && mw && typeof main.clientWidth === "number" && typeof mw.offsetWidth === "number")
		? main.clientWidth - mw.offsetWidth : 0
	if (avail < 108) { box.hidden = true; return }
	box.hidden = false
	/* 灰带保持窄幅、浮在地图右侧不遮挡主体；去掉缩略图（图上看不清算子），腾出的位置放文字信息。 */
	box.style.width = Math.min(160, avail - 8) + "px"
	const he = v.he || {}, os = v.os || {}
	/* innerHTML 重设会抹掉挂进来的持久节点：先把面板摘下，重设后再接回，避免灰带刷新一次面板就没了。 */
	const panel = $("heospanel")
	if (panel && panel.parentNode === box) box.removeChild(panel)
	/* 回合/阶段/国家意志/行动/牌堆已在顶栏 KPI 与面板显示，灰带卡片只留此处独有的主图钮 + 在盘战线。 */
	const card = function (side, sub, name) {
		return "<div class='heos-side-card" + (mainSide === side ? " on" : "") + "'>" +
			"<b" + tipAttr("<b>" + esc(name) + "</b> · " + (seatView === name ? "本席位（你的视角）" : "对方席位") +
				(mainSide === side ? "<br>当前是主图" : "<br>当前是副图")) + ">" + esc(name) + "</b>" +
			"<button type='button' class='heos-side-main' data-side='" + side + "'" +
				tipAttr("把" + esc(name) + "版图切成主图（放大显示）") + ">" +
				(mainSide === side ? "主图" : "设为副图") + "</button>" +
			"<p class='heos-side-fr'" + tipAttr("<b>在盘战线</b><br>战线名 + 当前 Battle Value；未上场 / 已移除的不列") + ">" +
				(frontBrief(sub) || "无在盘战线") + "</p></div>"
	}
	box.innerHTML = "<div class='heos-side-h'" + tipAttr("双方概况：只列主图切换与在盘战线；回合 / 阶段 / 行动 / 意志 / 牌堆见顶栏 KPI") + ">对局信息 · 双方概况</div>" +
		card("he", he, seatName("he")) + card("os", os, seatName("os"))
	if (panel && box.appendChild) box.appendChild(panel)
}

/* 0.12.85：当前事件卡弹窗。数据取合战 view 的单剧本侧视图 +
 * window.HE_DATA / window.OS_DATA（play.html 已加载），不改单剧本、不碰规则层。
 * 2026-12-01 修：旧写法把 card.advances / card.triggers（对象数组）直接拼进字符串，
 * 弹窗里显示成「[object Object],[object Object]」。现改为——HE 用单剧本 chips(...,true)
 * 的纯文字模式（中文简称 + ×N + DRM），OS 卡没有触发字段，改报「推进 / 后退」战线名。
 * 卡名/字段两套编号各自照原剧本口径显示，不臆造、不互相统一。 */
function heosMoveLine(side, c) {
	if (side === "he") {
		const t = typeof window.SOS_heChips === "function" ? window.SOS_heChips(c.advances, "adv", true) : ""
		return { label: "推进", text: t || c.advanceRaw || "" }
	}
	const fronts = ((window.OS_DATA || {}).FRONTS) || []
	const zh = function (id) {
		const f = fronts.filter(function (x) { return x.id === id })[0]
		return f ? (f.zh || f.en || id) : id
	}
	const a = (c.adv || []).map(zh), r = (c.retreat || []).map(zh)
	return { label: "移动", text: "推进 " + (a.length ? a.join("、") : "—") +
		"；后退 " + (r.length ? r.join("、") : "—") }
}
function heosTriggerText(side, c) {
	if (side === "he")
		return typeof window.SOS_heChips === "function" ? window.SOS_heChips(c.triggers, "trg", true) : ""
	/* OS 事件卡数据层没有 triggers；万一以后补上，只回落到卡面原文，不自己编 */
	return (Array.isArray(c.triggers) && c.triggers.length && c.triggerRaw) ? String(c.triggerRaw) : ""
}
function heosCardHtml(side, sv) {
	const c = (sv || {}).card
	if (!c) return ""
	const zh = c.zh_name || c.nameZh || c.name || c.title || ""
	const en = c.name || c.title || ""
	const eff = c.effectZh || c.effect_zh || c.effect || ""
	const raw = c.effect || ""
	let html = "<div class='heos-card'><h3>" + esc(seatName(side)) + " · 当前事件卡 #" + esc(c.no) + "</h3>"
	if (zh) html += "<p><b>" + esc(zh) + "</b>" + (en && en !== zh ? " <span class='heos-dim'>" + esc(en) + "</span>" : "") + "</p>"
	html += "<p><b>效果</b>：" + esc(eff || "—") + "</p>"
	const mv = heosMoveLine(side, c)
	if (mv.text) html += "<p><b>" + esc(mv.label) + "</b>：" + esc(mv.text) + "</p>"
	const trg = heosTriggerText(side, c)
	if (trg) html += "<p><b>触发</b>：" + esc(trg) + "</p>"
	if (raw && raw !== eff) html += "<p class='heos-dim'>原文：" + esc(raw) + "</p>"
	if (c.epoch || c.actions != null) html += "<p><b>时段</b>：" + esc(c.epoch || "—") +
		(c.actions != null ? " · 行动 " + esc(c.actions) : "") + "</p>"
	return html + "</div>"
}
function openHeosCard(side) {
	const v = window.view || {}
	const html = heosCardHtml(side, v[side] || {})
	if (!html) {
		if (typeof window.openActionPopup === "function")
			window.openActionPopup("当前事件卡 · " + seatName(side), "<p>本回合还没有翻开事件卡。</p>")
		return
	}
	if (typeof window.openActionPopup === "function") window.openActionPopup("当前事件卡 · " + seatName(side), html)
}
function openHeosDeck(side) {
	const v = window.view || {}
	const sv = v[side] || {}
	const data = side === "he" ? window.HE_DATA : window.OS_DATA
	const cards = (((data || {}).CARDS) || []).slice().sort(function (a, b) { return a.no - b.no })
	const cur = sv.card ? sv.card.no : null
	const discard = {}, drawn = {}
	;(sv.discardCards || []).forEach(function (n) { discard[n] = 1 })
	;(sv.drawn || []).forEach(function (n) { drawn[n] = 1 })
	let html = "<div class='heos-deck'><p>共 <b>" + cards.length + "</b> 张事件卡。" +
		"「当前 / 已弃 / 近期」来自局面；「未抽」不揭示牌堆顺序。</p>" +
		"<table><thead><tr><th>#</th><th>卡名</th><th>时段</th><th>状态</th></tr></thead><tbody>"
	cards.forEach(function (c) {
		const nm = c.zh_name || c.nameZh || c.name || c.title || ""
		const st = (cur != null && c.no === cur) ? "当前" : (discard[c.no] ? "已弃" : (drawn[c.no] ? "近期" : "未抽"))
		const ep = c.epoch || ""
		const locked = side === "os" && sv.deck && sv.deck.unlocked && sv.deck.unlocked[ep] === false
		html += "<tr><td>" + esc(c.no) + "</td><td>" + esc(nm) + "</td><td>" + esc(ep) +
			(locked ? "（未洗入）" : "") + "</td><td>" + st + "</td></tr>"
	})
	html += "</tbody></table></div>"
	if (typeof window.openActionPopup === "function") window.openActionPopup("牌表 · " + seatName(side), html)
}

/* 面板内容生成为纯函数：桌面写进右侧灰带的 #heospanel，手机端由「局面信息」按钮弹窗复用。
 * 规则条目号弱化显示：保留真实引用（[14.0]–[14.10] 供规则页 / 测试核对），但不抢正文视线。 */
function panelHtml(v) {
	const c = v.combined || {}
	const h = v.he || {}, o = v.os || {}
	const hc = h.card || {}, oc = o.card || {}
	const kaiser = c.kaiserTriggered ? (c.kaiserTurnFought ? "本回合已战" : "待交战") : "未触发"
	const rule = function (s) { return "<span class='heos-rule'>" + esc(s) + "</span>" }
	/* 2026-12-01 反馈「一条一行」：旧写法把两条状态用「·」串在同一行，160px 灰带里
	 * 每条折成 3–4 行、边界看不出断在哪。现在每条 = 一个 .heos-kv 块（标签一行、值一行），
	 * 悬停给规则原文；弹窗（#infoview）里改两列并排。 */
	const row = function (label, value, tip, ref) {
		return "<div class='heos-kv'" + tipAttr(tip) + ">" +
			"<span class='heos-k'>" + esc(label) + (ref ? rule(ref) : "") + "</span>" +
			"<span class='heos-v'>" + value + "</span></div>"
	}
	/* 去重口径：回合/阶段/行动方/国家意志/牌堆在顶栏 KPI 已显示，主图视角在灰带卡片和席位钮上，
	 * 这里只列合战专有状态 + 事件卡入口，避免同一信息在窄栏里重复折行。 */
	const lines = [
		"<div class='heos-sec'>合战状态 " + rule("[14.0]–[14.10]") + "</div>",
		row("铁路", c.railPermanent ? "永久关闭" : (v.railOpen === false ? "暂时关闭" : "开放"),
			"<b>柏林–巴格达铁路</b><br>保加利亚在场（HE #17）且协约国未控制 Skopje 才开放；<br>Skopje 被占 = 暂时关闭，夺回即恢复；<br>保加利亚因 HE #48 退出 = 永久关闭 [14.2]", "[14.2]"),
		row("保加利亚", c.bulgariaIn ? "在场" : "已移除",
			"<b>保加利亚</b><br>HE #17 入场；HE #48 的某些结果会让它退出，届时铁路永久关闭 [14.2]"),
		row("皇帝会战", kaiser,
			"<b>皇帝会战 [14.5]</b><br>双方都抽到 Kaiser 卡（HE #42 / OS #45）才触发；<br>触发后每回合打一次，奇数战奥匈打、偶数战奥斯曼打。", "[14.5]"),
		row("离屏待决", String((c.offmapQueue || []).length),
			"<b>离屏待决</b><br>本回合抽到、带铁十字而要到对方版图结算的离屏战斗，未打前计在此处 [14.3]", "[14.3]"),
		row("海峡攻势", (c.narrowsUsed ? "已用" : c.narrowsReady ? "就绪" : "未就绪"),
			"<b>强闯海峡 [14.4]</b><br>OS #8 翻开时，奥匈可立即从海军战区盒弃最多 2 枚 Resources，<br>每弃 1 枚英军 Fortitude −1。", "[14.4]"),
		row("偷取资源", c.theftUsed ? "已用" : "未用",
			"<b>Resources Theft [14.10.3]</b><br>回合末可偷对方 1 枚已放置 Resources：掷 5–6 成功；<br>1–4 失败则己方 1 个 Victory → Stalemate。", "[14.10.3]"),
		row("土耳其海军出击", navalLine(c, o),
			"<b>Turkish Naval Effort [14.10.2]</b><br>弃已放置的海军战区 Resources，每弃 1 枚英军 Fortitude −1。", "[14.10.2]"),
		row("巴尔干推进 DRM", c.survivor ? "−1（幸存方）" : "—",
			"<b>幸存方惩罚 [14.8]</b><br>一方出局后，幸存方对巴尔干战线的所有攻势与推进尝试永久 −1 DRM。", c.survivor ? "[14.8]" : ""),
		row("开局顺序", "奥匈→奥匈→奥斯曼，此后交替",
			"<b>回合序 [14.1]</b><br>奥匈打两个回合 → 奥斯曼打一个回合 → 此后双方交替，<br>直到牌堆用尽或一方出局。", "[14.1]"),
		"<div class='heos-sec'>当前事件卡</div>",
		row("奥匈", (hc.no == null ? "—" : "#" + esc(hc.no)) +
			" <button type='button' class='heos-info-btn' data-side='he'>事件卡</button>",
			"<b>奥匈当前事件卡</b><br>点按钮看卡面效果 / 推进 / 触发 / 行动数"),
		row("奥斯曼", (oc.no == null ? "—" : "#" + esc(oc.no)) +
			" <button type='button' class='heos-info-btn' data-side='os'>事件卡</button>",
			"<b>奥斯曼当前事件卡</b><br>点按钮看卡面效果 / 推进 / 触发 / 行动数"),
	]
	if ((c.eliminated || []).length) lines.push(row("出局", esc(c.eliminated.map(seatName).join("、")),
		"<b>已出局席位</b><br>该席位退出；幸存方按单人局继续并承受 [14.8] 惩罚"))
	if (c.survivor) lines.push(row("幸存方", esc(seatName(c.survivor)),
		"<b>幸存方</b><br>巴尔干 −1 DRM、对方 NW 作 Defeat、俄国不可退出、胜级 +1 [14.8]", "[14.8]"))
	return lines.join("")
}
function renderPanel(v) {
	const p = $("heospanel")
	if (p) p.innerHTML = panelHtml(v)
}
/* 手机端（灰带 display:none）：顶栏「局面信息」按钮把同一份面板内容弹窗展示。 */
function openHeosInfo() {
	const v = window.view
	if (!v || typeof window.openActionPopup !== "function") return
	window.openActionPopup("局面信息", "<div class='heos-info-pop'>" + panelHtml(v) + "</div>")
}

function renderPending(v) {
	const box = $("pending")
	if (!box) return
	if (!v.pending || v.state === "game_over") { box.hidden = true; return }
	const pr = $("pendprompt")
	if (pr) pr.textContent = v.pending.prompt || "请选择"
	const opts = $("pendopts")
	if (opts) {
		opts.innerHTML = (v.pending.options || []).map(function (o) {
			return "<button type='button' data-key='" + esc(o.key) + "'" + (o.disabled ? " disabled" : "") + ">" + esc(o.zh || o.key) + "</button>"
		}).join("")
	}
	const card = $("pendcard")
	if (card) card.hidden = true
	box.hidden = false
}

function renderOver(v) {
	const box = $("over")
	if (!box) return
	if (!inReplay() && v.state === "game_over") {
		const h3 = box.querySelector("h3"); if (h3) h3.textContent = v.result || "终局"
		const sc = $("overscore"); if (sc) sc.textContent = v.victory || ""
		const p = box.querySelector("p"); if (p) p.textContent = v.victory || ""
		const br = $("overbreak"); if (br) br.innerHTML = ""
		const poster = $("overposter"); if (poster) poster.hidden = true
		box.hidden = false
	} else box.hidden = true
}

/* ---------------- 菜单：合战局的文档入口 ----------------
 * 合战局走 PREV.init 的中性 id，核心菜单装的是「苏维埃的黎明」那套文档项（PDF / 教材），
 * 放到合战局会指错剧本。这里按 he-play.js 同一套做法：隐藏模块追加项，只挂合战自己的。 */
function buildHeosMenu() {
	const menu = document.querySelector("#toolbar details menu")
	if (!menu) return
	Array.prototype.slice.call(menu.children).forEach(function (li) {
		if (li.dataset && li.dataset.heos) return
		if (li.dataset && li.dataset.act) li.style.display = "none"
		/* 0.12.87：共用层的「版图文字提示」开关只认 SOS_TIP.ZONES 里的单剧本热区，
		 * 合战没有对应热区（pane 坐标与单剧本不同口径），留着就是一个点了没反应的开关。 */
		else if (li.dataset && li.dataset.sosTip) li.style.display = "none"
		else if (li.classList && (li.classList.contains("title") || li.classList.contains("separator"))) li.style.display = "none"
	})
	if (menu.querySelector('[data-heos="title"]')) return
	const t = document.createElement("li")
	t.className = "title"; t.dataset.heos = "title"; t.textContent = "哈布斯堡的月蚀 · 双人合战 · 说明"
	menu.appendChild(t)
	/* 0.12.87：单人局菜单里的文档入口（快速上手 / 中文规则 / 辅助卡 / 规则书原件）
	 * 在合战里按「两作各一份」补齐——合战要同时查两侧的单人条款，只给中文规则不够。 */
	const groups = [
		[["中文规则（双人合战 [14.0]–[14.10]）", "heos-rules-zh.html"],
			["本作说明（六剧本导览）", "about.html"]],
		[["哈布斯堡的月蚀 · 中文规则", "he-rules-zh.html"],
			["哈布斯堡的月蚀 · 快速上手", "he-quickstart-zh.html"],
			["哈布斯堡的月蚀 · 辅助卡", "he-aide-zh.html"],
			["哈布斯堡的月蚀 · 规则书原件（英文 PDF）", "he-rules-original.pdf"]],
		[["奥斯曼的日落 · 中文规则", "os-rules-zh.html"],
			["奥斯曼的日落 · 快速上手", "os-quickstart-zh.html"],
			["奥斯曼的日落 · 辅助卡", "os-aide-zh.html"],
			["奥斯曼的日落 · 规则书原件（英文 PDF）", "os-rules-original.pdf"]],
	]
	let mi = 0
	groups.forEach(function (g, gi) {
		if (gi > 0) {
			const st = document.createElement("li")
			st.className = "title"; st.dataset.heos = "g" + gi
			st.textContent = gi === 1 ? "奥匈 · 单人规则与辅助材料" : (gi === 2 ? "奥斯曼 · 单人规则与辅助材料" : "")
			if (st.textContent) menu.appendChild(st)
		}
		g.forEach(function (it) {
			const li = document.createElement("li")
			li.className = "menu_item"; li.dataset.heos = "m" + (mi++)
			li.textContent = it[0]
			li.addEventListener("click", function () { openDoc(it[1]) })
			menu.appendChild(li)
		})
	})
	;[["奥匈事件牌表", function () { openHeosDeck("he") }],
		["奥斯曼事件牌表", function () { openHeosDeck("os") }],
		["撤销一步", function () { send("undo") }],
		["重新载入对局", function () { location.reload() }],
		["投降…", function () { if (window.confirm("确定投降？本局立即判负。")) send("concede") }]].forEach(function (it, i) {
		const li = document.createElement("li")
		li.className = "menu_item"; li.dataset.heos = "m" + (mi++)
		li.textContent = it[0]
		li.addEventListener("click", function () { it[1]() })
		menu.appendChild(li)
	})
}

function render() {
	const v = window.view
	if (!v || !isCombined()) return
	if (!built) buildBoard()
	/* 席位视角跟随 view.yourRole；Observer / 回放保持默认奥匈 */
	if (v.yourRole === ROLE_OS || v.yourRole === ROLE_HE) seatView = v.yourRole
	/* 2026-12-01 大主图：行动方换人时自动把该方版图置主图；
	 * 用户在任一方回合内手动切过主图后，本回合内不再自动跟进（手动优先）。 */
	const activeSide = sideOf(v)
	if (activeSide !== lastActiveSide) { autoMainSide = true; lastActiveSide = activeSide }
	if (autoMainSide && mainSide !== activeSide) mainSide = activeSide
	renderHeads(v)
	renderMarks(v)
	renderTools(v)
	renderPanel(v)
	renderSide(v)
	renderPending(v)
	renderOver(v)
	/* 0.12.87：本帧所有带 data-tip 的节点一次性挂上富文本悬浮（同单剧本 bindTip 口径）。
	 * 放在最后统一做，节点重建后自动重挂，各渲染函数里不用各写一遍。 */
	;["heoshe", "heosos", "heostray", "heosacts", "heosinfo", "heosswitch", "heosside", "heospanel"].forEach(function (id) {
		const el = $(id)
		if (el) applyTips(el)
	})
	setDocTitle("四面楚歌 · HE×OS 双人合战")
}

/* ---------------- 链式分派：非合战回落 PREV，合战自建 ---------------- */
window.on_init = function (scenario, options, static_view) {
	curScenario = (typeof scenario === "string") ? scenario : (scenario && scenario.id) || null
	if (!isCombined()) {
		if (typeof PREV.init === "function") PREV.init(scenario, options, static_view)
		return
	}
	/* 共用层的菜单/缩放/待决/终局绑定仍要装（下一阶段/待决/终局都靠它）。
	 * 关键：PREV 是 cn→he→…→核心 的整条链，he-play.js 的 isHE() 用
	 * scenario.indexOf("he")===0 判定，「he-os-combined」会被误判成 HE 而抢建版图。
	 * 故传一个谁都不认的中性 id，让各模块直接回落到核心 play.js 的 on_init，
	 * 只装共用绑定、不触发任何既有剧本渲染；外部 curScenario 仍是本剧本。
	 * 再兜一层：临时清空 window.view，杜绝 he-play.js 的 isHE() 第二分支
	 * （读 view.scenario.indexOf("he")===0）在合战 id 上误命中。 */
	const _savedView = window.view
	try {
		window.view = null
		if (typeof PREV.init === "function") PREV.init("__heos_common__", options, static_view)
	} catch (e) { }
	finally { window.view = _savedView }
	try { sessionStorage.setItem("sos:scenario", SCENARIO) } catch (e) { }
	buildTools(); buildBoard(); buildPanel(); buildHeosMenu()
	render()
}
window.on_update = function () {
	if (!isCombined()) { if (typeof PREV.update === "function") PREV.update(); return }
	render()
}
window.on_log = function (text, i) {
	const s = String(text == null ? "" : text)
	if (!isCombined()) {
		if (typeof PREV.log === "function") return PREV.log(text, i)
		const d0 = document.createElement("div"); d0.textContent = s; return d0
	}
	if (typeof window.makeLogNode === "function") return window.makeLogNode(text, i)
	const d = document.createElement("div"); d.textContent = s; d.dataset.kind = "other"; return d
}

/* 主图切换 / 席位视角 / 动作 / 待决：事件委托，innerHTML 重建不丢监听 */
document.addEventListener("click", function (e) {
	const t = e.target
	if (!t || !t.closest || !isCombined()) return
	const hd = t.closest(".heos-mainbtn,.heos-side-main")
	if (hd) { mainSide = hd.dataset.side; autoMainSide = false; render(); return }
	const sw = t.closest("#heosswitch button")
	if (sw) {
		if (sw.dataset.act === "swap") { mainSide = otherSide(mainSide); autoMainSide = false; render(); return }
		if (sw.dataset.act === "info") { openHeosInfo(); return }
		if (sw.dataset.act === "undo") { if (A("undo")) send("undo"); return }
		if (sw.dataset.seat) { seatView = sw.dataset.seat; render(); return }
	}
	const ib = t.closest("button.heos-info-btn")
	if (ib) {
		if (ib.dataset.deck) openHeosDeck(ib.dataset.side)
		else openHeosCard(ib.dataset.side)
		return
	}
	/* 0.12.86：托盘按方折叠——收起只显示「未上场 N」，点开才铺贴图 */
	const tb = t.closest("#heostray [data-tray]")
	if (tb) { trayState[tb.dataset.tray] = !trayState[tb.dataset.tray]; render(); return }
	/* 0.12.86：点版图堆叠 → 纯文字明细（单剧本 openStack 的等价物） */
	const pl = t.closest("[data-pile]")
	if (pl) { openPilePopup(Number(pl.dataset.pile)); return }
	const act = t.closest("#heosacts button[data-verb]")
	if (act && !act.disabled) {
		const val = A(act.dataset.verb)
		if (Array.isArray(val) && val.length) openVerbChooser(act.dataset.verb, val)
		else send(act.dataset.verb)
		return
	}
	const pc = t.closest(".heos-piece[data-front],.heos-f[data-front]")
	if (pc) { openHeosFront(pc.dataset.side, pc.dataset.front); return }
	const opt = t.closest("#pendopts button[data-key]")
	if (opt && !opt.disabled) { send("resolve_choice", opt.dataset.key); return }
})
function takeoverIfNeeded() {
	try {
		const v = window.view
		if (!v || String(v.scenario || "").indexOf(SCENARIO) !== 0) return
		if (document.body.classList.contains("heos") && $("heosdual")) { render(); return }
		curScenario = SCENARIO
		try { sessionStorage.setItem("sos:scenario", SCENARIO) } catch (e) { }
		buildTools(); buildBoard(); buildPanel(); buildHeosMenu(); render()
	} catch (e) { }
}
takeoverIfNeeded()
setTimeout(takeoverIfNeeded, 400)
setTimeout(takeoverIfNeeded, 1500)

/* 测试/调试出口：只读视图状态，不提供改规则的钩子 */
window.__heosUI = {
	SC: SCENARIO,
	mainSide: function () { return mainSide },
	seatView: function () { return seatView },
	setMain: function (s) { if (s === "he" || s === "os") { mainSide = s; autoMainSide = false; render() } },
	setSeat: function (s) { if (s === ROLE_HE || s === ROLE_OS) { seatView = s; render() } },
	/* 事件卡弹窗正文（测试用；真实点击仍走 openHeosCard → openActionPopup） */
	cardHtml: function (side) { return heosCardHtml(side, (window.view || {})[side] || {}) },
	/* 0.12.86：托盘 / 堆叠（第 3 步）只读出口 */
	trayCount: function (side) { return side ? trayCount[side] : trayCount },
	trayOpen: function (side) { return !!trayState[side] },
	setTray: function (side, on) { if (side === "he" || side === "os") { trayState[side] = !!on; render() } },
	pileCount: function () { return pileStore.length },
	pileInfo: function (i) {
		const r = pileStore[i]
		return r ? { side: r.side, title: r.m.title, n: (r.m.items || []).length, mode: r.m.mode || "pile" } : null
	},
}
})()
