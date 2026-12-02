"use strict"
/* 第一次吉哈德 · 前端分派层（0.4.3）
 *
 * 设计：本文件在 play.js **之后**加载，覆盖 window.on_init / on_update / on_log，
 * 按 view.scenario 分派到第一次吉哈德的 UI；苏维埃的黎明一律回落到原函数，
 * 不修改 play.js / board.js 任何一行，保证 0.3.24 上线版零回退。
 *
 * 平台契约：#prompt 归平台（不写）；view.actions 必须是对象；send_action(verb, noun)
 * 会按 view.actions[verb] 校验参数；replay 模式下不自动弹遮罩。
 *
 * 0.4.1：接入 VASSAL Basic_Setup.vsav 的 38 枚开局算子（D.SETUP.pieces，客观抽取）
 * 与 art/fj/ 里 95×95 的 -Front 算子贴图，按初设像素坐标 1:1 贴版图。
 * 该层是「官方开局布阵」的呈现层，不参与规则结算；随状态移动的军队 / 伊斯兰标记
 * 由 #fjstate 叠加，并从静态层撤下对应算子，避免同枚算子出现两次。
 * 0.4.2：同坐标多枚算子的堆叠点（2 处：1104,1185 与 1611,242）改为可点击——收拢态带
 * 黑色「×N」角标，点该点横向展开整排、每枚完整可见，再点任意一枚收回。
 * 0.7.0（包 B）：把 15 个基础格 + 12 个进阶格的**推定**格心坐标贴上版图（D-07 口径②），
 * 推定格画琥珀虚线框 + 「推定」角标，已锚定格画灰色点线框作对照；推定格上的算子/标记
 * 半透明显示并在 title 里标「推定位置」，绝不把估计值说成确认坐标。
 * 0.7.4：三处 UI 重排（只改本剧本，苏维埃的黎明零影响）——
 *   ①齿轮菜单里的 18 个低频游戏行动全部移到版图上（有客观坐标的锚定到对应格/路线，
 *     无印刷位置依据的集中到空白区并标「待核」）；菜单只留文档项 + 单独一组「视图」；
 *   ②原行动条上的 6 个查看/显示开关收进「视图」组（checked ✓ 表示开）；
 *   ③顶栏只常显 5 格核心数据，其余进阶细项进「局面」完整面板，消除横向裁切。
 *   地图按钮用 1/缩放 反向变换保持屏幕可读（复用 0.7.0 角标的 syncCoordBadges 巡检）。
 * 0.7.13（E 批 / T5+T6，用户 2026-11-09「受诅效果似乎没实装；可用时加到行动条」）：
 *   ① 可选行动与规则层同源：受诅 / 溃散 / AP 不足 / 已在第 1 格不再点亮按钮（同时改 fj-rules.js 的 viewActions）；
 *   ② 状态面实装：军队强大 / 虚弱 / 溃散按强度贴正反面，受诅与溃散用实物标记算子
 *      （Shattered-Front = 溃散 / -Back = 受诅）；城堡虚弱、被摧毁、统治者 TRUCE 面同步；
 *   ③ 城堡 / 首都 + 军队同格改为叠放（被围时军队画在下层 + 「被围」角标），不再当堆叠点；
 *   ④ 有载体的低频行动挂到对应算子（PIECE_ACTS），无载体的两项进行动条（EXTRA_ACTS，可用才出现）；
 *   ⑤ 军队「初设格」改由初设数据静态求出（HOME_ARMY）——修「刷新 / 读档后军队仍画在起点」。
 */
;(function () {
const SC = "first-jihad"
const SC_ADV = "first-jihad-advanced"
function isFJScenario(x) { return x === SC || x === SC_ADV }
const D = window.FJ_DATA
const SD = { init: window.on_init, update: window.on_update, log: window.on_log }
let cur = null
/* on_init 由 players 消息可靠拿到剧本字符串；以它（而非偶发缺失/陈旧的 view.scenario）
 * 作为 FJ/SD 分派的权威来源，避免刷新/重连时误入 SD 分支导致一连串回退。 */
let curScenario = null
let selPath = null
let built = false
let bound = false
/* 0.4.1 开局布阵图层 */
const PIECES = (D.SETUP && D.SETUP.pieces) || []
const PIECES_ADV_ALL = (function () {
	const raw = (D.SETUP_ADV && D.SETUP_ADV.pieces) || []
	/* 0.7.15（G 批 / 反馈#2 / 用户裁决「按辅助卡去重」）：VASSAL Advanced_Setup.vsav 在
	 * Vaspurakan 同坐标放了 2 枚「Armenia Army」（辅助卡甲四只列 1 枚，引擎按 1 枚结算）。
	 * 显示层同名同坐标去重，只保 1 枚；结案依据已登记 04_待裁决清单。 */
	const seen = {}
	return raw.filter(function (pc) {
		const k = (pc.name || "") + "@" + pc.x + "," + pc.y
		if (seen[k]) return false
		seen[k] = 1
		return true
	})
})()
const PIECES_ADV = PIECES_ADV_ALL.filter(function (p) { return p.loc && p.loc.type === "space" })
const PIECE_PX = 95                    /* art/fj/ 算子贴图实测 95×95 px */
const MECCA_ISLAM = PIECES.map(function (p, i) { return { p: p, i: i } })
	.filter(function (x) { return x.p.name === "Islam" })
const MECCA_ISLAM_ADV = PIECES_ADV_ALL.map(function (p, i) { return { p: p, i: i } })
	.filter(function (x) { return x.p.name === "Islam" })
function isAdvView(v) { return !!v && v.scenario === SC_ADV }
function pieceSet(v) { return isAdvView(v) ? PIECES_ADV_ALL : PIECES }
/* 0.7.6 统治者 / AP 标记联动：轨道格心来自 board_paths.json 的 2026-11-09 裁切核图
 * （tracks.verified_summary；8 行 7→0 全部核过，见 _work/核图记录-20261109.md）。
 * 只有 verified_summary 存在才联动；未核格 / 数值越界一律保持静态层原样，绝不编坐标。
 * 基础与进阶统一：两模式静态初设层都含这 4 枚，进阶的 4 枚在 zone 型里（C 已放开 pieceSet）。
 * 0.10.7：cols.numbers = 222 是中间数字列（7–0），此前从未被读取；本轮正式接入紫色 AP 代币。 */
const TRACKS = (D.TRACKS && D.TRACKS.verified_summary) || null
const TRACK_MARKERS = [
	{ name: "Byzantine Emperor", side: "west", field: "rulers", kind: "统治者技能值" },
	{ name: "Persian Shah", side: "east", field: "rulers", kind: "统治者技能值" },
	{ name: "West AP", side: "west", field: "ap", kind: "行动力 AP" },
	{ name: "East AP", side: "east", field: "ap", kind: "行动力 AP" },
]
/* ================= 0.7.15（G 批）：小国轨道 / 神佑组 / 进阶标记的核图坐标 =================
 * 来源（2026-11-09 实读裁图 + 开局锚点验证，明细见 _work/tmp/g/ 裁图与待办-反馈12条 文档）：
 *  · 小国轨道：ZONES 四盒 bbox 三等分，印刷顺序左→右 = +1 / +0 / −1（吐蕃裁图实读；
 *    保加利亚 0 / 塞浦路斯 −1 / 吐蕃 0 / 索科特拉 0 四个开局锚点与算式亚像素吻合）；
 *  · 神佑：BLESSINGS 盒 bbox 左右半分 = Available / Used（裁图实读；Available 锚点吻合）；
 *  · 圣战状态盒：麦加东南，裁图实测约 (1675,1470)-(1780,1580)，中心 (1727,1525) [17.6]；
 *  · 未上场棋子盒 = ZONES「Units Out Of Play」；克尔白开局锚点 (2713,291) 在盒内。
 *  · OOP_SLOTS 是「候场」UI 位（2026-11-10 核图：UNITS OUT OF PLAY BOX 为单一空盒、
 *    盒内无停止标志等专用分位，UI 等距排布即最终口径）；贸易关闭贴路线锚点中点（UI 位）。 */
const G_TRACKS = {
	BULGARS: [[1090.7, 329], [1230, 329], [1369.3, 329]],
	CYPRUS: [[841.7, 912.5], [981, 912.5], [1120.3, 912.5]],
	TIBET: [[2941.7, 1194], [3081, 1194], [3220.3, 1194]],
	SOCOTRA: [[2097.7, 1775], [2237, 1775], [2376.3, 1775]],
}
const G_TRACK_PIECE = { BULGARS: "Bulgars", CYPRUS: "Cyprus", TIBET: "Tibet", SOCOTRA: "Socotra" }
/* BLESSINGS 盒左右半点（bbox 1543–1823 × 173–313）：左=Available、右=Used。
 * 0.10.1 起三枚神佑在各自半格内三等分排槽，见 stateDelta 的 blessXY()。 */
const G_BLESS_AVAIL = [1613, 243], G_BLESS_USED = [1753, 243]
const G_JIHAD_BOX = [1727, 1525]
const G_OOP_SLOTS = [[2390, 260], [2495, 260], [2595, 260], [2400, 385], [2505, 385]]
const PATHDEF = {}
;(D.PATHS || []).forEach(function (p) { PATHDEF[p.id] = p })
let showPieces = true, showLabels = false, showCoords = true
/* 路径格位框边长（版图原图像素）：算子贴图实测 95×95 落在格内，格框略大一圈即可框住印刷格 */
const COORD_PX = 112
/* 0.7.13（E 批）：军队「初设格」改为从初设数据静态求出，不再用首帧 view 学。
 * 旧做法在「刷新 / 读档继续」时会把当前格当成初设格 → 静态层那枚永远不撤下，
 * 版图上军队仍画在起点、状态面也永远不翻。这里按每条路径取最靠麦加的那枚军队算子。 */
const HOME_ARMY = (function () {
	const basic = {}, adv = {}
	;(D.PATHS || []).forEach(function (p) {
		(p.spaces || []).forEach(function (s) {
			(s.setup || []).forEach(function (x) {
				if (!/Army|Navy|Immortals/i.test(x.name || "")) return
				/* 取最靠麦加的一枚 = 该路径的激活军队初设格（其余是中立 / 换防算子） */
				if (basic[p.id] == null || s.index < basic[p.id]) basic[p.id] = s.index
			})
		})
	})
	;(D.SETUP_ADV && D.SETUP_ADV.pieces || []).forEach(function (pc) {
		if (pc.kind !== "unit" || !pc.loc || pc.loc.type !== "space") return
		if (!/军队|驻军/.test(pc.nameZh || "")) return
		if (adv[pc.loc.path] == null || pc.loc.index < adv[pc.loc.path]) adv[pc.loc.path] = pc.loc.index
	})
	return { basic: basic, adv: adv }
})()
function homeArmyOf(v, id) {
	const m = isAdvView(v) ? HOME_ARMY.adv : HOME_ARMY.basic
	return m[id] == null ? null : m[id]
}
const expandedStacks = {}        /* key "x,y" -> 是否横向展开整排 */
let lastV = null                 /* 供堆叠展开/收回时重渲染用 */

/* 版图等比缩放居中：#map 固有尺寸 3300×2551 由平台的 pan_zoom 在 DOMContentLoaded 读取，
 * on_init 拿不到 scenario 时改不得，故只改背景、不改尺寸。算子与背景用同一变换。 */
const MAP_W = 3300, MAP_H = 2551
const IMG_W = D.BOARD_IMAGE.width, IMG_H = D.BOARD_IMAGE.height
const SCALE = Math.min(MAP_W / IMG_W, MAP_H / IMG_H)
const OFF_X = (MAP_W - IMG_W * SCALE) / 2
const OFF_Y = (MAP_H - IMG_H * SCALE) / 2
function toMap(x, y) { return [OFF_X + x * SCALE, OFF_Y + y * SCALE] }

function $(id) { return document.getElementById(id) }
function esc(s) {
	return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
		return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]
	})
}
function el(tag, cls, html) {
	const n = document.createElement(tag)
	if (cls) n.className = cls
	if (html != null) n.innerHTML = html
	return n
}
function isReplay() { return document.body.classList.contains("replay-mode") }
function V() { return window.view || null }
function A() { const v = V(); return (v && v.actions) || {} }
/* 强制 FJ 版图背景：直接写 #map 内联样式，覆盖任何苏维埃内联残留（例如本标签页先玩过 SD、
 * 或某次重连误走了 SD 分支）。取值与 play.css 的 body.fj #map 完全一致；不依赖 Board.init
 * 是否已执行（Board 的 map 引用在 init 后才捕获，FJ 不调 Board.init，故这里直接取 #map）。 */
function applyFJBoard() {
	const map = $("map")
	if (!map) return
	map.style.backgroundImage = 'url("art/fj/FirstJihadMap-65.JPG")'
	map.style.backgroundSize = "3300px 2152px"
}

/* ---------------- 一次性构建 DOM ---------------- */
function build() {
	if (built) return
	built = true
	const map = $("map")
	if (!map) return
	map.innerHTML = ""
	/* 0.4.1 三层依次覆盖：官方初设算子 → 随状态变化的算子 → 文字地名标注。
	 * 顺序即 z 序：文字标注在最上，默认关闭以免盖住算子。
	 * 0.7.0 在算子之下再加一层「路径格位框」，只标示格心位置，不参与规则结算。 */
	const coords = el("div", "fj-coords")
	coords.id = "fjcoords"
	map.appendChild(coords)
	const pieces = el("div", "fj-pieces")
	pieces.id = "fjpieces"
	map.appendChild(pieces)
	const state = el("div", "fj-state")
	state.id = "fjstate"
	map.appendChild(state)
	const pins = el("div", "fj-pins")
	pins.id = "fjpins"
	map.appendChild(pins)
	/* 0.7.4：低频游戏行动层（放在最上层，按钮可点；其余层均 pointer-events:none）。
	 * 按钮尺寸按屏幕像素写、再用 1/s 反缩放，故版图缩到 1/3 时字仍是 11px。 */
	const acts = el("div", "fj-actions")
	acts.id = "fjactions"
	map.appendChild(acts)
	/* 路径状态不放进地图画布：#map 是 3300×2551 且会被 pan_zoom 整体缩放，
	 * 内嵌表格会被压成一条不可读的小字带。改为「视图」组的「路径状态表」弹窗。 */
	buildMenu()
	buildToolbarRow()
	ensureToolMenu()
	ensurePopup()
	buildActions()
}

/* ==================== 0.7.5 新增：左上角常驻按钮排 / 算子上下文菜单 ====================
 * 用户四项诉求中的三项在此落地：
 *   ① 仿 POG 在 #toolbar 里加一排「常驻功能按钮」（不是多个 <details> 下拉）；
 *   ② 点版图算子 → 算子旁弹就地菜单（照搬 ref-pog/play.js 的 show_popup_menu 口径），
 *      行动条同步显示选中信息、6 个固定动作按钮随之指向该路径；窄屏只走行动条；
 *   ③ 地图按钮避让见 resolveOverlaps()。
 * 平台约束：图标按钮由 client.js 插到齿轮 <details> 之后，故常驻排 prepend 到齿轮之前；
 * 不新增 <details>（close_toolbar_menus 只绑初始化期节点）；不写 #prompt（归平台）；
 * 所有节点用 id / dataset.built 幂等保活；不改平台文件、不改 grid。
 * 红线：算子→pathId 只是 UI 候选映射（按落点最近格心自动反查），不作规则参数、不回填 fj-data.js；
 * 真正能否执行由平台 send_action 用 view.actions 二次校验。格心自 2026-11-09 起已全部核图实测（见 v0.7.8）。 */
/* 0.7.6 用户裁决「精简整合」：7 个文字按钮 + 第二行「下一阶段」→ 3 枚纯图标。
 * 0.7.8 用户裁决「顶栏别再占位，原来的布局就还好」：
 *   ① 文档 / 说明 → 合并进平台齿轮菜单（注入 li，沿用平台菜单样式）；
 *   ② 只留「功能」1 枚图标，接在平台放大镜 #zoom_button 右边；
 *   ③ 「下一阶段 ▶」回到第二行 #stagebar（平台原生位置）。
 * 图标放模块内 art/fj/icons/，用相对路径，不依赖平台 /images/、不改 common/。 */
const TOOL_BUTTONS = [
	{ id: "fjbtnMore", icon: "menu", tip: "功能", group: "more" },
	/* 0.7.14（F 批）：常用入口「当前事件卡」上顶栏，插在「功能」右边 */
	{ id: "fjbtnCard", icon: "card", tip: "当前事件卡：时代终结事件与命中无关，抽到 #13/#25/#37 必弹 [6.4]", act: "card", after: "fjbtnMore" },
]
/* 0.7.8：文档 / 说明改为齿轮菜单项。顺序即菜单里自上而下的顺序。 */
/* 0.7.9（批次 A / 裁决 #1）：齿轮菜单只留说明类，游戏功能移出。
 * 「当前事件卡」「开局布阵」改挂左上「≡ 功能」下拉的游戏动作组。
 * 0.7.14（批次 F / T7）：中文规则与辅助卡改为独立 HTML 页面（不转 PDF），
 *   菜单项新标签打开；window.open 被拦时回落到 #infoview 的内联摘要。 */
const DOC_VER = "0.12.85"   /* 与 play.html 的 ?v= 同号，升级时一起改（0.10.7 起对齐；0.12.3→0.12.10 漂移已修，打包脚本现校验） */
function openDocPage(file) {
	let w = null
	try { w = window.open(file + "?v=" + DOC_VER, "_blank") } catch (e) { w = null }
	if (!w) return false
	try { w.opener = null } catch (e) {}
	return true
}
/* 2026-11-13（F23 / P-16）：独立算子图例面板，桌面 + 手机均可见（title tooltip 在触屏不可见）。
 * 与 PIECE_HELP 同源，不另编规则文字。 */
function legendHtml() {
	const rows = PIECE_HELP.map(function (r) {
		return "<tr><th>" + esc(r[1]) + "</th><td>" + esc(r[2]) + "</td></tr>"
	}).join("")
	return '<h4>算子图例</h4><p class="fj-note">下表与悬停提示同源；点算子可看当前状态。</p>' +
		'<table class="fj-legend"><tbody>' + rows + "</tbody></table>"
}
const DOC_MENU_ITEMS = [
	["算子图例", function () { openInfo("算子图例", legendHtml()) }],
	["本作说明", function () { openInfo() }],
	["中文规则（独立页面）", function () {
		if (!openDocPage("rules-fj-zh.html")) openInfo("规则口径（离线兜底）", rulesHtml())
	}],
	["规则书原件（英文 PDF）", function () { window.open("rules-fj-original.pdf", "_blank") }],
	["辅助卡（独立页面）", function () {
		if (!openDocPage("aide-fj-zh.html")) openInfo("辅助卡（离线兜底）", aideHtml())
	}],
	/* 会话 3：五剧本统一补「10 分钟上手」入口 */
	["简易流程（10 分钟上手）", function () { openDocPage("fj-quickstart-zh.html") }],
]
const VERB_ZH = { attack: "攻击", refit: "整备", naval: "海军战", harass: "沿海袭扰", raid: "骑兵袭扰" }
/* 以 pathId 为 noun 的 verb 白名单。appease(小国 key)/token/last_stand/break_truce/
 * trade(routeId:fwd)/resolve_choice 与 v===1 的全局动作一律不进算子菜单，避免语义错配。 */
const POPUP_VERBS = ["attack", "refit", "naval", "harass", "raid"]
/* 0.7.13（E 批 / T5）：算子专属动作。用户 2026-11-09 裁决——有版图载体的行动挂到对应算子，
 * 「花 AP 代币 / 斯拉夫人」两项无载体，做行动条上的固定按钮（见 EXTRA_ACTS）。
 * 可用性一律取 view.actions 的同一份键（前端不另判规则）；zone 型算子只在有专属动作时才弹层。 */
const PIECE_ACTS = [
	{ re: /^Byzantine Last Stand$/, label: "背水一战 · 拜占庭", verb: "last_stand", arg: "west",
		full: "背水一战 · 拜占庭（+2 AP / 统治者 +1）[8.14]" },
	{ re: /^Persian Last Stand$/, label: "背水一战 · 波斯", verb: "last_stand", arg: "east",
		full: "背水一战 · 波斯（+2 AP / 统治者 +1）[8.14]" },
	{ re: /^Byzantine Emperor$/, label: "皇帝巡幸", verb: "imperial_visit",
		full: "皇帝「巡幸」[IMPERIAL 'VISIT']" },
	{ re: /^Byzantine Emperor$/, label: "撕毁拜占庭休战", verb: "break_truce", arg: "west",
		full: "撕毁拜占庭休战（克尔白 +1）[22.4]" },
	{ re: /^Persian Shah$/, label: "撕毁波斯休战", verb: "break_truce", arg: "east",
		full: "撕毁波斯休战（克尔白 +1）[22.4]" },
	{ re: /^Icons$/, label: "圣像 / 军区", verb: "icon",
		full: "圣像 / 军区 放置 [14.7]" },
	/* #2 [8.9]/[8.10]：小国标记就地安抚；成本取 view.actions.appeaseCost（含吐蕃摩尼教徒 1 AP 特例）。 */
	{ re: /^Bulgars$/, label: function () { return "安抚保加利亚（" + (((A() || {}).appeaseCost || {}).BULGARS || "—") + " AP）" },
		verb: "appease", arg: function () { return "BULGARS" }, full: "安抚保加利亚：花 AP 右移轨道 [8.9]" },
	{ re: /^Tibet$/, label: function () { return "安抚吐蕃（" + (((A() || {}).appeaseCost || {}).TIBET || "—") + " AP）" },
		verb: "appease", arg: function () { return "TIBET" }, full: "安抚吐蕃：花 AP 右移轨道 [8.10]" },
	/* #7 [8.5]：塞浦路斯标记就地海军战，目标路径由规则层 g.cyprusPath 决定。 */
	{ re: /^Cyprus$/, label: "塞浦路斯海军战", verb: "naval_cyprus", full: "塞浦路斯海军战：1 AP 掷骰 [8.5.1]/[13.2]" },
]
const pieceById = {}                 /* pieceId -> 算子对象（点算子时反查专属动作 / 当前状态） */
let sel = null                 /* { pid, pieceId }；selPath 保留为 pid 别名，兼容既有 nounFn */

function isNarrow() { return window.innerWidth <= 820 }
function canPopup() {
	const v = V()
	return !!(v && v.actions && !v.pending && v.state !== "game_over" && !isReplay() && !isNarrow())
}
/* 算子 → 最近路径格心。与 _work/tools/build_fj_overlay.py 同算法（RADIUS=95）。
 * 只用于菜单候选反查；格心已全部核图实测（v0.7.8），映射本身仍是最近邻反查、不是规则参数。 */
function piecePathOf(pc) {
	let best = null, bd = Infinity
	;(D.PATHS || []).forEach(function (p) {
		;(p.spaces || []).forEach(function (s) {
			if (!s.center) return
			const d = Math.pow(pc.x - s.center[0], 2) + Math.pow(pc.y - s.center[1], 2)
			if (d < bd) { bd = d; best = p.id }
		})
	})
	return bd <= 95 * 95 ? best : null
}
/* 0.7.13（E 批 / T6）：初设算子 → 所在路径格。基础局取自 PATHS[].spaces[].setup（VASSAL 初设反锚），
 * 进阶局取自 SETUP_ADV 的 loc。只服务呈现层（强弱面 / 叠放 / 专属动作），不写回数据、不作规则参数。 */
const PIECE_LOC = (function () {
	const m = {}
	;(D.PATHS || []).forEach(function (p) {
		(p.spaces || []).forEach(function (s) {
			(s.setup || []).forEach(function (x) {
				m[x.name + "@" + x.xy[0] + "," + x.xy[1]] = { path: p.id, index: s.index }
			})
		})
	})
	PIECES_ADV.forEach(function (pc) {
		if (pc.loc && pc.loc.type === "space") m[keyOf(pc)] = { path: pc.loc.path, index: pc.loc.index }
	})
	return m
})()
/* 结构算子（英文名）↔ 规则层结构名（中文）的对应；数值不在这里，只做配对。 */
const STRUCT_RE = [
	[/^Castle 3$/, /小城堡$/],
	[/^Castle 4$/, /大城堡$/],
	[/^Byzantine Capital$/, /^拜占庭首都$/],
	[/^Persian Capital$/, /^波斯首都$/],
]
/* 0.8.2（用户反馈问题 2 的另一半）：最近邻反查在西战区两条并行走线处会把军队算子
 * 吸到隔壁路径（实测 Byzantine Army@1104,1185 → MED）。且拜占庭 / 波斯各占两条路径、
 * 军队**同名**（两支「拜占庭军队」），不能按名字唯一匹配——在同名候选里按
 * 「军队当前格心 ↔ 算子位置」取最近（未动即初设格，天然区分两线）；距离超过
 * 算子贴图尺度（95px，与 piecePathOf 同阈值）不认，回落最近邻。 */
/* 0.10.8（用户反馈「改宗单一性论后亚美尼亚军队无法整备/激活」）：
 * 进阶 SETUP_ADV 的算子名印作 "Armenia Army"，而 armyValues 的 en 是 "Armenian"
 * （拼出来的 "Armenian Army" 对不上）；基础局 SETUP.pieces 则没有 nameZh。
 * 两类算子统一：有 nameZh 直接用，没有才回落 en→zh 反查。只服务呈现层，不作规则参数。 */
function armyZhOf(pc) {
	if (!pc) return null
	if (pc.nameZh) return pc.nameZh
	const row = (D.RULES.armyValues || []).filter(function (r) { return r.en + " Army" === pc.name })[0]
	return row ? row.zh : null
}
function armyPathOf(pc) {
	const v = V()
	if (!v || !v.paths) return null
	const zh = armyZhOf(pc)
	if (!zh) return null
	let best = null, bd = Infinity
	v.paths.forEach(function (p) {
		if (!p.army || p.army.name !== zh) return
		const s = (p.spaces || [])[p.army.space - 1]
		if (!s || !s.center) return
		const d = Math.pow(pc.x - s.center[0], 2) + Math.pow(pc.y - s.center[1], 2)
		if (d < bd) { bd = d; best = p.id }
	})
	return (best && bd <= 95 * 95) ? best : null
}
function isStructureName(n) { return /^(Castle [34]|Byzantine Capital|Persian Capital)$/.test(n) }
function pieceLoc(pc) { return PIECE_LOC[keyOf(pc)] || null }
function structOfPiece(pc, v) {
	const re = STRUCT_RE.filter(function (x) { return x[0].test(pc.name) })[0]
	const loc = pieceLoc(pc)
	if (!re || !loc || !v || !v.paths) return null
	const p = v.paths.filter(function (x) { return x.id === loc.path })[0]
	if (!p) return null
	const list = (p.structures || []).filter(function (s) { return s.space === loc.index && re[1].test(s.name) })
	/* 0.10.7 [8.7]/[8.8]：同格可能同时留着「已摧毁的旧结构」与「重建的新结构」，
	 * 优先取存活那枚，否则 faceImgOf 会拿旧枚的 alive=false 把整枚撤下，重建结果看不见。 */
	return list.filter(function (s) { return s.alive !== false })[0] || list[0] || null
}
function armyOfPiece(pc, v) {
	if (!/Army$/.test(pc.name)) return null
	const loc = pieceLoc(pc)
	if (!loc || !v || !v.paths) return null
	const p = v.paths.filter(function (x) { return x.id === loc.path })[0]
	if (!p || !p.army || p.army.space !== loc.index) return null
	/* 同格可能是别的军队（中立 / 换防）：按 armyValues 的 en→zh 对名，对不上就不认。 */
	const row = (D.RULES.armyValues || []).filter(function (r) { return r.en + " Army" === pc.name })[0]
	if (row && row.zh !== p.army.name) return null
	if (!row && pc.nameZh && pc.nameZh !== p.army.name) return null
	return p.army
}
/* 该算子此刻应该贴哪一面：军队虚弱/溃散 → 背面；大城堡与首都虚弱 → 背面；
 * 统治者休战 → TRUCE 面（背面）；被摧毁的城堡返回 null（撤下）。 */
function faceImgOf(pc, v) {
	const st = structOfPiece(pc, v)
	if (st) {
		if (st.alive === false) return null
		/* 2026-11-13 用户裁决（F07b / P-12）：正面＝拜占庭小城堡、反面＝波斯小城堡。 */
		if (pc.name === "Castle 3" && st.persian) return "art/fj/" + pc.back
		/* 小城堡没有强面（view 里恒 weak:true），不能因此贴背面 */
		if (st.weak && pc.name !== "Castle 3") return "art/fj/" + pc.back
	}
	const a = armyOfPiece(pc, v)
	/* 0.10.7 [14.6.1]：战区分裂 → 相应 AP 轨标记翻「分裂」面（辅助卡-中文.md:227-228）。
	 * v.split 由规则层下发；WestAP-Back / EastAP-Back 素材与 back 字段已存在。 */
	if (/^(West AP|East AP)$/.test(pc.name)) {
		const apSide = pc.name === "West AP" ? "west" : "east"
		return (v && v.split && v.split[apSide]) ? "art/fj/" + pc.back : "art/fj/" + pc.front
	}
	/* 0.7.15（G 批 / 反馈#3）：驻军恒贴正面——素材源无弱面图（VASSAL 把驻军翻面配成了
	 * BAQT 条约标记图）。0.8.1 更正（用户裁决）：3G 正面底部本就自带白条（=虚弱面样式），
	 * 不再另加 fj-weakstripe 示意角标；tooltip 只说明恒虚弱 [16.2]。 */
	if (a && a.strength !== "强大" && !a.garrison) return "art/fj/" + pc.back
	if (v && v.adv && /^(Byzantine Emperor|Persian Shah)$/.test(pc.name)) {
		const side = pc.name === "Byzantine Emperor" ? "west" : "east"
		if (v.adv.truce && v.adv.truce[side]) return "art/fj/" + pc.back
	}
	return "art/fj/" + pc.front
}
/* 路径「初设那枚军队算子」：位置与进阶/基础两套初设数据分开取，stateDelta 与叠放共用。 */
function setupPcForArmy(v, p) {
	const home = homeArmyOf(v, p.id)
	if (home == null) return null
	if (isAdvView(v)) {
		const pc0 = PIECES_ADV.filter(function (x) {
			return x.loc && x.loc.path === p.id && x.loc.index === home &&
				x.kind === "unit" && /军队|驻军/.test(x.nameZh || "")
		})[0]
		return pc0 || null
	}
	const a0 = armySetupOf(defSpace(p.id, home))
	return a0 ? findPiece(a0.name, a0.xy) : null
}
/* 0.7.15（G 批）：按中文名 / 英文名反查「当前军队」的素材枚（中立激活 / 叛乱换防时，
 * 当前军队不再是该路径的初设枚，需要拿同名算子的贴图）。只用于显示层，不作规则参数。 */
function armyPieceByName(v, name, pathId, nearXY) {
	if (!name) return null
	const rows = D.RULES.armyValues || []
	const nameMatches = function (pc) {
		if (pc.nameZh === name || pc.name === name) return true
		/* 基础局 SETUP.pieces 没有 nameZh，只有 "Sogdian Army" 这类英文名；
		 * 用 armyValues 的 en→zh 映射判名（与 armyOfPiece 同源），不臆造中文名字段。 */
		const row = rows.filter(function (r) { return r.en + " Army" === pc.name })[0]
		return !!row && row.zh === name
	}
	const all = pieceSet(v).filter(function (pc) { return /Army$/.test(pc.name) && nameMatches(pc) })
	if (!all.length) return null
	/* 0.10.7：旧版 `pc.kind === "unit"` 在基础局恒 false（SETUP.pieces 无 kind 字段），
	 * 导致 [14.6] 中立激活换名后永远回落初设枚、仍贴波斯军队图。路径归属改走
	 * PIECE_LOC（基础局由 PATHS[].spaces[].setup 反锚，进阶局由 loc 给），两模式通用；
	 * 优先本路径，再按当前格心取最近（95px 阈值与 armyPathOf 一致），杜绝同名跨两路径串枚。 */
	const onPath = pathId ? all.filter(function (pc) {
		const loc = pieceLoc(pc)
		return loc && loc.path === pathId
	}) : []
	const list = onPath.length ? onPath : all
	if (!nearXY) return list[0]
	let best = null, bd = Infinity
	list.forEach(function (pc) {
		const d = Math.pow(pc.x - nearXY[0], 2) + Math.pow(pc.y - nearXY[1], 2)
		if (d < bd) { bd = d; best = pc }
	})
	return (best && bd <= 95 * 95) ? best : list[0]
}
/* 0.8.1：驻军白条示意类已删除——3G 算子正面自带白条（用户裁决），无需前端再画 */
/* 0.7.15（G 批）：贸易路线两端土地的格心——把 D.RULES.advanced.tradeRoutes 的 [pathId, spaceIndex]
 * 解析成版图坐标，作「贸易关闭」标记的 UI 位锚点（路线两端中点，非官方印刷位）。 */
function routeSpaceCenter(v, routeId, end) {
	const r = ((D.RULES.advanced && D.RULES.advanced.tradeRoutes) || [])
		.filter(function (x) { return x.id === routeId })[0]
	if (!r || !r[end]) return null
	const p = (v.paths || []).filter(function (x) { return x.id === r[end][0] })[0]
	const s = p && p.spaces[r[end][1] - 1]
	if (!s) return null
	return s.center || s.centerEstimate || null
}
/* 军队的「标记」：受诅与溃散是同一枚双面标记的两面（Shattered-Front = 溃散 / -Back = 受诅）。 */
function armyMarkerImg(a) {
	if (!a) return null
	if (a.cursed) return "art/fj/Shattered-Back.jpg"
	if (a.strength === "溃散") return "art/fj/Shattered-Front.jpg"
	return null
}
function armyMarkerTip(a) {
	if (!a) return ""
	return a.cursed
		? "「受诅！」标记 [7.6]：不能攻击、不能整备；回合末 [14.2] 自动痊愈（代价是伊斯兰标记前进）"
		: "「溃散」标记 [7.3]：不能攻击、可整备；再受命中且无处可退则翻「受诅」面 [7.6]"
}
/* view.actions 本来就是 {verb:[合法 id]} 倒排表，反查即得该路径当前能做什么。 */
function actionsForPath(pid) {
	const v = V(), a = A()
	if (!v || !pid || !a || v.pending || v.state === "game_over") return []
	const out = []
	POPUP_VERBS.forEach(function (verb) {
		const val = a[verb]
		if (Array.isArray(val) && val.indexOf(pid) >= 0) out.push({ verb: verb, noun: pid })
	})
	return out
}
/* 0.7.13（E 批 / T5）：该算子此刻能做的专属动作。可用性只看 view.actions 同名字段：
 * last_stand / break_truce / appease 是数组，imperial_visit / icon / naval_cyprus 是 1。
 * #2/#12：arg 与 label 可为函数，按被点算子的小国 key 与当前 AP 成本取值。 */
function actsForPiece(pc) {
	if (!pc) return []
	const v = V(), a = A()
	if (!v || !a || v.pending || v.state === "game_over") return []
	const out = []
	PIECE_ACTS.forEach(function (it) {
		if (!it.re.test(pc.name)) return
		const val = a[it.verb]
		const arg = typeof it.arg === "function" ? it.arg(pc) : it.arg
		const ok = Array.isArray(val) ? (arg != null && val.indexOf(arg) >= 0) : !!val
		if (!ok) return
		out.push({
			verb: it.verb, noun: arg == null ? null : arg,
			zh: typeof it.label === "function" ? it.label() : it.label, full: it.full,
			pick: arg == null ? null : function () { return arg },
		})
	})
	return out
}
/* 0.8.2（用户反馈「选择路径后方算子怎么也是执行前线算子」）：路径动作（attack/refit/
 * naval/harass/raid）的执行主体是「该路径当前激活军队」，只能挂在军队算子本身——
 * 点后方 / 中立 / 结构算子不应弹出别枚算子的动作。判定三关：名字对得上（防同格
 * 中立军队 / 换防旧枚）＋ loc 归属该路径 ＋ 在军队当前所在格。状态层克隆枚自带
 * loc（当前格）；静态初设枚走 PIECE_LOC（初设格，未移动时军队就在 home）。 */
function pieceIsCurrentArmy(pc, pid) {
	const v = V()
	if (!pc || !pid || !v || !v.paths) return false
	const p = v.paths.filter(function (x) { return x.id === pid })[0]
	if (!p || !p.army) return false
	/* 0.10.8：改用 armyZhOf()（nameZh 优先 / en→zh 兜底），修进阶 "Armenia Army"
	 * 与 armyValues.en "Armenian" 拼写不一致导致的「永远不是激活军队」。 */
	const nameOk = armyZhOf(pc) === p.army.name
	if (!nameOk) return false
	const loc = (pc.loc && pc.loc.type === "space") ? pc.loc : pieceLoc(pc)
	return !!(loc && loc.path === pid && loc.index === p.army.space)
}
/* 0.8.2（用户反馈「没办法执行行动的算子当前就别让点了吧」）：无任何可用动作 → 点击静默。
 * 与 showPopup 同一过滤：路径动作只算在「军队本体」头上，结构 / 中立 / 标记不算。 */
function hasAnyAct(pc, pid) {
	if (pid && pieceIsCurrentArmy(pc, pid) && actionsForPath(pid).length > 0) return true
	return actsForPiece(pc).length > 0
}
/* 没有可执行动作时给出原因，而不是一句干巴巴的「无可执行动作」。
 * 受诅 / 溃散是 0.7.13 用户报的「受诅效果似乎没实装」的正面回应。 */
function noActReason(pc, pid) {
	const v = V()
	if (!v) return ""
	if (v.pending) return "有待决未回答"
	if (v.state === "game_over") return "本局已结束"
	if (v.phase !== "action") return "当前不是行动阶段"
	const p = pid && (v.paths || []).filter(function (x) { return x.id === pid })[0]
	const a = p && p.army
	if (a && a.cursed) return "该军队受诅：本回合不能攻击也不能整备，回合末 [14.2] 自动痊愈"
	if (a && a.strength === "溃散") return "该军队已溃散：不能攻击，可先整备 [8.4]"
	if (p && !a) return "该路径没有激活军队"
	if (pc && (pc.loc && pc.loc.type === "zone") && !actsForPiece(pc).length) return "该算子此刻没有可用动作"
	return "当前阶段该路径无可执行动作"
}
/* ---------------- 格子属性浮层（0.7.14 / 批次 F） ----------------
 * 悬停（触屏为点击）版图上的格子 → 显示该格的规则属性：地名、叛教值、
 * 棕圈分、通道、土地宗教、城堡/首都、当前单位与格内印刷标记。
 * 节点挂 document.body + position:fixed：绝不能放进 #map，否则会被平台
 * pan_zoom 的 transform 一起缩放（10px 字压成 2–3px）。命中判定也不用
 * 格位框的 pointer-events，而是在 #map 的 pointermove 上按屏幕坐标反算
 * 地图坐标找最近格心——这样不会拦截地图拖动与算子点击。 */
const SPACE_HIT_R = 78          /* 设计坐标下的命中半径（格位框 112 的一半再多一点） */
function ensureSpaceTip() {
	let b = $("fjspacetip")
	if (!b) {
		b = el("div", "fj-st")
		b.id = "fjspacetip"
		b.hidden = true
		document.body.appendChild(b)
	}
	return b
}
function hideSpaceTip() { const b = $("fjspacetip"); if (b) b.hidden = true }
function spaceFacts(pid, idx) {
	const v = V()
	if (!v || !v.paths) return null
	const p = v.paths.filter(function (x) { return x.id === pid })[0]
	if (!p) return null
	const s = (p.spaces || []).filter(function (x) { return x.index === idx })[0]
	if (!s) return null
	return {
		v: v, p: p, s: s,
		structs: (p.structures || []).filter(function (x) { return x.space === idx && x.alive }),
	}
}
function spaceTipHtml(f) {
	const s = f.s, p = f.p
	const rows = []
	const row = function (k, val) {
		rows.push('<div class="fj-st-row"><span class="fj-st-k">' + k +
			'</span><span class="fj-st-v">' + val + "</span></div>")
	}
	row("叛教值", s.apostasy == null ? "—"
		: esc(String(s.apostasy)) + "（皈依掷骰 ≤ 此值即成功 [10.2]）")
	row("棕圈分", s.brownCircle == null ? "—"
		: esc(String(s.brownCircle)) + "（[5.2]A 胜设计分）")
	row("通道", s.pass ? esc(s.pass) : "—")
	const rel = (f.v.landReligion || {})[s.land] || ""
	row("土地宗教", rel ? esc(rel) + "（印刷色：" + esc(s.land || "—") + "）"
		: "未登记（印刷色：" + esc(s.land || "—") + "）")
	if (f.structs.length) {
		row("城堡 / 首都", f.structs.map(function (x) {
			const eff = x.eff != null ? x.eff : x.value
			return esc(x.name) + "（" + (x.kind === "capital" ? "首都" : "城堡") +
				" " + eff + " · " + (x.weak ? "弱面" : "强面") + "）"
		}).join("；"))
	} else row("城堡 / 首都", "—")
	/* 0.10.1（用户反馈「信德有两个军队算子」）：两种情况都会让浮窗看起来像两支部队——
	 * ① [14.6] 投降后中立被激活，旧代码只置 active=true、没从中立数组移除，同格被列两次；
	 * ② [7.5] 军队撤退到中立格（overNeutral），军队与中立本就是叠放关系，应合并一行。
	 * 这里统一：已激活中立不再算「中立」，被压在军队下的那枚并入军队那一行。 */
	const units = []
	const neuHere = (p.neutrals || []).filter(function (n) { return !n.active && n.space === s.index })
	if (p.army && p.army.space === s.index) {
		let txt = esc(p.army.name) + "（强度 " + esc(String(p.army.strength)) +
			(p.army.inside ? " · 城堡内" : "") + (p.army.cursed ? " · 受诅" : "")
		if (p.army.overNeutral && neuHere.length) txt += " · 立于 " + esc(neuHere[0].name) + " 之上"
		units.push(txt + "）")
		if (p.army.overNeutral && neuHere.length) neuHere.shift()
	}
	neuHere.forEach(function (n) {
		units.push(esc(n.name) + "（中立 · " + esc(String(n.strength)) + "）")
	})
	if (p.islam === s.index) units.push("伊斯兰标记" + (p.islamDisrupted ? "（中断面）" : ""))
	row("当前单位", units.length ? units.join("；") : "—")
	row("格内标记", (s.marks && s.marks.length) ? esc(s.marks.join("；")) : "—")
	/* 0.10.4：路径浮窗补「本回合命中来源」[7.2.1]，命中结算时不用开路径状态表也能看到逐项加减 */
	if (p.hitItems && p.hitItems.length) {
		const items = p.hitItems.map(function (it) {
			const cls = it.n > 0 ? "plus" : (it.n < 0 ? "minus" : "zero")
			return '<span class="' + cls + '">' + esc(it.zh) + " " + (it.n > 0 ? "+" : "") + it.n + "</span>"
		}).join("")
		row("本回合命中", (p.hit != null ? esc(String(p.hit)) : "—") +
			' <span class="fj-hits">' + items + '<span class="total">= ' + (p.hit == null ? "—" : p.hit) + "</span></span>")
	}
	return '<div class="fj-st-h"><b>' + esc(spaceLabel(s)) + "</b><span>" +
		esc(s.en || "") + " · " + esc(p.zh) + " 第 " + s.index + " 格" +
		(s.type === "ends_of_earth" ? " · 天涯海角" : "") + "</span></div>" +
		rows.join("") +
		'<div class="fj-st-sub">点格子上的算子可查看可用行动</div>'
}
function positionSpaceTip(b, ev) {
	const pad = 8
	const w = b.offsetWidth, h = b.offsetHeight
	const vw = window.innerWidth, vh = window.innerHeight
	let x = ev && ev.clientX != null ? ev.clientX + 14 : (vw - w) / 2
	let y = ev && ev.clientY != null ? ev.clientY + 16 : (vh - h) / 2
	if (ev && ev.touch) y = (ev.clientY || 0) - h - 16
	if (x + w > vw - pad) x = (ev && ev.clientX != null ? ev.clientX - w - 14 : vw - w - pad)
	if (y + h > vh - pad) y = (ev && ev.touch ? vh - h - pad : (ev && ev.clientY != null ? ev.clientY - h - 16 : vh - h - pad))
	if (y < pad) y = pad
	b.style.left = Math.max(pad, Math.min(x, vw - w - pad)) + "px"
	b.style.top = Math.max(pad, Math.min(y, vh - h - pad)) + "px"
}
function showSpaceTip(pid, idx, ev) {
	const f = spaceFacts(pid, idx)
	if (!f) { hideSpaceTip(); return }
	const b = ensureSpaceTip()
	const key = pid + ":" + idx
	if (b.dataset.space !== key || b.hidden) {
		b.innerHTML = spaceTipHtml(f)
		b.dataset.space = key
		b.hidden = false
	}
	positionSpaceTip(b, ev)
}
function spaceAtScreen(clientX, clientY) {
	const map = $("map")
	if (!map) return null
	const r = map.getBoundingClientRect()
	if (!r.width || !r.height) return null
	if (clientX < r.left || clientX > r.right || clientY < r.top || r.bottom < clientY) return null
	/* 0.7.15（G 批 / 反馈#8）：反算必须补 toMap 的逆变换。
	 * 屏幕 → #map 空间（3300×2551）→ 图像空间（BOARD_IMAGE 3364×2194）：
	 * 旧版直接拿 #map 坐标比对格心（格心是图像空间坐标），OFF_Y≈199px 的
	 * letterbox 没消掉 → 命中格系统性偏下 160–200px，浮层弹的是别的格。 */
	const mx = (clientX - r.left) / r.width * MAP_W
	const my = (clientY - r.top) / r.height * MAP_H
	const x = (mx - OFF_X) / SCALE
	const y = (my - OFF_Y) / SCALE
	const v = V()
	if (!v || !v.paths) return null
	let best = null, bd = 1e9
	v.paths.forEach(function (p) {
		(p.spaces || []).forEach(function (s) {
			if (!s.center) return
			const dx = s.center[0] - x, dy = s.center[1] - y
			const d = Math.sqrt(dx * dx + dy * dy)
			if (d < bd) { bd = d; best = { pid: p.id, idx: s.index } }
		})
	})
	return bd <= SPACE_HIT_R ? best : null
}
function ensurePopup() {
	let box = $("fjpopup")
	if (!box) {
		box = el("div", "fj-popup")
		box.id = "fjpopup"
		box.hidden = true
		box.addEventListener("click", function (e) { e.stopPropagation() })
		document.body.appendChild(box)
	}
	return box
}
function hidePopup() { const b = $("fjpopup"); if (b) b.hidden = true }
function showPopup(ev, pid, pieceId) {
	const box = ensurePopup()
	hideSpaceTip()
	if (!canPopup()) { box.hidden = true; return }
	const pc = pieceById[pieceId] || null
	/* 路径动作 + 算子专属动作合并；同一 verb+noun 不重复。
	 * 0.8.2：路径动作只挂在「被点算子＝该路径当前激活军队」时（点谁弹谁），
	 * 后方 / 中立 / 结构算子不再代弹前线军队的攻击按钮。 */
	const acts = (pid && pieceIsCurrentArmy(pc, pid) ? actionsForPath(pid) : []).map(function (it) {
		return { verb: it.verb, noun: it.noun, zh: VERB_ZH[it.verb] || it.verb }
	})
	actsForPiece(pc).forEach(function (it) {
		const dup = acts.some(function (x) { return x.verb === it.verb && x.noun === it.noun })
		if (!dup) acts.push(it)
	})
	box.innerHTML = ""
	box.appendChild(el("div", "fj-popup-h",
		pid ? ("已选算子 → " + esc(pathName(pid))) : ("已选算子 · " + esc(pc ? (pc.nameZh || pc.name) : ""))))
	if (!acts.length) {
		box.appendChild(el("div", "fj-popup-empty", esc(noActReason(pc, pid))))
	} else {
		acts.forEach(function (it) {
			const b = el("button", "", esc(it.zh || it.verb))
			b.type = "button"
			b.dataset.verb = it.verb
			b.dataset.noun = it.noun == null ? "" : it.noun
			if (it.full) b.title = it.full
			b.addEventListener("click", function (e) {
				e.stopPropagation()
				/* 走 menuSend 而不是 send_action：全局动作（v===1）与带 noun 的数组动作
				 * 都按 view.actions 二次校验，缺键时点不动而不是发一个空 noun。 */
				menuSend(it.verb, it.pick || (it.noun == null ? null : function () { return it.noun }))
				hidePopup()
			})
			box.appendChild(b)
		})
	}
	const cancel = el("button", "ghost", "取消")
	cancel.addEventListener("click", function (e) { e.stopPropagation(); clearSel() })
	box.appendChild(cancel)
	box.hidden = false
	const w = box.offsetWidth, hh = box.offsetHeight
	const cx = ev && ev.clientX != null ? ev.clientX : window.innerWidth / 2
	const cy = ev && ev.clientY != null ? ev.clientY : window.innerHeight / 2
	box.style.left = Math.max(5, Math.min(cx - w / 2, window.innerWidth - w - 5)) + "px"
	box.style.top = Math.max(5, Math.min(cy - 12, window.innerHeight - hh - 40)) + "px"
	if (ev && ev.stopPropagation) ev.stopPropagation()
}
function ensureToolMenu() {
	let m = $("fjtoolmenu")
	if (!m) {
		m = el("div", "fj-toolmenu")
		m.id = "fjtoolmenu"
		m.hidden = true
		m.addEventListener("click", function (e) { e.stopPropagation() })
		document.body.appendChild(m)
	}
	return m
}
function hideToolMenu() { const m = $("fjtoolmenu"); if (m) m.hidden = true }
function toggleToolMenu(group, ev) {
	const m = ensureToolMenu()
	if (!m.hidden && m.dataset.group === group) { m.hidden = true; return }
	hidePopup()
	hideSpaceTip()
	m.dataset.group = group
	m.innerHTML = ""
	m.appendChild(el("div", "fj-toolmenu-h",
		group === "view" ? "视图 · 显示开关" : "功能"))
	if (group !== "view") {
		/* 0.7.6：视图开关并入「功能」下拉，不再单独占一个顶栏按钮 */
		m.appendChild(el("div", "fj-toolmenu-sec", "视图 · 显示开关"))
		;[
			["路径格位框", "coords", function () { return showCoords }],
			["开局算子图层", "pieces", function () { return showPieces }],
			["地名与状态标注", "labels", function () { return showLabels }],
		].forEach(function (it) {
			const b = el("button", "", (it[2]() ? "✓ " : "　 ") + it[0])
			b.type = "button"
			b.dataset.view = it[1]
			b.addEventListener("click", function (e) {
				e.stopPropagation()
				toggleView(it[1])
				toggleToolMenuFresh(group)
			})
			m.appendChild(b)
		})
		m.appendChild(el("div", "fj-toolmenu-sec", "功能 / 游戏动作"))
		;[
			["版图行动（按位置分组）", "drawer", function () { hideToolMenu(); toggleActionDrawer() }],
			["路径状态表", "paths", function () { hideToolMenu(); openPaths() }],
			["局面 · 完整状态", "situation", function () { hideToolMenu(); openSituation() }],
			["游戏牌表", "decktable", function () { hideToolMenu(); openDeckTable() }],
			["开局布阵", "setup", function () { hideToolMenu(); openSetup() }],
			["放弃 AP…", "discard", function () {
				const aa = A() || {}
				const pools = aa.discard_ap || []
				if (!pools.length) { window.alert("当前没有可放弃的 AP。"); return }
				const vv = V() || {}
				m.innerHTML = ""
				m.appendChild(el("div", "fj-toolmenu-h", "放弃 AP · 吃掉 [8.2.2]"))
				m.appendChild(el("div", "fj-toolmenu-sec", "放弃的 AP 直接丢失（不进储蓄）。用于「吃掉」[8.2.2] 分裂战区必须花在蛮族路径、却无处可花的 1 AP（该 AP 不能储蓄 [8.2.2.2]），或自愿浪费；推进 [8.1] 顺序不需要吃掉——未花 AP 直接留到回合末储蓄 [6.3.2]"))
				pools.forEach(function (k) {
					const key = String(k).split(":")[0]
					const b = el("button", "", "放弃 " + (POOL_ZH_UI[key] || key) + " 全部（现有 " + ((vv.ap || {})[key] || 0) + "）")
					b.type = "button"
					b.addEventListener("click", function (e) { e.stopPropagation(); hideToolMenu(); send_action("discard_ap", k) })
					m.appendChild(b)
				})
			}],
			["投降…", "concede", function () {
				hideToolMenu()
				if (window.confirm("确定投降并结束本局？")) send_action("concede")
			}],
		].forEach(function (it) {
			const b = el("button", "", esc(it[0]))
			b.type = "button"
			b.dataset.tbAct = it[1]
			b.addEventListener("click", function (e) { e.stopPropagation(); it[2]() })
			m.appendChild(b)
		})
	} else {
		[
			["路径格位框", "coords", function () { return showCoords }],
			["开局算子图层", "pieces", function () { return showPieces }],
			["地名与状态标注", "labels", function () { return showLabels }],
		].forEach(function (it) {
			const b = el("button", "", (it[2]() ? "✓ " : "　 ") + it[0])
			b.type = "button"
			b.dataset.view = it[1]
			b.addEventListener("click", function (e) {
				e.stopPropagation()
				toggleView(it[1])
				toggleToolMenuFresh(group)
			})
			m.appendChild(b)
		})
	}
	m.hidden = false
	const r = ev && ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : null
	m.style.left = (r ? r.left : 8) + "px"
	m.style.top = (r ? r.bottom + 2 : 48) + "px"
	syncToolbarChecks()
}
/* toggleView 会重绘整局，菜单需按新状态重建但不再次触发 toggle 判定 */
function toggleToolMenuFresh(group) {
	const m = ensureToolMenu()
	const left = m.style.left, top = m.style.top
	m.dataset.group = ""
	toggleToolMenu(group, null)
	m.style.left = left
	m.style.top = top
}
function syncToolbarChecks() {
	const m = $("fjtoolmenu")
	/* 0.7.6：视图开关并入「功能」下拉，✓ 与撤销/投降置灰都在这里刷 */
	if (m && !m.hidden && m.dataset.group === "more") {
		const state = { coords: showCoords, pieces: showPieces, labels: showLabels }
		Array.prototype.forEach.call(m.querySelectorAll("button[data-view]"), function (b) {
			const t = b.textContent.replace(/^[✓　 ]+/, "")
			b.textContent = (state[b.dataset.view] ? "✓ " : "　 ") + t
		})
		const a = A()
		Array.prototype.forEach.call(m.querySelectorAll("button[data-tb-act]"), function (b) {
			const k = b.dataset.tbAct
			if (k === "undo") b.disabled = !a.undo
			else if (k === "concede") b.disabled = !a.concede
		})
	}
	const more = $("fjbtnMore")
	if (more) more.title = "功能 · 视图显示开关：路径格位框 " + (showCoords ? "开" : "关") +
		" / 开局算子图层 " + (showPieces ? "开" : "关") +
		" / 地名与状态标注 " + (showLabels ? "开" : "关")
}
/* 0.7.6 图标按钮：内容与 id / disabled / class 解耦，title + aria-label 保留功能说明。
 * src 用模块内相对路径，随部署包一起发出，不引用平台 /images/。 */
function iconButton(b, icon, tip) {
	b.innerHTML = ""
	const im = el("img")
	im.src = "art/fj/icons/" + icon + ".svg"
	im.alt = ""
	im.draggable = false
	b.appendChild(im)
	b.title = tip
	b.setAttribute("aria-label", tip)
}
/* 0.7.8：文档项注入平台齿轮菜单。菜单是平台在 DOMContentLoaded 建好的
 * <details><menu>…，模块只 append 自己的 li（带 li.title 分组标题），
 * 不新增 <details>、不改平台 close_toolbar_menus 的绑定。 */
function buildDocMenu() {
	const menu = document.querySelector("#toolbar details menu")
	if (!menu) return
	let head = $("fjmenuHead")
	if (!head) {
		head = document.createElement("li")
		head.id = "fjmenuHead"
		head.className = "title"
		head.textContent = "第一次吉哈德 · 说明"
		menu.appendChild(head)
	}
	DOC_MENU_ITEMS.forEach(function (it, i) {
		const id = "fjmenuDoc" + i
		if ($(id)) return
		const li = document.createElement("li")
		li.id = id
		li.textContent = it[0]
		li.addEventListener("click", function (e) {
			e.stopPropagation()
			const det = li.parentNode && li.parentNode.parentNode
			if (det && det.tagName === "DETAILS") det.removeAttribute("open")
			it[1]()
		})
		menu.appendChild(li)
	})
	/* 会话 3：共享版图文字提示开关（默认关；热区实测后回填 SOS_TIP.ZONES） */
	if (window.SOS_TIP) window.SOS_TIP.installMenu()
}
function removeDocMenu() {
	;["fjmenuHead", "fjmenuDoc0", "fjmenuDoc1", "fjmenuDoc2", "fjmenuDoc3", "fjmenuDoc4"].forEach(function (id) {
		const n = $(id)
		if (n && n.parentNode) n.parentNode.removeChild(n)
	})
}
/* 0.7.8：「下一阶段 ▶」回到第二行平台原生位置；文字 / class / 事件绑定全部保持原样 */
function restoreNextPhase() {
	const np = $("nextphase"), sb = $("stagebar")
	if (!np || !sb) return
	if (np.parentNode === sb && !np.dataset.tb && np.textContent) return
	np.removeAttribute("data-tb")
	np.innerHTML = "下一阶段"
	np.title = ""
	if (np.parentNode !== sb) sb.appendChild(np)
}
/* 0.7.15（G 批 / 反馈#9）：「↩ 撤销」放到「下一阶段」旁边（#stagebar），
 * 功能下拉里的旧入口删除（用户裁决「换地方了就删掉」）。置灰由 renderButtons 按 a.undo 刷。 */
function ensureStagebarUndo() {
	const np = $("nextphase"), sb = $("stagebar")
	if (!np || !sb) return
	let ub = $("fjundo")
	if (!ub) {
		ub = el("button")
		ub.type = "button"
		ub.id = "fjundo"
		ub.innerHTML = "撤销"
		ub.addEventListener("click", function (e) { e.stopPropagation(); if (!ub.disabled) send_action("undo") })
	}
	if (ub.parentNode !== sb || np.nextElementSibling !== ub) np.after(ub)
}
function buildToolbarRow() {
	const tb = $("toolbar")
	if (!tb) return
	/* 0.7.8 起不再有 #fjtoolrow 包裹层：只 1 枚「功能」按钮，接在放大镜右边 */
	const old = $("fjtoolrow")
	if (old && old.parentNode) old.parentNode.removeChild(old)
	TOOL_BUTTONS.forEach(function (it) {
		let b = $(it.id)
		if (!b) {
			b = el("button")
			b.type = "button"
			b.id = it.id
			b.dataset.tb = it.group || it.act
			iconButton(b, it.icon, it.tip)
			b.addEventListener("click", function (ev) {
				ev.stopPropagation()
				if (it.group) toggleToolMenu(it.group, ev)
				else if (it.act === "card") { hideToolMenu(); openCard() }
			})
		}
		/* 0.7.12：按用户要求放回平台放大镜右边（0.7.11/T4 的「挂 #topbar 最右」是未经
		 *   看图定稿的推荐方案，且 #topbar 会在 bind() 里被 innerHTML="" 清空 → 按钮会消失，
		 *   只能靠 on_update 的补挂兜底，属于结构错误。这里恢复 0.7.8 口径。 */
		const anchor = it.after ? $(it.after) : null
		const zoom = $("zoom_button")
		if (anchor && anchor.parentNode === tb) {
			/* 「当前事件卡」紧跟在「功能」右边；同页切回 FJ 时也要校正位置 */
			if (anchor.nextElementSibling !== b) anchor.after(b)
		} else if (zoom && zoom.parentNode === tb) {
			if (b.previousElementSibling !== zoom) zoom.after(b)
		} else if (b.parentNode !== tb) {
			tb.appendChild(b)
		}
	})
	buildDocMenu()
	restoreNextPhase()
	ensureStagebarUndo()
	syncToolbarChecks()
}
/* 0.7.5：窄屏抽屉与常驻排「版图行动」共用同一入口，不再单独浮一个 ⚔ 按钮 */
function toggleActionDrawer() {
	const box = $("fjactiondrawer")
	if (!box) return
	box.hidden = !box.hidden
}
function setSel(pid, pieceId, ev) {
	hidePopup()
	if (sel && sel.pieceId === pieceId && sel.pid === pid) { clearSel(); return }
	const pc = pieceById[pieceId] || null
	/* 0.8.2（用户反馈）：没有任何可用动作的算子「别让点了」——点击静默，不再弹
	 * 「此刻没有可用动作」面板。手机（isNarrow）/ 回放下 canPopup() 为 false，
	 * 保持原行为（选中环 + 抽屉不受影响）。 */
	if (ev && canPopup() && !hasAnyAct(pc, pid)) return
	sel = { pid: pid, pieceId: pieceId }
	selPath = pid
	render(V())
	/* 0.7.13（T5）：zone 型算子（背水一战 / 圣像 / 统治者）没有路径归属，但有专属动作，
	 * 同样弹就地菜单；没有专属动作的 zone 算子则给「此刻无可用动作」，不编造路径。 */
	if (ev) showPopup(ev, pid, pieceId)
}
function clearSel() {
	sel = null
	selPath = null
	hidePopup()
	if (V()) render(V())
}
function markPiece(n, pc) {
	n.dataset.piece = "1"
	n.dataset.pieceId = pc.id || (pc.name + "@" + pc.x + "," + pc.y)
	/* 0.7.13（T5）：点算子要反查专属动作与当前状态，按 pieceId 留一份引用。
	 * 状态层重画时传的是「按新位置克隆的算子」，同 id 覆盖，保持最新坐标。 */
	pieceById[n.dataset.pieceId] = pc
	/* 0.7.6：zone 型算子的 (x,y) 是 VASSAL 落点（麦加盒 / 技能轨 / 各状态盒），
	 * 不在路径土地格上；piecePathOf 会把它们误映射到最近路径格，导致就地菜单误弹。
	 * 0.8.2：军队算子优先按名字对到当前激活军队所在路径（armyPathOf），最近邻只做兜底。 */
	const pid = (pc.loc && pc.loc.type === "zone") ? null : (armyPathOf(pc) || piecePathOf(pc))
	if (pid) n.dataset.pathId = pid
	if (pc.loc && pc.loc.type === "zone") n.dataset.zone = "1"
	if (sel && sel.pieceId === n.dataset.pieceId) n.classList.add("sel")
	return n
}
/* 0.7.12（批次 D / T3，用户裁决 #4「tooltip 删坐标」）：算子悬停只讲
 * 「名称 · 类别 · 规则功能 · 当前状态」，坐标与抽取口径全部收进「开局布阵」弹窗
 * 的开发备注折叠区。规则功能逐条取自规则书原文（条款号一并给出），不写推测。
 * 无对应类别时只给名称与类型，宁缺不编。 */
const PIECE_HELP = [
	[/^Castle 4$/, "大城堡（ii）", "强面 4 / 弱面 3。退入城堡吸 4；强翻弱再吸 4；弃城撤退再吸 3（军队受诅）[7.4.3.1]"],
	[/^Castle 3$/, "小城堡（i）", "正面＝拜占庭小城堡，反面＝波斯小城堡（用户 2026-11-29 确认）。只有弱面 3：退入城堡吸 3；弃城撤退再吸 3（军队受诅）[7.4.3.1]；小城堡不可升级，大城堡摧毁后 4 AP 重建虚弱面 [8.7.1]/[8.7.2]"],
	[/Capital$/, "首都", "强面吸 1、移除首都吸 2；无首都即不能储蓄 AP [7.4.2][6.3.2]"],
	[/^(Byzantine Emperor|Persian Shah)$/, "统治者标记", "技能值决定每回合 AP 上限与统治上限 [6.3.1]；进阶休战期间翻至 TRUCE 面 [22.1]"],
	[/^(West AP|East AP)$/, "行动力标记", "该战区当前可用 AP；随统治者技能值与贸易、事件增减 [6.3]"],
	[/^Islam$/, "伊斯兰标记", "持标记的土地及标记与麦加之间的「坚定穆斯林」土地均视为已皈依 [10.3][10.5]；中断面在伊斯兰恢复步骤翻回，例外见 [14.4]；终局按该格棕圈数字计结果点 [5.2]A"],
	[/^Icons$/, "圣像", "拜占庭神佑 [14.4]，可由玩家移动 [14.7]；背面是军区：防守含军区的土地时入侵 −1 命中 [12.4]"],
	[/Last Stand$/, "背水一战棋子", "每帝国 1 枚，一次性兑现：技能轨 +2 AP，或统治者技能 +1 [8.14]"],
	[/^Muslim Navy$/, "穆斯林海军标记", "进阶 [21.1]：与希腊舰队争夺海权"],
	[/^Greek Fleet$/, "希腊舰队", "海军战 [8.5.1]、沿海袭扰 [8.5.2] 的投入条件；属神佑，用后进「神佑已用」盒 [14.4]"],
	[/^Persian Immortals$/, "波斯永生军", "骑兵袭扰 [8.6] 的投入条件；属神佑，用后进「神佑已用」盒 [14.4]"],
	[/^Refugees/, "难民标记", "进阶 [19.0]：产生后按流向落格，影响计分与路径"],
	[/^Syrians$/, "叙利亚人标记", "进阶 [17.1]：强度由克尔白数决定（[17.2]），大马士革皈依后激活"],
	[/^Mujahideen$/, "穆贾希丁标记", "进阶 [17.5]：放在路径上时加克尔白数命中，用过即 −1"],
	[/^Damascus$/, "大马士革标记", "进阶 [21.2]：大马士革皈依后翻「伊斯兰首都」面"],
	[/^Ka'aba Marker$/, "克尔白标记", "进阶 [17.2]：数 2–8，决定叙利亚人强度与穆贾希丁加成"],
	[/^No Sharia Law$/, "无伊斯兰法标记", "进阶 [18.0]：未打出伊斯兰法前，伊斯兰之家阶段不执行"],
	[/^Byzantine Religion$/, "拜占庭宗教标记", "进阶 [20.0]：东正教 / 单一性论 / 天主教 / 分裂，影响统治者更替与命中 [11.2]"],
	[/^Mecca$/, "麦加标记", "阿拉伯势力的出发格；强弱面见 [7.2.1]"],
	[/^(Bulgars|Cyprus|Tibet|Socotra)$/, "小国标记", "轨道位置给对应路径 +1 / 0 / −1 命中 [13.1]"],
	[/Army$|驻军|军队/, "军队", "强 / 弱两面；溃散（虚弱面 + 溃散标记）不能攻击、可整备，带「受诅」两面都不能 [7.3][7.6][8.4]"],
]
function pieceHelpOf(pc) {
	for (let i = 0; i < PIECE_HELP.length; i++) {
		if (PIECE_HELP[i][0].test(pc.name)) return { cat: PIECE_HELP[i][1], text: PIECE_HELP[i][2] }
	}
	return null
}
/* 当前状态只写能从 view 里客观读到的值；读不到就不写，不拿静态猜。 */
function pieceStateOf(pc, v) {
	if (!v) return ""
	const loc = pc.loc || {}
	if (/^(West AP|East AP)$/.test(pc.name)) {
		const side = pc.name === "West AP" ? "west" : "east"
		return v.ap && v.ap[side] != null ? "当前 " + v.ap[side] + " AP" : ""
	}
	if (/^(Byzantine Emperor|Persian Shah)$/.test(pc.name)) {
		const side = pc.name === "Byzantine Emperor" ? "west" : "east"
		const r = (v.rulers && v.rulers[side] != null) ? "当前技能值 " + v.rulers[side] : ""
		if (v.adv && v.adv.truce && v.adv.truce[side]) {
			return (r ? r + " · " : "") +
				"休战中（已翻 TRUCE 面）：只获 1 AP、忽略阿拉伯命中，不得攻击；撕毁休战见 [22.4]"
		}
		return r
	}
	if (loc.type !== "space") return ""
	const p = (v.paths || []).filter(function (x) { return x.id === loc.path })[0]
	if (!p) return ""
	if (/Army$/.test(pc.name) && p.army && p.army.space === loc.index && p.army.value != null) {
		return "当前 " + p.army.strength + " · 值 " + p.army.value + " · 第 " + p.army.space + " 格" +
			(p.army.inside ? " · 城堡内（被围）" : "") +
			(p.army.cursed ? " · 受诅（不能攻击 / 整备）" : "")
	}
	const st = (p.structures || []).filter(function (x) {
		return x.space === loc.index && (x.kind === "castle" || x.kind === "capital")
	})[0]
	if (st && /^Castle|Capital$/.test(pc.name)) {
		if (st.alive === false) return "已被摧毁（从版图移除）"
		return "当前" + (st.weak ? "弱面（已受损）" : "强面") + " · 值 " + st.value
	}
	return ""
}
function pieceTip(pc, extra) {
	const h = pieceHelpOf(pc)
	const v = V()
	const head = (pc.nameZh ? pc.nameZh + "（" + pc.name + "）" : pc.name) +
		(h ? " · " + h.cat : (pc.kind === "unit" ? " · 军队" : " · 标记"))
	const st = pieceStateOf(pc, v)
	return head + "\n" + (h ? h.text : "") + (st ? "\n" + st : "") + (extra || "")
}
/* 地图按钮避让：按钮用 scale(1/s) 保持屏幕尺寸恒定，故在 #map 坐标下的「等效尺寸」
 * 必须按 1/s 放大才能正确判重叠。每次缩放比变化由 syncCoordBadges 重跑。
 * 禁放矩形 = 38+54 枚开局算子的落点 + 两个印刷框（Socotra / Units Out Of Play）。
 * 0.7.13 起地图上只剩 5 个位置胶囊（4 条贸易 + 大马士革），避让计算照旧保留。
 * 平移纯属 UI 避让，不是官方印刷位置；偏移量记入 dataset.offset 供核验。 */
function resolveOverlaps(box, s) {
	if (!box || !s || s <= 0) return
	const k = Math.min(10, 1 / s)
	const nodes = Array.prototype.slice.call(box.querySelectorAll(".fj-anchor"))
	const blocked = []
	PIECES.concat(PIECES_ADV_ALL).forEach(function (pc) {
		const c = toMap(pc.x, pc.y), r = PIECE_PX * SCALE / 2
		blocked.push({ x0: c[0] - r, y0: c[1] - r, x1: c[0] + r, y1: c[1] + r })
	})
	;["Socotra", "Units Out Of Play"].forEach(function (name) {
		;(D.ZONES || []).forEach(function (z) {
			if (z.name !== name || !z.bbox) return
			const b = z.bbox
			const a = toMap(b.xmin, b.ymin), c = toMap(b.xmax, b.ymax)
			blocked.push({ x0: a[0], y0: a[1], x1: c[0], y1: c[1] })
		})
	})
	const hit = function (r, list) {
		for (let i = 0; i < list.length; i++) {
			const q = list[i]
			if (r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0) return true
		}
		return false
	}
	const placed = []
	nodes.forEach(function (n) {
		const bx = Number(n.dataset.baseX), by = Number(n.dataset.baseY)
		const w = parseFloat(n.style.width), h = parseFloat(n.style.height)
		const ew = w * k, eh = h * k
		const cands = [[0, 0]]
		for (let t = 1; t <= 6; t++) {
			cands.push([0, t * (eh + 8)], [0, -t * (eh + 8)],
				[t * (ew + 8), 0], [-t * (ew + 8), 0])
		}
		let pick = cands[0]
		for (let i = 0; i < cands.length; i++) {
			const x = bx + cands[i][0], y = by + cands[i][1]
			const r = { x0: x - (ew - w) / 2, y0: y - (eh - h) / 2,
				x1: x + w + (ew - w) / 2, y1: y + h + (eh - h) / 2 }
			if (!hit(r, blocked) && !hit(r, placed)) { pick = cands[i]; placed.push(r); break }
		}
		n.style.left = (bx + pick[0]) + "px"
		n.style.top = (by + pick[1]) + "px"
		n.dataset.offset = pick[0] + "," + pick[1] + "@s" + s.toFixed(3)
	})
}

/* 0.7.5：齿轮菜单只保留平台注入项（回到首页 / 笔记 / 观战发言等），
 * 模块功能全部收进左上角常驻排；视图开关的 ✓ 改由 syncToolbarChecks 刷新。
 * 18 个会改状态的游戏行动仍在版图（见 buildActions），菜单里不出现。 */
function buildMenu() {
	syncToolbarChecks()
}
function toggleView(which) {
	if (which === "coords") showCoords = !showCoords
	else if (which === "pieces") showPieces = !showPieces
	else if (which === "labels") showLabels = !showLabels
	render(V())
}
function syncViewChecks() {
	const menu = document.querySelector("#toolbar details menu")
	if (!menu) return
	const state = { "fj-v-coords": showCoords, "fj-v-pieces": showPieces, "fj-v-labels": showLabels }
	Object.keys(state).forEach(function (act) {
		const li = menu.querySelector('[data-act="' + act + '"]')
		if (li) li.className = "menu_item " + (state[act] ? "checked" : "unchecked")
	})
}

/* ---------------- 0.7.4 版图行动层 ----------------
 * 18 个低频游戏行动从齿轮菜单移到版图。坐标只取 fj-data.js 的客观字段，不臆造：
 *   · PATHS[].spaces[].center —— D-07 格心；coordStatus=estimated 的一律标「推定」。
 *   · ZONES[].bbox 中心 —— VASSAL Zone 客观 bbox；印刷对应未逐项核图，标「待核」。
 *   · 贸易路线端点取 D.RULES.advanced.tradeRoutes 的 [路径, 格序]，锚点 = 两端格心
 *     连线中点（UI 布局，不冒充官方印刷的路线中点坐标）。
 *   · 背水一战 / 代币 / 巡幸 / 斯拉夫人 / 圣像 / 撕毁休战共 8 项没有任何印刷位置
 *     数据，集中到 Units Out Of Play 印刷空白区的小面板，标题与 title 明写「位置待核」。
 * 按钮尺寸按「屏幕像素」写，再用 1/缩放 反向变换（见 syncCoordBadges），
 * 因此版图缩到 1/3 时文字仍是 11px，不会像 0.7.0 的内嵌表格那样糊掉。 */
function spaceAnchor(path, idx) {
	const p = (D.PATHS || []).filter(function (x) { return x.id === path })[0]
	const s = p && (p.spaces || []).filter(function (x) { return x.index === idx })[0]
	if (!s || !s.center) return null
	return {
		xy: s.center.slice(), est: s.coordStatus === "estimated",
		src: p.zh + " 第 " + idx + " 格「" + (s.zh || s.en || "") + "」" +
			(s.coordStatus === "estimated" ? "（推定坐标）" : "（已锚定坐标）"),
	}
}
function routeAnchor(r) {
	const a = spaceAnchor(r.from[0], r.from[1]), b = spaceAnchor(r.to[0], r.to[1])
	if (!a || !b) return null
	return {
		xy: [(a.xy[0] + b.xy[0]) / 2, (a.xy[1] + b.xy[1]) / 2],
		est: a.est || b.est,
		src: "贸易路线「" + r.zh + "」两端格心连线中点：" + a.src + " ↔ " + b.src,
	}
}
/* 贸易路线端点路径 → AP 池（进阶口径，与 fj-rules poolOf 一致：AFRICA/CAUCASUS 自成一池，
 * GREEK/MED→西，其余→东）。用于按钮标签显式写出「源池→目标池」，解决方向难辨。 */
function routePool(pathId) {
	if (pathId === "AFRICA" || pathId === "CAUCASUS") return pathId
	if (pathId === "GREEK" || pathId === "MED") return "west"
	return "east"
}
function poolZh(k) { return ({ west: "西", east: "东", AFRICA: "非洲", CAUCASUS: "高加索" })[k] || k }
/* 0.7.9（批次 A / T8）：贸易额度说明。状态来自 view.adv.trade（{id,zh,open,limit,used}），
 * 索科特拉额度上限随小国轨道变化（minors.SOCOTRA>=0 → 实际不限；<0 → 上限 1）。
 * 仅做呈现，不改动规则数值，禁用原因与平台 send_action 二次校验同源。 */
function minorSocotra() {
	/* 注意：view.minors 在顶层（不在 v.adv 内），与 fj-rules.js L2821 一致 */
	const v = V(); return (v && v.minors) ? v.minors.SOCOTRA : 0
}
function advTradeRoute(id) {
	const v = V()
	if (!v || !v.adv || !v.adv.trade) return null
	return (v.adv.trade.filter(function (t) { return t.id === id })[0]) || null
}
/* 额度状态后缀（不含「额度：」前缀，便于面板/抽屉复用） */
function tradeStatusInner(route) {
	if (!route) return "—"
	if (!route.open) return "未开放（两端须玩家控制或为中立）[21.4.1]"
	if (route.limit == null) return route.zh + " · 不限"
	if (route.limit === "socotra") {
		const cap = (minorSocotra() < 0) ? 1 : 99
		const left = Math.max(0, cap - (route.used || 0))
		return route.zh + " · 剩余 " + (cap >= 99 ? "不限" : left) + "（随小国轨道变化）"
	}
	return route.zh + " · 本回合 1 次（" + (route.used ? "已用" : "未用") + "）"
}
/* 按钮置灰原因（仅当确实禁用时拼接进 title）。4 条贸易路线源端均为核心路径
 * （GREEK/CAUCASUS/AFRICA），非蛮族路径，故 [21.4.2] 对本局不会触发。 */
function tradeDisableReason(route) {
	if (!route) return ""
	if (!route.open) return "（路线未开放：两端须玩家控制或为中立 [21.4.1]）"
	if (route.limit === "socotra") {
		const cap = (minorSocotra() < 0) ? 1 : 99
		if ((route.used || 0) >= cap) return "（索科特拉额度已用完 [21.4.3.2]）"
		return ""
	}
	if (route.limit === 1 && route.used) return "（本回合额度已用完 [21.4.3.4]）"
	return ""
}
const TRADE_ROUTE_IDS = ["PONTUS", "SILK", "NILE", "SOCOTRA"]
/* 每条贸易路线两个方向 = 两个按钮，共用一个锚点，避免两枚按钮叠在同一点。
 * 标签直接写出 AP 流动方向（源池→目标池），一眼可辨「向哪边转」。 */
const ACTION_CLUSTERS = (function () {
	const list = []
	const routes = (D.RULES && D.RULES.advanced && D.RULES.advanced.tradeRoutes) || []
	routes.forEach(function (r) {
		const srcPool = routePool(r.from[0]), dstPool = routePool(r.to[0])
		const buttons = [
			{ act: "fj-trade-" + r.id + "-f", label: poolZh(srcPool) + "→" + poolZh(dstPool), verb: "trade", arg: r.id + ":fwd",
				full: "贸易·" + r.zh + "：" + poolZh(srcPool) + " AP 调拨至 " + poolZh(dstPool) + " 1 AP [21.4]（" + (r.note || "") + "）" },
			{ act: "fj-trade-" + r.id + "-r", label: poolZh(dstPool) + "→" + poolZh(srcPool), verb: "trade", arg: r.id + ":rev",
				full: "贸易·" + r.zh + "：" + poolZh(dstPool) + " AP 调拨至 " + poolZh(srcPool) + " 1 AP [21.4]（" + (r.note || "") + "）" },
		]
		/* 0.7.5：0.7.4 的「贸易·索科特拉」簇与「索科特拉」单点簇实测重叠 68×9px，
		 * 且两者语义邻近 —— 合并为同一 .fj-anchor 内的两行，几何上彻底无交集。
		 * 不新增任何坐标，仍用贸易路线两端格心连线中点（UI 布局，不冒充官方印刷）。 */
		if (r.id === "SOCOTRA") buttons.push({
			act: "fj-socotra", label: "海军战 6+", verb: "socotra",
			full: "索科特拉海军战（1 东 AP，6+ 右移）[8.11]；与贸易路线合并显示，避免按钮互压",
		})
		list.push({
			kind: buttons.length > 2 ? "route-merged" : "route", advOnly: true,
			routeId: r.id,
			title: "贸易 · " + r.zh + (r.id === "SOCOTRA" ? " / 索科特拉" : ""),
			anchor: routeAnchor(r), buttons: buttons,
		})
	})
	const greekDamascus = spaceAnchor("GREEK", 1)
	list.push({
		kind: "single", advOnly: true, title: "基督教大马士革", anchor: greekDamascus,
		anchorSrc: greekDamascus ? "greenFrames 明列 GREEK 第 1 格 = Damascus；" + greekDamascus.src : "",
		buttons: [{ act: "fj-damascus", label: "领 2 紫代币", verb: "damascus",
			full: "基督教大马士革：领 2 枚紫代币 [21.2]" }],
	})
	/* 0.7.13（E 批 / T5，用户 2026-11-09 裁决）：不再借用 Units Out Of Play 印刷空白区摆伪锚点。
	 * 8 项「其他行动」的去处：
	 *   · 6 项有版图载体（背水 ×2 / 皇帝巡幸 / 圣像 / 撕毁休战 ×2）→ 挂到对应算子，见 PIECE_ACTS；
	 *   · 2 项无载体（花 AP 代币 / 斯拉夫人）→ 行动条固定按钮，见 EXTRA_ACTS。
	 * 地图簇因此只剩 4 条贸易（索科特拉合并）+ 1 个大马士革 = 5 簇。 */
	return list
})()
/* 行动条「当前可用」组：按固定顺序建静态节点，每帧只切 hidden / disabled（不随阶段增减，
 * 避免按钮左右漂移）。可用性全部来自 view.actions，与规则层同源。 */
const EXTRA_ACTS = [
	{ act: "fj-laststand-w", label: "背水·拜", verb: "last_stand", arg: "west",
		full: "背水一战 · 拜占庭（+2 AP / 统治者 +1）[8.14]" },
	{ act: "fj-laststand-e", label: "背水·波", verb: "last_stand", arg: "east",
		full: "背水一战 · 波斯（+2 AP / 统治者 +1）[8.14]" },
	{ act: "fj-visit", label: "皇帝巡幸", verb: "imperial_visit",
		full: "皇帝「巡幸」[IMPERIAL 'VISIT']" },
	{ act: "fj-icon", label: "圣像", verb: "icon",
		full: "圣像 / 军区 放置 [14.7]（圣像属基础局神佑；背面军区只在 [2.1.6.2] 君士坦丁堡陷落或卡 #40 圣像破坏时产生 [12.4]）" },
	{ act: "fj-build-capital", label: "建/修首都", verb: "build", arg: "capital",
		full: "建造或修复首都 [8.8]：2 AP。仅首都摧毁后重建、或修复虚弱面；地点限制见规则书 [8.8.2]/[8.8.3]" },
	{ act: "fj-build-castle", label: "建/修城堡", verb: "build", arg: "castle",
		full: "建造或修复城堡 [8.7]：4 AP。一土地一城堡、统治者技能 ≥5、大城堡只建拜占庭控制土地" },
	{ act: "fj-elephant", label: "买象", verb: "buy_elephant",
		full: "从印度买象：花 1 东 AP，波斯永生军翻回 +2「象」面 [8.12]" },
	{ act: "fj-breaktruce-w", label: "破休战·拜", verb: "break_truce", arg: "west",
		full: "撕毁拜占庭休战（克尔白 +1）[22.4]" },
	{ act: "fj-breaktruce-e", label: "破休战·波", verb: "break_truce", arg: "east",
		full: "撕毁波斯休战（克尔白 +1）[22.4]" },
	{ act: "fj-token", label: "花 AP 代币", verb: "token", pick: pickToken,
		full: "花 1 枚奖励 AP 代币 [8.15]（版图无对应算子，故放行动条）" },
	{ act: "fj-sclav", label: "斯拉夫人", verb: "sclaviniae",
		full: "斯拉夫人 [SCLAVINIAE]（事件卡带来的一次性能力，版图无对应算子）" },
]
function actionButton(it) {
	const b = el("button", "fj-act", esc(it.label))
	b.type = "button"
	b.dataset.act = it.act
	b.title = it.full
	b.addEventListener("click", function (ev) {
		ev.stopPropagation()
		if (b.disabled) return
		hidePopup()
		const pick = it.pick ? it.pick : (it.arg == null ? null : function () { return it.arg })
		menuSend(it.verb, pick)
	})
	return b
}
function clusterLabel(def, idx) {
	if (def.kind === "route-merged") return "贸索"
	if (def.kind === "single") return "大马"
	return "贸" + (idx + 1)
}
function buildActions() {
	const box = $("fjactions")
	if (!box || box.dataset.built) return
	box.dataset.built = "1"
	ACTION_CLUSTERS.forEach(function (def, idx) {
		const an = def.anchor
		if (!an) return
		/* 0.7.5：整幅版图缩到桌面默认比例时，恒定屏幕尺寸的 132×46 面板必然
		 * 互压并盖住算子/印刷文字（0.7.4 实测 5 类遮挡）。改为 34×34 的「位置胶囊」：
		 * 仍锚在客观坐标上、仍是版图上的按钮，但不占版面；点击弹出该处的动作面板
		 * （脱离 #map，不受缩放影响），与「选中算子→弹出选项」同思路。 */
		const w = 34, h = 34
		const xy = toMap(an.xy[0], an.xy[1])
		const node = el("div", "fj-anchor")
		node.dataset.kind = def.kind
		node.dataset.advOnly = def.advOnly ? "1" : "0"
		node.dataset.cluster = String(idx)
		node.dataset.baseX = String(xy[0] - w / 2)
		node.dataset.baseY = String(xy[1] - h / 2)
		node.style.width = w + "px"
		node.style.height = h + "px"
		node.style.left = (xy[0] - w / 2) + "px"
		node.style.top = (xy[1] - h / 2) + "px"
		/* 0.7.12（T3）：胶囊与面板只写「该处有什么行动」，位置来源（印刷格/Zone bbox/
		 * 绿框坐标等抽取口径）属开发备注，移入「开局布阵」的开发备注折叠区。 */
		node.title = def.title + " · " + def.buttons.length + " 项行动\n点击展开该处的可用行动"
		const cap = el("button", "fj-anchor-cap", clusterLabel(def, idx))
		cap.type = "button"
		cap.title = node.title
		cap.addEventListener("click", function (e) { e.stopPropagation(); openClusterPanel(idx) })
		node.appendChild(cap)
		box.appendChild(node)
	})
	buildClusterPanel()
	buildActionDrawer()
	syncCoordBadges()
}
/* 通用簇面板：点版图上的位置胶囊后，把该簇的动作列在脱离 #map 的固定面板里。
 * 不占版图、不盖印刷内容；「位置待核」与推定坐标口径原样保留，绝不编坐标。 */
function buildClusterPanel() {
	if ($("fjclusterpanel")) return
	const box = el("div", "fj-other-panel")
	box.id = "fjclusterpanel"
	box.hidden = true
	const head = el("div", "fj-other-h")
	head.appendChild(el("b", "", ""))
	const close = el("button", "ghost", "收起")
	close.type = "button"
	close.addEventListener("click", function (e) { e.stopPropagation(); box.hidden = true })
	head.appendChild(close)
	box.appendChild(head)
	box.appendChild(el("div", "fj-cluster-note", ""))
	box.appendChild(el("div", "fj-other-b", ""))
	document.body.appendChild(box)
}
function openClusterPanel(idx) {
	const def = ACTION_CLUSTERS[idx], box = $("fjclusterpanel")
	if (!def || !box) return
	hidePopup()
	hideSpaceTip()
	box.dataset.cluster = String(idx)
	box.querySelector(".fj-other-h b").textContent = def.title
	box.querySelector(".fj-cluster-note").textContent = "共 " + def.buttons.length + " 项行动"
	/* 0.7.9（T8）：贸易路线簇顶部加额度说明与状态后缀 */
	if (def.routeId) {
		const rt = advTradeRoute(def.routeId), note = box.querySelector(".fj-cluster-note")
		if (note && rt) {
			note.textContent += "　·　每点 1 AP 由源池转目标池；索科特拉额度随小国轨道变化"
			note.textContent += "　·　额度：" + tradeStatusInner(rt)
		}
	}
	const row = box.querySelector(".fj-other-b")
	row.innerHTML = ""
	def.buttons.forEach(function (it) { row.appendChild(actionButton(it)) })
	box.hidden = false
	const v = V()
	if (v) syncMenu(v, A())
}
/* 手机端降级：版图缩到整幅时，恒定屏幕尺寸的锚定按钮会盖住算子，
 * 故 ≤820px 由 CSS 隐藏 #fjactions，改用屏幕固定的「版图行动」抽屉。
 * 按钮复用同一批 act，syncMenu() 会同时给两处按钮置灰；分组与桌面锚点一一对应。 */
function buildActionDrawer() {
	if ($("fjactiondrawer")) return
	/* 0.7.5：不再单独浮「⚔ 版图行动」按钮，常驻排「版图行动」是唯一入口（toggleActionDrawer） */
	const box = el("div", "fj-action-drawer")
	box.id = "fjactiondrawer"
	box.hidden = true
	const head = el("div", "fj-drawer-h")
	head.appendChild(el("b", "", "版图行动 · 按位置分组"))
	const close = el("button", "ghost", "收起")
	close.type = "button"
	close.addEventListener("click", function () { box.hidden = true })
	head.appendChild(close)
	box.appendChild(head)
	const body = el("div", "fj-drawer-body")
	ACTION_CLUSTERS.forEach(function (def) {
		const sec = el("div", "fj-drawer-sec")
		sec.dataset.advOnly = def.advOnly ? "1" : "0"
		if (def.routeId) sec.dataset.route = def.routeId
		sec.appendChild(el("div", "fj-drawer-t", esc(def.title)))
		const row = el("div", "fj-drawer-row")
		def.buttons.forEach(function (it) { row.appendChild(actionButton(it)) })
		sec.appendChild(row)
		body.appendChild(sec)
	})
	box.appendChild(body)
	document.body.appendChild(box)
}
function renderActions(v) {
	const adv = !!v.adv
	const box = $("fjactions")
	if (box) Array.prototype.forEach.call(box.children, function (n) {
		n.style.display = (n.dataset.advOnly === "1" && !adv) ? "none" : ""
	})
	const drawer = $("fjactiondrawer")
	if (drawer) Array.prototype.forEach.call(drawer.querySelectorAll(".fj-drawer-sec"), function (n) {
		n.style.display = (n.dataset.advOnly === "1" && !adv) ? "none" : ""
	})
}

/* 0.4.3（D-17 E-1/E-2）：可点的路径范围与规则层同源，避免前端给出规则层会拒绝的按钮 */
const NAVAL_PATHS = ["GREEK", "MED"]
const RAID_PATHS = ["INDIA", "PARTHIAN"]
const APPEASE_MINORS = ["BULGARS", "TIBET"]
/* 0.7.14（F 批）：界面一律用小国中文名（与规则层 MINOR_ZH 同源，前端独立一份避免 require 规则层） */
const MINOR_ZH_UI = { BULGARS: "保加利亚", CYPRUS: "塞浦路斯", TIBET: "吐蕃", SOCOTRA: "索科特拉" }
/* [8.1] 放弃 AP 菜单用：AP 池 → 中文（与规则层 poolZH 同口径） */
const POOL_ZH_UI = { west: "西", east: "东", AFRICA: "非洲", CAUCASUS: "高加索" }

/* ---------------- 绑定（一次性，按钮固定不随阶段增减） ---------------- */
function bind() {
	if (bound) return
	bound = true
	const np = $("nextphase")
	if (np && !np.dataset.fjBound) {
		np.dataset.fjBound = "1"
		np.addEventListener("click", function () {
			if (np.disabled) return
			/* 2026-11-18：推进阶段先收起事件/行动弹窗（用户反馈）；待决 #pending 不动。 */
			const infoBox = $("infoview")
			if (infoBox && !infoBox.hidden) infoBox.hidden = true
			send_action("next_phase")
		})
	}
	const top = $("topbar")
	if (top) {
		/* 0.7.5：「▦ 局面 / ↩ 撤销」已迁到左上角常驻排，这里不再生成重复入口 */
		top.innerHTML = ""
	}
	/* 0.7.14（F 批）：顶栏「当前卡」可点开事件卡弹窗。
	 * renderInfo 每帧重建 innerHTML，绑定必须挂在容器上（委托），不能挂在节点上。 */
	const ib = $("infobar")
	if (ib && !ib.dataset.fjCardBound) {
		ib.dataset.fjCardBound = "1"
		ib.addEventListener("click", function (e) {
			const t = e.target && e.target.closest ? e.target.closest("[data-fj-card]") : null
			if (t) { e.stopPropagation(); openCard(); return }
			const d = e.target && e.target.closest ? e.target.closest("[data-fj-deck]") : null
			if (d) { e.stopPropagation(); openDeckTable() }
		})
		ib.addEventListener("keydown", function (e) {
			if (e.key !== "Enter" && e.key !== " ") return
			const t = e.target && e.target.closest ? e.target.closest("[data-fj-card]") : null
			if (t) { e.preventDefault(); openCard(); return }
			const d = e.target && e.target.closest ? e.target.closest("[data-fj-deck]") : null
			if (d) { e.preventDefault(); openDeckTable() }
		})
	}
	/* 0.7.5：算子选中 → 就地菜单。用捕获阶段委托，才能绕过堆叠点自身
	 * click 里的 stopPropagation；收拢的堆叠点仍优先展开，不弹菜单。 */
	const pickMap = $("map")
	if (pickMap && !pickMap.dataset.fjPickBound) {
		pickMap.dataset.fjPickBound = "1"
		pickMap.addEventListener("click", function (e) {
			const t = e.target && e.target.closest ? e.target.closest("[data-piece]") : null
			if (!t) return
			if (t.dataset.stack && !t.classList.contains("expanded")) return
			e.stopPropagation()
			setSel(t.dataset.pathId || null, t.dataset.pieceId, e)
		}, true)
	}
	/* 0.7.14（F 批）：格子属性浮层。桌面跟指针移动，触屏在 pointerdown 时显示；
	 * 命中判定按屏幕坐标反算地图坐标找最近格心，不占用格位框的 pointer-events，
	 * 因此不会拦截地图拖动与算子点击。 */
	if (pickMap && !pickMap.dataset.fjSpaceBound) {
		pickMap.dataset.fjSpaceBound = "1"
		let raf = 0, last = null
		const track = function (e) {
			if (e.pointerType === "touch") return
			last = { x: e.clientX, y: e.clientY }
			if (raf) return
			raf = requestAnimationFrame(function () {
				raf = 0
				const hit = spaceAtScreen(last.x, last.y)
				if (hit) showSpaceTip(hit.pid, hit.idx, { clientX: last.x, clientY: last.y })
				else hideSpaceTip()
			})
		}
		pickMap.addEventListener("pointermove", track, { passive: true })
		pickMap.addEventListener("pointerleave", hideSpaceTip)
		pickMap.addEventListener("pointerdown", function (e) {
			if (e.pointerType !== "touch") { hideSpaceTip(); return }
			const hit = spaceAtScreen(e.clientX, e.clientY)
			if (hit) showSpaceTip(hit.pid, hit.idx, { clientX: e.clientX, clientY: e.clientY, touch: true })
			else hideSpaceTip()
		}, { passive: true })
	}
	/* 点空白 / Esc 关闭就地菜单与组面板；动作按钮自身会 stopPropagation，不受影响 */
	if (!window.__fjCloseHook) {
		window.__fjCloseHook = 1
		document.addEventListener("click", function (e) {
			if (e.target && e.target.closest &&
				e.target.closest("#fjpopup,#fjtoolmenu,#fjactiondrawer,#fjclusterpanel")) return
			hidePopup()
			hideToolMenu()
		})
		document.addEventListener("keydown", function (e) {
			if (e.key !== "Escape") return
			hidePopup()
			hideToolMenu()
			const d = $("fjactiondrawer"); if (d) d.hidden = true
			const o = $("fjclusterpanel"); if (o) o.hidden = true
		})
	}
	/* 0.7.0：版图整幅是 3300×2551，平台 pan_zoom 默认把它缩到窗口大小，
	   角标里的 10px 字会被压成 2–3px。这里按「地图当前屏幕宽度 / 设计宽度」反算缩放比，
	   给角标打一个 1/s 的反向 transform，使「推定」二字在任何缩放级别都保持 ~10px 可读；
	   地图尺寸/缩放变化后重算（滚轮、拖动结束、窗口 resize）。 */
	if (!window.__fjCoordHook) {
		window.__fjCoordHook = 1
		const kick = function () { hidePopup(); hideSpaceTip(); scheduleCoordSync() }
		window.addEventListener("resize", kick)
		document.addEventListener("wheel", kick, { passive: true })
		document.addEventListener("keydown", kick, { passive: true })
		document.addEventListener("pointerup", kick, { passive: true })
		document.addEventListener("touchend", kick, { passive: true })
		const map = $("map")
		if (map && window.MutationObserver) {
			new MutationObserver(kick).observe(map, { attributes: true, attributeFilter: ["style"] })
		}
	}
	const bar = $("actionbar")
	if (bar) {
		/* #5：固定宽槽，切换选中算子 / 东西战区时按钮不左右漂移。 */
		bar.classList.add("fj-act-slot")
		bar.innerHTML = ""
		/* 0.7.5：选中信息是固定静态节点，不随阶段增减，避免按钮左右漂移；
		 * 下面 6 个动作按钮同样是静态节点，选中算子只改变它们的 noun 与置灰状态。 */
		const si = el("div", "fj-selinfo")
		si.id = "fjselinfo"
		si.hidden = true
		si.appendChild(el("span", "fj-sel-t", ""))
		const sx = el("button", "ghost", "取消")
		sx.type = "button"
		sx.addEventListener("click", function (e) { e.stopPropagation(); clearSel() })
		si.appendChild(sx)
		bar.appendChild(si)
		const mk = function (id, label, verb, nounFn, title, cost) {
			const b = el("button", "", label)
			b.type = "button"; b.id = id; b.title = title || label
			if (cost) {
				const cs = document.createElement("span")
				cs.className = "sos-cost"; cs.textContent = " " + cost
				b.appendChild(cs)
			}
			b.addEventListener("click", function () {
				if (b.disabled) return
				const n = nounFn ? nounFn() : null
				if (n == null) return
				/* verb 可为函数：同一个按钮按所选路径分派（西=海军战 [8.5.1]，东=骑兵袭扰 [8.6]） */
				const vb = (typeof verb === "function") ? verb(n) : verb
				if (!vb) return
				send_action(vb, n)
			})
			bar.appendChild(b)
			return b
		}
		mk("fjattack", "攻击", "attack", function () { return selPath }, "先在路径轨道上点一条路径，再攻击（[9.0]）")
		mk("fjrefit", "整备", "refit", function () { return selPath }, "花 1 AP 治愈一级（[8.4]）", "1 AP")
		mk("fjnaval", "海军战 / 袭扰", function (p) {
			return RAID_PATHS.indexOf(p) >= 0 ? "raid" : "naval"
		}, function () { return selPath }, "西战区：塞浦路斯海军战（[8.5.1]）；东战区：骑兵袭扰（[8.6]）")
		mk("fjharass", "沿海袭扰", "harass", function () { return selPath }, "投入希腊舰队 + 1 AP，把该路径伊斯兰标记翻「中断」面（[8.5.2]）", "1 AP+希腊舰队")
		APPEASE_MINORS.forEach(function (k) {
			mk("fjap" + k, "安抚 " + (MINOR_ZH_UI[k] || k), "appease", function () { return k }, "花 AP 右移小国轨道（[8.9]/[8.10]）", "— AP")
		})
		/* 0.7.13（E 批 / T5）：无版图载体的低频行动（背水一战 / 巡幸 / 圣像 / 撕毁休战 /
		 * 花 AP 代币 / 斯拉夫人）做成行动条上的静态节点，只在 view.actions 给出该键时显示
		 * （用户 2026-11-09：「可用时加到行动条」）。节点固定、顺序固定，不会左右漂移。 */
		const extra = el("div", "fj-extra-acts")
		extra.id = "fjextra"
		extra.hidden = true            /* 样式见 play.css；不能写内联 display，否则盖掉 [hidden] */
		EXTRA_ACTS.forEach(function (it) {
			/* 用平台原生按钮（不用 .fj-act）——行动条与版图面板是两套视觉，别混 */
			const b = el("button", "", esc(it.label))
			b.type = "button"
			b.dataset.act = it.act
			b.dataset.extra = "1"
			b.title = it.full
			b.hidden = true
			b.addEventListener("click", function (ev) {
				ev.stopPropagation()
				if (b.disabled) return
				hidePopup()
				menuSend(it.verb, it.pick || (it.arg == null ? null : function () { return it.arg }))
			})
			extra.appendChild(b)
		})
		bar.appendChild(extra)
		/* 0.7.4：▦路径 / ◧算子 / ◫格位 / 🏷标注 / ℹ信息 / 🂠当前卡 6 个查看与显示开关
		 * 全部收进齿轮菜单「视图」组（前两项与「当前卡」已在文档组）。
		 * 第二行从此只放会改状态的游戏动作；低频的 18 项动作在版图上（#fjactions）。 */
	}
	bindModals()
}
function bindModals() {
	const pend = $("pending")
	if (pend && !pend.dataset.fjBound) {
		pend.dataset.fjBound = "1"
		pend.addEventListener("click", function (ev) { if (ev.target === pend) pend.hidden = true })
	}
	const over = $("over")
	if (over && !over.dataset.fjBound) {
		over.dataset.fjBound = "1"
		const c = $("overclose"), r = $("overreload")
		if (c) c.addEventListener("click", function () { over.hidden = true })
		if (r) r.addEventListener("click", function () { location.reload() })
	}
	const info = $("infoview")
	if (info && !info.dataset.fjBound) {
		info.dataset.fjBound = "1"
		const c = $("infoclose")
		if (c) c.addEventListener("click", function () { info.hidden = true })
		info.addEventListener("click", function (ev) { if (ev.target === info) info.hidden = true })
	}
}

/* ---------------- 渲染 ---------------- */
/* 0.7.4：顶栏信息带原先塞了十几格（实测 1505px 内容 / 659px 可视，被裁掉一半以上）。
 * 现在只常显 5 格核心值，其余全部数据（含进阶细项）进「局面」完整面板，见 fullKpis()。 */
function renderInfo(v) {
	const box = $("infobar")
	if (!box) return
	const c = v.card
	const ap = v.adv
		? "西" + v.ap.west + " 东" + v.ap.east + " 非" + v.ap.AFRICA + " 高" + v.ap.CAUCASUS
		: "西" + v.ap.west + " 东" + v.ap.east
	box.innerHTML =
		'<span class="kpi turn"><i>回合</i><b>' + v.turn + '</b></span>' +
		'<span class="kpi ap"><i>AP</i><b>' + esc(ap) + '</b></span>' +
		/* [8.1] 战略顺序：行动阶段显示「本回合当前可花 AP 的路径」；已越过的路径本回合锁死 */
		(v.phase === "action" && v.strategy && (v.strategy.order || []).some(function (o) { return o.rank >= 0 && o.rank < (v.strategy.seq || 0) })
			? '<span class="kpi fj-seq-kpi" title="[8.1] 战略顺序：希腊 → 地中海 → 非洲 → 印度 → 帕提亚 → 高加索。统一战区（[8.2.1]）内两条路径可任意穿插；分裂战区（[8.2.2]）前手路径先行。本回合已越过的路径不能再花 AP（贸易 AP 除外 [21.4.3]）；没花完的 AP 不必吃掉，回合末按 [6.3.2] 储蓄（无首都才清零）。"><i>顺序</i><b>' +
				esc(v.strategy.current || "—") + '</b></span>'
			: '') +
		'<span class="kpi fj-ruler-kpi"><i>统治者</i><b>拜 ' + v.rulers.west + ' / 波 ' + v.rulers.east + '</b></span>' +
		'<span class="kpi fj-card-kpi"' + (c
			? ' data-fj-card="1" role="button" tabindex="0" title="点击查看当前事件卡效果" aria-label="查看当前事件卡"'
			: '') + '><i>当前卡</i><b>' + c ? esc(SOS_cardName(c.name, c.nameEn, c.no, { style: "plain" })) : "—" + '</b></span>' +
		/* 0.7.15（G 批 / 反馈#11）：顶栏补「牌堆」KPI（各纪元剩余张数），点击开游戏牌表 */
		'<span class="kpi fj-deck-kpi" data-fj-deck="1" role="button" tabindex="0" ' +
		'title="各纪元牌堆剩余张数；点击查看游戏牌表" aria-label="查看游戏牌表"><i>牌堆</i><b>' +
		esc(deckKpiText(v)) + '</b></span>'
}
/* 牌堆 KPI 文案：纪元 key → 中文（绿/黄/红/黑），如「绿12/黄18/红20/黑8」 */
const DECK_EPOCH_ZH = { green: "绿", yellow: "黄", red: "红", black: "黑" }
function deckKpiText(v) {
	const cur = v.card && v.card.epoch
	return (v.decks || []).map(function (d) {
		/* #24：当前纪元前缀 ▶，与牌堆计数同一格，不影响规则数值。 */
		return (DECK_EPOCH_ZH[d.epoch] || d.epoch) + (d.epoch && d.epoch === cur ? "▶" : "") + d.count
	}).join("/") || "—"
}
/* 「局面」面板用的完整数据格 = 0.7.0 顶栏全部内容，一字不删，只换了显示位置 */
function fullKpis(v) {
	const c = v.card
	const decks = (v.decks || []).map(function (d) { return d.epoch + " " + d.count }).join(" / ")
	const tok = v.tokens || { blue: 0, red: 0, purple: 0 }
	const tokTxt = (tok.blue || tok.red || tok.purple)
		? '<span class="kpi">代币 蓝 <b>' + tok.blue + '</b> / 红 <b>' + tok.red + '</b> / 紫 <b>' + tok.purple + '</b></span>' : ""
	const splitTxt = (v.split && (v.split.west || v.split.east))
		? '<span class="kpi bad">战区分裂 ' + (v.split.west ? "西" : "") + (v.split.east ? "东" : "") + "</span>" : ""
	const persiaTxt = v.persiaCollapsed ? '<span class="kpi bad">波斯已崩溃</span>' : ""
	const fleetTxt = v.fleetUnlimited
		? '<span class="kpi">希腊舰队不限次数' + (v.fleetAnyPath ? " · 任意任务" : "") + "</span>" : ""
	return '<span class="kpi turn"><i>回合 ' + v.turn + '</i></span>' +
		'<span class="kpi"><b>' + esc(v.phaseZh || "") + '</b></span>' +
		'<span class="kpi">' + (v.adv
			? '西 <b>' + v.ap.west + '</b> · 东 <b>' + v.ap.east + '</b> · 非 <b>' + v.ap.AFRICA + '</b> · 高 <b>' + v.ap.CAUCASUS + '</b> AP'
			: '西 <b>' + v.ap.west + '</b> AP · 东 <b>' + v.ap.east + '</b> AP') + '</span>' +
		advKpi(v) +
		'<span class="kpi">统治者 ' + v.rulers.west + ' / ' + v.rulers.east + '</span>' +
		'<span class="kpi">小国 保 ' + v.minors.BULGARS + ' · 塞 ' + v.minors.CYPRUS + ' · 吐 ' + v.minors.TIBET +
			(v.minors.SOCOTRA != null ? ' · 索 ' + v.minors.SOCOTRA : '') + '</span>' +
		tokTxt + splitTxt + persiaTxt + fleetTxt +
		'<span class="kpi epoch">' + (c ? esc(SOS_cardName(c.name, c.nameEn, c.no, { style: "plain" })) : "—") + '</span>' +
		'<span class="kpi decks">牌堆 ' + esc(decks) + '</span>' +
		/* 0.7.6 联动状态，纯展示，不编数值 */
		'<span class="kpi">技能轨 ' + (TRACKS && TRACKS.rows
			? Object.keys(TRACKS.rows).length + ' 行 · 4 枚标记按规则值联动'
			: '标记保持静态') + '</span>'
}
function openSituation() {
	const m = $("infoview")
	if (!m) return
	m.dataset.fjView = "situation"
	m.querySelector("h3").textContent = "局面 · 完整状态"
	m.querySelector(".ibody").innerHTML = situationHtml(V())
	m.hidden = false
}
function situationHtml(v) {
	if (!v) return "<p>暂无局面数据。</p>"
	return '<div class="fj-situation">' +
		'<p class="fj-note">顶栏只常显「回合 / AP / 统治者 / 当前卡」4 格；这里列出全部状态数据。</p>' +
		'<div class="fj-kpi-row">' + fullKpis(v) + '</div>' +
		'<div class="dh2">路径与格位</div>' +
		'<p class="fj-note">在「功能 → 路径状态表」里按格序查看每条路径的命中与标记；' +
		'版图上的格位框标出各格的印刷位置，可在「功能 → 视图」里整层隐藏。</p>' +
		'</div>'
}
/* 进阶 KPI 条：克尔白 / 穆贾希丁 / 圣战 / 巴格特 / 休战 / 海军 / 拜占庭宗教 */
function advKpi(v) {
	const a = v.adv
	if (!a) return ""
	let s = '<span class="kpi">克尔白 <b>' + a.kaaba + '</b></span>'
	s += '<span class="kpi">穆贾希丁 ' + (a.muj.path
		? esc(pathName(a.muj.path)) + "·" + (a.muj.face === "tribe" ? "部落" : "叙利亚")
		: "卡斯巴") + '</span>'
	if (a.jihad && a.jihad.active) {
		s += '<span class="kpi bad">圣战 ' + (a.jihad.target === "east" ? "对波斯" : "对拜占庭") +
			"·" + (a.jihad.mode === "single" ? "单线" : "交替") + "·" + esc(pathName(a.jihad.path)) + "</span>"
	}
	;["CAUCASUS", "AFRICA"].forEach(function (pid) {
		const b = a.baght[pid]
		if (!b) return
		s += '<span class="kpi">巴格特 ' + esc(pathName(pid)) + "·" + (b.face === "full" ? "全面" : "部分") + "</span>"
	})
	if (a.stop && a.stop.length) s += '<span class="kpi bad">停止标志 ' + a.stop.map(pathName).map(esc).join("/") + "</span>"
	if (a.truce.west || a.truce.east) {
		s += '<span class="kpi">休战 ' + (a.truce.west ? "拜占庭" : "") + (a.truce.east ? (a.truce.west ? "/" : "") + "波斯" : "") + "</span>"
	}
	s += '<span class="kpi">海军 ' + (a.navy === "active" ? "活跃" : "无") + " · 大马士革 " + (a.damascus === "capital" ? "伊斯兰首都" : "基督教") + "</span>"
	s += '<span class="kpi">拜占庭宗教 ' + esc(a.byzRel.rel) + (a.byzRel.schism ? "（分裂）" : "") + "</span>"
	if (a.greatKing) s += '<span class="kpi">大帝 ' + esc(pathName(a.greatKing.path)) + " " + a.greatKing.ap + " AP</span>"
	return s
}
/* 选中信息（行动条左侧）：「路径 + 军队 + 强度 + 受诅/溃散/被围」。
 * 0.7.13（E 批）：受诅与溃散的后果在这里明写，与 view.actions 的置灰同源。 */
function selText(v, s) {
	if (!s) return ""
	const pc = s.pieceId ? pieceById[s.pieceId] : null
	if (!s.pid) return "已选算子：" + (pc ? (pc.nameZh || pc.name) : "无路径归属")
	let txt = "已选 " + pathName(s.pid)
	const p = (v.paths || []).filter(function (x) { return x.id === s.pid })[0]
	const a = p && p.army
	if (a) {
		txt += " · " + a.name + "（" + a.strength + (a.inside ? " · 城堡内" : "") + "）"
		if (a.cursed) txt += " · 受诅：本回合不能攻击 / 整备，回合末 [14.2] 自动痊愈"
		else if (a.strength === "溃散") txt += " · 溃散：不能攻击，可整备 [8.4]"
	}
	return txt
}
function renderButtons(v) {
	const a = A(), live = v.state !== "game_over"
	const np = $("nextphase")
	if (np) { np.disabled = !live || !!v.pending || !a.next_phase; np.title = v.pending ? "待决未回答：阶段不会推进" : "推进到下一阶段" }
	/* 0.7.15（G 批 / 反馈#9）：撤销在 #stagebar「下一阶段」旁边（待决中也可撤销） */
	const ub = $("fjundo")
	if (ub) { ub.disabled = !live || !a.undo; ub.title = a.undo ? "撤销上一步动作（快照回退）" : "当前没有可撤销的动作" }
	/* 0.7.6：撤销 / 投降已收进「功能」下拉，置灰由 syncToolbarChecks() 按 A() 刷；
	 * 下一阶段仍按 id 在本函数置灰（见上方 np）。 */
	/* 0.7.6：视图开关 ✓ 与下拉项状态统一由 syncToolbarChecks() 刷新；选中信息同步到行动条 */
	syncToolbarChecks()
	/* 0.7.13（T5）：行动条「当前可用」组按同一份 view.actions 刷新（不可用即收起） */
	syncMenu(v, a)
	const exBox = $("fjextra")
	if (exBox) {
		let any = false
		Array.prototype.forEach.call(exBox.children, function (b) { if (b.tagName === "BUTTON" && !b.hidden) any = true })
		exBox.hidden = !any
	}
	const si = $("fjselinfo")
	if (si) {
		si.hidden = !sel
		const t = si.querySelector(".fj-sel-t")
		if (t) t.textContent = !sel ? "" : selText(v, sel)
	}
	/* [8.1] 战略顺序提示：该路径的 rank 小于本回合已推进档 → 本回合不能再花 AP */
	const orderLocked = function (pid) {
		if (!v || !v.strategy || !pid) return ""
		const o = (v.strategy.order || []).filter(function (x) { return x.id === pid })[0]
		if (!o || o.rank < 0 || o.rank >= (v.strategy.seq || 0)) return ""
		return "；[8.1] 战略顺序：本回合已推进到「" + (v.strategy.current || "") + "」，此路径不能再花 AP"
	}
	const set = function (id, ok, title) {
		const b = $(id); if (!b) return
		b.disabled = !ok
		if (title) b.title = title
	}
	const action = v.phase === "action" && !v.pending && live
	/* 0.7.13（E 批）：这里原来只判「a.attack 是数组 + 有 selPath」，等于任何路径都点亮攻击 /
	 * 整备按钮——受诅、溃散、AP 不足全靠规则层静默拒绝，玩家看到的就是「没实装」。
	 * 现在逐个查该路径是否真在 view.actions 的清单里。 */
	const has = function (verb, id) {
		const l = a[verb]
		return Array.isArray(l) && !!id && l.indexOf(id) >= 0
	}
	const atc = (a.attackCost || {})[selPath]
	set("fjattack", action && has("attack", selPath),
		selPath ? ("攻击 " + pathName(selPath) + (atc == null ? "" : "（" + atc + " AP" + (has("attack", selPath) ? "" : "，当前不可攻击") + "）")
			+ (atc == null && !has("attack", selPath) ? "（当前不可攻击）" : "") + orderLocked(selPath)) : "先点一条路径")
	set("fjrefit", action && has("refit", selPath),
		selPath && !has("refit", selPath) ? "整备 " + pathName(selPath) + "（当前不可整备）" + orderLocked(selPath) : "花 1 AP 治愈一级 [8.4]")
	const nb = $("fjnaval")
	if (nb) {
		const isRaid = selPath && RAID_PATHS.indexOf(selPath) >= 0
		const list = isRaid ? a.raid : a.naval
		nb.title = isRaid
			? "波斯骑兵袭扰：花 1 东 AP + 永生军，把该路径伊斯兰标记翻「中断」面（[8.6]，自动成功）"
			: "塞浦路斯海军战：花 1 AP 掷骰，6+ 右移塞浦路斯（[8.5.1]）"
		nb.disabled = !(action && !!list && !!selPath && list.indexOf(selPath) >= 0)
	} else set("fjnaval", false)
	const hb = $("fjharass")
	if (hb) {
		hb.disabled = !(action && !!a.harass && !!selPath && a.harass.indexOf(selPath) >= 0)
		hb.title = "沿海袭扰：投入希腊舰队 + 1 AP，把该路径伊斯兰标记翻「中断」面（[8.5.2]；塞浦路斯在 −1 / 0 格时可用）"
	}
	APPEASE_MINORS.forEach(function (k) {
		const cost = ((a.appeaseCost || {})[k])
		const ab = $("fjap" + k)
		set("fjap" + k, action && !!(a.appease && a.appease.indexOf(k) >= 0),
			"花 " + (cost == null ? "—" : cost) + " AP 右移小国轨道（[8.9]/[8.10]）")
		if (ab) { const cs = ab.querySelector(".sos-cost"); if (cs) cs.textContent = " " + (cost == null ? "—" : cost) + " AP" }
	})
}
function pathName(id) {
	const p = (V() && V().paths || []).filter(function (x) { return x.id === id })[0]
	return p ? p.zh : id
}
/* ---------------- 菜单触发的低频动作（0.5.0） ---------------- */
function menuSend(verb, pick) {
	const v = V(), a = A()
	if (!v || v.state === "game_over" || v.pending) return
	if (a == null || a[verb] == null) return
	let arg = null
	if (pick) arg = pick(a)
	if (a[verb] !== 1 && (arg == null || (Array.isArray(a[verb]) && a[verb].indexOf(arg) < 0))) return
	/* 0.10.8（用户反馈「无法领取大马士革紫代币」）：平台 send_action(verb, noun) 只在
	 * noun === undefined 时走「有该键即发」分支；noun !== undefined（含 null）一律执行
	 * view.actions[verb].includes(noun)。而 damascus / icon / socotra / buy_elephant /
	 * sclaviniae 下发的是标量 1，数字没有 .includes → 点击抛 TypeError、动作静默失效。
	 * 模块侧不碰平台文件：无 noun 时改传 undefined，让平台走 else 分支。 */
	send_action(verb, arg == null ? undefined : arg)
}
function pickToken(a) {
	const v = V(), t = (v && v.tokens) || {}
	const order = ["blue", "red", "purple"]
	for (let i = 0; i < order.length; i++) {
		if ((t[order[i]] || 0) > 0 && (a.token || []).indexOf(order[i]) >= 0) return order[i]
	}
	return null
}
function syncMenu(v, a) {
	const live = v.state !== "game_over" && !v.pending && v.phase === "action"
	/* 0.7.4：同名 act 现在挂在版图行动按钮上（#fjactions），菜单里已无这些项。
	 * 仍兼容菜单 li（旧存档 / 回放若出现菜单项，也按同一可用性控制）。 */
	const set = function (act, ok) {
		const nodes = document.querySelectorAll('[data-act="' + act + '"]')
		Array.prototype.forEach.call(nodes, function (n) {
			if (n.tagName === "BUTTON") {
				n.disabled = !ok
				/* 0.7.13（T5）：行动条上的「当前可用」按钮不可用时整枚收起（可用时才出现在条上） */
				if (n.dataset.extra === "1") n.hidden = !ok
			} else { n.style.opacity = ok ? "" : ".4"; n.style.pointerEvents = ok ? "" : "none" }
		})
	}
	set("fj-laststand-w", live && !!a.last_stand && a.last_stand.indexOf("west") >= 0)
	set("fj-laststand-e", live && !!a.last_stand && a.last_stand.indexOf("east") >= 0)
	set("fj-token", live && !!a.token && a.token.length > 0)
	set("fj-visit", live && !!a.imperial_visit)
	set("fj-sclav", live && !!a.sclaviniae)
	set("fj-icon", live && !!a.icon)
	/* 0.10.7 [8.7]/[8.8]：a.build 是合法类型数组，按类型单独控制两枚按钮 */
	set("fj-build-capital", live && !!a.build && a.build.indexOf("capital") >= 0)
	set("fj-build-castle", live && !!a.build && a.build.indexOf("castle") >= 0)
	set("fj-elephant", live && !!a.buy_elephant)
	/* 进阶项：基础局 a.* 不存在 → 一律置灰 */
	const adv = !!v.adv
	set("fj-damascus", adv && live && !!a.damascus)
	set("fj-socotra", adv && live && !!a.socotra)
	const canTrade = function (arg) {
		if (!adv || !live || !a.trade) return false
		return a.trade.indexOf(arg) >= 0
	}
	;["PONTUS", "SILK", "NILE", "SOCOTRA"].forEach(function (id) {
		set("fj-trade-" + id + "-f", canTrade(id + ":fwd"))
		set("fj-trade-" + id + "-r", canTrade(id + ":rev"))
	})
	/* 0.7.9（T8）：贸易按钮置灰时在 title 补禁用原因；手机抽屉同步刷新额度状态 */
	TRADE_ROUTE_IDS.forEach(function (id) {
		const rt = advTradeRoute(id), reason = tradeDisableReason(rt)
		/* 0.7.11（批次 C）：修 A 批遗留的 ASI 缺陷——上一行无分号，行首 `[` 会被解析成
		 *   `tradeDisableReason(rt)["f","r"].forEach(...)`（字符串取属性 → undefined），必须补前导分号。 */
		;["f", "r"].forEach(function (d) {
			Array.prototype.forEach.call(document.querySelectorAll('[data-act="fj-trade-' + id + "-" + d + '"]'), function (n) {
				if (!n.dataset.tradeBase) n.dataset.tradeBase = n.title
				n.title = n.dataset.tradeBase + (n.disabled && reason ? "\n" + reason : "")
			})
		})
		const sec = document.querySelector('.fj-drawer-sec[data-route="' + id + '"]')
		if (sec) { const t = sec.querySelector(".fj-drawer-t"); if (t) t.textContent = "贸易 · " + (rt ? rt.zh : id) + "（" + tradeStatusInner(rt) + "）" }
	})
	set("fj-breaktruce-w", adv && live && !!a.break_truce && a.break_truce.indexOf("west") >= 0)
	set("fj-breaktruce-e", adv && live && !!a.break_truce && a.break_truce.indexOf("east") >= 0)
}
function spaceLabel(s) {
	return (s.zh || s.en || ("第 " + s.index + " 格"))
}
/* 路径状态改为独立弹窗内容（不随 #map 缩放），保证文字可读 */
function pathsHtml(v) {
	let html = '<p class="fj-note">下表按格序列出（不是版图布局）；版图上的算子与格位框和印刷位置 1:1 对应。' +
		'<b>点路径标题</b>可选中该路径，再用第二行行动条发动攻击 / 整备；' +
		'同坐标多枚算子会合成堆叠点（带「×N」角标），<b>点一下展开整排、再点收回</b>；' +
		'城堡 / 首都与军队同格时按「军队坐在城堡上 / 退入城堡之内（被围）」叠放，不给 ×N。</p><div class="fj-paths">'
	;(v.paths || []).forEach(function (p) {
		html += '<div class="fj-path' + (selPath === p.id ? " sel" : "") + '" data-fjpath="' + p.id + '">'
		let advMarks = ""
		if (v.adv) {
			if (v.adv.muj.path === p.id) advMarks += " · 穆贾希丁（" + (v.adv.muj.face === "tribe" ? "部落" : "叙利亚") + "）"
			if (v.adv.baght[p.id]) advMarks += " · 巴格特（" + (v.adv.baght[p.id].face === "full" ? "全面·路径关停" : "部分·标记不得越过 " + v.adv.baght[p.id].space + " 格") + "）"
			if ((v.adv.stop || []).indexOf(p.id) >= 0) advMarks += " · 阿拉伯停止标志"
			if (v.adv.jihad.active && v.adv.jihad.path === p.id) advMarks += " · 圣战路径"
			if (v.adv.greatKing && v.adv.greatKing.path === p.id) advMarks += " · 大帝 " + v.adv.greatKing.ap + " AP"
		}
		html += '<div class="fj-path-h"><b>' + esc(p.zh) + "</b> <span>" + esc(p.color) + " · " +
			(v.hitQueue || []).filter(function (q) { return q.id === p.id }).map(function (q) { return "待吸收 " + q.left + " 命中" }).join("") +
			(p.hit != null ? " · 本回合 " + p.hit + " 命中" : "") + advMarks + "</span></div>"
		/* 0.5.0：命中按 [7.2.1] 清单逐项展开，玩家能看到每一项加减从哪来 */
		if (p.hitItems && p.hitItems.length) {
			html += '<div class="fj-hits">' + p.hitItems.map(function (it) {
				const cls = it.n > 0 ? "plus" : (it.n < 0 ? "minus" : "zero")
				return '<span class="' + cls + '">' + esc(it.zh) + " " + (it.n > 0 ? "+" : "") + it.n + "</span>"
			}).join("") + '<span class="total">= ' + (p.hit == null ? "—" : p.hit) + " 命中</span></div>"
		}
		html += '<div class="fj-spaces">'
		p.spaces.forEach(function (s) {
			const marks = []
			if (p.army && p.army.space === s.index) marks.push('<em class="army">' + esc(p.army.name) + "·" + esc(p.army.strength) + (p.army.cursed ? "·受诅" : "") + "</em>")
			;(p.neutrals || []).forEach(function (n) { if (n.space === s.index) marks.push('<em class="neutral">' + esc(n.name) + "</em>") })
			;(p.structures || []).forEach(function (n) { if (n.alive && n.space === s.index) marks.push('<em class="struct">' + esc(n.name) + "</em>") })
			if (p.islam === s.index) marks.push('<em class="islam">伊斯兰标记' + (p.islamDisrupted ? "（中断）" : "") + "</em>")
			const here = p.army && p.army.space === s.index
			html += '<div class="fj-space' + (here ? " here" : "") + '">' +
				'<span class="fj-idx">' + s.index + "</span>" +
				'<span class="fj-name">' + esc(spaceLabel(s)) + "</span>" +
				'<span class="fj-num">叛教 ' + (s.apostasy == null ? "—" : s.apostasy) +
				" · 棕圈 " + (s.brownCircle == null ? "—" : s.brownCircle) + "</span>" +
				'<span class="fj-pass">' + esc(s.pass || "") + "</span>" +
				'<span class="fj-marks">' + marks.join("") + "</span></div>"
		})
		html += "</div></div>"
	})
	return html + "</div>"
}
function openPaths() {
	const m = $("infoview"), v = V()
	if (!m || !v) return
	m.dataset.fjView = "paths"
	m.querySelector("h3").textContent = isAdvView(v) ? "路径状态 · 6 条路径（进阶）" : "路径状态 · 4 条基础路径"
	m.querySelector(".ibody").innerHTML = pathsHtml(v)
	m.hidden = false
	m.querySelectorAll("[data-fjpath]").forEach(function (row) {
		row.addEventListener("click", function () {
			const pid = row.dataset.fjpath
			sel = { pid: pid, pieceId: null }
			selPath = pid
			hidePopup()
			m.hidden = true
			m.dataset.fjView = ""
			render(V())
		})
	})
}
/* ---------------- VASSAL 开局布阵（0.4.1） ---------------- */
function pieceFront(pc) { return "art/fj/" + pc.front }
function keyOf(pc) { return pc.name + "@" + pc.x + "," + pc.y }
function sameXY(a, b) {
	return a && b && Math.round(a[0]) === Math.round(b[0]) && Math.round(a[1]) === Math.round(b[1])
}
function findPiece(name, xy) {
	return pieceSet(V()).filter(function (p) { return p.name === name && sameXY([p.x, p.y], xy) })[0] || null
}
function defSpace(pid, idx) {
	const p = PATHDEF[pid]
	return p && p.spaces ? p.spaces[idx - 1] : null
}
function armySetupOf(s) {
	if (!s || !s.setup) return null
	return s.setup.filter(function (x) { return /Army|Navy|Immortals/i.test(x.name || "") })[0] || s.setup[0] || null
}
/* 0.12.5（F21）：按 path/space 整组撤下「中立 / 激活军队」的静态枚。
 * PIECE_LOC 只收进阶 space 型（基础局由 PATHS[].spaces[].setup 反锚），zone 型中立枚
 * （努比亚 Army@1198,1601）没有路径归属，旧逻辑只撤 pc0 / src 一枚 → 同格出现两枚。
 * 判定：①本路径的 space 型同名枚；②落在目标格 95px 内的 zone 型同名枚。
 * 明确属于其它路径的 space 型枚一律不动（跨路径借枚导致「军队凭空消失」的历史防线）。
 * 95px = 算子贴图边长，与 armyPathOf / piecePathOf 同阈值；不臆造坐标。 */
function hideArmyStatics(hidden, v, p, name, nearXY) {
	if (!name) return
	pieceSet(v).forEach(function (pc) {
		if (!/Army$/.test(pc.name) || armyZhOf(pc) !== name) return
		const loc = pieceLoc(pc)
		if (loc && loc.path && loc.path !== p.id) return
		const onPath = !!(loc && loc.path === p.id)
		const zone = !!(pc.loc && pc.loc.type === "zone")
		const near = !!nearXY &&
			Math.pow(pc.x - nearXY[0], 2) + Math.pow(pc.y - nearXY[1], 2) <= 95 * 95
		if (onPath || (zone && near)) hidden[keyOf(pc)] = 1
	})
}
/* 状态相对官方初设的变化：把对应算子从静态层撤下，改由 #fjstate 贴到当前位置。
 * 只做呈现层去重，不改写规则状态、不臆造任何坐标或数值。 */
function stateDelta(v) {
	const hidden = {}, items = [], usedIslam = {}, structSeen = {}
	v.paths.forEach(function (p) {
		/* 军队对账 [9.1.2]/[7.3]/[7.6]/[14.6]：0.7.15（G 批 / 反馈#1）改为按路径整体对账——
		 * ① 军队已死（p.army=null，[14.6] 投降 / [16.2] 驻军 / [16.3] 巴格特移除）→ 撤下初设那枚，版图不再显示；
		 * ② 当前激活军队与初设枚不同名（[14.6] 中立激活 / [16.4] 叛乱换防）→ 撤下初设枚，
		 *    贴同名素材枚；素材枚已在当前格 → 静态层已按 faceImgOf 翻面，不重贴；
		 * ③ 位置变了 → 撤下初设枚、贴当前格；受诅或溃散 → 追加实物标记算子。
		 * 驻军恒贴正面（素材源无弱面图），弱状态=白条示意角标 + tooltip 说明。 */
		const aNow = p.army
		const pc0 = setupPcForArmy(v, p)
		const home = homeArmyOf(v, p.id)
		if (!aNow) {
			if (pc0) {
				hidden[keyOf(pc0)] = 1
				/* 0.12.5（F21）：驻军 / 军队整体移除时，连带撤下同路径同名的中立素材枚
				 * （zone 型没有 PIECE_LOC 归属，旧逻辑只撤 space 型的 pc0）。 */
				hideArmyStatics(hidden, v, p, armyZhOf(pc0), [pc0.x, pc0.y])
			}
		} else {
			/* 0.10.7：基础局初设枚没有 nameZh（只有英文名），旧版 `!pc0.nameZh` 恒 true，
			 * 激活换名后误判「名字没变」→ 不重贴、仍显示波斯军队图。改用 armyValues
			 * 的 en→zh 映射判名，与 armyOfPiece / armyPieceByName 同源。 */
			const row0 = (D.RULES.armyValues || []).filter(function (r) { return pc0 && r.en + " Army" === pc0.name })[0]
			const nameOk = !!pc0 && (pc0.nameZh ? pc0.nameZh === aNow.name : (!row0 || row0.zh === aNow.name))
			const moved = !!pc0 && (aNow.space !== home || !nameOk)
			if (moved) {
				hidden[keyOf(pc0)] = 1
				const s1 = p.spaces[aNow.space - 1]
				const here = s1 && s1.center
				/* 0.10.7：反查限定本路径 + 目标格最近邻，杜绝同名军队跨两路径串枚
				 * （[14.6] 中立激活换名 / [14.2] 诅咒移除后贴图不对的根因）。 */
				const src = nameOk ? pc0 : (armyPieceByName(v, aNow.name, p.id, here) || pc0)
				const srcLoc = src !== pc0 ? pieceLoc(src) : null
				const srcHere = !!srcLoc && srcLoc.path === p.id && srcLoc.index === aNow.space &&
					(!here || sameXY([src.x, src.y], here))
				if (s1 && s1.center && !srcHere) {
					/* 0.12.5（F21）：整组撤下本路径同名的中立 / 激活军队静态枚（含 zone 型），
					 * 不再只撤「src 恰好在本路径」那一枚；跨路径借来的素材枚仍一律不动。 */
					hideArmyStatics(hidden, v, p, aNow.name, here)
					/* 按新坐标克隆一枚，供就地菜单反查路径（piecePathOf 用新坐标，不能用初设坐标） */
					const pc = {
						name: src.name, nameZh: src.nameZh, front: src.front, back: src.back,
						x: s1.center[0], y: s1.center[1],
						loc: { type: "space", path: p.id, index: aNow.space },
					}
					const useFront = aNow.garrison || aNow.strength === "强大"
					const zBase = aNow.inside ? 8 : 40      /* 被围：画在城堡下层（静态层 z=10） */
					items.push({
						xy: s1.center, img: useFront ? pieceFront(src) : ("art/fj/" + src.back),
						cls: "moved" + (aNow.inside ? " inside" : ""),
						z: zBase,
						/* 2026-11-17（用户「希腊退大城堡后点不到」）：移动过的军队退入城堡走本处
						 * 状态层单枚贴片，与 F09/F21 修的「未移动军队静态层叠放」不是同一路径。
						 * 旧 dx/dy=10 使缩到 0.86 的军队只从城堡（z=10）下露出约 3px，且无 data-stack
						 * 展开机制 → 整枚点不到。错开量加大到 28（2026-11-29 再调至 36，见下），右下露出约 20px 可点的一角，
						 * 仍维持「城堡压住军队、军队在城堡之下」的 [7.4.3.1] 物理摆法（z 保持 8）。 */
						/* 2026-11-29 用户反馈「耶路撒冷要塞被压住、亚历山大港就没压住」：
						 * 状态层被围军队从 28 再加到 36，两枚明显错开、各自可点，层级 z=8 不变。 */
						scale: aNow.inside ? 0.86 : 1, dx: aNow.inside ? 36 : 0, dy: aNow.inside ? 36 : 0,
						inside: !!aNow.inside,
						title: p.zh + " · " + (aNow.name || "") + " · " + aNow.strength +
							(aNow.garrison ? " · 驻军（恒虚弱 [16.2]，白条为算子自带）" : "") +
							" · 第 " + aNow.space + " 格" +
							(aNow.inside ? " · 城堡内（被围）" : "") + (aNow.cursed ? " · 受诅（不能攻击 / 整备）" : ""),
						pc: pc,
					})
					const mk = armyMarkerImg(aNow)
					if (mk) items.push({
						xy: s1.center, img: mk, cls: "marker", z: zBase + 2,
						dx: 30, dy: 30, scale: 0.6, title: armyMarkerTip(aNow),
					})
				}
			}
		}
		/* 0.10.7 [8.7]/[8.8]：重建到「非初设格」的结构，静态层没有对应物理枚，
		 * 按已核格心动态贴一枚；同格重建由静态层 structOfPiece + faceImgOf 自动恢复，不重贴。
		 * 贴图只从现有同名结构枚借 front/back，不编文件名、不新编版图坐标。 */
		;(p.structures || []).forEach(function (s) {
			if (s.alive === false) return
			/* #16：按 路径+格号+种类 去重；迁都/重建只贴缺失的一枚，旧首都由 faceImgOf 撤下。 */
			const sk = p.id + "_" + s.space + "_" + s.kind
			if (structSeen[sk]) return
			structSeen[sk] = 1
			const here = (p.spaces || [])[s.space - 1]
			if (!here || !here.center) return
			const re = STRUCT_RE.filter(function (x) { return x[1].test(s.name) })[0]
			if (!re) return
			const cands = pieceSet(v).filter(function (pc) { return re[0].test(pc.name) })
			if (!cands.length) return
			/* 2026-11-13（F03 用户截图）：基础局 SETUP.pieces 没有 loc 字段，旧判定恒 false，
			 * 初设结构被误判为「重建到非初设格」又贴一枚 → Ctesiphon 出现两枚 Persian Capital。
			 * 改用 pieceLoc()（基础局由 PATHS[].spaces[].setup 反锚、进阶由 loc 给），与 structOfPiece 同源。 */
			const staticPc = cands.filter(function (pc) {
				const loc = pieceLoc(pc)
				return loc && loc.path === p.id && loc.index === s.space
			})[0]
			if (staticPc) return
			const src = cands[0]
			const img = (src.name === "Castle 3" && s.persian) ? ("art/fj/" + src.back) :
				((s.weak && src.name !== "Castle 3") ? ("art/fj/" + src.back) : ("art/fj/" + src.front))
			items.push({
				xy: here.center, img: img, cls: "moved", z: 30,
				title: s.name + " · " + p.zh + " 第 " + s.space + " 格 · 重建 / 修复 [8.7]/[8.8]",
			})
		})
		/* 伊斯兰标记 [14.3]：开局 4 枚在麦加盒（辅助卡甲四明文，初设坐标客观给出），
		 * 皈依后跃入该路径格；从静态层撤下距目标格最近的一枚（仅显示层配对，不写规则数据）。 */
		if (p.islam != null) {
			const s1 = p.spaces[p.islam - 1]
			const target = s1 && (s1.center || s1.centerEstimate)
			let best = null, bd = Infinity
			const isl = isAdvView(v) ? MECCA_ISLAM_ADV : MECCA_ISLAM
			if (target) isl.forEach(function (m) {
				if (usedIslam[m.i]) return
				const d = Math.pow(m.p.x - target[0], 2) + Math.pow(m.p.y - target[1], 2)
				if (d < bd) { bd = d; best = m }
			})
			if (best) { usedIslam[best.i] = 1; hidden[keyOf(best.p)] = 1 }
		if (s1 && s1.center) items.push({
			xy: s1.center, img: best ? pieceFront(best.p) : "art/fj/Islam-Front.jpg",
			cls: "islam" + (p.islamDisrupted ? " disrupted" : ""),
			/* 2026-11-13 F08：反击推进到标记所在格时标记曾整枚盖住军队 → 改画下层。
			 * 2026-11-17（用户「穆斯林标记被缩小、改成相互不重叠」）：F08 把标记缩到 0.62
			 * 挪格心左上仍与本格军队重叠一角。改为按几何实测排布——标记放大回 0.72，
			 * 挪到本格正上方（dx=0,dy=-88）：标记下缘距军队上缘约 9px 不重叠，
			 * 标记最远点 121px < 邻格算子边缘 147px 也不压邻格（格心距实测最小 197px）。
			 * 仍画在军队下层 z=20 作保险；纯显示层，不动 p.islam / 皈依等规则状态。 */
			z: 20, scale: 0.72, dx: 0, dy: -88,
			title: p.zh + " · 伊斯兰标记" + (p.islamDisrupted ? "（中断）" : "") + " · 第 " + p.islam + " 格",
		})
		}
	})
	/* 0.7.6 轨道标记联动（基础 + 进阶统一）：4 枚物理标记按 view.rulers / view.ap 的
	 * 当前数值，贴到已核技能轨的 WEST / EAST 列对应行，并从静态初设层撤下同一枚。
	 * 只改呈现层：不写规则状态、不改 view、不碰 send_action 白名单。
	 * 进阶的 ap.AFRICA / ap.CAUCASUS 只是数值池，辅助卡明文只有东西两枚 AP 标记，故不摆额外算子。 */
	if (TRACKS && TRACKS.rows && TRACKS.cols) {
		const occupied = {}
		TRACK_MARKERS.forEach(function (m) {
			const src = v[m.field] || {}
			const val = src[m.side]
			const rowY = TRACKS.rows[String(val)]
			const colX = TRACKS.cols[m.side]
			/* 数值越界 / 该行未核 → 不摆标记，静态层原样保留并标待核 */
			if (val == null || rowY == null || colX == null) return
			const pc = pieceSet(v).filter(function (p) { return p.name === m.name })[0]
			if (!pc) return
			hidden[keyOf(pc)] = 1
			const cell = colX + "," + rowY
			const k = occupied[cell] || 0
			occupied[cell] = k + 1
			items.push({
				/* 0.7.13（T6）：休战期间统治者贴 TRUCE 面（背面）；结束时自动翻回正面 */
				xy: [colX, rowY], img: faceImgOf(pc, v) || pieceFront(pc),
				cls: "track",
				/* 同格重叠时微错开，纯 UI 布局，不冒充官方印刷坐标 */
				dx: k * 14, z: 40,
				title: pc.name + " · " + m.kind + " " + val + " · 技能轨 " + m.side.toUpperCase() +
					" 列第 " + val + " 行" +
					(k ? " · 同格重叠，已错开显示" : ""),
				pc: pc,
			})
		})
	}
	/* ---- 0.7.15（G 批 / 反馈#6）：小国轨道标记按 v.minors 贴位 + minorCost 翻面 ---- */
	Object.keys(G_TRACKS).forEach(function (k) {
		const val = v.minors ? v.minors[k] : null
		if (val == null || val < -1 || val > 1) return          // 基础局无索科特拉 / 越界保持静态
		const pc = pieceSet(v).filter(function (x) { return x.name === G_TRACK_PIECE[k] })[0]
		if (!pc) return
		hidden[keyOf(pc)] = 1
		const cell = G_TRACKS[k][val === 1 ? 0 : val === 0 ? 1 : 2]
		const costFace = (k === "BULGARS" || k === "TIBET")     // 正面=1AP（Docile/Buddhist）、背面=2AP（Wild/Badass）
		const img = costFace && (v.minorCost[k] || 1) === 2 ? "art/fj/" + pc.back : pieceFront(pc)
		items.push({
			xy: cell, img: img, cls: "track", z: 40, pc: pc,
			title: pc.name + " · " + (MINOR_ZH_UI[k] || k) + " 轨道 " + (val > 0 ? "+1" : val === 0 ? "+0" : "−1") +
				"（命中修正 [13.1]）" +
				(costFace ? " · 安抚成本 " + (v.minorCost[k] || 1) + " AP（" + (val === 2 ? "" : "") + (v.minorCost[k] === 2 ? "Wild/Badass" : "Docile/Buddhist") + " 面）" : " · 面不随轨道变（印刷单面）") +
				" · 格心=ZONES 三等分+开局锚点验证（2026-11-09 核图）",
		})
	})
	/* ---- 0.7.15（G 批 / 反馈#4）：神佑组联动——舰队 / 永生军已用进「Used」盒、翻面；圣像上版图 ----
	 * 0.10.1（用户反馈「地图上没看到神像 / 使用后希腊舰队失踪 / 长生军点不到」）：
	 * VASSAL 初设里 Greek Fleet / Persian Immortals / Icons 三枚都是 (1611,242)——同一格叠放，
	 * 前端各自原位贴图 → 完全重叠，只有最后画的那枚可见可点。改为在「可用 / Used」两半
	 * 各三等分成固定槽位（舰队 0 / 永生军 1 / 圣像 2），缩到 0.72 使三枚在 140px 半格内排开。 */
	const blessPc = function (name) { return pieceSet(v).filter(function (x) { return x.name === name })[0] }
	const BLESS_Y = 243
	/* 半格只有 140×140，95px 算子缩到 0.72 ≈ 67px：两上一下排（左右各 34、上下各 34），
	 * 既不重叠也不出框；窄屏再缩一档。 */
	const blessNarrow = (typeof window !== "undefined") && window.innerWidth <= 820
	const blessScale = blessNarrow ? 0.55 : 0.72
	const blessOX = blessNarrow ? 28 : 34, blessOY = blessNarrow ? 30 : 34
	const BLESS_SLOTS = [{ dx: -blessOX, dy: -blessOY }, { dx: blessOX, dy: -blessOY }, { dx: 0, dy: blessOY }]
	const blessItem = function (pc, i, used, img, title) {
		hidden[keyOf(pc)] = 1
		const s = BLESS_SLOTS[i] || BLESS_SLOTS[0]
		items.push({
			xy: [(used ? G_BLESS_USED[0] : G_BLESS_AVAIL[0]), BLESS_Y],
			img: img, cls: "track bless", z: 40, pc: pc,
			scale: blessScale, dx: s.dx, dy: s.dy, title: title,
		})
	}
	const fleet = blessPc("Greek Fleet")
	if (fleet && v.blessings) {
		const used = !!v.blessings.used.greekFleet
		blessItem(fleet, 0, used,
			v.fleetDRM === 3 ? "art/fj/" + fleet.back : pieceFront(fleet),
			"希腊舰队 · " + (v.fleetDRM === 3 ? "+3（希腊火，背面，只用于海军战）" : "+1（Dromons，正面）") + " [12.1]" +
				(used ? " · 本回合已用（「Used」盒）" : " · 可用（「Available」盒）") +
				(v.fleetUnlimited ? " · 本回合不限次数（卡拉比西安 / 卡希娜）" : ""))
	}
	const imm = blessPc("Persian Immortals")
	if (imm && v.blessings) {
		const val = v.blessings.immortals
		if (val === 0) {
			hidden[keyOf(imm)] = 1                              // [14.6.2] 波斯崩溃：永生军永久移除
		} else {
			const used = !!v.blessings.used.immortals
			blessItem(imm, 1, used,
				val === 1 ? pieceFront(imm) : "art/fj/" + imm.back,   // 1=马(+1)正面 / 2=象(+2)背面
				"波斯永生军 · " + (val === 1 ? "+1（马面——大象已战死 [9.5.1]）" : "+2（象面）") + " [12.2]" +
					" · 攻击掷骰 +" + val + " DRM [9.5] / 骑兵袭扰 [8.6]" +
					(used ? " · 本回合已用（「Used」盒）" : " · 可用（「Available」盒）"))
		}
	}
	const iconsPc = blessPc("Icons")
	if (iconsPc) {
		const ic = v.icon || {}
		if (ic.lost) {
			hidden[keyOf(iconsPc)] = 1                          // [12.3] 圣像永久丧失（被俘 / 卡 #40 / 君士坦丁堡陷落）
		} else if (ic.onBoard && ic.path && ic.space) {
			hidden[keyOf(iconsPc)] = 1
			const ip = (v.paths || []).filter(function (x) { return x.id === ic.path })[0]
			const is1 = ip && ip.spaces[ic.space - 1]
			if (is1 && is1.center) items.push({
				xy: is1.center, img: pieceFront(iconsPc), cls: "track", z: 42, pc: iconsPc,
				title: "圣像 · 拜占庭控制土地（" + ip.zh + " 第 " + ic.space + " 格）[12.3]/[14.7]",
			})
		} else {
			/* 在「可用神佑」盒：走固定槽位，别再跟舰队 / 永生军叠在一格 */
			blessItem(iconsPc, 2, false, pieceFront(iconsPc),
				"圣像 · 可用（「Available」盒）· 背面为军区 [12.3]/[12.4]；可由玩家移动 [14.7]")
		}
	}
	/* ---- 2026-11-29：三色 AP 代币统一放在技能轨下方（蓝 109 / 紫 222 / 红 337，y=1916），
	 * scale 统一 0.85（用户嫌旧 0.55/0.75 太小）；紫代币不再按枚数上中间数字列，×N 角标保留。
	 * [14.8] 未花蓝/红回盒、紫代币回合末不丢 [6.3.3] 均不变。 */

	const toks = v.tokens || { blue: 0, red: 0, purple: 0 }

	;[
		{ k: "blue", img: "art/fj/TokenAP-BlueRed-Front.jpg", xy: [109, 1916], zh: "蓝色 AP 代币（西战区）" },
		{ k: "purple", img: "art/fj/TokenAP-Purple-Front.jpg", xy: [222, 1916], zh: "紫色 AP 代币（任意战区可花）" },
		{ k: "red", img: "art/fj/TokenAP-BlueRed-Back.jpg", xy: [337, 1916], zh: "红色 AP 代币（东战区）" },
	].forEach(function (t) {

		const cnt = toks[t.k] || 0

		if (cnt > 0) items.push({

			xy: t.xy, img: t.img, cls: "marker", z: 40, scale: 0.85, badge: cnt,

			title: t.zh + " ×" + cnt + " · AP 轨下方" + (t.k === "purple" ? "中间（紫可任意战区花）" : "（相应战区）") + " [6.3.3]/[8.15]",

		})

	})
	/* ---- 0.7.15（G 批 / 反馈#12）：进阶标记——大帝 / 圣战 / 停止标志 / 贸易关闭 / 克尔白 ---- */
	if (v.adv) {
		const gk = v.adv.greatKing
		const gkRowY = gk && TRACKS && TRACKS.rows ? TRACKS.rows[String(gk.ap)] : null
		const gkColX = TRACKS && TRACKS.cols ? TRACKS.cols.west : null
		if (gk && gkRowY != null && gkColX != null) {
			items.push({
				xy: [gkColX + 22, gkRowY],
				img: gk.path === "AFRICA" ? "art/fj/Africa-GreatKing-Front.jpg" : "art/fj/Africa-GreatKing-Back.jpg",
				cls: "track", z: 44,
				title: "大帝（" + pathName(gk.path) + " 面）· " + gk.ap + " AP · 技能轨 WEST 列 [16.5]" +
					"（与统治者 / AP 标记同列错开·UI 位；正面=非洲 / 背面=高加索，实读确认）",
			})
		} else if (isAdvView(v)) {
			items.push({
				xy: G_OOP_SLOTS[0], img: "art/fj/Africa-GreatKing-Front.jpg", cls: "marker", z: 40, scale: 0.7,
				title: "大帝算子 · 未上场（正面=非洲 / 背面=高加索·UNITS OUT OF PLAY BOX·UI 位）[16.5]",
			})
		}
		const jh = v.adv.jihad
		if (jh && jh.active) {
			items.push({
				xy: G_JIHAD_BOX,
				img: jh.mode === "single" ? "art/fj/AlternatingJihad-Front.jpg" : "art/fj/AlternatingJihad-Back.jpg",
				cls: "track", z: 40,
				title: "圣战标记（" + (jh.mode === "single" ? "单线 One Front" : "交替 Alternating") +
					"·对" + (jh.target === "east" ? "波斯" : "拜占庭") + "·" + pathName(jh.path) + "）· 圣战状态盒 [17.6]",
			})
		} else {
			items.push({
				xy: G_OOP_SLOTS[1], img: "art/fj/AlternatingJihad-Front.jpg", cls: "marker", z: 40, scale: 0.7,
				title: "圣战标记 · 未上场（正面=One Front / 背面=Alternating·UNITS OUT OF PLAY BOX·UI 位）[17.6.2]",
			})
		}
		const stops = v.adv.stop || []
		stops.forEach(function (pid, i) {
			if (jh && jh.active) {
				items.push({
					xy: [G_JIHAD_BOX[0] + 12, G_JIHAD_BOX[1] + 12], img: "art/fj/ArabicStop-Front.jpg",
					cls: "marker", z: 42, scale: 0.72,
					title: "阿拉伯停止标志 · 压在圣战标记上（" + pathName(pid) + "）[15.5]/[17.6]（背面差异未核）",
				})
			} else {
				items.push({
					xy: G_OOP_SLOTS[2 + Math.min(i, 2)], img: "art/fj/ArabicStop-Front.jpg",
					cls: "marker", z: 40, scale: 0.7,
					title: "阿拉伯停止标志（" + pathName(pid) + "）· 候场 · UNITS OUT OF PLAY BOX（2026-11-10 核图：版图仅印通用空盒、无专用分位，UI 等距排布）[15.5]",
				})
			}
		})
		const closedRoutes = (v.adv.trade || []).filter(function (r) { return r.used && r.open && r.limit === 1 })
		closedRoutes.forEach(function (r) {
			const a1 = routeSpaceCenter(v, r.id, "from"), a2 = routeSpaceCenter(v, r.id, "to")
			let anchor = null
			if (a1 && a2) anchor = [(a1[0] + a2[0]) / 2, (a1[1] + a2[1]) / 2]
			items.push({
				xy: anchor || G_OOP_SLOTS[4], img: "art/fj/TradeClosed.jpg", cls: "marker", z: 42, scale: 0.8,
				title: "贸易关闭标记 · " + (r.zh || r.id) + " 路线本回合额度用尽 [21.4.3.4]，回合末移除 [14.8]" +
					(anchor ? "（路线两端土地中点）" : "（候场）"),
			})
		})
		const kaaba = blessPc("Ka'aba Marker")
		const kval = v.adv.kaaba
		if (kaaba && kval >= 3 && kval <= 8) {
			hidden[keyOf(kaaba)] = 1
			items.push({
				xy: [kaaba.x, kaaba.y],
				img: "art/fj/" + (kval === 8 ? "KhaabarMarker-8-Front.jpg" : "KhaabaMarker-" + kval + "-Front.jpg"),
				cls: "track", z: 40, pc: kaaba,
				title: "克尔白数标记 · " + kval + "（伊斯兰之家表 2d6 + 此数 [17.3]）· 未上场棋子盒" +
					"（「置于麦加」状态）",
			})
		}
	}
	return { hidden: hidden, items: items }
}
function putPiece(box, xy, img, title, cls, z, dx, dy, scale) {
	const at = toMap(xy[0], xy[1])
	const n = el("div", "fj-piece" + (cls ? " " + cls : ""))
	const size = PIECE_PX * SCALE * (scale || 1)
	n.style.left = (at[0] + (dx || 0)) + "px"
	n.style.top = (at[1] + (dy || 0)) + "px"
	n.style.width = size + "px"
	n.style.height = size + "px"
	n.style.zIndex = String(z || 10)
	const im = el("img")
	im.src = img
	im.alt = ""
	im.draggable = false
	n.appendChild(im)
	n.title = title
	box.appendChild(n)
	return n
}
function addStackBadge(n, count) {
	const b = el("span", "fj-badge", "×" + count)
	n.appendChild(b)
}
/* 文字角标（「被围」等状态），与 ×N 共用右上角样式 */
function addTextBadge(n, text) {
	const b = el("span", "fj-badge fj-badge-txt", text)
	n.appendChild(b)
}
/* 「受诅！」/「溃散」标记：用实物贴图（Shattered-Front = 溃散，-Back = 受诅），
 * 贴在军队右下角，不拦截点击（点军队仍然命中军队本体）。 */
function addArmyMarker(box, xy, army, z) {
	const img = armyMarkerImg(army)
	if (!img) return null
	const n = putPiece(box, xy, img, armyMarkerTip(army), "marker", z, 30, 30, 0.6)
	n.style.pointerEvents = "none"
	return n
}
/* 点堆叠点：在同一坐标的多枚算子中切换「收拢(微错开+计数角标) / 横向展开整排」。
 * 展开后每枚算子完整可见、各自带名称 title，再点任意一枚即收回。 */
function toggleStack(key) {
	expandedStacks[key] = !expandedStacks[key]
	if (lastV) renderSetup(lastV)
}
function renderSetup(v) {
	const layers = $("fjpieces"), state = $("fjstate")
	if (!layers || !state) return
	layers.innerHTML = ""; state.innerHTML = ""
	layers.hidden = !showPieces; state.hidden = !showPieces
	const d = stateDelta(v)
	/* #16：迁都后旧首都的 pieceById 引用失效，清掉避免点旧坐标误挂动作。 */
	Object.keys(pieceById).forEach(function (pk) {
		const old = pieceById[pk]
		if (old && isStructureName(old.name) && faceImgOf(old, v) === null) delete pieceById[pk]
	})
	if (!showPieces) return
	/* 按坐标分组：同坐标多枚即为堆叠点，可点击展开 */
	const groups = {}
	pieceSet(v).forEach(function (pc) {
		if (d.hidden[keyOf(pc)]) return
		const k = pc.x + "," + pc.y
		;(groups[k] || (groups[k] = [])).push(pc)
	})
	Object.keys(groups).forEach(function (k) {
		const kv = k.split(",")
		const sx = Number(kv[0]), sy = Number(kv[1])
		/* 已摧毁的城堡 / 首都（alive=false）直接撤下，由静态层之外的「局面」面板说明 */
		const arr = groups[k].filter(function (pc) { return faceImgOf(pc, v) !== null })
		if (!arr.length) return
		const stPc = arr.filter(function (pc) { return isStructureName(pc.name) })[0]
		const armyPc = arr.filter(function (pc) { return /Army$/.test(pc.name) })[0]
		const army = armyPc ? armyOfPiece(armyPc, v) : null
		/* 0.7.13（T6）：城堡 / 首都 + 军队同坐标 = 「军队坐在城堡上」或「退入城堡之内（被围）」，
		 * 按叠放画，不给 ×N、不走展开交互。被围时军队缩到 0.86 画在城堡下层（z 更低），
		 * 只露一角 + 「被围」角标，与规则书 [7.4.3.1] 的物理摆法一致。 */
		if (stPc && armyPc && army && arr.length === 2) {
			const inside = !!army.inside
			/* 0.12.5（F09）：旧分支直接 return，两枚叠放后下层枚被上层盖住、点不到。
			 * 复用通用堆叠点的展开机制：收拢时保留 [7.4.3.1] 的叠放视觉（零视觉改动），
			 * 两枚都挂 data-stack 可点开；展开后横排完整可见，各自能选中。
			 * P-11 待裁决的偏移 / 层级 / 红框样式一律维持现状，本轮不动。 */
			if (expandedStacks[k]) {
				const step = PIECE_PX * SCALE + 6
				;[stPc, armyPc].forEach(function (pc, i) {
					const dx = (i - 0.5) * step
					const n = markPiece(putPiece(layers, [sx, sy], faceImgOf(pc, v),
						pieceTip(pc, "\n已展开（2 枚），点此收回"), "expanded", 60 + i, dx, 0), pc)
					n.dataset.stack = k
					n.addEventListener("click", function (e) { e.stopPropagation(); toggleStack(k) })
				})
				return
			}
			const cNode = markPiece(putPiece(layers, [sx, sy], faceImgOf(stPc, v),
				pieceTip(stPc, inside ? "\n军队已退入城堡之内（被围）[7.4.3.1]" : "\n军队坐在城堡之上 [7.4.3.1]"),
				"stacked", inside ? 22 : 10, -10, -10), stPc)
			if (inside) addTextBadge(cNode, "被围")
			/* 2026-11-29 用户反馈：耶路撒冷军队退入后要塞被完全压住（亚历山大港就没压住）。
			 * 被围军队改斜向错开 30,30（与亚历山大港 14,14 同向、幅度加大），
			 * 城堡仍在上层 z=22，两枚都不完全重合、各自可点开。 */
			const aNode = markPiece(putPiece(layers, [sx, sy], faceImgOf(armyPc, v),
				pieceTip(armyPc), "stacked" + (inside ? " inside" : ""),
				inside ? 8 : 22, inside ? 30 : 14, inside ? 30 : 14, inside ? 0.86 : 1), armyPc)
			if (army.garrison && army.strength !== "强大") aNode.title += "\n驻军恒虚弱 [16.2]；白条为算子自带"
			addArmyMarker(layers, [sx, sy], army, 24)
			;[cNode, aNode].forEach(function (n) {
				n.dataset.stack = k
				n.title += "\n与另一枚叠放，点此展开后可分别选中"
				n.addEventListener("click", function (e) { e.stopPropagation(); toggleStack(k) })
			})
			return
		}
		if (arr.length === 1) {
			const pc = arr[0]
			const n1 = markPiece(putPiece(layers, [sx, sy], faceImgOf(pc, v), pieceTip(pc), "", 10, 0, 0), pc)
			const a1 = /Army$/.test(pc.name) ? armyOfPiece(pc, v) : null
			if (a1) {
				if (a1.garrison && a1.strength !== "强大") n1.title += "\n驻军恒虚弱 [16.2]；白条为算子自带"
				addArmyMarker(layers, [sx, sy], a1, 12)
			}
			return
		}
		const expanded = !!expandedStacks[k]
		/* #3/#26：结构枚（城堡 / 首都）排到数组末尾并抬高 z+错开，
		 * 同坐标两枚小城堡（耶路撒冷 / 亚历山大港）都能各自点开；被围两枚分支在上方，视觉零改。 */
		const ordered = arr.slice().sort(function (a, b) {
			return (isStructureName(a.name) ? 1 : 0) - (isStructureName(b.name) ? 1 : 0)
		})
		if (!expanded) {
			/* 收拢：微错开 + 顶层角标计数，点任意一枚展开 */
			ordered.forEach(function (pc, i) {
				const top = i === ordered.length - 1
				const st = isStructureName(pc.name)
				const n = markPiece(putPiece(layers, [sx, sy], faceImgOf(pc, v),
					pieceTip(pc, "\n堆叠点（" + ordered.length + " 枚），点此展开查看全部"),
					"stack", 10 + i + (st ? 10 : 0), st ? i * 16 : i * 7, st ? 10 : 0), pc)
				n.dataset.stack = k
				n.addEventListener("click", function (e) { e.stopPropagation(); toggleStack(k) })
				if (top) addStackBadge(n, ordered.length)
			})
			if (army) addArmyMarker(layers, [sx, sy], army, 10 + ordered.length)
		} else {
			/* 展开：横向排成一排，每枚完整可见、各自带名称 */
			const w = PIECE_PX * SCALE, gap = 6, step = w + gap
			ordered.forEach(function (pc, i) {
				const dx = (i - (ordered.length - 1) / 2) * step
				const n = markPiece(putPiece(layers, [sx, sy], faceImgOf(pc, v),
					pieceTip(pc, "\n已展开（" + ordered.length + " 枚），点此收回"),
					"expanded", 60 + i, dx, 0), pc)
				n.dataset.stack = k
				n.addEventListener("click", function (e) { e.stopPropagation(); toggleStack(k) })
			})
		}
	})
	d.items.forEach(function (it) {
		const n = putPiece(state, it.xy, it.img, it.title, it.cls, it.z || 40, it.dx || 0, it.dy || 0, it.scale || 1)
		if (it.badge) addStackBadge(n, it.badge)        /* 0.8.1：AP 代币 ×N 角标 */
		if (it.inside) addTextBadge(n, "被围")
		if (it.pc) markPiece(n, it.pc)
	})
}
/* ---------------- 路径格位层（0.7.0 包 B · D-07 口径②） ----------------
 * 只做位置呈现：把每格的格心画成方框，让玩家知道「路径第几格在版图哪个位置」。
 *   · 已锚定（coordStatus 缺省/anchored）：灰色点线框，坐标由开局算子反锚得到；
 *   · 推定（coordStatus=estimated）：琥珀虚线框 + 「推定」角标，坐标是目测估计值（±25–50px）。
 * 坐标取自 fj-data.js 的 center（推定格的 center 就是 center_xy_estimate），前端不改任何坐标。 */
function coordCounts(v) {
	let est = 0, anc = 0
	;(v.paths || []).forEach(function (p) {
		;(p.spaces || []).forEach(function (s) {
			if (!s.center) return
			if (s.coordStatus === "estimated") est++
			else anc++
		})
	})
	return { est: est, anc: anc }
}
let coordRAF = 0, coordTimer = 0, coordLastS = 0
function syncCoordBadges(s) {
	const map = $("map")
	if (!map) return
	if (s == null) {
		const w = map.getBoundingClientRect().width
		if (!w) return
		s = w / MAP_W
	}
	/* k = 1/s 让角标与版图行动按钮在屏幕上恒定尺寸（上限 10 倍，防极端窄视口放大到离谱） */
	const k = Math.max(1, Math.min(10, 1 / s))
	const box = $("fjcoords")
	if (box && showCoords) {
		const list = box.querySelectorAll(".fj-coord-badge")
		for (let i = 0; i < list.length; i++) list[i].style.transform = "scale(" + k.toFixed(3) + ")"
		/* 整幅缩到手机尺寸时，15 个文字角标会把版图糊住：低于 0.22 只留琥珀虚线框，
		   放大到能看清格子时角标自动出现（0.22 ≈ 版图 726px 宽）。 */
		box.classList.toggle("tiny", s < 0.22)
	}
	/* 0.7.4：版图行动按钮与角标共用同一反缩放比，关掉格位层时按钮仍保持可读 */
	const acts = $("fjactions")
	if (acts) {
		const nodes = acts.querySelectorAll(".fj-anchor")
		for (let i = 0; i < nodes.length; i++) nodes[i].style.transform = "scale(" + k.toFixed(3) + ")"
		/* 0.7.5：位置胶囊只有 34px，任意缩放比下都排得开；仅极端缩放（<0.10）
		 * 才整层隐藏，窄屏另由 ≤820px 的 CSS 隐藏并走抽屉。按 1/s 放大等效尺寸重跑避让，
		 * 保证胶囊不压开局算子、不压 Socotra / Units Out Of Play 印刷框、彼此不相交。 */
		acts.classList.toggle("fj-acts-hidden", s < 0.10)
		/* 窄屏整层本就由 CSS 隐藏，不必再做避让计算 */
		if (s >= 0.10 && !isNarrow()) resolveOverlaps(acts, s)
	}
	coordLastS = s
}
function scheduleCoordSync() {
	if (coordRAF) return
	coordRAF = requestAnimationFrame(function () { coordRAF = 0; syncCoordBadges() })
}
/* 平台的缩放既有滚轮 / 键盘（改的是祖先元素的 transform，不触发 #map 的 style 变更），
 * 又有适配档切换（改 #map 自身 transform），事件无法覆盖全部入口；
 * 因此另加一个 250ms 的轻量巡检，只在缩放比变化超过 0.005 时才重写字号。 */
function watchCoords() {
	if (coordTimer) return
	coordTimer = setInterval(function () {
		const map = $("map")
		/* 0.7.4：巡检不能依赖 showCoords —— 格位层关掉后版图行动按钮仍要跟着缩放 */
		if (!map || document.hidden) return
		const w = map.getBoundingClientRect().width
		if (!w) return
		const s = w / MAP_W
		if (Math.abs(s - coordLastS) < 0.005) return
		syncCoordBadges(s)
	}, 250)
}
function renderCoords(v) {
	const box = $("fjcoords")
	if (!box) return
	box.innerHTML = ""
	box.hidden = !showCoords
	if (!showCoords) return
	const w = COORD_PX * SCALE
	v.paths.forEach(function (p) {
		p.spaces.forEach(function (s) {
			if (!s.center) return
			const xy = toMap(s.center[0], s.center[1])
			const n = el("div", "fj-coord")
			n.style.left = (xy[0] - w / 2) + "px"
			n.style.top = (xy[1] - w / 2) + "px"
			n.style.width = w + "px"
			n.style.height = w + "px"
			n.title = p.zh + " · 第 " + s.index + " 格 " + spaceLabel(s)
			box.appendChild(n)
		})
	})
	/* 首帧量不到尺寸时（隐藏/未布局）留待下一次 render 或巡检再算 */
	syncCoordBadges()
	watchCoords()
}
function renderPins(v) {
	const box = $("fjpins")
	if (!box) return
	box.innerHTML = ""
	box.hidden = !showLabels
	if (!showLabels) return
	v.paths.forEach(function (p) {
		p.spaces.forEach(function (s) {
			if (!s.center) return
			const xy = toMap(s.center[0], s.center[1])
			const pin = el("div", "fj-pin")
			pin.style.left = xy[0] + "px"
			/* 标注层默认关闭；开启时下移半个算子高，避免盖住算子贴图 */
			pin.style.top = (xy[1] + PIECE_PX * SCALE * 0.62) + "px"
			const here = p.army && p.army.space === s.index
			pin.innerHTML = "<b>" + esc(spaceLabel(s)) + "</b>" + (here ? "<i>" + esc(p.army.name) + "</i>" : "")
			pin.title = p.zh + " · " + spaceLabel(s)
			if (here) pin.classList.add("here")
			box.appendChild(pin)
		})
	})
}
function renderPending(v) {
	const m = $("pending")
	if (!m) return
	if (!v.pending || isReplay()) { m.hidden = true; return }
	m.hidden = false
	/* 2026-11-29 用户返修：待决弹窗三列 —— 左卡图 / 中事件说明（时间说明） / 右（路径提示 + 命中来源 + 选项）。
	 * 原 #pendcard/#pendprompt/#pendopts 三个 id 节点原样保留（SD 渲染器仍按 id 填内容）；
	 * 仅首次 FJ 渲染时惰性包一层 .fj-pendgrid 并给 .mbox 加 fj-pendcompact，SD 不跑本函数。 */
	const mbox = m.querySelector(".mbox")
	let grid = mbox && mbox.querySelector(".fj-pendgrid")
	if (!grid && mbox) {
		const pc0 = $("pendcard"), pp0 = $("pendprompt"), po0 = $("pendopts")
		if (pc0 && pp0 && po0) {
			grid = el("div", "fj-pendgrid")
			pc0.parentNode.insertBefore(grid, pc0)
			grid.appendChild(pc0)
			/* 2026-11-29 用户返修：中间只留事件说明（时间说明），命中来源与选项移到右列。 */
			const px = el("div"); px.id = "pendextra"; px.hidden = true; grid.appendChild(px)
			const side = el("div", "fj-pendside")
			side.appendChild(pp0)
			const ph = el("div"); ph.id = "pendhits"; ph.hidden = true; side.appendChild(ph)
			side.appendChild(po0)
			grid.appendChild(side)
			mbox.classList.add("fj-pendcompact")
		}
	}
	const c = v.card
	const pc = $("pendcard")
	if (pc) {
		pc.hidden = !c
		/* 0.10.6：左列只留卡图 + 卡名；玫瑰图与事件效果正文移到中列 #pendextra */
		pc.innerHTML = c ? '<div class="fj-pendcard">' +
			'<a class="fj-pendimg" href="' + cardFace(c) + '" target="_blank" rel="noopener" title="点击查看卡面原图"><img src="' + cardFace(c) + '" alt=""></a>' +
			'<div class="fj-pend-h"><span class="fj-pend-no">#' + c.no + "</span> <b>" + esc(c.titleZh || c.name || c.nameEn || "") + "</b></div>" +
			'</div>' : ""
		if (grid) grid.classList.toggle("no-card", !c)
	}
	const p = $("pendprompt")
	if (p) p.textContent = v.pending.prompt
	/* 0.10.6：命中结算中（hitQueue 非空）→ 中列补「本回合命中来源」[7.2.1] 明细，
	 * 弹窗内直接对上总数来源，不用再开路径浮窗 / 路径状态表。 */
	const ph = $("pendhits")
	if (ph) {
		const q = v.hitQueue && v.hitQueue[0]
		const pq = q && (v.paths || []).filter(function (x) { return x.id === q.id })[0]
		if (q && pq && pq.hitItems && pq.hitItems.length) {
			const sum = pq.hit == null ? "—" : pq.hit
			ph.hidden = false
			ph.innerHTML = '<div class="fj-ph-h"><b>' + esc(q.zh) + " · 本回合命中来源</b>" +
				'<span class="fj-ph-sum">合计 <b>' + sum + "</b>　尚需吸收 <b>" + q.left + "</b></span></div>" +
				'<div class="fj-hits">' + pq.hitItems.map(function (it) {
					const cls = it.n > 0 ? "plus" : (it.n < 0 ? "minus" : "zero")
					return '<span class="' + cls + '">' + esc(it.zh) + " " + (it.n > 0 ? "+" : "") + it.n + "</span>"
				}).join("") + '<span class="total">= ' + sum + "</span></div>"
		} else { ph.hidden = true; ph.innerHTML = "" }
	}
	/* 0.10.6：事件卡效果正文（限高滚动，命中结算时是背景信息，不把弹窗撑长） */
	const px = $("pendextra")
	if (px) {
		if (c) { px.hidden = false; px.innerHTML = '<h5 class="fj-ev-title">本回合事件卡 · 玫瑰图与效果</h5>' + cardPreviewBody(c) }
		else { px.hidden = true; px.innerHTML = "" }
	}
	const opts = $("pendopts")
	if (opts) {
		opts.innerHTML = ""
		v.pending.options.forEach(function (o) {
			const b = el("button", o.disabled ? "" : "primary", esc(o.zh))
			b.type = "button"
			b.disabled = !!o.disabled
			b.addEventListener("click", function () { send_action("resolve_choice", o.key) })
			opts.appendChild(b)
		})
	}
}
function renderOver(v) {
	const m = $("over")
	if (!m) return
	if (v.state !== "game_over" || isReplay()) { m.hidden = true; return }
	m.hidden = false
	const f = v.final || {}
	/* S10（配套 S5 final.schema）：按 schema 分派 full / vp / survival / cn-score。
	 * 本渲染只认 full；旧存档无 schema 按 full 处理（行为不变）；
	 * 其余 schema 属别的剧本，只给通用显示，不读专属字段。 */
	const fSchema = f.schema || "full"
	if (fSchema !== "full") {
		const h0 = m.querySelector("h3"); if (h0) h0.textContent = f.kindZh || v.result || "结算"
		const s0 = $("overscore"); if (s0) s0.textContent = f.kindZh || ""
		const ps = m.querySelectorAll("p"); if (ps[0]) ps[0].textContent = v.victory || ""
		const b0 = $("overbreak"); if (b0) b0.innerHTML = ""
		m.hidden = false
		return
	}
	m.querySelector("h3").textContent = v.result || "结算"
	const score = $("overscore")
	if (score) score.textContent = (f.score != null ? f.score + " " + (f.unit || "") : "") + (f.rating ? " · " + f.rating : "")
	const ps = m.querySelectorAll("p")
	if (ps[0]) ps[0].textContent = v.victory || ""
	const br = $("overbreak")
	if (br) {
		let html = (f.items || []).map(function (it) {
			return "<div>" + esc(it.zh) + "：<b>" + (it.n == null ? "未计入" : it.n) + "</b></div>"
		}).join("") + (f.note ? '<div class="fj-note">' + esc(f.note) + "</div>" : "")
		/* #28 [5.2]：七档结果点表；当前档按本次 OP 高亮，档位文字取规则层原样下发。 */
		const bands = v.victoryBands || []
		if (bands.length && f.score != null) {
			let now = bands.length - 1
			for (let i = 0; i < bands.length; i++) { if (bands[i].max == null || f.score <= bands[i].max) { now = i; break } }
			html += '<div class="fj-band-t">[5.2] 结果点等级（七档）</div><div class="fj-bands">' +
				bands.map(function (b, i) {
					return '<div class="fj-band' + (i === now ? " fj-band-now" : "") + '">' +
						"<b>" + esc(b.range || "") + "</b> " + esc(b.zh || "") +
						(b.desc ? ' <span class="fj-band-desc">' + esc(b.desc) + "</span>" : "") + "</div>"
				}).join("") + "</div>"
		}
		br.innerHTML = html
	}
	const hint = $("overhint")
	if (hint) hint.textContent = f.complete === false ? "部分计分，完整结果请按规则书 [5.2] 复核。" : ""
	const poster = $("overposter")
	if (poster) poster.hidden = true
}
/* 0.10.4：侧栏常驻「本卡速览」——整回合可见，解决命中时不用点开卡面弹窗也能对上事件效果与命中来源。
 * 头部只有「# + 中文名」（无英文副行 / 纪元标签，避免占位置），正文 = 玫瑰图 + 事件效果（cardPreviewBody）。
 * 作为 <aside> 首个子节点注入；平台只更新 roles/turn_info/log 三个子节点，本节点不会被覆盖。 */
function renderCardStrip(v) {
	/* 0.10.8 收口实机修复：$() 是 getElementById，而 <aside> 并无 id（见 play.html），
	 * 旧写法恒取到 null → 侧栏「本卡速览」及卡5 的历史风味文本从未渲染。
	 * 0.12.13：默认折叠成一行（标题 + 卡号·卡名），点「展开」才收起正文 ——
	 *   旧版 max-height:46% 常驻，把侧栏日志压到约 340px（与 HE v0.12.12 同类问题）。 */
	const aside = document.querySelector("aside")
	if (!aside) return
	let box = $("fjcardstrip")
	if (!box) {
		box = el("div", "fj-cardstrip")
		box.id = "fjcardstrip"
		aside.insertBefore(box, aside.firstChild)
		let m = "1"
		try { m = localStorage.getItem("fj:stripMin") === "0" ? "0" : "1" } catch (e) { }
		box.dataset.min = m
		if (m === "1") box.classList.add("min")
		box.addEventListener("click", function (ev) {
			const t = ev.target
			if (!t || !t.classList || !t.classList.contains("fj-cs-fold")) return
			const on = !box.classList.contains("min")
			if (on) box.classList.add("min"); else box.classList.remove("min")
			box.dataset.min = on ? "1" : "0"
			try { localStorage.setItem("fj:stripMin", on ? "1" : "0") } catch (e) { }
			const f = box.querySelector ? box.querySelector(".fj-cs-fold") : null
			if (f) f.textContent = on ? "展开" : "收起"
		})
	}
	const c = v && v.card
	const min = box.classList.contains("min")
	box.innerHTML = '<div class="fj-cs-h">本卡速览' +
		'<span class="fj-cs-brief">' + (c ? "#" + c.no + " " + esc(c.titleZh || c.name || c.nameEn || "") : "") + "</span>" +
		'<span class="fj-cs-fold">' + (min ? "展开" : "收起") + "</span></div>" +
		'<div class="fj-cs-body">' +
		(c
			? '<div class="fj-cs-card"><span class="fj-cs-no">#' + c.no + "</span> <b>" +
				esc(c.titleZh || c.name || c.nameEn || "") + "</b></div>" + cardPreviewBody(c)
			: '<div class="fj-cs-empty">本回合还没有翻开的事件卡。</div>') +
		"</div>"
}
function cardFace(c) { return "art/fj/FirstJihad-Card" + c.no + ".jpg" }

function render(v) {
	if (!v) return
	lastV = v
	/* 待决 / 终局 / 回放 / 一帧防重发后：就地菜单一律收起，不弹遮罩 */
	if (v.pending || v.state === "game_over" || !v.actions || isReplay()) hidePopup()
	if (v.state === "game_over") { sel = null; selPath = null }
	document.body.classList.add("fj")
	renderInfo(v)
	renderCardStrip(v)
	renderButtons(v)
	renderActions(v)
	renderCoords(v)
	renderSetup(v)
	renderPins(v)
	renderPending(v)
	renderOver(v)
	/* 0.7.4：「局面」弹窗开着时随阶段推进刷新，避免显示上一阶段的旧数据 */
	const m = $("infoview")
	if (m && m.dataset.fjView === "situation" && !m.hidden) {
		m.querySelector(".ibody").innerHTML = situationHtml(v)
	}
}

/* ---------------- 信息 / 卡面弹窗 ---------------- */
function rulesHtml() {
	if (isAdvView(V())) {
		return '<div class="ihelp">' +
			"<p><b>回合</b>：A 事件 [6.0] → B 伊斯兰之家 [18.0]（须先打出伊斯兰法）→ C 阿拉伯 [7.0] → D 行动 [8.0] → E 回合结束 [14.0]。进阶 44 张卡（含 12 张方框卡；6 张红星卡另置，打出「正统引导之军」后洗入绿堆）、六条路径。</p>" +
			"<p><b>进阶要点</b>：非洲 / 高加索每回合各自动 +1 AP [16.1]；克尔白数 2–8 决定叙利亚人强度 [17.2]；穆贾希丁在路径上加克尔白数命中、用过即 −1 [17.5]；圣战 [17.6]；巴格特 [16.3]（全面关停路径 / 部分挡伊斯兰标记）；大帝 [16.5]；伊斯兰之家表 [18.0]（2d6 + 克尔白数）；犹太人与难民 [19.0]；拜占庭宗教与大公会议 [20.0]；贸易 [21.4]、穆斯林海军 [21.1]、大马士革 [21.2]；休战 [22.0]。</p>" +
			"</div>"
	}
	return '<div class="ihelp">' +
		"<p><b>回合</b>：A 事件 [6.0] → B 阿拉伯 [7.0] → C 行动 [8.0] → D 回合结束 [14.0]。基础游戏 38 张卡、4 条路径；#50 打出即终局，按 [5.2] 计 OP（A/B/C/D 四项全算）。</p>" +
		"<p><b>行动</b>：攻击 [8.3] / 整备 [8.4] / 海军战 [8.5.1]（只限希腊·地中海）/ 沿海袭扰 [8.5.2] / 骑兵袭扰 [8.6]（只限印度·帕提亚）/ 安抚 [8.9][8.10]（只限保加利亚·吐蕃）。低频动作分两处：有版图载体的（背水一战 [8.14]、皇帝巡幸、圣像 / 军区、进阶的撕毁休战，以及贸易 / 大马士革 / 索科特拉）挂在对应算子上，点算子即弹；无载体的（奖励 AP 代币 [8.15]、斯拉夫人）在行动条上，只在可用时出现。显示开关、路径状态表与完整局面在「功能」下拉。</p>" +
		"<p><b>命中</b>：按 [7.2.1] 完整清单——卡面玫瑰图（从王冠即希腊起逆时针）+ 红字掷骰 + 小国轨道 ±1 + 入侵土地穆斯林 +1 + 麦加强大 +1 + 地形（山地 −1 / 河流·海峡 −2）+ 军区 −1；<b>「伊斯兰抵消地形」[7.2.2] 已计入</b>。路径弹窗里逐项列出每个加减项。</p>" +
		"<p><b>战斗</b>：宗教判定按 [9.1.1]/[9.1.2]——同宗教或非宗教掷 1 骰，异宗教（含已皈依伊斯兰的土地）掷 2 骰取低；掷骰须 &gt; 军队数值。</p></div>"
}
function openInfo(title, html) {
	const m = $("infoview")
	if (!m) return
	hideSpaceTip()
	m.dataset.fjView = ""
	/* 2026-11-13（F01 用户裁决）：玩家侧不显示开发备注（尚未实装 / 待核 / 命中计算口径 / 素材授权）。 */
	m.querySelector(".ibody").innerHTML = html || rulesHtml()
	m.hidden = false
}
/* 0.7.9（批次 A / 裁决 #1）：齿轮菜单「辅助卡」入口的内联摘要。
 * 0.7.14（批次 F / T7）：正式内容已转为独立页面 aide-fj-zh.html；此页仅在
 *   新标签被浏览器拦截时作离线兜底，不再承诺后续挂载 PDF。 */
function aideHtml() {
	return '<div class="ihelp">' +
		"<p><b>辅助卡（Play Aid）</b>：完整中文版已随模组发布为独立页面 <code>aide-fj-zh.html</code>，" +
		"从齿轮菜单「辅助卡（独立页面）」或介绍页链接打开。</p>" +
		"<p>内容含：进阶行动顺序（Play Aid v1.1）、事件符号与裁决速查、进阶规则速查、" +
		"以及 vmod 2020 版基础辅助卡（行动顺序与设置 / 命中表）。</p>" +
		"<p class='fj-note'>本弹窗只是离线摘要——新标签页被浏览器拦截时才会显示。</p></div>"
}
/* 0.4.1：把 VASSAL 初设 38 枚算子逐枚列出，便于对照版图核图 */
function openSetup() {
	const m = $("infoview")
	if (!m) return
	const adv = isAdvView(V())
	m.dataset.fjView = "setup"
	m.querySelector("h3").textContent = adv ? "进阶开局布阵 · 54 枚算子（4 枚随状态联动）" : "基础开局布阵 · 38 枚算子"
	if (adv) {
		let html = '<div class="ihelp">' +
			'<p>进阶开局共 <b>54 枚</b>物理算子，已按初设落点 1:1 贴到版图（23 枚在六条路径土地格，31 枚在麦加盒 / 卡斯巴 / 技能轨 / 各状态盒）。' +
			'其中统治者与行动力共 4 枚会随游戏状态移到技能轨对应行，版图上不会重复出现。</p>' +
			'<p><b>6 枚伊斯兰标记</b>开局都在麦加盒；皈依后由状态层贴到该路径格。</p></div>' +
			'<div class="fj-setup-list">'
		PIECES_ADV_ALL.forEach(function (pc, i) {
			const loc = pc.loc || {}
			const where = loc.type === "space" ? (loc.path + " 第 " + loc.index + " 格 " + (loc.space || ""))
				: (loc.type === "zone" ? ("盒：" + loc.zone) : "未映射")
			html += '<div class="fj-setup-item"><img src="art/fj/' + esc(pc.front) + '" alt="">' +
				'<div><b>' + (i + 1) + '. ' + esc(pc.nameZh || pc.name) + '（' + esc(pc.name) + '）</b><br><span>' + esc(where) +
				'　版图坐标 (' + pc.x + ', ' + pc.y + ')</span>' +
				'<br><span>正 ' + esc(pc.front) + ' ／ 反 ' + esc(pc.back) + '</span></div></div>'
		})
		html += "</div>"
		m.querySelector(".ibody").innerHTML = html
		m.hidden = false
		return
	}
	let html = '<div class="ihelp">' +
		'<p>基础开局共 <b>38 枚</b>物理算子，已按初设落点 1:1 贴到版图；贴图取自 vmod 解包图库 <b>art/fj/</b>（95×95），按物理算子的正 / 反配对。</p>' +
		'<p><b>4 枚伊斯兰标记</b>开局在麦加盒正面朝上，皈依时跃入其路径第一块土地（辅助卡「四、游戏设置」），所以开局路径上没有标记；规则 [14.3] 允许无标记路径照常掷骰。</p>' +
		'<p>军队移动 / 皈依后会从初设位置撤下并贴到当前格；此图层只做呈现，不参与规则结算。</p></div>' +
		'<div class="fj-setup-list">'
	PIECES.forEach(function (pc, i) {
		html += '<div class="fj-setup-item"><img src="art/fj/' + esc(pc.front) + '" alt="">' +
			'<div><b>' + (i + 1) + '. ' + esc(pc.name) + '</b><br><span>版图坐标 (' + pc.x + ', ' + pc.y + ')</span>' +
			'<br><span>正 ' + esc(pc.front) + ' ／ 反 ' + esc(pc.back) + '</span></div></div>'
	})
	html += "</div>"
	m.querySelector(".ibody").innerHTML = html
	m.hidden = false
}
/* 0.7.14（F 批）：事件卡中文说明。
 * 数据来自 fj-data.js 的 EVENT_TOKEN / EVENT_ZH / EVENT_MECH（由 build_fj_data.py
 * 从已核的 02_事件卡/events_zh.md 生成）。这里只做展示，不新增任何译名：
 * 匹配不到的事件保留英文原名并标「暂无译文」。 */
const HIT_ZH = { yellow: "黄", purple: "紫", blue: "蓝", brown: "棕", grey: "灰", black: "黑" }
function normTok(s) {
	return String(s || "").toUpperCase()
		.replace(/[ÜÚÛ]/g, "U").replace(/[ÉÈÊ]/g, "E")
		.replace(/[^A-Z0-9' :!.\-]/g, "").replace(/\s+/g, " ").trim()
}
function eventInfo(token) {
	const m = D.EVENT_TOKEN && D.EVENT_TOKEN[token]
	if (m && m.kind === "named") {
		const e = (D.EVENT_ZH || {})[m.key] || {}
		return {
			zh: e.zh || "", en: e.en || token, mark: e.mark || "",
			text: e.text || [], note: m.note || "", kind: "named",
		}
	}
	if (m && m.kind === "mech") {
		return { zh: "", en: token, mark: "", text: [m.zh], note: "", kind: "mech" }
	}
	return { zh: "", en: token, mark: "", text: [], note: "", kind: "none" }
}
function cardEventsHtml(c) {
	const tokens = String(c.events || "").split("|").map(function (x) { return x.trim() }).filter(Boolean)
	if (!tokens.length) return "<p>本卡没有印刷事件。</p>"
	const reds = String(c.redEvents || "").split("|").map(normTok)
	let html = ""
	tokens.forEach(function (t) {
		const it = eventInfo(t)
		const red = reds.indexOf(normTok(t)) >= 0
		const tags = []
		if (it.mark) tags.push('<i class="fj-ev-tag">' + esc(it.mark) + "</i>")
		if (red) tags.push('<i class="fj-ev-tag red">红色进阶事件</i>')
		/* 0.7.14：具名事件查无译文时也标「暂无译文」，与未识别 token 同一红线（不臆造译名） */
		if (it.kind === "none" || (it.kind === "named" && !it.zh)) tags.push('<i class="fj-ev-tag warn">暂无译文</i>')
		const body = it.text && it.text.length
			? it.text.map(function (p) { return "<p>" + esc(p) + "</p>" }).join("")
			: (it.kind === "named" ? '<p class="fj-ev-empty">（卡面只印事件名，细则见规则书）</p>' : "")
		html += '<div class="fj-ev"><div class="fj-ev-h">' +
			(it.zh ? "<b>" + esc(it.zh) + "</b>" : "") +
			"<code>" + esc(t) + "</code>" + tags.join("") + "</div>" +
			'<div class="fj-ev-t">' + body + "</div>" +
			(it.note ? '<div class="fj-ev-note">' + esc(it.note) + "</div>" : "") + "</div>"
	})
		return html
	}
/* 0.10.4：六路径玫瑰图（与 openCard 同源，抽出复用）。基础局忽略黄/棕两格（标注「仅进阶」）。 */
function cardRoseHtml(c) {
	const ROSE = [
		{ key: "purple", zh: "希腊", color: "#6b4b8a" },
		{ key: "blue", zh: "地中海", color: "#2f5f9e" },
		{ key: "brown", zh: "非洲", color: "#8a5a2b", adv: true },
		{ key: "grey", zh: "印度", color: "#6b6b6b" },
		{ key: "black", zh: "帕提亚", color: "#222" },
		{ key: "yellow", zh: "高加索", color: "#c9a227", adv: true },
	]
	return ROSE.map(function (r) {
		const it = (c.hits || {})[r.key] || {}
		const raw = it.raw != null && it.raw !== "" ? String(it.raw) : "—"
		return '<span class="fj-rose' + (r.adv ? " adv" : "") + '" title="' + esc(r.zh) + " 路径命中" +
			(r.adv ? "（仅进阶使用）" : "") + '">' +
			'<i style="background:' + r.color + '"></i>' + esc(r.zh) + "<b>" + esc(raw) + "</b></span>"
	}).join("")
}
/* 0.10.4：轻量卡面预览正文（侧栏速览 / 待决弹窗空区共用）。
 * 只含 玫瑰图 + 事件效果；不含英文副行与纪元/归属标签（那些留给完整卡面弹窗，避免占位置）。 */
/* 0.10.8（卡5）：事件卡历史文本（卡面棕色框设计师见解）。
 * flavor_zh 优先；缺译（flavor_zh 空但 flavor 有）回退英文并标「（暂无译文）」；
 * 有中文译文时附带 flavorZhStatus 角标（默认「待核」，待用户逐条核对）。缺字段不抛错。 */
function fjFlavorHtml(c) {
	if (!c) return ""
	const zh = c.flavor_zh || ""
	const en = c.flavor || ""
	if (!zh && !en) return ""
	/* 2026-11-13 F01：flavorZhStatus 是译文核对状态（内部登记），玩家侧不显示角标；
	 * 数据层字段原样保留，供项目内逐条核对，不因显示改动而丢失。 */
	if (zh) {
		return '<div class="fj-flavor"><span class="fj-flavor-zh">' + esc(zh) + "</span></div>"
	}
	return '<div class="fj-flavor"><span class="fj-flavor-en">' + esc(en) + "</span>" +
		'<span class="fj-flavor-status">（暂无译文）</span></div>'
}
function cardPreviewBody(c) {
	if (!c) return '<p class="fj-note">本回合还没有翻开的事件卡。</p>'
	return '<div class="fj-rosebox"><span class="fj-roselabel">玫瑰图</span>' + cardRoseHtml(c) + "</div>" +
		'<div class="fj-rosenote">按战略顺序排列；标注「仅进阶」的非洲 / 高加索在基础局忽略 [7.1.1]</div>' +
		'<h5 class="fj-ev-title">事件效果（中文说明）</h5>' +
		cardEventsHtml(c) +
		fjFlavorHtml(c)
}
function openCard() {
	const m = $("infoview")
	if (!m) return
	hideSpaceTip()
	m.dataset.fjView = ""
	const v = V()
	const c = v && v.card
	m.querySelector("h3").textContent = "当前事件卡"
	if (!c) {
		m.querySelector(".ibody").innerHTML = "<p>本回合还没有翻开的事件卡。</p>"
		m.hidden = false
		return
	}
	/* 0.10.1（用户「调整一下事件卡排布」）：信息分组重排——
	 * 标题（中文优先 + 英文副行 + 纪元徽标 + 基础/进阶标记）→ AP 分东西 → 玫瑰图按战略顺序
	 * （希腊→地中海→非洲→印度→帕提亚→高加索）做成六格色块 → 事件效果 → 折叠记录。 */
	const roseHtml = cardRoseHtml(c)
	const apW = c.ap && c.ap.west != null ? c.ap.west : "—"
	const apE = c.ap && c.ap.east != null ? c.ap.east : "—"
	const zhTitle = c.titleZh || ""
	const tags = []
	if (c.boxed) tags.push('<i class="fj-ev-tag red">进阶专用·基础局移除</i>')
	if (c.redStar) tags.push('<i class="fj-ev-tag">红星卡（基础局当普通卡）</i>')
	/* 2026-11-29：50/50 卡名已有中文，旧的「中文卡名待译」角标不再出现。 */
	const notes = (v.eventNotes || []).filter(function (x) {
		return x && x.indexOf("已全部自动结算") < 0
	})
	const notesHtml = notes.length
		? '<details class="fj-evnotes"><summary>本卡事件处理记录（' + notes.length + "）</summary><ul>" +
			notes.map(function (x) { return "<li>" + esc(x) + "</li>" }).join("") + "</ul></details>"
		: ""
	m.querySelector(".ibody").innerHTML =
		'<div class="fj-cardview">' +
		'<a class="fj-cardimg" href="' + cardFace(c) + '" target="_blank" rel="noopener" ' +
		'title="点击查看卡面原图（印刷的历史段落在这里）"><img src="' + cardFace(c) + '" alt=""></a>' +
		'<div class="fj-cardmain">' +
		'<div class="fj-cardhead"><span class="fj-cardno">#' + c.no + "</span>" +
		"<b>" + esc(zhTitle || c.nameEn || "") + "</b></div>" +
		(zhTitle ? '<p class="fj-carden">' + esc(c.nameEn || "") + "</p>" : "") +
		'<div class="fj-cardtags"><span class="fj-cardepoch">纪元 ' + esc(c.epochRaw || c.epoch || "") + "</span>" + tags.join("") + "</div>" +
		'<div class="fj-cardmeta"><div class="fj-ap"><span>AP</span>西 <b>' + esc(apW) + "</b> ｜ 东 <b>" + esc(apE) + "</b></div>" +
		'<div class="fj-rosebox"><span class="fj-roselabel">玫瑰图</span>' + roseHtml + "</div>" +
		'<div class="fj-rosenote">按战略顺序排列；标注「仅进阶」的非洲 / 高加索在基础局忽略 [7.1.1]</div></div>' +
		'<h5 class="fj-ev-title">事件效果（中文说明）</h5>' +
		cardEventsHtml(c) +
		fjFlavorHtml(c) +
		notesHtml +
		"</div></div>"
	m.hidden = false
}

/* 0.7.15（G 批 / 反馈#10）：游戏牌表——50 张事件卡全表 + 状态列（当前 / 已弃 / 未抽）。
 * 「已弃」按打出顺序（view.discardIds，G 批新增下发）；「未抽」只表示尚未出现，
 * 不揭示牌堆顺序（隐藏信息）。入口：功能下拉 + 顶栏「牌堆」KPI 点击。 */
function openDeckTable() {
	const m = $("infoview")
	if (!m) return
	hideSpaceTip()
	m.dataset.fjView = "decktable"
	m.querySelector("h3").textContent = "游戏牌表 · 50 张事件卡"
	const v = V()
	if (!v) { m.querySelector(".ibody").innerHTML = "<p>暂无对局数据。</p>"; m.hidden = false; return }
	const discardSet = {}
	;(v.discardIds || []).forEach(function (id) { discardSet[String(id)] = 1 })
	const curId = v.card && v.card.id != null ? String(v.card.id) : null
	const evSummary = function (c) {
		const toks = String(c.events || "").split("|").map(function (s) { return s.trim() }).filter(Boolean)
		return toks.map(function (t) {
			const it = eventInfo(t)
			return it && it.zh ? it.zh : t
		}).join("；") || "—"
	}
	const rows = D.CARDS.map(function (c) {
		const id = String(c.id)
		let st = "未抽", cls = "fj-deck-todo"
		if (curId != null && id === curId) { st = "当前"; cls = "fj-deck-cur" }
		else if (discardSet[id]) { st = "已弃"; cls = "fj-deck-done" }
		const tags = []
		if (c.boxed) tags.push("框·基础局移除")
		if (c.redStar) tags.push("红星")
		return '<tr class="' + cls + '">' +
			"<td>" + c.no + "</td>" +
			"<td>" + esc(DECK_EPOCH_ZH[c.epoch] || c.epoch) + "</td>" +
			"<td>" + esc(c.title_zh || c.title_en || "—") + "</td>" +
			"<td>" + esc(evSummary(c)) +
			(tags.length ? ' <i class="fj-ev-tag">' + esc(tags.join("/")) + "</i>" : "") + "</td>" +
			"<td>" + st + "</td></tr>"
	}).join("")
	const deckLine = (v.decks || []).map(function (d) {
		return (DECK_EPOCH_ZH[d.epoch] || d.epoch) + " " + d.count
	}).join(" / ")
	m.querySelector(".ibody").innerHTML =
		'<div class="fj-decktable">' +
		'<p class="fj-note">「已弃」按打出的先后排列；「未抽」只表示尚未出现，不揭示牌堆顺序（隐藏信息）。' +
		"当前牌堆剩余：" + esc(deckLine || "—") + "。点表里的卡可看该卡事件细节（当前卡）。</p>" +
		'<table><thead><tr><th>#</th><th>纪元</th><th>卡名</th><th>事件</th><th>状态</th></tr></thead>' +
		"<tbody>" + rows + "</tbody></table></div>"
	m.hidden = false
}

/* 0.7.6 防御：同一页面若从 FJ 切回苏维埃的黎明（不刷新），把被移走的
 * 「下一阶段」还原到 #stagebar、撤掉 FJ 专属图标与注入的菜单项，保证 SD 零影响。 */
function restoreSDToolbar() {
	restoreNextPhase()
	const row = $("fjtoolrow")
	if (row && row.parentNode) row.parentNode.removeChild(row)
	const more = $("fjbtnMore")
	if (more && more.parentNode) more.parentNode.removeChild(more)
	const cardBtn = $("fjbtnCard")
	if (cardBtn && cardBtn.parentNode) cardBtn.parentNode.removeChild(cardBtn)
	/* 0.7.15（G 批）：#stagebar 上的「↩ 撤销」也一并撤掉，苏维埃的黎明零残留 */
	const ub = $("fjundo")
	if (ub && ub.parentNode) ub.parentNode.removeChild(ub)
	/* 0.7.13（T5）：行动条上的 FJ 专属按钮整组撤掉，苏维埃的黎明零残留 */
	const ex = $("fjextra")
	if (ex && ex.parentNode) ex.parentNode.removeChild(ex)
	/* 0.10.4：侧栏「本卡速览」一并撤掉，苏维埃的黎明零残留 */
	const cs = $("fjcardstrip")
	if (cs && cs.parentNode) cs.parentNode.removeChild(cs)
	removeDocMenu()
	const m = $("fjtoolmenu")
	if (m) m.hidden = true
	const st = $("fjspacetip")
	if (st && st.parentNode) st.parentNode.removeChild(st)
}
/* ---------------- 覆盖平台钩子 ---------------- */
/* 0.7.12（批次 D 顺带修 T1 遗留）：平台 common/client.js 在加载时把 document.title
 * 缓存进全局 var game_title，之后 update_title() 每次都按它重写标题，所以模块在
 * on_init 里直接改 document.title 会被覆盖回「四面楚歌」。这里连缓存一起改写，
 * 再请平台按新标题刷新一次；拿不到平台函数时静默跳过，不报错。 */
function setDocTitle(zh) {
	document.title = zh
	try {
		if (typeof window.game_title === "string") window.game_title = zh
		if (typeof window.update_title === "function") window.update_title()
	} catch (e) {}
}
window.on_init = function (scenario, options, static_view) {
	if (isFJScenario(scenario)) {
		cur = "fj"
		curScenario = scenario
		try { sessionStorage.setItem("sos:scenario", scenario) } catch (e) {}
		document.body.classList.add("fj")
		setDocTitle("四面楚歌 · 第一次吉哈德")
		applyFJBoard()
		build()
		bind()
		/* on_init 不依赖 static_view（真站可能不下发） */
		return
	}
	cur = "sd"
	curScenario = scenario
	document.body.classList.remove("fj")
	document.documentElement.classList.remove("fjpre")
	document.body.classList.add("sd")
	try { sessionStorage.setItem("sos:scenario", scenario || "sd") } catch (e) {}
	setDocTitle("四面楚歌 · 苏维埃的黎明")
	/* 清掉上一局（FJ）可能残留的 #map 内联背景，交回 body.sd #map 控制 */
	var _m = $("map"); if (_m) { _m.style.backgroundImage = ""; _m.style.backgroundSize = "" }
	restoreSDToolbar()
	if (SD.init) return SD.init.apply(this, arguments)
}
window.on_update = function () {
	const v = V()
	/* 分派优先级：on_init 已判定的 cur（权威）＞ 记住的 curScenario ＞ view.scenario。
	 * 只要任一为 FJ 即走 FJ 分支，避免 view.scenario 偶发缺失/陈旧（如旧存档、重连时序）
	 * 导致误入 SD 分支——后者会 restoreSDToolbar() 撤掉 FJ 工具条（菜单风格回退）、
	 * 跳过 FJ render（当前卡冻结）、并可能残留 SD 的内联苏维埃背景。 */
	if (cur === "fj" || isFJScenario(curScenario) || (v && isFJScenario(v.scenario))) {
		cur = "fj"
		document.body.classList.add("fj")
		try { sessionStorage.setItem("sos:scenario", curScenario || (v && v.scenario) || "first-jihad") } catch (e) {}
		applyFJBoard()
		build()
		/* 0.7.8：同页从 SD 切回 FJ 时 build() 已因 built 标记早退，
		 * 齿轮菜单项与「功能」按钮需按需补回（均为幂等操作）。
		 * 0.7.14：新增的「当前事件卡」按钮也一并纳入补挂条件。 */
		if (!$("fjbtnMore") || !$("fjbtnCard")) buildToolbarRow()
		bind()
		render(v)
		/* G31（S4）：通用未上场托盘。FJ 未上场棋子盒里的算子已在版图上渲染，
		 * 无独立闲置数据 → 只挂空托盘标待核，绝不编造算子（裁决 3）。 */
		if (window.SOSTray) window.SOSTray.mount($("map"), [], "未上场算子 · 第一次吉哈德")
		return
	}
	document.body.classList.remove("fj")
	document.documentElement.classList.remove("fjpre")
	document.body.classList.add("sd")
	try { sessionStorage.setItem("sos:scenario", curScenario || "sd") } catch (e) {}
	/* 清掉上一局（FJ）可能残留的 #map 内联背景，交回 body.sd #map 控制 */
	var _m2 = $("map"); if (_m2) { _m2.style.backgroundImage = ""; _m2.style.backgroundSize = "" }
	restoreSDToolbar()
	if (SD.update) return SD.update.apply(this, arguments)
}
window.on_log = function (text, i) {
	const v = V()
	/* 执行卡4：本剧本分支交给 play.js 的统一分类（按 view.scenario 选 FJ 表，
	 * 旧 fj-log-turn/card/hit 类名由 makeLogNode 同挂作兼容别名）。链不断：
	 * 非 FJ 仍原样回落 SD.log，makeLogNode 缺失时也回落旧链。 */
	if (cur === "fj" || (v && isFJScenario(v.scenario))) {
		if (typeof window.makeLogNode === "function") return window.makeLogNode(text, i)
		return SD.log ? SD.log.apply(this, arguments) : null
	}
	return SD.log ? SD.log.apply(this, arguments) : null
}
})()
