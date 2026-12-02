/* 薄别名 shim —— SD 数据真身已迁至 sd-data.js；本文件只保留旧 require 路径契约。
 * 浏览器：play.html 在 data.js 之前加载 sd-data.js，其顶层 var data 即 window.data；
 *         本 shim 把 window.data 明确指向同一对象，不复制任何数据（禁止双输出）。
 * Node  ：module.exports = require("./sd-data.js") 为字面量静态 require，
 *         平台回放加载器（common/replay.js 正则递归）靠它抓到真身依赖。
 */
;(function (root) {
	var d
	if (typeof module !== "undefined" && module.exports) {
		d = require("./sd-data.js")
		module.exports = d
	} else {
		d = root.data
	}
	if (typeof window !== "undefined" && d) window.data = d
})(typeof globalThis !== "undefined" ? globalThis : this)
