"use strict"
/* ============================================================================
 * 哈布斯堡的月蚀 · 前端分派层 0.12.11（第五剧本）
 *
 * 排在 wmte-play.js 之后加载，链式覆盖 window.on_init / on_update / on_log：
 *   - 非 HE 剧本原样回落 PREV（它再分派 WMTE / OS / FJ / SD）；
 *   - HE 剧本不调用 PREV.init（否则落到 SD 渲染器读 he 的 view 会抛错）。
 *
 * 版图：唯一权威源 art/he/board.png（900×581 实物扫描）。只把 03/board_coords.json
 * 已实测的城市格心等比放大到 #map，绝不新造坐标；National Will / 忠诚 / War Status
 * 等面板没有实测坐标，一律放到版图外的状态面板，不在地图上编坐标。
 * ⚠ 不改 #map 固有尺寸（3300×2551），平台 pan_zoom 初始化时已读取。
 * 0.12.8：军队算子改用实物切图 art/he/counters/unit.*.png（按 战线+BV+弱面 选面），
 *   无映射的 BV 组合仍回落 CSS 算子；卡面图仍未导出（文本卡）。
 * ========================================================================== */
;(function () {
const SCENARIO = "he"
const D = window.HE_DATA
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
	/* send_action noun 契约：无参动作必须传 undefined（null 会静默失效） */
	if (arg === undefined) window.send_action(verb)
	else window.send_action(verb, arg)
}
function setDocTitle(txt) {
	try { document.title = txt; if (typeof window.game_title !== "undefined") window.game_title = txt } catch (e) { }
}

const SCALE = 3300 / 900
const BOARD_W = Math.round(900 * SCALE)
const BOARD_H = Math.round(581 * SCALE)
const OFFSET_Y = Math.round((2551 - BOARD_H) / 2)
function toMap(x, y) { return { x: Math.round(x * SCALE), y: Math.round(OFFSET_Y + y * SCALE) } }

let curScenario = null
let built = false
let boardLayer = null, pieceLayer = null, cellLayer = null, markLayer = null, trayLayer = null

function isHE() {
	/* 0.12.78：he-os-combined（双人合战）也以 "he" 开头，但它是独立剧本，由 heos-play.js 接管。
	 * 这里显式排除，否则合战局会被误判成 HE 而抢建单图版图 / 菜单（S2 已知坑，注册后才真触发）。 */
	if (isCombined()) return false
	if (curScenario && String(curScenario).indexOf(SCENARIO) === 0) return true
	const v = window.view
	return !!(v && String(v.scenario || "").indexOf(SCENARIO) === 0)
}
function isCombined() {
	/* 两个来源都要查：heos-play 调 PREV.init 时传的是中性 id（curScenario 会被写成它），
	 * 真正的剧本名只在 window.view.scenario 上；反过来竞态兜底时 view 可能还没就绪。 */
	const a = curScenario ? String(curScenario) : ""
	const b = (window.view && window.view.scenario) ? String(window.view.scenario) : ""
	return a.indexOf("he-os-combined") === 0 || b.indexOf("he-os-combined") === 0
}
function inReplay() {
	try { return typeof window.inReplay === "function" ? !!window.inReplay() : false } catch (e) { return false }
}

/* ---------------- 版图层 ---------------- */
/* ---------------- 悬浮文字提示（0.12.2） ----------------
 * 版图源图只有 900×581，放大到 3300px 后印刷文字必然模糊。
 * 这里给城市格与印刷区加热点：hover 时用 DOM 文本显示清晰内容（不缩放、不糊）。 */
let tipEl = null
function ensureTip() {
	if (tipEl || !document.body) return
	tipEl = document.createElement("div")
	tipEl.id = "hetip"
	tipEl.hidden = true
	document.body.appendChild(tipEl)
}
function moveTip(ev) {
	if (!tipEl || tipEl.hidden) return
	const w = tipEl.offsetWidth || 200, h = tipEl.offsetHeight || 40
	let x = ev.clientX + 14, y = ev.clientY + 16
	if (x + w > window.innerWidth - 8) x = ev.clientX - w - 12
	if (y + h > window.innerHeight - 8) y = ev.clientY - h - 12
	tipEl.style.left = Math.max(4, x) + "px"
	tipEl.style.top = Math.max(4, y) + "px"
}
function bindTip(el, text) {
	el.addEventListener("mouseenter", function (ev) {
		ensureTip()
		if (!tipEl) return
		tipEl.innerHTML = text
		tipEl.hidden = false
		moveTip(ev)
	})
	el.addEventListener("mousemove", moveTip)
	el.addEventListener("mouseleave", function () { if (tipEl) tipEl.hidden = true })
}
function buildBoard() {
	const map = $("map")
	if (!map) return
	while (map.firstChild) map.removeChild(map.firstChild)
	document.body.classList.remove("sd", "fj", "os", "wmte")
	document.documentElement.classList.remove("fjpre", "ospre", "wmtepre")
	document.body.classList.add("he")
	map.style.backgroundImage = "none"
	map.style.backgroundColor = "var(--board-bg)"

	boardLayer = document.createElement("div")
	boardLayer.id = "heboard"
	boardLayer.style.backgroundImage = "url(" + img(D.BOARD.img) + ")"
	boardLayer.style.top = OFFSET_Y + "px"
	boardLayer.style.width = BOARD_W + "px"
	boardLayer.style.height = BOARD_H + "px"
	map.appendChild(boardLayer)

	cellLayer = document.createElement("div")
	cellLayer.id = "hecells"
	map.appendChild(cellLayer)

	/* 印刷区热区（0.12.2）：源图放大后框内小字看不清，hover 用 DOM 文本给出清晰说明。
	 * 这些矩形是**显示层视觉估算**（按 900×581 底图目测），只用于悬浮提示，不参与规则/坐标。 */
	const zoneLayer = document.createElement("div")
	zoneLayer.id = "hezones"
	if (map.insertBefore) map.insertBefore(zoneLayer, cellLayer)
	else map.appendChild(zoneLayer)
	const ZONES = [
		/* 2026-11-16 · H20：原来一整块 [8,2,492,118] 把结果盒、格数、空白全包进去，
		 * 用户报「浮窗判断范围有点大」→ 按实测拆成「意志轨 11 格」与「三结果盒」两块。 */
		[10, 14, 470, 52, "<b>National Will Track · 国家意志轨</b><br>11 格（−5…+5）：NW = 胜 − 负 − 叛乱民族 − 联军战略要地，≤ −6 判负 [11.0]"],
		[10, 54, 336, 122, "<b>Victories / Defeats / Stalemates · 三结果盒</b><br>离屏战斗与皇帝会战结算后把对应算子放进结果框；Stalemates 不计入国家意志 [6.2 / 10.0]"],
		/* 2026-11-16 · H17：离屏战区热区收到三只印刷彩盒本身（实测 20–64 / 78–121 / 135–177，y 180–223），
		 * 不再连标题与右侧说明文本一起吃掉；右侧意大利推进说明另立一块。
		 * 2026-11-17 二次反馈：拆成三块并挂 data-obj（Western/Naval/Eastern），
		 * 点该盒直接弹「调配 Resources」行动，与 OS 的离屏战区点击行为一致；只改显示层。 */
		[20, 180, 64, 223, "<b>西线战区 · Western</b><br>每盒最多 2 枚 Resources，调配 1 枚耗 2 Actions [9.5]", "Western"],
		[78, 180, 121, 223, "<b>海战战区 · Naval</b><br>每盒最多 2 枚 Resources，调配 1 枚耗 2 Actions [9.5]", "Naval"],
		[135, 180, 177, 223, "<b>东线/近东战区 · Eastern</b><br>每盒最多 2 枚 Resources，调配 1 枚耗 2 Actions [9.5]", "Eastern"],
		[191.9, 167, 256.9, 235, "<b>意大利战线推进条件</b><br>意大利战线在 Udine 时，推进到 Gorizia 须掷出小于其 BV 的点数（与常规「大于 BV」相反）[8.3.2]"],
		[174, 312, 356, 398, "<b>War Status · 战争状态</b><br>Mobilization → Expanded War → Total War → Great War；Expanded 加 Mid-Day、Great 加 Dusk 卡 [5.0]"],
		[358.2, 303.6, 524.2, 403.6, "<b>German Aid · 德军援助</b><br>#35 给 3 枚 +2 DRM 标记；每行动阶段最多用 1 枚 [9.2]。启用 [13.4] 后 #42/#43 起停用"],
		[94, 428, 302, 572, "<b>National Loyalties Track · 民族忠诚轨</b><br>捷克 NIR4 / 克罗地亚 NIR3 / 匈牙利 NIR2；Revolt* 后的攻势 DRM 见 [8.3.2]，三族全叛即败 [12.1.1]"],
		/* 2026-11-16 · H25：忠诚轨三行各自加悬浮（截图为轨上三枚 Revolt 算子与行标题）。
		 * 行 y 由既有实测 469 / 503 / 539 推得，行高 ≈34；x 取轨内 98–284。 */
		[98, 452, 284, 486, "<b>国家忠诚 · 捷克（捷克军团叛变）</b><br>NIR4：每回合忠诚阶段掷骰 ≤ NIR 则降一格；降到 Revolt 时对波兰 / 喀尔巴阡战线攻势 −1 DRM [8.3.2 / 9.1]"],
		[98, 487, 284, 521, "<b>国家忠诚 · 克罗地亚</b><br>NIR3：降到 Revolt 时对巴尔干 / 意大利攻势 −1 DRM，且这两条战线的推进尝试 −1 DRM [8.3.2 / 9.1]"],
		[98, 522, 284, 556, "<b>国家忠诚 · 匈牙利</b><br>NIR2：降到 Revolt 时对喀尔巴阡 / 罗马尼亚战线攻势 −1 DRM [8.3.2 / 9.1]"],
		[330.8, 425.1, 478.8, 571.1, "<b>Sequence of Play · 回合顺序</b><br>8 阶段：头条 → 事件 → 移动 → 忠诚 → 行动 → 皇帝会战 → 要塞 → 国家意志 [4.0]"],
		[436, 14, 486, 41, "<b>LODZ +1 DRM</b><br>对波兰战线攻势 +1 DRM；这枚标记的印刷放置位"],
		[731.8, 436.6, 801.8, 478.6, "<b>Bulgarian Entry · 保加利亚参战</b><br>#17 后放置；对 Romania 攻势永久 +1 DRM [8.3.2]"],
		/* 2026-11-19：zone.16「维也纳陷落表」热区删除（用户裁决）。公式在 he-rules-zh.html:128 / he-aide-zh.html:121 有完整版（含分档），地图热区仅一行且无分档，删不丢信息。 */
		/* 0.12.19 · H18：革命国旗旁/下方的印刷 DRM 文本补悬浮（用户指明「比如 drm 修正的文本」）。
		 * bbox 由 board.png 5–6× 放大实读（±3px），仍是显示层热区，不参与规则/坐标。 */
		[484, 110, 560, 158, "<b>Czech Revolt · 捷克叛乱</b><br>对波兰 / 喀尔巴阡战线攻势 −1 DRM [8.3.2]"],
		[314, 235, 406, 293, "<b>Croat Revolt · 克罗地亚叛乱</b><br>对巴尔干 / 意大利攻势 −1 DRM；这两条战线的推进尝试也 −1 DRM [8.3.2]"],
		[674, 190, 758, 235, "<b>Hungarian Revolt · 匈牙利叛乱</b><br>对喀尔巴阡 / 罗马尼亚战线攻势 −1 DRM [8.3.2]"],
		[32, 468, 88, 522, "<b>三族全叛即终局</b><br>三族同时处于 Revolt → 立即终局 [12.1.1]"],
	]
	ZONES.forEach(function (z) {
		const a = toMap(z[0], z[1]), b = toMap(z[2], z[3])
		const d = document.createElement("div")
		d.className = "he-zone"
		d.style.left = a.x + "px"
		d.style.top = a.y + "px"
		d.style.width = (b.x - a.x) + "px"
		d.style.height = (b.y - a.y) + "px"
		bindTip(d, z[4])
		/* 第 6 项 = 可点对象 id（三只离屏战区盒 → 调配 Resources 行动）。 */
		if (z[5]) d.dataset.obj = z[5]
		zoneLayer.appendChild(d)
	})

	pieceLayer = document.createElement("div")
	pieceLayer.id = "hepieces"
	map.appendChild(pieceLayer)

	/* 0.12.8：状态标记层（资源 / 战斗结果 / 皇帝会战 / 民族 / War Status / German Aid） */
	markLayer = document.createElement("div")
	markLayer.id = "hemarks"
	map.appendChild(markLayer)

	/* 会话 4：算子板条。底图在 #map 内垂直居中，下方有约 210px 空白带，
	 * 用来陈列实物算子板上没有印刷对应格的算子（纯文字算子 / Serbian·Misc 类等）。
	 * 一格一枚贴图，不造「版图外中性分组」，也不臆造印刷格坐标。 */
	trayLayer = document.createElement("div")
	trayLayer.id = "hetray"
	trayLayer.style.top = (OFFSET_Y + BOARD_H + 6) + "px"
	map.appendChild(trayLayer)

	/* 印刷格提示：hover 时用 DOM 文本显示清晰内容（源图放大后印刷文字会糊） */
	Object.keys(D.BOARD.fronts).forEach(function (k) {
		const f = D.BOARD.fronts[k]
		f.cells.forEach(function (c) {
			const p = toMap(c.x, c.y)
			const d = document.createElement("div")
			d.className = "he-cell" + (c.conf === "med" || c.conf === "low" ? " est" : "")
			d.style.left = (p.x - 75) + "px"
			d.style.top = (p.y - 75) + "px"
			d.title = f.zh + " 第 " + c.pos + " 格 " + c.name + "（坐标 " + c.conf + "）"
			bindTip(d, "<b>" + esc(f.zh) + " 第 " + esc(c.pos) + " 格</b>　" + esc(c.name) +
				"<br><span class='he-tip-dim'>格号越大 = 离 Vienna 越远；坐标 " + esc(c.conf) + "</span>")
			cellLayer.appendChild(d)
		})
	})
	built = true
}

/* ---------------- 算子 ---------------- */
/* 0.12.81：算子贴图选择的单一实现（纯函数）。合战局通过 window.SOS_heUnitArt 复用，
 * 不再另写一套 BV/弱面映射，避免两边贴图口径漂移。 */
function heUnitArt(f, board) {
	const cf = ((((board || {}).fronts) || {})[f.id]) || {}
	return (f.weak && cf.artWeak) ? cf.artWeak : (((cf.art || {})[String(f.bv)]) || null)
}
function frontCell(f) {
	if (f.cell) return f.cell
	/* 0.12.2：未上场的战线也要有算子（此前完全不画，地图上像“缺了很多算子”）。
	 * 落点用它自己的轨道最高格（入场待命格），不另编坐标；样式用虚线半透明区分。 */
	const cells = ((D.BOARD.fronts[f.id] || {}).cells) || []
	let best = null
	cells.forEach(function (c) { if (!best || c.pos > best.pos) best = c })
	return best
}
function renderPieces(v) {
	if (!built) buildBoard()
	if (!pieceLayer) return
	pieceLayer.innerHTML = ""
	;(v.fronts || []).forEach(function (f) {
		const cell = frontCell(f)
		if (!cell) return
		const cf = (D.BOARD.fronts || {})[f.id] || {}
		/* 0.12.81：贴图选择抽成 heUnitArt，与合战局共用同一份口径（本剧本行为不变）。 */
		const artFile = heUnitArt(f, D.BOARD)
		const p = toMap(cell.x, cell.y)
		const d = document.createElement("div")
		d.className = "he-piece" + (f.inPlay ? "" : " off") + (f.weak ? " weak" : "") + (artFile ? " art" : "")
		d.style.left = (p.x - HE_PIECE_PX / 2) + "px"
		d.style.top = (p.y - HE_PIECE_PX / 2) + "px"
		d.dataset.front = f.id
		if (artFile) {
			/* 0.12.8：实物算子贴图（art/he/counters/），按 (战线, BV, 弱面) 选面；
			 * 贴图自带 BV 数字与将领名，故不再叠文字，只留格号徽章。 */
			d.style.backgroundImage = "url(" + img("art/he/counters/" + artFile) + ")"
			d.innerHTML = "<span class='he-pos'>" + (f.inPlay ? esc(f.pos) : "—") + "</span>" +
				(f.inPlay ? "" : "<span class='he-off'>未上场</span>")
		} else {
			d.style.background = f.inPlay ? f.color : "#b9b2a4"
			const nmSize = f.zh.length >= 4 ? 26 : 32
			d.innerHTML = "<span class='he-bv'>" + esc(f.bv) + "</span>" +
				"<span class='he-pos'>" + (f.inPlay ? esc(f.pos) : "—") + "</span>" +
				"<span class='he-nm' style='font-size:" + nmSize + "px'>" + esc(f.zh) + "</span>" +
				(f.inPlay ? "" : "<span class='he-off'>未上场</span>")
		}
		/* 0.12.17 S6 · G45：算子也要有悬浮说明（原来只有原生 title），与标记同款 bindTip。 */
		/* 0.12.18 · S6 · H34：攻入 Vienna（view.overrun）后 cell 落到端点坐标，算子留在维也纳；
		 * tooltip 明写「已攻入维也纳」，与 SD「已攻入莫斯科」同款，避免误以为算子消失。 */
		const tip = "<b>" + esc(f.zh) + "</b> " + esc(f.unit || "") + " BV" + esc(f.bv) + "<br>" +
			(f.overrun ? "已攻入维也纳 · Vienna（[7.8] 终局）"
				: f.inPlay ? "第 " + esc(f.pos) + " 格 · " + esc(cell.name)
					: "未上场（占位在最高格 " + esc(cell.name) + "）") +
			(f.weak ? " · 弱面" : "") + "<br><span class='he-tip-dim'>点击选择该战线的可用行动</span>"
		d.title = tip.replace(/<[^>]*>/g, " ")
		bindTip(d, tip)
		pieceLayer.appendChild(d)
	})
	/* 要塞：Przemysl 格用实测坐标；0.12.8 起用实物算子贴图（3/3 → 2/3 → 1/3 → Destroyed）
	 * 0.12.17 S6 · G27：尺寸由 S4 冻结的 --he-fort-size（76px）统一控制，S2 §5.1 只给渲染锚点
	 * (689.2,122.8)、未给实测尺寸 → 按红线零回填；JS 的 p.x+46 是 3300 口径偏移、与 S2 表述的
	 * 900 口径不一致。2026-11-29 用户标注复核：W2「要塞摧毁·现值」未拖动 = 认可现值 → 闭合。 */
	const car = D.BOARD.fronts.Carpathian.cells.filter(function (c) { return c.pos === 4 })[0]
	if (car) {
		const lv = v.fortress ? v.fortress.level : 0
		const fArt = lv >= 3 ? "fort.przemysl.3_3.png" : lv === 2 ? "fort.przemysl.2_3.png"
			: lv === 1 ? "fort.przemysl.1_3.png" : "fort.przemysl.destroyed.png"
		const p = toMap(car.x, car.y)
		const d = document.createElement("div")
		d.className = "he-fort art" + (lv > 0 ? "" : " dead")
		/* 2026-11-18 反馈「要塞摧毁标记盖住格子」：摧毁后不再用 96px 压在格心，
		 * 缩到 60 并挪到格子右下角，同时插到层底（战线算子压在上面，不遮格名）。
		 * 2026-11-29 经标注器复核：W2 未拖动 = 认可现值，60px 右下定案。 */
		const fsz = lv > 0 ? HE_FORT_PX : HE_FORT_DEAD_PX
		const fOff = lv > 0 ? 0 : Math.round(HE_PIECE_PX * 0.42)
		const fx = lv > 0 ? p.x - fsz / 2 : p.x + fOff
		const fy = lv > 0 ? p.y - fsz / 2 : p.y + fOff
		d.style.left = fx + "px"
		d.style.top = fy + "px"
		d.style.width = fsz + "px"
		d.style.height = fsz + "px"
		d.style.backgroundImage = "url(" + img("art/he/counters/" + fArt) + ")"
		d.title = "Przemyśl 要塞强度 " + lv + "/3 [7.3]" +
			(lv === 0 ? "（已摧毁，双 Strategic Site 可能被联军控制 [7.7]）" : "")
		if (lv > 0) pieceLayer.appendChild(d)
		else if (pieceLayer.firstChild) pieceLayer.insertBefore(d, pieceLayer.firstChild)
		else pieceLayer.appendChild(d)
	}
}

/* ---------------- 状态标记（0.12.8：实物贴图放到版图印刷位） ----------------
 * 坐标按 900×581 底图实测（2026-11-14 会话 4 复核 / S2 复测订正），不参与规则计算。
 * 印刷位本身就有的（Lodz / Bulgarian Entry / German Aid / 三战区盒 / 结果盒）对齐框内。
 * 0.12.14：尺寸集中到 MK_SZ（用户裁决「温和档」），旧 MK_SIZE 是死常量、改它无效。 */
/* 锚点由 board.png 的印刷框线实测（暗线扫描）得到，非目测：
 *   三结果盒 y52..120 / x 8..412 三等分；Off-Map 框 (13,150)-(185,241) 三盒横排；
 *   War Status (174,320)-(327,406) 四档；German Aid (356,310)-(465,400)；
 *   National Loyalties (98,432)-(284,558) 三行，右侧 Loyal/Revolt 列 x≈262。 */
/* 会话 4 补测（版图/新地图.png，luma 剖面 + 颜色掩膜连通域，见 _work/tools/measure_session4*.py）：
 *   SOP 底部皇帝会战 holding box 红白框 (444,525)-(485,566) → 中心 (464.5,545.5)，规则 [10.0] 明文；
 *   Lodz 印刷文字框 (436,14)-(486,41) → 中心 (461,28)，旧目测值 (445,25) 偏左 16px 已订正；
 *   意大利战线绿色外接 (56,177)-(329,367)（遮挡范围见 07 §十，卡条已移入 aside）。 */
/* 2026-11-14 S2 复测订正（版图/新地图.png = art/he/board.png 逐像素相同；脚本
 * _work/tools/measure_s2_final.py，结论 反馈整理-20261114.md §2.1）：
 *   National Will 轨 11 格（−5…5+）：竖线 41.5/75.5/…/411.5、格距 33.64、格心 y=35。
 *     旧值 (241.5,28)/33.3 的成因是**把 11 个格心误当格线**、再取第 6/7 个平均 → 正好错半格；
 *   War Status：内容行竖线 183/216/250/283.5/317、行 y 370..398 → 首档 199.25、步距 33.6、y 384
 *     （旧 193/392 与步距 38 使首档偏左 6.2px、末档累计偏右 6.8px、整体偏下 8px）；
 *   holding 右侧 490..540 × 515..575 印刷无墨（中性暗像素占比 0.0000）→ 阶段说明条落 (514,546)，
 *     左/上是 SoP 文字、下方仅 11px，故只取右侧；holding 本身不动。 */
const MK_ANCHOR = {
	/* 2026-11-16 · H32 实测修正：三结果盒 x 区间 10–130 / 140–255 / 265–330（亮度剖面，
	 * 印刷顺序 Victories → Defeats → Stalemates）。旧值 75/209/344 是「三等分臆算」，
	 * 把 Defeats 当成第三格、Stalemates 的落点直接压在框外右侧（用户「胜败区定位不对」）。 */
	victory: [70, 86], defeat: [197.5, 86], stalemate: [297.5, 86],
	west: [43, 206], naval: [100, 206], east: [157, 206],
	warStatus: [199.3, 384], warStatusStep: 33.6,
	germanAid: [410, 352],
	/* H23/H35：民族忠诚轨每行 4 列（Revolt* / 中空 / 中空 / Loyal），算子随忠诚值左移。
	 * 2026-11-16 board.png luma 剖面实测列线 x≈135/168/202/236/269 → 四列心 151.5/185/219/252.5，
	 * 步距 ≈33.7；列心放在下方 loyaltyCol()，行 y 469/503/539 沿用既有实测、不动。 */
	cz: [253.1, 467.5], cr: [253.1, 503], hu: [252.4, 536],
	bulgarian: [710.6, 453.1], lodz: [461, 28],
	holding: [464, 546], conductKs: [514, 546],
	nw: [226.5, 35], nwStep: 33.6,
	/* 2026-11-29：用户在地图标注器里把 W1 从旧值 (13,252)（西线盒左侧空地）拖到版图
	 * War Weariness 专用盒中心 (250.3,147.8)。旧代码是硬编码 west[0]-30 / west[1]+46。 */
	weariness: [250.3, 147.8],
}
/* 离屏战斗 → 印刷战区盒（BATTLES[].theater，用户 2026-11-14 裁决「放到对应区域」）。
 * 与三盒印刷数量吻合：Western 3 / Naval 4 / Eastern + Near East 5。
 * Serbian / Misc 类无对应印刷盒，进算子板，不臆造落点、不建卡↔战斗绑定。 */
/* 0.12.17 S6 · G33 正名（S2 §5.3-G33）：用户口述的 IT/SB 在源码零命中，真实标识是
 * Italian（战线 id）与 Serbian（theater/战斗类别）；[6.3] 明文只讲 Miscellaneous / Serbian，
 * 故不新增 IT/SB 代号、不改战斗区绑定，沿用 D.BATTLES[].theater 的既有映射。 */
const THEATER_BOX = { Western: "west", Naval: "naval", Eastern: "east", "Near East": "east" }
/* 2026-11-19 · HE-18 落地：无印刷战区盒的战斗，按用户标注放到版图空地（900×581 原像素）。
 * 用户裁决「已进东线的不动，只把没进盒的放到对应位置」：
 *   Serbian 三战 → p71(526.8,453.4) Serbia 空地；trentino(意) + lettow(东非 Misc) → p76(51.7,351.3) 意北海湾标注区。
 *   lettow 用户 2026-11-19 裁决「和意大利放在一起」，虽 theaters 不同（Misc/意），只作显示层同堆。
 *   p72 俄罗斯点作废（tannenberg/lodz 已在东线盒）。只改显示层，不改 theater / 规则 / 卡↔战斗绑定。 */
const FIELD_BATTLE = {
	serbian: { at: [526.8, 453.4], keys: ["cer", "drina", "belgrade"], zh: "塞尔维亚战场" },
	italian: { at: [51.7, 351.3], keys: ["trentino", "lettow"], zh: "意大利战场" }
}
/* 2026-11-17 二次反馈（资源算子不显示的真 bug）：he-rules.js 的状态键是
 * Western / Naval / Eastern（THEATER_IDS），旧版显示层按小写 west/naval/east 去读
 * v.theaters[k] → 恒 undefined → 0 枚，图上永远看不到资源算子。此处只做键名映射。 */
const THEATER_STATE = { west: "Western", naval: "Naval", east: "Eastern" }
/* 算子板（实物 counter sheet 上无印刷对应格的算子，用户裁决「纯文字的也是算子」）：
 * 含 Serbian / Misc 类战斗、victory / 特殊标记、Roll Two Dice 与板面说明条。 */
const TRAY_ART = [
	{ file: "tool.roll_two_dice.png", tip: "<b>Roll Two Dice</b><br>离屏战斗掷两颗骰用的算子" },
	{ file: "note.conduct_ks.png", tip: "<b>皇帝会战阶段说明条</b><br>算子板印刷说明（纯文字算子）" },
	{ file: "note.do_not.png", tip: "<b>板面说明条</b><br>算子板印刷说明（纯文字算子）" },
	{ file: "marker.berlin_baghdad.png", tip: "<b>Berlin-Baghdad Railroad</b><br>双人局标记，单人局不使用 [2.1]" },
	{ file: "marker.aufmarsch.png", tip: "<b>Aufmarsch!</b><br>算子板标记" },
]
const BATTLE_ART = {
	tannenberg: "battle.tannenberg.png", lodz: "battle.lodz.png", gallipoli: "battle.gallipoli.png",
	ctesiphon: "battle.ctesiphon.png", palestine: "battle.palestine.png", drina: "battle.drina.png",
	belgrade: "battle.belgrade.png", cer: "battle.cer.png", mons: "battle.mons.png",
	nivelle: "battle.nivelle.png", passchendaele: "battle.passchendaele.png",
	otranto: "battle.otranto.png", falklands: "battle.falklands.png", dogger: "battle.dogger.png",
	trentino: "battle.trentino.png", lettow: "battle.lettow.png", danube: "battle.danube.png",
	flight_over_vienna: "battle.flight_over_vienna.png", russia_tires: "victory.russia_tires.png",
	/* 会话 4：emergencyaid 原先借用 marker.national_will.png，会与新增的 NW 轨标记重复占图；
	 * 改走独立文字标记（见 markEl 的 file=null 分支），不再占用任何实物算子贴图。 */
	przemyslsite: "fort.przemysl.destroyed.png", emergencyaid: null,
}
const KS_ART = { 1: "ks.ger.3.a.png", 2: "ks.ger.3.b.png", 3: "ks.fra.4.png", 4: "ks.gbr.4.png", 5: "ks.usa.5.a.png", 6: "ks.usa.5.b.png" }
/* 2026-11-18 反馈「Off-Map 盒分已进入/未上场两堆」：17 枚离屏战斗与事件卡 1:1
 * （卡面 effect 里出现该战斗英文名，实测对应卡 3/4/5/7/8/9/11/12/14/18/19/24/26/29/30/33/41）。
 * 只用于显示层判「触发卡是否已打出」，不改规则层任何绑定、不新增数值。 */
const BATTLE_EN = {
	cer: "Cer", mons: "Mons", tannenberg: "Tannenberg", drina: "Drina", lodz: "Lodz",
	falklands: "Falkland", belgrade: "Belgrade", dogger: "Dogger", gallipoli: "Gallipoli",
	lettow: "Lettow", ctesiphon: "Ctesiphon", danube: "Danube", trentino: "Trentino",
	otranto: "Otranto", nivelle: "Nivelle", passchendaele: "Passchendaele", palestine: "Palestine",
}
let BATTLE_CARD = null
function battleCardNo(key) {
	if (!BATTLE_CARD) {
		BATTLE_CARD = {}
		;(D.CARDS || []).forEach(function (c) {
			const s = String(c.effect || "") + " " + String(c.name || "")
			Object.keys(BATTLE_EN).forEach(function (k) {
				if (BATTLE_CARD[k]) return
				if (new RegExp("\\b" + BATTLE_EN[k], "i").test(s)) BATTLE_CARD[k] = c.no
			})
		})
	}
	return BATTLE_CARD[key]
}
/* 该战斗的触发卡是否已在当前牌堆（所属纪元已开放）；找不到对应卡时按「已进入」处理，避免误藏。 */
function battleInDeck(v, key) {
	const no = battleCardNo(key)
	if (!no) return true
	const c = (D.CARDS || []).filter(function (x) { return x.no === no })[0]
	if (!c) return true
	return epochOpen(v, c.epoch)
}
/* 0.12.14（用户裁决「温和档」）：按组件集中尺寸，单位 = 900×581 底图 px。
 * 旧 MK_SIZE=40 是死常量（全文件零引用），实际渲染一直是各组硬编码 20–32，
 * 导致 HE 算子视觉只有 OS（1660 口径 64–72）的一半（用户反馈「HE 这边算子太小」）。
 * 上限由容器实测决定（结果盒 125×63.5 / 战区彩盒 42×42 / holding 41×40 /
 * WarStatus 格 33.5×28 / 德援框 102×87.5），实测见 反馈整理-20261114.md §2.1。 */
const MK_SZ = {
	result: 40, battle: 30, resource: 30, holding: 28,
	/* 2026-11-18：Off-Map 盒内改左右两堆后单枚要收窄（原 30 两堆放不进 43px 宽的彩盒）。 */
	battleSmall: 24,
	warStatus: 26, nation: 30, aid: 34, aidSmall: 26, bulgarian: 36,
	weariness: 30, nw: 22, lodz: 22, conductKs: 40,
	/* 0.12.19 · H31：俄国撤退用实物算子（B 板第 11 枚），尺寸同其它 marker（30）。 */
	retreat: 30,
}
/* 2026-11-16 · H19：要塞算子放大到 96（原 76，用户「要塞算子太小看不清，放大一点」）。
 * target 属显示层推定值，实测锚点仍是格心；tray 同尺寸复用 --he-fort-size。 */
const HE_FORT_PX = 96
/* 2026-11-18：摧毁态缩到 60 并落到格子右下角（用户反馈「盖住格子」）。 */
const HE_FORT_DEAD_PX = 60
/* 2026-11-16 · H15：战线算子略小于印刷格（150 → 132），避免压住相邻印刷文字
 * （用户截图里 Carpathian 算子盖住了「Carpathic Front」字样）。目标值属显示层推定。 */
const HE_PIECE_PX = 132

/* 0.12.17 S6 · G23：obj 为可点标记对应的对象 id（民族 / 战线），
 * 只写 dataset 供点击委托倒排 view.actions，不新增版图类、不改 play.css。 */
function markEl(file, bx, by, size, tip, cls, obj, label) {
	if (!markLayer) return null
	const p = toMap(bx, by)
	const d = document.createElement("div")
	d.className = "he-mark" + (file ? "" : " mk-text") + (cls ? " " + cls : "")
	d.style.left = Math.round(p.x - size * SCALE / 2) + "px"
	d.style.top = Math.round(p.y - size * SCALE / 2) + "px"
	d.style.width = Math.round(size * SCALE) + "px"
	d.style.height = Math.round(size * SCALE) + "px"
	/* file=null → 独立文字标记（会话 4：emergencyaid 不再借用 national_will 贴图）。
	 * 0.12.18 · S6 · H31：label 可选，给无贴图的实物标记自定义文字（默认仍为「援」，零回归）。 */
	if (file) d.style.backgroundImage = "url(" + img("art/he/counters/" + file) + ")"
	else d.textContent = label || "\u63f4"
	if (tip) { d.title = tip; bindTip(d, tip) }
	if (obj) d.dataset.obj = obj
	markLayer.appendChild(d)
	return d
}
/* 会话 4：算子板条（无印刷对应格的实物算子，一格一枚贴图） */
function renderPieceBoard(items) {
	if (!trayLayer) return
	trayLayer.innerHTML = ""
	const label = document.createElement("div")
	label.className = "he-tray-label"
	label.textContent = "算子板 · 未上场标记"
	trayLayer.appendChild(label)
	items.forEach(function (it) {
		const d = document.createElement("div")
		d.className = "he-tray-piece"
		d.style.backgroundImage = "url(" + img("art/he/counters/" + it.file) + ")"
		d.title = it.tip.replace(/<[^>]*>/g, " ")
		bindTip(d, it.tip)
		trayLayer.appendChild(d)
	})
}
/* 在一排 n 枚里取第 i 枚的横坐标（居中排布） */
function spread(anchor, i, n, gap) { return anchor[0] + (i - (n - 1) / 2) * gap }
/* 结果盒里是否已有某条战斗的结果（只读 v.battleMarks）：普通战斗记 key，
 * 皇帝会战记 "Kaiser3"，个别带 "(K3)" 后缀 → 统一剥后缀再比，不做任何规则层推断。 */
function hasBattleMark(v, box, name) {
	return (((v || {}).battleMarks || {})[box] || []).some(function (k) {
		return String(k).replace(/\(K\d+\)$/, "").toLowerCase() === name
	})
}

/* ---------------- 状态标记：算什么（0.12.85 抽出，合战局复用） ----------------
 * window.SOS_heMarks(v) 只回答「有哪些标记、落在 900×581 底图哪一点」，返回描述数组；
 * renderMarkers 负责把它们落成 DOM。合战局 heos-play.js 消费同一份描述、按窗格 scale 落位，
 * 单剧本与合战不再各写一套标记坐标（第 2 步：抽共用落位函数）。
 * 描述口径：
 *   kind=img    贴图标记（file=null → 纯文字算子，label 为算子文字）
 *   kind=badge  同一摞超过 3 枚时的 ×N 角标
 *   kind=tray   算子板（未上场实物算子；合战局第 3 步再定摆放）
 *   x/y = 900×581 底图原像素（不掺 toMap）；size = 单剧本像素尺寸；
 *   w/h = 版图 px（= size×SCALE，合战 pane 3256 ≈ 底图 3300，可直接用）；anchor="c" = 以 (x,y) 为中心。
 * 只读 view（规则层零改），不碰 DOM。 */
function heMarkPx(size) { return Math.round(size * SCALE) }
function SOS_heMarks(v) {
	v = v || {}
	const out = []
	/* 与原 markEl 同参序（file,bx,by,size,tip,cls,obj,label），此处只产描述、不落 DOM */
	function pushMark(file, bx, by, size, tip, cls, obj, label) {
		const px = heMarkPx(size)
		out.push({
			kind: "img", file: file == null ? null : file, x: bx, y: by, size: size,
			w: px, h: px, anchor: "c", tip: tip || "", cls: cls || "",
			obj: obj || null, label: label || null,
		})
	}
	/* 盒内是叠放的（实物上就是一小摞），所以最多露 3 枚 + ×N 角标，避免糊成一团 */
	function badge(bx, by, n, size) {
		const px = heMarkPx(size)
		out.push({ kind: "badge", x: bx, y: by, n: n, size: size, w: px, h: px, anchor: "c", text: "\u00d7" + n })
	}
	function stack(files, base, size, tipOf, cls) {
		files.slice(0, 3).forEach(function (f, i) {
			pushMark(f, base[0] + i * 5, base[1] + i * 5, size, tipOf ? tipOf(f) : "", cls)
		})
		if (files.length > 3) badge(base[0] + 16, base[1] + 16, files.length, size)
	}
	/* 2026-11-18 反馈「战斗胜利这么多没有摊开」：结果盒里平铺（按盒宽算一行几枚），
	 * 放不下的用 ×N 角标兜底，不再一枚压一枚。 */
	function spreadBox(files, anchor, boxW, tipOf, cls) {
		if (!files.length) return
		const n = files.length
		const size = n <= 3 ? MK_SZ.result : (n <= 5 ? 32 : 28)
		const per = Math.max(1, Math.floor(boxW / (size + 3)))
		const show = files.slice(0, per)
		const step = size + 3
		show.forEach(function (f, i) {
			pushMark(f, anchor[0] - (show.length - 1) * step / 2 + i * step, anchor[1], size, tipOf ? tipOf(f) : "", cls)
		})
		if (n > show.length) badge(anchor[0] + boxW / 2 - 30, anchor[1] + size / 2 - 14, n, size)
	}

	/* 1. 三战区盒：Resources —— 2026-11-17 修正两处：
	 *   ① 状态键用 THEATER_STATE[k]（Western/Naval/Eastern），修「资源算子永远不显示」；
	 *   ② 位置从盒内（base[1]+20，压住印刷「3+/4 total/5 total」字带）移到盒外下方。
	 * 2026-11-18 反馈「资源算子往上移一点」：base[1]+52 → +34，回到彩盒下沿附近。 */
	;["west", "naval", "east"].forEach(function (k) {
		const n = Math.min(2, (((v.theaters || {})[THEATER_STATE[k]] || {}).resources) || 0)
		const base = MK_ANCHOR[k]
		for (let i = 0; i < n; i++) {
			pushMark("marker.resources.png", spread(base, i, n, 26), base[1] + 34, MK_SZ.resource,
				"<b>Resources · 资源</b><br>" + ({ west: "西线", naval: "海战", east: "东线/近东" }[k]) +
				"战区 <b>" + n + "</b> 枚（上限 2）<br><span class='he-tip-dim'>战斗每枚 +1 DRM，上限 +2；调配 1 枚耗 2 Actions [9.5]</span>", "mk-res")
		}
	})

	const settled = {}
	;["victories", "stalemates", "defeats"].forEach(function (k) {
		((v.battleMarks || {})[k] || []).forEach(function (s) {
			settled[String(s).replace(/\(K\d+\)$/, "").toLowerCase()] = true
		})
	})
	const idle = { west: [], naval: [], east: [] }
	const trayItems = TRAY_ART.slice()
	/* 2026-11-19 · HE-18：已在 FIELD_BATTLE 里指定版图空地的战斗（塞尔维亚三战 / trentino）
	 * 不再进算子板，改在下方 1c 段堆到用户标注点；其余无盒战斗（lettow）仍进算子板。 */
	const fieldKeys = {}
	Object.keys(FIELD_BATTLE).forEach(function (g) {
		FIELD_BATTLE[g].keys.forEach(function (k) { fieldKeys[k] = g })
	})
	Object.keys(BATTLE_ART).forEach(function (key) {
		if (settled[key]) return
		const b = (D.BATTLES || {})[key]
		const box = b && THEATER_BOX[b.theater]
		if (box) idle[box].push(key)
		else if (fieldKeys[key]) return /* 已在 1c 段上图，不进算子板 */
		else if (key !== "emergencyaid" && BATTLE_ART[key]) trayItems.push({
			file: BATTLE_ART[key],
			tip: "<b>" + esc((b || {}).zh || key) + "</b><br>离屏战斗算子（未上场）"
		})
	})

	/* 1b. 未结算的离屏战斗算子按印刷战区盒摆放。
	 * 2026-11-18 反馈「分左右 进入 / 未上场 两堆」：17 枚离屏战斗与事件卡 1:1
	 * （见 BATTLE_EN / battleCardNo）。判据用「触发卡所在的纪元是否已开放」（epochOpen）——
	 * 卡已在当前牌堆 = 已进入（左边这堆随时可能被抽到），卡还锁在 Mid-Day / Dusk = 未上场。
	 * 已打出并结算的会进结果盒，不在本堆里。判据属显示层推定，不改规则、不进 state。 */
	;["west", "naval", "east"].forEach(function (k) {
		const base = MK_ANCHOR[k]
		const keys = idle[k]
		if (!keys.length) return
		const entered = keys.filter(function (key) { return battleInDeck(v, key) })
		const waiting = keys.filter(function (key) { return !battleInDeck(v, key) })
		const boxZh = { west: "西线", naval: "海战", east: "东线/近东" }[k]
		;[[entered, -13, "已进入牌堆"], [waiting, 13, "未上场"]].forEach(function (grp) {
			const list = grp[0]
			if (!list.length) return
			const files = list.map(function (key) { return BATTLE_ART[key] })
			stack(files, [base[0] + grp[1], base[1] - 6], MK_SZ.battleSmall,
				function (f) {
					const key = list.filter(function (x) { return BATTLE_ART[x] === f })[0] || ""
					const no = battleCardNo(key)
					return "<b>" + esc(((D.BATTLES || {})[key] || {}).zh || key) + "</b><br>" +
						grp[2] + " · " + boxZh + "战区盒 [6.2]" +
						"<br><span class='he-tip-dim'>触发卡 " + (no ? "#" + no : "—") +
						(grp[2] === "未上场" ? "（Mid-Day / Dusk 纪元未开，还没加入牌堆）" : " 已在当前牌堆") + "</span>"
				}, "mk-battle")
		})
	})

	/* 1c. 2026-11-19 · HE-18：无印刷战区盒的战斗堆到用户标注的版图空地。
	 * 塞尔维亚三战 → p71、trentino → p76（FIELD_BATTLE）；只在未结算时显示，
	 * 已结算的进结果盒（2 段）。判「已进入/未上场」仍按 battleInDeck，与三盒口径一致。 */
	Object.keys(FIELD_BATTLE).forEach(function (g) {
		const cfg = FIELD_BATTLE[g]
		const keys = cfg.keys.filter(function (key) { return !settled[key] && BATTLE_ART[key] })
		if (!keys.length) return
		const entered = keys.filter(function (key) { return battleInDeck(v, key) })
		const waiting = keys.filter(function (key) { return !battleInDeck(v, key) })
		;[[entered, -13, "已进入牌堆"], [waiting, 13, "未上场"]].forEach(function (grp) {
			const list = grp[0]
			if (!list.length) return
			const files = list.map(function (key) { return BATTLE_ART[key] })
			stack(files, [cfg.at[0] + grp[1], cfg.at[1] - 6], MK_SZ.battleSmall,
				function (f) {
					const key = list.filter(function (x) { return BATTLE_ART[x] === f })[0] || ""
					const no = battleCardNo(key)
					return "<b>" + esc(((D.BATTLES || {})[key] || {}).zh || key) + "</b><br>" +
						grp[2] + " · " + cfg.zh + " [6.2]" +
						"<br><span class='he-tip-dim'>触发卡 " + (no ? "#" + no : "—") +
						(grp[2] === "未上场" ? "（Mid-Day / Dusk 纪元未开，还没加入牌堆）" : " 已在当前牌堆") + "</span>"
				}, "mk-battle")
		})
	})

	/* 2. 已出结果的离屏战斗 / 皇帝会战 → 顶部三结果盒 */
	const boxes = [["victories", "victory", "Victories 胜"], ["stalemates", "stalemate", "Stalemates 平"], ["defeats", "defeat", "Defeats 负"]]
	boxes.forEach(function (bx) {
		const list = ((v.battleMarks || {})[bx[0]] || []).map(function (k) {
			const km = /^Kaiser(\d)/.exec(k)
			if (km) return { file: KS_ART[Number(km[1])], tip: "皇帝会战 第 " + km[1] + " 战 → " + bx[2] }
			const key = String(k).replace(/\(K\d+\)$/, "").toLowerCase()
			const zh = ((D.BATTLES || {})[key] || {}).zh || (key === "emergencyaid" ? "紧急援助" : key)
			return { file: BATTLE_ART[key] === null ? null : (BATTLE_ART[key] || undefined),
				tip: "<b>" + esc(zh) + "</b> → " + bx[2] + " [6.2]" }
		}).filter(function (x) { return x.file !== undefined })
		spreadBox(list.map(function (x) { return x.file }), MK_ANCHOR[bx[1]],
			bx[0] === "stalemates" ? 64 : 118,
			function (f) { const i = list.map(function (x) { return x.file }).indexOf(f); return (list[i] || {}).tip }, "")
	})

	/* 3. 未开打的皇帝会战标记：回合顺序表底部的皇帝会战放置框 [10.0]（会话 4 实测归位） */
	const fought = (v.kaiser || {}).fought || []
	/* 0.12.17 S6 · G20/G50：按 [10.0]「对手为编号最小的未战标记」显式按 no 1→6 排序，
	 * 只是显示层顺序，不改规则层 kaiser.list / fought，也不臆造落点。 */
	const ksIdle = ((v.kaiser || {}).list || []).filter(function (k) { return fought.indexOf(k.no) < 0 })
		.slice().sort(function (a, b) { return (a.no || 0) - (b.no || 0) })
	stack(ksIdle.map(function (k) { return KS_ART[k.no] || "ks.ger.3.a.png" }), MK_ANCHOR.holding, MK_SZ.holding,
		function (f) {
			const k = ksIdle.filter(function (x) { return (KS_ART[x.no] || "ks.ger.3.a.png") === f })[0] || {}
			return "<b>皇帝会战 " + (k.no || "?") + " · " + (k.flag || "") + " BV" + (k.bv || "") +
				"</b><br>未开打：留在回合顺序表底部的皇帝会战放置框<br><span class='he-tip-dim'>#42 后每回合按编号 1→6 依次开打 [10.0]</span>"
		}, "mk-ks")

	/* 3b. 皇帝会战阶段说明条（用户 2026-11-14 裁决「不是有这个算子标记皇帝攻势阶段吗」）
	 * 卡 #42 Kaiserschlacht Begins → he-rules 的 kaiser_begins 置 markers.kaiser=true；
	 * 触发后这枚板面说明条搬到版图 SOP 底部 holding 右侧 (514,546)（实测无印刷墨），
	 * 未触发仍只在算子板陈列，不重复占位。 */
	const ksPhase = !!(v.markers || {}).kaiser
	if (ksPhase) {
		pushMark("note.conduct_ks.png", MK_ANCHOR.conductKs[0], MK_ANCHOR.conductKs[1], MK_SZ.conductKs,
			"<b>皇帝会战阶段 · 已启用</b><br>卡 #42 后每回合第 6 阶段打一次皇帝会战 [10.0]" +
			"<br><span class='he-tip-dim'>按编号 1→6 依次开打，6 战全结算后移出</span>", "mk-ksnote")
	}

	/* 4. 民族忠诚：三行右侧（Revolt 红标 / 否则 Support 标） */
	const NAT = [["cz", "czech", "捷克", 4], ["cr", "croat", "克罗地亚", 3], ["hu", "hung", "匈牙利", 2]]
	/* 0.12.17 S6 · G34（C-04 键名 bug）：状态键是 hungarian（he-rules.js:141），
	 * 贴图素材却是 nation.hung.*，两套键不能互相顶替 —— 只对齐读状态/叛乱的键，art 仍用 x[1]。
	 * G23：三行标记挂 data-obj=状态键，点击走对象级动作弹窗（从 view.actions 倒排）。 */
	const NAT_STATE = { cz: "czech", cr: "croat", hu: "hungarian" }
	/* H35：忠诚算子随数值沿 4 列轨左移。board.png 实测列心 151.5/185/219/252.5（步距 33.7），
	 * 值 3=Loyal 最右列、0=Revolt 最左列 [8.1]；he-rules.js:543 每次检定失败「左移一格」。
	 * 坐标来自 luma 剖面实测（非目测），verified_by/at 留空待用户复看；规则层零改，只读 v.loyalty。 */
	function loyaltyCol(lv) {
		const n = Math.max(0, Math.min(3, Number(lv) || 0))
		return 151.5 + n * 33.7
	}
	/* 2026-11-19 · HE-18：叛乱后把 nation.*.revolt.png 移到版图对应「国旗区」标注点
	 * （用户修正版 board-annotations p73 克罗地亚 / p74 匈牙利 / p75 捷克，900×581 原始像素），
	 * 不再留在忠诚轨 0 列。未叛时忠诚算子仍在轨上随 loyalty 左移，规则层零改。 */
	const REVOLT_ANCHOR = {
		croat: [352.3, 216.1], hungarian: [655.4, 209.4], czech: [466.2, 128.1]
	}
	NAT.forEach(function (x) {
		const key = NAT_STATE[x[0]] || x[1]
		const lv = (v.loyalty || {})[key]
		const revolt = (v.revolts || []).indexOf(key) >= 0
		const art = revolt ? "nation." + x[1] + ".revolt.png" : "nation." + x[1] + "." + x[3] + ".png"
		/* 叛乱落点取 REVOLT_ANCHOR；未叛仍走忠诚轨 loyaltyCol。 */
		const pos = revolt && REVOLT_ANCHOR[key] ? REVOLT_ANCHOR[key] : [loyaltyCol(lv), MK_ANCHOR[x[0]][1]]
		pushMark(art, pos[0], pos[1], MK_SZ.nation,
				"<b>" + x[2] + " 忠诚 " + lv + "/3" + (revolt ? " · Revolt" : "") + "</b><br>" +
				"<span class='he-tip-dim'>NIR " + x[3] + "；Revolt 后攻势 DRM 见 [8.3.2]，三族全叛即败 [12.1.1]</span>",
				revolt ? "mk-revolt" : "", key)
	})

	/* 5. War Status：实物只有一枚标记，放在轨道当前档 */
	const WS_ZH = ["Mobilization", "Expanded War", "Total War", "Great War"]
	const wsLv = (v.warStatus || {}).level || 0
	pushMark("marker.war_status.png", MK_ANCHOR.warStatus[0] + wsLv * MK_ANCHOR.warStatusStep, MK_ANCHOR.warStatus[1], MK_SZ.warStatus,
		"<b>War Status：" + (WS_ZH[wsLv] || "") + "</b>（第 " + (wsLv + 1) + " 档 / 4）" +
		"<br><span class='he-tip-dim'>Expanded 加 Mid-Day、Great 加 Dusk 卡 [5.0]</span>", "on")

	/* 6. 修正标记三堆：German Aid ±2 / 马肯森 / 无线电 —— 2026-11-18 反馈
	 * 「马肯森和无线电这类可用的修正算子都放到中间 German Aid 这个区，方便看数量」。
	 * 盒内左中右并排，各最多露 3 枚 + ×N 角标；马肯森没有实物贴图 → 文字算子（不臆造素材）。 */
	const aidBase = MK_ANCHOR.germanAid
	const fill = function (f, n) { const a = []; for (let i = 0; i < Math.min(n, 3); i++) a.push(f); return a }
	const ga = (v.markers || {}).germanAid || 0
	const mkCnt = (v.markers || {}).mackensen || 0
	const rd = (v.markers || {}).radio || 0
	if (ga > 0) {
		stack(fill("marker.german_aid.png", ga), [aidBase[0] - 36, aidBase[1] + 8], MK_SZ.aidSmall,
			function () { return "<b>German Aid ±2</b><br>剩余 " + ga + " 枚；每行动阶段最多用 1 枚 [9.2]" }, "mk-aid")
	}
	if (mkCnt > 0) {
		pushMark(null, aidBase[0], aidBase[1] + 8, MK_SZ.aidSmall,
			"<b>Mackensen 马肯森</b><br>剩余 " + mkCnt + " 枚；先声明战线，该战线攻势掷 2d6 取优 [9.2]",
			"mk-aid", null, "马" + mkCnt)
	}
	if (rd > 0) {
		stack(fill("marker.radio.png", rd), [aidBase[0] + 36, aidBase[1] + 8], MK_SZ.aidSmall,
			function () { return "<b>Radio Intercepts 无线电</b><br>剩余 " + rd + " 枚；可取消 1 次敌军推进 [7.6]" }, "mk-aid")
	}

	/* 7. 印刷位固定标记（有状态才显示） */
	if ((v.markers || {}).bulgarianEntry) {
		pushMark("marker.bulgarian_entry.png", MK_ANCHOR.bulgarian[0], MK_ANCHOR.bulgarian[1], MK_SZ.bulgarian,
			"<b>Bulgarian Entry · 保加利亚参战</b><br>#17 后放置；对 Romania 攻势永久 +1 DRM [8.3.2]", "")
	}
	if ((v.markers || {}).bulgarianTrench) {
		/* 2026-11-18 反馈「保加利亚战壕应该放到巴尔干第四格」：旧锚点 bulgarian[0]-40=(695,462)
		 * 压在 Bulgarian Entry 印刷框上；[7.4] 壕沟在场时从 Salonika(5) 进 Veles(4) 须掷骰 < BV
		 * → 落到 Balkan 第 4 格（Veles）格心，坐标取自 he-data.js 的 cells，不另编。 */
		const bv4 = (D.BOARD.fronts.Balkan.cells || []).filter(function (c) { return c.pos === 4 })[0]
		const tx = bv4 ? bv4.x : MK_ANCHOR.bulgarian[0] - 40
		const ty = bv4 ? bv4.y : MK_ANCHOR.bulgarian[1]
		pushMark("marker.bulgarian_trench.png", tx, ty, MK_SZ.bulgarian,
			"<b>保加利亚壕沟</b><br>从 Salonika(5) 推进 Balkan 需掷骰 &lt; BV [7.4]", "")
	}
	if ((v.markers || {}).warWeariness) {
		pushMark("marker.war_weariness.png", MK_ANCHOR.weariness[0], MK_ANCHOR.weariness[1], MK_SZ.weariness,
			"<b>War Weariness · 战争疲敝</b><br>离屏战斗 −1 DRM（#45 后）", "mk-ww")
	}

	/* 8. 会话 4：National Will 标记——开局落在 0 格，之后沿轨随 v.nw 移动 [3.0]/[11.0]。
	 * 0 格中心 (226.5,35) 与格距 33.6 均为 2026-11-14 S2 复测值（旧 241.5/28 错半格）。 */
	const nw = Number(v.nw) || 0
	const nwClamped = Math.max(-5, Math.min(5, nw))
	pushMark("marker.national_will.png", MK_ANCHOR.nw[0] + nwClamped * MK_ANCHOR.nwStep, MK_ANCHOR.nw[1], MK_SZ.nw,
		"<b>National Will · 国家意志 " + nw + "</b><br>开局置于 0 格，每回合按胜负与叛乱调整 [11.0]")

	/* 9. LODZ +1 DRM 实物算子：规则书 [8.3.2]「the Lodz victory」明写——罗兹战役**打赢后**才生效，
	 * 故只在结果盒 Victories 里出现 lodz 时才上图（旧版开局就摆，用户反馈「这个算子是事件以后才放上去吧」）。
	 * 判定只读 v.battleMarks.victories，不改规则层。 */
	if (hasBattleMark(v, "victories", "lodz")) {
		pushMark("marker.lodz_drm.png", MK_ANCHOR.lodz[0], MK_ANCHOR.lodz[1], MK_SZ.lodz,
			"<b>LODZ +1 DRM</b><br>罗兹战役胜利后，对波兰战线攻势 +1 DRM（叠加 [8.3.2]）", "mk-lodz")
	}

	/* 10. 算子板：没有印刷对应格的实物算子，纯文字算子同样在内（用户 2026-11-14 裁决）
	 * 0.12.14：阶段说明条上版图后从板上撤下，避免同枚算子画两处。 */
	out.push({ kind: "tray", items: trayItems.filter(function (it) { return !(ksPhase && it.file === "note.conduct_ks.png") }) })

	/* 11. 0.12.18 · S6 · H31：大撤退 [9.4] 后把 Russian Retreat 标记放到 Brest-Litovsk。
	 * 规则层 doGreatRetreat() 已置 v.markers.russianRetreat=true 并永久移除 Polish；
	 * 显示层原本零引用该标记 → 补一枚文字标记（素材库无 retreat 贴图，按「纯文字算子也算算子」裁决）。
	 * 落点取 Polish 轨道 pos=5（Brest-Litovsk）的印刷格心，从数据层读，不硬编码、不臆造坐标。 */
	if ((v.markers || {}).russianRetreat) {
		const plCells = ((D.BOARD.fronts || {}).Polish || {}).cells || []
		const bl = plCells.filter(function (c) { return c.pos === 5 })[0]
		/* 0.12.19 · H31：改用实物算子贴图（原为文字标记，用户指出「不是有相应的算子吗」）。
		 * 素材 = 组件 B 板第 11 枚 Russian Retreat（黄底双头鹰），已切为 art/he/counters/marker.russian_retreat.png。 */
		if (bl) pushMark("marker.russian_retreat.png", bl.x, bl.y, MK_SZ.retreat,
			"<b>Russian Retreat · 俄国撤退 [9.4]</b><br>大撤退后置于 Brest-Litovsk；Polish 战线永久移除",
			null, null)
	}
	return out
}

/* 消费描述数组落 DOM（单剧本口径：坐标 / 尺寸 / 贴图 / tooltip 与抽离前逐字一致） */
function renderMarkers(v) {
	if (!built) buildBoard()
	if (!markLayer) return
	markLayer.innerHTML = ""
	SOS_heMarks(v).forEach(function (m) {
		if (m.kind === "tray") { renderPieceBoard(m.items); return }
		if (m.kind === "badge") {
			const p = toMap(m.x, m.y)
			const d = document.createElement("div")
			d.className = "he-count"
			d.textContent = m.text
			d.style.left = Math.round(p.x) + "px"
			d.style.top = Math.round(p.y + m.size * SCALE / 2 - 10) + "px"
			markLayer.appendChild(d)
			return
		}
		markEl(m.file, m.x, m.y, m.size, m.tip, m.cls, m.obj, m.label)
	})
}

/* ---------------- 顶栏（会话 3 · 五槽契约，基准 os-play.js） ----------------
 * #toolbar  齿轮 + 平台图标（不动）
 * #prompt   阶段名（平台写，模块禁写；infobar 不再重复写「阶段」）
 * #infobar  KPI 数据带，只放数值
 * #topbar   低频工具钮（撤销），短标签按 applyToolLabels() 宽度预算收缩
 * #stagebar 静态「下一阶段」按钮（第二栏）
 * #actionbar 只放本帧合法动作
 * 文档 / 说明 / 牌表 / 局面 / 投降 全部收进齿轮菜单。 */
const BTN = { refortify: "加固要塞", great_retreat: "大撤退" }
const FRONT_SHORT = { Polish: "波兰", Carpathian: "喀尔巴阡", Romanian: "罗马尼亚", Balkan: "巴尔干", Italian: "意大利" }
const NAT_SHORT = { czech: "捷克", croat: "克罗地亚", hungarian: "匈牙利" }
const THEAT_SHORT = { Western: "西线", Naval: "海战", Eastern: "东线" }

/* 投降会立即判负（he-rules.js 的 case "concede"），先弹原生确认，取消则不发送动作；
 * 与 FJ 菜单「投降…」一致，不依赖平台 common/ 的 confirm_action_button 系列 helper。 */
function confirmConcede() {
	if (typeof window.confirm !== "function") return true
	return window.confirm("确定投降并结束本局？")
}

const HE_TOOLS = [
	{ act: "card", label: "事件卡", short: "卡", tip: "查看当前事件卡（卡面效果 / 推进 / 触发 / 行动数）" },
	{ act: "undo", label: "撤销", short: "撤销", tip: "撤销上一步（整状态快照）" },
]
function applyToolLabels() {
	/* 与 os-play.js 同款：≤1280 宽时切短标签，避免 #infobar 被挤到静默裁切。 */
	const narrow = window.innerWidth <= 1280
	HE_TOOLS.forEach(function (t) {
		const n = document.querySelector('#topbar button[data-act="' + t.act + '"]')
		if (!n) return
		if (t.act === "card") {
			/* 0.12.12：按钮上直接带当前卡号，侧栏不再放卡面条 */
			const c = window.__heCard
			n.textContent = narrow ? (c ? "#" + c.no : "卡") : ("事件卡" + (c ? " #" + c.no : ""))
			n.disabled = !c
			return
		}
		n.textContent = narrow ? t.short : t.label
	})
}
function openDoc(file) { window.open(BASE + file, "_blank") }
function buildHEMenu() {
	const menu = document.querySelector("#toolbar details menu")
	if (!menu) return
	/* 本剧本不跑 PREV.init：菜单里只有平台项。这里隐藏模块追加项、只追加本剧本项。 */
	Array.prototype.slice.call(menu.children).forEach(function (li) {
		if (li.dataset && li.dataset.he) return
		if (li.dataset && li.dataset.act) li.style.display = "none"
		else if (li.classList && (li.classList.contains("title") || li.classList.contains("separator"))) li.style.display = "none"
	})
	if (menu.querySelector('[data-he="hetitle"]')) return
	const t = document.createElement("li")
	t.className = "title"; t.dataset.he = "hetitle"; t.textContent = "哈布斯堡的月蚀 · 说明"
	menu.appendChild(t)
	;[["当前事件卡", function () { openCard() }],
		["简易流程（10 分钟上手）", function () { openDoc("he-quickstart-zh.html") }],
		["中文规则", function () { openDoc("he-rules-zh.html") }],
		["规则书原件（英文 PDF）", function () { openDoc("he-rules-original.pdf") }],
		["辅助卡（Play Aid）", function () { openDoc("he-aide-zh.html") }],
		["本作说明", function () { openInfo("help") }],
		["牌表总览（50 张）", function () { openInfo("deck") }],
		["局面摘要", function () { openInfo("status") }],
		["投降…", function () { if (confirmConcede()) send("concede") }]].forEach(function (it, i) {
			const li = document.createElement("li")
			li.className = "menu_item"; li.dataset.he = "he" + i; li.textContent = it[0]
			li.addEventListener("click", function () { it[1]() })
			menu.appendChild(li)
		})
}

/* 0.12.17 S6 · G45：效果说明只写规则书/源码已有的条款内容，不新增数值、不新造译名。 */
const ACT_TIP = {
	offensive: "发动攻势：掷 1d6 + DRM > BV 则敌军后退 1 格 [9.2]",
	loyalty_up: "提升该民族忠诚 1 级，需掷骰检定 [9.6]",
	allocate: "调配 1 枚 Resources 到该战区 [9.5]",
	refortify: "加固 Przemyśl 要塞 [9.7]",
	great_retreat: "大撤退：War Status ≥ Expanded War 时永久移除 Polish [9.4]",
	german_staff: "回收该战区 1 枚 Resources → +1 Reserve Action [9.8]",
	use_german_aid: "German Aid +2 DRM：先声明战线、再对该战线发动攻势才生效；不是单独发动一次攻势 [9.2]",
	use_mackensen: "Mackensen 掷两骰取优：先声明战线，本回合该战线攻势掷 2d6 取最大值；同回合不可用于不同 Front [9.2]",
}
function actionButtons(v) {
	const out = []
	const a = v.actions || {}
	/* G40：Italian 河流格判据照 he-rules.js canOffensive()（udinePos=3 / piavePos=5，
	 * 中文 [9.2] 明文「Italian 在 3(Udine) / 5(Piave) 格攻势耗 2 Actions」），只用于文案。 */
	const italian = (v.fronts || []).filter(function (f) { return f.id === "Italian" })[0]
	function push(verb, arg, label, pri, cost) {
		if (can(verb, arg)) out.push({ verb: verb, arg: arg, label: label, pri: pri,
			tip: ACT_TIP[verb] || verb, cost: cost || "" })
	}
	;(a.offensive || []).forEach(function (id) {
		const river = id === "Italian" && italian && (italian.pos === 3 || italian.pos === 5)
		push("offensive", id, "攻势·" + FRONT_SHORT[id], 1, river ? "2 Actions" : "1 Action")
	})
	;(a.loyalty_up || []).forEach(function (n) { push("loyalty_up", n, "忠诚·" + NAT_SHORT[n], 0) })
	;(a.allocate || []).forEach(function (t) { push("allocate", t, "资源·" + THEAT_SHORT[t], 0) })
	push("refortify", undefined, BTN.refortify, 0)
	push("great_retreat", undefined, BTN.great_retreat, 0)
	;(a.german_staff || []).forEach(function (t) { push("german_staff", t, "德参·" + THEAT_SHORT[t], 0) })
	/* G45：修正按钮不再写成「德援·X / 马肯森·X」这种像独立攻势的文案。 */
	;(a.use_german_aid || []).forEach(function (id) { push("use_german_aid", id, "德援+2·" + FRONT_SHORT[id], 0) })
	;(a.use_mackensen || []).forEach(function (id) { push("use_mackensen", id, "2骰取优·" + FRONT_SHORT[id], 0) })
	return out
}
/* 动作条分组（#11a 用户裁决「按动作类型」）：
 * 攻势 / 德援 / 其他 三组；皇帝会战阶段的 7 枚 = 攻势 2 + 德援 5，按钮总数与动作语义均不变，
 * 只改呈现层的分组归属（不碰 view.actions，不做「按战线折叠」）。 */
const ACT_GROUP = {
	offensive: "atk", use_german_aid: "aid", use_mackensen: "aid",
}
const ACT_GROUPS = [["atk", "攻势"], ["aid", "德援"], ["misc", "其他"]]
function groupButtons(list) {
	const out = ACT_GROUPS.map(function (g) { return { key: g[0], label: g[1], items: [] } })
	list.forEach(function (b) {
		const k = ACT_GROUP[b.verb] || "misc"
		out.forEach(function (g) { if (g.key === k) g.items.push(b) })
	})
	return out.filter(function (g) { return g.items.length })
}

/* 2026-11-16 FB-20261116 · H28/H30：动作条按「攻势 / 资源 / 忠诚 / 其他」大类重整。
 * 顶层只显示大类按钮（带可用数），点击弹窗列出该类子行动 + 每条效果说明，点子行动才执行。
 * 这是纯显示层：从现有 view.actions 倒排，view.actions / 规则层 / verb 语义零改动；
 * 大类归属只按 verb 归类，不新增数值、不臆造条款。 */
/* 2026-11-17 二次反馈：旧版把 German Aid / 2骰取优 并进「攻势」，
 * 一个「攻势 7」里混着 2 个真攻势 + 5 个修正（还含未进场战线），类别名不符实。
 * 现拆出独立的「支援」类；5 个 verb 与 view.actions 全部原样保留，只改归属。 */
const ACT_CATS = [
	{ key: "offensive", label: "攻势", verbs: ["offensive"] },
	{ key: "aid", label: "支援", verbs: ["use_german_aid", "use_mackensen"] },
	{ key: "resource", label: "资源", verbs: ["allocate", "german_staff"] },
	{ key: "loyalty", label: "忠诚", verbs: ["loyalty_up"] },
	{ key: "other", label: "其他", verbs: ["refortify", "great_retreat"] },
]
/* 2026-11-16 · H28（符合性核对后修正）：用户要的是「合并」，不是「大类条 + 原列表叠加」。
 * 子行动行默认收起，只在点「全部」时才展开；点大类仍走向上弹窗。状态记在模块变量，重渲染不丢。 */
let catAllOpen = false
function catOf(verb) {
	for (let i = 0; i < ACT_CATS.length; i++) {
		if (ACT_CATS[i].verbs.indexOf(verb) >= 0) return ACT_CATS[i]
	}
	return ACT_CATS[ACT_CATS.length - 1]
}
function actionsByCat(list) {
	return ACT_CATS.map(function (c) {
		return { cat: c, items: list.filter(function (b) { return c.verbs.indexOf(b.verb) >= 0 }) }
	}).filter(function (g) { return g.items.length })
}
/* 点大类 → 弹窗列出该类的子行动；每条给 ACT_TIP 效果说明，点条目才真正 send。 */
function openCatActions(catKey, list) {
	const cat = ACT_CATS.filter(function (c) { return c.key === catKey })[0]
	if (!cat) return
	const items = list.filter(function (b) { return cat.verbs.indexOf(b.verb) >= 0 })
	let html = "<div class='sos-obj-menu'><div class='sos-obj-head'><b>" + esc(cat.label) +
		"</b> · " + items.length + " 项可用行动</div><div class='sos-obj-acts'>"
	items.forEach(function (b) {
		/* 2026-11-18 反馈：攻势汇总里要看得到对应战线的战力 BV 与当前 DRM 构成
		 * （只读 view.fronts.drmParts，不动规则）。 */
		let bv = "", drmTxt = ""
		if (b.verb === "offensive") {
			const fr = ((window.view || {}).fronts || []).filter(function (x) { return x.id === b.arg })[0]
			if (fr) {
				const sum = (fr.drmParts || []).reduce(function (s, p) { return s + p.v }, 0)
				bv = " <span class='he-bv'>BV" + esc(fr.bv) + " · 第 " + esc(fr.pos) + " 格 · DRM " +
					(sum > 0 ? "+" : "") + esc(sum) + "</span>"
				if ((fr.drmParts || []).length) {
					drmTxt = "　DRM：" + fr.drmParts.map(function (p) {
						return (p.v > 0 ? "+" : "") + p.v + " " + p.why
					}).join("、")
				}
			}
		}
		html += "<button type='button' data-verb='" + esc(b.verb) + "'" +
			(b.arg !== undefined ? " data-arg='" + esc(b.arg) + "'" : "") +
			" title='" + esc(b.tip) + "'>" + esc(b.label) +
			(b.cost ? " <span class='sos-cost'>" + esc(b.cost) + "</span>" : "") + bv +
			"<br><span class='he-tip-dim'>" + esc(b.tip + drmTxt) + "</span></button>"
	})
	html += "</div></div>"
	openActionPopup("行动 · " + cat.label, html)
	const box = $("infoview")
	const body = box && box.querySelector(".ibody")
	if (!body || !body.querySelectorAll) return
	Array.prototype.forEach.call(body.querySelectorAll("button[data-verb]"), function (b) {
		b.addEventListener("click", function () {
			box.hidden = true
			send(b.dataset.verb, b.dataset.arg === undefined ? undefined : b.dataset.arg)
		})
	})
}
function buildTools() {
	const bar = $("actionbar"), info = $("infobar"), top = $("topbar")
	if (bar && !bar.dataset.heBuilt) {
		bar.dataset.heBuilt = "1"
		bar.innerHTML = ""
		const acts = document.createElement("div")
		acts.id = "hetools"
		bar.appendChild(acts)
	}
	if (info && !info.dataset.heBuilt) {
		info.dataset.heBuilt = "1"
		info.innerHTML = ""
		const kpi = document.createElement("div")
		kpi.id = "heinfo"
		info.appendChild(kpi)
	}
	if (top && !top.dataset.heBuilt) {
		top.dataset.heBuilt = "1"
		top.innerHTML = ""
		HE_TOOLS.forEach(function (t) {
			const n = document.createElement("button")
			n.type = "button"; n.dataset.act = t.act; n.textContent = t.label; n.title = t.tip
			top.appendChild(n)
		})
		top.addEventListener("click", function (ev) {
			const n = ev.target && ev.target.closest ? ev.target.closest("button[data-act]") : null
			if (!n) return
			if (n.dataset.act === "undo" && can("undo")) send("undo")
			else if (n.dataset.act === "card") openCard()
		})
		applyToolLabels()
		if (!window.__heToolResize && typeof window.addEventListener === "function") {
			window.__heToolResize = 1
			window.addEventListener("resize", applyToolLabels)
		}
	}
	buildHEMenu()
}
function renderTools(v) {
	let box = $("hetools")
	if (!box) { buildTools(); box = $("hetools") }
	if (!box) return
	const list = actionButtons(v)
	/* 0.12.14：分组渲染 + 签名防闪（照 os-play.js:829 的做法）——只在可用动作集合 /
	   阶段 / 待决变化时重建 DOM（签名记在元素 dataset 上，重建容器后自然重画）。 */
	const sig = list.map(function (b) { return b.verb + ":" + (b.arg === undefined ? "" : b.arg) }).join(",") +
		"|" + v.phase + "|" + (v.pending ? 1 : 0)
	if (box.dataset.sig !== sig) {
		box.dataset.sig = sig
		/* 0.12.17 S6 · G25/G35/G40/G45：汇总条 + 「其他」组折叠 + 花费文案 + 效果说明。
		 * 只挂 S4 已冻结的 .sos-sum / .sos-cost / .sos-fold，按钮总数与 view.actions 语义不变。 */
		const groups = groupButtons(list)
		const catGroups = actionsByCat(list)
		const sum = "<span class='sos-sum'>共 " + list.length + " 项 · " +
			groups.map(function (g) { return esc(g.label) + " " + g.items.length }).join(" · ") + "</span>"
		const foldBtn = groups.some(function (g) { return g.key === "misc" })
			? "<button type='button' data-fold='misc' title='展开/收起其他行动'>其他 ▾</button>" : ""
		/* 2026-11-16 · H28/H30：大类快捷条（攻势/资源/忠诚/其他）置顶，点击弹该类子行动。
		 * .sos-catbar 是 H27 视觉区隔用的结构钩子（CSS 用现成 .sos-sum/.sos-chip 变量配色，不新增类名体系）。 */
		const catAll = catGroups.length
			? "<button type='button' class='sos-cat sos-catall' data-cat-all='1'" +
				" title='展开 / 收起全部行动按钮（默认收起，只走大类弹窗）'>全部 " + (catAllOpen ? "▴" : "▾") + "</button>" : ""
		const catBar = catGroups.length
			? "<div class='sos-catbar'>" + catGroups.map(function (g) {
				return "<button type='button' class='sos-cat' data-cat='" + esc(g.cat.key) + "'" +
					" title='展开" + esc(g.cat.label) + "行动（" + g.items.length + " 项）'>" +
					esc(g.cat.label) + " <span class='sos-sum'>" + g.items.length + "</span> ▾</button>"
			}).join("") + catAll + "</div>" : ""
		/* 边界：若某帧动作全落在四大类之外（大类条为空、没有展开开关），就不折叠，避免动作看不见。 */
		box.innerHTML = list.length ? catBar + "<div class='sos-catsub'" + (catAllOpen || !catGroups.length ? "" : " data-collapsed='1'") + ">" + sum + foldBtn + groups.map(function (g) {
			return "<span class='he-grp" + (g.key === "misc" ? " sos-fold" : "") + "' data-grp='" + g.key + "'>" +
				"<span class='he-grp-h'>" + esc(g.label) + " " + g.items.length + "</span>" +
				g.items.map(function (b) {
					return "<button type='button' data-pri='" + (b.pri ? 1 : 0) + "' data-verb='" + esc(b.verb) + "'" +
						(b.arg !== undefined ? " data-arg='" + esc(b.arg) + "'" : "") +
						" data-tip='" + esc(b.tip) + "' title='" + esc(b.tip) + "'>" + esc(b.label) +
						(b.cost ? "<span class='sos-cost'> " + esc(b.cost) + "</span>" : "") + "</button>"
				}).join("") +
				"</span>"
		}).join("") + "</div>" : "<span class='he-dim'>本阶段没有可用行动</span>"
		if (box.querySelectorAll) Array.prototype.forEach.call(box.querySelectorAll("button[data-verb]"), function (b) {
			bindTip(b, esc(b.dataset.tip || b.title))
		})
	}
	if (!box.dataset.heBound) {
		box.dataset.heBound = "1"
		box.addEventListener("click", function (ev) {
			const t0 = ev.target
			/* 2026-11-16 · H28/H30：点大类按钮 → 弹该类子行动（含效果说明），点子行动才执行。 */
			const cat = t0 && t0.closest ? t0.closest("button[data-cat]") : null
			if (cat) {
				const cv = window.view
				if (cv) openCatActions(cat.dataset.cat, actionButtons(cv))
				return
			}
			/* 2026-11-16 · H28：默认收起后，给「全部 ▾」一个显式出口，避免高频玩家多一次弹窗。 */
			const allBtn = t0 && t0.closest ? t0.closest("button[data-cat-all]") : null
			if (allBtn) {
				const sub = box.querySelector ? box.querySelector(".sos-catsub") : null
				if (sub) {
					catAllOpen = !catAllOpen
					if (catAllOpen && sub.removeAttribute) sub.removeAttribute("data-collapsed")
					else if (sub.setAttribute) sub.setAttribute("data-collapsed", "1")
					allBtn.textContent = "全部 " + (catAllOpen ? "▴" : "▾")
				}
				return
			}
			/* G25 折叠：只切 class、不重建 DOM，故不影响签名防闪；按钮不带 data-verb，动作计数不变。 */
			const fold = t0 && t0.closest ? t0.closest("button[data-fold]") : null
			if (fold) {
				const g = box.querySelector ? box.querySelector(".he-grp[data-grp='" + fold.dataset.fold + "']") : null
				if (g && g.classList) {
					const folded = g.classList.toggle("sos-fold")
					fold.textContent = folded ? "其他 ▾" : "其他 ▴"
				}
				return
			}
			const btn = t0 && t0.closest ? t0.closest("button[data-verb]") : null
			if (btn) send(btn.dataset.verb, btn.dataset.arg === undefined ? undefined : btn.dataset.arg)
		})
	}
	const inf = $("heinfo")
	if (inf) {
		/* 2026-11-18 反馈：顶栏要像 SD 那样每项一个框。改用 SD 的 .kpi 结构
		 * （play.css:80-91 已有样式：1px 黑框白底 / 标签 10.5 灰 / 数值 15 粗 / AP 反白），
		 * 数值口径与旧版完全一致，只换呈现。 */
		const kpi = function (cls, label, val) {
			return SOS_kpi(cls, label, val)
		}
		inf.innerHTML =
			kpi("turn", "回合", esc(v.turn)) +
			kpi("ap", "AP", esc(v.ap) + (v.reserveAp ? "+" + esc(v.reserveAp) : "")) +
			kpi("nw", "国家意志", esc(v.nw)) +
			kpi("decks", "牌堆", esc(v.deck.remaining) + "/" + esc(v.deck.total)) +
			kpi("war", "战况", esc(v.warStatus.zh))
	}
	const top = $("topbar")
	if (top) {
		const u = top.querySelector('button[data-act="undo"]')
		if (u) u.disabled = !can("undo")
	}
	const nxt = $("nextphase")
	if (nxt) {
		nxt.disabled = false
		nxt.textContent = v.pending ? "请先待决" : "下一阶段"
		if (!nxt.dataset.bound && !nxt.dataset.he) {   /* H14：平台链已绑定则不再重复绑（否则一次点击推进两阶段） */
			nxt.dataset.he = "1"
			nxt.addEventListener("click", function () {
				const cur = window.view
				if (cur && cur.pending) return
				/* 2026-11-18 反馈「点下一阶段浮窗不关」：兜底绑定补上与平台 bindNextPhase 同口径的关窗，
				 * 并抑制下一张卡的自动重弹（否则换回合瞬间又弹出来，观感像关不掉）。 */
				const bx = $("infoview")
				if (bx && !bx.hidden) bx.hidden = true
				if (typeof closeActionPopup === "function") closeActionPopup()
				else if (bx && bx.classList.contains("compact")) bx.classList.remove("compact", "wide")
				heSuppressNextCard = true
				send("next_phase")
			})
		}
	}
}

/* ---------------- 状态面板（侧栏） ----------------
 * 0.12.12：侧栏恢复成与其他剧本一致的三块（玩家 / 回合信息 / 日志）——
 * 事件卡不再做成侧栏卡面条（它占了 #log 的高度，用户 2026-11-14 反馈
 * 「不是有原来的弹窗和按钮吗」），改为顶栏「事件卡」按钮 + 弹窗；
 * 局面面板默认折叠成一行标题，点开才展开（展开限高 44vh 内滚）。 */
function buildOverlay() {
	const main = document.querySelector("main")
	const aside = document.querySelector("aside")
	/* 旧版残留在 aside 里的卡面条（v0.12.2–0.12.11）就地移除，避免升级后仍占日志高度 */
	const old = $("hecardbar")
	if (old && old.parentNode) old.parentNode.removeChild(old)
	if (!$("hepanel")) {
		const p = document.createElement("div")
		p.id = "hepanel"
		if (aside && aside.appendChild) {
			const log = aside.querySelector ? aside.querySelector("#log") : null
			if (log && log.parentNode === aside && aside.insertBefore) aside.insertBefore(p, log)
			else aside.appendChild(p)
		} else if (main) main.appendChild(p)
	}
	/* 0.12.12：局面面板折叠开关（事件委托绑一次；innerHTML 每次重渲染不受影响） */
	const hp = $("hepanel")
	if (hp && !hp.dataset.heFold) {
		hp.dataset.heFold = "1"
		hp.addEventListener("click", function (ev) {
			const t = ev.target
			if (!t || !t.classList || !t.classList.contains("he-p-fold")) return
			const on = !hp.classList.contains("min")
			hp.classList.toggle("min", on)
			hp.dataset.min = on ? "1" : "0"
			t.textContent = on ? "展开" : "收起"
			try { localStorage.setItem("he:panelMin", on ? "1" : "0") } catch (e) { }
		})
	}
}
const NAT_COLOR = { czech: "#8a5a2b", croat: "#3c6d8f", hungarian: "#5c7a3a" }
/* plain=true 时只出文字（「喀尔巴阡×2、随机+1」），给合战弹窗等无 he-cd-chip 样式的作用域用；
 * 单剧本一律不传第三个参数，分支与旧写法逐字一致。 */
function chips(list, kind, plain) {
	return (list || []).map(function (x) {
		const label = kind === "adv" ? (FRONT_SHORT[x.front] || x.front)
			: (x.kind === "random" ? "随机" : (NAT_SHORT[x.nation] || x.nation))
		const drm = (kind === "trg" && x.drm) ? (x.drm > 0 ? "+" + x.drm : String(x.drm)) : ""
		if (plain) return label + (x.times > 1 ? "×" + x.times : "") + drm
		const col = kind === "adv"
			? (((D.BOARD.fronts || {})[x.front] || {}).color || "#666")
			: (NAT_COLOR[x.nation] || "#666")
		return "<span class='he-cd-chip' style='background:" + esc(col) + "'>" + esc(label) +
			(x.times > 1 ? "×" + esc(x.times) : "") + esc(drm) + "</span>"
	}).join(plain ? "、" : "")
}
/* 0.12.2：事件卡改成「卡牌样式」——左侧竖排卡名 + 卡号，右侧 Effect/Advance/Trigger/Actions。
 * 排版依据实物卡面（哈布斯堡的月蚀/卡牌/pic1936563.webp，卡 #34）；无卡面图时用 CSS 复刻版式，
 * 不冒充扫描图（仍标「译名草案·待核」）。 */
function cardHtml(c, noFold) {
	const adv = chips(c.advances, "adv")
	const trg = chips(c.triggers, "trg")
	const zh = c.effectZh || ""
	return "<div class='he-card'>" +
		"<div class='he-cd-rail'><span class='he-cd-no'>" + esc(c.no) + "</span>" +
		"<span class='he-cd-vert'>" + esc(c.name) + "</span></div>" +
		"<div class='he-cd-main'>" +
		"<div class='he-cd-row he-cd-eff' title='" + esc(zh || c.effect || "") + "'><b>Effect:</b>" + esc(zh || c.effect || "—") +
		(noFold ? "" : "<button class='he-cd-fold' type='button' title='收起/展开卡面'>收起</button>") +
		(zh ? "<div class='he-cd-en'>" + esc(c.effect || "") + "</div>" : "") + "</div>" +
		"<div class='he-cd-row'><b>Advance:</b><span class='he-cd-chips'>" + (adv || esc(c.advanceRaw || "—")) + "</span></div>" +
		"<div class='he-cd-row'><b>Trigger:</b><span class='he-cd-chips'>" + (trg || esc(c.triggerRaw || "—")) + "</span></div>" +
		"<div class='he-cd-row he-cd-num'><b>Actions:</b>" + esc(c.actions != null ? c.actions : "—") + "</div>" +
		/* 2026-11-17 反馈：c.errata 是「xlsx 原文 vs 规则书/勘误帖」的内部核对说明，
		 * 不是卡面印刷文字，玩家侧不再显示（内部仍留在 he-data.js 供查证）。 */
		/* 2026-11-18 反馈：note 行原来整段是小号灰字，还要玩家先看「（中文译名）」。
		 * 改为：说明文字用正常字号；译名单独挪到最后一行小字。 */
		((c.notesZh || c.notes) ? "<div class='he-cd-note'>" + esc(c.notesZh || c.notes) + "</div>" : "") +
		"<div class='he-cd-zh'>译名：" + esc(c.nameZh) + "</div>" +
		"</div></div>"
}
function renderCardBar(v) {
	/* 0.12.12：侧栏不再渲染卡面条（挤占 #log 高度）。当前事件卡改由顶栏
	   「事件卡」按钮 + 弹窗查看（openCard），这里只记录数据并刷新按钮标签。 */
	window.__heCard = v && v.card ? v.card : null
	applyToolLabels()
}
function markChip(label, val, on, title) {
	return "<span class='he-mark" + (on ? " on" : "") + "' title='" + esc(title || label) + "'>" +
		esc(label) + (val === undefined || val === null ? "" : esc(val)) + "</span>"
}
/* 2026-11-16 FB-20261116 · H33：把卡面 note 上的「攻势修正 / 战线禁攻」要点前置到行动点行。
 * 口径与 he-rules.js revoltDrm() 完全一致（捷克→波兰/喀尔巴阡、克罗地亚→巴尔干/意大利、
 * 匈牙利→罗马尼亚/喀尔巴阡 各 −1 DRM [8.3.2]），只读 v.revolts 显示，不新增/不改任何数值。 */
const REVOLT_AFFECTS = {
	czech: ["Polish", "Carpathian"], croat: ["Balkan", "Italian"], hungarian: ["Romanian", "Carpathian"],
}
function revoltDrmChips(v) {
	const out = []
	;(v.revolts || []).forEach(function (n) {
		const fronts = REVOLT_AFFECTS[n]
		if (!fronts) return
		const natZh = NAT_SHORT[n] || n
		const frontZh = fronts.map(function (f) { return FRONT_SHORT[f] })
		const tip = natZh + " Revolt → " + frontZh.join(" / ") + " 攻势 −1 DRM [8.3.2]"
		out.push("<span class='sos-chip' title='" + esc(tip) + "'>" +
			esc(natZh) + "叛→" + esc(frontZh.join("/")) + " −1</span>")
	})
	if (v.markers && v.markers.bulgarianTrench) {
		out.push("<span class='sos-chip' title='Bulgarian Trench Line 在场：Balkan 攻势需 < Battle Value [7.4]'>壕沟→巴尔干禁攻</span>")
	}
	return out.join(" ")
}
function panelHtml(v, noFold) {
	let h = "<div class='he-p-h'><b>局面</b><span class='he-k'>第 " + esc(v.turn) + " 回合</span>" +
		(noFold ? "" : "<button class='he-p-fold' type='button' title='展开/收起局面面板（折叠后把高度让给日志）'>收起</button>") +
		"</div><div class='he-p-b'>"
	if (v.historical) h += "<div class='he-p-r'><span>牌序</span><span>[13.1] 历史顺序 #1→#50</span></div>"
	if (v.opts && v.opts.length) {
		const names = v.opts.map(function (id) {
			const d = (v.optionalDefs || []).filter(function (x) { return x.id === id })[0]
			return d ? id + " " + d.name : id
		})
		h += "<div class='he-p-r'><span>可选规则</span><span>" + esc(names.join("；")) + "</span></div>"
	}
	h += "<div class='he-p-r'><span>战线</span><span>"
	v.fronts.forEach(function (f) {
		const st = frontStat(v, f.id)
		h += "<div class='he-fr' style='border-left:6px solid " + esc(f.color) + "'>" +
			esc(f.zh) + " · BV" + esc(f.bv) + " · " + (f.inPlay ? "第 " + esc(f.pos) + " 格" + (f.cell ? " " + esc(f.cell.name) : "") : "<b>已离场</b>") +
			(f.weak ? " · 弱面" : "") +
			(f.inPlay ? "<br><span class='he-dim'>牌堆推进 " + st.adv + " / 后退 " + st.ret + "</span>" : "") +
			"</div>"
	})
	h += "</span></div>"
	h += "<div class='he-p-r'><span>民族忠诚</span><span>"
	Object.keys(v.loyalty).forEach(function (n) {
		h += "<div>" + esc(NAT_SHORT[n]) + " " + esc(v.loyalty[n]) + "/3" + (v.loyalty[n] === 0 ? " <b>Revolt*</b>" : "") + "（NIR" + esc(v.nir[n]) + "）</div>"
	})
	h += "</span></div>"
	h += "<div class='he-p-r'><span>战斗结果盒</span><span>胜 " + esc(v.battles.victories) + " / 平 " + esc(v.battles.stalemates) + " / 负 " + esc(v.battles.defeats) + "</span></div>"
	if (v.nwParts) h += "<div class='he-p-r'><span>NW 算式</span><span>" + esc(v.nwParts.victories) + " − " + esc(v.nwParts.defeats) + " − " + esc(v.nwParts.revolts) + " − " + esc(v.nwParts.sites) + " = <b>" + esc(v.nwParts.total) + "</b></span></div>"
	h += "<div class='he-p-r'><span>要塞/标记</span><span>" +
		markChip("P", v.fortress.level + "/3", v.fortress.level > 0, "Przemyśl 要塞强度 " + v.fortress.level + "/3 [7.3]") +
		markChip("电", v.markers.radio, v.markers.radio > 0, "Radio Intercepts 剩 " + v.markers.radio + " 枚 [7.6]") +
		markChip("援", v.markers.germanAid, v.markers.germanAid > 0, "German Aid 剩 " + v.markers.germanAid + " 枚 [9.2]" + (v.flags && v.flags.treatySpa ? "（[13.4] 已停用）" : "")) +
		markChip("马", v.markers.mackensen, v.markers.mackensen > 0, "Mackensen 剩 " + v.markers.mackensen + " 枚 [9.2]") +
		markChip("壕", "", !!v.markers.bulgarianTrench, "Bulgarian Trench Line 在场 [7.4]") +
		markChip("疲", "", !!v.markers.warWeariness, "War Weariness（离屏战斗 -1）[卡 #45]") +
		markChip("KS", v.kaiser.fought.length + "/6", v.kaiser.fought.length > 0, "Kaiserschlacht 已战 " + v.kaiser.fought.length + "/6 [10.0]") +
		"</span></div>"
	const offDrm = function (t) { return Math.min((v.theaters[t] || { resources: 0 }).resources, 2) }
	h += "<div class='he-p-r'><span>离屏资源</span><span>" +
		"西线 " + esc(v.theaters.Western.resources) + "/2<br>" +
		"海战 " + esc(v.theaters.Naval.resources) + "/2<br>" +
		"东线 " + esc(v.theaters.Eastern.resources) + "/2" +
		"（共 " + esc(v.resources.purchased) + "/6）</span></div>"
	if (v.kaiser.phase) h += "<div class='he-p-r'><span>皇帝会战</span><span>已战 " + esc(v.kaiser.fought.length) + "/6</span></div>"
	/* 0.12.17 S6 · G36：+DRM  chips 从离屏资源的历史文本迁到行动点旁（S4 冻结的 .sos-chip）；
	 * 数值仍由 offDrm() 按 v.theaters 实算、每盒封顶 +2，不新增/不臆造数值。 */
	const revChips = revoltDrmChips(v)
	h += "<div class='he-p-r'><span>行动点</span><span>" + esc(v.ap) + " AP" + (v.reserveAp ? " + " + esc(v.reserveAp) + " 预备" : "") + " · 本卡上限 " + esc(v.apMax) +
		" <span class='sos-chip'>离屏 DRM 西+" + esc(offDrm("Western")) + " / 海+" + esc(offDrm("Naval")) + " / 东+" + esc(offDrm("Eastern")) + "</span>" +
		(revChips ? "<br>" + revChips : "") + "</div>"
	h += "</div>"
	return h
}
function renderPanel(v) {
	buildOverlay()
	const p = $("hepanel")
	if (!p) return
	/* 0.12.12：默认折叠成一行标题，把侧栏高度还给 #log（此前面板无高度约束，
	   桌面端 212px 侧栏被卡面条+局面面板占满，日志只剩一行 —— 用户 2026-11-14 反馈）。
	   状态记 localStorage（he:panelMin，"0" = 展开），点标题上的按钮切换。 */
	if (p.dataset.min === undefined) {
		let m = "1"
		try { m = localStorage.getItem("he:panelMin") === "0" ? "0" : "1" } catch (e) { }
		p.dataset.min = m
	}
	p.innerHTML = panelHtml(v)
	const min = p.dataset.min === "1"
	p.classList.toggle("min", min)
	const b = p.querySelector(".he-p-fold")
	if (b) b.textContent = min ? "展开" : "收起"
}

/* ---------------- 弹窗 ---------------- */
function optHtml(v) {
	const defs = v.optionalDefs || D.OPTIONAL || []
	const on = v.opts || []
	let h = "<h3>可选规则 [13.0]" + (on.length ? "（本局启用 " + on.length + " 条）" : "（本局未启用）") + "</h3>"
	if (!on.length) h += "<p class='he-dim'>创建时未勾选任何可选规则 → 核心规则局。以下七条供参考，勾选后在新对局生效。</p>"
	h += "<ul class='he-notes'>"
	defs.forEach(function (o) {
		h += "<li><b>" + esc(o.id + " " + o.name) + "</b>（" + esc(o.type) + "）" +
			(on.indexOf(o.id) >= 0 ? " <b>[已启用]</b>" : "") + "<br>" + esc(o.text) + "</li>"
	})
	h += "</ul>"
	return h
}
function openInfo(kind) {
	const box = $("infoview")
	if (!box) return
	const body = box.querySelector(".ibody")
	if (!body) return
	const v = window.view || {}
	let html = ""
	if (kind === "status") {
		html = "<h3>当前局面</h3>" + panelHtml(v, true) + "<p class='he-dim'>手机窄屏下本面板默认收起，可从顶栏「局面」打开。</p>"
	} else if (kind === "deck") {
		html = "<h3>事件卡表（50 张 · 卡牌样式）</h3><div class='he-deckgrid'>"
		D.CARDS.forEach(function (c) {
			html += "<div class='he-mini' title='#" + c.no + " " + esc(c.name) + " · " + esc(c.nameZh) +
				"（中文译名）&#10;中文：" + esc(c.effectZh || "—") + "&#10;原文：" + esc(c.effect || "") + "'>" +
				"<span class='he-mn'>" + c.no + "</span>" +
				"<div class='he-mt'>" + esc(c.name) + "</div>" +
				"<div class='he-mb'>" +
				"<div><b>Effect:</b> " + esc(c.effectZh || c.effect || "—") + "</div>" +
				"<div><b>Advance:</b> <span class='he-cd-chips'>" + (chips(c.advances, "adv") || esc(c.advanceRaw || "—")) + "</span></div>" +
				"<div><b>Trigger:</b> <span class='he-cd-chips'>" + (chips(c.triggers, "trg") || esc(c.triggerRaw || "—")) + "</span></div>" +
				"</div>" +
				"<div class='he-mf'><span>" + esc(c.epoch) + "</span><span>Actions " + esc(c.actions != null ? c.actions : "—") + "</span></div>" +
				"</div>"
		})
		html += "</div><p class='he-dim'>卡名以英文原文为准；本网格为事件卡版式复刻。</p>"
	} else {
		html = "<h3>哈布斯堡的月蚀 · 玩法</h3>" +
			"<div class='he-docs'><b>8 阶段 [4.0]</b>：头条 → 事件结算 → 军队移动 → 忠诚调整 → 玩家行动 → 皇帝会战 → 要塞削弱 → 国家意志。<br>" +
			"<b>行动点 [9.0]</b>：攻势（掷骰+DRM &gt; BV 则敌军后退 1 格）、调配离屏资源（2 AP）、提升民族忠诚、加固 Przemyśl、大撤退、德军参谋回收资源换预备 AP。<br>" +
			"<b>战斗 [6.2]</b>：离屏战区每 1 枚 Resources +1 DRM（上限 +2），自然 1 必败 / 6 必胜。<br>" +
			"<b>国家意志 [11.0]</b>：Victories − Defeats − 叛乱民族 − 联军控制的战略要地；≤ −6 立即败。<br>" +
			"<b>胜负 [12.0]</b>：三族全叛 / 任一战线进 Vienna / NW 崩溃为三种即时败；撑过全部卡按 VP 定胜级。<br>" +
		"<b>事件卡 [5.0]</b>：卡面正文为中文译文（英文原文以小字附在下方）；卡名以英文原文为准。</div>" +
		optHtml(v) +
		"<p class='he-dim'>简易流程：<a href='" + esc(BASE + "he-quickstart-zh.html") + "' target='_blank'>10 分钟上手</a> · " +
		"中文规则：<a href='" + esc(BASE + "he-rules-zh.html") + "' target='_blank'>he-rules-zh.html</a> · " +
		"辅助卡：<a href='" + esc(BASE + "he-aide-zh.html") + "' target='_blank'>he-aide-zh.html</a></p>"
	}
	showInfoBox(html)
}
/* 0.12.12：信息弹窗统一出口（局面摘要 / 牌表 / 说明 / 当前事件卡 / 战线行动共用）
   cardOnly = 只放一张卡面时收窄弹窗宽度（牌表网格要 1120px，单卡不需要）
   0.12.14：关闭三路（按钮 / 点遮罩 / ESC）统一在 bindInfoView() 里绑一次——
   修「点击关闭没反应」：HE 分支不调 PREV.init，共用层 play.js:367 的 bindInfoView 从未执行，
   而旧 openFront 又直写 .ibody 绕过本函数，于是 HE 局根本没有关不掉的绑定。 */
function bindInfoView() {
	const box = $("infoview")
	if (!box) return
	/* 与 play.js:369 共用 dataset.bound：任一方先绑过，另一方不再重复绑（避免 toggle 抵消） */
	if (!box.dataset.bound) box.dataset.bound = "1"
	const close = $("infoclose")
	if (close && !close.dataset.he) {
		close.dataset.he = "1"
		close.addEventListener("click", function () { box.hidden = true })
	}
	if (!box.dataset.heMask) {
		box.dataset.heMask = "1"
		box.addEventListener("click", function (ev) { if (ev.target === box) box.hidden = true })
	}
	if (!window.__heInfoEsc) {
		window.__heInfoEsc = 1
		document.addEventListener("keydown", function (ev) {
			if (!ev || ev.key !== "Escape" || !isHE()) return
			const b = $("infoview")
			if (b && !b.hidden) b.hidden = true
		})
	}
}
function showInfoBox(html, cardOnly, title) {
	const box = $("infoview")
	if (!box) return
	if (box.classList.contains("compact")) box.classList.remove("compact", "wide")
	const body = box.querySelector(".ibody")
	if (!body) return
	/* 0.12.48：弹窗标题只保留一层。旧写法把 <h3>标题</h3> 塞进 .ibody，
	   与 .mbox 头部的「信息」标题条叠成两层框；统一把开头 h3 提到标题条，正文只留内容。 */
	let bodyHtml = html
	let boxTitle = title
	if (!boxTitle && /^\s*<h3[^>]*>/.test(bodyHtml)) {
		const m = bodyHtml.match(/^\s*<h3[^>]*>([\s\S]*?)<\/h3>/i)
		if (m) {
			boxTitle = m[1].replace(/<[^>]*>/g, "")
			bodyHtml = bodyHtml.slice(m[0].length)
		}
	}
	if (boxTitle) { const h = box.querySelector("h3"); if (h) h.textContent = boxTitle }
	else { const h0 = box.querySelector("h3"); if (h0) h0.textContent = "信息" }
	box.classList.toggle("he-cardonly", !!cardOnly)
	body.innerHTML = bodyHtml
	box.hidden = false
	bindInfoView()
}
/* 当前事件卡弹窗：卡面条从侧栏撤掉后的查看入口（顶栏「事件卡」/ 菜单同名项） */
function openCard() {
	const v = window.view || {}
	if (!v.card) { showInfoBox("<h3>当前事件卡</h3><p class='he-dim'>本回合还没有翻开事件卡。</p>", true); return }
	showInfoBox("<h3>当前事件卡 · 第 " + esc(v.turn) + " 回合</h3>" +
		"<div class='he-cardwrap'>" + cardHtml(v.card, true) + "</div>", true)
}
/* ---- 战线弹窗（#6 关闭修复 + #6b 信息扩充） ----
 * 0.12.14：改走 showInfoBox() 统一出口（按钮 / 遮罩 / ESC 三路关闭），不再直写 .ibody。
 * 内容口径：①战线当前位置与轨道长度；②当前 / 后续牌堆里「本战线」的推进与后退次数；
 *   ③本战线相关事件卡，按已打出 / 未打出分组。
 * 相关 = 卡面 advances / retreats 命中该战线，或卡面 offFront DRM 修正该战线（卡表既有字段）。
 * allocate（战区级）、german_staff（战区级）、loyalty_up（民族级）在数据层没有战线维度，
 * 故不塞进本弹窗（不臆造绑定），仍从动作条操作。 */
function epochOpen(v, ep) {
	if (ep === "Morning") return true   /* Morning 15 张开局即洗入 [5.0] */
	return !!((v && v.epochUnlocked) || {})[ep]
}
function drawnNos(v) {
	/* 「已打出」只读日志：每回合头条写「… 头条：#N 卡名（epoch · 中文名）」。
	 * 不能用「编号小于当前卡」来判断——非 [13.1] 历史局里 Morning 15 张是洗混的。 */
	const set = {}
	;((v && v.log) || []).forEach(function (line) {
		const m = /头条：#(\d+)/.exec(String(line || ""))
		if (m) set[Number(m[1])] = true
	})
	if (v && v.card && v.card.no != null) set[v.card.no] = true
	return set
}
/* 2026-11-16 FB-20261116 · H24 正名：用户明确「进场/离场/翻面，不是 DRM，也不是推进/撤退」。
 * 上一版把「算子进场/翻面」错当成 advance/retreat，留下的正是截图里「推进×1 / DRM +1」的噪声。
 * 本版按卡面 effect 的 place/flip/remove 判定重要事件（数据字段，零臆造）：
 *   - op ∈ PIECE_EVENT_OPS 的卡，其 effect 明文含 Place/Flip/Remove 的算子动作；
 *   - 归属战线取 opArg.fronts（结构化），否则取 effect 文本里出现的战线英文名；
 *   - 纯 advance/retreat 与纯 offFront DRM 卡不再进这张「重要事件」列表，
 *     其推进次数已在弹窗顶部「之后的推进次数」里统计。 */
const PIECE_EVENT_OPS = {
	treaty_london: 1, bulgaria_joins: 1, romania_joins: 1, provisional_gov: 1,
	romanian_reformed: 1, remove_fronts: 1, caporetto: 1, focsani: 1,
}
const FRONT_EN = { Polish: "Polish", Carpathian: "Carpathian", Romanian: "Romanian", Balkan: "Balkan", Italian: "Italian" }
function pieceEventFronts(c) {
	if (!PIECE_EVENT_OPS[c.op]) return []
	const of = (c.opArg && c.opArg.fronts) || []
	if (of.length) return of.slice()
	const eff = String(c.effect || "")
	return Object.keys(FRONT_EN).filter(function (f) {
		return new RegExp("\\b" + FRONT_EN[f] + "\\b", "i").test(eff)
	})
}
function frontCards(v, fid) {
	return (D.CARDS || []).filter(function (c) {
		return pieceEventFronts(c).indexOf(fid) >= 0
	})
}
function tallyFront(list, fid) {
	const t = { adv: 0, ret: 0 }
	list.forEach(function (c) {
		;(c.advances || []).forEach(function (x) { if (x.front === fid) t.adv += (x.times || 1) })
		;(c.retreats || []).forEach(function (x) { if (x.front === fid) t.ret += (x.times || 1) })
	})
	return t
}
/* 2026-11-18 反馈「推进次数 / 翻面离场 汇总到菜单栏」：侧栏「局面 · 战线」按战线算，战线小窗只留动作。 */
function frontStat(v, id) {
	const drawn = drawnNos(v)
	const rest = (D.CARDS || []).filter(function (c) {
		return !drawn[c.no] && epochOpen(v, c.epoch) &&
			((c.advances || []).some(function (x) { return x.front === id }) ||
				(c.retreats || []).some(function (x) { return x.front === id }))
	})
	return tallyFront(rest, id)
}
function frontCardLine(c, fid) {
	/* H24：列表只列进场/离场/翻面，标签就按卡面 effect 的关键字给，不再显示推进/后退/DRM。 */
	const eff = String(c.effect || "")
	const tags = []
	if (/\bplace\b/i.test(eff)) tags.push("进场")
	if (/\bremove\b/i.test(eff)) tags.push("离场")
	if (/\bflip\b/i.test(eff)) tags.push("翻面")
	return "<li><b>#" + esc(c.no) + "</b> " + esc(c.name) +
		" <span class='he-dim'>（" + esc(c.epoch) + (c.nameZh ? " · " + esc(c.nameZh) : "") + "）</span>" +
		(tags.length ? " · " + esc(tags.join(" · ")) : "") + "</li>"
}
/* 0.12.83：合战局复用本函数的原样弹窗（视图/动作前缀/发送出口可注入），
 * 单剧本调用不传 opt，行为与以前完全一致。 */
function openFront(id, opt) {
	const v = (opt && opt.view) || window.view
	if (!v) return
	const f = (v.fronts || []).filter(function (x) { return x.id === id })[0]
	if (!f) return
	const has = function (verb, arg) {
		const a = ((v.actions || {})[(opt && opt.prefix ? opt.prefix : "") + verb])
		if (!a) return false
		return Array.isArray(a) ? a.indexOf(arg) >= 0 : true
	}
	const acts = []
	;["offensive", "use_german_aid", "use_mackensen"].forEach(function (verb) { if (has(verb, id)) acts.push(verb) })
	const cells = f.cells || []
	let html = "<p><b>" + esc(f.zh) + "</b> BV" + esc(f.bv) +
		(f.inPlay ? " · 第 " + esc(f.pos) + " 格 " + esc(f.cell ? f.cell.name : "") + "（轨道共 " + cells.length + " 格）"
			: " · <b>已离场</b>") +
		(f.weak ? " · 弱面" : "") + "</p>"
	/* 2026-11-18 反馈：战线算子只弹精简小窗；推进次数 / 翻面离场汇总挪到侧栏「局面 · 战线」。 */
	const st = frontStat(v, id)
	const dd = f.drmParts || []
	const dsum = dd.reduce(function (s, p) { return s + p.v }, 0)
	html += "<p class='he-dim'>攻势 DRM " + (dsum > 0 ? "+" : "") + dsum +
		(dd.length ? "（" + dd.map(function (p) { return (p.v > 0 ? "+" : "") + p.v + " " + p.why }).join("、") + "）" : "（本回合无修正）") +
		"<br>牌堆里还有 推进 " + st.adv + " / 后退 " + st.ret + "（逐张汇总见侧栏「局面 · 战线」）</p>"
	html += "<div class='he-chooser'>"
	if (acts.length) acts.forEach(function (verb) {
		html += "<button type='button' class='he-opt' data-verb='" + esc((opt && opt.prefix ? opt.prefix : "") + verb) + "' data-arg='" + esc(id) + "'>" +
			esc({ offensive: "发动攻势 [9.2]", use_german_aid: "使用 German Aid +2 DRM [9.2]", use_mackensen: "使用 Mackensen 掷两骰取优 [9.2]" }[verb]) + "</button>"
	})
	else html += "<p class='he-warn'>当前阶段没有针对该战线的可用行动。</p>"
	html += "</div>"
	openActionPopup("战线行动 · " + f.zh, html)
	const box = $("infoview")
	if (!box) return
	const body = box.querySelector(".ibody")
	if (!body || !body.querySelectorAll) return
	Array.prototype.forEach.call(body.querySelectorAll("button.he-opt"), function (b) {
		b.addEventListener("click", function () {
			box.hidden = true
			if (opt && opt.sendFn) opt.sendFn(b.dataset.verb, b.dataset.arg)
			else send(b.dataset.verb, b.dataset.arg)
		})
	})
}
/* 0.12.83：暴露给合战局，弹窗 HTML/文案与单剧本逐字一致 */
window.SOS_heFrontPopup = openFront

/* ---------------- 对象级动作弹窗（0.12.17 S6 · G23） ----------------
 * 与共用层 SD 的 G02 同类：从 view.actions 倒排反查该对象的合法动作，规则层零改动。
 * 只挂在带 data-obj 的 .he-mark 上（当前 = 三行民族忠诚标记），不新增版图类名。 */
function actionsForObject(v, id) {
	const out = []
	Object.keys((v && v.actions) || {}).forEach(function (verb) {
		const a = v.actions[verb]
		if (Array.isArray(a) && a.indexOf(id) >= 0 && can(verb, id)) out.push(verb)
	})
	return out
}
const OBJ_ACT_ZH = {
	loyalty_up: "提升忠诚 [9.6]", offensive: "发动攻势 [9.2]",
	use_german_aid: "German Aid +2 DRM [9.2]", use_mackensen: "Mackensen 掷两骰取优 [9.2]",
	/* 2026-11-17：三只离屏战区盒可点，动作文案照规则 [9.5]/[9.8]。 */
	allocate: "调配 1 枚 Resources [9.5]", german_staff: "德军参谋回收 Resources [9.8]",
}
function openMarkActions(id) {
	const v = window.view
	if (!v) return
	const name = NAT_SHORT[id] || id
	const acts = actionsForObject(v, id)
	let html = "<div class='sos-obj-menu'><div class='sos-obj-head'><b>" + esc(name) + "</b> · 对象行动</div>" +
		"<div class='sos-obj-acts'>"
	if (!acts.length) html += "<p class='he-warn'>当前阶段没有针对该对象的可用行动。</p>"
	else acts.forEach(function (verb) {
		html += "<button type='button' data-verb='" + esc(verb) + "' data-arg='" + esc(id) + "'>" +
			esc(OBJ_ACT_ZH[verb] || verb) + "</button>"
	})
	html += "</div></div>"
	openActionPopup("对象行动 · " + name, html)
	const box = $("infoview")
	if (!box) return
	const body = box.querySelector(".ibody")
	if (!body || !body.querySelectorAll) return
	Array.prototype.forEach.call(body.querySelectorAll("button[data-verb]"), function (b) {
		b.addEventListener("click", function () { box.hidden = true; send(b.dataset.verb, b.dataset.arg) })
	})
}

/* ---------------- 抽牌自动弹窗（0.12.17 S6 · G19） ----------------
 * 照 OS maybeAutoEventOS() 的四条件：非回放 / 有新卡 / 进行态 / 无 pending / 同卡一次。
 * HE viewFor 下发 state="playing"（OS 是 "turn"），按本剧本实际口径判定。
 * 复用 #infoview（不新建 modal）；S4 已把 #mapdock 提到 945 > .modal 940，不会复刻 G01 遮挡；
 * 当前已有弹窗时不覆盖用户正在看的局面/战线信息，并记 key 防止关闭后突弹。 */
let heShownCard = null
/* 2026-11-18：点过「下一阶段」后，下一张卡只记账不自动弹（用户「点了就该关掉」）。 */
let heSuppressNextCard = false
function maybeAutoShowCard(v) {
	if (inReplay() || !isHE() || !v || !v.card) return
	if (v.state !== "playing" || v.pending) return
	const key = v.turn + ":" + v.card.no
	if (key === heShownCard) return
	const box = $("infoview")
	if (heSuppressNextCard) { heSuppressNextCard = false; heShownCard = key; return }
	if (!box || !box.hidden) { heShownCard = key; return }
	heShownCard = key
	openCard()
}

/* ---------------- 待决 / 终局 ---------------- */
function renderPending(v) {
	const box = $("pending")
	if (!box) return
	if (!v.pending) { box.hidden = true; return }
	const pc = $("pendcard")
	if (pc && v.card) {
		pc.hidden = false
		pc.innerHTML = "<div class='he-pendcard'><b>" + esc(SOS_cardName(v.card.name, null, v.card.no, { style: "plain" })) + "</b><div>" + esc(v.card.effect) + "</div></div>"
	}
	const pr = $("pendprompt")
	if (pr) pr.textContent = v.pending.prompt || ""
	const opts = $("pendopts")
	if (opts) {
		opts.innerHTML = ""
		;(v.pending.options || []).forEach(function (o) {
			const b = document.createElement("button")
			b.type = "button"
			b.textContent = o.zh
			b.disabled = !!o.disabled
			b.addEventListener("click", function () { send("resolve_choice", o.key) })
			opts.appendChild(b)
		})
	}
	box.hidden = false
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
	const head = box.querySelector("h3")
	if (head) head.textContent = v.result + " · " + (v.victory || "")
	const p = box.querySelector("p")
	if (p) p.textContent = "第 " + v.turn + " 回合结束"
	const sc = $("overscore")
	if (sc) sc.innerHTML = v.score ? "<b>" + esc(v.score.level) + "</b>　" + (v.score.total !== undefined ? "计分 " + esc(v.score.total) : "") : ""
	const br = $("overbreak")
	if (br) br.innerHTML = v.score ? esc((v.score.parts || []).join("；")) : ""
	const hint = $("overhint")
	if (hint) hint.textContent = "规则依据 [12.0]；「重新开局」= 回大厅重建一局。"
	const poster = $("overposter")
	if (poster) poster.hidden = true   /* 无 HE 结算海报素材，不臆造 */
	const close = $("overclose")
	if (close && !close.dataset.he) { close.dataset.he = "1"; close.addEventListener("click", function () { box.hidden = true }) }
	const rl = $("overreload")
	if (rl && !rl.dataset.he) { rl.dataset.he = "1"; rl.addEventListener("click", function () { location.href = "create.html?scenario=" + SCENARIO }) }
	box.hidden = false
}

function render() {
	const v = window.view
	if (!v || String(v.scenario || "").indexOf(SCENARIO) !== 0) return
	if (!built) buildBoard()
	renderPieces(v)
	renderMarkers(v)
	renderTools(v)
	renderCardBar(v)
	renderPanel(v)
	renderPending(v)
	renderOver(v)
	maybeAutoShowCard(v)
	setDocTitle("四面楚歌 · 哈布斯堡的月蚀")
}

/* ---------------- 链式分派与竞态兜底 ---------------- */
window.on_init = function (scenario, options, static_view) {
	curScenario = (typeof scenario === "string") ? scenario : (scenario && scenario.id) || null
	if (!isHE()) {
		if (typeof PREV.init === "function") PREV.init(scenario, options, static_view)
		return
	}
	/* 2026-11-16 · H14：与 OS 同款——先跑平台共用 init 链（菜单 / 缩放 / 待决 / 牌堆 /
	 * 信息弹窗 / 下一阶段按钮绑定），再建本剧本版图。此前 HE 是五剧本里仅有的两个
	 * 完全跳过 PREV.init 的剧本之一（另一个是 WMTE），平台开局序列依赖的绑定没被安装。
	 * 用 try/catch 兜住：任何一步失败都不影响后面的自建渲染。 */
	try { if (typeof PREV.init === "function") PREV.init(scenario, options, static_view) } catch (e) { }
	try { sessionStorage.setItem("sos:scenario", SCENARIO) } catch (e) { }
	document.documentElement.classList.add("he-mode")
	document.documentElement.classList.remove("fjpre", "ospre", "wmtepre")
	buildTools(); buildBoard(); buildOverlay()
	/* 0.12.14：HE 分支不调 PREV.init（会落到 SD 渲染器读 he 的 view 抛错），
	   所以共用层 play.js 的 bindInfoView 从未执行 → 这里补绑关闭（按钮 / 遮罩 / ESC）。 */
	bindInfoView()
	render()
}
window.on_update = function () {
	if (!isHE()) { if (typeof PREV.update === "function") PREV.update(); return }
	render()
}
window.on_log = function (text, i) {
	const s = String(text == null ? "" : text)
	if (!isHE()) {
		if (typeof PREV.log === "function") return PREV.log(text, i)
		const d0 = document.createElement("div"); d0.textContent = s; return d0
	}
	if (typeof window.makeLogNode === "function") return window.makeLogNode(text, i)
	const d = document.createElement("div")
	d.textContent = s
	d.dataset.kind = "other"
	return d
}
/* 点击算子 → 弹出该战线可用动作 */
document.addEventListener("click", function (e) {
	const t = e.target
	if (!t || !t.closest || !isHE()) return
	const piece = t.closest(".he-piece")
	if (piece) { openFront(piece.dataset.front); return }
	/* 0.12.17 S6 · G23：忠诚标记也是可点对象，弹该对象的可用行动。 */
	const mark = t.closest(".he-mark[data-obj]")
	if (mark) openMarkActions(mark.dataset.obj)
	/* 2026-11-17：离屏战区盒（Western/Naval/Eastern）可点 → 同款对象行动弹窗，
	 * 只包含当前真的可用的 allocate / german_staff，action 语义与 view.actions 零改。 */
	const zone = t.closest(".he-zone[data-obj]")
	if (zone) openMarkActions(zone.dataset.obj)
})
function takeoverIfNeeded() {
	try {
		const v = window.view
		if (!v || String(v.scenario || "").indexOf(SCENARIO) !== 0) return
		if (isCombined()) return   /* 0.12.78：合战剧本由 heos-play.js 接管，本层不抢 */
		const ok = document.body.classList.contains("he") && $("heboard")
		if (ok) return
		curScenario = SCENARIO
		try { sessionStorage.setItem("sos:scenario", SCENARIO) } catch (e) { }
		document.documentElement.classList.add("he-mode")
		document.documentElement.classList.remove("fjpre", "ospre", "wmtepre")
		buildTools(); buildBoard(); buildOverlay()
		bindInfoView()
		render()
	} catch (e) { }
}
window.SOS_heUnitArt = heUnitArt
window.SOS_heMarks = SOS_heMarks
window.SOS_heChips = chips
takeoverIfNeeded()
setTimeout(takeoverIfNeeded, 400)
setTimeout(takeoverIfNeeded, 1500)
})()
