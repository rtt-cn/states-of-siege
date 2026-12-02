"use strict"
/* ============================================================================
 *  苏维埃的黎明 · 棋盘渲染层（0.6.1）
 *  0.6.1：tileIdOf 补「换面」第二兜底 —— #53 东部 Kolchak→Semyonov、
 *    #57 南部 Denikin→Wrangel 这两面原版素材里没有贴图，此前换面后直接
 *    退成红底文字牌，且 markUsed 漏登记 → 同一枚物理算子（C-12/C-16）会
 *    凭空出现在「不在游戏中使用」区。现退回该战线初始面的贴图，当前面由
 *    算子 tooltip 交代。
 *  0.3.21：①攻入莫斯科的战线落到 data.BOARD.moscow（此前 cellId=null → 算子直接消失）；
 *    ②同一格的多条战线（芬兰/波罗的共用「1 圣彼得堡」）按数量缩小错开 + 整格点击轮换
 *    + 格角数量角标（此前完全重叠、只能点到上面那枚）；③「不在游戏中使用」区按数量
 *    动态排版，≤6 枚时 3×2 每枚约 291（原 6×3/138 明显偏小）。
 *  0.3.7：用户提供版图局部截图，确认版图**印有 4 个专用标记放置格**（此前按
 *    「效果作用域」贴轨道格上缘的口径作废）。4 枚事件标记改放到印刷框中心，
 *    坐标取自 1:1 网格裁切判读，详见 EVENT_MARKERS 注释。
 *  0.3.6（用户七点反馈）：①事件标记从闲置区搬到「效果发挥作用的位置」——
 *    要塞→AREA_PETROGRAD、寇松线→波兰「3」格、捷克军团/沙皇→东方战线当前格，
 *    全部用坐标表已有中心，不编坐标；显示的是「名字面」（C-09/C-02/C-05/C-08，
 *    即上一轮被排除的背面）。②闲置区算子 100→138 且每枚叠显另一面小图，
 *    所以「解救沙皇」「捷克军团」看得见。③战线移动/翻面/新标记高亮 + 原位置残影，
 *    由 update() 对比前后 view 快照得出，可由菜单开关。
 *  0.3.5：核对原版算子配对后确认，很多「未使用算子」其实是另一枚算子的背面：
 *    43 张算子贴图 = 28 个物理算子（25 双面 + 3 单面，其中 5 个储备攻势 /
 *    2 个政治法令是同图多实体），20 张贴图只作背面。故 usedCids 改按
 *    「物理算子」记账（markUsed 连带登记另一面），「不在游戏中使用」区
 *    不再摆背面；世界大战状态翻「布哈林面」改显示 C-30。
 *  0.3.4：①世界大战状态标记按 1:1 印刷框整体下移 75（原压在框上沿）；
 *    ②「不在游戏中使用」区始终摆放当前未上版的算子（含已移除战线）；
 *    ③抽牌堆旁加「▤ 牌堆」按钮，整叠卡背也可点，回调由 play.js 绑定。
 *
 *  设计口径（仿 RTT 的 POG 模组）：**能摆在地图上的东西全部摆在地图上**，
 *  侧栏只留玩家 / 回合信息 / 日志。
 *
 *  坐标体系：原图 6600×5102（data.BOARD.spaces[].center / pollevels[].center /
 *  slots[].center）。#map 渲染尺寸 3300×2551（0.5×），SVG 仍用 6600×5102 的
 *  viewBox —— 平台 pan/zoom 只读 #map 的 clientWidth/Height，尺寸写死在 CSS。
 *
 *  图层：
 *    gPol  政治等级轨上的 POLITICAL LEVEL 标记（C-17）
 *    gTok  六条战线算子（激活 / 未激活两面）
 *    gRes  可用资源格：储备攻势 ×5、政治法令 ×2（摆在版图印刷框里）
 *    gMark 红军重建表 7 个标记 + 已获得标记带
 *    gWar  第一次世界大战状态标记
 *    gSel  选中环
 *    gDeck 抽牌堆 / 事件牌堆
 *    gOut  「不在游戏中使用」区（已移除战线 + 真正闲置的物理算子）
 *    gEvent 生效中的事件标记（贴在作用位置）
 *    gHi    本帧状态变化高亮（移动 / 翻面 / 新标记）
 * ========================================================================== */
var Board = (function () {
	const NS = "http://www.w3.org/2000/svg"
	const W = 6600, H = 5102
	/* 0.3.3：按 RTT-POG-UI规范.md 的 1:1 印刷框口径重定尺寸。
	 * 战线格 CSV 实测 382×384 → 算子 360（略内缩，露出印刷格边线，flat 1px 黑边）。
	 * 重建表印刷框 X5378–5708（宽 330）、行距 300 → 295 填满且不压相邻行。
	 * 世界大战状态色块约 300 见方 → 300。资源槽位 170×170、y 间距仅 165 → 165 贴合，
	 *   再大就会上下互相压住（0.3.1 的 200 已压边）。已获得带按间距 178 放大到 170。 */
	const TOK = 360          // 战线算子（印刷格 382）
	const POL = 300          // 政治等级标记（印刷格宽约 300）
	/* 0.3.29(U-12)：资源标记从「5+2 个 165 平铺」改为 POG 常见的
	 * 「一叠大标记 + 数量徽标」——同一类只画一枚代表图（C-24 储备攻势 /
	 * C-22 政治法令），右上角白底黑字徽标标数量。位置取该类印刷槽的中心
	 * （储备 5 格簇心 / 政治法令 2 格簇心），单枚放大到 230 以突出。 */
	const RES_BIG = 230      // 资源「一叠大标记」尺寸（比印刷槽 170 大，突出）
	const RES_CX = 4846, RES_CY = 507   // 5 个储备攻势印刷槽簇心（4766/4966 × 375/540/705）
	const DEC_CX = 4392, DEC_CY = 540   // 2 个政治法令印刷槽簇心（4392 × 420/660）
	const RG = 295           // 重建表标记（0.3.1 是 235，太小）
	const HELD = 170         // 已获得标记带
	const HELD_X0 = 4100     // 已获得带起点（避开重建表左界 5378）
	const HELD_DX = 178      // 已获得带间距 = HELD + 8
	const WAR = 300          // 世界大战状态标记（0.3.1 是 250）
	/* 0.3.2：卡牌按版图印刷牌堆框 1:1 实测。卡面原图 590×870，
	 * 印刷框约 650×958（6600 体系）；旧 CARD_W=300 只有印刷框一半宽，
	 * 且旧 img() 把卡面压成 300×300 正方形 → 变形 + 上下留白。 */
	const CARD_W = 650       // 地图上卡牌宽度
	const CARD_H = Math.round(CARD_W * 870 / 590)   // 958
	/* 牌堆中心（2026-11-07 版图 1:1 叠加实测，外缘贴合印刷卡牌框、不压红色标题）：
	 *   抽牌堆   印刷框 ≈ x4530–5180 / y1036–1994 → 中心 (4855,1515)
	 *   事件牌堆 印刷框 ≈ x4535–5185 / y2121–3079 → 中心 (4860,2600)
	 * 旧硬编码 (4690,1180) 偏左约 165、偏上约 335；AREA_EVENT_DECK 中心 (4690,2525) 偏左约 170。
	 * 版图已印「抽牌堆」「事件牌堆」中文标题，不再自绘文字标签。 */
	const DRAW_DECK = { cx: 4855, cy: 1515 }    // 抽牌堆（卡背）
	const EVENT_DECK = { cx: 4860, cy: 2600 }   // 事件牌堆（正面朝上）
	/* 世界大战状态 2×2 印刷格：按版图 1:1 裁切实测，上排两格 y≈1745–2065
	 * （中心 1905），下排两格 y≈2150–2465（中心 2307）。SLOT_* 的 y 是格内
	 * 红色数字圆心（1834 / 2234），把 300 见方的标记按它摆会压在格子上沿
	 * → 整体下移 75，正好居中（0.3.4 用户「向下一点」）。 */
	const WAR_DY = 75
	/* 「不在游戏中使用」插画区：两张宣传画，印刷范围约 x5395–6310 /
	 *   y2635–3250，红标题在 y2550–2635（不遮标题）。
	 *  0.3.21（用户「不在游戏中区域的算子可以大一些，现在比其他的明显小太多了」）：
	 *   固定 6 列 × 138 太小 → 按数量动态排版：≤6 枚走 3×2、7 枚以上走 4×3，
	 *   格宽/高由整块区域均分，单枚最大可到 291（基准战线算子 360 的 81%）。 */
	const OUT_AREA = { x0: 5395, y0: 2645, w: 915, h: 605 }
	/* 0.3.7：按版图局部截图 1:1 判读，确认版图**印有专用
	 * 标记放置格**（不是把算子贴在战线轨道格上）。印刷框实测范围（6600×5102）：
	 *   圣彼得堡要塞  白色八角星 + 芬兰/苏俄旗   x2240–2665 / y1775–2200
	 *   寇松线        灰白框 + 波兰旗           x 550–805  / y2595–2860
	 *   解救沙皇      左黄框                   x4394–4730 / y3998–4334
	 *   捷克军团      右黄框                   x4780–5116 / y3996–4332
	 * 中心按 1:1 网格裁切判读，后两个另用纯 numpy 黄色连通域交叉验证；像素精度待复核。
	 * cid 取这一枚算子的「名字面」（配对里的背面），正面是纯效果文字。
	 * 0.3.6 曾按「效果作用域」贴轨道格上缘（要塞用 AREA_PETROGRAD 中心），已作废。 */
	const EVENT_MARKERS = {
		"FORTRESS":       { cid: "C-09", zh: "强化彼得格勒", cx: 2450, cy: 1990, size: 300, desc: "芬兰/波罗的推进至彼得格勒须掷骰≥战斗值，否则留格（#46）" },
		"KURZON_LINE":    { cid: "C-02", zh: "寇松线", cx: 677, cy: 2727, size: 220, desc: "波兰战线位于「3」格时，对其任何攻势（不论成败）→政治危机-1（#51）" },
		"CZAR_LIBERATED": { cid: "C-08", zh: "沙皇获得自由", cx: 4562, cy: 4166, size: 290, desc: "对德军攻势投掷点数-1（储备攻势除外，#21）" },
		"CZECH_LEGION":   { cid: "C-05", zh: "捷克军团", cx: 4948, cy: 4164, size: 290, desc: "东线攻势投掷点数-1（储备攻势除外），直到【42】捷克军团的帆船移除（#09）" },
	}
	/* 抽牌堆旁的查看按钮：卡右缘 x5180，重建红军表左缘 x5330 → 放在两者之间的缝里。
	 * 0.3.14：事件牌堆也在同一列缝里加一个「事件／效果」按钮，点开看当前事件牌效果。 */
	const DECK_BTN = { cx: 5245, cy: 1515, w: 190, h: 160 }
	const EVENT_BTN = { cx: 5245, cy: 2600, w: 190, h: 160 }

	/* 重建表 7 行 → 标记 key / 算子贴图 / 名称 */
	const REORG_ROWS = [
		{ key: "CHEKA", cid: "C-01", zh: "契卡" },
		{ key: "TANK", cid: "C-23", zh: "红色坦克军" },
		{ key: "TRAIN", cid: "C-19", zh: "装甲列车" },
		{ key: "EXP", cid: "C-03", zh: "军事经验" },
		{ key: "SUBV", cid: "C-06", zh: "共产党员颠覆活动" },
		{ key: "COMINTERN", cid: "C-13", zh: "共产国际" },
		{ key: "GOLD", cid: "C-10", zh: "帝国黄金储备" },
	]

	let map = null, svg = null
	let gPol = null, gTok = null, gRes = null, gMark = null, gWar = null, gSel = null
	let gDeck = null, gOut = null, gEvent = null, gHi = null
	let view = null
	let selected = null
	let onPick = null
	let onDeck = null
	let onEventDeck = null
	let usedCids = {}   // 本帧已上版的物理算子（正反两面一并登记）
	/* 0.3.6：状态变化高亮。update() 对比前后 view 的关键字段，changes 保留到
	 * 下一次状态真正变化为止；select() 触发的重绘不会清掉高亮。 */
	let prevFronts = null, prevMarkers = null, lastSig = "", changes = []
	let highlightOn = true, spareFacesOn = true

	/* 0.3.5：一张贴图 ≠ 一枚算子。art-map.js 的 counterFaces 是原版算子正反面配对。
	 * 登记某一面时把另一面
	 * 一起登记，这样同一枚算子翻到背面时不会被误当成「未使用算子」。 */
	function facePair(cid) {
		const A = art(), F = A && A.counterFaces
		if (!F || !cid) return null
		return F.frontToBack[cid] || F.backToFront[cid] || null
	}
	function markUsed(cid) {
		if (!cid) return
		usedCids[cid] = 1
		const p = facePair(cid)
		if (p) usedCids[p] = 1
	}

	function el(tag, attrs, text) {
		const e = document.createElementNS(NS, tag)
		if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k])
		if (text != null) e.textContent = text
		return e
	}
	function byId(id) { return (data.BOARD.spaces || []).filter(s => s.id === id)[0] || null }
	/* 0.3.21：莫斯科不是编号轨道格，坐标表里是独立的 CITY_MOSCOW 矩形
	 *   （data.BOARD.moscow 中心 2258,2721）。战线 order 越过末格时 rules.view
	 *   把 cellId 给成 "CITY_MOSCOW" —— 以前这里 byId 查不到就整枚不画，
	 *   表现成「军事失败进入莫斯科的算子直接消失了」。 */
	function cellOfFront(f) {
		if (!f || !f.cellId) return null
		return cellById(f.cellId)
	}
	function cellById(id) {
		if (!id) return null
		if (id === "CITY_MOSCOW") return data.BOARD.moscow || null
		return byId(id)
	}
	/* 0.3.21：两条战线停在同一格（芬兰 / 波罗的共用「1 圣彼得堡」[6.3.2]，
	 *   攻入莫斯科同理）时，两枚同尺寸算子会完全重叠 → 只能点到压在下面的那枚。
	 *   同格按数量缩小 + 左右错开，两枚都留出可点区域；索引固定按数据顺序，
	 *   选中不改变位置（只改变绘制先后，选中的最后画、压在最上）。 */
	const STACK = {
		2: { size: 252, offs: [[-62, 0], [62, 0]] },
		3: { size: 208, offs: [[0, -58], [-58, 46], [58, 46]] },
	}
	function frontLayout(fronts) {
		const groups = {}
		;(fronts || []).filter(function (f) { return !f.removed }).forEach(function (f) {
			const sp = cellOfFront(f)
			if (!sp || !sp.center) return
			/* 按**格心坐标**分组，不能按 cellId：芬兰 SPACE_FIN_1 与波罗的 SPACE_BAL_1
			 * 是版图上同一个「1 圣彼得堡」格（坐标表里两条轨道各有一行，中心相同）。 */
			const k = Math.round(sp.center[0]) + ":" + Math.round(sp.center[1])
			;(groups[k] || (groups[k] = [])).push(f)
		})
		const lay = {}, stacks = []
		Object.keys(groups).forEach(function (k) {
			const arr = groups[k]
			const n = arr.length
			const geo = STACK[n] || (n > 3 ? STACK[3] : null)
			const sp = cellOfFront(arr[0])
			const c = sp.center
			arr.forEach(function (f, i) {
				if (!geo) { lay[f.id] = { cx: c[0], cy: c[1], size: TOK, stacked: n > 1 }; return }
				const o = geo.offs[Math.min(i, geo.offs.length - 1)]
				lay[f.id] = { cx: c[0] + o[0], cy: c[1] + o[1], size: geo.size, stacked: true }
			})
			if (n > 1) stacks.push({ sp: sp, arr: arr })
		})
		return { lay: lay, stacks: stacks }
	}
	function slot(name) {
		const s = (data.BOARD.slots || {})[name]
		return s ? s.center : null
	}
	function art() { return (typeof window !== "undefined" && window.ART) ? window.ART : null }
	function tile(cid) { const A = art(); return (A && A.tiles && A.tiles[cid]) ? A.tiles[cid] : "" }
	function cardImg(id) { const A = art(); return (A && A.cards && A.cards[id]) ? A.cards[id] : "" }
	function backImg() { const A = art(); return (A && A.back) ? A.back : "" }
	function normKey(s) { return String(s == null ? "" : s).toUpperCase().replace(/[^A-Z]/g, "") }

	/* 取该战线当前面（unit + 激活态）的原版贴图；缺面返回 null。
	 * 兼容 data 里 unit 写法与 frontTiles 键不一致（协约国 "British/US" vs "U.S."）。 */
	function tileIdOf(f) {
		const A = art()
		if (!A || !A.frontTiles) return null
		const fam = A.frontTiles[f.id]
		if (!fam) return null
		const pick = function (units, unit) {
			if (!units) return null
			const u = (unit == null) ? f.unit : unit
			if (units[u]) return units[u]
			const k = Object.keys(units).filter(x => normKey(x) === normKey(u))[0]
			return k ? units[k] : null
		}
		/* 优先当前激活态的面。该面在原版素材里不存在时退回另一面 ——
		 * 例：波罗的 Yudenich 只有激活面（规则：换面即激活、永不未激活），
		 * 旧存档若残留「未激活的尤登尼奇」，宁可摆灰度原版算子，也不要
		 * 回退成红底「波罗的 / YUDENICH」文字牌。 */
		const cur = f.active ? "active" : "inactive"
		const other = f.active ? "inactive" : "active"
		const hit = pick(fam[cur]) || pick(fam[other])
		if (hit) return hit
		/* 第二兜底：**只用于旧存档兼容**，不是换面实现。
		 * 0.6.0/0.6.1 时期 #53 / #57 会把 unit 写成 Semyonov / Wrangel，而这两面
		 * 在原版素材里根本没有贴图（43 张贴图 = 28 枚物理算子的正反面）。现按用户裁决
		 * 取消换面（rules.js extraPhase 不再改 unit），但老存档里可能还留着这两个值：物理上仍是同一枚算子，退回**该战线初始面**的贴图，否则
		 * 版图变成红底文字牌（像「这条战线没了」），而且返回 null 会让上面的
		 * markUsed 漏登记，Denikin / Kolchak 凭空出现在「不在游戏中使用」区——
		 * 同一枚物理算子被当成两枚摆出来。 */
		const base = (data.FRONTS.filter(x => x.id === f.id)[0] || {}).unit
		if (base && normKey(base) !== normKey(f.unit)) {
			return pick(fam.active, base) || pick(fam.inactive, base) || null
		}
		return null
	}
	function tileOf(f) {
		const cid = tileIdOf(f)
		if (!cid) return null
		const src = tile(cid)
		return src || null
	}

	/* 算子专用：正方形贴图 */
	function img(src, cx, cy, size, style) {
		return el("image", {
			href: src, x: cx - size / 2, y: cy - size / 2, width: size, height: size,
			preserveAspectRatio: "xMidYMid slice", style: style || "",
		})
	}
	/* 卡牌专用：宽高按卡面原图比例给。0.3.1 误用算子 img() 导致卡面被
	 * 压成正方形并 slice 裁切，外框却是竖长方形 —— 0.3.2 修正。 */
	function imgWH(src, cx, cy, w, h, style) {
		return el("image", {
			href: src, x: cx - w / 2, y: cy - h / 2, width: w, height: h,
			preserveAspectRatio: "xMidYMid meet", style: style || "",
		})
	}

	function init(root) {
		map = root
		map.innerHTML = ""
		svg = el("svg", { viewBox: "0 0 " + W + " " + H, preserveAspectRatio: "none" })
		svg.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%"
		svg.addEventListener("click", function (ev) {
			if (ev.target === svg) { selected = null; draw(); if (onPick) onPick(null, ev) }
		})
		gPol = el("g"); gTok = el("g"); gRes = el("g"); gMark = el("g"); gWar = el("g"); gSel = el("g")
	gDeck = el("g"); gOut = el("g"); gEvent = el("g"); gHi = el("g")
	gOut.id = "gOut"; gEvent.id = "gEvent"; gHi.id = "gHi"; gSel.id = "gSel"
	svg.appendChild(gPol); svg.appendChild(gTok); svg.appendChild(gRes)
	svg.appendChild(gMark); svg.appendChild(gWar); svg.appendChild(gSel)
	svg.appendChild(gDeck); svg.appendChild(gOut)
	svg.appendChild(gEvent); svg.appendChild(gHi)
		map.appendChild(svg)
	}

	function setBoard(path) {
		if (map && path) map.style.backgroundImage = 'url("' + path + '")'
	}
	function bind(fn) { onPick = fn }
	function bindDeck(fn) { onDeck = fn }
	/* 0.3.14：点事件牌堆 → 看当前事件牌效果（回调由 play.js 绑定） */
	function bindEventDeck(fn) { onEventDeck = fn }
	/* G03（0.12.17 S4）：二次点同一战线不再 toggle 清空 —— 保持选中并再次回调弹窗；
	 * select(null) 仍供程序化清空使用（版图空白处点击走 draw 里的分支）。 */
	function select(id) { selected = (id == null ? null : id); draw(); return selected }
	/* G04（0.12.17 S4）：重建表每个标记补悬浮说明 + 可点热区 → 对象级动作弹窗。
	 * 只挂 UI，不改任何规则数据；其它剧本由 window.sdOn() 挡掉。 */
	function bindReorgClick(g, row) {
		if (!g) return g
		g.setAttribute("style", "cursor:pointer")
		g.appendChild(el("title", {}, row.zh + "：红军重建标记 · 点此查看可用动作"))
		g.addEventListener("click", function (ev) {
			ev.stopPropagation()
			if (window.sdOn && window.sdOn() && window.sdOpenObjectMenu) window.sdOpenObjectMenu("rebuild")
		})
		return g
	}

	/* 缺面回退：没有原版贴图的战线（南方 Wrangel / 东方 Semyonov 未激活面） */
	function fallback(f, c, size) {
		const s = size || TOK
		const g = el("g")
		g.appendChild(el("rect", {
			x: c[0] - s / 2, y: c[1] - s / 2, width: s, height: s,
			fill: "#6d2a22", stroke: "#000", "stroke-width": 1,
			"vector-effect": "non-scaling-stroke",
		}))
		g.appendChild(el("text", {
			x: c[0], y: c[1] - s * 0.055, "text-anchor": "middle",
			fill: "#f3e2c0", "font-size": s * 0.26, "font-weight": 700,
		}, f.zh))
		g.appendChild(el("text", {
			x: c[0], y: c[1] + s * 0.22, "text-anchor": "middle",
			fill: "#f3e2c0", "font-size": s * 0.17,
		}, f.unit))
		return g
	}

	/* 通用：在槽位摆一个标记。0.3.3 起按 POG flat 风格：
	 * 直角、1px 黑实边、无投影/无圆角/无金色装饰。 */
	function putMark(cx, cy, size, cid, opts) {
		opts = opts || {}
		if (!cx || !cy) return null
		const g = el("g", opts.click ? { style: "cursor:pointer" } : null)
		const src = cid ? tile(cid) : ""
		if (src) {
			g.appendChild(img(src, cx, cy, size, opts.style))
		} else {
			g.appendChild(el("rect", {
				x: cx - size / 2, y: cy - size / 2, width: size, height: size,
				fill: opts.fill || "#6d2a22", stroke: "#000", "stroke-width": 1,
				"vector-effect": "non-scaling-stroke",
			}))
			g.appendChild(el("text", {
				x: cx, y: cy + size * 0.1, "text-anchor": "middle",
				fill: "#f3e2c0", "font-size": size * 0.24, "font-weight": 700,
			}, opts.text || ""))
		}
		g.appendChild(el("rect", {
			x: cx - size / 2, y: cy - size / 2, width: size, height: size,
			fill: "none", stroke: "#000", "stroke-width": 1,
			"vector-effect": "non-scaling-stroke",
		}))
		if (opts.badge) {
			const bx = cx + size * 0.34, by = cy - size * 0.34, r = size * 0.2
			g.appendChild(el("rect", { x: bx - r, y: by - r, width: r * 2, height: r * 2,
				fill: "#f5f5f5", stroke: "#000", "stroke-width": 1,
				"vector-effect": "non-scaling-stroke" }))
			g.appendChild(el("text", {
				x: bx, y: by + r * 0.36, "text-anchor": "middle",
				fill: "#111", "font-size": r, "font-weight": 700,
			}, String(opts.badge)))
		}
		if (opts.ring) {
			g.appendChild(el("rect", {
				x: cx - size / 2 - 4, y: cy - size / 2 - 4, width: size + 8, height: size + 8,
				fill: "none", stroke: opts.ring, "stroke-width": 2,
				"vector-effect": "non-scaling-stroke",
			}))
		}
		return g
	}

	function draw() {
		if (!svg || !view) return
		gPol.innerHTML = ""; gTok.innerHTML = ""; gRes.innerHTML = ""
		gMark.innerHTML = ""; gWar.innerHTML = ""; gSel.innerHTML = ""
		gDeck.innerHTML = ""; gOut.innerHTML = ""
		gEvent.innerHTML = ""; gHi.innerHTML = ""
		/* 记录本帧已上版的物理算子，剩下的才摆进「不在游戏中使用」区 */
		usedCids = {}
		markUsed("C-17")

		/* ---- 政治等级标记 [7.4] ---- */
		const lv = (data.BOARD.pollevels || []).filter(p => p.level === view.political)[0]
		if (lv && lv.center) {
			/* G02：政治等级标记 → 对象级动作弹窗（sdOn() 已挡其它剧本） */
			const g = el("g", { style: "cursor:pointer" })
			g.appendChild(el("title", {}, "政治等级 " + view.political + " · 抵抗 " +
				(view.resist == null ? "终局格" : view.resist) + " · 点此查看可用动作"))
			g.appendChild(img(tile("C-17"), lv.center[0], lv.center[1], POL))
			if (!tile("C-17")) g.appendChild(el("text", {
				x: lv.center[0], y: lv.center[1] + 40, "text-anchor": "middle",
				fill: "#111", "font-size": 200, "font-weight": 700,
			}, String(view.political)))
			g.appendChild(el("rect", {
				x: lv.center[0] - POL / 2, y: lv.center[1] - POL / 2, width: POL, height: POL,
				fill: "none", stroke: "#000", "stroke-width": 1,
				"vector-effect": "non-scaling-stroke",
			}))
			g.addEventListener("click", function (ev) {
				ev.stopPropagation()
				if (window.sdOn && window.sdOn() && window.sdOpenObjectMenu) window.sdOpenObjectMenu("political")
			})
			gPol.appendChild(g)
		}

		/* ---- 六条战线 ---- */
		/* 0.3.21：先算同格叠放的位置/尺寸，再把选中的那枚放到最后画（压在最上） */
		const FL = frontLayout(view.fronts)
		const lay = FL.lay
		const frontOrder = (view.fronts || []).slice().sort(function (a, b) {
			return (a.id === selected ? 1 : 0) - (b.id === selected ? 1 : 0)
		})
		frontOrder.forEach(function (f) {
			/* 当前面（含已移除战线的算子）都算「已上版」，不进闲置区重复摆 */
			const cid = tileIdOf(f)
			if (cid) markUsed(cid)
			if (f.removed) return
			const L = lay[f.id] || { cx: 0, cy: 0, size: TOK }
			if (!L.cx && !L.cy) return
			/* G07（[7.4.2] / [10.1]）：政治等级 ≥7 协约国战线旋转 90° 表示畏缩。
			 * 类名由 S4 的 play.css 冻结；仅显示层，规则层已跳推进 + 日志，标「推定，待核」。 */
			const g = el("g", {
				style: "cursor:pointer",
				"class": (f.id === "ALLIED" && view.political >= 7) ? "front-cower" : "",
			})
			const src = tileOf(f)
			if (src) {
				g.appendChild(img(src, L.cx, L.cy, L.size, f.active ? "" : "filter:grayscale(.55) brightness(.78)"))
			} else {
				g.appendChild(fallback(f, [L.cx, L.cy], L.size))
			}
			/* POG flat：1px 黑实边。未激活只靠贴图压暗，不再自绘虚线框 /
			 * 中文「未激活」标签（那样会超出印刷格、盖住相邻版图文字）。 */
			g.appendChild(el("rect", {
				x: L.cx - L.size / 2, y: L.cy - L.size / 2, width: L.size, height: L.size,
				fill: "none", stroke: "#000", "stroke-width": 1,
				"vector-effect": "non-scaling-stroke",
			}))
			/* 0.3.14：悬停说明当前是哪一面（波罗的海的 Germany / Yudenich 面最容易看混） */
			g.appendChild(el("title", {}, f.zh + "战线 · " + f.unit + " 面 · 战力 " + (f.combat || "—") +
				" · " + (f.active ? "激活" : "未激活") + " · " + (f.cell || "—") +
				(f.overrun ? "（已攻入莫斯科）" : "（第 " + f.order + " 格）") +
				(L.stacked ? " · 与另一条战线同格，已错开显示" : "")))
			g.addEventListener("click", function (ev) {
				ev.stopPropagation()
				/* G03：二次点同一战线保持选中并再弹一次动作，不再 toggle 清空 */
				selected = f.id
				draw()
				if (onPick) onPick(selected, ev)
			})
			gTok.appendChild(g)
		})

		/* ---- 可用资源格 [3.0] / [7.7]：储备攻势 + 政治法令 ----
		 * U-12（2026-11-08）：从「5+2 个 165 平铺小标记」改为「一叠大标记
		 * + 数量徽标」。同一类只画一枚代表图，徽标标数量（×N）。 */
		if ((view.reserve || 0) > 0) {
			const g = putMark(RES_CX, RES_CY, RES_BIG, "C-24", { badge: "×" + view.reserve })
			if (g) gRes.appendChild(g)
		}
		if ((view.decree || 0) > 0) {
			const g = putMark(DEC_CX, DEC_CY, RES_BIG, "C-22", { badge: "×" + view.decree })
			if (g) gRes.appendChild(g)
		}

		if ((view.reserve || 0) > 0) markUsed("C-24")
		if ((view.decree || 0) > 0) markUsed("C-22")

		/* ---- 红军重建表 [7.5]：未获得的标记留在表上，获得后移到「已获得」带 ---- */
		/* 七个标记要么在表里、要么在「已获得」带，始终算已上版 */
		REORG_ROWS.forEach(function (row) { markUsed(row.cid) })
		const res = view.res || []
		let held = 0
		REORG_ROWS.forEach(function (row, i) {
			const got = res.indexOf(row.key) >= 0
			if (!got) {
				const c = slot("REORG_" + (i + 1))
				const g = putMark(c && c[0], c && c[1], RG, row.cid, { text: row.zh })
				if (g) { bindReorgClick(g, row); gMark.appendChild(g) }
			} else {
				/* 已获得：摆在资源框下方的空白带（白海），金边表示「可用」
				 * 0.10.3：红色坦克军 [7.5.2] 指定战线后直接摆在那条战线算子旁，
				 * 否则玩家只能看到「已获得」却不知道坦克在哪条战线上（用户反馈）。 */
				const TF = (row.key === "TANK" && view.tankFront) ? lay[view.tankFront] : null
				if (TF) {
					const ts = Math.round(TOK * 0.55)
					const tf = (view.fronts || []).filter(f => f.id === view.tankFront)[0]
					const g = putMark(TF.cx + TOK * 0.44, TF.cy - TOK * 0.44, ts, row.cid,
						{ text: row.zh, ring: "cyan" })
					if (g) {
						g.appendChild(el("title", {}, row.zh + "：已布设在「" + ((tf && tf.zh) || view.tankFront) + "」战线"))
						bindReorgClick(g, row)
						gMark.appendChild(g)
					}
				} else {
					const x = HELD_X0 + held * HELD_DX, y = 962
					const g = putMark(x, y, HELD, row.cid, { text: row.zh, ring: "cyan" })
					if (g) { bindReorgClick(g, row); gMark.appendChild(g) }
				}
				held++
			}
		})

		/* ---- 第一次世界大战状态 [5.2] / [10.2] #27（0.3.12 数字化四格轨）---- */
		const warSlot = view.worldWar === "BUKHARIN" ? "WAR_BUKHARIN"
			: view.worldWar === "GERMANY_CAPITULATES" ? "WAR_GER_OUT"
			: view.worldWar === "RU_EXIT" ? "WAR_RU_EXIT" : "WAR_RU_IN"
		const wc = slot(warSlot)
		/* 0.3.5：C-30「布哈林：战斗！」与 C-15「GREAT WAR STATUS」是同一枚
		 * 状态标记的两面（原版算子配对）。R099 拒绝条约 = 翻布哈林面；
		 * 以前只换槽位不换图，等于没翻。素材只有这两面，德国投降/退出一战仍用 C-15（待核）。 */
		const warCid = view.worldWar === "BUKHARIN" ? "C-30" : "C-15"
		markUsed("C-15")
		if (wc) {
			/* 0.3.4：SLOT 的 y 是格内红色数字圆心，标记整体下移 WAR_DY 才居中于印刷格 */
			const g = putMark(wc[0], wc[1] + WAR_DY, WAR, warCid,
				{ text: warCid === "C-30" ? "布哈林面" : "大战状态" })
			if (g) gWar.appendChild(g)
		}

		/* ---- 选中环 ---- */
		if (selected && lay[selected]) {
			const L = lay[selected]
			gSel.appendChild(el("rect", {
				x: L.cx - L.size / 2 - 4, y: L.cy - L.size / 2 - 4,
				width: L.size + 8, height: L.size + 8, fill: "none",
				stroke: "cyan", "stroke-width": 3, "vector-effect": "non-scaling-stroke",
			}))
		}
		/* ---- 同格叠放：整格盖一个透明热区，点击依次切换选中（0.3.21） ----
		 * 两枚算子同格时必然互相压住大半，露出的窄条在手机上只有几像素，
		 * 用户反馈「只能点其中一个」。热区放在最上层（gSel），点格子任意处
		 * 就轮换选中另一条战线，配合格角的「2」角标提示这里有叠放。 */
		FL.stacks.forEach(function (st) {
			const sp = st.sp, c = sp.center
			const w = sp.w || TOK + 22, h = sp.h || TOK + 24
			const hit = el("rect", {
				x: c[0] - w / 2, y: c[1] - h / 2, width: w, height: h,
				fill: "#000", opacity: 0, "pointer-events": "all", style: "cursor:pointer",
			})
			hit.appendChild(el("title", {}, "同格 " + st.arr.length + " 枚战线：" +
				st.arr.map(function (f) { return f.zh + "（" + f.unit + " 面，战力 " + (f.combat || "—") + "）" }).join(" / ") +
				" —— 点击格子依次切换选中"))
			hit.addEventListener("click", function (ev) {
				ev.stopPropagation()
				const i = st.arr.findIndex(function (f) { return f.id === selected })
				selected = st.arr[(i + 1) % st.arr.length].id
				draw()
				if (onPick) onPick(selected, ev)
			})
			gSel.appendChild(hit)
			/* 角标：格右上角一个白底小方块写数量 */
			const bs = Math.round(TOK * 0.19)
			const bx = c[0] + w / 2 - bs / 2 - 4, by = c[1] - h / 2 + bs / 2 + 4
			gSel.appendChild(el("rect", {
				x: bx - bs / 2, y: by - bs / 2, width: bs, height: bs,
				fill: "#fff", stroke: "#000", "stroke-width": 1,
				"vector-effect": "non-scaling-stroke", "pointer-events": "none",
			}))
			gSel.appendChild(el("text", {
				x: bx, y: by + bs * 0.34, "text-anchor": "middle",
				fill: "#111", "font-size": Math.round(bs * 0.72), "font-weight": 700,
				"pointer-events": "none",
			}, String(st.arr.length)))
		})

		/* ---- 牌堆：抽牌堆(卡背) + 事件牌堆(正面朝上，最上为刚抽到) ---- */
		drawDecks()

		/* ---- 生效中的事件标记：贴到效果发挥作用的位置（0.3.6） ---- */
		drawEventMarkers()
		/* ---- 不在游戏中使用区：已移除战线 + 当前整枚都没上版的物理算子 ---- */
		drawOutOfPlay()
		/* ---- 状态变化高亮（0.3.6） ---- */
		drawHighlights()
	}

	/* 卡牌画到地图：POG flat —— 1px 黑实边、白底、直角、无投影 */
	function drawCardOnMap(href, cx, cy, w, opts) {
		opts = opts || {}
		if (!href) return null
		const h = Math.round(w * 870 / 590)
		const g = el("g")
		g.appendChild(el("rect", {
			x: cx - w / 2, y: cy - h / 2, width: w, height: h,
			fill: "#f5f5f5", stroke: "#000", "stroke-width": 1,
			"vector-effect": "non-scaling-stroke",
		}))
		g.appendChild(imgWH(href, cx, cy, w, h, opts.style))
		return g
	}

	/* 抽牌堆 / 事件牌堆旁的按钮（0.3.4 / 0.3.14）。
	 * 放在卡右缘 x5180 与重建表左缘 x5330 之间的缝隙里，不压印刷红标题。 */
	function mapButton(box, l1, l2, title, fn) {
		const x = box.cx, y = box.cy, w = box.w, h = box.h
		const g = el("g", { style: "cursor:pointer" })
		g.appendChild(el("title", {}, title))
		g.appendChild(el("rect", {
			x: x - w / 2, y: y - h / 2, width: w, height: h,
			fill: "gainsboro", stroke: "#000", "stroke-width": 2,
			"vector-effect": "non-scaling-stroke",
		}))
		/* 两行大字：版图默认缩放很小，单行四字会糊成一团 */
		g.appendChild(el("text", {
			x: x, y: y - 26, "text-anchor": "middle",
			fill: "#111", "font-size": 54, "font-weight": 700,
		}, l1))
		g.appendChild(el("text", {
			x: x, y: y + 46, "text-anchor": "middle",
			fill: "#111", "font-size": 54, "font-weight": 700,
		}, l2))
		g.addEventListener("click", function (ev) {
			ev.stopPropagation()
			if (fn) fn()
		})
		return g
	}
	function deckButton() {
		return mapButton(DECK_BTN, "查看", "牌堆", "查看牌堆：按卡号排序列出正面卡",
			function () { if (onDeck) onDeck() })
	}

	/* 抽牌堆（一叠卡背 + 数量）与事件牌堆（按抽牌顺序叠放，最后抽的压在最上）。
	 * 版图已印「抽牌堆」「事件牌堆」红色标题，这里不再自绘文字标签。 */
	function drawDecks() {
		const dk = view.decks || {}
		const remain = (dk["白昼"] || 0) + (dk["黑夜"] || 0) + (dk["黎明"] || 0)
		const back = backImg()

		/* 抽牌堆：叠几张卡背示意 + 数量徽标。
		 * 最上层（off=0）严格居中贴合印刷框；底层只向右下错位，
		 * 不向左上溢出 —— 否则会压住版图印刷的红色「抽牌堆」标题。 */
		if (remain > 0 && back) {
			const n = Math.min(5, remain)
			for (let i = 0; i < n; i++) {
				const off = (n - 1 - i) * 8
				gDeck.appendChild(drawCardOnMap(back, DRAW_DECK.cx + off, DRAW_DECK.cy + off, CARD_W))
			}
			const bx = DRAW_DECK.cx + CARD_W * 0.36, by = DRAW_DECK.cy - CARD_H * 0.36, r = 66
			gDeck.appendChild(el("rect", {
				x: bx - r, y: by - r, width: r * 2, height: r * 2,
				fill: "gainsboro", stroke: "#000", "stroke-width": 1,
				"vector-effect": "non-scaling-stroke",
			}))
			gDeck.appendChild(el("text", {
				x: bx, y: by + r * 0.36, "text-anchor": "middle",
				fill: "#111", "font-size": 64, "font-weight": 700,
			}, String(remain)))
		}

	/* 事件牌堆：抽到的牌按顺序叠放，最后抽的在最上面且严格贴合印刷框。
	 * 旧卡只向左水平错开、不做上下偏移，避免上溢压住红色「事件牌堆」标题。 */
	const drawn = view.drawn || []
	if (drawn.length) {
		const show = drawn.slice(-7)
		const total = show.length
		show.forEach(function (id, i) {
			const dx = -(total - 1 - i) * 12
			const href = cardImg(id)
			const g = drawCardOnMap(href, EVENT_DECK.cx + dx, EVENT_DECK.cy, CARD_W)
			if (g) gDeck.appendChild(g)
		})
	}

	/* 整叠卡背可点（大热区），旁边再放一个显式按钮 */
	const hit = el("rect", {
		x: DRAW_DECK.cx - CARD_W / 2, y: DRAW_DECK.cy - CARD_H / 2,
		width: CARD_W, height: CARD_H,
		fill: "#000", opacity: 0, "pointer-events": "all", style: "cursor:pointer",
	})
	hit.appendChild(el("title", {}, "查看牌堆"))
	hit.addEventListener("click", function (ev) {
		ev.stopPropagation()
		if (onDeck) onDeck()
	})
	gDeck.appendChild(hit)
	gDeck.appendChild(deckButton())

	/* 0.3.14：事件牌堆同样做热区 + 按钮 —— 点开看**当前事件牌**的完整效果
	 * （卡面文字 + 各阶段结算项）。以前这一摞只是装饰，玩家只能盯日志猜。 */
	const evHit = el("rect", {
		x: EVENT_DECK.cx - CARD_W / 2, y: EVENT_DECK.cy - CARD_H / 2,
		width: CARD_W, height: CARD_H,
		fill: "#000", opacity: 0, "pointer-events": "all", style: "cursor:pointer",
	})
	evHit.appendChild(el("title", {}, "当前事件牌效果"))
	evHit.addEventListener("click", function (ev) {
		ev.stopPropagation()
		if (onEventDeck) onEventDeck()
	})
	gDeck.appendChild(evHit)
	gDeck.appendChild(mapButton(EVENT_BTN, "事件", "效果", "当前事件牌效果：卡面文字 + 各阶段结算",
		function () { if (onEventDeck) onEventDeck() }))
}

/* ---------------- 0.3.6 事件标记上版 / 0.3.7 改放印刷放置格 + 状态变化高亮 ---------------- */
function drawEventMarkers() {
	/* 0.12.2：HE 的 view.markers 是对象（{radio,germanAid,...}），不是数组；
	 * 此前无条件 forEach 会在第五剧本每回合抛 TypeError（list.forEach is not a function），
	 * 并中断后续 drawOutOfPlay / drawHighlights。这里按类型守卫，只画数组形态。 */
	const list = Array.isArray(view.markers) ? view.markers : []
	list.forEach(function (k) {
		const m = EVENT_MARKERS[k]
		if (!m) return
		markUsed(m.cid)   // 整枚算子已上版，闲置区不再重复摆
		const x = m.cx, y = m.cy, s = m.size
		const g = el("g")
		g.appendChild(img(tile(m.cid), x, y, s))
		g.appendChild(el("rect", {
			x: x - s / 2, y: y - s / 2, width: s, height: s,
			fill: "none", stroke: "#000", "stroke-width": 1,
			"vector-effect": "non-scaling-stroke",
		}))
		/* 0.10.9：tooltip 含效果说明，鼠标悬停即可看到该区域标记的实战效果（不再只是「生效中」） */
		g.appendChild(el("title", {}, m.zh + " · 生效中（" + m.cid + "）\n" + (m.desc || "")))
		gEvent.appendChild(g)
	})
}
/* 只有 view 的关键字段真的变了才重算高亮；select() 的重绘不会冲掉它。 */
function stateSig(v) {
	return JSON.stringify({
		f: (v.fronts || []).map(f => [f.id, f.cellId, f.active ? 1 : 0, f.unit, f.removed ? 1 : 0]),
		/* OS 的 markers 是对象（intel/uboats/...），不是 SD 的数组；两种形态都容忍，避免每次 update 抛错 */
		m: Array.isArray(v.markers) ? v.markers.slice() : (v.markers || null), p: v.political, w: v.worldWar, r: (v.res || []).slice(),
	})
}
function computeChanges(v) {
	const now = {}
	;(v.fronts || []).forEach(function (f) {
		now[f.id] = { cellId: f.cellId, active: f.active, unit: f.unit, removed: f.removed }
	})
	const out = [], prev = prevFronts, pm = prevMarkers || []
	if (prev) {
		Object.keys(now).forEach(function (id) {
			const a = prev[id], b = now[id]
			if (!a) return
			if (a.cellId !== b.cellId) out.push({ kind: "move", id: id, from: a.cellId, to: b.cellId })
			else if (a.active !== b.active || a.unit !== b.unit) out.push({ kind: "flip", id: id, at: b.cellId })
			if (a.removed !== b.removed) out.push({ kind: "removed", id: id, at: b.cellId })
		})
		;(Array.isArray(v.markers) ? v.markers : []).forEach(function (k) {
			if (pm.indexOf(k) < 0) out.push({ kind: "marker", id: k })
		})
	}
	prevFronts = now
	prevMarkers = Array.isArray(v.markers) ? v.markers.slice() : []
	changes = out
}
function hiRect(x, y, s, color, dash) {
	gHi.appendChild(el("rect", {
		x: x - s / 2 - 8, y: y - s / 2 - 8, width: s + 16, height: s + 16,
		fill: "none", stroke: color, "stroke-width": dash ? 2 : 5,
		"stroke-dasharray": dash ? "12 10" : "none", opacity: dash ? .65 : 1,
		"vector-effect": "non-scaling-stroke",
	}))
}
function drawHighlights() {
	if (!highlightOn || !changes.length) return
	changes.forEach(function (ch) {
		if (ch.kind === "marker") {
			const m = EVENT_MARKERS[ch.id]
			if (m) hiRect(m.cx, m.cy, m.size, "#ff8c00")
			return
		}
		const from = ch.from ? cellById(ch.from) : null
		if (from && from.center) hiRect(from.center[0], from.center[1], TOK, "#666", true)
		const at = ch.kind === "move" ? (ch.to ? cellById(ch.to) : null) : (ch.at ? cellById(ch.at) : null)
		if (at && at.center) hiRect(at.center[0], at.center[1], TOK,
			ch.kind === "flip" ? "#00a0b0" : "#ff8c00")
	})
}
function setHighlight(on) { highlightOn = !!on; draw() }
function getHighlight() { return highlightOn }
function setSpareFaces(on) { spareFacesOn = !!on; draw() }
function getSpareFaces() { return spareFacesOn }

/* 「不在游戏中使用」区（0.3.5）：按物理算子摆，不按贴图摆。
 * 0.3.4 把 26 张「未上版贴图」全塞进来，其中大半是已上版算子的另一面
 * （战线 active/inactive、重建标记、储备攻势 / 政治法令等），看着像多出一堆算子。
 * 现在只摆「两面都没上版」的物理算子，且每枚只显示一张图；背面专供翻面，
 * 不单独占位。只使用 art-map.js 里真实存在的贴图，不生成新素材、不编名称。
 * 0.3.21（用户「比其他的明显小太多了」）：6 列 × 138 → 按数量动态排版，
 *   ≤6 枚 3×2 每枚约 291 见方（战线算子 360 的 81%），7 枚以上 4×3 约 189。 */
function outLayout(n) {
	const cols = n <= 6 ? 3 : 4
	const rows = Math.max(1, Math.ceil(n / cols))
	const cw = OUT_AREA.w / cols, ch = OUT_AREA.h / rows
	const size = Math.max(88, Math.round(Math.min(cw, ch) - 14))
	return { cols: cols, rows: rows, cw: cw, ch: ch, size: size }
}
function drawOutOfPlay() {
	const A = art()
	const F = A && A.counterFaces
	const backs = (F && F.backToFront) || {}
	const spares = (A && A.tiles)
		? Object.keys(A.tiles).filter(function (cid) {
			return !usedCids[cid] && !backs[cid]
		}).sort()
		: []
	const removed = (view.fronts || []).filter(function (f) { return f.removed })
	const items = []
	removed.forEach(function (f) { items.push({ cid: tileIdOf(f), zh: f.zh, removed: true }) })
	spares.forEach(function (cid) { items.push({ cid: cid, zh: "", removed: false }) })
	if (!items.length) return

	const L = outLayout(items.length)
	const x0 = OUT_AREA.x0 + (OUT_AREA.w - L.cols * L.cw) / 2
	items.forEach(function (it, i) {
		const cx = x0 + (i % L.cols) * L.cw + L.cw / 2
		const cy = OUT_AREA.y0 + Math.floor(i / L.cols) * L.ch + L.ch / 2
		const s = L.size
		const g = el("g")
		const src = it.cid ? tile(it.cid) : ""
		if (src) {
			g.appendChild(img(src, cx, cy, s, it.removed ? "filter:grayscale(.6) brightness(.8)" : ""))
			/* 0.3.6：同一枚算子的另一面缩小叠在右下角。像「沙皇获得自由」「捷克军团」
			 * 这类名字只印在背面的标记，以前完全看不见；现在一枚仍只占一格。 */
			const other = spareFacesOn && it.cid ? facePair(it.cid) : null
			if (other && tile(other)) {
				const ms = Math.round(s * 0.42)
				const mx = cx + s / 2 - ms / 2 + 2, my = cy + s / 2 - ms / 2 + 2
				g.appendChild(el("rect", {
					x: mx - ms / 2 - 3, y: my - ms / 2 - 3, width: ms + 6, height: ms + 6,
					fill: "#fff", stroke: "#000", "stroke-width": 1,
					"vector-effect": "non-scaling-stroke",
				}))
				g.appendChild(img(tile(other), mx, my, ms))
				g.appendChild(el("rect", {
					x: mx - ms / 2, y: my - ms / 2, width: ms, height: ms,
					fill: "none", stroke: "#000", "stroke-width": 1,
					"vector-effect": "non-scaling-stroke",
				}))
			}
		} else {
			g.appendChild(el("rect", {
				x: cx - s / 2, y: cy - s / 2, width: s, height: s,
				fill: "#6d2a22", stroke: "#000", "stroke-width": 1,
				"vector-effect": "non-scaling-stroke",
			}))
			g.appendChild(el("text", {
				x: cx, y: cy + s * 0.1, "text-anchor": "middle",
				fill: "#f3e2c0", "font-size": s * 0.24, "font-weight": 700,
			}, it.zh || it.cid))
		}
		g.appendChild(el("rect", {
			x: cx - s / 2, y: cy - s / 2, width: s, height: s,
			fill: "none", stroke: "#000", "stroke-width": 1,
			"vector-effect": "non-scaling-stroke",
		}))
		if (it.removed) g.appendChild(el("text", {
			x: cx + s * 0.32, y: cy - s * 0.24, "text-anchor": "middle",
			fill: "#a32d2d", "font-size": Math.round(s * 0.16), "font-weight": 700,
		}, "×"))
		const pair = it.cid ? facePair(it.cid) : null
		g.appendChild(el("title", {}, it.removed ? (it.zh + " 已移除（不在游戏中使用）")
			: ("不在游戏中使用 " + it.cid + (pair ? " / 另一面 " + pair : ""))))
		gOut.appendChild(g)
	})
}

	function update(v) {
		const sig = stateSig(v)
		if (sig !== lastSig) { computeChanges(v); lastSig = sig }
		view = v
		draw()
	}
	function getSelected() { return selected }

	return {
		init: init, bind: bind, bindDeck: bindDeck, bindEventDeck: bindEventDeck, update: update,
		select: select, getSelected: getSelected,
		draw: draw, setBoard: setBoard, TOK: TOK,
		setHighlight: setHighlight, getHighlight: getHighlight,
		setSpareFaces: setSpareFaces, getSpareFaces: getSpareFaces,
	}
})()
