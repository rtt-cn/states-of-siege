/* 薄别名 shim —— SD 表格真身已迁至 sd-tables.js；本文件只保留旧 require 路径契约。
 * 浏览器：play.html 在 tables.js 之前加载 sd-tables.js，顶层 var TABLES 即 window.TABLES。
 * Node  ：module.exports = require("./sd-tables.js")（字面量静态 require，回放可递归抓到）。
 */
;(function (root) {
	var t
	if (typeof module !== "undefined" && module.exports) {
		t = require("./sd-tables.js")
		module.exports = t
	} else {
		t = root.TABLES
	}
	if (typeof window !== "undefined" && t) window.TABLES = t
})(typeof globalThis !== "undefined" ? globalThis : this)
