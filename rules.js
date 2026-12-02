"use strict"
/* 苏维埃的黎明 · RTT 模组 —— K-01 契约壳 + K-04 回合主干 + K-05 卡牌分派 + K-06 白军自动化
 *
 * 阶段 27（2026-11-06）K-04：政见分歧表 [8.0] / 重建红军表 [7.5] / 战线移除 [10.1.3]
 *   与七个重建标记。
 * 阶段 28（2026-11-07）K-05：把 cards.csv 的 effect_args 全部接进分派——
 *   · 通用 op：CONDITIONAL（掷骰分支）、CHOICE（待决选择）、LOOP_STEPS、LOSE_GAME
 *   · [10.2] 规则层补充：卡 #8 接受/拒绝条约（R099，拒绝改用地图印卡）、
 *     #21 沙皇（1–3 格解救 / 4–5 格处决）、#27 世界大战标记、#40 目标：莫斯科循环、
 *     #46 强化彼得格勒（要塞标记）、#51 寇松线、#53 东部战线换面
 *   · 可选撤退（5 张 REMOVE_FRONT_ROLL）改为待决，不再自动执行
 *   · [7.1] 政治等级 DRM 上限 +1；[7.4.2] 政治 ≥7 协约国畏缩不推进
 * 阶段 29（2026-11-07）K-06：单人局的三种「白军自动化」交互——
 *   · [7.5.1] 契卡：抽牌后问「洗回换 2 点行动点」，用掉后标记回重建表
 *   · [7.5.7]A 黄金储备：白军阶段推进前拦截（只拦会进危机格 / 攻入莫斯科的那次）
 *   · [7.5.7]B 黄金储备：攻势 / 政治行动 / 重建红军失败后重掷
 *   · 白军阶段改成「计划队列」：先预告每条战线会去哪，再逐条执行（可被待决打断并续跑）
 *   · [7.5.5] 共产党员颠覆活动：新时代卡牌加入牌库时自动放回重建表
 *
 * 数据：./data.js（cards/coordinates/counters）、./tables.js（版图印刷表格）
 */
/* 双端加载：Node（tests / 打包 / 平台 replay.js 的 Function 加载器）走 module.exports；
 * 浏览器（平台 play.html）直接 <script src="rules.js"> 即可，API 挂到 window.RULES。
 * 0.4.0：第二个剧本「第一次吉哈德」按 scenario 分派到 ./fj-rules.js（薄代理，本文件原有
 * 苏维埃的黎明逻辑一律不改）。浏览器侧要求在 rules.js 之前先加载 fj-data.js / fj-rules.js。 */
;(function (root, factory) {
	/* 0.7.1：服务端（平台 Node / 沙箱 loader）加载 rules.js 时，若 loader 不认识
	 * 第二个剧本新增的 ./fj-rules.js（或 ./fj-data.js）依赖，require 会抛错，
	 * 导致整段 factory 中断、module.exports 停在空对象 {} —— 后果是平台拿到的
	 * RULES[title] 没有 setup / scenarios，于是「创建对局」报
	 *   TypeError: RULES[game.title].adj.setup is not a function
	 * 且剧本下拉消失（只剩默认剧本）。
	 * 防御：只对「非核心、可降级」的 fj 引擎做 try/catch 兜底；核心 data.js / tables.js
	 * 仍正常 require（苏维埃的黎明必须它们）。FJ 缺省为空壳 —— 苏维埃的黎明完全不受
	 * 影响，第一次吉哈德仅在 fj 引擎真的没加载到时才报错（而不是连累整模块崩）。 */
	function __safe_require(p) {
		try { return require(p) } catch (e) { if (typeof console !== "undefined") console.error("[rules] 可选依赖加载失败（已降级）:", p, e && e.message); return {} }
	}
	if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./data.js"), require("./tables.js"), __safe_require("./sd-rules.js"), __safe_require("./fj-rules.js"), __safe_require("./os-rules.js"), __safe_require("./wmte-rules.js"), __safe_require("./he-rules.js"), __safe_require("./cn-rules.js"), __safe_require("./heos-rules.js"))
	else root.RULES = factory(root.data, root.TABLES, root.SD_RULES, root.FJ_RULES, root.OS_RULES, root.WMTE_RULES, root.HE_RULES, root.CN_RULES, root.HEOS_RULES)
})(typeof globalThis !== "undefined" ? globalThis : this, function (data, TABLES, SD, FJ, OS, WMTE, HE, CN, HEOS) {
const exports = {}

/* 会话 3（2026-11-28）：SD 规则主体已迁至 ./sd-rules.js，本文件只保留六剧本分派。
 * SD 引擎走 __safe_require 可降级；下列常量仅在 SD 引擎缺失时兜底，不连累其余五剧本。 */
const ROLE = "苏维埃"
const SD_ID = "soviet-dawn"
const SD_SCENARIOS = (SD && Array.isArray(SD.scenario_list) && SD.scenario_list.length)
	? SD.scenario_list
	: [{ id: SD_ID, zh: "苏维埃的黎明", name: "苏维埃的黎明",
		sub: "1918–1921 苏俄内战 · 单人", board: "art/board.jpg" }]
function sdReady() { return !!(SD && typeof SD.setup === "function") }


/* ---------------- 对外接口 ---------------- */
/* 0.4.0：同模块第二个剧本。一个 title = 一个模块目录 = 大厅一个游戏，剧本是同目录内的
 * scenario 变体，故这里追加到 scenario_list，由平台创建页下拉选择；默认剧本仍是苏维埃的黎明。
 * 0.7.0：创建页改「先选作品，再选规则模式」——「第一次吉哈德」在下拉里只出现一次，
 * 「基础 / 进阶」由 create.html 的普通表单字段 mode 决定（平台官方机制：create.html 字段 → options）。
 * 进阶仍保留独立 scenario id `first-jihad-advanced`，只用于旧存档 / 回放兼容，不再进创建下拉。 */
const FJ_ID = "first-jihad"
const FJ_ADV_ID = "first-jihad-advanced"
/* 2026-11-13（总纲 U-03）：优先用 fj-rules.js 自己导出的 scenario_list；读不到（引擎降级）
 * 才回退本常量。五个剧本的注册方式因此一致，且元数据不再有两份可漂移的副本。 */
const FJ_SCENARIOS = (FJ && Array.isArray(FJ.scenario_list) && FJ.scenario_list.length)
	? FJ.scenario_list
	: [{
		id: FJ_ID, zh: "第一次吉哈德", name: "第一次吉哈德",
		sub: "632–750 伊斯兰崛起 · 单人 · 基础/进阶（创建时选「规则模式」）",
		board: "art/fj/FirstJihadMap-65.JPG",
	}]
/* 0.8.0：第三个剧本「奥斯曼的日落」。同模块 scenario 变体，不新建 title / 模块目录。
 * 版本口径（用户 2026-11-10）：规则书 2.5 为新版权威、TTS 素材为旧版可玩基线，
 * 差异逐项登记 OS_DATA.NOTES 待核，不擅自统一。 */
const OS_ID = "ottoman-sunset"
const OS_SCENARIOS = [{
	id: OS_ID, zh: "奥斯曼的日落", name: "奥斯曼的日落",
	sub: "1914–1918 一战近东 · 单人 · 旧版素材 48 张事件卡",
	board: "art/os/board.png",
}]
function osReady() { return !!(OS && typeof OS.setup === "function") }
function isOS(x) {
	if (!x) return false
	return x.scenario === OS_ID || x === OS_ID || x.id === OS_ID
}
/* 0.10.0：第四个剧本「我们必须禀报天皇」。同模块 scenario 变体，不新建 title / 模块目录。
 * 元数据必须硬编码：本 UMD 工厂不传 WMTE_DATA（wmte-rules.js 自己 require wmte-data.js），
 * 版图路径按实际资产 art/wmte/board.jpg（不是 .png）。规则层本轮仅骨架闭环（P5 再补）。 */
const WMTE_ID = "wmte"
const WMTE_SCENARIOS = [{
	id: WMTE_ID, zh: "我们必须禀报天皇", name: "我们必须禀报天皇",
	sub: "1941-1945 太平洋战争 · 单人 · 60 张事件卡（标准版 + 扩展包）",
	board: "art/wmte/board.jpg",
}]
function wmteReady() { return !!(WMTE && typeof WMTE.setup === "function") }
function isWMTE(x) {
	if (!x) return false
	return x.scenario === WMTE_ID || x === WMTE_ID || x.id === WMTE_ID
}
/* 0.12.0：第五个剧本「哈布斯堡的月蚀」。同模块 scenario 变体，不新建 title / 模块目录。
 * 元数据必须硬编码（本 UMD 工厂不传 HE_DATA，he-rules.js 自己 require he-data.js）。
 * 规则层为完整可玩版：50 张卡 / 8 阶段 / 五战线 / 民族忠诚 / National Will / 皇帝会战。 */
const HE_ID = "he"
const HE_SCENARIOS = [{
	id: HE_ID, zh: "哈布斯堡的月蚀", name: "哈布斯堡的月蚀",
	sub: "1914–1918 奥匈帝国 · 单人 · 50 张事件卡 / 五战线 / 民族忠诚",
	board: "art/he/board.png",
}]
function heReady() { return !!(HE && typeof HE.setup === "function") }
function isHE(x) {
	if (!x) return false
	return x.scenario === HE_ID || x === HE_ID || x.id === HE_ID
}
/* 0.12.23：第六个剧本「残酷的必要性」。同模块 scenario 变体，不新建 title / 模块目录。
 * 元数据优先用 cn-rules.js 导出的 scenario_list；规则层为可玩版：48 事件卡 / 成就卡 /
 * 4 阶段 / 6 政治轨 / Zeal / 战术战斗 / 胜负 7 档。卡名/待核项内部占位、玩家侧不显示。 */
const CN_ID = "cruel-necessity"
const CN_SCENARIOS = (CN && Array.isArray(CN.scenario_list) && CN.scenario_list.length)
	? CN.scenario_list
	: [{ id: CN_ID, zh: "残酷的必要性", name: "残酷的必要性",
		sub: "1640–1653 英国内战 · 单人 · 48 事件卡 / 成就卡 / 6 政治轨",
		board: "art/cn/board.png" }]
function cnReady() { return !!(CN && typeof CN.setup === "function") }
function isCN(x) {
	if (!x) return false
	const id = (typeof x === "string") ? x : (x.id || x.scenario)
	return id === CN_ID || id === "cn-first" || id === "cn-second" || id === "cn-third"
}
/* 0.12.78（2026-12-01）：第七个剧本 = HE×OS 双人合战。不是新 title / 新目录：
 * 同一个 states-of-siege 模块内的 scenario 变体，联机两席位（奥匈 / 奥斯曼）。
 * 元数据优先用 heos-rules.js 的 scenario_list；引擎缺失时回退下列常量。
 * 注意：id「he-os-combined」以 he 开头，分派必须先判 isHEOS 再判 isHE（he-play.js
 * 的 indexOf("he")===0 误命中问题同源，已在前端由 heos-play.js 中性 id 化解）。 */
const HEOS_ID = "he-os-combined"
const HEOS_SCENARIOS = (HEOS && Array.isArray(HEOS.scenario_list) && HEOS.scenario_list.length)
	? HEOS.scenario_list
	: [{ id: HEOS_ID, zh: "哈布斯堡的月蚀·双人合战", name: "哈布斯堡的月蚀·双人合战",
		sub: "1914–1918 HE + OS 合并局 · 联机两席位 · 规则书 [14.0]–[14.10]",
		board: "art/he/board.png" }]
function heosReady() { return !!(HEOS && typeof HEOS.setup === "function") }
function isHEOS(x) {
	if (!x) return false
	const id = (typeof x === "string") ? x : (x.id || x.scenario)
	return id === HEOS_ID
}
function isFJ(x) {
	if (!x) return false
	return x.scenario === FJ_ID || x.scenario === FJ_ADV_ID ||
		x === FJ_ID || x === FJ_ADV_ID || x.id === FJ_ID || x.id === FJ_ADV_ID
}
/* 创建参数 → 实际剧本：
 *   scenario = first-jihad + options.mode = "advanced" → first-jihad-advanced（进阶引擎）
 *   scenario = first-jihad + 缺省 mode                → first-jihad（基础）
 *   旧存档 / 回放直接带 first-jihad-advanced           → 原样进阶
 * 归一化成字符串 id，state.scenario 与 view.scenario 因此始终是「实际剧本」。 */
function fjScenarioOf(scenario, options) {
	if (!scenario) return scenario
	const id = (typeof scenario === "string") ? scenario : scenario.id
	if (id === FJ_ADV_ID) return FJ_ADV_ID
	if (id === FJ_ID) return (options && String(options.mode) === "advanced") ? FJ_ADV_ID : FJ_ID
	return id
}
/* 2026-11-22 C 段（对齐 FJ 骨架）：CN 战役下拉 options.mode → 三短剧本 id。
 * 创建页只暴露主 id cruel-necessity；mode=first/second/third 映射成 cn-*，
 * CN.setup（B 段已按 D.SCENARIOS[id] 打 patch）零改动。直连/回放带 cn-* id 原样。 */
const CN_MODE_IDS = { first: "cn-first", second: "cn-second", third: "cn-third" }
function cnScenarioOf(scenario, options) {
	if (!scenario) return scenario
	const id = (typeof scenario === "string") ? scenario : scenario.id
	if (CN_MODE_IDS[id]) return id
	if (id === CN_ID) {
		const m = options && CN_MODE_IDS[String(options.mode)]
		return m || CN_ID
	}
	return id
}

exports.scenarios = SD_SCENARIOS.map(s => s.id).concat(FJ_SCENARIOS.map(s => s.id), OS_SCENARIOS.map(s => s.id), WMTE_SCENARIOS.map(s => s.id), HE_SCENARIOS.map(s => s.id), HEOS_SCENARIOS.map(s => s.id), CN_SCENARIOS.map(s => s.id))
exports.scenario_list = SD_SCENARIOS.concat(FJ_SCENARIOS, OS_SCENARIOS, WMTE_SCENARIOS, HE_SCENARIOS, HEOS_SCENARIOS, CN_SCENARIOS)
exports.default_scenario = "soviet-dawn"
exports.is_random_scenario = function () { return false }

exports.roles = function (scenario, options) {
	if (isHEOS(scenario)) return heosReady() ? HEOS.roles(scenario, options) : [ROLE]
	if (isCN(scenario)) return cnReady() ? CN.roles(cnScenarioOf(scenario, options), options) : [ROLE]
	if (isHE(scenario)) return heReady() ? HE.roles(HE_ID, options) : [ROLE]
	if (isWMTE(scenario)) return wmteReady() ? WMTE.roles(WMTE_ID, options) : [ROLE]
	if (isOS(scenario)) return osReady() ? OS.roles(OS_ID, options) : [ROLE]
	if (isFJ(scenario)) return FJ.roles(fjScenarioOf(scenario, options), options)
	// 单人局：只给玩家 1 个座位（部署说明 §196 先例）。options 透传验证见 P-017。
	return sdReady() ? SD.roles(scenario, options) : [ROLE]
}

exports.setup = function (seed, scenario, options) {
	if (isHEOS(scenario)) return heosReady() ? HEOS.setup(seed, HEOS_ID, options) : null
	if (isCN(scenario)) return cnReady() ? CN.setup(seed, cnScenarioOf(scenario, options), options) : null
	if (isHE(scenario)) return heReady() ? HE.setup(seed, HE_ID, options) : null
	if (isWMTE(scenario)) return wmteReady() ? WMTE.setup(seed, WMTE_ID, options) : null
	if (isOS(scenario)) return osReady() ? OS.setup(seed, OS_ID, options) : null
	if (isFJ(scenario)) return FJ.setup(seed, fjScenarioOf(scenario, options), options)
	if (!sdReady()) return null
	return SD.setup(seed, scenario, options)
}

exports.action = function (state, player, action, arg) {
	if (isHEOS(state)) return heosReady() ? HEOS.action(state, player, action, arg) : state
	if (isCN(state)) return cnReady() ? CN.action(state, player, action, arg) : state
	if (isHE(state)) return heReady() ? HE.action(state, player, action, arg) : state
	if (isWMTE(state)) return wmteReady() ? WMTE.action(state, player, action, arg) : state
	if (isOS(state)) return osReady() ? OS.action(state, player, action, arg) : state
	if (isFJ(state)) return FJ.action(state, player, action, arg)
	if (!sdReady()) return state
	return SD.action(state, player, action, arg)
}

exports.view = function (state, player) {
	if (isHEOS(state)) return heosReady() ? HEOS.view(state, player) : null
	if (isCN(state)) return cnReady() ? CN.view(state, player) : null
	if (isHE(state)) return heReady() ? HE.view(state, player) : null
	if (isWMTE(state)) return wmteReady() ? WMTE.view(state, player) : null
	if (isOS(state)) return osReady() ? OS.view(state, player) : null
	if (isFJ(state)) return FJ.view(state, player)
	if (!sdReady()) return null
	return SD.view(state, player)
}

/* 0.4.0：平台可能直接持有这个函数引用，故包装成按 state.scenario 分派，而不是导出 FJ.finish。 */
exports.finish = function (g, result, message, kind) {
	return isHEOS(g) ? (heosReady() ? HEOS.finish(g, result, message, kind) : g)
		: isCN(g) ? (cnReady() ? CN.finish(g, result, message, kind) : g)
		: isHE(g) ? (heReady() ? HE.finish(g, result, message, kind) : g)
		: isWMTE(g) ? (wmteReady() ? WMTE.finish(g, result, message, kind) : g)
		: isOS(g) ? (osReady() ? OS.finish(g, result, message, kind) : g)
		: isFJ(g) ? FJ.finish(g, result, message, kind) : (sdReady() ? SD.finish(g, result, message, kind) : g)
}
exports.__debug = SD && SD.__debug ? SD.__debug : {}

exports.query = function (state, player, q) {
	if (isHEOS(state)) return heosReady() ? HEOS.query(state, player, q) : null
	if (isCN(state)) return cnReady() ? CN.query(state, player, q) : null
	if (isHE(state)) return heReady() ? HE.query(state, player, q) : null
	if (isWMTE(state)) return wmteReady() ? WMTE.query(state, player, q) : null
	if (isOS(state)) return osReady() ? OS.query(state, player, q) : null
	if (isFJ(state)) return FJ.query(state, player, q)
	if (!sdReady()) return null
	return SD.query(state, player, q)
}

exports.static_view = SD && SD.static_view ? SD.static_view : { board: (data && data.BOARD) || null, meta: (data && data.META) || null, markers: {} }
exports.dont_snap = function () { return (SD && typeof SD.dont_snap === 'function') ? SD.dont_snap() : false }

/* 0.7.1：平台服务端按 RULES[title].adj.* 调用引擎（genie-rttcn 平台约定）。
 * 顶层仍保留 setup/action/view 等，向下兼容 replay.js 与旧调用方。
 * adj 内重复挂一份同名接口，保证无论平台读「顶层」还是「adj」都能命中。 */
exports.adj = {
	scenarios: exports.scenarios,
	scenario_list: exports.scenario_list,
	default_scenario: exports.default_scenario,
	is_random_scenario: exports.is_random_scenario,
	roles: exports.roles,
	setup: exports.setup,
	action: exports.action,
	view: exports.view,
	query: exports.query,
	finish: exports.finish,
	static_view: exports.static_view,
	dont_snap: exports.dont_snap,
}

return exports
})
