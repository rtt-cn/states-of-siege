"use strict"
/* ============================================================================
 *  四面楚歌 · 苏维埃的黎明 —— 对局页逻辑 0.3.28
 *  0.3.28：回放的「← / →」改成按回合跳。平台 common/replay.js 的 checkpoint 只在
 *    state.active 变化时打点，本作单人局 active 恒为「苏维埃」→ 整局只有 1 个
 *    checkpoint，点「←」直接回开头、点「→」直接到末尾。模块自建「回合 → 帧号」表
 *    （拉 /api/replay、按平台同一流程重演 + 复刻 digest 去重），只替换这两个按钮的
 *    onclick，靠 location.hash 让平台自己 goto_replay；不改任何平台文件。
 *    同轮把回放条 8 个图标改为内联 SVG（平台 CSS 硬编码 /ga/images/gui_arrow_*.svg，
 *    本模块前缀下 404、只剩一排空白方块）。
 *  0.3.27：终局结算卡片加宽到 900px，改为「左海报 + 右文字」左右并列——
 *    #overposter 与 .ocontent 都是 .inner 的 flex 子项（42% / 58%）；手机上下堆叠
 *    （海报限高 28vh、文字栏可滚动）。缺图时海报栏隐藏、文字占满整卡（见 play.css）。
 *  0.3.24：铺满改为模块自实现（applyHeightFit）——不再要求平台 common/client.js
 *    打 "height" 补丁；线上平台无该档时按钮同样生效，部署包自包含、不碰平台文件。
 *  0.3.22：手机端顶栏加「↕ 铺满」开关——切换地图按高度适配（填满竖直方向、
 *    水平方向溢出可左右拖动）。原实现依赖平台 update_map_fit 的 "height" 档，
 *    0.3.24 起由模块兜底取代（见 07 §13 的历史说明）。
 *  0.3.21：①待决弹窗先摆出当前事件卡（卡面/卡名/卡面效果/看分阶段结算），
 *    解决「新回合还没看到卡就被待决界面挡住」；②终局弹窗加对应方海报位
 *    （art/poster-win.jpg / poster-lose.jpg，缺图自动隐藏）；③顶栏加手机端「▦ 日志」
 *    开关，侧栏改底部浮层并默认收起；④replay 模式不再自动弹待决/终局遮罩。
 *  0.3.20：仅清理注释与「算子正反面对照」说明文案中的内部表述，逻辑无变更。
 *  0.3.19：①终局弹窗显示玩法结果（政治/军事/投降）+ 得分 + 规则书等级 + 逐项计分明细；
 *    ②菜单「文档 → 表格参考」= 六条轨道印刷值 / 抵抗值 / 分歧表 / 重建表 / 四张计分表；
 *    ③顶栏加「◆ 事件」（手机上地图按钮太小）；④手机端工具按钮只留图标。
 *
 *  0.3.7：「下一阶段」从第二行按钮组移到第一行 #stagebar 固定位置（每帧只改
 *    disabled，不重建节点），阶段切换时坐标不变；board.js 的事件标记改放版图
 *    印刷的 4 个专用放置格。
 *
 *  0.3.9（用户反馈）：标记分组（政治法令·政治 / 政治法令·重建 / 装甲列车 +1 /
 *    颠倒阶段）改为「固定槽位」——四个按钮始终占位、不可用才置灰，位置不再随
 *    法令余量耗尽或列车/阶段状态变化而左右漂移；装甲列车与颠倒阶段按钮恒定在
 *    原处，点了也不会消失或移位。
 *
 *  0.3.10：进攻按钮按行动点门控——AP=0 时直接置灰不可点，不再点了才日志报
 *    「行动点不足」。
 *  0.3.11（用户规则纠正）：标记按钮按「是否已取得能力标记」显隐——装甲列车 / 坦克军 /
 *    颠倒阶段 这些能力标记（rules.js has(g,key)=!!g.res[key]）需经「重建红军」从重建表
 *    取得，取得前按钮直接不显示（点了只会日志报「没有X标记」）；取得后占固定槽位，仅
 *    本回合已用 / 已布设时置灰。政治法令是独立资源（开局就有、消耗），不在此列，保持
 *    「用完置灰、位置不变」。顶栏重排：信息条（回合/政治/行动点/牌堆）移到第一行与阶段名
 *    同排填充中段空白；下一阶段 / 牌堆查看 / 撤销 / 各组按钮全部集中到第二行。
 *
 *  布局口径（仿 RTT 的 POG 模组）：
 *    header 第一行 = 图标菜单 + 平台 #prompt（阶段名）+ 平台图标按钮；
 *    第二行 = 行动条（左：回合数据；右：按功能分组的动作按钮）；
 *    aside 只留 玩家 / 回合信息 / 日志；
 *    资源标记、重建表标记、大战状态、六条战线、两个牌堆**全部摆在地图上**（board.js）。
 *
 *  0.3.6（用户七点反馈）：①齿轮菜单补齐 POG 式分组与真实功能（文档 / 局面 / 视图 /
 *    动作），风格改回平台原生透明图标；②行动条改 grid 两行，去掉与 #prompt 重复的
 *    阶段名，按钮按「阶段 / 攻势 / 政治 / 标记 / 工具」分组；③日志做回合横条 + 阶段
 *    横条 + 事件类型色条；④新增「↩ 撤销」（规则层 undo verb，见 rules.js）。
 *  0.3.4：①行动条由 footer#status 移到 header#actionbar（不再压地图/日志）；
 *    ②菜单改平台 cog.svg 图标；③抽牌堆改随机抽取，牌堆查看按钮放到地图抽牌堆旁，
 *    弹窗改为「按卡号排序 + 全部正面卡」；④日志用 on_log() 钩子按回合分色；
 *    ⑤世界大战标记下移、不在游戏中使用区摆闲置算子、日志分回合（board.js / CSS）。
 *
 *  平台契约（common/client.js）：
 *    · on_init(scenario, options, static_view) —— 建棋盘；**不依赖 static_view**
 *    · on_update()  —— 全局 view 变了就重绘
 *    · send_action(verb, noun)  —— 平台按 view.actions[verb] 校验参数再发消息
 *  会话 4（2026-11-28）：SD 专属渲染已迁 sd-play.js，本文件只保共享设施。
 * ========================================================================== */

/* 2026-11-17 · H44 模块侧运行时守护（不改平台 common/client.js）：
 * 线上偶发 `TypeError: Cannot read properties of undefined (reading 'includes')`
 * 的根因在平台 case "presence" 直接对 arg 调 includes，服务端 presence
 * 广播为空载荷时 arg === undefined。模块侧五个 *-play.js 均零裸调用，
 * 无法从模块数据流规避；这里在 EventTarget.prototype 的 onmessage setter 上做
 * 幂等包装，只把 ["presence", null/undefined] 归一为 ["presence", []]，
 * 其他消息原样透传。平台若已打 typeof 守护，包装不改变结果。
 * 递归赋值（重连）用标记去重；任何异常都被吞掉，绝不影响对局本体。 */
/* 前导分号：否则文件首行 "use strict" 会与本 IIFE 连成一次调用（ASI 坑）。 */
;(function () {
	try {
		if (window.__sosPresenceGuard) return
		window.__sosPresenceGuard = 1
		const proto = window.EventTarget && window.EventTarget.prototype
		if (!proto || typeof Object.getOwnPropertyDescriptor !== "function") return
		const d = Object.getOwnPropertyDescriptor(proto, "onmessage")
		if (!d || typeof d.set !== "function") return
		Object.defineProperty(proto, "onmessage", {
			configurable: true,
			get: d.get,
			set: function (fn) {
				if (typeof fn !== "function" || fn.__sosPresenceWrapped) { d.set.call(this, fn); return }
				const wrapped = function (evt) {
					try {
						const raw = evt && evt.data
						if (typeof raw === "string" && raw.indexOf('"presence"') >= 0) {
							const msg = JSON.parse(raw)
							if (Array.isArray(msg) && msg[0] === "presence" && msg[1] == null) {
								Object.defineProperty(evt, "data", {
									value: JSON.stringify(["presence", []]), configurable: true
								})
							}
						}
					} catch (e) { /* 与本守护无关的消息：原样透传 */ }
					return fn.call(this, evt)
				}
				wrapped.__sosPresenceWrapped = 1
				d.set.call(this, wrapped)
			}
		})
	} catch (e) { /* 守护安装失败不影响游戏本体 */ }
})()

let sel = null

/* 模组在平台上的基准目录：用脚本自身 src 反推 */
const MOD_BASE = (function () {
	try {
		const s = document.currentScript
		if (s && s.src) {
			const i = s.src.lastIndexOf("/")
			if (i > 0) return s.src.slice(0, i + 1)
		}
	} catch (e) { }
	const p = location.pathname
	if (/\/$/.test(p)) return p
	const last = p.slice(p.lastIndexOf("/") + 1)
	return last.indexOf(".") < 0 ? p + "/" : p.slice(0, p.lastIndexOf("/") + 1)
})()

/* 0.3.24：手机「铺满」改为模块自实现，**不依赖平台 common/client.js 的补丁**。
 * 平台 update_map_fit() 在 resize / 服务端刷新时会先清空 #map 的 transform，
 * 再按 mapwrap.dataset.fit 重算；线上平台只认 width/both，写 "height" 会落到
 * default(scale=1)、地图反而弹回 1:1。这里在平台算完之后补一次同样的赋值：
 * 有 "height" 档的平台上是幂等重写，没有该档的平台上就是唯一的生效来源。
 * 只操作本模块 DOM，不改任何平台公共文件——部署包因此自包含。 */
function applyHeightFit() {
	const mw = document.getElementById("mapwrap")
	if (!mw || mw.dataset.fit !== "height") return
	const map = document.getElementById("map")
	const scroll = document.querySelector("main")
	if (!map || !scroll) return
	const w0 = map.clientWidth, h0 = map.clientHeight
	if (!h0) return
	const sy = scroll.offsetHeight / h0
	if (!(sy > 0 && sy < 1)) return
	map.style.transform = "scale(" + sy + ")"
	mw.style.width = (w0 * sy) + "px"
	mw.style.height = (h0 * sy) + "px"
	mw.dataset.scale = sy
}
/* 平台 resize 监听是同步执行的，延后一拍补写；服务端刷新不派发 resize，
 * 故 on_update() 里也补一次。两次都不改变 width/both 档的行为。 */
window.addEventListener("resize", function () { setTimeout(applyHeightFit, 0) })

function $(id) { return document.getElementById(id) }
function art() { return (typeof window !== "undefined" && window.ART) ? window.ART : null }
function tile(cid) { const A = art(); return (A && A.tiles && A.tiles[cid]) ? A.tiles[cid] : "" }
function cardFace(id) { const A = art(); return (A && A.cards && A.cards[id]) ? A.cards[id] : "" }
function zh(frontId) {
	const list = (typeof view !== "undefined" && view && view.fronts) ? view.fronts : []
	const f = list.filter(x => x.id === frontId)[0]
	return f ? f.zh : frontId
}

/* ---------------- 日志（执行卡4：统一 10 类 data-kind + 分剧本关键词表） ----------
 * 平台 common/client.js 的 update_log() 见到全局 on_log 就用返回的节点渲染每行：
 *   :934-936 撤销截尾删尾部 DOM；:938 增量 append；:940 debug 分支直接插 <a>
 *   （绕过 on_log）；:950-952 把每行 DOM 交给 on_log。本文件不改动平台任何文件。
 *
 * 统一的是「类别与视觉」，不是一张共用正则表：LOG_MAP 按 window.view.scenario 选表
 * （不按 script 加载顺序），四张表只搬运四套旧 on_log 的正则并做拆分归类，不新增
 * 编造关键词；配色只按 #log [data-kind] 上色（见 play.css）。旧 log-* / fj-log-* /
 * os-log-* / w-log-* 类名同挂作兼容别名，不再带样式。
 * 每类关键词的出处与逐剧本复核清单见 ROOT\日志色板-关键词表-待复核.md。 */
const LOG_KINDS = ["turn", "phase", "card", "action", "combat", "front", "pol", "marker", "alert", "end"]
/* 优先级：end 必须在 turn 之前 —— FJ 的 `^====` 是回合横条、`^========` 是终局行，
 * 后者要先被截住；其余沿用旧 SD 顺序（alert 早、card 最晚）。 */
const LOG_KIND_ORDER = ["end", "turn", "phase", "alert", "combat", "front", "action", "pol", "marker", "card"]

/* 来源缩写：SD=play.js 旧 9 类 / FJ=fj-play.js 旧 3 类 / OS=os-play.js 旧 6 类 /
 * WM=wmte-play.js 旧 6 类。写「拆」的条来自同一条旧正则被分配到多个统一类别，
 * 关键词一字未增；「借用」的条取自四套中其它套已有的结构行前缀。
 * 2026-11-30 用户复核通过（见 ROOT\日志色板-关键词表-待复核.md §6）。 */
const LOG_MAP = {
	"soviet-dawn": {
		end:    [/^========/],                                          /* SD log-end */
		turn:   [/^第\s*(\d+)\s*回合\s*·\s*抽到/],                    /* SD log-turn */
		phase:  [/^——\s*.+阶段\s*——$/],                               /* SD log-phase */
		alert:  [/【|待决|请先|\[未实现\]|\[忽略\]/],                  /* SD log-alert */
		combat: [/掷骰|骰点|进攻|战斗值/],                              /* SD log-action 拆 */
		front:  [/推进|后撤/],                                           /* SD log-action 拆 */
		action: [/已撤销/, /攻势/],                                      /* SD log-undo + log-action 拆 */
		pol:    [/政治|政见|等级|危机/],                                 /* SD log-pol */
		marker: [/标记|契卡|黄金|坦克|列车|共产国际|要塞|寇松|沙皇|捷克/], /* SD log-marker */
		card:   [/抽到|洗|牌堆|弃牌|事件卡/],                            /* SD log-card */
		fallback: "other"
	},
	"first-jihad": {
		/* FJ 旧表只有 `^====|^——` / 事件·抽到·牌堆 / 攻击·命中·撤退·皈依 三条，
		 * 且无 else（兜底无色）。这里把 B1 拆成 turn(`^====`) 与 phase(`^——`)，
		 * `^========` 借用 SD/OS/WM 共有的终局行前缀；B3 拆成 combat / front。 */
		end:    [/^========/],                                          /* 借用 SD/OS/WM */
		turn:   [/^====/],                                               /* FJ B1 拆 */
		phase:  [/^——/],                                                 /* FJ B1 拆 */
		card:   [/事件|抽到|牌堆/],                                      /* FJ B2 */
		combat: [/攻击|命中|皈依/],                                      /* FJ B3 拆 */
		front:  [/撤退/],                                                /* FJ B3 拆 */
		alert: [], action: [], pol: [], marker: [],
		fallback: "other"                                               /* 修「FJ 兜底不再无色」 */
	},
	"ottoman-sunset": {
		end:    [/^========/],                                          /* OS C1 */
		turn:   [/^第\s*\d+\s*回合\s*·\s*抽到/],                       /* OS C3 */
		phase:  [/^——\s*.+阶段\s*——/],                                /* OS C2 */
		alert:  [/【待决】|\[忽略\]|\[未实现\]|\[注意\]/],               /* OS C4 */
		combat: [/离屏战斗|掷骰|掷 \d/],                                 /* OS C5 拆 + 2026-11-11 补「掷 N」 */
		front:  [/^(高加索|西奈|美索不达米亚|加里波利|萨洛尼卡|阿拉伯)\s+(前进|后退|换将|攻入)/], /* 2026-11-11 补 */
		action: [/攻势|检定|政变|海峡/],                                  /* OS C5 拆 */
		pol:    [/国家意志|战略要地|结果框/],                              /* 2026-11-11 补 */
		marker: [/(获得|移除|放置|翻为|建成)[^，。]{0,14}(标记|要塞|雷区|炮台|Pipeline|U-boats)/], /* 2026-11-11 补 */
		card:   [/抽到|洗入|牌堆|弃牌/],                                  /* 2026-11-11 补 */
		fallback: "card"                                                /* OS 旧 else 全归 os-log-card */
	},
	"wmte": {
		end:    [/^========/],                                          /* WM D1 */
		turn:   [/^第\s*\d+\s*回合\s*·\s*头条/],                        /* WM D3 */
		phase:  [/^——\s*.+阶段/],                                       /* WM D2 */
		alert:  [/\[待核\]|\[忽略\]|\[未实现\]|\[异常\]/],               /* WM D4 */
		combat: [/掷|攻击|击出/],                                        /* WM D5 拆 */
		front:  [/挺进|撤退|撤军/],                                      /* WM D5 拆 */
		action: [/强化|资源行动/],                                       /* WM D5 拆 */
		pol: [], marker: [], card: [],
		fallback: "card"                                                /* WM 旧 else 全归 w-log-card */
	},
	/* 0.12.0 第五剧本：日志前缀对齐 he-rules.js 的 log() 文案 */
	"he": {
		end:    [/^========/],
		turn:   [/^第\s*\d+\s*回合\s*·\s*头条/],
		phase:  [/^——\s*.+阶段/],
		alert:  [/\[待核\]|\[忽略\]|\[注意\]|\[异常\]/],
		combat: [/离屏战斗|攻势|皇帝会战|掷|战斗/],
		front:  [/战线\s*(推进|后退|攻入|入场|移除)/],
		action: [/Action|行动|加固|Great Retreat|German Staff/],
		pol:    [/National Will|国家意志|忠诚检定|Revolt|War Status/],
		marker: [/标记|Resources|Resource|要塞|German Aid|Mackensen|Radio Intercepts/],
		card:   [/抽到|洗|牌堆|卡面|勘误|头条/],
		fallback: "card"
	},
	/* 0.12.23 第六剧本：日志前缀对齐 cn-rules.js 的 log() 文案 */
	"cruel-necessity": {
		end:    [/^========/],
		turn:   [/^——\s*第\s*\d+\s*回合/],
		phase:  [/^——\s*.+阶段/],
		alert:  [/\[忽略\]|\[注意\]|待核/],
		combat: [/战术战斗|征讨|围攻|掷|掷骰/],
		front:  [/(北军|西军|爱尔兰军|苏格兰军)\s*(推进|退|抵达|已在)/],
		action: [/注入热忱|介入政治|绝望时刻|设防|购买成就|特别事件|镇压|清剿/],
		pol:    [/评级|翻面|溢出|政治轨|热忱/],
		marker: [/放置|要塞|强度|标记/],
		card:   [/事件：|抽到|组建牌堆|牌堆|成就卡/],
		fallback: "card"
	},
	/* 0.12.87 第七剧本（HE×OS 双人合战）：日志是两侧子局按发生时刻合流，
	 * 每行前面由 heos-rules.js 的 syncSubLogs 加 "[HE] / [OS] "（合并层自己的条目不加）。
	 * 故所有规则的前缀段都写成可选的侧标组，同一套关键词管两侧 + 合并层条目。
	 * 之前没有本表 → logScenarioKey 回落到 SD 表，而 SD 的正则都用 ^ 锚点，
	 * 带前缀的行几乎全部落到 other（灰底无标识），阶段行也不会变成分隔条。 */
	"he-os-combined": {
		end:    [/^========/],
		turn:   [/^(?:\[(?:HE|OS)\]\s*)?第\s*\d+\s*回合\s*·/,
			/^(?:\[(?:HE|OS)\]\s*)?={2,}/,
			/^HE×OS 双人合战开局/, /^回合序列/, /^\[14\.1\]/],      /* 合并层的开局 / 回合序 / 换行动方 */
		phase:  [/^(?:\[(?:HE|OS)\]\s*)?——\s*.+阶段/],
		alert:  [/^(?:\[(?:HE|OS)\]\s*)?(【|\[(忽略|待决|提示|待核|注意|异常)\])/],
		combat: [/^(?:\[(?:HE|OS)\]\s*)?.*(离屏战斗|攻势|皇帝会战|掷|战斗|检定)/],
		front:  [/^(?:\[(?:HE|OS)\]\s*)?.*(战线\s*(推进|后退|攻入|入场|移除)|(前进|后退|换将))/],
		action: [/^(?:\[(?:HE|OS)\]\s*)?.*(Great Retreat|German Staff|Action|行动|加固|援助|调拨|偷取|强闯|海军出击)/,
			/^\[14\./, /^撤销一步/],
		pol:    [/^(?:\[(?:HE|OS)\]\s*)?.*(National Will|War Status|国家意志|忠诚|Revolt)/],
		marker: [/^(?:\[(?:HE|OS)\]\s*)?.*(标记|Resources|Resource|要塞|雷区|炮台)/],
		card:   [/^(?:\[(?:HE|OS)\]\s*)?.*(抽到|洗|牌堆|弃牌|事件卡|头条|卡面)/],
		fallback: "other"
	}
}

/* 旧类名只作 DOM 兼容别名（CSS 已不再按它们上色）。「旧类名仍同挂」验收依赖此表。 */
const LOG_LEGACY = {
	"soviet-dawn":   {turn:"log-turn",  phase:"log-phase",  end:"log-end",      alert:"log-alert",  action:"log-action", combat:"log-action", front:"log-action", pol:"log-pol",  marker:"log-marker", card:"log-card",  other:""},
	"first-jihad":   {turn:"fj-log-turn",phase:"fj-log-turn",end:"fj-log-turn",  alert:"",           action:"",           combat:"fj-log-hit", front:"fj-log-hit", pol:"",        marker:"",           card:"fj-log-card",other:""},
	"ottoman-sunset":{turn:"os-log-turn",phase:"os-log-phase",end:"os-log-end",  alert:"os-log-alert",action:"os-log-action",combat:"os-log-action",front:"os-log-action",pol:"os-log-card",marker:"os-log-card",card:"os-log-card",other:"os-log-card"},
	"wmte":          {turn:"w-log-turn", phase:"w-log-phase", end:"w-log-end",    alert:"w-log-alert",action:"w-log-act", combat:"w-log-act", front:"w-log-act",  pol:"w-log-card",marker:"w-log-card", card:"w-log-card", other:"w-log-card"},
	"he":            {turn:"he-log-turn",phase:"he-log-phase",end:"he-log-end",    alert:"he-log-alert",action:"he-log-act",combat:"he-log-act",front:"he-log-act",pol:"he-log-card",marker:"he-log-card",card:"he-log-card",other:"he-log-card"},
	"cruel-necessity": {turn:"cn-log-turn",phase:"cn-log-phase",end:"cn-log-end", alert:"cn-log-alert",action:"cn-log-act",combat:"cn-log-act",front:"cn-log-act",pol:"cn-log-card",marker:"cn-log-card",card:"cn-log-card",other:"cn-log-card"},
	/* 0.12.87：合战没有历史类名，按 kind 新挂一套（仅供调试 / 外部钩子取用，CSS 只按 data-kind 上色） */
	"he-os-combined": {turn:"heos-log-turn",phase:"heos-log-phase",end:"heos-log-end", alert:"heos-log-alert",action:"heos-log-act",combat:"heos-log-act",front:"heos-log-act",pol:"heos-log-card",marker:"heos-log-card",card:"heos-log-card",other:"heos-log-card"}
}

/* scenario 未就绪时的回落链：view.scenario → 模块 sessionStorage → body class
 * → 平台默认 soviet-dawn；未知值也回落 soviet-dawn。此项属卡留白，待用户复核。 */
function logScenarioKey(scenario) {
	let sc = scenario
	if (sc == null || sc === "") {
		const v = (typeof window !== "undefined") ? window.view : null
		sc = (v && v.scenario) || null
	}
	if (!sc) { try { sc = sessionStorage.getItem("sos:scenario") } catch (e) { } }
	if (!sc && typeof document !== "undefined" && document.body && document.body.classList) {
		const cl = document.body.classList
		if (cl.contains("heos")) sc = "he-os-combined"
		else if (cl.contains("he")) sc = "he"
		else if (cl.contains("wmte")) sc = "wmte"
		else if (cl.contains("os")) sc = "ottoman-sunset"
		else if (cl.contains("fj")) sc = "first-jihad"
		else if (cl.contains("cn")) sc = "cruel-necessity"
		else if (cl.contains("sd")) sc = "soviet-dawn"
	}
	sc = String(sc || "soviet-dawn")
	if (sc === "first-jihad-advanced") sc = "first-jihad"   /* 旧存档 / 回放兼容 id */
	if (sc === "sd") sc = "soviet-dawn"
	if (sc === "fj") sc = "first-jihad"
	if (sc === "os") sc = "ottoman-sunset"
	if (sc === "w") sc = "wmte"
	if (sc === "heos") sc = "he-os-combined"
	return LOG_MAP[sc] ? sc : "soviet-dawn"
}

/* 敌军推进日志按战线分色：从文本里取最早出现的战线关键词，映射到统一 key。
 * 兼容两套命名：卡面 raw「东线/南线/波罗的海/波兰/协约国/芬兰」与
 * 规则日志 frontZH（rules.js:155）「东方/南方/波罗的/波兰/协约国/芬兰」。
 * 一行多战线（卡面 raw）取最早出现者；规则日志 moveFront 单战线精确命中。 */
function frontKey(s) {
	const t = String(s == null ? "" : s)
	const names = [
		[/东线|东方/, "EASTERN"], [/南线|南方/, "SOUTHERN"],
		[/波罗的海|波罗的/, "BALTIC"], [/波兰/, "POLAND"],
		[/协约国/, "ALLIED"], [/芬兰/, "FINLAND"]
	]
	let best = null, pos = t.length + 1
	for (let i = 0; i < names.length; i++) {
		const m = names[i][0].exec(t)
		if (m && m.index < pos) { pos = m.index; best = names[i][1] }
	}
	return best
}

function classifyLog(text, scenario) {
	const s = String(text == null ? "" : text)
	const key = logScenarioKey(scenario)
	/* SD 旧 log-undo 优先级在 log-alert 之前：单独前置，只调顺序、不新增关键词。 */
	if (key === "soviet-dawn" && /已撤销/.test(s)) return "action"
	const map = LOG_MAP[key] || LOG_MAP["soviet-dawn"]
	for (let n = 0; n < LOG_KIND_ORDER.length; n++) {
		const kind = LOG_KIND_ORDER[n]
		const rules = map[kind] || []
		for (let j = 0; j < rules.length; j++) if (rules[j].test(s)) return kind
	}
	return map.fallback || "other"
}

function legacyLogClass(key, kind, text) {
	const t = LOG_LEGACY[key] || LOG_LEGACY["soviet-dawn"]
	let c = t[kind] || ""
	if (key === "soviet-dawn" && /已撤销/.test(String(text || ""))) c = "log-undo"
	return c
}

/* 0.12.87：合战日志侧标。合战每行正文前带 "[HE] / [OS] "（子局合流时加的），
 * 四字符方括号在 212px 侧栏里几乎不可扫读 —— 换成「奥匈 / 奥斯曼」chip，
 * 正文去掉前缀；原文仍写 dataset.raw，撤销截尾 / 竞态重分类都按原文算。
 * makeLogNode 与 refreshLogKinds 共用，避免重分类后丢侧标或叠两层。 */
function decorateLogSide(d, key, s) {
	if (!d || key !== "he-os-combined") return
	const m = /^\[(HE|OS)\]\s*/.exec(String(s == null ? "" : s))
	if (!m) { if (d.dataset) delete d.dataset.logside; return }
	if (d.querySelectorAll) Array.prototype.forEach.call(d.querySelectorAll("span.ls"), function (n) {
		if (n.parentNode) n.parentNode.removeChild(n)
	})
	d.textContent = String(s).slice(m[0].length)
	d.dataset.logside = m[1] === "HE" ? "he" : "os"
	const tag = document.createElement("span")
	tag.className = "ls " + d.dataset.logside
	tag.textContent = m[1] === "HE" ? "奥匈" : "奥斯曼"
	d.insertBefore(tag, d.firstChild)
}

/* 四个 play.js 共用的建行入口：文本 / data-kind / 旧类名别名 / 回合号继承都在这里，
 * 撤销截尾与增量 append 因此不会着色错位。 */
function makeLogNode(text, i) {
	const s = String(text == null ? "" : text)
	const key = logScenarioKey()
	const kind = classifyLog(s, key)
	const d = document.createElement("div")
	d.textContent = s
	const box = $("log")
	const prev = box && box.lastElementChild
	let turn = (prev && prev.dataset) ? (Number(prev.dataset.turn || 0) || 0) : 0
	const tm = /^第\s*(\d+)\s*回合\s*·\s*抽到/.exec(s)
	/* 0.3.6 的回合横条徽标是 SD 独有表现：其余剧本旧 on_log 从不改写文本，保持原样。 */
	if (tm && key === "soviet-dawn" && kind === "turn") {
		turn = Number(tm[1])
		const tag = document.createElement("span")
		tag.className = "lt"
		tag.textContent = "第 " + turn + " 回合"
		d.textContent = s.replace(/^第\s*\d+\s*回合\s*·\s*/, "")
		d.insertBefore(tag, d.firstChild)
	}
	d.dataset.kind = kind
	d.dataset.logscn = key
	/* 0.12.35：敌军推进按战线分色。仅 SD、仅 front 类且文本含推进/后撤时打标，
	 * 避免给「进攻南方」等 combat 行或其它剧误上战线色。 */
	if (key === "soviet-dawn" && kind === "front" && /推进|后撤/.test(s)) {
		const fk = frontKey(s)
		if (fk) d.dataset.front = fk
	}
	d.dataset.raw = s                 /* 重分类用原文，避免 .lt 徽标污染 textContent */
	d.dataset.turn = String(turn)
	let cn = legacyLogClass(key, kind, s)
	/* log-even 类名保留为兼容别名；单一色板下不再给它叠淡紫底（见 play.css）。 */
	if (key === "soviet-dawn" && turn % 2 === 0 && kind !== "turn") cn += (cn ? " " : "") + "log-even"
	d.className = cn
	decorateLogSide(d, key, s)
	return d
}

/* 慢加载竞态自查：复用 wmte-play.js takeoverIfNeeded() 的 0/400/1500ms 模式。
 * view.scenario 晚到时，早期行可能按回落表着色；这里按正确表幂等重分类。
 * 顺带给 :940 debug 分支绕过 on_log 直插的 <a> 兜底 data-kind=other（不改平台）。
 * 还处理「撤销截尾后残留行」：只改 dataset/className，不动 .lt 徽标结构。 */
function refreshLogKinds() {
	try {
		const box = (typeof document !== "undefined") ? document.getElementById("log") : null
		if (!box || !box.children) return
		const key = logScenarioKey()
		for (let n = 0; n < box.children.length; n++) {
			const d = box.children[n]
			if (!d || !d.dataset) continue
			if (d.tagName === "A") { if (!d.dataset.kind) d.dataset.kind = "other"; continue }
			if (!d.dataset.kind || d.dataset.logscn === key) continue
			const raw = d.dataset.raw != null ? d.dataset.raw : String(d.textContent || "")
			const k = classifyLog(raw, key)
			let cn = legacyLogClass(key, k, raw)
			if (key === "soviet-dawn" && d.className && /log-even/.test(d.className)) cn += (cn ? " " : "") + "log-even"
			d.dataset.kind = k
			d.dataset.logscn = key
			/* 0.12.77：重分类必须清掉旧表的 data-front，CSS 战线色按属性选择器覆盖 data-kind。 */
			if (d.dataset.front) delete d.dataset.front
			if (key === "soviet-dawn" && k === "front" && /推进|后撤/.test(raw)) {
				const fk2 = frontKey(raw)
				if (fk2) d.dataset.front = fk2
			}
			d.className = cn
			/* 0.12.87：慢加载时早期行可能按 SD 表建（合战 scenario 晚到），重分类成合战表后
			 * 在这里补侧标，否则这批行一直缺「奥匈 / 奥斯曼」前缀。 */
			decorateLogSide(d, key, raw)
		}
	} catch (e) { }
}

function on_log(text, i) { return makeLogNode(text, i) }

/* 暴露给 fj-play.js / os-play.js / wmte-play.js（三者都是 IIFE，按 window 取值）。 */
window.classifyLog = classifyLog
window.makeLogNode = makeLogNode
window.refreshLogKinds = refreshLogKinds
window.LOG_MAP = LOG_MAP
;[0, 400, 1500].forEach(function (ms) { setTimeout(function () { refreshLogKinds() }, ms) })

function on_init(scenario, options, static_view) {
	const map = $("map")
	if (map && window.Board) {
		Board.init(map)
		Board.bind(function (id, ev) { sel = id; render(); if (window.sdAfterPick) window.sdAfterPick(id, ev) })
		/* 0.3.4：地图抽牌堆旁的按钮（以及整叠卡背）打开牌堆查看 */
		if (Board.bindDeck) Board.bindDeck(function () { openDeckView() })
		/* 0.3.14：点事件牌堆 / 「事件·效果」按钮 → 看当前事件牌的完整效果 */
		if (Board.bindEventDeck) Board.bindEventDeck(function () { openEventView() })
		const list = (window.data && data.SCENARIOS) ? data.SCENARIOS : []
		const sc = list.filter(s => s.id === scenario)[0] || list[0]
		if (sc && sc.board) Board.setBoard(sc.board)
	}
	buildMenu()
	bindZoom()
	bindPending()
	bindDeckView()
	bindEventView()
	bindOver()
	bindInfoView()
	bindNextPhase()
	/* 0.3.21：手机端不再默认展开侧栏 —— 平台 ≤800px 会 aside.hidden = true，
	 * 0.3.19 曾强行展开，结果日志抽屉吃掉 38vh、加上三行顶栏把版图压到只剩一条。
	 * 现在默认收起，顶栏「▦ 日志」或平台日志图标随时拉出底部浮层（CSS 里是 fixed）。 */
}

function esc(s) {
	return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
		return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]
	})
}

/* ---------------- 0.12.38 跨剧本共享显示 helper（base 层，各剧本按需复用） ----------------
 * 纯格式化器：只拼字符串，不做 HTML 转义；各调用点保留原有 esc 边界，显示语义零变化。
 * SOS_ 前缀避开 HE/WMTE/CN/SD 各自的局部 kpi 变量与 DOM 变量。 */
function SOS_cardName(nameZh, nameEn, no, opts) {
	opts = opts || {}
	const style = opts.style || "zhEn"
	const z = nameZh == null ? "" : String(nameZh)
	const e = nameEn == null ? "" : String(nameEn)
	const n = no == null ? "" : String(no)
	if (style === "sd") return "#" + n + "《" + (z || e) + "》"
	if (style === "plain") return "#" + n + " " + (z || e)
	if (style === "cn") return opts.marker ? ("#" + n + opts.marker) : (z || e)
	/* zhEn（OS 2026-11-10 N-07 裁决）：有中文先剥尾部已有（…）再补官方英文，避免双括号 */
	if (!z) return e || "—"
	return z.replace(/（[^（）]*）\s*$/, "") + "（" + e + "）"
}
function SOS_kpi(cls, label, val, title, extra) {
	return '<span class="kpi ' + cls + '"' + (title ? ' title="' + esc(title) + '"' : "") + '>' +
		"<i>" + esc(label) + "</i><b>" + val + "</b>" + (extra || "") + "</span>"
}
function SOS_costBadge(text) {
	return text ? '<span class="sos-cost">' + esc(text) + "</span>" : ""
}
/* ---------------- 信息弹窗（0.3.6：菜单里的说明 / 摘要 / 算子对照） ---------------- */
/* 0.12.36：记录最后指针位置，供就地小窗锚定（行动按钮未必把 ev 传进打开函数）。 */
let SOS_ACTION_PT = null
if (typeof document !== "undefined") {
	document.addEventListener("pointerdown", function (e) {
		if (e && e.clientX != null) SOS_ACTION_PT = { x: e.clientX, y: e.clientY }
	}, true)
}
/* 0.12.36：行动 / 战线弹窗就地小窗出口。内容仍写 #infoview 的 h3/.ibody，
 * 各剧本原有按钮委托（OS bindChooser / HE、WMTE 直绑 .ibody）零改动；只切 .compact 形态。 */
function openActionPopup(title, html, opts) {
	const m = $("infoview")
	if (!m) return m
	const h = m.querySelector("h3"), b = m.querySelector(".ibody")
	if (h) h.textContent = title
	if (b) b.innerHTML = html
	m.classList.remove("he-cardonly")
	m.classList.add("compact")
	if (opts && opts.wide) m.classList.add("wide")
	else m.classList.remove("wide")
	m.hidden = false
	const mb = m.querySelector(".mbox")
	if (mb) {
		mb.style.left = "0px"; mb.style.top = "0px"
		const w = mb.offsetWidth, hh = mb.offsetHeight
		const cx = SOS_ACTION_PT ? SOS_ACTION_PT.x : window.innerWidth / 2
		const cy = SOS_ACTION_PT ? SOS_ACTION_PT.y : window.innerHeight / 2
		/* 0.12.65：opts.place="right" 给「贴在版图左侧的热点」（CN 成就槽 / 弃牌堆）用——
		 * 默认仍 below，OS/HE/WMTE/FJ 的弹窗位置不受影响。 */
		if (opts && opts.place === "right") {
			let px = cx + 16
			if (window.innerWidth >= 760) px = Math.max(px, Math.round(window.innerWidth * 0.44))
			mb.style.left = Math.max(6, Math.min(px, window.innerWidth - w - 8)) + "px"
			mb.style.top = Math.max(6, Math.min(cy - 30, window.innerHeight - hh - 36)) + "px"
		} else {
			mb.style.left = Math.max(6, Math.min(cx - w / 2, window.innerWidth - w - 6)) + "px"
			mb.style.top = Math.max(6, Math.min(cy + 10, window.innerHeight - hh - 36)) + "px"
		}
	}
	bindCompactDismiss()
	return m
}
function closeActionPopup() {
	const m = $("infoview")
	if (m) { m.hidden = true; m.classList.remove("compact", "wide") }
	const sp = $("sdpopup")
	if (sp) sp.hidden = true
}
let SOS_COMPACT_BOUND = false
function bindCompactDismiss() {
	if (SOS_COMPACT_BOUND) return
	SOS_COMPACT_BOUND = true
	document.addEventListener("keydown", function (k) {
		const key = k && (k.key || k.keyCode)
		if (key !== "Escape" && key !== "Esc" && key !== 27) return
		const m = $("infoview")
		if (m && !m.hidden && m.classList.contains("compact")) closeActionPopup()
	})
	document.addEventListener("pointerdown", function (pd) {
		const m = $("infoview")
		if (!m || m.hidden || !m.classList.contains("compact")) return
		const mb = m.querySelector(".mbox")
		if (mb && mb.contains && mb.contains(pd.target)) return
		closeActionPopup()
	}, true)
}
function openInfo(title, html) {
	const m = $("infoview")
	if (!m) return
	if (m.classList.contains("compact")) m.classList.remove("compact", "wide")
	m.querySelector("h3").textContent = title
	m.querySelector(".ibody").innerHTML = html
	m.hidden = false
}
function bindInfoView() {
	const m = $("infoview")
	if (!m || m.dataset.bound) return
	m.dataset.bound = "1"
	const c = $("infoclose")
	if (c) c.addEventListener("click", function () { m.hidden = true })
	m.addEventListener("click", function (ev) { if (ev.target === m) m.hidden = true })
}

/* ---------------- 地图内控制坞（0.12.15 · G12/G13 · 总纲 U-10 延伸） ----------------
 * 用户诉求：常用按钮尽量贴到版图旁，减少顶栏↔版图来回移动；「下一阶段」尤其高频。
 * 落法（**不贴任何印刷格坐标**）：
 *   贴「战线中央城市格（莫斯科 / 维也纳…）」会压住常驻战线算子与其点击热区，
 *   而且五张版图的城市坐标各不相同、随缩放漂移。故坞固定在视口中央偏下，
 *   视觉上就在版图正中，不依赖任何剧本坐标，五剧本通吃。
 * 零逻辑改动：
 *   · 坞里的「下一阶段」**只是代理按钮** —— 真正的按钮仍是顶栏 #nextphase；
 *     坞只转发 click，并用 MutationObserver 同步 disabled / title / 文字，
 *     各剧本（含 HE「请先待决」、OS 的 can() 口径）行为天然一致。
 *   · 「动作」弹层不新建任何动作定义，只克隆顶栏 #actionbar 当前渲染出的按钮，
 *     点克隆按钮 = 触发原按钮 click（事件委托照样冒泡），规则层与各剧本零改动。
 * 回放模式自动隐藏（另有 body.replay-mode 的 CSS 兜底）。 */
let dockBound = false
let dockLastList = []
/* 只收「用户在屏幕上看得到」的动作按钮：FJ 的动作条把低频项藏在 more 面板 /
 * 窄屏 data-pri 档里（display:none），这些不该出现在地图弹层里。
 * 桩 DOM（node 测试）没有 getClientRects / getComputedStyle 时退回属性判定。 */
function dockVisible(b) {
	if (!b || b.hidden) return false
	if (b.closest && b.closest("[hidden]")) return false
	if (b.style && b.style.display === "none") return false
	try {
		if (window.getComputedStyle) {
			const st = window.getComputedStyle(b)
			if (st && (st.display === "none" || st.visibility === "hidden")) return false
		}
	} catch (e) { }
	try {
		if (b.getClientRects && b.getClientRects().length === 0) return false
	} catch (e) { }
	return true
}
function dockBarButtons() {
	const bar = $("actionbar")
	const out = []
	if (!bar || !bar.querySelectorAll) return out
	const all = bar.querySelectorAll("button")
	for (let i = 0; i < all.length; i++) {
		const b = all[i]
		if (!b || b.id === "nextphase") continue
		if (!dockVisible(b)) continue
		const label = String(b.textContent == null ? "" : b.textContent).trim()
		if (!label) continue
		out.push({ label: label, title: b.title || "", disabled: !!b.disabled, node: b })
	}
	return out
}
function dockSync() {
	const np = $("nextphase"), dn = $("mapdockNext"), dk = $("mapdock"), da = $("mapdockActs")
	if (!np || !dn || !dk) return
	dn.disabled = !!np.disabled
	dn.textContent = String(np.textContent || "").trim() || "下一阶段"
	dn.title = np.title || "推进到下一阶段"
	if (da) {
		const list = dockBarButtons()
		const ok = list.filter(function (a) { return !a.disabled }).length
		da.textContent = ok ? "动作 " + ok : "动作"
		da.title = ok ? "本阶段可用动作 " + ok + " 项（与顶栏动作条同源）" : "本阶段没有可在地图执行的动作"
	}
	const isOver = (typeof view !== "undefined" && !!view && view.state === "game_over")
	dk.hidden = !!inReplay() || isOver
}
function dockOpenActions() {
	const list = dockBarButtons()
	dockLastList = list
	const ok = list.filter(function (a) { return !a.disabled }).length
	const rows = list.length ? list.map(function (a, i) {
		return '<div class="dock-row"><button type="button" data-dock="' + i + '"' +
			(a.disabled ? " disabled" : "") + (a.title ? ' title="' + esc(a.title) + '"' : "") + ">" +
			esc(a.label) + "</button>" +
			(a.disabled && a.title ? '<span class="dock-why">' + esc(a.title) + "</span>" : "") + "</div>"
	}).join("") : '<p class="dock-none">本阶段没有可在地图执行的动作（头条 / 待决 / 终局阶段属正常）。</p>'
	openInfo("本阶段动作 · " + ok + "/" + list.length, '<div class="dock-acts">' + rows + "</div>" +
		'<p class="dock-note">与顶栏动作条完全同源：置灰项的灰色文字就是不可用原因；点关闭、点遮罩或按 ESC 收起。</p>')
	const m = $("infoview")
	if (!m) return
	m.dataset.dockMenu = "1"
	const body = m.querySelector(".ibody")
	if (body && !body.dataset.dockAct) {
		body.dataset.dockAct = "1"
		body.addEventListener("click", function (ev) {
			const b = ev.target && ev.target.closest ? ev.target.closest("button[data-dock]") : null
			if (!b || b.disabled) return
			const snap = dockLastList[Number(b.dataset.dock)]
			if (!snap) return
			/* 动作条可能已被重绘：优先用快照节点，失效则按文字重新找一枚 */
			let node = (snap.node && document.contains && document.contains(snap.node)) ? snap.node : null
			if (!node) {
				const again = dockBarButtons().filter(function (x) { return x.label === snap.label && !x.disabled })[0]
				node = again && again.node
			}
			if (!node || node.disabled) return
			const box = $("infoview")
			if (box) box.hidden = true
			node.click()
		})
	}
}
/* ---- 坞的位置记忆与拖动（0.12.16 · 用户「希望方便玩家放到习惯的地方」） ----
 * · 拖：pointerdown/move/up（鼠标 + 触摸同一套），移动超过 5px 才算拖，
 *   避免「想点下一阶段却轻微抖手」被当成拖动；拖完那一下的 click 在捕获阶段拦掉。
 * · 存：按**视口百分比**存坞心（localStorage），换窗口尺寸 / 转屏后仍在合理位置。
 * · 复位：双击坞的空白处（不是按钮上）回到默认的底部中央。
 * 位置只影响呈现，不碰任何对局状态与规则层。 */
const DOCK_POS_KEY = "sos:mapdock:pos"
let dockDrag = null, dockMoved = false
function dockDefaultPos() {
	const dk = $("mapdock")
	if (!dk) return
	dk.style.left = ""; dk.style.top = ""; dk.style.bottom = ""; dk.style.transform = ""
	dk.classList.remove("moved")
}
function dockSetPos(px, py) {
	const dk = $("mapdock")
	if (!dk) return
	const r = dk.getBoundingClientRect()
	const w = r.width || 120, h = r.height || 40
	const vw = window.innerWidth || 0, vh = window.innerHeight || 0
	const x = Math.max(4, Math.min(Math.max(4, vw - w - 4), px))
	const y = Math.max(4, Math.min(Math.max(4, vh - h - 4), py))
	dk.style.left = Math.round(x) + "px"
	dk.style.top = Math.round(y) + "px"
	dk.style.bottom = "auto"
	dk.style.transform = "none"
	dk.classList.add("moved")
}
function dockSavePos() {
	const dk = $("mapdock")
	if (!dk) return
	const r = dk.getBoundingClientRect()
	const vw = window.innerWidth || 1, vh = window.innerHeight || 1
	try {
		localStorage.setItem(DOCK_POS_KEY, JSON.stringify({
			cx: Math.round(((r.left + r.width / 2) / vw) * 1000) / 1000,
			cy: Math.round(((r.top + r.height / 2) / vh) * 1000) / 1000,
		}))
	} catch (e) { }
}
function dockRestorePos() {
	const dk = $("mapdock")
	if (!dk) return
	let p = null
	try { p = JSON.parse(localStorage.getItem(DOCK_POS_KEY) || "null") } catch (e) { p = null }
	if (!p || typeof p.cx !== "number" || typeof p.cy !== "number") { dockDefaultPos(); return }
	const r = dk.getBoundingClientRect()
	const vw = window.innerWidth || 0, vh = window.innerHeight || 0
	dockSetPos(p.cx * vw - (r.width || 120) / 2, p.cy * vh - (r.height || 40) / 2)
}
function dockResetPos() {
	try { localStorage.removeItem(DOCK_POS_KEY) } catch (e) { }
	dockDefaultPos()
}
function dockBindDrag() {
	const dk = $("mapdock")
	if (!dk || dk.dataset.drag) return
	dk.dataset.drag = "1"
	dk.title = "可拖动到顺手的位置；双击坞的空白处复位"
	dk.addEventListener("pointerdown", function (ev) {
		if (ev.button != null && ev.button !== 0) return
		const r = dk.getBoundingClientRect()
		dockDrag = {
			id: ev.pointerId, sx: ev.clientX, sy: ev.clientY,
			ox: r.left, oy: r.top, w: r.width, h: r.height, moved: false,
		}
		/* 2026-11-16 · H43：**不要**在 pointerdown 就 setPointerCapture ——
		 * 指针捕获会把随后的 click 目标改写成坞本身，坞里的「下一阶段 / 动作」
		 * 两个按钮就再也收不到 click（用户「所有剧本，任何时候点下一阶段浮窗都没用」）。
		 * 现在改为越过 5px 阈值、确认是拖动之后才捕获。 */
	})
	dk.addEventListener("pointermove", function (ev) {
		if (!dockDrag || ev.pointerId !== dockDrag.id) return
		const dx = ev.clientX - dockDrag.sx, dy = ev.clientY - dockDrag.sy
		if (!dockDrag.moved && Math.abs(dx) + Math.abs(dy) < 5) return
		if (!dockDrag.moved) {
			dockDrag.moved = true
			try { dk.setPointerCapture(ev.pointerId) } catch (e) { }
		}
		dk.classList.add("dragging")
		dockSetPos(dockDrag.ox + dx, dockDrag.oy + dy)
		if (ev.cancelable) ev.preventDefault()
	})
	function endDrag(ev) {
		if (!dockDrag || (ev && ev.pointerId !== dockDrag.id)) return
		const moved = dockDrag.moved
		dockDrag = null
		dk.classList.remove("dragging")
		try { dk.releasePointerCapture(ev.pointerId) } catch (e) { }
		if (moved) {
			dockSavePos()
			/* 紧随 pointerup 的 click 要吞掉，否则拖完手一松就误触了按钮 */
			dockMoved = true
			setTimeout(function () { dockMoved = false }, 260)
		}
	}
	dk.addEventListener("pointerup", endDrag)
	dk.addEventListener("pointercancel", endDrag)
	dk.addEventListener("click", function (ev) {
		if (dockMoved) { ev.preventDefault(); ev.stopPropagation(); return }
		/* 2026-11-16 · H43 兜底：若浏览器仍把 click 目标改写成坞本身（指针捕获副作用），
		 * 用命中测试找回真按钮，保证「下一阶段 / 动作」在任何情况下都点得动。 */
		if (ev.target !== dk) return
		const el = document.elementFromPoint ? document.elementFromPoint(ev.clientX, ev.clientY) : null
		const btn = el && el.closest ? el.closest("#mapdockNext,#mapdockActs") : null
		if (!btn) return
		ev.preventDefault(); ev.stopPropagation()
		if (btn.id === "mapdockNext") {
			const n = $("nextphase")
			if (n && !n.disabled) n.click()
		} else if (typeof dockOpenActions === "function") dockOpenActions()
	}, true)
	dk.addEventListener("dblclick", function (ev) {
		if (ev.target !== dk) return
		ev.preventDefault()
		dockResetPos()
	})
}
function initMapDock() {
	const dk = $("mapdock"), np = $("nextphase")
	if (!dk || !np) return
	if (!dockBound) {
		dockBound = true
		const dn = $("mapdockNext"), da = $("mapdockActs")
		if (dn) dn.addEventListener("click", function () {
			const n = $("nextphase")
			if (n && !n.disabled) n.click()
		})
		if (da) da.addEventListener("click", dockOpenActions)
		/* ESC 收起：与 HE / SD 三路关闭同口径，自己绑一次（不依赖各剧本的 bindInfoView） */
		document.addEventListener("keydown", function (ev) {
			const k = ev && (ev.key || ev.keyCode)
			if (k !== "Escape" && k !== "Esc" && k !== 27) return
			const box = $("infoview")
			if (box && !box.hidden && box.dataset.dockMenu === "1") box.hidden = true
		})
		/* 顶栏真按钮一改（disabled / 文字 / title），坞立刻跟上；不轮询、不接管规则层 */
		if (window.MutationObserver) {
			try {
				new MutationObserver(function () { dockSync() }).observe(np, {
					attributes: true, childList: true, characterData: true, subtree: true,
				})
			} catch (e) { }
		}
		dockBindDrag()
		window.addEventListener("resize", function () { dockRestorePos() })
	}
	dockSync()
	/* 首次恢复位置放在 dockSync 之后：坞此刻才 visible，量得到真实宽高 */
	if (dk.dataset.pos !== "1") { dk.dataset.pos = "1"; dockRestorePos() }
}
/* 各剧本的 on_init 是链式覆盖、HE/OS/WMTE 不调 PREV.init —— 所以坞自己起，
 * 与 refreshLogKinds() 同一套「0/400/1500ms 兜底」节奏（幂等）。 */
;[0, 400, 1500].forEach(function (ms) { setTimeout(function () { initMapDock() }, ms) })

/* 会话 4：战线/对象动作弹窗迁至 sd-play.js；核心只留 window.* 钩子调用 */
/* ---------------- 0.12.17 S4 · G31 通用「未上场算子」托盘 ----------------
 * 从 HE #hetray 抽出去剧本前缀的通用 helper。只负责建 / 更新 DOM，
 * 算子数据由各剧本按自己已有的闲置数据传入；无数据只显示「待核」文字，
 * 绝不编造算子（裁决 3）。类名由 play.css 的 S4 冻结区统一定义。 */
window.SOSTray = (function () {
	function mount(host, items, label) {
		if (!host) return null
		let box = host.querySelector(".sos-tray")
		if (!box) {
			box = document.createElement("div")
			box.className = "sos-tray"
			host.appendChild(box)
		}
		const head = document.createElement("div")
		head.className = "sos-tray-label"
		head.textContent = label || "未上场算子"
		box.innerHTML = ""
		box.appendChild(head)
		const list = Array.isArray(items) ? items : []
		if (!list.length) {
			const none = document.createElement("span")
			none.className = "sos-tray-pending"
			none.textContent = "暂无可用数据"
			box.appendChild(none)
			return box
		}
		list.forEach(function (it) {
			const d = document.createElement("div")
			d.className = "sos-tray-piece"
			if (it && it.file) d.style.backgroundImage = 'url("' + it.file + '")'
			else d.textContent = (it && it.label) ? it.label : ""
			if (it && it.title) d.title = it.title
			box.appendChild(d)
		})
		return box
	}
	return { mount: mount }
})()

/* ---------------- 版图悬浮文字提示（共享机制骨架，会话 3） ----------------
 * 只搬 HE #hetip 的「建提示框 / 跟随鼠标 / 绑定热区」纯机制，不含任何剧本的
 * 热区坐标与规则文字。各剧本热区实测后回填 window.SOS_TIP.ZONES[key]，
 * 未回填前热区为空、开关默认关；HE 仍用自带 #hetip，不走这套。 */
window.SOS_TIP = (function () {
	var tip = null, layer = null, on = false, raf = 0
	/* 会话 4 回填（2026-11-14）：全部取自各剧本**已有实测数据**，经各自 toMap() 口径换算成 DOM px。
	 * 生成脚本 _work/tools/gen_session4_zones.js；任何一项都未用目测坐标。
	 *   soviet-dawn  : data.js BOARD.areas（6600×5102 → #map 3300×2551，0.5×）
	 *   first-jihad  : fj-data.js ZONES.bbox（3364×2194，SCALE/OFF 同 fj-play.js:140-143）
	 *   ottoman-sunset: os-data.js MARKERS 实测 frame（1660×1057，D.MAP.scale/offsetY）
	 *   wmte         : wmte-data.js BOARD.boxes（7500×4852，SCALE=3300/7500）
	 * 提示文字只给印刷区名称，不含规则数值 / 内部编号 / 底本路径。 */
	var ZONES = {
		"soviet-dawn": [
			[1278, 1750, 1578, 2140, "<b>政见分歧表</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[2190, 1000, 2500, 1525, "<b>事件牌堆</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[1790, 1290, 2090, 1530, "<b>游戏程序</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[1828, 838, 2195, 1244, "<b>第一次世界大战状态</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[2665, 100, 3150, 1525, "<b>红军重建表</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[2088, 114, 2542, 420, "<b>可用资源格</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
		],
		"first-jihad": [
			[44, 1044, 170, 2055, "<b>West AP Track</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[269, 1044, 395, 2059, "<b>East AP Track</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[72, 291, 228, 450, "<b>Berber Revolt Status</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[1514, 369, 1788, 506, "<b>Blessings</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[2286, 357, 2782, 670, "<b>Units Out Of Play</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
		],
		"ottoman-sunset": [
			[1654, 348, 2749, 438, "<b>Turkish National Will Track · 国家意志轨</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[1523, 547, 3028, 702, "<b>Victories / Defeats / Stalemates · 三结果盒</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[72, 766, 668, 925, "<b>Off-Map Theaters · 离屏战区三盒</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[82, 1163, 809, 1326, "<b>Intelligence Bureau · 情报局四框</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[835, 867, 962, 994, "<b>War Weariness · 战争疲惫专用框</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[1475, 2147, 1714, 2306, "<b>Kaiserschlacht · 皇帝会战放置位</b><br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
		],
		"wmte": [
			[260, 241, 803, 448, "<b>神风可用格</b>　AVAILABLE KAMIKAZES<br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[1749, 1457, 2011, 1622, "<b>防御工事可用格</b>　AVAILABLE FORTIFICATIONS<br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[1837, 718, 1995, 871, "<b>美国潜艇档位</b>　U.S. SUBS / OIL DRM<br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[1397, 518, 1626, 765, "<b>日本本土（格 0）</b>　JAPAN<br>版图印刷区（放大后印刷字较小，此处给出清晰名称）"],
			[1188, 315, 1232, 359, "<b>中1 满洲</b>　Manchuria<br>方形领土区域"],
			[1014, 477, 1058, 521, "<b>中2 北京</b>　Beijing<br>方形领土区域"],
			[816, 567, 860, 611, "<b>中3 湖北</b>　Hubei<br>方形领土区域"],
			[950, 765, 994, 809, "<b>中4 湖南</b>　Hunan<br>方形领土区域"],
			[754, 865, 798, 909, "<b>中5 贵州</b>　Guizhou<br>方形领土区域"],
			[609, 617, 653, 661, "<b>中6 云南</b>　Yunnan<br>方形领土区域 · 盟军设防（-1DRM）"],
			[544, 839, 588, 883, "<b>中7 重庆</b>　Chongqing<br>方形领土区域 · 击出格（-2DRM）"],
			[1367, 979, 1419, 1031, "<b>尼1 冲绳</b>　Okinawa<br>圆形岛屿区域"],
			[1637, 943, 1689, 995, "<b>尼2 硫黄岛</b>　Iwo Jima<br>圆形岛屿区域"],
			[1706, 1241, 1758, 1293, "<b>尼3 马里亚纳</b>　Marianas<br>圆形岛屿区域"],
			[2240, 1417, 2292, 1469, "<b>尼4 马绍尔</b>　Marshalls<br>圆形岛屿区域"],
			[1987, 1816, 2039, 1868, "<b>尼5 所罗门</b>　Solomons<br>圆形岛屿区域"],
			[2251, 2072, 2295, 2116, "<b>尼6 新赫布里底</b>　New Hebrides<br>方形领土区域"],
			[2586, 897, 2630, 941, "<b>尼7 中途岛</b>　Midway<br>方形领土区域"],
			[3072, 1112, 3116, 1156, "<b>尼8 夏威夷</b>　Hawaii<br>方形领土区域 · 夏威夷设防（-2DRM）"],
			[3124, 564, 3168, 608, "<b>尼9 西海岸</b>　West Coast<br>方形领土区域 · 击出格（-2DRM）"],
			[1118, 1009, 1170, 1061, "<b>麦1 台湾</b>　Formosa<br>圆形岛屿区域"],
			[1125, 1255, 1177, 1307, "<b>麦2 吕宋</b>　Luzon<br>圆形岛屿区域 · 盟军设防（-1DRM）"],
			[1243, 1467, 1287, 1511, "<b>麦3 棉兰老</b>　Mindanao<br>方形领土区域"],
			[1578, 1686, 1622, 1730, "<b>麦4 荷兰迪亚</b>　Hollandia<br>方形领土区域"],
			[1643, 1964, 1687, 2008, "<b>麦5 莫尔兹比港</b>　Port Moresby<br>方形领土区域 · 盟军设防（-1DRM）"],
			[1919, 2194, 1963, 2238, "<b>麦6 澳大利亚</b>　Australia<br>方形领土区域 · 击出格（-2DRM）"],
			[863, 1042, 907, 1086, "<b>英1 香港</b>　Hong Kong<br>方形领土区域"],
			[892, 1440, 936, 1484, "<b>英2 北婆罗洲</b>　British Borneo<br>方形领土区域"],
			[609, 1465, 653, 1509, "<b>英3 马来亚</b>　Malaya<br>方形领土区域 · 盟军设防（-1DRM）"],
			[486, 1091, 530, 1135, "<b>英4 缅甸</b>　Burma<br>方形领土区域 · 盟军设防（-1DRM）"],
			[175, 1461, 219, 1505, "<b>英5 锡兰</b>　Ceylon<br>方形领土区域"],
			[173, 1020, 217, 1064, "<b>英6 印度</b>　India<br>方形领土区域 · 击出格（-2DRM）"],
			[849, 1691, 893, 1735, "<b>ABDA1 南婆罗洲</b>　Dutch Borneo<br>方形领土区域"],
			[596, 1774, 640, 1818, "<b>ABDA2 苏门答腊</b>　Sumatra<br>方形领土区域"],
			[1089, 1688, 1133, 1732, "<b>ABDA3 西里伯斯</b>　Celebes<br>方形领土区域"],
			[1271, 1876, 1315, 1920, "<b>ABDA4 帝汶</b>　Timor<br>方形领土区域"],
			[819, 2003, 863, 2047, "<b>ABDA5 爪哇</b>　Java<br>方形领土区域 · 油井格"],
			[1488, 613, 1548, 673, "<b>日0 日本本土</b>　Japan<br>方形领土区域 · 本土要塞"],
			[1879, 325, 1905, 351, "<b>日军轨 0</b><br>资源轨道格（标记放此处）"],
			[2198, 325, 2224, 351, "<b>日军轨 1</b><br>资源轨道格（标记放此处）"],
			[2343, 325, 2369, 351, "<b>日军轨 2</b><br>资源轨道格（标记放此处）"],
			[2488, 325, 2514, 351, "<b>日军轨 3</b><br>资源轨道格（标记放此处）"],
			[2633, 325, 2659, 351, "<b>日军轨 4</b><br>资源轨道格（标记放此处）"],
			[2778, 325, 2804, 351, "<b>日军轨 5</b><br>资源轨道格（标记放此处）"],
			[2923, 325, 2949, 351, "<b>日军轨 6</b><br>资源轨道格（标记放此处）"],
			[1879, 472, 1905, 498, "<b>国威轨 0</b><br>资源轨道格（标记放此处）"],
			[2198, 472, 2224, 498, "<b>国威轨 1</b><br>资源轨道格（标记放此处）"],
			[2343, 472, 2369, 498, "<b>国威轨 2</b><br>资源轨道格（标记放此处）"],
			[2488, 472, 2514, 498, "<b>国威轨 3</b><br>资源轨道格（标记放此处）"],
			[2633, 472, 2659, 498, "<b>国威轨 4</b><br>资源轨道格（标记放此处）"],
			[2778, 472, 2804, 498, "<b>国威轨 5</b><br>资源轨道格（标记放此处）"],
			[2923, 472, 2949, 498, "<b>国威轨 6</b><br>资源轨道格（标记放此处）"],
			[1879, 619, 1905, 645, "<b>石油轨 0</b><br>资源轨道格（标记放此处）"],
			[2198, 619, 2224, 645, "<b>石油轨 1</b><br>资源轨道格（标记放此处）"],
			[2343, 619, 2369, 645, "<b>石油轨 2</b><br>资源轨道格（标记放此处）"],
			[2488, 619, 2514, 645, "<b>石油轨 3</b><br>资源轨道格（标记放此处）"],
			[2633, 619, 2659, 645, "<b>石油轨 4</b><br>资源轨道格（标记放此处）"],
			[2778, 619, 2804, 645, "<b>石油轨 5</b><br>资源轨道格（标记放此处）"],
			[2923, 619, 2949, 645, "<b>石油轨 6</b><br>资源轨道格（标记放此处）"],
		],
		/* 残酷的必要性：2026-11-21 起不再注册共享热区。
		 * CN 的印刷区由 cn-play.js 自己的 #cnspots（细粒度静态区）、#cnpolcells（18 格）、
		 * #cnitcells（Irish Troubles）、#cndeck（抽/弃牌堆）分别拥有，避免双提示与套话文案。 */
		"cruel-necessity": [],
	}
	function ensure() {
		if (tip || !document.body) return tip
		tip = document.createElement("div")
		tip.className = "sos-tip"
		tip.hidden = true
		document.body.appendChild(tip)
		return tip
	}
	function move(ev) {
		if (!tip || tip.hidden) return
		var w = tip.offsetWidth || 200, h = tip.offsetHeight || 40
		var x = ev.clientX + 14, y = ev.clientY + 16
		if (x + w > window.innerWidth - 8) x = ev.clientX - w - 12
		if (y + h > window.innerHeight - 8) y = ev.clientY - h - 12
		tip.style.left = Math.max(4, x) + "px"
		tip.style.top = Math.max(4, y) + "px"
	}
	function bind(el, html) {
		el.addEventListener("mouseenter", function (ev) {
			ensure(); if (!tip) return
			tip.innerHTML = html; tip.hidden = false; move(ev)
		})
		el.addEventListener("mousemove", move)
		el.addEventListener("mouseleave", function () { if (tip) tip.hidden = true })
	}
	function currentKey() {
		var b = document.body
		if (b.classList.contains("he")) return "he"
		if (b.classList.contains("wmte")) return "wmte"
		if (b.classList.contains("os")) return "ottoman-sunset"
		if (b.classList.contains("fj")) return "first-jihad"
		/* 残酷的必要性：body.cn 由 cn-play.js buildBoard() 打上；用 cnpre（html 类）兜首帧。 */
		if (b.classList.contains("cn") || document.documentElement.classList.contains("cnpre")) return "cruel-necessity"
		return "soviet-dawn"
	}
	function mount() {
		var map = document.getElementById("map")
		if (!map) return
		if (layer && layer.parentNode === map) return
		if (layer && layer.parentNode) layer.parentNode.removeChild(layer)
		layer = document.createElement("div")
		layer.id = "soszones"
		layer.className = "sos-zones"
		map.appendChild(layer)
		;(ZONES[currentKey()] || []).forEach(function (z) {
			var d = document.createElement("div")
			d.className = "sos-zone"
			d.style.left = z[0] + "px"
			d.style.top = z[1] + "px"
			d.style.width = (z[2] - z[0]) + "px"
			d.style.height = (z[3] - z[1]) + "px"
			bind(d, z[4])
			layer.appendChild(d)
		})
	}
	function guard() {
		if (!on) return
		if (!layer || layer.parentNode !== document.getElementById("map")) mount()
		raf = window.requestAnimationFrame ? window.requestAnimationFrame(guard) : 0
	}
	function syncMenu() {
		var li = document.querySelector("#toolbar details menu li[data-sos-tip]")
		if (li) li.className = "menu_item " + (on ? "checked" : "unchecked")
	}
	function start() {
		mount()
		if (!raf && window.requestAnimationFrame) raf = window.requestAnimationFrame(guard)
	}
	function set(next) {
		on = !!next
		try { localStorage.setItem("sos:tooltip", on ? "1" : "0") } catch (e) { }
		if (tip) tip.hidden = true
		if (on) start()
		else {
			if (raf && window.cancelAnimationFrame) window.cancelAnimationFrame(raf)
			raf = 0
			if (layer && layer.parentNode) layer.parentNode.removeChild(layer)
			layer = null
		}
		syncMenu()
	}
	function installMenu() {
		var menu = document.querySelector("#toolbar details menu")
		if (!menu) return
		var li = menu.querySelector("li[data-sos-tip]")
		if (!li) {
			li = document.createElement("li")
			li.className = "menu_item"
			li.dataset.sosTip = "1"
			li.textContent = "版图文字提示"
			li.addEventListener("click", function () { set(!on) })
			menu.appendChild(li)
		}
		try { on = localStorage.getItem("sos:tooltip") === "1" } catch (e) { on = false }
		syncMenu()
		if (on) start()
	}
	return { ZONES: ZONES, bind: bind, mount: mount, set: set, installMenu: installMenu }
})()

/* ---------------- 牌表总览（会话 3，数据取 data.CARDS，无新数据源） ---------------- */
function openDeckTable() {
	const src = (typeof data !== "undefined" && data.CARDS) ? data.CARDS : {}
	const cards = Object.keys(src).map(function (k) { return src[k] })
	cards.sort(function (a, b) { return Number(a.no) - Number(b.no) })
	let html = '<div class="ihelp"><p>共 <b>' + cards.length +
		'</b> 张事件卡，按卡面印刷号排序；卡名与效果为中文译文，以卡面原文为准。</p>'
	html += '<table class="sd-decktable"><thead><tr><th>卡号</th><th>卡名</th><th>时段</th><th>行动点</th><th>效果</th></tr></thead><tbody>'
	cards.forEach(function (c) {
		const eff = String(c.effect || "").replace(/\s+/g, " ").trim()
		html += "<tr><td>" + esc(c.no || c.id) + "</td><td>" + esc(c.name || "—") + "</td><td>" +
			esc(c.epoch || "—") + "</td><td>" + esc(c.ap == null ? "—" : c.ap) + "</td><td>" +
			esc(eff.length > 110 ? eff.slice(0, 110) + "…" : eff) + "</td></tr>"
	})
	html += "</tbody></table></div>"
	openInfo("牌表总览 · " + cards.length + " 张", html)
}

function infoHelp() {
	openInfo("操作说明", '<div class="ihelp">' +
		"<p><b>上手</b>：<a href='" + esc(MOD_BASE + "quickstart-zh.html") + "' target='_blank'>苏维埃的黎明 · 简易流程（10 分钟上手）</a>；完整规则见齿轮菜单的规则书原件（中文 PDF）。</p>" +
		"<p><b>回合流程</b>：顶栏「下一阶段」推进 头条 → 白军移动 → 苏维埃行动 → 政见分歧；白军阶段自动推进，需要你决定时弹「待决」。</p>" +
		"<p><b>进攻</b>：苏维埃行动阶段点地图上的战线算子选中（青色直角环），再点「进攻 / 储备攻势 / 坦克军」。</p>" +
		"<p><b>地图</b>：抽牌堆旁的「查看／牌堆」按钮打开牌堆；<b>点事件牌堆（或旁边的「事件／效果」按钮）</b>看当前事件牌的完整效果与分阶段结算；生效中的事件标记贴在它发挥作用的格子旁；<b>橙色框</b>=本步移动的算子，<b>灰色虚线框</b>=它原来所在的位置。</p>" +
		"<p><b>撤销</b>：顶栏「撤销」或菜单「撤销一步」回退上一个动作，抽牌与掷骰的随机序列一并回退。</p>" +
		"<p><b>不在游戏中使用</b>：整枚没上版的算子放在右下插画区，每张右下角的小图是它的另一面。</p>" +
		"</div>")
}
function infoSummary() {
	const f = (view.fronts || []).map(function (x) {
		return "<li><b>" + esc(x.zh) + "</b>：" + (x.removed ? "已移除"
			: esc(x.cell || "—") + " · " + (x.active ? "激活" : "未激活") + " · 战力 " + esc(x.combat)) + "</li>"
	}).join("")
	const mk = (view.markerZh || []).length ? view.markerZh.map(esc).join("、") : "无"
	const rs = (view.resZh || []).length ? view.resZh.map(esc).join("、") : "无"
	const dk = view.decks || {}
	openInfo("局面摘要", '<div class="isum">' +
		"<p><b>第 " + view.turn + " 回合</b> · " + esc(view.phaseZh) + " · " + esc(view.epoch || "") + "</p>" +
		"<p>政治等级 <b>" + view.political + "</b>（抵抗 " + (view.resist == null ? "终局格" : view.resist) +
		"） · 行动点 <b>" + view.ap + "</b></p>" +
		"<p>牌堆：白昼 " + (dk["白昼"] || 0) + " / 黑夜 " + (dk["黑夜"] || 0) + " / 黎明 " + (dk["黎明"] || 0) +
		" · 弃牌 " + view.discard + "</p>" +
		"<p>资源：预备攻势 " + view.reserve + " · 政治法令 " + view.decree + "</p>" +
		"<p>生效标记：" + esc(mk) + "</p><p>已获得重建标记：" + esc(rs) + "</p>" +
		'<div class="dh2">六条战线</div><ul>' + f + "</ul></div>")
}
/* ---------------- 表格参考（0.3.19） ----------------
 * 菜单「文档 → 表格参考」。数据源与规则层同源：版图印刷表来自 tables.js
 * （10_表格数据/game_tables.csv），战线轨道与抵抗值来自 data.js。
 * 目的：对局中不用翻规则书 PDF —— 轨道印刷值、抵抗值、分歧表、重建表、四张计分表一页看完。 */
function infoTables() {
	const T = (typeof TABLES !== "undefined" && TABLES) ? TABLES : {}
	const tbl = function (head, rows) {
		return '<table class="tt"><tr>' + head.map(h => "<th>" + h + "</th>").join("") + "</tr>" +
			rows.map(r => "<tr>" + r.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") +
			"</table>"
	}
	const sec = function (title, html, note) {
		return '<div class="tsec"><div class="dh2">' + title + "</div>" +
			(note ? '<div class="tnote">' + note + "</div>" : "") + html + "</div>"
	}
	let html = '<div class="tref">'

	/* 六条战线轨道：order 1 = 离莫斯科最远那端（印着最大数值），order 越大越靠近莫斯科 */
	const tracks = (data.FRONTS || []).map(function (f) {
		const cells = (data.BOARD.spaces || []).filter(s => s.track === f.id)
			.sort((a, b) => a.order - b.order)
		const line = cells.map(s => esc(s.name) + " <b>" + s.value + "</b>" + (s.crisis ? "*" : "")).join(" → ")
		return [esc(f.zh), line]
	})
	html += sec("六条战线轨道", tbl(["战线", "离莫斯科远 → 近（印刷值）"], tracks),
		"推进 = 朝莫斯科方向移动一格；数值是该格的计分 VP，* 为政治危机格（进入后政治等级 -1，[6.3]）。")

	html += sec("政治行动抵抗值 [7.4]",
		tbl(["政治等级", "抵抗值（掷骰需 > 此值）"], [
			["1 – 3", "3"], ["4 – 6", "4"], ["7 – 8", "5"],
			["0", "政治失败，游戏立即结束"], ["9", "政治胜利，游戏立即结束"],
		]),
		"抵抗值是当前政治等级格括号里的数字；政治法令标记不改变抵抗值。")

	if (T.DISSENT && T.DISSENT.length) {
		html += sec("政见分歧表 [8.0]",
			tbl(["掷骰", "结果"], T.DISSENT.map(r => [esc(r.roll), esc(r.zh)])),
			"每个未使用的行动点 +1 点数（「马赫诺」#41 除外，[7.6]）。")
	}
	if (T.REORG && T.REORG.length) {
		html += sec("重建红军表 [7.5]",
			tbl(["掷骰", "结果"], T.REORG.map(r => [esc(r.roll), esc(r.zh)])),
			"重建判定 ≥6 成功后，再掷一次无修正骰查此表；对应标记已获得时改取帝国黄金储备。")
	}

	const lv = function (id, head) {
		return tbl(head, (T[id] || []).map(r => [esc(r.roll), esc(r.zh)]))
	}
	html += sec("政治胜利等级 [9.1.1]",
		lv("POL_WIN_LV", ["得分", "等级"]),
		"计分：战线格值（未激活 +1）+ 移除战线 +6（波罗的 Germany 面除外）+ 可用资源格标记 ×2 + 黑夜与黎明均未加入 +9（仅黎明未加入 +5，不叠加）。")
	html += sec("政治失败等级 [9.1.2]", lv("POL_LOSE_LV", ["弃牌堆张数", "等级"]),
		"弃牌堆 = 已经用过的卡。")
	html += sec("军事胜利等级 [9.2.1]",
		lv("MIL_WIN_LV", ["得分", "等级"]),
		"计分同政治胜利前三项，另加「政治等级标记当前所在格的数值」；不计牌组未加入的分数。")
	html += sec("军事失败等级 [9.2.2]", lv("MIL_LOSE_LV", ["未弃牌张数", "等级"]),
		"未弃牌 = 全部 48 张 − 弃牌堆（含未进入游戏的卡）。")
	html += "</div>"
	openInfo("表格参考 · 轨道 / 抵抗 / 分歧 / 重建 / 计分", html)
}
function infoCounters() {
	const A = art(), F = A && A.counterFaces
	if (!F) { openInfo("算子正反面对照", "<p>配对表未加载。</p>"); return }
	const cell = function (cid) {
		return '<div class="cf"><img src="' + tile(cid) + '" alt=""><span>' + cid + "</span></div>"
	}
	const pairs = Object.keys(F.frontToBack).map(function (k) {
		return '<div class="cpair">' + cell(k) + '<div class="cswap">⇄</div>' + cell(F.frontToBack[k]) + "</div>"
	}).join("")
	const singles = (F.fronts || []).filter(function (k) { return !F.frontToBack[k] }).map(function (k) {
		return '<div class="cpair">' + cell(k) + '<div class="cswap">单面</div></div>'
	}).join("")
	openInfo("算子正反面对照 · " + F.entities + " 枚物理算子 / 43 张贴图",
		"<p>一枚算子的正反面是两张贴图。左列 = 原版正面，右列 = 翻面（技术命名，不代表规则上的正反面）。</p>" +
		'<div class="cgrid">' + pairs + singles + "</div>")
}

/* ---------------- 齿轮菜单（0.3.6） ----------------
 * 平台 client.js 会往第一个 <details> 的 <menu> 注入「回到首页 / 笔记」等并插
 * 一个 separator 在最前；这里只追加本作自己的项，built 标记保证 on_init 重跑不重复。
 * 每项都绑定真实功能；checked 项沿用平台 menu li.checked/unchecked 的 ✓。 */
function menuCheck(li, on) { li.className = "menu_item " + (on ? "checked" : "unchecked") }
function syncMenuChecks() {
	const popup = document.querySelector("#toolbar details menu")
	if (!popup) return
	Array.prototype.forEach.call(popup.querySelectorAll("li[data-check]"), function (li) {
		if (li._check) menuCheck(li, !!li._check())
	})
}
function placeToolbarMenu() {
	const tb = $("toolbar")
	const menu = document.querySelector("#toolbar details menu")
	if (!tb || !menu) return
	const r = tb.getBoundingClientRect()
	menu.style.top = Math.round(r.bottom + 2) + "px"
	menu.style.left = Math.round(r.left) + "px"
	menu.style.maxHeight = Math.max(140, window.innerHeight - r.bottom - 12) + "px"
}
function buildMenu() {
	/* 平台图标在 SITE_PREFIX 下（/ga 等），静态 src 会 404，故用脚本补前缀 */
	const icon = $("menuicon")
	if (icon) icon.src = (window.SITE_PREFIX || "") + "/images/cog.svg"
	const popup = document.querySelector("#toolbar details menu")
	if (!popup) return
	if (!popup.dataset.built) {
		popup.dataset.built = "1"
		const items = [
			{ sep: true }, { title: "文档" },
			{ act: "rules", label: "规则书原件（中文 PDF）", link: MOD_BASE + "rules-zh.pdf" },
			{ act: "about", label: "关于本作", link: MOD_BASE + "about.html" },
			{ act: "help", label: "操作说明", fn: infoHelp },
			{ act: "tables", label: "表格参考（轨道 / 分歧 / 重建 / 计分）", fn: infoTables },
			{ sep: true }, { title: "局面" },
			{ act: "deck", label: "牌堆查看", fn: openDeckView },
			{ act: "decktable", label: "牌表总览（按印刷号）", fn: openDeckTable },
			{ act: "event", label: "当前事件牌效果", fn: openEventView },
			{ act: "summary", label: "局面摘要", fn: infoSummary },
			{ act: "counters", label: "算子正反面对照", fn: infoCounters },
			{ sep: true }, { title: "视图" },
			{ act: "hl", label: "移动高亮", check: function () {
				return !!(window.Board && Board.getHighlight && Board.getHighlight())
			}, fn: function () {
				if (window.Board && Board.setHighlight) Board.setHighlight(!Board.getHighlight())
			} },
			{ act: "faces", label: "闲置区显示另一面", check: function () {
				return !!(window.Board && Board.getSpareFaces && Board.getSpareFaces())
			}, fn: function () {
				if (window.Board && Board.setSpareFaces) Board.setSpareFaces(!Board.getSpareFaces())
			} },
			{ sep: true }, { title: "动作" },
			{ act: "undo", label: "撤销一步", fn: function () { send_action("undo") } },
			{ act: "reload", label: "重新载入对局", fn: function () { location.reload() } },
			{ act: "concede", label: "投降…", fn: function () {
				if (window.confirm("确定投降？本局立即判负。")) send_action("concede")
			} },
		]
		items.forEach(function (it) {
			const li = document.createElement("li")
			if (it.sep) { li.className = "separator"; popup.appendChild(li); return }
			if (it.title) { li.className = "title"; li.textContent = it.title; popup.appendChild(li); return }
			li.dataset.act = it.act
			li.className = "menu_item"
			if (it.check) { li.dataset.check = "1"; li._check = it.check }
			if (it.link) {
				const a = document.createElement("a")
				a.target = "_blank"; a.rel = "noopener"
				a.href = it.link; a.textContent = it.label
				li.appendChild(a)
			} else li.textContent = it.label
			li.addEventListener("click", function () { if (it.fn) it.fn(); syncMenuChecks() })
			popup.appendChild(li)
		})
		const det = popup.parentElement
		if (det && !det.dataset.menuBound) {
			det.dataset.menuBound = "1"
			det.addEventListener("toggle", function () { placeToolbarMenu(); syncMenuChecks() })
			window.addEventListener("resize", placeToolbarMenu)
		}
	}
	placeToolbarMenu()
	syncMenuChecks()
	/* 会话 3：共享版图文字提示开关（默认关；热区实测后回填 SOS_TIP.ZONES） */
	if (window.SOS_TIP) window.SOS_TIP.installMenu()
}

/* 0.3.7：阶段条上的「下一阶段」是一次性绑定，不随 renderActionBar 重建 */
function bindNextPhase() {
	const b = $("nextphase")
	if (!b || b.dataset.bound) return
	b.dataset.bound = "1"
	b.addEventListener("click", function () {
		if (b.disabled) return
		/* 2026-11-18 用户反馈：推进阶段时自动收起当前事件/行动弹窗。
		 * 待决弹窗 #pending 不动（必须回答才能推进）；此处覆盖走平台绑定的 SD/HE/WMTE/CN。 */
		if (window.sdCloseAutoEvent) window.sdCloseAutoEvent()
		const _info = $("infoview")
		if (_info && !_info.hidden) _info.hidden = true
		if (typeof closeActionPopup === "function") closeActionPopup()
		send_action("next_phase")
	})
}

function on_update() {
	if (typeof view === "undefined" || !view) return
	/* 0.12.2：HE（哈布斯堡的月蚀）用 he-play.js 自建的版图层，不走 board.js 的
	 * 初设算子 / 事件标记 / 不在场区（那些读的是苏维埃/吉哈德的数据结构）。 */
	if (window.Board && String(view.scenario || "").indexOf("he") !== 0) Board.update(view)
	render()
	/* 用户反馈（2026-11-11，苏维埃的黎明）：推进到新阶段后看不到当前事件卡，
	 * 只有点「事件」按钮或撞上待决弹窗才看得到。改为每张新事件卡进入头条阶段
	 * （即点「下一阶段」翻到新回合的那一下）自动弹出事件牌效果。 */
	/* 平台每次刷新会重算 map fit；铺满状态要在其后补写一次（见 applyHeightFit） */
	setTimeout(applyHeightFit, 0)
}

/* 会话 4：自动弹卡 / 收起逻辑迁至 sd-play.js（on_update 链） */

/* ---------------- 卡面放大 ---------------- */
function bindZoom() {
	const z = $("zoom")
	if (!z || z.dataset.bound) return
	z.dataset.bound = "1"
	z.addEventListener("click", function () { z.hidden = true })
}
function openZoom(src) {
	if (!src) return
	const z = $("zoom")
	if (!z) return
	z.querySelector("img").src = src
	z.hidden = false
}

/* ---------------- 待决模态 ---------------- */
function bindPending() {
	const p = $("pending")
	if (!p || p.dataset.bound) return
	p.dataset.bound = "1"
	/* 卡面 / 「看分阶段结算」都在 #pendcard 里，内容每帧重建 → 用事件委托 */
	p.addEventListener("click", function (ev) {
		const t = ev.target
		if (!t) return
		if (t.classList && t.classList.contains("pcmore")) { openEventView(); return }
		if (t.classList && t.classList.contains("pcimg")) openZoom(cardFace(t.dataset.card))
	})
}

/* ---------------- 牌堆查看（0.3.4：按卡号排序，全部正面卡） ----------------
 * 入口在地图抽牌堆旁的按钮 / 整叠卡背（board.js → Board.bindDeck）。
 * 抽牌是随机的，不再有「顺序即抽牌顺序」这回事；查看时按印刷卡号升序平铺，
 * 卡面全部正面朝上，点缩略图放大。 */
function bindDeckView() {
	const m = $("deckview")
	if (!m || m.dataset.bound) return
	m.dataset.bound = "1"
	const c = $("deckclose")
	if (c) c.addEventListener("click", function () { m.hidden = true })
	m.addEventListener("click", function (ev) { if (ev.target === m) m.hidden = true })
	const b = $("deckbody")
	if (b) b.addEventListener("click", function (ev) {
		const im = ev.target && ev.target.closest ? ev.target.closest("img.df") : null
		if (!im || !im.dataset.card) return
		const src = cardFace(im.dataset.card)
		if (src) openZoom(src)
	})
}
function cardOf(id) { return (typeof data !== "undefined" && data.CARDS) ? data.CARDS[id] : null }
function cardNoNum(id) {
	const c = cardOf(id)
	const n = c ? parseInt(c.no, 10) : NaN
	return isNaN(n) ? 999 : n
}
/* 印刷卡号升序；同号（实体 #8 与地图印卡 #8）按 row_id 稳定排开 */
function sortByNo(ids) {
	return (ids || []).slice().sort(function (a, b) {
		return (cardNoNum(a) - cardNoNum(b)) || String(a).localeCompare(String(b))
	})
}
function deckChip(id) {
	const c = cardOf(id)
	const nm = c ? c.name : id
	const no = c ? c.no : "—"
	const ep = c ? (c.epoch || "") : ""
	return '<span class="dchip"><span class="dno">#' + no + '</span>' +
		'<img src="' + cardFace(id) + '" class="df" data-card="' + id + '" title="点击放大卡面" alt="">' +
		'<span class="dnm">' + nm + "</span>" +
		(ep ? '<span class="dep">' + ep + "</span>" : "") + "</span>"
}
function deckSection(title, ids, keepOrder) {
	const list = keepOrder ? (ids || []).slice() : sortByNo(ids)
	if (!list.length) return '<div class="dsec"><div class="dh">' + title + " · 空</div></div>"
	return '<div class="dsec"><div class="dh">' + title + " · " + list.length + " 张" +
		(keepOrder ? "（按抽牌顺序）" : "（按卡号）") + '</div><div class="drow">' +
		list.map(deckChip).join("") + "</div></div>"
}
function renderDeckView() {
	const b = $("deckbody")
	if (!b) return
	const dk = view.deckCards || {}
	const n = k => (dk[k] || []).length
	const deck = [].concat(dk["白昼"] || [], dk["黑夜"] || [], dk["黎明"] || [])
	let html = ""
	html += deckSection("抽牌堆（昼 " + n("白昼") + " · 夜 " + n("黑夜") + " · 明 " + n("黎明") + "）", deck)
	html += deckSection("弃牌堆（已结算）", view.discardCards || [])
	const drawn = (view.drawn || []).slice(-12).reverse()
	html += deckSection("事件展示（最近若干·最新在前）", drawn, true)
	b.innerHTML = html
}
function openDeckView() {
	renderDeckView()
	const m = $("deckview")
	if (m) m.hidden = false
}

/* ---------------- 当前事件牌效果（0.3.14） ----------------
 * 用户：「让点击事件牌堆能看到当前事件牌效果」。入口有两个：地图事件牌堆的
 * 整叠卡面（board.js 的热区）与旁边的「事件／效果」按钮。
 * 弹窗内容 = 正面卡面（可点放大）+ 卡面文字 + 敌军推进 + 分阶段结算项；
 * 想回看之前抽到的卡，点下方「最近事件」的缩略图即可切换。 */
const PHASE_ZH_UI = {
	headline: "头条阶段", white_move: "白军移动阶段", soviet_action: "苏维埃行动阶段",
	political: "政见分歧阶段", unspecified: "头条阶段（卡面未标阶段）", any: "任意阶段",
}
let evCardId = null      // 当前正在看哪张（null = 跟对局当前牌）
function eventStepsHtml(cid, isCur) {
	const c = cardOf(cid)
	if (!c) return ""
	/* 当前牌用规则层算好的阶段（apply 过 PHASE_FIX），历史牌按数据原样 */
	const steps = (isCur && view.card && view.card.steps && view.card.steps.length)
		? view.card.steps
		: (c.ops || []).map(o => ({ phase: o.phase || "", text: o.text || o.op }))
	if (!steps.length) return '<p class="evnone">这张卡在数据里没有分阶段结算项。</p>'
	const rows = steps.map(s => '<li><b>' + esc(PHASE_ZH_UI[s.phase] || s.phase || "—") + "</b>：" + esc(s.text) + "</li>")
	return '<ul class="evsteps">' + rows.join("") + "</ul>"
}
function eventHtml(cid) {
	const c = cardOf(cid)
	if (!c) return '<p class="evnone">当前没有事件卡（例如本回合用契卡把卡洗回了牌堆）。</p>'
	const isCur = !!(view.card && view.card.id === cid)
	const face = cardFace(cid)
	const roll = (isCur && view.card && view.card.roll != null) ? view.card.roll : null
	return '<div class="evwrap">' +
		'<div class="evleft">' +
		(face ? '<img class="evface" src="' + face + '" data-card="' + cid + '" title="点击放大卡面" alt="">' : "") +
		'<div class="evno">#' + esc(c.no) + (isCur ? ' · <span class="evcur">当前回合</span>' : "") + "</div>" +
		"</div>" +
		'<div class="evright">' +
		'<div class="evname">《' + esc(c.name) + "》</div>" +
		'<div class="evmeta">时代 ' + esc(c.epoch || "—") + " · 行动点 " + esc(c.ap_raw || "—") + "</div>" +
		(c.advance && c.advance.raw ? '<div class="evadv">' + esc(c.advance.raw) + "</div>" : "") +
		(roll != null ? '<div class="evroll">本卡已掷骰：<b>' + roll + "</b>" +
			(c.advance && c.advance.dice ? "（按牌面骰点分支结算）" : "") + "</div>" : "") +
		'<div class="evh">卡面效果</div><div class="evtext">' + esc(c.effect || "（卡面无额外文字）") + "</div>" +
		(c.historical_text ? '<div class="evh">历史背景</div><div class="evflavor">' + esc(c.historical_text) + "</div>" : "") +
		'<div class="evh">分阶段结算</div>' + eventStepsHtml(cid, isCur) +
		"</div></div>"
}
function renderEventView(id) {
	const b = $("eventbody")
	if (!b) return
	const cur = view.card ? view.card.id : null
	const cid = id || evCardId || cur
	evCardId = id || null
	b.innerHTML = eventHtml(cid)
	/* 最近事件：最近 8 张，最新在前；点缩略图回看（再点一次「回到当前」） */
	const recent = (view.drawn || []).slice(-8).reverse().filter(x => cardFace(x))
	if (recent.length) {
		b.innerHTML += '<div class="evrecent"><span class="evh">最近事件</span>' +
			recent.map(x => '<img class="evmini' + (x === cid ? " on" : "") + '" src="' + cardFace(x) +
				'" data-card="' + x + '" title="' + esc((cardOf(x) || {}).name || x) + '" alt="">').join("") +
			(cur ? '<button class="ghost evback" type="button">回到当前事件</button>' : "") + "</div>"
	}
}
function openEventView() {
	evCardId = null
	renderEventView(null)
	const m = $("eventview")
	if (m) m.hidden = false
}
function bindEventView() {
	const m = $("eventview")
	if (!m || m.dataset.bound) return
	m.dataset.bound = "1"
	const c = $("eventclose")
	if (c) c.addEventListener("click", function () { markEventDismissed(); m.hidden = true })
	m.addEventListener("click", function (ev) { if (ev.target === m) { markEventDismissed(); m.hidden = true } })
	m.addEventListener("click", function (ev) {
		const t = ev.target
		if (!t) return
		if (t.classList && t.classList.contains("evback")) { evCardId = null; renderEventView(null); return }
		const im = t.closest ? t.closest("img.evface, img.evmini") : null
		if (!im || !im.dataset.card) return
		/* 大图点击 = 放大卡面；缩略图点击 = 切换到那张卡的效果 */
		if (im.classList.contains("evface")) openZoom(cardFace(im.dataset.card))
		else { evCardId = im.dataset.card; renderEventView(evCardId) }
	})
}

/* ---------------- 主渲染 ---------------- */
function render() {
	if (typeof view === "undefined" || !view) return
	/* 0.3.21：回放模式（?mode=replay，平台 common/replay.js）下把视角切换面板
	 * 从第一行挪到第二行（本作第二行在回放时是空的），否则它会和 #topbar 叠在一起。 */
	if (inReplay()) document.body.classList.add("replay-mode")
	renderTurnInfo()
	renderInfoBar()
	renderTopBar()
	renderActionBar()
	renderPending()
	renderOver()
	/* 事件牌效果弹窗开着时跟着刷新（阶段推进后「已掷骰」与结算项会变） */
	const ev = $("eventview")
	if (ev && !ev.hidden) renderEventView(evCardId)
	/* 0.3.28：回放模式把「← / →」换成按回合跳（见文件末尾「回放回合导航」） */
	rpInit()
}

/* 0.3.11：第一行信息条（与阶段名同排）——回合 / 时代 / 政治 / 行动点 / 牌堆 / 警示。
 * 0.3.14：用户「顶栏如行动点等数据不明显」——改为带 1px 黑框的数据格（标签小灰、
 * 数值大黑），行动点用 2px 边框 + 19px 数值单独加重。纯白填充 / 直角，符合 POG 桌面风。
 * 结构：<span class="kpi ap"><i>行动点</i><b>3</b></span> */
function renderInfoBar() {
	const bar = $("infobar")
	if (!bar) return
	const dk = view.decks || {}
	const kpi = function (cls, label, val, title, extra) {
		return SOS_kpi(cls, label, val, title, extra)
	}
	const parts = []
	parts.push(kpi("turn", "回合", view.turn))
	parts.push(kpi("epoch", "时代", esc(view.epoch || "")))
	parts.push(kpi("pol", "政治", view.political, undefined,
		(view.resist == null ? "<u>终局格</u>" : "<u>抵抗 " + view.resist + "</u>") +
		(view.politicalWin ? " <u>胜 " + view.politicalWin + "</u>" : "")))
	parts.push(kpi("ap", "行动点", view.ap))
	/* 0.3.16：告警紧跟在政治/行动点之后、牌堆读数之前。整条数据带左对齐后，
	 * 窄窗口被裁掉的是最右一格——最右必须是最不关键的牌堆计数，不能是「政治告急」。 */
	if (view.political <= 2) parts.push('<span class="kpi bad"><b>政治告急</b></span>')
	if (view.moscowLoop) parts.push('<span class="kpi bad"><i>目标</i><b>莫斯科 ×' + view.moscowCount + "</b></span>")
	parts.push('<span class="kpi decks"><i>牌堆</i><b>昼 ' + (dk["白昼"] || 0) +
		" · 夜 " + (dk["黑夜"] || 0) + " · 明 " + (dk["黎明"] || 0) + "</b></span>")
	bar.innerHTML = parts.join("")
	bar.title = "阶段名右侧是回合数据；点地图上的战线算子选中，再用下一行的按钮发动攻势。"
}

/* ---------------- 顶栏工具组（0.3.8：牌堆查看 / 撤销 提到第一行） ----------------
 * 0.3.19：加「事件」——手机上版图缩放后地图上的 190×160 按钮只有二十几像素，
 * 顶栏必须有一条固定入口（桌面端同理，少一次去地图角落找）。 */
function renderTopBar() {
	const bar = $("topbar")
	if (!bar) return
	bar.innerHTML = ""
	/* 0.3.19：窄屏只留图标（CSS 隐藏 .tblabel），三枚工具按钮在 390px 宽度下才放得下 */
	/* 2026-11-30 用户裁决：按钮统一纯文字，工具钮不再渲染图标 span，只留文字。
	 * 窄屏 CSS 同步去掉 .tblabel 隐藏规则，避免按钮变空白。 */
	const tool = function (label, cls, fn, enabled, title) {
		const b = btn("", cls, fn, enabled)
		const t = document.createElement("span")
		t.className = "tblabel"
		t.textContent = label
		b.appendChild(t)
		b.title = title || label
		return b
	}
	/* 2026-11-16 FB-20261116 · H03：事件卡比牌堆更常用，「事件」提到「牌堆」前。
	 * 只调换两个按钮的 append 顺序，回调 / 图标 / 标题零改。 */
	bar.appendChild(tool("事件", "ghost", function () { openEventView() }, true,
		"当前事件牌的完整效果与分阶段结算（地图事件牌堆旁也有按钮）"))
	bar.appendChild(tool("牌堆", "ghost", function () { openDeckView() }, true,
		"查看牌堆：按卡号排序列出正面卡（地图抽牌堆旁也有按钮）"))
	/* 撤销是规则层 verb（rules.js 整树快照），可见性直接看 view.undo */
	bar.appendChild(tool("撤销", "ghost", function () { send_action("undo") }, !!view.undo,
		"撤销上一步（抽牌与掷骰的随机序列一并回退）"))
	/* 0.3.21 手机端：日志改成底部浮层抽屉，默认收起（平台 ≤800px 本来就 aside.hidden），
	 * 由这枚按钮显式开关。桌面端 CSS 隐藏它，日志始终在右侧栏。 */
	const aside = document.querySelector("aside")
	const logBtn = tool("日志", "ghost tb-log", function () {
		if (!aside) return
		aside.hidden = !aside.hidden
		logBtn.classList.toggle("on", !aside.hidden)
	}, true, "显示 / 收起日志（手机端为底部浮层）")
	logBtn.id = "logtoggle"
	logBtn.classList.toggle("on", !!(aside && !aside.hidden))
	bar.appendChild(logBtn)
	/* 0.3.22 手机端：铺满屏幕开关。平台 update_map_fit 已支持 "height" 档（按高度缩放、
	 * 水平溢出可左右拖动），这里只切换 dataset.fit 再派发 resize 让平台重算适配。
	 * 桌面端 CSS 隐藏——窄屏才有「按宽度适配、竖屏下方留空」的问题。 */
	const mapwrap = document.getElementById("mapwrap")
	const fitBtn = tool("铺满", "ghost tb-fit", function () {
		if (!mapwrap) return
		const on = mapwrap.dataset.fit === "height"
		mapwrap.dataset.fit = on ? "width" : "height"
		try { window.dispatchEvent(new Event("resize")) } catch (e) { }
		/* 平台 update_zoom 是 IIFE 内变量、模块调不到，故用 resize 事件触发重适配；
		 * resize 处理是同步的，紧接着再补一次，线上平台无 height 档时也能铺满。 */
		applyHeightFit()
		fitBtn.classList.toggle("on", !on)
	}, true, "铺满屏幕（按高度缩放，可左右拖动地图）；再点恢复按宽度适配")
	fitBtn.id = "fittoggle"
	fitBtn.classList.toggle("on", !!(mapwrap && mapwrap.dataset.fit === "height"))
	bar.appendChild(fitBtn)
}

function btn(label, cls, fn, enabled, cost) {
	const b = document.createElement("button")
	b.type = "button"
	b.textContent = label
	if (cost) {
		const s = document.createElement("span")
		s.className = "sos-cost"
		s.textContent = " " + cost
		b.appendChild(s)
	}
	if (cls) b.className = cls
	b.disabled = !enabled
	b.addEventListener("click", fn)
	return b
}

/* ---------------- 侧栏回合信息 ---------------- */
function renderTurnInfo() {
	const t = $("turn_info")
	if (!t) return
	const dk = view.decks || {}
	t.innerHTML =
		'第 <b>' + view.turn + "</b> 回合 · " + (view.epoch || "") + "<br>" +
		'<span class="k">牌堆</span> 昼 ' + (dk["白昼"] || 0) + " · 夜 " + (dk["黑夜"] || 0) + " · 明 " + (dk["黎明"] || 0) +
		"<br><span class=\"k\">弃牌</span> " + (view.discard || 0)
}

/* ---------------- 顶栏行动条（0.3.6：grid 两行 + 按功能分组） ---------------- */
function grp(label) {
	const g = document.createElement("div")
	g.className = "actgroup"
	if (label) {
		const t = document.createElement("span")
		t.className = "grp-label"
		t.textContent = label
		g.appendChild(t)
	}
	return g
}
/* 会话 4：进攻目标下拉节点迁至 sd-play.js（renderActionBar 经 window 取用） */
function syncTargetSelect(n, legal) {
	if (!n) return
	/* 0.10.9：下拉按版图 y 坐标排序、并标注「第N格」，使选项顺序/文字对应战线的真实版面孔序，
	 * 而不是只列在屏幕底部的行动条、与版图上算子的实际位置脱钩。 */
	const fronts = view.fronts || []
	const ycOf = function (id) { const f = fronts.filter(function (x) { return x.id === id })[0]; return (f && typeof f.yc === "number") ? f.yc : 1e9 }
	const ordered = legal.slice().sort(function (a, b) { return ycOf(a) - ycOf(b) })
	const sig = ordered.join("|")
	if (n.dataset.sig !== sig) {
		n.dataset.sig = sig
		n.innerHTML = ""
		const ph = document.createElement("option")
		ph.value = ""
		ph.textContent = "目标：未选"
		n.appendChild(ph)
		ordered.forEach(function (id) {
			const o = document.createElement("option")
			o.value = id
			const f = fronts.filter(function (x) { return x.id === id })[0]
			/* 标注战线当前所在版面孔序；已在轨道底格（order<=1）攻了也不能后撤，追加说明但不剔除 */
			const grid = f ? "·第" + f.order + "格" : ""
			o.textContent = zh(id) + grid + (f && f.order <= 1 ? "（底格·不可进攻）" : "")
			n.appendChild(o)
		})
	}
	const want = (sel && legal.indexOf(sel) >= 0) ? sel : ""
	if (n.value !== want) n.value = want
	n.disabled = !legal.length
}
function renderActionBar() {
	const bar = $("actionbar")
	if (!bar) return
	const ts = window.sdTargetSelNode ? window.sdTargetSelNode() : null
	if (ts && ts.parentNode) ts.parentNode.removeChild(ts)
	bar.innerHTML = ""
	const A = view.actions || {}
	/* 其它剧本覆写 on_update 后仍可能调用本函数；目标选择器只在苏维埃的黎明显示 */
	const isSD = !view.scenario || view.scenario === "soviet-dawn" || document.body.classList.contains("sd")
	/* 能力标记是否「已取得」：rules.js has(g,key)=!!g.res[key]；未取得前点了只会
	 * 日志报「没有X标记」，故按钮直接不显示（见 标记 分组与 坦克军）。 */
	const hasMk = k => (view.res || []).indexOf(k) >= 0
	/* 0.3.15：选中战线是否已在轨道底部（order 1 = 起始格，离莫斯科最远那端）——
	 * 攻势成功也后撤不了（[6.2]），进攻只会白花 1 行动点。按钮直接置灰并在 title 说明。 */
	const selFront = sel ? (view.fronts || []).filter(f => f.id === sel)[0] : null
	const atBottom = !!(selFront && selFront.order <= 1)
	/* 0.3.7：推进阶段按钮固定在第一行 #stagebar，每帧只更新可用状态，位置永不变化 */
	const np = $("nextphase")
	if (np) {
		np.disabled = !!view.pending || !A.next_phase || view.state === "game_over"
		np.title = view.pending ? "待决未回答：阶段不会推进" : "推进到下一阶段"
	}

	/* 待决时：行动条只显示提示（真正操作在模态里） */
	if (view.pending) {
		const st = document.createElement("div")
		st.className = "statline"
		st.innerHTML = '<span class="warn">待决未回答 — 阶段不会推进</span>'
		bar.appendChild(st)
		const g = document.createElement("div")
		g.className = "actgroup"
		g.appendChild(btn("回答待决", "primary", function () { renderPending(true) }, true))
		bar.appendChild(g)
		return
	}

	/* 0.3.11：回合/政治/行动点/牌堆等状态信息移到第一行 #infobar（与阶段名同排），
	 * 见 renderInfoBar()；此处第二行只放按钮。 */
	const row = document.createElement("div")
	row.className = "actrow"
	/* 0.3.7：「下一阶段」已移到第一行 #stagebar（见本函数开头），此处不再建它 */
	const gAtk = grp("攻势")
	if (A.attack) {
		if (isSD) { syncTargetSelect(ts, A.attack); gAtk.appendChild(ts) }
		/* 进攻消耗 1 行动点（rules.js attack→spend(g,1)）：AP 耗尽直接置灰，
		 * 不让点，避免点了之后日志才报「行动点不足」（用户反馈）。 */
		/* 0.10.8：版图允许点任意战线（含未激活/已移除），但只有 A.attack 里的才是合法目标。
		 * 选中非法战线时按钮文字别再写它的名字，避免「下拉显示未选、按钮却写着某战线」的错觉。 */
		const selLegal = !!sel && A.attack.indexOf(sel) >= 0
		const ok = selLegal && view.ap > 0 && !atBottom
		const bAtk = btn(selLegal ? "进攻 " + zh(sel) : "进攻（先选目标）", "", function () { send_action("attack", sel) }, ok, "1 行动")
		bAtk.title = !selLegal
			? "先在行动条下拉或版图上选一条可进攻的战线"
			: (atBottom
				? "该战线已在轨道底部（起始格），无法再后撤，进攻只会白费行动点"
				: (view.ap > 0 ? "消耗 1 行动点：对该战线发动攻势" : "行动点不足（需要 1），无法进攻"))
		gAtk.appendChild(bAtk)
	}
	if (A.use_reserve) {
		const ok = !!sel && A.use_reserve.indexOf(sel) >= 0 && view.reserve > 0 && !atBottom
		const rb = btn("储备攻势（剩 " + view.reserve + "）", "", function () { send_action("use_reserve", sel) }, ok, "1 储备标记")
		rb.title = atBottom
			? "该战线已在轨道底部（起始格），储备攻势也无法后撤（不消耗标记）"
			: "消耗 1 枚储备攻势标记：不花行动点发动一次攻势"
		gAtk.appendChild(rb)
	}
	/* 坦克军（TANK）是「取得标记」后才可用的能力；未取得则不放按钮 */
	if (A.use_tank && hasMk("TANK")) {
		const tankLegal = !!sel && A.use_tank.indexOf(sel) >= 0
		const ok = tankLegal && view.ap > 0
		gAtk.appendChild(btn("坦克军 → " + (tankLegal ? zh(sel) : "选中"), "", function () { send_action("use_tank", sel) }, ok))
	}
	if (gAtk.childNodes.length > 1) row.appendChild(gAtk)

	const gPol = grp("政治")
	if (A.political_action) gPol.appendChild(btn("政治行动", "", function () { send_action("political_action") }, view.ap > 0 && view.resist != null))
	if (A.rebuild) gPol.appendChild(btn("重建红军", "", function () { send_action("rebuild") }, view.ap > 0))
	if (gPol.childNodes.length > 1) row.appendChild(gPol)

	/* 0.3.11：标记按钮按「是否已取得能力标记」显隐——未取得（hasMk 为假）直接
	 * 不建节点（rules.js has(g,key)；取得前点了只会日志报「没有X标记」）。取得后占
	 * 固定槽位，仅「本回合已用 / 已布设」时置灰。政治法令是独立资源（开局就有、
	 * 消耗），不在此列，保持「用完置灰、位置不变」（用户：法令耗尽不要挤移位）。 */
	const gMk = grp("标记")
	if (A.use_decree) {
		const dPol = btn("政治法令·政治", "", function () { send_action("use_decree", "political") },
			view.decree > 0 && view.resist != null, "1 法令")
		dPol.title = view.decree > 0 && view.resist != null
			? "消耗 1 政治法令：政见分歧阶段 +1 政治等级" : "政治法令已用尽（或已入终局格）"
		gMk.appendChild(dPol)
		const dReb = btn("政治法令·重建", "", function () { send_action("use_decree", "rebuild") },
			view.decree > 0, "1 法令")
		dReb.title = view.decree > 0 ? "消耗 1 政治法令：重建红军 +1 标记" : "政治法令已用尽"
		gMk.appendChild(dReb)
	}
	if (A.use_train && hasMk("TRAIN")) {
		const usable = !view.trainArmed && view.trainUsedTurn !== view.turn
		const tr = btn("装甲列车 +1", "", function () { send_action("use_train") }, usable)
		tr.title = usable ? "装甲列车：就绪后下一次攻势 +1 DRM（每回合 1 次）"
			: (view.trainArmed ? "装甲列车已就绪，等待下次攻势" : "装甲列车本回合已用过（每回合 1 次）")
		gMk.appendChild(tr)
	}
	if (A.use_subv && hasMk("SUBV")) {
		/* 颠倒阶段是切换（拥有即可用），置灰反而无法取消，故始终可点，title 提示当前状态 */
		const sv = btn("颠倒阶段", "ghost", function () { send_action("use_subv") }, true)
		sv.title = view.swapPhases ? "阶段已颠倒（苏维埃行动先于白军移动），再点取消" : "共产党员颠覆活动：于头条阶段（白军移动前）宣布颠倒本回合白军/苏维埃阶段顺序，使苏维埃行动先于白军移动"
		gMk.appendChild(sv)
	}
	if (gMk.childNodes.length > 1) row.appendChild(gMk)

	/* 0.3.8：工具组（牌堆查看 / 撤销）已提到顶栏 #topbar；投降移入齿轮菜单
	 * （动作 → 投降…），第二行不再放工具类按钮，只留上下文动作分组。 */
	bar.appendChild(row)
}

/* 0.3.6：删掉 setPrompt()。平台 update_header() 在 on_update() 之后把 view.prompt
 * （阶段名）写进 #prompt，模块写什么都会被覆盖；操作提示改到 statline.title 与
 * 菜单「操作说明」里，避免两处阶段名重复。 */

/* ---------------- 待决模态 ---------------- */
/* 0.3.21：replay 模式下不要自动弹待决 / 终局遮罩（会把回放画面整个盖住）。
 * params 是平台 client.js 的全局对象。 */
function inReplay() {
	try { return typeof params !== "undefined" && params && params.mode === "replay" } catch (e) { return false }
}
/* 0.3.21（用户：「新回合开始时，还没看到卡牌就进入待决界面，导致不知道卡牌内容」）：
 * 待决弹窗顶部先摆出当前事件卡（卡面 + 号数 + 卡名 + 时代/AP + 敌军推进 + 卡面效果），
 * 再问怎么选。#8 条约 / #46 强化彼得格勒 / 契卡 都是在抽牌那一刻弹出来的，
 * 不把卡摆出来玩家根本不知道自己在对哪张卡做决定。 */
function pendCardHtml() {
	const c = view.card
	if (!c) return ""
	const face = cardFace(c.id)
	return '<div class="pcwrap">' +
		'<div class="pcface">' + (face
			? '<img src="' + face + '" class="pcimg" data-card="' + c.id + '" title="点击放大卡面" alt="">'
			: '<div class="pcnoface">无卡面</div>') + "</div>" +
		'<div class="pctext">' +
		'<div class="pcname">' + esc(SOS_cardName(c.name, null, c.no, { style: "sd" })) + "</div>" +
		'<div class="pcmeta">' + esc(c.epoch || "—") + " · 行动点 " + esc(c.ap || "—") + "</div>" +
		(c.advance ? '<div class="pcadv">' + esc(c.advance) + "</div>" : "") +
		(c.effect ? '<div class="pceff">' + esc(c.effect) + "</div>" : '<div class="pceff dim">（卡面无额外文字）</div>') +
		'<button type="button" class="ghost pcmore">看分阶段结算 ▸</button>' +
		"</div></div>"
}
let pendSig = ""
function renderPending(force) {
	const m = $("pending")
	if (!m) return
	if (!view.pending || inReplay()) {
		m.hidden = true
		pendSig = ""
		return
	}
	const sig = view.pending.kind + "|" + view.pending.prompt + "|" + (view.card ? view.card.id : "")
	if (!force && sig === pendSig && !m.hidden) return
	pendSig = sig
	const cb = $("pendcard")
	if (cb) {
		const html = pendCardHtml()
		cb.innerHTML = html
		cb.hidden = !html
	}
	$("pendprompt").textContent = view.pending.prompt
	const box = $("pendopts")
	box.innerHTML = ""
	view.pending.options.forEach(function (o) {
		box.appendChild(btn(o.zh, "", function () {
			m.hidden = true
			send_action("resolve_choice", o.key)
		}, !o.disabled))
	})
	m.hidden = false
}

/* ---------------- 终局 ----------------
 * 0.3.14（用户：失败以后页面会被卡住，提示关不掉）：以前 #over 是全屏 fixed
 * 遮罩、没有关闭按钮，一判负就挡住整个页面；而且 renderOver() 每帧都把它
 * 重新显示出来，就算想办法藏起来也会立刻弹回。现在：
 *   · 弹窗加「关闭 / 重新开局」按钮，遮罩空白处点击也能关；
 *   · 关掉后记 overDismissed，同一局终局不再自动弹；
 *   · 关掉后仍可用顶栏「↩ 撤销」回到判负前一步（单人局允许）。
 * 0.3.19：终局不再只写「胜利 / 失败 + 一句话」——按 rules.js 的 finalOf() 显示
 * 玩法结果（政治 / 军事 / 投降）、得分与规则书等级（[9.1.1] / [9.1.2] /
 * [9.2.1] / [9.2.2]）以及逐项计分明细。 */
let overDismissed = false
function overSig() {
	const f = view.final || {}
	return (view.result || "") + "|" + (view.victory || "") + "|" + (f.kind || "") + "|" + (f.score == null ? "" : f.score)
}
function dismissOver() {
	overDismissed = overSig()
	const d = $("over")
	if (d) d.hidden = true
}
function bindOver() {
	const d = $("over")
	if (!d || d.dataset.bound) return
	d.dataset.bound = "1"
	const c = $("overclose")
	if (c) c.addEventListener("click", dismissOver)
	const r = $("overreload")
	if (r) r.addEventListener("click", function () { location.reload() })
	d.addEventListener("click", function (ev) { if (ev.target === d) dismissOver() })
	document.addEventListener("keydown", function (ev) {
		if (ev.key === "Escape" && !d.hidden) dismissOver()
	})
}
/* 0.3.21（用户「胜利/失败结算应该加个对应方海报」）：终局放一张对应方海报。
 * 0.3.26（用户「结算卡片本身就是图，别在弹窗外面加图」）：海报改作结算卡片本身的底图——
 * 在卡片内部 cover 铺满、卡片边界即海报边界；文字由 CSS 的 .ocontent 半透明面板承载。
 * 不再在弹窗外单独铺全屏底图。渲染逻辑不变，只由 CSS 决定它怎么铺。
 * 素材由用户在 art/ 下提供：poster-win.jpg（苏维埃存续）/ poster-lose.jpg（白军得势）。
 * 缺图时自动隐藏底图层（不出现破图），卡片回退为米色底，不影响结算内容。 */
let posterKey = null
function renderPoster(win) {
	const box = $("overposter")
	if (!box) return
	/* G53（C-06 调用顺序脆弱点）：SD 海报只给苏维埃的黎明；其它剧本在共用层
	 * 直接隐藏，不再依赖 he/fj-play.js 局部 renderOver 末尾的 poster.hidden=true。 */
	if (!window.sdOn || !window.sdOn()) { box.hidden = true; return }
	const key = win ? "win" : "lose"
	if (posterKey !== key) {
		posterKey = key
		const img = box.querySelector("img")
		box.hidden = false
		box.dataset.missing = ""
		img.onerror = function () { box.hidden = true; box.dataset.missing = "1" }
		img.onload = function () { box.hidden = false; box.dataset.missing = "" }
		img.src = MOD_BASE + "art/poster-" + key + ".jpg"
	} else if (box.dataset.missing !== "1") box.hidden = false
}
function renderOver() {
	const d = $("over")
	if (!d) return
	/* G01：终局优先 —— 先收起自动弹出的事件卡，避免它压在结算卡/坞上 */
	if (view.state === "game_over" && window.sdCloseAutoEvent) window.sdCloseAutoEvent()
	if (view.state !== "game_over" || inReplay()) { d.hidden = true; overDismissed = false; return }
	if (overDismissed && overDismissed === overSig()) { d.hidden = true; return }
	const f = view.final || {}
	/* S10（配套 S5 final.schema）：按 schema 分派 full / vp / survival / cn-score。
	 * 本渲染只认 full；旧存档无 schema 按 full 处理（行为不变）；
	 * 其余 schema 属别的剧本，只给通用显示，不读专属字段。 */
	const fSchema = f.schema || "full"
	if (fSchema !== "full") {
		const h0 = d.querySelector("h3"); if (h0) h0.textContent = f.kindZh || view.result || "终局"
		const s0 = $("overscore"); if (s0) s0.textContent = f.kindZh || ""
		const p0 = d.querySelector("p"); if (p0) p0.textContent = view.victory || ""
		const b0 = $("overbreak"); if (b0) b0.innerHTML = ""
		d.hidden = false
		return
	}
	const win = view.result !== "失败"
	d.className = win ? "win" : "lose"
	renderPoster(win)
	d.querySelector("h3").textContent = f.kindZh || (win ? "胜利" : "失败")
	/* 得分条：胜利用 VP 分 + 等级文字；失败用张数 + 等级；投降无计分 */
	const sc = $("overscore")
	if (sc) {
		if (f.score != null) {
			sc.innerHTML = '<span class="osnum">' + f.score + '</span><span class="osunit">' + esc(f.unit || "") + "</span>" +
				(f.rating ? '<span class="osrank">' + esc(f.rating) + "</span>" : "")
		} else {
			sc.innerHTML = '<span class="osrank">' + esc(f.kindZh || "终局") + " · 无计分</span>"
		}
	}
	d.querySelector("p").textContent = view.victory || ""
	const bd = $("overbreak")
	if (bd) {
		let html = ""
		if (f.score != null && f.unit === "VP" && (f.items || []).length) {
			html = '<table class="ot"><tr><th>计分项</th><th>VP</th></tr>' +
				f.items.map(function (it) {
					return "<tr><td>" + esc(it.label) + "</td><td>" +
						(it.v > 0 && it.label.indexOf("无分") < 0 ? "+" : "") + it.v + "</td></tr>"
				}).join("") +
				'<tr class="ot-sum"><td>合计</td><td>' + f.score + "</td></tr></table>"
		} else if (f.score != null) {
			html = '<div class="obasis">' + esc(f.basis || "") + "：<b>" + f.score + " 张</b></div>"
		} else if (f.basis) {
			html = '<div class="obasis">' + esc(f.basis) + "</div>"
		}
		bd.innerHTML = html
	}
	const extra = $("overhint")
	if (extra) extra.textContent = view.undo
		? "可以直接关掉看棋盘；想重来这一步，用顶栏「撤销」。"
		: "可以直接关掉看棋盘。"
	d.hidden = false
}

/* ---------------- 回放回合导航（0.3.28） ----------------
 * 平台 common/replay.js 的「← / →」按 snapshot checkpoint 跳：
 *     replay[p+1].is_checkpoint = (old_active !== s.active)
 * 本作是单人局（rules.roles 只发一个座位，state.active 恒为「苏维埃」），整局只在
 * 第 1 步打出一个 checkpoint —— 于是从 [81/81] 点「←」一步回 [1/81]，再点「→」
 * 一步到末尾，没办法按回合翻看。
 *
 * 部署约定：模块只改自己的目录、不碰平台 common/，所以这里不修平台代码，而是
 * 自建一张「回合 → 帧号」表：
 *   ① 拉 /api/replay/<game_id>，拿到平台正在用的同一份动作序列；
 *   ② 用 window.RULES 按 replay.js 完全相同的流程重演（含它的 digest 去重，
 *      逐字复刻，过滤后的序号才与平台 [i/N] 的 i 一一对应）；
 *   ③ 只替换 #replay_prev / #replay_next 的 onclick（不增删平台节点），语义改为
 *      「上一回合 / 下一回合」，通过 location.hash 让平台自己走 goto_replay()。
 * 任何一步失败都保持平台原行为，不影响对局与回放本身。 */
let rpNav = null            // { starts: [{turn, frame}], last }
let rpNavTried = false
let rpNavOrig = { prev: null, next: null }
let rpObserver = null

const RP_CRC_TABLE = (function () {
	const t = new Int32Array(256)
	for (let n = 0; n < 256; ++n) {
		let c = n
		for (let k = 0; k < 8; ++k) c = (c & 1) ? (0x82F63B78 ^ (c >>> 1)) : (c >>> 1)
		t[n] = c
	}
	return t
})()

/* 与平台 snap_from_state + crc32c 等价：去掉 undo、log 换成行数，再算 CRC32C */
function rpDigest(state) {
	const undo = state.undo
	const log = state.log
	state.undo = undefined
	state.log = log.length
	const snap = JSON.stringify(state)
	state.undo = undo
	state.log = log
	let x = 0
	for (let i = 0, n = snap.length; i < n; ++i)
		x = RP_CRC_TABLE[(x ^ snap.charCodeAt(i)) & 0xff] ^ (x >>> 8)
	return x ^ -1
}

function rpReplayOne(s, item) {
	const RULES = window.RULES
	const role = item[0], act = item[1], args = item[2]
	if (act === ".setup") return RULES.setup(args[0], args[1], args[2])
	if (act === ".timeout" || act === ".resign") {
		let result = "None"
		const list = (typeof RULES.roles === "function") ? RULES.roles() : (RULES.roles || [])
		if (list.length >= 2) result = list.filter(r => r !== result).join(", ")
		return (typeof RULES.finish === "function")
			? RULES.finish(s, result, role + " resigned.")
			: s
	}
	const ns = RULES.action(s, role, act, args)
	if (ns.$pie) delete ns.$pie
	return ns
}

/* 重演整局 → 回合边界表。失败就静默放弃（按钮回退成平台原行为）。 */
function rpBuild() {
	if (rpNavTried) return
	rpNavTried = true
	const RULES = window.RULES
	const gid = (typeof params !== "undefined" && params) ? params.game_id : null
	if (!RULES || typeof RULES.action !== "function" || !gid) return
	let res = null
	try { res = fetch((window.SITE_PREFIX || "") + "/api/replay/" + gid) } catch (e) { return }
	if (!res || !res.then) return
	res.then(function (r) { return r.ok ? r.json() : null }).then(function (body) {
		const raw = (body && body.replay) || []
		if (raw.length < 2) return
		const turnOf = []
		const dig = []
		let s = null
		for (let p = 0; p < raw.length; ++p) {
			s = rpReplayOne(s, raw[p])
			turnOf[p] = s.turn
			dig[p] = rpDigest(s)
		}
		/* 复刻平台去重：当前状态与之前某帧完全相同时，把中间那些帧标删
		 * （正常对局不触发；撤销过的存档会，索引必须与平台一致） */
		const gone = new Array(raw.length).fill(false)
		for (let p = 0; p < raw.length; ++p) {
			for (let k = p - 1; k > 0; --k) {
				if (dig[k] === dig[p] && !gone[k]) {
					for (let a = k + 1; a <= p; ++a) gone[a] = true
					break
				}
			}
		}
		const starts = []
		let lastTurn = null
		let frame = 0
		for (let p = 0; p < raw.length; ++p) {
			if (gone[p]) continue
			++frame
			if (turnOf[p] !== lastTurn) {
				starts.push({ turn: turnOf[p], frame: frame })
				lastTurn = turnOf[p]
			}
		}
		if (!starts.length) return
		rpNav = { starts: starts, last: frame }
		rpBind()
	}).catch(function () { /* 静默降级 */ })
}

/* 当前帧号：平台回放会把 "[i/N] " 写在 view.prompt 最前面 */
function rpFrameNow() {
	const s = String((typeof view !== "undefined" && view && view.prompt) || "")
	const m = /^\[(\d+)\/\d+\]/.exec(s)
	if (m) return Number(m[1])
	const h = Number(String(location.hash || "").slice(1))
	return h > 0 ? h : 0
}

function rpTurnAt(frame) {
	const st = rpNav.starts
	let lo = 0, hi = st.length - 1, ans = st[0]
	while (lo <= hi) {
		const mid = (lo + hi) >> 1
		if (st[mid].frame <= frame) { ans = st[mid]; lo = mid + 1 } else hi = mid - 1
	}
	return ans.turn
}

function rpJump(dir) {
	if (!rpNav) { rpBuild(); return }
	const f = rpFrameNow()
	if (!f) return
	const st = rpNav.starts
	let i = 0
	for (let k = 0; k < st.length; ++k) if (st[k].turn === rpTurnAt(f)) { i = k; break }
	const target = (dir < 0)
		? (i > 0 ? st[i - 1].frame : 1)
		: (i + 1 < st.length ? st[i + 1].frame : rpNav.last)
	if (String(target) === String(location.hash || "").replace(/^#/, "")) return
	location.hash = String(target)
}

function rpPrevClick(ev) {
	if (ev && ev.preventDefault) ev.preventDefault()
	rpJump(-1)
}
function rpNextClick(ev) {
	if (ev && ev.preventDefault) ev.preventDefault()
	rpJump(+1)
}

/* 接管两个「快照」按钮。平台 replay.js 在 appendChild 之后才赋 onclick，
 * 所以既要在 render 里反复校正（幂等），也要靠 MutationObserver 抓住面板挂载。 */
function rpBind() {
	if (!inReplay()) return
	const panel = $("replay_panel")
	const prev = $("replay_prev")
	const next = $("replay_next")
	if (!panel || !panel.parentNode || !prev || !next) return
	if (prev.onclick && prev.onclick !== rpPrevClick && !rpNavOrig.prev) rpNavOrig.prev = prev.onclick
	if (next.onclick && next.onclick !== rpNextClick && !rpNavOrig.next) rpNavOrig.next = next.onclick
	prev.title = "上一回合（回放：按回合翻看，单步用左侧 ‹ ）"
	next.title = "下一回合（回放：按回合翻看，单步用右侧 › ）"
	if (prev.onclick !== rpPrevClick) prev.onclick = rpPrevClick
	if (next.onclick !== rpNextClick) next.onclick = rpNextClick
}

function rpInit() {
	if (!inReplay()) return
	rpBind()
	if (!rpNav && !rpNavTried) rpBuild()
	if (!rpObserver && typeof MutationObserver === "function") {
		rpObserver = new MutationObserver(function () { rpBind() })
		rpObserver.observe(document.body, { childList: true })
	}
}

/* 回放里把键盘 < > 也改成按回合（平台原版绑的是 checkpoint 跳）。捕获阶段拦下，
 * 并 stopImmediatePropagation —— 只调 stopPropagation 拦不住挂在同一个 window 上的
 * 平台监听器（同节点其它监听器照样执行，结果会被平台的 checkpoint 跳覆盖）。
 * rpNav 还没建好时不拦，保留平台行为。 */
window.addEventListener("keydown", function (evt) {
	if (!rpNav || !inReplay() || evt.altKey || evt.ctrlKey) return
	if (evt.key === "<" || evt.key === ">") {
		evt.preventDefault()
		evt.stopImmediatePropagation()
		rpJump(evt.key === "<" ? -1 : 1)
	}
}, true)
