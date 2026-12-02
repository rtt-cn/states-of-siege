"use strict"
/* ============================================================================
 * 奥斯曼的日落 · 前端分派层 0.9.0
 *
 * 本文件排在 fj-play.js **之后**加载，链式覆盖 window.on_init / on_update / on_log：
 *   - 非 OS 剧本：原样回落到 fj-play.js 的函数（它自己再分派 FJ / SD），零回归；
 *   - OS 剧本：自己渲染，不调用 SD 的 Board.update / render（view 结构不同）。
 * 不修改 play.js / board.js / fj-play.js 任何一行，不改平台公共文件。
 *
 * 平台契约：
 *   - #prompt 归平台，模块不写；view.actions 必须是对象 {verb:1|[args]}；
 *   - send_action(verb, noun) 按 view.actions[verb] 二次校验；
 *   - #map 固有尺寸 3300x2551 由 CSS 写死（pan_zoom 初始化读它），OS 版图不能改它：
 *     用 #osboard 等比映射到该画布，所有 1:1 像素坐标按 SCALE / OFFSET_Y 换算；
 *   - on_init 不依赖 static_view；回放态 view.actions=null 时只渲染、不自动弹遮罩。
 *
 * 0.9.0：状态标记按 D.MARKERS / D.NARROWS 实测坐标落位渲染（2026-11-10 逐框实读，
 * 无印刷框的标记只进「局面」面板，不编造版图落点）；算子贴图按面义（N-06）切换。
 * 0.9.2：结果框具名标记逐枚上板（政变 / 离屏战斗 / Kut / Dunsterforce / Kaiser 六战）；
 * 离屏战区印刷框摆入待打战斗标记（依据版图印刷 3+/2/5 提示，属呈现层选择）。
 * 0.9.3：全版图印刷框复核 —— theaters 三框 / WAR WEARINESS 专用框按 4x 裁图实测 frame 重排，
 * Sinai Pipeline 按印刷 (unbuilt) 字样双面呈现，情报局 [12.3] 翻面，结果框网格避开印刷标题。
 * ========================================================================== */
;(function () {
const SCENARIO = "ottoman-sunset"
const D = window.OS_DATA
if (!D) return
const PREV = { init: window.on_init, update: window.on_update, log: window.on_log }

/* 卡3 · OS 算子 1:1 放大（2026-11-11）
 * 此前 .os-piece 硬编码 110px(map)=55board；实测印刷轨道方块统一≈60board px
 *（Ankara/Damascus/ANZAC Cove/Baghdad 局部裁图目视 + 颜色掩膜「连通域+方形比过滤」复核；
 * 同色轨道线会被掩膜吸成 140~180px 伪值，已排除）。故算子原已约 92% 填充方块——
 * 卡里「仅占 33~46%、漏乘 scale」是按「格心距 119~167board」当格宽算错的前提；
 * 真按 scale 乘到 219px 会撑爆方块，违反验收「算子外接框在印刷格内」。
 * 本条按卡 step② 目标=min(实测格宽, 0.9×最小格心距)，取 OS_FILL=0.94 与 SD/FJ/WMTE 同量级填充；
 * 整组(piece/cell/site/stack)同比例放大。实测格宽与「是否应改填格心距」待你复看。 */
/* 2026-11-11 改为数据驱动：像素 = D.SIZES（board px）× MAP.scale，前端不再逐处手写。
 * 实测依据：Gallipoli 框 72x75、Sinai 65x50、其余 70x70（保守）、情报局 84x82、
 * 意志轨 61x45、结果框 240x78。旧值 60/56.4 仅占 Gallipoli 框 78%，已作废。 */
const OS_SCALE = (D.MAP && D.MAP.scale) || 1.9879518
/* S5 · G16：回退默认订正为 S2 §5.1 实测 SIZES（cell74/piece68/L72/M42/S26/fort97），
 * 与 D.SIZES / os-data.js:2156-2164 一致；旧 72/64 是西奈格订正前的过时期，
 * 一旦 D.SIZES 缺失会让阿拉伯等战线算子按旧尺寸落位（用户「位置偏」的诱因之一）。
 * D.SIZES 存在时本改动不产生视觉变化，阿拉伯 cells 坐标仍逐点走 f.cells，零臆造。 */
const OS_SIZES = (D && D.SIZES) || { cell: 74, piece: 68, L: 72, M: 42, S: 26, fort: 97 }
const OS_PIECE = Math.round((OS_SIZES.piece || 68) * OS_SCALE)       /* 135 map px */
const OS_CELL_BOX = Math.round((OS_SIZES.cell || 74) * OS_SCALE)     /* 147 */
const OS_SITE_BOX = Math.round(OS_CELL_BOX * 1.42)                   /* 203 */
/* 2026-11-11：堆叠错位由固定 79 map px 改为「算子宽度的 0.2」。
 * 固定 79（≈40 board）在 68 宽的格上会让共享格（Adana/Damascus）两枚算子
 * 各偏出格框 20 board px，看起来像「算子没放在格上」。 */
const OS_STACK_R = 0.2
const OS_PIECE_HALF = OS_PIECE / 2
const OS_CELL_HALF  = OS_CELL_BOX / 2
const OS_SITE_HALF  = OS_SITE_BOX / 2
/* 语义档位 → map px；put/putImg 只收 "XL|L|M|S|fort" 或数字（board px） */
function sizeOf(tok) {
	if (tok == null) return Math.round((OS_SIZES.M || 42) * OS_SCALE)
	if (typeof tok === "number") return Math.round(tok * OS_SCALE)
	const b = { XL: OS_SIZES.piece, L: OS_SIZES.L, M: OS_SIZES.M, S: OS_SIZES.S, fort: OS_SIZES.fort }[tok]
	return Math.round((b || OS_SIZES.M || 42) * OS_SCALE)
}
/* 各战线算子按自身印刷框宽（f.piece 由 build 脚本算好） */
function frontPiece(f) {
	return Math.round((f && f.piece ? f.piece : (OS_SIZES.piece || 64)) * OS_SCALE)
}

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
	if (!Array.isArray(a)) return true
	/* 0.12.44：不带 arg 时问的是「这类动作现在有没有可选项」。
	 * 旧写法 a.indexOf(undefined) 恒为 -1，导致空槽 / 空战区点击一律判成不可放置
	 * （用户：「不是空的吗，怎么放不了」）。 */
	if (arg === undefined || arg === null) return a.length > 0
	return a.indexOf(arg) >= 0
}

let curScenario = null
let built = false
let boardLayer = null, pieceLayer = null, coordLayer = null, markerLayer = null
let showCoords = true, showCells = true

/* 算子面义 → 贴图（N-06 已全核 2026-11-10） */
const UNIT_IMG = {
	"Murray": "sinai-murray.png", "Allenby": "sinai-back.png",
	"Townshend": "mesopotamia-townshend.png", "Maude": "mesopotamia-back.png",
	"Dashkov": "caucasus-dashkov.png", "Nicholas": "caucasus-nicholas.png", "Yudenich": "caucasus-yudenich.png",
	"Hamilton": "gallipoli-hamilton.png", "Hamilton (Post Suvla)": "gallipoli-post-suvla.png",
	"Sarrail": "salonika-sarrail.png", "D'Esperey": "salonika-back.png",
	"Faisal Hussein": "arab-faisal.png", "Lawrence": "arab-back.png",
}
function unitImg(f) {
	let u = UNIT_IMG[f.unit] || (f.img || "").replace("art/os/units/", "")
	if (f.id === "caucasus" && f.reduced) {
		u = f.unit === "Dashkov" ? "caucasus-back.png"
			: f.unit === "Nicholas" ? "caucasus-nicholas-back.png"
			: f.unit === "Yudenich" ? "caucasus-yudenich-back.png" : u
	}
	return "art/os/units/" + u
}

function isOS() {
	if (curScenario && String(curScenario).indexOf(SCENARIO) === 0) return true
	const v = window.view
	return !!(v && v.scenario === SCENARIO)
}
/* 回放模式下不自动弹待决 / 终局遮罩（沿用 play.js 的 inReplay()） */
function inReplay() {
	try { return typeof window.inReplay === "function" ? !!window.inReplay() : (typeof inReplayRaw === "function" && !!inReplayRaw()) }
	catch (e) { return false }
}
function inReplayRaw() {
	/* play.js 的 inReplay 是顶层 function 声明，非 window 属性时的兜底 */
	try { return typeof params !== "undefined" && params && params.mode === "replay" } catch (e) { return false }
}
/* 齿轮菜单：SD 的 buildMenu() 已由 PREV.init 注入一堆本作专属项（中文规则书 PDF、
 * 表格参考…），对 OS 不适用。这里只隐藏模块追加项，保留平台自己的菜单项。 */
function buildOSMenu() {
	const popup = document.querySelector("#toolbar details menu")
	if (!popup) return
	Array.prototype.slice.call(popup.children).forEach(function (li) {
		if (li.dataset && li.dataset.os) return
		if (li.dataset && li.dataset.act) li.style.display = "none"
		else if (li.classList && (li.classList.contains("title") || li.classList.contains("separator"))) li.style.display = "none"
	})
	if (popup.querySelector('[data-os="ostitle"]')) return
	const t = document.createElement("li")
	t.className = "title"; t.dataset.os = "ostitle"; t.textContent = "奥斯曼的日落 · 说明"
	popup.appendChild(t)
	;[["简易流程（10 分钟上手）", openOSDoc.bind(null, "os-quickstart-zh.html")],
		["本作说明与版本口径", openHelp], ["牌表总览（48 张）", openDeckList],
		["局面摘要", openSummary], ["当前事件卡", openCard],
		["战线推进统计", openFrontAdvance], ["算子一览（59 张）", openCounters],
		["奥斯曼中规（中文）", openOSDoc.bind(null, "os-rules-zh.html")],
		["规则书原件（英文 PDF）", openOSDoc.bind(null, "os-rules-original.pdf")],
		["奥斯曼辅助卡（中文）", openOSDoc.bind(null, "os-aide-zh.html")]].forEach(function (it, i) {
		const li = document.createElement("li")
		li.className = "menu_item"; li.dataset.os = "os" + i; li.textContent = it[0]
		li.addEventListener("click", function () { it[1]() })
		popup.appendChild(li)
	})
	/* 会话 3：共享版图文字提示开关（默认关；热区实测后回填 SOS_TIP.ZONES） */
	if (window.SOS_TIP) window.SOS_TIP.installMenu()
}
function cleanFJLeftovers() {
	["fjbtnMore", "fjbtnCard", "fjtoolrow", "fjextra", "fjactions", "fjcoords",
		"fjspacetip", "fjselinfo", "fjstate"].forEach(function (id) {
		const n = $(id); if (n && n.parentNode) n.parentNode.removeChild(n)
	})
}
function toMap(x, y) {
	return { x: x * D.MAP.scale, y: D.MAP.offsetY + y * D.MAP.scale }
}
function setDocTitle(txt) {
	/* 平台 common/client.js 把 document.title 缓存进 window.game_title 并每次覆写，
	 * 只改 document.title 会被冲掉（0.7.12 教训）。 */
	try { document.title = txt; if (typeof window.game_title !== "undefined") window.game_title = txt } catch (e) { }
}

/* ---------------- 版图层 ---------------- */
function buildBoard() {
	const map = $("map")
	if (!map) return
	/* SD/FJ 的 Board.init 已在 PREV.init 里建过 DOM；OS 不用它，整层清空 */
	while (map.firstChild) map.removeChild(map.firstChild)
	document.body.classList.remove("sd", "fj")
	document.documentElement.classList.remove("fjpre")
	document.body.classList.add("os")
	/* #4（用户「这几个框没清掉吗？」+〔门〕P-G01 裁决「全清」）：
	 * 坐标框与 BV 徽章改为**视觉隐藏**，但 `.os-cell` 仍是格位热区（pointer-events/tooltip 必须保留），
	 * 绝不能 display:none。此处只挂开关，样式由 S5 在 play.css 集中落地：
	 *   body.os.os-noframe .os-cell / .os-cell.low / .os-site{border:0;background:transparent}
	 *   body.os.os-noframe .os-piece .os-bv{display:none}  ← 单位 BV 只在悬浮说明里给
	 * 印刷红小旗属版图本身（D.SITES 4 处），不属可清框，一律保留。 */
	document.body.classList.add("os-noframe")
	map.style.background = "var(--board-bg)"

	boardLayer = document.createElement("div")
	boardLayer.id = "osboard"
	boardLayer.style.backgroundImage = "url(" + img(D.BOARD.img) + ")"
	boardLayer.style.top = D.MAP.offsetY + "px"
	boardLayer.style.height = (D.BOARD.h * D.MAP.scale) + "px"
	boardLayer.style.width = (D.BOARD.w * D.MAP.scale) + "px"
	map.appendChild(boardLayer)

	coordLayer = document.createElement("div")
	coordLayer.id = "oscoords"
	map.appendChild(coordLayer)

	pieceLayer = document.createElement("div")
	pieceLayer.id = "ospieces"
	map.appendChild(pieceLayer)

	markerLayer = document.createElement("div")
	markerLayer.id = "osmarkers"
	map.appendChild(markerLayer)

	/* 印刷格位框（客观坐标来自 board_coords.json，低置信格用虚线区分） */
	D.FRONTS.forEach(function (f) {
		f.cells.forEach(function (c) {
			if (c.pos === 0) return
			const p = toMap(c.x, c.y)
			const d = document.createElement("div")
			d.className = "os-cell" + (c.conf === "low" ? " low" : "")
			d.style.width = OS_CELL_BOX + "px"; d.style.height = OS_CELL_BOX + "px"
			d.style.left = (p.x - OS_CELL_HALF) + "px"
			d.style.top = (p.y - OS_CELL_HALF) + "px"
			/* 2026-11-20（用户「这些就没必要给玩家看了吧」）：格位 tooltip 只留战线/格/地名，
			 * 不再把实测订正记录、置信度（c.note / conf）这类开发标注带给玩家。 */
			d.title = f.zh + " " + c.pos + " " + c.name
			coordLayer.appendChild(d)
		})
	})
	/* 战略要地：规则书 §7.5 定名四处 */
	D.SITES.forEach(function (s) {
		const f = D.FRONTS.filter(function (x) { return x.id === s.front })[0]
		if (!f) return
		const c = f.cells.filter(function (x) { return x.pos === s.pos })[0]
		if (!c) return
		const p = toMap(c.x, c.y)
		const d = document.createElement("div")
		d.className = "os-site"
		d.style.width = OS_SITE_BOX + "px"; d.style.height = OS_SITE_BOX + "px"
		d.style.left = (p.x - OS_SITE_HALF) + "px"
		d.style.top = (p.y - OS_SITE_HALF) + "px"
		d.title = "Strategic Site · " + s.name + " [7.5]"
		coordLayer.appendChild(d)
	})
	/* 2026-11-16 H05/H06 + 2026-11-18 用户反馈：点击海峡放置槽 / 离屏战区框，直接弹行动条。
	 * 2026-11-18 修订：① 热区从「印刷防御格 printed」改到真实「放置槽 slots」——用户点空槽
	 *   此前无热区 → 静默（反馈「点空海峡格子没放置弹窗」）；印刷格只读 tooltip，不再误导「点此放置」。
	 *   ② 已建好的槽位 / 已满 2 的战区框去掉 .live 高亮、点击静默（反馈「已建好的高亮没用」）。
	 *   ③ 空槽但当前无动作（AP 不足 / 海峡关闭）时给一句原因提示，不再静默。
	 * 纯显示层——复用 openChooser(A(verb)) 路径，view.actions / verb 语义零改动。 */
	const zoneHalf = Math.round(72 * OS_SCALE / 2)
	const osZones = []
	function zoneWhy(verb) {
		const v = window.view || {}
		if (verb === "resources")
			return ((v.ap || 0) < 2) ? "行动点不足：调配资源需 2 行动 [8.4]。" : "当前没有可放资源的战区框（每框上限 2）。"
		if (verb === "narrows") {
			if (v.markers && v.markers.uboats) return "德国 U 艇已进驻地中海，海峡关闭，不可再放防御 [6.4/#14]。"
			if ((v.ap || 0) < 1) return "行动点不足：放置海峡防御需 1 行动 [8.6]。"
			return "海峡防御当前不可放置（英军已强闯或全部槽位已放）。[8.6]"
		}
		return "当前没有可用行动。"
	}
	/* isLive(v) 只判「该位置尚未建满」；AP/封锁等可用性交给点击时的 can(verb)。 */
	function clickZone(bx, by, half, html, verb, title, hint, isLive) {
		const p = toMap(bx, by)
		const el = document.createElement("div")
		el.className = "os-clickzone"
		el.style.left = (p.x - half) + "px"
		el.style.top = (p.y - half) + "px"
		el.style.width = half * 2 + "px"
		el.style.height = half * 2 + "px"
		tipify(el, html)
		const rec = { el: el, isLive: isLive, live: false }
		osZones.push(rec)
		el.addEventListener("click", function () {
			if (!rec.live) return                       // 已建好 / 已满：不可点
			if (!can(verb)) {                            // 空但当前不可用：给原因提示
				openActionPopup("无法放置", '<p class="os-chooser">' + esc(zoneWhy(verb)) + "</p>")
				return
			}
			openChooser(title, A(verb), hint, verb)
		})
		coordLayer.appendChild(el)
		return rec
	}
	function refreshOSZones() {
		const v = window.view || {}
		osZones.forEach(function (z) {
			z.live = !!(z.isLive && z.isLive(v))
			z.el.classList.toggle("live", z.live)
		})
	}
	window.__refreshOSZones = refreshOSZones
	/* 放置槽（真实可放置格）：5 个空槽点击弹海峡防御行动条；已放的槽不高亮不可点。 */
	D.NARROWS.slots.forEach(function (s) {
		clickZone(s.x, s.y, zoneHalf,
			"<b>海峡防御 · " + esc(s.name) + "</b><br>" +
			(s.kind === "Minefield" ? "雷区" : "炮台") + " BV" + s.bv +
			"；点此放置（1 行动）[8.6]",
			"narrows", "海峡防御 [8.6]",
			"点选一个空槽放置雷区或炮台，耗 1 行动；英军强闯后或 #14 后不可再放。",
			function (v) { return !(v.narrows && v.narrows.placed && v.narrows.placed[s.key]) })
	})
	;((D.MARKERS || {}).theaters || []).forEach(function (t) {
		const f = t.frame || [t.x - 43, t.y - 24, t.x + 43, t.y + 40]
		const cx = Math.round((f[0] + f[2]) / 2), cy = Math.round((f[1] + f[3]) / 2)
		clickZone(cx, cy, Math.round((f[2] - f[0]) / 2),
			"<b>离屏战区 · " + esc(t.key) + "</b><br>点此放 1 个 Resources（2 行动，每框上限 2）[8.4]",
			"resources", "调配资源 [8.4] · " + t.key,
			"在 " + t.key + " 战区放 1 个 Resources，耗 2 行动；每框上限 2，不可框间转移 [8.4]。",
			function (v) { return (v.resources && (v.resources[t.key] || 0)) < 2 })
	})
	built = true
}
function renderPieces(v) {
	if (!pieceLayer) return
	pieceLayer.innerHTML = ""
	const groups = {}
	v.fronts.forEach(function (f) {
		if (!f.active) return
		/* 攻入君堡（0 格）的战线：不写 pos=0（避免牵动计分），只把算子停在君堡格 */
		const x = f.fallen && f.zeroCell ? f.zeroCell.x : f.x
		const y = f.fallen && f.zeroCell ? f.zeroCell.y : f.y
		if (x == null) return
		const p = toMap(x, y)
		const key = Math.round(p.x) + "," + Math.round(p.y)
		;(groups[key] = groups[key] || []).push({ f: f, p: p })
	})
	Object.keys(groups).forEach(function (key) {
		const list = groups[key]
		list.forEach(function (it, i) {
			const f = it.f, p = it.p
			const size = frontPiece(f)
			const half = size / 2
			const off = list.length > 1 ? (i - (list.length - 1) / 2) * size * OS_STACK_R : 0
			const el = document.createElement("div")
			el.className = "os-piece" + (f.id === "sinai" ? " sinai" : "") +
				(f.fallen ? " fallen" : "") + (f.unitChange ? " swap" : "")
			el.style.width = size + "px"; el.style.height = size + "px"
			el.style.left = (p.x + off - half) + "px"
			el.style.top = (p.y - half) + "px"
			el.dataset.front = f.id
			const im = document.createElement("img")
			im.src = img(unitImg(f))
			im.alt = f.unit
			el.appendChild(im)
			/* S5 · G17：装饰性角标收敛（用户「角标不用加吧」，S2 标待核）。
			 * 常显的 .os-lab（战线名/格位）与 .os-swap（换将）并入悬浮说明 / 原生 title，
			 * 信息零丢失；功能性角标 .os-bv 与堆叠 ×N 保留（S2 裁决）。
			 * play.css 已冻结，本处只动 DOM，不新增类名 / 样式。 */
			const badge = document.createElement("span")
			badge.className = "os-bv"
			badge.textContent = "BV" + f.bv
			if (f.unitChange) badge.title = "换将后规则 BV=" + f.bv + "；算子印刷数字为旧面数值 [卡 #17]"
			el.appendChild(badge)
			/* #2d：军队算子也给自定义悬浮说明（旧版只有原生 title，悬停 1s 才出、手机上不出） */
			tipify(el, "<b>" + esc(f.zh) + "（" + esc(f.en) + "）</b><br>当前 " + esc(f.unit) + " · BV" + f.bv +
				" · 第 " + (f.fallen ? 0 : f.pos) + " 格 " + esc(f.fallen ? "君士坦丁堡" : f.cell) +
				(f.unitChange ? "<br>换将：" + esc(f.unitChange.from) + " → " + esc(f.unitChange.to) : "") +
				(f.fallen ? "<br>攻入君堡即判负 [7.6]" : "") +
				(f.reduced ? " · 减面" : "") +
				"<br>点击查看该战线全部格位与攻势按钮")
			el.addEventListener("click", function () { openFront(f.id) })
			pieceLayer.appendChild(el)
		})
	})
}

/* ---------------- 状态标记版图落位（坐标全部来自 D.MARKERS / D.NARROWS 实测） ---------------- */
const NAR_SLOT_IMG = { Dardanos: "marker-dardanos.png", Yildiz: "marker-yildiz.png", Nagara: "marker-nagara.png" }

/* 2026-11-14 S2 实测订正（art/os/board.png 1660×1057；脚本 _work/tools/measure_s2_final.py，
 * 结论 反馈整理-20261114.md §2.1 / 奥斯曼的日落/03_版图坐标.md）：
 *   皇帝会战印刷红框 (745,963)-(816,1033) → 中心 (780.5,998)。旧 MARKERS.kaiser_box (802,1007)
 *     偏右 21.5 / 偏下 9，M=42 的堆叠右半溢出框外正压在河渠上（用户 #3「怎么多了一个 / 放到旁边一点」）。
 *   框右 x818..870 是空带（须避开白字「6」861..883×937..974 与「Suez」x≥878）→ 阶段标记 (844,1002)/52。
 *   Seddulbahir 炮台印刷框 (88..150.5, 853.5..915.5) → 中心 (119.25,884.5)；旧 (100,830) 在框外左上水面
 *     （用户 #5「对准这个炮台压住」），size 72 时四周各溢 ~5px 恰好盖满整框。
 * ⚠ 这三处在 board_coords.json 里仍是旧值：重跑 build_os_data.py 会把 D.MARKERS 打回旧值，
 *   届时须同步 board_coords.json；本轮只在呈现层覆盖，不动生成物、不动 g.resources / 规则层。 */
const S2_FIX = {
	ksBox: [780.5, 998],
	ksPhase: [844, 1002, 52],
	seddul: [127, 886, 72],
}

/* 悬浮说明（#2d 用户 2026-11-14「像 HE 一样加文字悬浮说明」）：
 * OS 的标记只有原生 title（悬停 1s 才出、手机上不出），改用 play.js 的 SOS_TIP 骨架
 * （.sos-tip 样式与开关早已存在，不新增 CSS）。标记层整体 pointer-events:none，
 * 要接 hover 必须逐枚打开 auto —— 只在标记 / 算子上开，格子热区不受影响。 */
function tipify(el, html) {
	if (!el || !html) return el
	el.title = String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
	el.style.pointerEvents = "auto"
	if (window.SOS_TIP && typeof window.SOS_TIP.bind === "function") {
		try { window.SOS_TIP.bind(el, html) } catch (e) { }
	}
	return el
}

/* 实体算子堆叠（#1 用户裁决 2026-11-14「改成实体算子堆叠，然后展开」）
 * 旧做法：多枚同框收成一枚纸牌 + ×N；现在按实物逐枚铺出来。
 *   pile —— 错位 5 board px 叠一摞（>3 枚只铺 3 枚 + 右下角 ×N 角标）；
 *   row  —— 横排（间隔 0.92 倍算子宽，用于「每盒 ≤2 枚」的资源标记）。
 * 点任意一枚 / 角标仍开原有点击展开弹窗（0.10.9 的能力保留）。
 * 坐标用 1660×1057 底图口径（与 D.MARKERS 一致），由 toMap() 换算。 */
const OS_PILE_R = 5, OS_PILE_MAX = 3
function stackPieces(bx, by, items, sizeB, title, note, mode) {
	if (!items || !items.length) return 0
	const size = typeof sizeB === "number" ? sizeB : (OS_SIZES[sizeB] || OS_SIZES.M)
	const row = mode === "row"
	const show = row ? items.length : Math.min(items.length, OS_PILE_MAX)
	/* 2026-11-20：横排（资源标记）改为不互相压字；竖排堆叠仍用 0.92 叠压。 */
	const gap = row ? size * 1.04 : size * 0.92
	for (let i = 0; i < show; i++) {
		const k = i - (show - 1) / 2
		const dx = row ? k * gap : k * OS_PILE_R
		const dy = row ? 0 : k * OS_PILE_R
		const it = items[i]
		const el = putMarkerImg(bx + dx, by + dy, it.img, "", size)
		if (!el) continue
		tipify(el, it.tip || ("<b>" + esc(it.name || "") + "</b>" + (it.detail ? "<br>" + esc(it.detail) : "")))
		if (title) el.addEventListener("click", function (ev) { ev.stopPropagation(); openStack(title, items, note) })
	}
	if (!row && items.length > show) {
		const half = size / 2 - 3
		const p = toMap(bx + (show - 1) / 2 * OS_PILE_R + half, by + (show - 1) / 2 * OS_PILE_R + half)
		const b = document.createElement("div")
		b.className = "os-mk stack"
		b.style.width = sizeOf(20) + "px"; b.style.height = sizeOf(20) + "px"
		b.style.left = p.x + "px"; b.style.top = p.y + "px"
		b.innerHTML = '<span class="cnt">×' + items.length + "</span>"
		b.title = title || ""
		b.addEventListener("click", function (ev) { ev.stopPropagation(); openStack(title, items, note) })
		markerLayer.appendChild(b)
	}
	return show
}

/* 0.10.9：算子堆叠-展开。结果框 / 战区小图 多枚同框时收成一枚带计数徽标，
 * 点击在弹窗里逐枚展开（贴图 + 名称 + 落点说明）。仅 OS 生效，不动其他剧本。 */
let _stackModal = null
function ensureStackModal() {
	if (_stackModal) return _stackModal
	const m = document.createElement("div")
	m.id = "osstack"; m.className = "modal"; m.hidden = true
	m.innerHTML = '<div class="mbox"><h3 id="osstackTitle"></h3>'
		+ '<div id="osstackBody" class="sgrid"></div>'
		+ '<div class="snote" id="osstackNote"></div>'
		+ '<div style="text-align:right;padding:0 12px 10px"><button id="osstackClose" class="ghost" type="button">关闭</button></div></div>'
	m.addEventListener("click", function (ev) { if (ev.target === m) m.hidden = true })
	document.body.appendChild(m)
	m.querySelector("#osstackClose").addEventListener("click", function () { m.hidden = true })
	_stackModal = m
	return m
}
function openStack(title, items, note) {
	const m = ensureStackModal()
	m.querySelector("#osstackTitle").textContent = title
	m.querySelector("#osstackNote").textContent = note || ""
	const body = m.querySelector("#osstackBody")
	body.innerHTML = items.map(function (it) {
		const imgHtml = it.img ? '<img src="' + esc(img(it.img)) + '" alt="">' : '<div class="sn" style="color:#999">无贴图</div>'
		return '<div class="scard">' + imgHtml
			+ '<div class="sn">' + esc(it.name || "") + '</div>'
			+ (it.detail ? '<div class="sd">' + esc(it.detail) + '</div>' : '') + '</div>'
	}).join("")
	m.hidden = false
}
/* 0.12.14：旧的 stackToken（一摞收成一枚纸牌 + ×N）已被 stackPieces 取代。
 * 用户 2026-11-14 明确「改成实体算子堆叠，然后展开」——只留计数牌看不见是什么算子，
 * 与 HE 的呈现不一致。此处不再保留旧函数，避免后续误用。 */

/* ---------------- 状态标记：算什么（0.12.85 抽出，合战局复用） ----------------
 * window.SOS_osMarks(v) 只回答「有哪些标记、落在 1660×1057 底图哪一点」，返回描述数组；
 * renderMarkers 只负责把它们落成 DOM。合战局 heos-play.js 消费同一份描述、按窗格 scale 落位，
 * 单剧本与合战不再各写一套标记坐标（第 2 步：抽共用落位函数）。
 * 描述口径：
 *   kind=img   贴图标记（可带 coup 角标 / 点击 / tipify 附加位）
 *   kind=chip  纯文字小牌（(unbuilt) / ×N 计数）
 *   kind=pile  实体算子堆叠（点击展开弹窗）
 *   kind=tray  未上场托盘（合战局第 3 步再定）
 *   x/y = 1660×1057 底图原像素；anchor="tl"（沿用 OS 的 toMap 左上角锚点口径）；
 *   w/h = 版图 px（= sizeOf()，合战 pane 3256 ≈ 底图 3300 可直接用）；tok = 原尺寸档，落 DOM 时还原。
 * 只读 view（规则层零改），不碰 DOM。 */
function osTokWH(tok) {
	if (tok == null) { const s = sizeOf("M"); return { w: s, h: s } }
	if (typeof tok === "object") return { w: sizeOf(tok.w), h: sizeOf(tok.h == null ? tok.w : tok.h) }
	const s = sizeOf(tok)
	return { w: s, h: s }
}
function SOS_osMarks(v) {
	v = v || {}
	const MK = D.MARKERS
	const out = []
	function pushImg(bx, by, rel, title, opt, cls, extra) {
		const tok = opt == null ? "L" : opt
		const wh = osTokWH(tok)
		const m = {
			kind: "img", file: rel, x: bx, y: by, anchor: "tl", tok: tok, w: wh.w, h: wh.h,
			tip: title || "", cls: cls || "",
		}
		if (extra) Object.keys(extra).forEach(function (k) { m[k] = extra[k] })
		out.push(m)
		return m
	}
	function pushChip(bx, by, cls, html, title, opt, style) {
		const tok = opt == null ? "M" : opt
		const wh = osTokWH(tok)
		out.push({
			kind: "chip", x: bx, y: by, anchor: "tl", tok: tok, w: wh.w, h: wh.h,
			cls: cls, html: html, tip: title || "", style: style || null,
		})
	}
	function pushPile(bx, by, items, sizeB, title, note, mode) {
		const wh = osTokWH(sizeB)
		out.push({
			kind: "pile", x: bx, y: by, anchor: "tl", items: items || [], size: sizeB,
			w: wh.w, h: wh.h, title: title || "", note: note || "", mode: mode || "pile",
		})
	}
	/* 国家意志标记（轨 9 格，v 钳到 [-3,5]，5+ 用最后一格） */
	const wv = Math.max(-3, Math.min(5, v.will))
	const wb = MK.will_track.boxes.filter(function (b) { return b.v === wv })[0]
	if (wb) pushImg(wb.x, MK.will_track.y, "art/os/units/marker-national-will.png",
		"国家意志 " + (v.will > 0 ? "+" : "") + v.will + " [10.0]" + (v.will > 5 ? "（5+ 格）" : ""), "M")
	/* 结果框：已结算的具名标记逐枚上板 [6.2]/[6.3]/[10.0]
	   4x 裁图 + 暗边框投影实测：框上下边 y=132/240，印刷标题带 y≈140..178，中心 y=187。
	   2026-11-12（R09）：印刷区 240×78 是整块空白（无分格），旧逻辑 ≥2 枚就收成堆叠太保守；
	   改为 3 列 × 2 行共 6 席逐枚摆放，超过 6 枚才在第 6 席收一枚带计数的堆叠。 */
	MK.outcome_boxes.forEach(function (b) {
		const list = (v.boxMarkers || []).filter(function (m) { return m.box === b.key })
		const n = v.boxes[b.key] || 0
		if (n <= 0 && list.length <= 0) return
		const items = list.map(function (m, i) {
			return { img: m.img, name: m.name, detail: "→ " + b.key + " 框 (" + (i + 1) + "/" + list.length + ") [6.3]/[10.0]" }
		})
		if (list.length < n) items.push({ name: "另有 " + (n - list.length) + " 枚（旧存档仅计数，无具名标记）", detail: b.key + " 框" })
		const f = b.frame || [b.x - 120, b.y - 39, b.x + 120, b.y + 39]
		const cap = 6
		/* 1–3 枚排一行（标记可放到 ~60 board，接近算子大小）；4–6 枚才排 3 列 × 2 行缩小。 */
		const ROWS = items.length <= 3 ? 1 : 2
		const COLS = 3, PAD = 4
		const sw = (f[2] - f[0] - 2 * PAD) / COLS
		const sh = (f[3] - f[1] - 2 * PAD) / ROWS
		const slot = function (i) {
			return {
				x: f[0] + PAD + (i % COLS + 0.5) * sw,
				y: f[1] + PAD + (Math.floor(i / COLS) + 0.5) * sh
			}
		}
		const ms = Math.min(sw, sh) * 0.86
		if (items.length <= cap) {
			items.forEach(function (it, i) {
				const s = slot(i)
				if (it.img) pushImg(s.x, s.y, it.img, (it.name || "") + " → " + b.key + " 框 [6.3]/[10.0]", ms, "boxmk")
				else pushChip(s.x, s.y, "chip on", "×" + n, b.key + " 框：" + n + " 枚（旧存档仅计数）", "S")
			})
		} else {
			items.slice(0, cap - 1).forEach(function (it, i) {
				const s = slot(i)
				if (it.img) pushImg(s.x, s.y, it.img, (it.name || "") + " → " + b.key + " 框 [6.3]/[10.0]", ms, "boxmk")
				else pushChip(s.x, s.y, "chip on", "×" + n, b.key + " 框", "S")
			})
			const s = slot(cap - 1)
			const rest = items.slice(cap - 1)
			pushPile(s.x, s.y, rest, ms, b.key + " 框：还有 " + rest.length + " 枚（点击展开）",
				"每枚标记 = 一次已结算的具名战斗（政变 / 离屏战斗 / Kut / Dunsterforce / Kaiser 六战等）。", "pile")
		}
	})
	/* 离屏资源与待打战斗标记：按 4x 裁图实测的印刷框 frame 排布。
	   旧 t.x/t.y 整体偏右上约 40-60px（0.9.2 待打标记溢出框外的根因），已订正；
	   frame = [x0,y0,x1,y1]，框内字带 = y0+6..y0+28，数字小字在框下方。 */
	const THEATER_CAP = { Western: 3, Naval: 2, Eastern: 5 }   /* 版图印刷 3+ / 2 total / 5 total；"+" 待核 */
	function theaterFrame(t) {
		return t.frame || [t.x - 43, t.y - 24, t.x + 43, t.y + 40]
	}
	/* 离屏资源 + 待打战斗标记：合并进每战区一组，多枚同框收成堆叠（点击展开），
	   单枚时仍按原印刷框位置摆放。依据 = 版图印刷数字 + 用户 2026-11-10 指令；
	   属呈现层摆放选择，不改规则状态、不参与判定。已结算清单来自 view.battles。 */
	const usedBattle = {}
	;(v.battles || []).forEach(function (bt) { if (bt.key) usedBattle[bt.key] = true })
	const pendingByTheater = { Western: [], Naval: [], Eastern: [] }
	;(D.CARDS || []).forEach(function (c) {
		const a = c.opArg
		if (c.op !== "theater" || !a || !a.img || !a.theater) return
		if (usedBattle[a.name]) return
		if (pendingByTheater[a.theater]) pendingByTheater[a.theater].push(Object.assign({}, a, {
			no: c.no, epoch: c.epoch,
			/* #2c：该卡所属时段是否已洗入牌堆（只读 view.deck.unlocked，不动规则层） */
			unlocked: !!((v.deck && v.deck.unlocked) || {})[c.epoch],
		}))
	})
	MK.theaters.forEach(function (t) {
		const f = theaterFrame(t)
		const cx = Math.round((f[0] + f[2]) / 2)
		/* 上排 = 待打战斗标记（实物算子逐枚堆叠，>3 枚带 ×N 角标）；
		   下排 = 资源标记（每盒 ≤2 枚横排）。
		   两组分开是用户 #2b 的要求「在对应战区放资源时，旁边放资源算子」——
		   旧版把资源与待打标记混成同一摞、且资源借用了德国参谋贴图的名字，
		   现在贴图层各归各的（g.resources[t] 零改动）。 */
		/* S5 · G09：待打标记按 a.unlocked 分成「已洗入 / 尚未洗入」两堆（纯显示层，规则层零改）。
		 * 只读 view.deck.unlocked（公开状态），不揭示牌堆顺序；两堆在印刷框内左右分列，
		 * 单堆时回到框中心避免看起来偏位。分列偏移属呈现层排布选择，标「推定，待核」。 */
		const pending = (pendingByTheater[t.key] || []).slice(0, THEATER_CAP[t.key] || 5)
		const toBattleItem = function (a) {
			return {
				img: a.img,
				name: a.name + "（BV" + a.bv + "）",
				detail: t.key + " 战区待打 [6.3] · " + a.epoch + (a.unlocked ? " · 已在牌堆" : " · 尚未洗入"),
				tip: "<b>" + esc(a.name) + "</b> BV" + a.bv +
					"<br>" + esc(t.key) + " 战区待打离屏战斗 [6.3]" +
					"<br>时段：" + esc(a.epoch) + (a.unlocked ? "（已洗入当前牌堆）" : "（尚未洗入牌堆）"),
				unlocked: !!a.unlocked,
			}
		}
		const joined = pending.filter(function (a) { return a.unlocked }).map(toBattleItem)
		const waiting = pending.filter(function (a) { return !a.unlocked }).map(toBattleItem)
		const nRes = Math.min(v.resources[t.key] || 0, 2)
		const res = []
		for (let i = 0; i < nRes; i++) res.push({
			img: "art/os/units/marker-german-staff.png",
			name: t.key + " 战区 Resources " + (i + 1) + "/" + nRes,
			detail: "+1 DRM/个 [6.3]，可总参清算 [8.7]",
			tip: "<b>Resources · 资源标记</b><br>" + esc(t.key) + " 战区 " + nRes + " 枚（上限 2）" +
				"<br>离屏战斗每枚 +1 DRM（上限 +2）[6.3]；总参可回收换预备 AP [8.7]",
		})
		const frameW = f[2] - f[0]
		if (joined.length) {
			pushPile(waiting.length ? f[0] + frameW * 0.26 : cx, f[1] + 34, joined, 46,
				t.key + " 战区：已洗入牌堆 " + joined.length + " 枚（点击展开）",
				"这些待打标记的时段卡已洗入当前牌堆 [6.3]；与「尚未洗入」分堆摆放，逐枚看名称 / BV / 时段。", "pile")
		}
		if (waiting.length) {
			pushPile(joined.length ? f[0] + frameW * 0.74 : cx, f[1] + 34, waiting, 46,
				t.key + " 战区：尚未洗入 " + waiting.length + " 枚（点击展开）",
				"时段卡尚未洗入当前牌堆，仅作待打标记预览；不揭示牌堆顺序（隐藏信息）。", "pile")
		}
		if (res.length) {
			/* 2026-11-16 · H12：资源算子从「框内下沿」移到「框外下方」，不再压住印刷字带。
			 * 2026-11-20（用户「资源和政变算子是不是太小了」）：26 → 44 board，
			 * 与印刷框宽（~86）相称；两枚横排仍放得下。 */
			pushPile(cx, f[3] + 24, res, 44,
				t.key + " 战区：Resources " + res.length + " 枚（点击展开）",
				t.key + " 战区的资源标记（每枚 +1 DRM，上限 2）；总参可回收换预备 AP [8.7]。", "row")
		}
	})
	/* 情报局标记（Turkey/India/Persia/Afghanistan 四框）
	 * 2026-11-11：翻面只由可选规则 [12.3] 决定（+1 面 / +2 面），与所在框无关；
	 * 政变成功的国家在对应框图右下角加一枚 0.45x 政变小算子（呈现层，规则上标记进 Victories）。 */
	if (v.markers.intel) {
		const ib = MK.intel_boxes.filter(function (b) { return b.key === v.markers.intel })[0]
		if (ib) {
			const opt123 = (v.opts || []).indexOf("12.3") >= 0
			pushImg(ib.x, ib.y, "art/os/units/" + (opt123 ? "marker-intel-123.png" : "marker-intel.png"),
				"Intelligence Bureau for the East @ " + ib.key + " [8.5]" +
				(ib.key === "Turkey" ? "；对 1 格战线攻势 " + (opt123 ? "+1 DRM（[12.3] 翻面）" : "+2 DRM") : "；该国有政变时 +2 DRM [6.2]") +
				"；当前显示 " + (opt123 ? "+1 面（已启 [12.3]）" : "+2 面（未启 [12.3]）"), "L")
		}
	}
	/* 2026-11-16 · H07：政变算子改为贴在情报局框的右下角（不再压住框心的情报局标记），
	 * 并按 view.markers.coup / coupOut 显示「已加入 Victories / 已移出游戏」状态。
	 * 状态位只由规则层记账，不参与任何判定（纯呈现）。 */
	const coups = v.markers.coup || {}
	const coupsOut = v.markers.coupOut || {}
	Object.keys(coups).concat(Object.keys(coupsOut)).forEach(function (k) {
		if (!coups[k] && !coupsOut[k]) return
		const b = MK.intel_boxes.filter(function (x) { return x.key === k })[0]
		if (!b) return
		const ok = !!coups[k]
		const fr = b.frame || [b.x - b.w / 2, b.y - b.h / 2, b.x + b.w / 2, b.y + b.h / 2]
		/* 2026-11-20（用户「政变算子太小」）：S(26) → 36，仍作情报局框的角标，
		 * 不遮住框心的情报局算子（框内宽 84，L 面 72）。 */
		const coupSize = 36
		pushImg(fr[2] - coupSize / 2 - 2, fr[3] - coupSize / 2 - 2, "art/os/units/marker-coup-" + k.toLowerCase() + ".png",
			"<b>" + k + " 政变</b> [6.2]<br>" + (ok
				? "掷骰成功 → 标记已<b>加入</b> Victories 框"
				: "掷骰失败 → 标记已<b>移出游戏</b>（本局不再出现）") +
			"<br><span style='opacity:.7'>此处仅作战线示意，不改变状态</span>", coupSize, null,
			{ gone: !ok, badgeText: ok ? "入" : "移", bindTipTitle: true })
	})
	/* Narrows：印刷防御摧毁标记 / 放置槽 / Fortitude / U-boats */
	D.NARROWS.printed.forEach(function (d) {
		if (!d.destroyable || !v.markers.seddulbahirDestroyed) return
		/* #5（用户「对准这个炮台压住」）：标记压住印刷炮台。S2 实测框 (88..150.5, 853.5..915.5)、
		 * 中心 (119.25,884.5)，size 72 时四周各溢 ~5px 恰好盖满整框；旧锚 (100,830) 在框外水面。 */
		const fx = (d.key === "Seddulbahir") ? S2_FIX.seddul : [d.x, d.y, 72]
		pushImg(fx[0], fx[1], "art/os/units/marker-seddulbahir-destroyed.png",
			"Seddulbahir 炮台 Destroyed [8.6 / #11]" +
			(v.gallipoliEvacuated && (v.opts || []).indexOf("12.10") >= 0 ? "；[12.10] 可花 1 行动重建" : ""), fx[2])
	})
	D.NARROWS.slots.forEach(function (s) {
		if (!v.narrows.placed || !v.narrows.placed[s.key]) return
		const im = s.kind === "Minefield" ? "marker-minefield.png" : (NAR_SLOT_IMG[s.key] || "marker-nagara.png")
		pushImg(s.x, s.y, "art/os/units/" + im, s.name + "（" + s.kind + " BV" + s.bv + "）[8.6]")
	})
	if (v.narrows.fortitude != null) {
		const ft = D.NARROWS.fortitudeTrack.filter(function (b) { return b.v === Math.max(0, v.narrows.fortitude) })[0]
		if (ft) pushImg(ft.x, ft.y, "art/os/units/marker-fortitude.png",
			"British Fortitude = " + v.narrows.fortitude + " [6.4]" + (v.narrows.attempts > 1 ? "（第 " + v.narrows.attempts + " 次尝试）" : ""), "L")
	}
	if (v.markers.uboats) pushImg(D.NARROWS.uboatsBox.x, D.NARROWS.uboatsBox.y,
		"art/os/units/marker-uboats.png", "U-boats：海峡关闭 [6.4 / #14]", "L")
	/* Kaiserschlacht 提示标记 / [12.11] 英潜艇（同一 holding box，相邻摆放）
	 * #3（用户「放到旁边一点」）：阶段标记移到印刷框右侧空带 (844,1002)/52，
	 * 不再压在 6 枚会战算子的堆叠上；S2 实测右带 x818..870 无印刷墨（已避开白字「6」与「Suez」）。 */
	if (v.kaiser.active) pushImg(S2_FIX.ksPhase[0], S2_FIX.ksPhase[1], "art/os/units/marker-kaiserschlacht.png",
		"Kaiserschlacht 进行中：每回合第 5 阶段西线离屏战斗 [9.0 / 卡 #45]", S2_FIX.ksPhase[2])
	if (v.subsActive) pushImg(S2_FIX.ksBox[0] + 24, S2_FIX.ksBox[1], "art/os/units/marker-submarines.png",
		"British Submarines [12.11]：每回合 Kaiser 阶段掷骰，1 则移除 1 个 Resources", "L")
	/* Yildirim（余量枚数横排）。2026-11-11：改为可点击——此前只是静态贴图，
	 * 玩家看到 3 枚标记却不知道能做什么、点也没反应（用户反馈「YLD 算子无法使用」）。 */
	const ny = v.markers.yildirim || 0
	for (let i = 0; i < ny; i++) {
		pushImg(MK.yildirim_box.x - 44 + i * 44, MK.yildirim_box.y + 30, "art/os/units/marker-yildirim.png",
			"Yildirim 标记（剩余 " + ny + " 枚）— 点击查看用法 [7.4 / #34]", "M", null, {
			clickable: true,
			onclick: function (ev) {
				ev.stopPropagation()
				openInfo("Yildirim 标记 ×" + ny, '<div class="os-help">' +
					"<p>#34 获得 <b>3 枚</b> Yildirim 标记。西奈或美索不达米亚单位<b>每次推进</b>时，" +
					"可在<b>通过全部检定之后</b>选择消耗 1 枚，抵消这一次前进（单位留在原格）[7.4]。</p>" +
					"<p>每用 1 枚移除 1 枚，共 3 次；不是一次性道具。用完后标记从版图上消失。</p>" +
					"<p>当前剩余：<b>" + ny + " 枚</b>。触发时机是军队移动阶段的推进结算，届时会弹出" +
					"「是否消耗 1 枚 Yildirim」的待决框。</p></div>")
			},
		})
	}
	/* Sinai Pipeline 双面：版图印刷 "Sinai Pipeline (unbuilt)"，#23 建成翻为 Pipeline Complete。
	   4x 裁图确认 unbuilt / built 为同一印刷框；无 unbuilt 贴图，用直角白底黑字文字牌（不造素材）。
	   依据 = 版图印刷字样（用户 2026-11-10 裁决）+ #23 卡面明文。 */
	/* S5 · G14：版图印刷已有 "Sinai Pipeline (unbuilt)"，白底黑框文字牌多余。
	 * 收敛为透明注记（挂 S4 冻结的 .sos-decor，play.css 零改动）；实体标记在建成前
	 * 放进「未上场算子」托盘（放旁边），卡 #23 建成后才上格中心（S2 采用锚点 988,810）。 */
	if (v.markers.pipeline) pushImg(MK.pipeline_box.x, MK.pipeline_box.y, "art/os/units/marker-pipeline.png",
		"Sinai Pipeline 已建成 [7.3 / #23]：卡 #23 建成后上格（翻面自印刷 unbuilt 框）", "L")
	else {
		pushChip(MK.pipeline_box.x, MK.pipeline_box.y, "chip unbuilt sos-decor",
			"(unbuilt)",
			"依据=版图印刷 Sinai Pipeline (unbuilt) 字样；实体标记放旁边，#23 建成后才上格 [7.3]", { w: 104, h: 44 },
			{ fontSize: "11px", lineHeight: "1.05", whiteSpace: "nowrap", textAlign: "center" })
	}
	/* Gaza-Beersheba 要塞（西奈 4 格上；Weakened 用背面） */
	if (v.markers.fortification > 0) {
		const weak = v.markers.fortification >= 2
		const sinaiF = (D.FRONTS || []).filter(function (f) { return f.id === "sinai" })[0]
		const gaza = sinaiF ? (sinaiF.cells || []).filter(function (c) { return /Gaza/i.test(c.name || "") })[0] : null
		pushImg(gaza ? gaza.x : 1110, gaza ? gaza.y : 960,
			"art/os/units/" + (weak ? "marker-fortification-weakened.png" : "marker-fortification.png"),
			"Fortification Gaza-Beersheba" + (weak ? "（Weakened，下次突破后移除）" : "") + " [7.4 / #22]", "M")
	}
	/* War Weariness：4x 裁图实测到独立印刷框（WAR WEARINESS -1 DRM），中心 (452,355)；
	   依据 = 版图印刷字样（用户 2026-11-10 裁决）+ 卡 #41「Off-Map Battles holding boxes 区」明文。
	   旧 war_weariness_spot(195,390) 保留作缺失时的回退，不删。 */
	if (v.markers.warWeariness) {
		const ww = (MK.war_weariness_box && MK.war_weariness_box.conf !== "low")
			? MK.war_weariness_box : MK.war_weariness_spot
		pushImg(ww.x, ww.y, "art/os/units/marker-war-weariness.png",
			"War Weariness：离屏战斗 −1 DRM [6.3 / #41]", "L")
	}
	/* S5 · G15（C-05 根因）：卡 #30 只置 g.markers.asiaKorps，旧版全文件零绘制
	 * marker-asia-korps.png，于是算子恒显示「暂未上场」。按 [8.8] 明文实体上板；
	 * 锚点取 D.COUNTERS 自带的 idle 定义（yildirim_box 986,577 + dy58 = 986,635，
	 * 即 S2 §5.1 采用值），不新增 / 臆造坐标。规则层零改；文本标识由 S6 补并标待核。 */
	if (v.markers && v.markers.asiaKorps) {
		const ak = (D.COUNTERS || []).filter(function (c) { return c.key === "marker-asia-korps" })[0]
		let ax = MK.yildirim_box.x, ay = MK.yildirim_box.y
		if (ak && ak.idle && ak.idle.anchor === "yildirim_box") {
			ax = MK.yildirim_box.x + (ak.idle.dx || 0)
			ay = MK.yildirim_box.y + (ak.idle.dy || 0)
		}
		pushImg(ax, ay, "art/os/units/marker-asia-korps.png",
			"Asia Korps 亚洲军团 [8.8 / #30]：可在任意后续回合指定 1 条战线，本回合对其所有攻势 +1 DRM", "M", null,
			{ tipHtml: "<b>亚洲军团 Asia Korps</b><br>卡 #30 获得；可在任意后续回合（含到达当回合）" +
				"指定 1 条战线，本回合对其所有 Offensive +1 DRM [8.8]" })
	}

	/* 暂未上场且已指定落点的算子：按相关位置收成堆叠（点击展开）。
	 * S5 · G31：与未上场托盘 / 算子一览同源判「本帧已绘制贴图」——
	 * 抽成描述后不再靠扫 DOM 的顺序，直接用「已产出的描述 + 算子层」算，
	 * 结果与旧 usedCounterImgs() 等价（托盘 mountOSTray 仍走 DOM 扫描，口径一致）。 */
	function usedFilesNow() {
		const used = {}
		const putOne = function (f) { if (f) used[String(f).split("/").pop().split("?")[0]] = true }
		const layer = $("ospieces")
		if (layer && typeof layer.querySelectorAll === "function") {
			Array.prototype.forEach.call(layer.querySelectorAll("img"), function (im) {
				putOne(im.getAttribute("src") || "")
			})
		}
		out.forEach(function (m) {
			if (m.kind === "img") putOne(m.file)
			else if (m.kind === "pile") (m.items || []).forEach(function (it) { putOne(it.img) })
		})
		return used
	}
	if (D.COUNTERS) {
		const used = usedFilesNow()
		const groups = {}
		D.COUNTERS.forEach(function (c) {
			if (!c.idle) return
			/* #3：`kaiser-gb1`（zh 明写「英军 4（备用）」）是备用印刷件，规则层从不使用
			 *（全项目只有 os-data.js 的 COUNTERS 出现该 key）→ 显示层不计入闲置堆叠，
			 * 于是会战框里是 6 枚而不是 7 枚。不改 D.COUNTERS 数据。 */
			if (c.key === "kaiser-gb1") return
			/* S5 · G15：已获得亚洲军团时它已实体上板，不再混进「暂未上场」堆叠（双重保险） */
			if (c.key === "marker-asia-korps" && v.markers && v.markers.asiaKorps) return
			const file = c.img.split("/").pop()
			if (used[file]) return
			;(groups[c.idleGroup] = groups[c.idleGroup] || []).push(c)
		})
		Object.keys(groups).forEach(function (g) {
			const list = groups[g]
			const sp = list[0].idle
			let anchor = null
			if (sp.anchor === "yildirim_box") anchor = D.MARKERS.yildirim_box
			else if (sp.anchor === "kaiser_box") {
				/* S2 实测：印刷框中心 (780.5,998)；旧数据 (802,1007) 偏右偏下，堆叠溢出框外 */
				anchor = { x: S2_FIX.ksBox[0], y: S2_FIX.ksBox[1] }
			}
			else if (sp.anchor === "uboatsBox") anchor = D.NARROWS.uboatsBox
			else if (sp.anchor === "gallipoli4") {
				const gf = D.FRONTS.filter(function (f) { return f.id === "gallipoli" })[0]
				anchor = gf ? gf.cells.filter(function (c) { return c.pos === 4 })[0] : null
			}
			if (!anchor) return
			const items = list.map(function (c) {
				return { img: c.img, name: c.zh, detail: "暂未上场 · " + c.source,
					tip: "<b>" + esc(c.zh) + "</b><br>暂未上场（" + esc(c.source) + "）" }
			})
			/* #1：逐枚实体算子铺出来（不再用一枚「×N」纸牌代表整摞），点任意一枚开原弹窗 */
			pushPile(anchor.x + (sp.dx || 0), anchor.y + (sp.dy || 0), items, "M",
				"暂未上场的算子：" + list.length + " 枚（点击展开）",
				"按相关位置堆放：亚洲军团→Yildirim 框、凯末尔→加里波利、皇家海军→海峡、皇帝会战→会战框。", "pile")
		})
	}
	return out
}

/* 消费描述数组落 DOM（单剧本口径：坐标 / 尺寸 / 贴图 / tooltip 与抽离前逐字一致） */
function renderMarkers(v) {
	if (!markerLayer) return
	markerLayer.innerHTML = ""
	function put(bx, by, cls, html, title, opt) {
		const p = toMap(bx, by)
		const el = document.createElement("div")
		el.className = "os-mk " + cls
		let w, h
		if (opt == null) { w = h = sizeOf("M") }
		else if (typeof opt === "string") { w = h = sizeOf(opt) }
		else if (typeof opt === "number") { w = h = sizeOf(opt) }
		else { w = sizeOf(opt.w); h = sizeOf(opt.h == null ? opt.w : opt.h) }
		el.style.width = w + "px"
		el.style.height = h + "px"
		el.style.left = p.x + "px"
		el.style.top = p.y + "px"
		el.innerHTML = html
		if (title) el.title = title
		markerLayer.appendChild(el)
		return el
	}
	function putImg(bx, by, rel, title, opt, cls) {
		return put(bx, by, "img " + (cls || ""), '<img src="' + img(rel) + '" alt="">', title, opt == null ? "L" : opt)
	}
	SOS_osMarks(v).forEach(function (m) {
		/* 实体堆叠：逐枚算子 + 点击展开，仍是原 stackPieces 实现 */
		if (m.kind === "pile") {
			stackPieces(m.x, m.y, m.items, m.size, m.title, m.note, m.mode)
			return
		}
		/* 纯文字小牌：(unbuilt) / 旧存档 ×N */
		if (m.kind === "chip") {
			const el = put(m.x, m.y, m.cls, m.html, m.tip, m.tok)
			if (el && m.style) Object.keys(m.style).forEach(function (k) { el.style[k] = m.style[k] })
			return
		}
		const el = putImg(m.x, m.y, m.file, m.tip, m.tok, m.cls)
		if (!el) return
		if (m.gone) el.classList.add("gone")
		if (m.badgeText) {
			const bg = document.createElement("span")
			bg.className = "coup-badge"
			bg.textContent = m.badgeText
			el.appendChild(bg)
		}
		if (m.clickable) {
			el.style.pointerEvents = "auto"
			el.style.cursor = "pointer"
		}
		/* 政变角标：原版在这里直接绑 SOS_TIP（用 el.title 的原始文案） */
		if (m.bindTipTitle && window.SOS_TIP && window.SOS_TIP.bind) {
			el.style.pointerEvents = "auto"
			try { window.SOS_TIP.bind(el, el.title) } catch (e) { }
		}
		if (m.tipHtml) tipify(el, m.tipHtml)
		if (m.onclick) el.addEventListener("click", m.onclick)
	})
	mountOSTray(v)
}

/* 模块级：在标记层放一张贴图（renderMarkers 的 putImg 是局部函数，外部不可用） */
function putMarkerImg(bx, by, rel, title, tok) {
	if (!markerLayer) return null
	const p = toMap(bx, by)
	const el = document.createElement("div")
	el.className = "os-mk img"
	const sm = sizeOf(tok || "M")
	el.style.width = sm + "px"; el.style.height = sm + "px"
	el.style.left = p.x + "px"; el.style.top = p.y + "px"
	el.innerHTML = '<img src="' + img(rel) + '" alt="">'
	if (title) el.title = title
	markerLayer.appendChild(el)
	return el
}
/* 暂未上场且已指定落点的算子：按相关位置收成堆叠（点击展开）。 */
/* S5 · G31：抽出「本帧已绘制贴图文件名」扫描，供闲置堆叠 / 未上场托盘 / 算子一览共用，
 * 保证三处同源，不会把已上板的算子又算成「暂未上场」。 */
function usedCounterImgs() {
	const used = {}
	;["ospieces", "osmarkers"].forEach(function (id) {
		const layer = $(id); if (!layer) return
		Array.prototype.forEach.call(layer.querySelectorAll("img"), function (im) {
			const n = (im.getAttribute("src") || "").split("/").pop().split("?")[0]
			if (n) used[n] = true
		})
	})
	return used
}
/* S5 · G31：OS 挂接 S4 抽出的通用「未上场算子」托盘（类名已冻结，play.css 零改动）。
 * items 全部来自 D.COUNTERS 已登记的 idle 贴图 + 未建成的输油管标记（真实素材），
 * 绝不编造算子；已上板的由 usedCounterImgs() / 状态位排除。
 * 复核 S4 待核项③：FJ/WMTE 因无独立闲置数据仍挂空托盘标待核，OS 有数据故挂实物。 */
function mountOSTray(v) {
	const host = $("map")
	if (!host || !window.SOSTray || typeof window.SOSTray.mount !== "function") return
	const used = usedCounterImgs()
	const items = []
	;(D.COUNTERS || []).forEach(function (c) {
		if (!c.idle || c.key === "kaiser-gb1") return
		if (c.key === "marker-asia-korps" && v.markers && v.markers.asiaKorps) return
		const file = c.img.split("/").pop()
		if (used[file]) return
		items.push({ file: img(c.img), label: c.zh, title: c.zh + " · " + c.source + " · 暂未上场" })
	})
	/* G14：未建成时输油管实体标记放旁边（托盘），卡 #23 建成后才上格；
	 * 素材与卡号均取自 D.COUNTERS 的 marker-pipeline 条目，不编造路径。 */
	if (!(v.markers && v.markers.pipeline)) {
		const pk = (D.COUNTERS || []).filter(function (c) { return c.key === "marker-pipeline" })[0]
		if (pk) items.push({ file: img(pk.img), label: "输油管（未建成）",
			title: pk.zh + " · " + pk.source + " · 放旁边，卡 #23 建成后上格 [7.3]" })
	}
	window.SOSTray.mount(host, items, "未上场算子 · 奥斯曼的日落")
}
/* 算子一览：59 张贴图的在盘 / 闲置状态（POG 式入口）。 */
function openCounters() {
	if (!D.COUNTERS) { openInfo("算子一览", "<p>注册表未加载。</p>"); return }
	/* S5 · G31：与闲置堆叠 / 托盘共用同一份「本帧已绘制贴图」扫描 */
	const used = usedCounterImgs()
	const v = window.view || {}
	const settled = {}
	;(v.boxMarkers || []).forEach(function (m) {
		if (m.img) settled[(m.img || "").split("/").pop()] = true
	})
	const kinds = []
	D.COUNTERS.forEach(function (c) { if (kinds.indexOf(c.kind) < 0) kinds.push(c.kind) })
	const html = kinds.map(function (k) {
		const list = D.COUNTERS.filter(function (c) { return c.kind === k })
		return '<div class="dh2">' + esc(k) + "（" + list.length + "）</div>" +
			'<div class="cgrid">' + list.map(function (c) {
				const file = c.img.split("/").pop()
				const on = !!used[file], st = on ? "在盘" : (settled[file] ? "已结算" : "闲置")
				return '<div class="cf' + (on ? " on" : (st === "闲置" ? " idle" : "")) + '" title="' + esc(c.zh + " · " + c.source) + '">' +
					'<img src="' + img(c.img) + '" alt="">' +
					"<div>" + esc(c.zh) + "</div>" +
					'<div class="cst">' + esc(c.source) + " · " + st + "</div></div>"
			}).join("") + "</div>"
	}).join("")
	openInfo("算子一览 · " + D.COUNTERS.length + " 张", '<div class="os-help">' +
		"<p>按类别列出全部算子贴图。<b>在盘</b> = 本帧已画在版图上；<b>已结算</b> = 作为结果标记进过结果框；<b>闲置</b> = 本局暂未上场（引擎盖）。</p>" +
		html + "</div>")
}

/* ---------------- 顶栏四槽（2026-11-11 重排，学凡尔赛） ----------------
 * #toolbar  齿轮 + 平台图标（不动）
 * #prompt   阶段名（平台写）
 * #infobar  KPI 数据带（回合 / 行动 / 国家意志 / 结果框 / DRM）
 * #topbar   工具钮（当前卡 / 局面 / 算子 / 撤销）
 * #actionbar 只放本阶段合法动作，按 view.actions 条件渲染（亚洲军团不再常驻）
 * 齿轮菜单  文档与低频项
 */
/* 2026-11-30 用户裁决：按钮统一纯文字，标签一律不加图标符号前缀（verb / tip / 规则零改）。 */
const OS_ACTIONS = [
	{ verb: "offensive", label: "攻势", tip: "掷骰 > 目标 BV 使其后退一格 [8.2]（普通行动）" },
	{ verb: "offensive_reserve", label: "预备攻势", tip: "花 1 个预备行动发动攻势 [8.7]；[12.4] 阿拉伯佯攻明文豁免（总参行动不受限）" },
	{ verb: "resources", label: "资源", cost: "2 行动", tip: "花 2 行动在离屏战区放 1 个资源 [8.4]" },
	{ verb: "intelligence", label: "情报局", cost: "1/2 行动", tip: "从 Turkey 移出需 1 行动，之后再转需 2 行动 [8.5]" },
	{ verb: "narrows", label: "海峡防御", tip: "Minefield BV4（2 槽）/ 炮台 BV3（3 槽）[8.6]" },
	{ verb: "german_staff", label: "总参", tip: "清算 1 个 Resources 换 1 个 Reserve Action [8.7]" },
	{ verb: "asia_korps", label: "亚洲军团", tip: "本回合对该战线所有攻势 +1 DRM [8.8]" },
	{ verb: "kemal", label: "凯末尔", tip: "对该战线下一次攻势 +1 DRM（3 次/局）[12.8]", opt: "12.8" },
	{ verb: "cannibalize", label: "拆炮台", tip: "永久移除 1 个炮台 → 下一次攻势 +1 DRM [12.13]", opt: "12.13" },
	{ verb: "sub_nets", label: "防潜网", cost: "2 行动", tip: "花 2 行动布设防潜网，英潜艇除役 [12.11]", opt: "12.11" },
	{ verb: "rebuild_seddulbahir", label: "重建炮台", cost: "1 行动", tip: "花 1 行动重建 Seddulbahir（撤离后）[12.10]", opt: "12.10" },
	{ verb: "lenin_reduce", label: "列宁·降级", tip: "花 2 次总参把高加索翻临时政府面 [12.5]", opt: "12.5" },
	{ verb: "lenin_remove", label: "列宁·撤离", tip: "花 1 次东线总参把高加索移出（终局 +2 VP）[12.5]", opt: "12.5" },
]
/* 2026-11-12（R03/R19）：顶栏只留高频 3 项。`牌表 / 局面 / 算子一览` 在齿轮菜单里本来就有
 * （见 buildOSMenu 的「牌表总览 / 局面摘要 / 算子一览」），顶栏再放一遍既重复又把右侧挤满
 * （≤1280 宽时短标签也会换行）。onTool 保留这三个 act，供齿轮菜单复用。 */
const OS_TOOLS = [
	{ act: "card", label: "当前卡", short: "卡", tip: "查看当前事件卡（中文效果 + 英文原文）" },
	{ act: "over", label: "结算", short: "结算", tip: "查看终局结算与等级表" },
	{ act: "undo", label: "撤销", short: "撤销", tip: "撤销上一步（单人局可回到本回合任意步）" },
]
function applyToolLabels() {
	/* 2026-11-11：短标签阈值 520 → 1280。1100–1280 宽下长标签会把 #infobar 挤到裁切。 */
	const narrow = window.innerWidth <= 1280
	OS_TOOLS.forEach(function (t) {
		const n = document.querySelector('#topbar button[data-act="' + t.act + '"]')
		if (n) n.textContent = narrow ? t.short : t.label
	})
}
function buildToolbar() {
	const bar = $("actionbar")
	if (!bar || bar.dataset.osBuilt) return
	bar.dataset.osBuilt = "1"
	bar.innerHTML = ""
	/* ---- 第一行工具钮 ---- */
	const top = $("topbar")
	if (top && !top.dataset.osBuilt) {
		top.dataset.osBuilt = "1"
		top.innerHTML = ""
		OS_TOOLS.forEach(function (t) {
			const n = document.createElement("button")
			n.type = "button"; n.className = "os-tool"; n.dataset.act = t.act
			n.textContent = t.label; n.title = t.tip
			top.appendChild(n)
		})
		top.addEventListener("click", function (ev) {
			const n = ev.target && ev.target.closest ? ev.target.closest("button[data-act]") : null
			if (n) onTool(n.dataset.act)
		})
		applyToolLabels()
		if (!window.__osToolResize) {
			window.__osToolResize = 1
			window.addEventListener("resize", applyToolLabels)
		}
	}
	/* ---- 第二行动作条：空容器，renderToolbar 按 view.actions 重建 ---- */
	const acts = document.createElement("div")
	acts.id = "osacts"
	bar.appendChild(acts)
}
function onTool(act) {
	const v = window.view
	if (v && act === "undo") { if (can("undo")) send_action("undo"); return }
	if (act === "card") return openOSEvent(v && v.card ? v.card.no : null)
	if (act === "deck") return openDeckList()
	if (act === "summary") return openSummary()
	if (act === "help") return openHelp()
	if (act === "counters") return openCounters()
	if (act === "over") return openOver()
	switch (act) {
		case "offensive": return openChooser("攻势 [8.2]（普通行动）", A("offensive"), "选择要进攻的战线；括号内为「BV · 当前 DRM · 需掷几点」", "offensive")
		case "offensive_reserve": return openChooser("预备攻势 [8.7 / 12.4]", A("offensive_reserve"), "花 1 个预备行动发动攻势；总参行动不受 [12.4] 阿拉伯佯攻限制（其余卡面限制照常）", "offensive_reserve")
		case "resources": return openChooser("调配资源 [8.4]（2 行动）", A("resources"), "每框最多 2 个，不能转移", "resources")
		case "intelligence": return openChooser("部署情报局 [8.5]", A("intelligence"), "从 Turkey 移出需 1 行动，之后再转需 2 行动", "intelligence")
		case "narrows": return openChooser("海峡防御 [8.6]", A("narrows"), "Minefield BV4（2 槽）/ 炮台 BV3（3 槽，槽位影响结算顺序）", "narrows")
		case "german_staff": return openChooser("德军总参行动 [8.7]", A("german_staff"), "清算 1 个 Resources 换 1 个 Reserve Action", "german_staff")
		case "asia_korps": return openChooser("亚洲军团 [8.8]", A("asia_korps"), "本回合对该战线所有攻势 +1 DRM", "asia_korps")
		case "kemal": return openChooser("凯末尔 [12.8]", A("kemal"), "3 次/局：对该战线下一次攻势 +1 DRM（撤离前仅加里波利，撤离后仅西奈/阿拉伯）", "kemal")
		case "cannibalize": return openChooser("拆炮台 [12.13]", A("cannibalize"), "永久移除 1 个已放置炮台 → 下一次攻势 +1 DRM", "cannibalize")
		case "rebuild_seddulbahir": if (can("rebuild_seddulbahir")) send_action("rebuild_seddulbahir"); return
		case "sub_nets": if (can("sub_nets")) send_action("sub_nets"); return
		case "lenin_reduce": if (can("lenin_reduce")) send_action("lenin_reduce"); return
		case "lenin_remove": if (can("lenin_remove")) send_action("lenin_remove"); return
	}
}
function openChooser(title, list, hint, verb) {
	if (!Array.isArray(list) || !list.length) return
	openActionPopup(title, '<div class="os-chooser"><p>' + esc(hint) + "</p>" +
		list.map(function (k) {
			return '<button type="button" class="primary os-opt" data-verb="' + esc(verb) + '" data-arg="' + esc(k) + '">' + esc(zhOf(verb, k)) + "</button>"
		}).join("") + "</div>")
	const box = $("infoview")
	if (box) box.dataset.chooser = verb
}
function zhOf(verb, k) {
	const v = window.view
	if (verb === "offensive" || verb === "offensive_reserve") {
		const f = (v.fronts || []).filter(function (x) { return x.id === k })[0]
		const p = (v.offensivePreview || {})[k]
		if (!f) return k
		if (!p) return f.zh + "（BV" + f.bv + "）"
		return f.zh + "（BV" + p.bv + (p.drm ? " · DRM " + (p.drm > 0 ? "+" : "") + p.drm : "") +
			" · 需掷 " + p.need + "+）" + (p.parts.length ? "　" + p.parts.join("；") : "")
	}
	if (verb === "asia_korps" || verb === "kemal") {
		const f = (v.fronts || []).filter(function (x) { return x.id === k })[0]
		const p = (v.offensivePreview || {})[k]
		return f ? f.zh + "（BV" + f.bv + (p && p.drm ? " · 现 DRM +" + p.drm : "") + "）" : k
	}
	if (verb === "narrows") {
		const parts = String(k).split(":")
		const s = (D.NARROWS.slots || []).filter(function (x) { return x.key === parts[1] })[0]
		if (s) return s.name + "（" + (s.kind === "Minefield" ? "雷区" : "炮台") + " BV" + s.bv + "）"
		return k
	}
	if (verb === "cannibalize") {
		const s = (D.NARROWS.slots || []).filter(function (x) { return x.key === k })[0]
		return s ? s.name + " 炮台（永久移除）" : k
	}
	return k
}
function bindChooser() {
	const box = $("infoview")
	if (!box || box.dataset.osChooserBound) return
	box.dataset.osChooserBound = "1"
	box.addEventListener("click", function (ev) {
		const t = ev.target
		if (!t || !t.classList || !t.classList.contains("os-opt")) return
		const verb = t.dataset.verb, arg = t.dataset.arg
		if (can(verb, arg)) send_action(verb, arg)
		box.hidden = true
	})
}
function kpi(cls, label, val, title) {
	return SOS_kpi(cls, label, val, title)
}
let lastActSig = ""
function renderToolbar(v) {
	if (!$("actionbar") || !$("actionbar").dataset.osBuilt) buildToolbar()
	/* ---- KPI 带 ---- */
	const ib = $("infobar")
	if (ib) {
		const drm = v.drmAll || 0
		ib.innerHTML =
			kpi("turn", "回合", v.turn, "第 " + v.turn + " 回合") +
			kpi("ap", "行动", v.ap + '<u>/' + v.actionsTotal + "</u>" + (v.reserveAp ? '<b class="os-reserve">+' + v.reserveAp + "预</b>" : ""),
				"普通行动 " + v.ap + "/" + v.actionsTotal + "；预备行动 " + (v.reserveAp || 0) + " 个（总参产出 [8.7]，可用于攻势并豁免 [12.4]）") +
			kpi("will" + (v.will <= -2 ? " bad" : ""), "意志", (v.will > 0 ? "+" : "") + v.will,
				"国家意志 = 胜框 − 负框 − 同盟国战略要地 [10.0]") +
			/* 2026-11-11：结果框由「胜5 负0 僵0」压成「5/0/0」。
			 * 原写法约 110px，在 1100–1280 宽被 #topbar 一侧裁掉（用户截图反馈「是不是挡住了」）。 */
			kpi("boxes", "结果", v.boxes.Victories + "/" + v.boxes.Defeats + "/" + v.boxes.Stalemates,
				"胜/负/僵 = " + v.boxes.Victories + " / " + v.boxes.Defeats + " / " + v.boxes.Stalemates +
				"（三个结果框：离屏战斗与政变结算后放标记；僵局掷点 = BV，不计入国家意志 [10.0]）") +
			(drm ? kpi("drm hot", "DRM", (drm > 0 ? "+" : "") + drm,
				"本卡对所有攻势的修正：" + (v.card ? "#" + v.card.no + " " + cardName(v.card) : "")) : "") +
			kpi("decks", "牌堆", v.deck.remaining + "（弃" + v.deck.discard + "）", "抽牌堆剩余 / 已弃")
	}
	/* ---- 工具钮 ---- */
	const top = $("topbar")
	if (top) Array.prototype.forEach.call(top.querySelectorAll("button[data-act]"), function (n) {
		if (n.dataset.act === "undo") {
			n.disabled = !can("undo")
			n.title = can("undo") ? "撤销上一步" : "当前不可撤销"
		}
		if (n.dataset.act === "over") n.style.display = v.state === "game_over" ? "" : "none"
	})
	/* ---- 动作条：只在合法动作集合变化时重建 ---- */
	const acts = $("osacts")
	if (acts) {
		const opts = v.opts || []
		const list = OS_ACTIONS.filter(function (a) {
			if (a.opt && opts.indexOf(a.opt) < 0) return false
			const x = A(a.verb)
			return Array.isArray(x) ? x.length > 0 : !!x
		})
		const sig = list.map(function (a) { return a.verb }).join(",") + "|" + v.phase + "|" + v.ap + "|" + (v.reserveAp || 0)
		if (sig !== lastActSig) {
			lastActSig = sig
			acts.innerHTML = list.length ? list.map(function (a) {
				return '<button type="button" class="os-act" data-act="' + a.verb + '" title="' + esc(a.tip) + '">' + esc(a.label) + (a.cost ? SOS_costBadge(" " + a.cost) : "") + "</button>"
			}).join("") : '<span class="os-noact">' + (v.phase === "action" ? "本阶段已无可用行动" : "行动阶段才有动作") + "</span>"
			acts.dataset.built = "1"
		}
		if (!acts.dataset.bound) {
			acts.dataset.bound = "1"
			acts.addEventListener("click", function (ev) {
				const n = ev.target && ev.target.closest ? ev.target.closest("button[data-act]") : null
				if (n) onTool(n.dataset.act)
			})
		}
	}
	/* 「下一阶段」是 play.html 的静态按钮。**OS 分支不跑 PREV.init**，play.js 的
	 * bindNextPhase() 从未执行（原注释「已由 play.js 绑定」是错的），按钮只在更新
	 * disabled/文字、点下去没人接 —— 用户 2026-11-16 报「所有剧本点下一阶段都没用」
	 * 里就包括本剧本。这里自行绑定一次（dataset 守卫，重渲染不重复绑）。 */
	const np = $("nextphase")
	if (np) {
		np.disabled = !can("next_phase")
		np.textContent = "下一阶段"
		np.title = "推进到" + nextPhaseName(v)
		if (!np.dataset.bound && !np.dataset.osBound) {
			np.dataset.osBound = "1"
			np.addEventListener("click", function () {
				const cur = window.view
				if (!cur || cur.pending) return
				if (!can("next_phase")) return
				/* 2026-11-18：推进阶段先收起事件卡弹窗与小弹窗（用户反馈）。 */
				if (typeof closeOSEvent === "function") closeOSEvent()
				if (typeof closeActionPopup === "function") closeActionPopup()
				send_action("next_phase")
			})
		}
	}
}
function nextPhaseName(v) {
	const list = v.phases || []
	const i = list.findIndex(function (p) { return p.id === v.phase })
	return i >= 0 && i < list.length - 1 ? list[i + 1].zh + "阶段" : "下一回合"
}

/* ---------------- 弹窗 ---------------- */
function openInfo(title, html) {
	const m = $("infoview")
	if (!m) return
	if (m.classList.contains("compact")) m.classList.remove("compact", "wide")
	const h = m.querySelector("h3"), b = m.querySelector(".ibody")
	if (h) h.textContent = title
	if (b) b.innerHTML = html
	m.hidden = false
}
function bindInfo() {
	const m = $("infoview")
	if (!m || m.dataset.osInfoBound) return
	m.dataset.osInfoBound = "1"
	const c = $("infoclose")
	if (c) c.addEventListener("click", function () { m.hidden = true })
	m.addEventListener("click", function (ev) { if (ev.target === m) m.hidden = true })
}
/* ---------------- 抽牌弹窗（2026-11-11：像 SD 一样自动弹） ----------------
 * 独立 #osevent，不复用 SD 的 #eventview（后者绑死 SD 的 data.CARDS/eventSteps）。
 * 触发：renderOS 末尾 maybeAutoEventOS —— 非回放、有新卡、无 pending、同卡只弹一次。
 * 关闭：按钮 / 遮罩 / ESC；卡面可点开走平台 openZoom。 */
let _osEvent = null, osShownNo = null, osDismissedNo = null, osViewNo = null
function ensureOSEvent() {
	if (_osEvent) return _osEvent
	const m = document.createElement("div")
	m.id = "osevent"; m.className = "modal"; m.hidden = true
	m.innerHTML = '<div class="mbox osev"><h3 id="osevTitle">当前事件卡</h3>' +
		'<div id="osevBody"></div><div id="osevRecent" class="evrecent"></div>' +
		'<div class="osevfoot"><button type="button" class="ghost" id="osevClose">关闭</button></div></div>'
	m.addEventListener("click", function (ev) { if (ev.target === m) closeOSEvent() })
	document.body.appendChild(m)
	m.querySelector("#osevClose").addEventListener("click", function () { closeOSEvent() })
	document.addEventListener("keydown", function (ev) {
		if (ev.key !== "Escape") return
		if (!document.body.classList.contains("os")) return
		if (!m.hidden) { closeOSEvent(); return }
		const st = $("osstack"), iv = $("infoview")
		if (st && !st.hidden) st.hidden = true
		if (iv && !iv.hidden) iv.hidden = true
	})
	_osEvent = m
	return m
}
function osEventHtml(no) {
	const v = window.view || {}
	const c = (D.CARDS || []).filter(function (x) { return x.no === no })[0] || v.card
	if (!c) return "<p>暂无卡牌数据。</p>"
	const isCur = v.card && v.card.no === c.no
	const zh = c.effect_zh || ""
	const specialZh = c.special_zh || ""
	const drm = (v.drm && Object.keys(v.drm) || []).filter(function () { return isCur }).map(function (k) {
		const f = (v.fronts || []).filter(function (x) { return x.id === k })[0]
		return (f ? f.zh : k) + " " + (v.drm[k] > 0 ? "+" : "") + v.drm[k]
	})
	return '<div class="os-card">' +
		'<div class="os-cardimg"><img src="' + img(c.img) + '" alt="卡面 #' + c.no + '" class="osevface" data-no="' + c.no + '" title="点击放大卡面"></div>' +
		'<div class="os-cardtxt">' +
		"<h4>#" + c.no + "　" + esc(cardName(c)) + "</h4>" +
		"<p><b>" + esc(c.epoch) + "</b> · " + esc(c.actionsRaw) + "</p>" +
		(zh ? "<p><b>效果</b>：" + esc(zh) + "</p>"
			: "<p><b>效果</b>：" + esc(c.effect) + ' <span class="os-note">（暂无译文）</span></p>') +
		'<details class="osev-en"><summary>English (card text)</summary><div>' + esc(c.effect) + "</div></details>" +
		(specialZh ? "<p><b>卡面注记</b>：" + esc(specialZh) + "</p>" : (c.special ? "<p><b>卡面注记</b>：" + esc(c.special) + "</p>" : "")) +
		/* 2026-12-01 用户裁决：卡面下方史实框补中文全译（flavor_full_zh，逐卡读图转写后译）。
		 * 旧 flavor_zh 是缩写版，改作对照；英文原文收进同一折叠，不再单独占一段。 */
		(c.flavor_full_zh ? '<p class="os-flavor"><b>史实（卡面全译）</b>：' + esc(c.flavor_full_zh) + "</p>" :
			(c.flavor_zh ? '<p class="os-flavor">' + esc(c.flavor_zh) + "</p>" : "")) +
		(c.flavor_full_zh && c.flavor_zh ? '<details class="osev-en"><summary>史实摘要（原中文译）</summary><div>' + esc(c.flavor_zh) + "</div></details>" : "") +
		(c.flavor_full_zh && c.flavor ? '<details class="osev-en"><summary>English (flavor text)</summary><div>' + esc(c.flavor) + "</div></details>" : "") +
		(!c.flavor_full_zh && c.flavor ? '<p class="os-flavor">' + esc(c.flavor) + "</p>" : "") +
		"<p><b>移动</b>：推进 " + ((c.adv || []).length ? c.adv.map(frontZh).join("、") : "—") +
		"；后退 " + ((c.retreat || []).length ? c.retreat.map(frontZh).join("、") : "—") + "</p>" +
		(isCur && (v.drmAll || drm.length) ? "<p><b>本卡 DRM</b>：" +
			(v.drmAll ? "全战线 " + (v.drmAll > 0 ? "+" : "") + v.drmAll : "") +
			(drm.length ? "；" + drm.join("、") : "") + "</p>" : "") +
		(isCur && v.noOffensive && v.noOffensive.length ? "<p><b>禁止攻势</b>：" + v.noOffensive.map(frontZh).join("、") + "</p>" : "") +
		(isCur && v.eventNotes && v.eventNotes.length ? '<div class="dh2">本卡事件处理记录</div><ul>' +
			v.eventNotes.map(function (x) { return "<li>" + esc(x) + "</li>" }).join("") + "</ul>" : "") +
		"</div></div>"
}
function openOSEvent(no) {
	const m = ensureOSEvent()
	const v = window.view || {}
	const cur = v.card ? v.card.no : null
	const n = no || cur
	if (!n) return
	osViewNo = n
	m.querySelector("#osevTitle").textContent = (n === cur ? "当前事件卡" : "事件卡回顾") + " #" + n
	m.querySelector("#osevBody").innerHTML = osEventHtml(n)
	/* 最近事件缩略图（末 8 张，可点切换） */
	const rec = (v.drawn || []).slice(-8).reverse()
	const rb = m.querySelector("#osevRecent")
	rb.innerHTML = rec.length ? '<span class="evh">最近事件</span>' + rec.map(function (no2) {
		const cc = (D.CARDS || []).filter(function (x) { return x.no === no2 })[0]
		if (!cc) return ""
		return '<img class="evmini' + (no2 === n ? " on" : "") + '" src="' + img(cc.img) + '" data-no="' + no2 + '" alt="#' + no2 + '" title="#' + no2 + " " + esc(cc.zh_name || cc.title) + '">'
	}).join("") : ""
	rb.onclick = function (ev) {
		const t = ev.target
		if (t && t.dataset && t.dataset.no) openOSEvent(Number(t.dataset.no))
	}
	m.querySelector("#osevBody").onclick = function (ev) {
		const t = ev.target
		if (t && t.classList && t.classList.contains("osevface") && typeof window.openZoom === "function") {
			window.openZoom(img((D.CARDS || []).filter(function (x) { return x.no === Number(t.dataset.no) })[0].img))
		}
	}
	m.hidden = false
}
function closeOSEvent() {
	const m = ensureOSEvent()
	if (!m.hidden && window.view && window.view.card) osDismissedNo = window.view.card.no
	m.hidden = true
}
function maybeAutoEventOS(v) {
	if (inReplay()) return
	if (!v || !v.card) { osShownNo = null; return }
	if (v.state !== "turn") return          /* 终局/非进行态不弹，避免盖住结算与版图 */
	if (v.pending) return
	const no = v.card.no
	if (no === osShownNo || no === osDismissedNo) return
	osShownNo = no
	openOSEvent(no)
}
function openCard() { openOSEvent(window.view && window.view.card ? window.view.card.no : null) }

/* ---------------- 牌表总览（2026-11-11） ----------------
 * 用户反馈「游戏里都加上牌表总览之类的方便看一下」。数据全部来自 D.CARDS（48 张，
 * 由 cards_data.json 生成），不新增数据源、不改规则层；只读展示 + 点击跳卡面。 */
function openDeckList() {
	/* 自动抽牌弹窗若还开着，先收起，否则牌表会被压在下面（用户点「牌表」应看到牌表）。 */
	const ev = $("osevent")
	if (ev && !ev.hidden) { ev.hidden = true; if (window.view && window.view.card) osDismissedNo = window.view.card.no }
	const v = window.view || {}
	const cards = (D.CARDS || []).slice().sort(function (a, b) { return a.no - b.no })
	const recent = {}
	;(v.drawn || []).forEach(function (n) { recent[n] = 1 })
	/* S5 · G13：照 FJ 牌表补「当前 / 已弃 / 未抽」状态列。OS 规则层未下发 FJ 式
	 * discardIds，但 viewFor 已下发等价的 view.discardCards（已打出卡号数组）与当前卡
	 * v.card.no，均有真实数据、零臆造。未抽只表示尚未出现，不揭示牌堆顺序（隐藏信息）。
	 * 卡号口径与 FJ 的差异标「待核」，不自行统一两套编号。 */
	const discardSet = {}
	;(v.discardCards || []).forEach(function (n) { discardSet[n] = 1 })
	const curNo = v.card ? v.card.no : null
	const epochZh = { "Morning": "黎明 Morning", "Mid-Day": "正午 Mid-Day", "Dusk": "黄昏 Dusk" }
	const groups = ["Morning", "Mid-Day", "Dusk"]
	let html = '<div class="os-deck"><p class="os-note">共 <b>' + cards.length +
		'</b> 张事件卡（按时代分组）。点任意一行打开卡面与完整效果；带「近期」角标的是最近抽到的 12 张。' +
		'「未抽」只表示尚未出现，不揭示牌堆顺序（隐藏信息）。</p>'
	groups.forEach(function (g) {
		const list = cards.filter(function (c) { return c.epoch === g })
		if (!list.length) return
		html += '<h4 class="os-deck-h">' + esc(epochZh[g] || g) + ' · ' + list.length + ' 张</h4>'
		html += '<table class="os-deck-t"><thead><tr><th>#</th><th>卡名</th><th>行动</th><th>效果</th><th>状态</th></tr></thead><tbody>'
		list.forEach(function (c) {
			const eff = String(c.effect_zh || c.effect || "").replace(/\s+/g, " ").trim()
			const nm = c.zh_name ? String(c.zh_name).replace(/（[^（）]*）\s*$/, "") : c.title
			const st = (curNo != null && c.no === curNo) ? "当前" : (discardSet[c.no] ? "已弃" : "未抽")
			html += '<tr data-no="' + c.no + '">' +
				'<td class="n">' + c.no + "</td>" +
				'<td class="t">' + esc(nm) + (recent[c.no] ? '<span class="tag">近期</span>' : "") +
				'<em>' + esc(c.title) + "</em></td>" +
				'<td class="a">' + esc(c.actions || "") + "</td>" +
				'<td class="e">' + esc(eff.length > 92 ? eff.slice(0, 92) + "…" : eff) + "</td>" +
				'<td>' + (st === "当前" ? '<span class="tag">当前</span>' : st) + "</td></tr>"
		})
		html += "</tbody></table>"
	})
	html += "</div>"
	openInfo("牌表总览 · " + cards.length + " 张", html)
	const box = $("infoview")
	const body = box && box.querySelector(".ibody")
	if (body && !body.dataset.deckBound) {
		body.dataset.deckBound = "1"
		body.addEventListener("click", function (ev) {
			const tr = ev.target && ev.target.closest ? ev.target.closest("tr[data-no]") : null
			if (!tr) return
			box.hidden = true
			openOSEvent(Number(tr.dataset.no))
		})
	}
}
/* 卡名显示口径（2026-11-10 用户裁决 N-07）：有中文名则「中文（English）」，否则英文原名。
 * 草案里 #34/#45 的中文名自带英文括注（「闪电」军团（Yildirim）/ 皇帝会战（Kaiserschlacht）），
 * 显示前先剥掉这层括注，统一由本函数补官方英文标题，避免出现两层括号。 */
function cardName(c) {
	return SOS_cardName(c && c.zh_name, c && c.title, c && c.no)
}
function frontZh(id) {
	const v = window.view
	const f = (v.fronts || []).filter(function (x) { return x.id === id })[0]
	return f ? f.zh : id
}
/* 0.12.83：合战局复用本函数的原样弹窗（视图/动作前缀/发送出口可注入），
 * 单剧本调用不传 opt，行为与以前完全一致。 */
function openFront(id, opt) {
	const v = (opt && opt.view) || window.view
	const f = (v.fronts || []).filter(function (x) { return x.id === id })[0]
	if (!f) return
	const has = function (verb, arg) {
		const a = ((v.actions || {})[(opt && opt.prefix ? opt.prefix : "") + verb])
		if (!a) return false
		if (!Array.isArray(a)) return true
		if (arg === undefined || arg === null) return a.length > 0
		return a.indexOf(arg) >= 0
	}
	/* 0.10.8：点战线（版图算子 / 局面表）也能直接选攻势目标 —— 详情窗里给一枚攻势按钮，
	 * 复用 chooser 的 .os-opt 委托（bindChooser → can() 二次校验 → send_action），
	 * 不引入跨帧持久选中态；本回合禁攻 / AP 不足时 can() 为假，按钮不显示。 */
	const offBtn = (has("offensive", f.id) || has("offensive_reserve", f.id))
		? '<p class="os-front-act">' +
			(has("offensive", f.id) ? '<button type="button" class="primary os-opt" data-verb="' + esc((opt && opt.prefix ? opt.prefix : "") + 'offensive') + '" data-arg="' +
				esc(f.id) + '">对此战线发动攻势 [8.2]（BV' + f.bv + '）</button>' : "") +
			(has("offensive_reserve", f.id) ? '<button type="button" class="primary os-opt" data-verb="' + esc((opt && opt.prefix ? opt.prefix : "") + 'offensive_reserve') + '" data-arg="' +
				esc(f.id) + '">用预备行动攻势 [8.7]（BV' + f.bv + '，[12.4] 豁免）</button>' : "") +
			"</p>"
		: ""
	/* 2026-11-18：亚洲军团事件当回合，点战线算子即可直接投入（规则层 view.actions 已给
	 * a.asia_korps，bindChooser 的 .os-opt 委托自动二次校验并 send_action）。 */
	const asiaBtn = has("asia_korps", f.id)
		? '<p class="os-front-act"><button type="button" class="primary os-opt" data-verb="' + esc((opt && opt.prefix ? opt.prefix : "") + 'asia_korps') + '" data-arg="' +
			esc(f.id) + '">投入亚洲军团 +1 DRM [8.8]（本回合）</button></p>'
		: ""
	/* 2026-12-01 用户裁决：删掉「格 / 地名」整张表（地名仅定位用，当前格已在首行给出；
	 * 进入 0 格判负的规则提示保留）。数据层 f.cells 不动，只改这一处弹窗呈现。 */
	openActionPopup(f.zh + " · 战线详情", '<div class="os-front">' +
		"<p><b>" + esc(f.en) + "</b> · 当前 " + esc(f.unit) + " · BV" + f.bv +
		" · 第 " + f.pos + " 格（" + esc(f.cell) + "）· " + (f.active ? "在盘" : "未入场") +
		(f.reduced ? " · 减面" : "") + "</p>" +
		offBtn + asiaBtn +
		"<p>轨道最高格 " + f.max + "；进入 0 格（君士坦丁堡）立即判负 [7.6]。</p></div>")
	/* 0.12.83：合战局用注入的发送出口；阻止冒泡以免触发 os-play 的全局 chooser 委托二次发送。 */
	if (opt && opt.sendFn) {
		const bx = $("infoview")
		const bd = bx && bx.querySelector ? bx.querySelector(".ibody") : null
		if (bd && bd.querySelectorAll) Array.prototype.forEach.call(bd.querySelectorAll("button.os-opt"), function (b) {
			b.addEventListener("click", function (ev) {
				ev.stopPropagation()
				bx.hidden = true
				opt.sendFn(b.dataset.verb, b.dataset.arg)
			})
		})
	}
}
/* 0.12.83：暴露给合战局，弹窗 HTML/文案与单剧本逐字一致 */
window.SOS_osFrontPopup = openFront

function openSummary() {
	const v = window.view
	const rows = v.fronts.map(function (f) {
		return "<tr><td>" + esc(f.zh) + "</td><td>" + (f.active ? "在盘" : "未入场") + "</td><td>" + f.pos +
			"</td><td>" + esc(f.cell) + "</td><td>" + esc(f.unit) + "</td><td>BV" + f.bv + (f.reduced ? "（减）" : "") + "</td></tr>"
	}).join("")
	const marks = Object.keys(v.markers).filter(function (k) { return !!v.markers[k] })
	const placed = (v.narrows.placed ? Object.keys(v.narrows.placed).filter(function (k) { return v.narrows.placed[k] }) : [])
	const placedZh = placed.map(function (k) {
		const s = D.NARROWS.slots.filter(function (x) { return x.key === k })[0]
		return s ? s.name : k
	})
	const opts = v.opts || []
	openInfo("局面摘要", '<div class="os-sum">' +
		"<p><b>第 " + v.turn + " 回合 · " + esc(v.phaseZh) + "（" + esc(v.phaseRef) + "）· AP " + v.ap + "/" + v.actionsTotal + "</b></p>" +
		'<table class="os-tbl"><thead><tr><th>战线</th><th>状态</th><th>格</th><th>地名</th><th>单位</th><th>BV</th></tr></thead><tbody>' + rows + "</tbody></table>" +
		"<p><b>国家意志</b> " + v.will + "（Victories " + v.boxes.Victories + " − Defeats " + v.boxes.Defeats +
		" − 战略要地 " + v.sites.length + "）[10.0]</p>" +
		"<p><b>协约国控制战略要地</b>：" + (v.sites.length ? v.sites.map(function (s) { return esc(s.name) }).join("、") : "无") + " [7.5]</p>" +
		"<p><b>离屏资源</b>：Western " + v.resources.Western + " / Eastern " + v.resources.Eastern +
		" / Naval " + v.resources.Naval + "（每框上限 2 [8.4]）" +
		((v.opts || []).indexOf("12.7") >= 0 ? "；Persia 干预框 " + (v.persiaResource ? "1（在场）" : "0") + " [12.7]" : "") + "</p>" +
		"<p><b>海峡</b>：已放置 " + (placedZh.length ? placedZh.map(esc).join("、") : "无") +
		" · Fortitude " + (v.narrows.fortitude == null ? "—" : v.narrows.fortitude) +
		" · 尝试 " + (v.narrows.attempts || 0) + " 次" +
		(v.narrowsRepelled ? " · 已击退（终局 +1 VP）" : "") + "</p>" +
		"<p><b>生效标记</b>：" + (marks.length ? marks.map(esc).join("、") : "无") +
		((v.opts || []).indexOf("12.8") >= 0 ? "；凯末尔 " + (v.kemal ? v.kemal.uses : 0) + "/3" + (v.kemal && v.kemal.armed ? "（待命 " + esc(v.kemal.armed) + "）" : "") : "") +
		((v.opts || []).indexOf("12.11") >= 0 ? "；英潜艇 " + (v.subsActive ? "在场" : "无") : "") + "</p>" +
		"<p><b>Kaiserschlacht</b>：" + (v.kaiser.active ? "进行中，6 战结果 " +
			v.kaiser.results.map(function (r) { return r || "—" }).join(" / ") : "未触发") + " [9.0]</p>" +
		"<p><b>启用可选规则</b>：" + (opts.length ? opts.join("、") : "无（核心规则局）") + " [12.0]</p>" +
		'<p class="os-note">政变标记按 [6.2] 明文成功入 Victories、失败移出游戏，<b>不</b>进 Intelligence Bureau 四格。</p>' +
		"</div>")
}
function openHelp() {
	const v = window.view
	const notes = (v && v.notes) || D.NOTES
	const p = D.VERSION_POLICY
	const opts = (v && v.opts) || []
	const optRows = D.OPTIONAL.map(function (r) {
		const on = opts.indexOf(r.id) >= 0
		return "<li><b>" + esc(r.id) + " " + esc(r.name) + "</b>（" + esc(r.type) + (r.designer ? "·DC" : "") + "，" +
			(on ? '<b class="os-on">本局启用</b>' : "未启用") + "）：" + esc(r.text) + "</li>"
	}).join("")
	openInfo("奥斯曼的日落 · 说明", '<div class="os-help">' +
		"<p class='os-note'>📖 <a href='" + esc(BASE + "os-quickstart-zh.html") + "' target='_blank'><b>简易流程（10 分钟上手）</b></a>　·　<a href='" + esc(BASE + "os-aide-zh.html") + "' target='_blank'>辅助卡（速查）</a>　·　<a href='" + esc(BASE + "os-rules-zh.html") + "' target='_blank'>规则书全文</a></p>" +
		"<p><b>单人防守剧本</b>：你执土耳其，撑过全部事件卡即按 VP 定胜利等级；三种即时失败 [11.1]。</p>" +
		"<p><b>回合六阶段</b> [4.0]：头条 → 事件结算 → 军队移动 → 行动 → Kaiserschlacht → 国家意志。用顶栏「下一阶段」推进。</p>" +
		"<p><b>四类行动</b> [8.0]：攻势（1 行动，掷骰 &gt; BV 使敌军后退）、调配资源（2）、部署情报局（1 或 2）、海峡防御（1）。自然 1 必败、6 必胜 [8.1]。情报局在 Turkey 框时对 1 格战线攻势 +2 DRM（[12.3] 启用时翻 +1 面）。</p>" +
		"<p><b>当前 DRM 在哪看</b>：顶栏数据带「DRM」格显示本卡对所有攻势的修正；点「攻势」时每条战线会写出「BV · DRM 来源 · 需掷几点」。</p>" +
		'<div class="dh2">三个结果框（VICTORIES / DEFEATS / STALEMATES）</div>' +
		"<p>离屏战斗、政变、Kut、Dunsterforce、皇帝会战六战结算后，把对应的具名标记放进结果框：</p>" +
		"<ul><li><b>Victories</b>：修正后掷点 &gt; BV（守住了）。</li>" +
		"<li><b>Defeats</b>：修正后掷点 &lt; BV（失守）。</li>" +
		"<li><b>Stalemates</b>：修正后掷点 <b>等于</b> BV（僵局，双方无损失）。</li></ul>" +
		'<p class="os-note">国家意志 = Victories 框数 − Defeats 框数 − 同盟国控制的战略要地数；<b>Stalemates 不计入</b> [10.0]。</p>' +
		'<div class="dh2">可选规则 [12.0]（创建页勾选，仅本剧本显示）</div><ul>' + optRows + "</ul>" +
		'<p class="os-note">卡名与效果正文保留英文原文，中文译文仅供对照；以卡面原文为准。</p>' +
		'<p class="os-note">顶栏：第一行 = 阶段名 + 数据带 + 工具钮；第二行 = 下一阶段 + 本阶段合法动作。低频项在齿轮菜单（含算子一览）。</p>' +
		"</div>")
}

function openFrontAdvance() {
	/* 按牌堆构成统计各战线推进/后退次数：
	 * 当前牌堆 = 已洗入纪元（view.deck.unlocked[epoch] 为真）**且尚未打出**的事件卡；
	 * 后续牌堆 = 尚未洗入纪元的事件卡。纯前端，不动规则层。
	 * 2026-11-14 S4 修正：旧代码读 `v.unlocked`（view 里不存在该字段）→ 恒为 {}，
	 * 全场 48 张都被算进「后续牌堆」。现按实际字段 `v.deck.unlocked` 取，
	 * 并用 `v.discardCards`（已打出的卡号）扣掉已结算的卡。 */
	const v = window.view
	const unlocked = (v && v.deck && v.deck.unlocked) || {}
	const done = {}
	;((v && v.discardCards) || []).forEach(function (n) { done[n] = true })
	const cards = D.CARDS || []
	const cur = [], fut = []
	cards.forEach(function (c) {
		if (done[c.no]) return
		if (unlocked[c.epoch]) cur.push(c); else fut.push(c)
	})
	function tally(list) {
		const m = {}
		list.forEach(function (c) {
			;(c.adv || []).forEach(function (f) { (m[f] = m[f] || { adv: 0, retreat: 0 }).adv++ })
			;(c.retreat || []).forEach(function (f) { (m[f] = m[f] || { adv: 0, retreat: 0 }).retreat++ })
		})
		return m
	}
	const curT = tally(cur), futT = tally(fut)
	const fronts = (v && v.fronts) || D.FRONTS || []
	function row(f) {
		const id = f.id || f
		const zh = f.zh || frontZh(id)
		const a = (curT[id] || { adv: 0 }).adv, ra = (curT[id] || { retreat: 0 }).retreat
		const b = (futT[id] || { adv: 0 }).adv, rb = (futT[id] || { retreat: 0 }).retreat
		return "<tr><td>" + esc(zh) + "</td><td>" + a + "</td><td>" + ra + "</td><td>" + b + "</td><td>" + rb + "</td></tr>"
	}
	const body = fronts.map(row).join("")
	openInfo("战线推进统计（按牌堆构成）", '<div class="os-front">' +
		"<p><b>当前牌堆</b>：已洗入纪元且尚未打出的事件卡（" + cur.length + " 张）；<b>后续牌堆</b>：尚未洗入纪元的事件卡（" + fut.length + " 张）。</p>" +
		'<p class="os-note">统计每张卡 “推进 / 后退” 战线出现的次数；同一张卡可同时推进多条战线。当前 / 后续以「纪元是否已洗入」划分（非抽牌剩余张数）。</p>' +
		'<table class="os-tbl"><thead><tr><th>战线</th><th>当前·推进</th><th>当前·后退</th><th>后续·推进</th><th>后续·后退</th></tr></thead><tbody>' +
		body + "</tbody></table></div>")
}
function openOSDoc(file) {
	/* 在新标签打开 OS 中文说明页（与模块同目录，相对路径即可）。 */
	try { window.open(file, "_blank") } catch (e) { }
}
/* ---------------- 待决 / 终局 ---------------- */
function renderPending(v) {
	const m = $("pending")
	if (!m) return
	if (!v.pending || inReplay()) { m.hidden = true; return }
	const p = v.pending
	const pp = $("pendprompt"), po = $("pendopts")
	if (pp) pp.textContent = p.prompt
	if (po) {
		po.innerHTML = p.options.map(function (o) {
			return '<button type="button" class="primary" data-key="' + esc(o.key) + '"' +
				(o.disabled ? " disabled" : "") + ">" + esc(o.zh) + "</button>"
		}).join("")
		if (!po.dataset.osBound) {
			po.dataset.osBound = "1"
			po.addEventListener("click", function (ev) {
				const t = ev.target
				if (!t || !t.dataset || !t.dataset.key) return
				if (can("resolve_choice", t.dataset.key)) send_action("resolve_choice", t.dataset.key)
			})
		}
	}
	const pc = $("pendcard")
	if (pc) { pc.hidden = true; pc.innerHTML = "" }
	m.hidden = false
}
function levelTable(f) {
	const win = f && f.vp != null
	const rows = win ? D.FINAL.vpLevels : D.FINAL.defeatByCards
	const val = win ? f.vp : f.score
	const label = win ? "VP" : "未翻卡 − 意志"
	const enOf = function (zh) {
		const r = rows.filter(function (x) { return x.zh === zh })[0]
		return r && r.en ? ' <span class="os-lvlen">' + esc(r.en) + "</span>" : ""
	}
	/* R11（会话3）：国家意志崩溃按 [10.1.3]/[11.1.3] 直接判 Crushing Defeat，
	 * 没有「未翻卡 − 意志」差值可查。旧实现照搬差值表 → 「= —」且无命中行，
	 * 这里改专用判定表，把国家意志数值与阈值都摆出来。 */
	if (!win && val == null) {
		const w = f && f.will != null ? f.will : "—"
		const t = f && f.threshold != null ? f.threshold : "−3"
		const lv = (f && f.level) || "惨败"
		return '<div class="dh2">结局判定 [10.0]/[11.1.3]</div>' +
			'<table class="os-tbl"><thead><tr><th>判定条件</th><th>等级</th></tr></thead><tbody>' +
			'<tr class="cur"><td>国家意志 ' + esc(String(w)) + " &lt; " + esc(String(t)) + "</td><td>" +
			esc(lv) + enOf(lv) + "</td></tr></tbody></table>" +
			'<div class="os-note">此分支不查「未翻卡 − 国家意志」差值表；差值表只用于君士坦丁堡陷落 [11.1.2]。</div>'
	}
	return '<div class="dh2">结局等级（' + label + " = " + (val == null ? "—" : val) + "）</div>" +
		'<table class="os-tbl"><thead><tr><th>' + (win ? "VP" : "差值") + "</th><th>等级</th></tr></thead><tbody>" +
		rows.map(function (r) {
			const range = (r.min != null ? r.min : "≤" + r.max) + (r.min != null && r.max != null ? "–" + r.max : (r.min != null ? "+" : ""))
			const hit = val != null && (r.max == null || val <= r.max) && (r.min == null || val >= r.min)
			return "<tr" + (hit ? ' class="cur"' : "") + "><td>" + range + "</td><td>" + esc(r.zh) +
				(r.en ? ' <span class="os-lvlen">' + esc(r.en) + "</span>" : "") + "</td></tr>"
		}).join("") + "</tbody></table>"
}
function openOver() {
	const v = window.view
	const m = $("over")
	if (!v || !m) return
	m.hidden = false
}
/* 会话3 R23：终局信息分层——标题只留结果、指标条三格、判定依据一行、
 * 明细与等级表左右分栏。所有内容仍写进 play.html 既有节点，不新增 DOM，
 * 且只在 body.os 下配样式，FJ / SD / WMTE 的结算路径零影响。 */
function renderOver(v) {
	const m = $("over")
	if (!m) return
	if (v.state !== "game_over" || inReplay()) { m.hidden = true; return }
	/* 终局时收起本模块自动弹出的事件卡弹窗（否则会压在结算卡片上面） */
	const ev = $("osevent")
	if (ev && !ev.hidden) ev.hidden = true
	const f = v.final || {}
	/* S10（配套 S5 final.schema）：按 schema 分派 full / vp / survival / cn-score。
	 * 本渲染只认 vp；旧存档无 schema 按 vp 处理（行为不变）；
	 * 其余 schema 属别的剧本，只给通用显示，不读专属字段。 */
	const fSchema = f.schema || "vp"
	if (fSchema !== "vp") {
		const h0 = m.querySelector("h3"); if (h0) h0.textContent = f.kindZh || v.result || "终局结算"
		const s0 = $("overscore"); if (s0) s0.textContent = f.kindZh || ""
		const p0 = m.querySelector("p"); if (p0) p0.textContent = v.victory || ""
		const b0 = $("overbreak"); if (b0) b0.innerHTML = ""
		m.hidden = false
		return
	}
	const win = f.kind === "victory"
	const willOut = !win && f.rule === "will"
	const mode = win ? "撑过全部事件卡 [11.2]" :
		(willOut ? "国家意志崩溃 [11.1.3]" : "君士坦丁堡陷落 [11.1.2]")
	const modeUnit = win ? "唯一胜利途径 [11.2]" :
		(willOut ? "即时失败 [11.1.3]" : "即时失败 [11.1.2]")
	const h = m.querySelector("h3"), sc = $("overscore"), p = m.querySelector("p"), br = $("overbreak")
	m.classList.toggle("lose", !win)
	if (h) h.textContent = "终局结算 · " + (v.result || (win ? "胜利" : "失败"))
	const lvRows = win ? D.FINAL.vpLevels : D.FINAL.defeatByCards
	const lvEn = (lvRows.filter(function (r) { return r.zh === f.level })[0] || {}).en || ""
	const num = win ? f.vp : (willOut ? f.will : f.score)
	const numLabel = win ? "胜利点数 VP" : (willOut ? "国家意志" : "未翻卡 − 国家意志")
	const unit = win ? "按 [11.2] VP 等级表定级" :
		(willOut ? "崩溃阈值 < " + (f.threshold == null ? "−3" : f.threshold) + " [10.1.3]" :
			"差值按 [11.1.2] 等级表定级")
	if (sc) sc.innerHTML =
		'<div class="os-kpi"><span class="k-label">' + esc(numLabel) + '</span>' +
		'<span class="k-num">' + (num == null ? "—" : esc(String(num))) + '</span>' +
		'<span class="k-unit">' + esc(unit) + "</span></div>" +
		'<div class="os-kpi"><span class="k-label">结局等级</span>' +
		'<span class="k-num k-lvl">' + esc(f.level || "—") + "</span>" +
		'<span class="k-unit' + (lvEn ? " k-en" : "") + '">' + esc(lvEn || "按规则书定级") + "</span></div>" +
		'<div class="os-kpi"><span class="k-label">终局方式</span>' +
		'<span class="k-num k-mode">' + esc(mode.split(" ")[0]) + "</span>" +
		'<span class="k-unit">' + esc(modeUnit) + "</span></div>"
	const basis = win ? "六条战线终局位置 + 国家意志 + 规则奖励合计 VP = " +
		(f.vp == null ? "—" : f.vp) + "，按 [11.2] 定级。"
		: willOut ? "国家意志 " + (f.will == null ? "—" : f.will) + " < " +
			(f.threshold == null ? "−3" : f.threshold) + " → 立即判 " + (f.level || "惨败") +
			" [10.1.3]/[11.1.3]，不适用差值表。"
		: "未翻卡 " + (f.unrevealed == null ? "—" : f.unrevealed) + " − 国家意志 " +
			(f.will == null ? "—" : f.will) + " = " + (f.score == null ? "—" : f.score) +
			"，按 [11.1.2] 差值表定级。"
	if (p) p.textContent = basis
	const details = []
	if (win) {
		;(f.parts || []).forEach(function (x) { details.push(x) })
		details.push("合计 VP = " + (f.vp == null ? "—" : f.vp) + " [11.2]")
	} else if (willOut) {
		details.push("本回合国家意志结算值：" + (f.will == null ? "—" : f.will) + " [10.0]")
		details.push("即时失败阈值：国家意志 < " + (f.threshold == null ? "−3" : f.threshold) + " [10.1.3]")
		details.push("判定：" + (f.level || "惨败") + "（不走差值表）")
	} else {
		details.push("未翻开事件卡：" + (f.unrevealed == null ? "—" : f.unrevealed))
		details.push("当前国家意志：" + (f.will == null ? "—" : f.will))
		details.push("差值 = " + (f.score == null ? "—" : f.score) + " [11.1.2]")
	}
	/* 缓存键必须带上分支与数值：君堡陷落与意志崩溃可能同为「惨败」，
	 * 旧键 turn+level 会让第三次终局沿用上一次的明细（会话3 实测风险）。 */
	const key = [v.turn, v.result, f.kind, f.rule || "", f.vp, f.score, f.will, f.level].join("|")
	if (br && m.dataset.osLevel !== key) {
		br.innerHTML = '<div class="os-cols"><section class="os-detail"><div class="dh2">' +
			(win ? "得分明细" : "判定明细") + "</div><ul>" +
			details.map(function (x) { return "<li>" + esc(x) + "</li>" }).join("") +
			"</ul></section><section class=\"os-levels\">" + levelTable(f) + "</section></div>"
		m.dataset.osLevel = key
	}
	/* 终局后仍可看版图（0 格算子留在君堡） */
	if (!m.querySelector("#osOverPeek")) {
		const bar = m.querySelector(".obtns") || m.querySelector(".mbox") || m
		const b = document.createElement("button")
		b.type = "button"; b.id = "osOverPeek"; b.className = "ghost"; b.textContent = "查看版图"
		b.title = "关闭结算遮罩查看版图；随时可用顶栏「结算」重新打开"
		b.addEventListener("click", function () { m.hidden = true })
		bar.appendChild(b)
	}
	m.hidden = false
}
/* ---------------- 主渲染 ---------------- */
function renderOS() {
	const v = window.view
	if (!v) return
	if (!built) buildBoard()
	renderPieces(v)
	if (typeof window.__refreshOSZones === "function") window.__refreshOSZones()
	renderMarkers(v)
	renderToolbar(v)
	renderPending(v)
	renderOver(v)
	maybeAutoEventOS(v)
	setDocTitle("四面楚歌 · 奥斯曼的日落")
}

/* ---------------- 链式分派 ---------------- */
/* 0.12.81: export the exact same unit-image selector to the combined view. */
window.SOS_osUnitImg = unitImg
window.SOS_osMarks = SOS_osMarks

window.on_init = function (scenario, options, static_view) {
	curScenario = (typeof scenario === "string") ? scenario : (scenario && scenario.id) || null
	/* 先跑原链路，拿到平台已封装的菜单 / 弹窗 / 下一阶段按钮绑定 */
	try { if (typeof PREV.init === "function") PREV.init(scenario, options, static_view) } catch (e) { }
	if (!isOS()) return
	bindInfo()
	bindChooser()
	buildToolbar()
	buildOSMenu()
	cleanFJLeftovers()
	buildBoard()
	try { sessionStorage.setItem("sos:scenario", SCENARIO) } catch (e) { }
	renderOS()
}
window.on_update = function () {
	if (!isOS()) { if (typeof PREV.update === "function") PREV.update(); return }
	renderOS()
}
window.on_log = function (text, i) {
	const s = String(text == null ? "" : text)
	/* 执行卡4：本剧本分支交给 play.js 的统一分类（OS 表 + 旧 os-log-* 别名）。
	 * 非 OS 仍原样回落 PREV.log，链式分派不断；卡3 的算子常量段一字未动。 */
	if (!isOS()) {
		if (typeof PREV.log === "function") return PREV.log(text, i)
		const d = document.createElement("div"); d.textContent = s; return d
	}
	if (typeof window.makeLogNode === "function") return window.makeLogNode(text, i)
	const d = document.createElement("div")
	d.textContent = s
	d.dataset.kind = "other"
	return d
}
})()
