"use strict"
/* ============================================================================
 * 四面楚歌 · 苏维埃的黎明 —— 前端渲染分派层（2026-11-28 会话 4 拆分）
 *
 * 排在 play.js 之后、fj-play.js 之前加载：链式覆盖 on_init/on_update/on_log，
 * 非 SD 剧本全部回落 PREV（core play.js 的共享设施不再含 SD 专属渲染）。
 * DOC_VER 与 play.html 的 ?v= 同号；会话 5 统一升版时再改。
 *
 * 本文件承接：战线/对象动作弹窗、点算子回调、自动弹卡与收起、进攻目标下拉节点。
 * 保留在核心 play.js 的共享设施：SOS_* 三 helper / SOS_TIP / LOG_MAP / 日志归类、
 * 地图坞、菜单、通用弹窗、SOSTray、回放导航。
 * ========================================================================== */
;(function () {
const DOC_VER = "0.12.85"
const PREV = { init: window.on_init, update: window.on_update, log: window.on_log }
if (typeof PREV.init !== "function" || typeof PREV.update !== "function" || typeof PREV.log !== "function") return

function on_init(scenario, options, static_view) { PREV.init(scenario, options, static_view); bindSdEventDismiss() }
function on_update() { PREV.update(); maybeAutoShowEvent() }
function on_log(text, i) { return PREV.log(text, i) }

/* ---------------- 版图点算子 → 该战线当前可用动作（0.12.14 · G11b · 总纲 U-10） ----------------
 * U-10（统一操作逻辑）：点版图上的战线算子，直接弹出「这条战线现在能做什么」。
 * 与顶栏动作条**完全同源** —— 只倒排 view.actions 里参数是战线 id 的那几个动词
 * （attack / use_reserve / use_tank），不新增规则层字段、不改 view.actions 语义、
 * 不合并任何剧本的数据结构。可用性判定（行动点 / 轨道底格 / 储备攻势 / 坦克军标记）
 * 逐条抄 renderActionBar()，同一个动作不会在两处给出不同结论。
 * 作用范围仅苏维埃的黎明：FJ / OS / WMTE / HE 各有自己的版图与交互，且它们的
 * on_init 分支不走 Board.bind，这里再按 body 类名挡一道，一行不碰。
 * 原有交互全部保留：Board.select() 选中态、顶栏动作条、进攻目标下拉、菜单信息弹窗。 */
let sdMenuFront = null    // 当前弹窗对应的战线 id
let sdMenuKeys = false    // ESC 收起只绑一次
function sdOn() {
	if (!view || inReplay()) return false
	const b = document.body
	if (!b || !b.classList) return false
	if (b.classList.contains("fj") || b.classList.contains("os") ||
		b.classList.contains("wmte") || b.classList.contains("he")) return false
	/* 平台晚到 view 时先不接管，与 refreshLogKinds() 的竞态兜底同思路 */
	return !view.scenario || view.scenario === "soviet-dawn"
}
/* 倒排 view.actions：[{verb,label,ok,why}]；只看有战线参数的动词 */
function sdFrontActions(id) {
	const out = []
	if (!id || !view || !view.actions) return out
	const f = (view.fronts || []).filter(function (x) { return x.id === id })[0]
	const atBottom = !!(f && f.order <= 1)
	const hasMk = function (k) { return (view.res || []).indexOf(k) >= 0 }
	const legal = function (v) {
		return Array.isArray(view.actions[v]) && view.actions[v].indexOf(id) >= 0
	}
	if (legal("attack")) out.push({
		verb: "attack", label: "进攻",
		ok: view.ap > 0 && !atBottom,
		why: atBottom ? "已在轨道底格（起始格），进攻无法后撤"
			: (view.ap > 0 ? "" : "行动点不足（需要 1）"),
	})
	if (legal("use_reserve")) out.push({
		verb: "use_reserve", label: "储备攻势",
		ok: view.reserve > 0 && !atBottom,
		why: atBottom ? "已在轨道底格（起始格），储备攻势也无法后撤"
			: (view.reserve > 0 ? "" : "没有储备攻势标记"),
	})
	/* 坦克军是「取得标记」后才有的能力（renderActionBar 同口径 hasMk("TANK")） */
	if (legal("use_tank") && hasMk("TANK")) out.push({
		verb: "use_tank", label: "坦克军",
		ok: view.ap > 0,
		why: view.ap > 0 ? "" : "行动点不足（需要 1）",
	})
	/* 政治行动 / 重建红军是对象级动作：只在对象弹窗（sdOpenObjectMenu）与顶栏动作条出现，
	 * 不塞进「战线行动」弹窗（用户反馈该处重复且误导）。规则层 view.actions 不动。 */
	return out
}
function sdFrontMenuHtml(id) {
	const f = (view.fronts || []).filter(function (x) { return x.id === id })[0]
	if (!f) return ""
	const acts = sdFrontActions(id)
	const pos = f.overrun ? "已攻入莫斯科"
		: "第 " + esc(f.order) + " 格" + (f.cell ? "（" + esc(f.cell) + "）" : "")
	const btns = acts.map(function (a) {
		return '<div class="sdf-row">' +
			'<button type="button" data-sd="' + esc(a.verb) + '"' + (a.ok ? "" : " disabled") +
			(a.why ? ' title="' + esc(a.why) + '"' : "") + ">" + esc(a.label) + "</button>" +
			(a.ok ? "" : '<span class="sdf-why">' + esc(a.why) + "</span>") + "</div>"
	}).join("")
	return '<div class="sdf-head"><b>' + esc(f.zh) + "</b> 战线 · " + esc(f.unit) + " 面<br>" +
		"战力 " + esc(f.combat == null ? "—" : f.combat) + " · " + pos +
		" · " + (f.active ? "激活" : "未激活") + "</div>" +
		(acts.length
			? '<div class="sdf-acts">' + btns + "</div>"
			: '<p class="sdf-none">本阶段这条战线没有可用动作（可用动作与顶栏动作条一致）。</p>') +
		'<p class="sdf-note">选中态与顶栏按钮照旧可用；点按钮、点别处或按 ESC 收起。</p>'
}
function sdCloseFrontMenu() {
	const b = $("sdpopup")
	if (b) b.hidden = true
}
/* 算子旁精简行动弹窗（仿 FJ 的 #fjpopup，不遮屏、不居中）：
 * 以点击点 clientX/clientY 为锚，水平居中于指针、顶部略高于指针，夹取到视口内。 */
function sdEnsurePopup() {
	let b = $("sdpopup")
	if (b) return b
	b = document.createElement("div")
	b.className = "sd-popup"
	b.id = "sdpopup"
	b.hidden = true
	document.body.appendChild(b)
	return b
}
function sdShowPopupAt(title, html, ev) {
	const b = sdEnsurePopup()
	b.innerHTML = '<div class="sd-popup-h">' + esc(title) + "</div>" + html
	b.hidden = false
	const w = b.offsetWidth, hh = b.offsetHeight
	const cx = ev && ev.clientX != null ? ev.clientX : window.innerWidth / 2
	const cy = ev && ev.clientY != null ? ev.clientY : window.innerHeight / 2
	b.style.left = Math.max(5, Math.min(cx - w / 2, window.innerWidth - w - 5)) + "px"
	b.style.top = Math.max(5, Math.min(cy - 12, window.innerHeight - hh - 40)) + "px"
	return b
}
function sdOpenFrontMenu(id, ev) {
	if (!view) return
	const acts = sdFrontActions(id)
	/* 没有战线级动作时不弹（头条阶段 / 待决 / 终局保持原样：只选中，不挡版图） */
	if (!acts.length) { sdCloseFrontMenu(); return }
	if (!sdMenuKeys) {
		sdMenuKeys = true
		document.addEventListener("keydown", function (k) {
			const key = k && (k.key || k.keyCode)
			if (key !== "Escape" && key !== "Esc" && key !== 27) return
			const box = $("sdpopup")
			if (box && !box.hidden) box.hidden = true
		})
		/* 点弹窗外收起；捕获阶段，早于 board 的 stopPropagation */
		document.addEventListener("pointerdown", function (pd) {
			const box = $("sdpopup")
			if (!box || box.hidden) return
			if (pd.target && box.contains && box.contains(pd.target)) return
			box.hidden = true
		}, true)
	}
	sdMenuFront = id
	const box = sdShowPopupAt(zh(id) + " 战线", sdFrontMenuHtml(id), ev)
	/* 兼容标记：测试与旧代码据此判断「战线弹窗已开」 */
	box.dataset.sdMenu = "1"
	if (!box.dataset.sdAct) {
		box.dataset.sdAct = "1"
		box.addEventListener("click", function (ce) {
			const b = ce.target && ce.target.closest ? ce.target.closest("button[data-sd]") : null
			if (!b || b.disabled) return
			const cur = sdFrontActions(sdMenuFront)
			const a = cur.filter(function (x) { return x.verb === b.dataset.sd })[0]
			if (!a || !a.ok) return
			box.hidden = true
			send_action(a.verb, a.param === false ? undefined : sdMenuFront)
		})
	}
}
/* 0.12.17 S4 · G02：点政治等级标记 / 红军重建表 → 该对象当前能做的动作。
 * 与战线弹窗共用 .sdf-* 观感，动作定义与可用性仍倒排 view.actions，规则层零改动。 */
function sdObjectActions(kind) {
	const out = []
	if (!sdOn() || !view || !view.actions) return out
	const A = view.actions
	if (kind === "political" && A.political_action) out.push({
		verb: "political_action", label: "政治行动", param: false,
		ok: view.ap > 0 && view.resist != null,
		why: view.resist == null ? "已入终局格" : (view.ap > 0 ? "" : "行动点不足（需要 1）"),
	})
	if (kind === "rebuild" && A.rebuild) out.push({
		verb: "rebuild", label: "重建红军", param: false,
		ok: view.ap > 0, why: view.ap > 0 ? "" : "行动点不足（需要 1）",
	})
	return out
}
function sdOpenObjectMenu(kind) {
	if (!sdOn() || !view) return
	const acts = sdObjectActions(kind)
	if (!acts.length) return
	const title = kind === "political" ? "政治等级标记" : "红军重建表"
	const head = kind === "political"
		? "政治等级 " + esc(view.political) + " · 抵抗 " + (view.resist == null ? "终局格" : view.resist)
		: "重建红军表 · 未获得的标记仍在表上"
	const btns = acts.map(function (a) {
		return '<div class="sdf-row">' +
			'<button type="button" data-sdobj="' + esc(a.verb) + '"' + (a.ok ? "" : " disabled") +
			(a.why ? ' title="' + esc(a.why) + '"' : "") + ">" + esc(a.label) + "</button>" +
			(a.ok ? "" : '<span class="sdf-why">' + esc(a.why) + "</span>") + "</div>"
	}).join("")
	openInfo("对象动作 · " + title,
		'<div class="sdf-head"><b>' + title + "</b><br>" + head + "</div>" +
		'<div class="sdf-acts">' + btns + "</div>" +
		'<p class="sdf-note">可用动作与顶栏动作条同源；点关闭、点遮罩或按 ESC 收起。</p>')
	const m = $("infoview")
	if (!m) return
	m.dataset.sdMenu = "1"
	const body = m.querySelector(".ibody")
	if (body && !body.dataset.sdObj) {
		body.dataset.sdObj = "1"
		body.addEventListener("click", function (ev) {
			const b = ev.target && ev.target.closest ? ev.target.closest("button[data-sdobj]") : null
			if (!b || b.disabled) return
			const cur = sdObjectActions(b.dataset.sdobj === "rebuild" ? "rebuild" : "political")
			const a = cur.filter(function (x) { return x.verb === b.dataset.sdobj })[0]
			if (!a || !a.ok) return
			$("infoview").hidden = true
			send_action(a.verb, undefined)
		})
	}
}
/* board.js 的政治等级 / 重建表热区回调；sdOn() 内部已挡其它剧本 */
window.sdOpenObjectMenu = sdOpenObjectMenu
/* 点版图战线的回调（Board.bind 的 onPick 之后）：选中 → 弹窗；取消选中 → 收起 */
function sdAfterPick(id, ev) {
	if (!sdOn()) return
	if (!id) { sdCloseFrontMenu(); return }
	sdOpenFrontMenu(id, ev)
}

/* 2026-11-11：新事件卡自动弹窗（只作用于苏维埃的黎明）。
 * · 每张卡只弹一次（shownCardKey 去重）；同一回合推进多个阶段不再重复弹
 * · 待决弹窗已含卡面时不重复弹（避免盖在待决上）
 * · 回放模式不弹（避免盖住回放画面）
 * · 只在 scenario === "soviet-dawn" 生效，其它剧本行为不变 */
let shownCardKey = null
let dismissedCardKey = null
/* 0.12.44：用「回合:卡号」作键。旧版只记卡号并在关窗时清空，导致
 * ① 点「下一阶段」时 sdCloseAutoEvent 先把 shownCardId 清空，同一次 update 又把它弹回来
 *    （用户：「浮窗当前事件会闪一下但还继续存在」）；
 * ② 玩家手动关掉后，下一次 update 没有记录，照样重弹（「已经关掉了，点下一阶段还会跳出来」）。
 * 现在关窗即记 dismissedCardKey，同一张卡本回合不再自动弹；新回合/新卡（键变化）仍照常弹一次。 */
function currentCardKey() {
	if (typeof view === "undefined" || !view || !view.card) return null
	return String(view.turn) + ":" + view.card.id
}
/* play.js:1401/1402 的关闭回调仍按旧契约调用全局 markEventDismissed（SD 拆分后该全局丢失，
 * 抛 ReferenceError 导致 hidden=true 不执行）。这里恢复全局出口；view.card 缺失时回退
 * shownCardKey，防止「关掉后下一阶段又弹回来」。 */
function markEventDismissed() { dismissedCardKey = currentCardKey() || shownCardKey }
window.markEventDismissed = markEventDismissed
/* #eventview 独立三路关闭：dataset.bound 已被核心 bindEventView 占用，用 sdEvBound 绕开早退。 */
function bindSdEventDismiss() {
	const m = $("eventview")
	if (!m || m.dataset.sdEvBound) return
	m.dataset.sdEvBound = "1"
	const c = $("eventclose")
	if (c) c.addEventListener("click", function () { sdCloseAutoEvent() })
	m.addEventListener("click", function (ev) { if (ev.target === m) sdCloseAutoEvent() })
	document.addEventListener("keydown", function (ev) {
		const k = ev && (ev.key || ev.keyCode)
		if (k !== "Escape" && k !== "Esc" && k !== 27) return
		if (m.hidden) return
		sdCloseAutoEvent()
	})
}
function maybeAutoShowEvent() {
	if (inReplay()) return
	/* 0.10.8 收口实机修复：平台对默认剧本「苏维埃的黎明」可能不下发 view.scenario
	 * （8099 创建页实测为 undefined），旧判定 !== "soviet-dawn" 会把默认剧本一并挡掉，
	 * 自动弹卡永不触发。改为只在「明确是其它剧本」时跳过（其余三剧本 scenario 均有值）。 */
	if (!view || !view.card || (view.scenario && view.scenario !== "soviet-dawn")) {
		shownCardKey = null; dismissedCardKey = null; return
	}
	const key = currentCardKey()
	if (key === shownCardKey || key === dismissedCardKey) return
	shownCardKey = key
	/* G01（S2 结论：.modal z-index 940 盖住坞）：终局 / 待决 / 已有弹窗时都不自动弹卡，
	 * 保证地图坞与结算卡始终可达；顶栏 np.disabled 双重限制保持不变。 */
	if (view.pending || view.state === "game_over") return
	if ($("eventview") && !$("eventview").hidden) return
	if ($("infoview") && !$("infoview").hidden) return
	if ($("over") && !$("over").hidden) return
	openEventView()
}
/* G01：只收起「自动弹出」的那张事件卡；玩家手动打开的不动。
   0.12.44：收起时记下这张卡已处理，不清 shownCardId —— 否则推进阶段的那次 update
   会把同一张卡重新弹出（闪一下仍在）。 */
function sdCloseAutoEvent() {
	markEventDismissed()
	const ev = $("eventview")
	if (ev && !ev.hidden) ev.hidden = true
}

/* 0.10.8：行动条目标选择器（静态节点、一次绑定）。选项直接倒排 view.actions.attack
 * （规则层已给出合法战线），与版图点算子选中双向同步；renderActionBar() 每帧会
 * bar.innerHTML="" 重建整条，故清空前先摘出节点、清空后挂回攻势组，避免下拉被关掉/丢焦点。 */
let sdTargetNode = null
function sdTargetSelNode() {
	if (sdTargetNode) return sdTargetNode
	const n = document.createElement("select")
	n.id = "sdTargetSel"
	n.title = "选择进攻目标；也可以直接点版图上的战线算子"
	n.setAttribute("aria-label", "进攻目标")
	n.addEventListener("change", function () {
		const id = n.value || null
		sel = id
		/* Board.select(id) 是 toggle，仅在与当前版图选中不一致时才调用，避免把目标取消掉 */
		if (window.Board && Board.select && Board.getSelected && Board.getSelected() !== id) Board.select(id)
		setTimeout(function () { render() }, 0)
	})
	sdTargetNode = n
	return n
}


/* 会话 4：核心层的可选钩子出口（board.js 与各剧本 PREV 链按 window 取值） */
window.sdOn = sdOn
window.sdFrontActions = sdFrontActions
window.sdAfterPick = sdAfterPick
window.sdTargetSelNode = sdTargetSelNode
window.sdCloseAutoEvent = sdCloseAutoEvent
/* sdOpenObjectMenu 已在上方原样挂 window（board.js 热区回调用） */

window.on_init = on_init
window.on_update = on_update
window.on_log = on_log
})()
