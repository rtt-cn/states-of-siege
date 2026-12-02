/* 自动生成，请勿手改 —— 由 奥斯曼的日落/_work/tools/build_os_data.py 生成。
 * 真源：cards_data.json / board_coords.json / 04 / 02 / 01；待核项见 NOTES。
 * UMD：Node（规则引擎 / 回放 / 冒烟）走 module.exports，浏览器挂 window.OS_DATA。 */
;(function (root, factory) {
	if (typeof module !== "undefined" && module.exports) module.exports = factory()
	else root.OS_DATA = factory()
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
return {
 "VERSION": "0.11.0",
 "SCENARIO": {
  "id": "ottoman-sunset",
  "zh": "奥斯曼的日落",
  "en": "Ottoman Sunset: The Great War in the Near East 1914-1918"
 },
 "VERSION_POLICY": {
  "rules": "OS_Rules_2.5_(WEBSITE).pdf（新版）",
  "assets": "TTS Workshop 769785412，存档 2016-09-25（旧版）",
  "baseline": "旧版素材：48 张卡面 + 版图",
  "authority": "规则书 2.5 只作机制裁定依据",
  "onConflict": "逐项登记 NOTES 待核，不擅自统一、不互相覆盖",
  "confirmedBy": "用户 2026-11-10"
 },
 "BOARD": {
  "w": 1660,
  "h": 1057,
  "img": "art/os/board.png",
  "cardBack": "art/os/card-back.png",
  "cover": "art/os/cover.jpg",
  "constantinople": {
   "x": 695,
   "y": 210,
   "conf": "high"
  }
 },
 "MAP": {
  "w": 3300,
  "h": 2551,
  "scale": 1.9879518072289157,
  "offsetY": 224.867469879518
 },
 "ROLE": "土耳其",
 "PHASES": [
  {
   "id": "headline",
   "zh": "头条",
   "en": "Headline",
   "ref": "[4.0].1"
  },
  {
   "id": "event",
   "zh": "事件结算",
   "en": "Event Resolution",
   "ref": "[4.0].2"
  },
  {
   "id": "movement",
   "zh": "军队移动",
   "en": "Army Movement",
   "ref": "[4.0].3"
  },
  {
   "id": "action",
   "zh": "行动",
   "en": "Action",
   "ref": "[4.0].4"
  },
  {
   "id": "kaiserschlacht",
   "zh": "皇帝会战",
   "en": "Kaiserschlacht",
   "ref": "[4.0].5"
  },
  {
   "id": "will",
   "zh": "国家意志",
   "en": "National Will",
   "ref": "[4.0].6"
  }
 ],
 "EPOCHS": [
  "Morning",
  "Mid-Day",
  "Dusk"
 ],
 "EPOCH_COUNT": {
  "Morning": 13,
  "Mid-Day": 21,
  "Dusk": 14
 },
 "FRONTS": [
  {
   "id": "sinai",
   "en": "Sinai",
   "zh": "西奈",
   "zhPending": true,
   "bv": 3,
   "max": 6,
   "initialActive": true,
   "initialPos": 6,
   "unit": "Murray",
   "img": "art/os/units/sinai-murray.png",
   "color": "brown",
   "cellW": 74,
   "cellH": 72,
   "cells": [
    {
     "pos": 0,
     "name": "Constantinople",
     "x": 695,
     "y": 210,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 1,
     "name": "Adana",
     "x": 1094.5,
     "y": 469.5,
     "conf": "high",
     "note": "与 Arab 1 共享格（§8.2）"
    },
    {
     "pos": 2,
     "name": "Damascus",
     "x": 1174,
     "y": 652,
     "conf": "high",
     "note": "与 Arab 2 共享格（§8.2）；2026-11-12 三次实测 + 2026-11-16 H10 采用值 (1174, 652)"
    },
    {
     "pos": 3,
     "name": "Jerusalem",
     "x": 1134,
     "y": 812,
     "conf": "high",
     "note": "2026-11-12 三次实测采用值 (1134, 812)；旧 65x50 口径作废"
    },
    {
     "pos": 4,
     "name": "Gaza-Beersheba",
     "x": 1068,
     "y": 926,
     "conf": "high",
     "note": "2026-11-12 三次实测采用值 (1068, 926)；要塞格 [7.4]；旧 (1020,868) 落在输水管印版上，作废"
    },
    {
     "pos": 5,
     "name": "El-Arish",
     "x": 985,
     "y": 958,
     "conf": "high",
     "note": "2026-11-12 三次实测采用值 (985, 958)；旧 65x50 口径作废"
    },
    {
     "pos": 6,
     "name": "Suez",
     "x": 874,
     "y": 969,
     "conf": "high",
     "note": "2026-11-12 三次实测采用值 (874, 969)；印刷数字 6 已实读（N_suez_fine.png）"
    }
   ],
   "minCenterDist": 89.0,
   "piece": 67.7
  },
  {
   "id": "mesopotamia",
   "en": "Mesopotamia",
   "zh": "美索不达米亚",
   "zhPending": true,
   "bv": 3,
   "max": 5,
   "initialActive": true,
   "initialPos": 5,
   "unit": "Townshend",
   "img": "art/os/units/mesopotamia-townshend.png",
   "color": "blue",
   "cellW": 74,
   "cellH": 72,
   "cells": [
    {
     "pos": 0,
     "name": "Constantinople",
     "x": 695,
     "y": 210,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 1,
     "name": "Mosul",
     "x": 1235,
     "y": 455,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 2,
     "name": "Baghdad",
     "x": 1348,
     "y": 485,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 3,
     "name": "Kut",
     "x": 1480,
     "y": 505,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 4,
     "name": "Ctesiphon",
     "x": 1540,
     "y": 595,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 5,
     "name": "Basra",
     "x": 1572,
     "y": 732,
     "conf": "high",
     "note": "2026-11-11 4x 裁切实读：旧 (1565,728) 落在数字 5 左上，框心偏右下；订正 +7,+4"
    }
   ],
   "minCenterDist": 108.2,
   "piece": 67.7
  },
  {
   "id": "caucasus",
   "en": "Caucasus",
   "zh": "俄高加索军",
   "zhPending": true,
   "bv": 2,
   "max": 5,
   "initialActive": true,
   "initialPos": 5,
   "unit": "Dashkov",
   "img": "art/os/units/caucasus-dashkov.png",
   "color": "red",
   "cellW": 74,
   "cellH": 72,
   "cells": [
    {
     "pos": 0,
     "name": "Constantinople",
     "x": 695,
     "y": 210,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 1,
     "name": "Ankara",
     "x": 1055,
     "y": 285,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 2,
     "name": "Erzurum",
     "x": 1185,
     "y": 285,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 3,
     "name": "Van",
     "x": 1350,
     "y": 280,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 4,
     "name": "Sarikamish",
     "x": 1486,
     "y": 202,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 5,
     "name": "Kars",
     "x": 1563,
     "y": 115,
     "conf": "high",
     "note": ""
    }
   ],
   "minCenterDist": 116.2,
   "piece": 67.7
  },
  {
   "id": "gallipoli",
   "en": "Gallipoli",
   "zh": "加里波利",
   "zhPending": true,
   "bv": 2,
   "max": 4,
   "initialActive": false,
   "initialPos": 4,
   "unit": "Hamilton",
   "img": "art/os/units/gallipoli-hamilton.png",
   "color": "yellow",
   "cellW": 72,
   "cellH": 75,
   "cells": [
    {
     "pos": 0,
     "name": "Constantinople",
     "x": 695,
     "y": 210,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 1,
     "name": "Anafartalar Range",
     "x": 680,
     "y": 440,
     "conf": "high",
     "note": "2026-11-11 印刷框实读订正 (665, 445)→(680, 440)"
    },
    {
     "pos": 2,
     "name": "Chunuk Bair",
     "x": 675,
     "y": 538,
     "conf": "high",
     "note": "2026-11-11 印刷框实读订正 (670, 555)→(675, 538)"
    },
    {
     "pos": 3,
     "name": "ANZAC Cove",
     "x": 645,
     "y": 634,
     "conf": "high",
     "note": "2026-11-11 印刷框实读订正 (635, 665)→(645, 634)"
    },
    {
     "pos": 4,
     "name": "Cape Helles",
     "x": 576,
     "y": 714,
     "conf": "high",
     "note": "2026-11-11 印刷框实读订正 (595, 725)→(576, 714)"
    }
   ],
   "minCenterDist": 98.1,
   "piece": 67.7
  },
  {
   "id": "salonika",
   "en": "Salonika",
   "zh": "萨洛尼卡",
   "zhPending": true,
   "bv": 2,
   "max": 4,
   "initialActive": false,
   "initialPos": 4,
   "unit": "Sarrail",
   "img": "art/os/units/salonika-sarrail.png",
   "color": "red",
   "cellW": 74,
   "cellH": 72,
   "cells": [
    {
     "pos": 0,
     "name": "Constantinople",
     "x": 695,
     "y": 210,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 1,
     "name": "Adrianople",
     "x": 598,
     "y": 173,
     "conf": "high",
     "note": "2026-11-10 细网格精修（S_salonika.png）"
    },
    {
     "pos": 2,
     "name": "Lake Doiran",
     "x": 508,
     "y": 95,
     "conf": "high",
     "note": "2026-11-10 细网格精修"
    },
    {
     "pos": 3,
     "name": "Monastir",
     "x": 382,
     "y": 122,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 4,
     "name": "Salonika",
     "x": 400,
     "y": 268,
     "conf": "high",
     "note": "2026-11-10 细网格精修；2026-11-11 4x 裁切实读估计：旧 (392,282) 偏左下约 8/14px，本次订正 ±6px"
    }
   ],
   "minCenterDist": 119.1,
   "piece": 67.7
  },
  {
   "id": "arab",
   "en": "Arab",
   "zh": "阿拉伯起义",
   "zhPending": true,
   "bv": 2,
   "max": 6,
   "initialActive": false,
   "initialPos": 6,
   "unit": "Faisal Hussein",
   "img": "art/os/units/arab-faisal.png",
   "color": "green",
   "cellW": 74,
   "cellH": 72,
   "cells": [
    {
     "pos": 0,
     "name": "Constantinople",
     "x": 695,
     "y": 210,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 1,
     "name": "Adana",
     "x": 1094.5,
     "y": 469.5,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 2,
     "name": "Damascus",
     "x": 1174,
     "y": 652,
     "conf": "high",
     "note": "2026-11-12 三次实测 + 2026-11-16 H10 采用值：Damascus (1174, 652)、Adana (1094.5, 469.5)，与 Sinai 共享格"
    },
    {
     "pos": 3,
     "name": "Tafilah",
     "x": 1295,
     "y": 794,
     "conf": "high",
     "note": "2026-11-10 细网格精修；[12.1] 侧翼攻击参照格"
    },
    {
     "pos": 4,
     "name": "Aquaba",
     "x": 1358,
     "y": 923,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 5,
     "name": "Hejaz Railroad",
     "x": 1486,
     "y": 914,
     "conf": "high",
     "note": ""
    },
    {
     "pos": 6,
     "name": "Jidda",
     "x": 1611,
     "y": 950,
     "conf": "high",
     "note": ""
    }
   ],
   "minCenterDist": 128.3,
   "piece": 67.7
  }
 ],
 "CARDS": [
  {
   "no": 1,
   "title": "Intelligence Bureau of the East",
   "zh_name": "东方情报局",
   "epoch": "Morning",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "mesopotamia"
   ],
   "retreat": [],
   "effect": "Place the Intelligence Bureau of the East marker in the 'Turkey' box on its display.",
   "special": "",
   "effect_zh": "将「东方情报局」标记放到其显示板的「Turkey」框中。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Nachrichtenstelle für den Orient, headed by Max von Oppenheim, fomented unrest in India/Egypt/Persia/Afghanistan.",
   "flavor_zh": "东方情报局（Nachrichtenstelle für den Orient），由马克斯·冯·奥本海姆领导，在印度、埃及、波斯、阿富汗煽动动乱。",
   "flavor_full_zh": "东方情报局（Nachrichtenstelle für den Orient）在战争爆发时设立，旨在煽动针对英帝国的民族骚乱。该机构由考古学家马克斯·冯·奥本海姆男爵领导，向印度和埃及派遣特工以激起动乱，并参与了对波斯和阿富汗的颠覆行动。",
   "img": "art/os/cards/01.jpg",
   "op": "intel_bureau",
   "opArg": {}
  },
  {
   "no": 2,
   "title": "Goeben Dominates Black Sea",
   "zh_name": "「戈本」号纵横黑海",
   "epoch": "Morning",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "sinai"
   ],
   "retreat": [
    "salonika",
    "caucasus"
   ],
   "effect": "(Advance side) Offensives allowed on Advance fronts; (Retreat side) offensives on Retreat fronts.",
   "special": "Card has both an Advance (blue) and Retreat (red) side.",
   "effect_zh": "（推进面）可对「推进」战线发动攻势；（后退面）可对「后退」战线发动攻势。",
   "special_zh": "卡面同时印有推进（蓝）与后退（红）两面。",
   "effect_zh_src": "ai",
   "flavor": "SMS Goeben sailed to Constantinople, became Yavuz; shelled Sevastopol 29 Oct 1914 before Turkey entered the war.",
   "flavor_zh": "戈本号（SMS Goeben）驶往君士坦丁堡，更名雅武兹号；在土耳其参战前的 1914 年 10 月 29 日炮击塞瓦斯托波尔。",
   "flavor_full_zh": "戈本号原为德国战列巡洋舰。战争爆发时在地中海被协约国舰队围堵，戈本号驶入君士坦丁堡，保留德国船员但改名雅武兹号。1914 年 10 月 29 日，雅武兹号开始炮击俄国的塞瓦斯托波尔港，尽管此时土耳其尚未参战。",
   "img": "art/os/cards/02.jpg",
   "op": "none",
   "opArg": {}
  },
  {
   "no": 3,
   "title": "Jihad Declared",
   "zh_name": "宣布圣战",
   "epoch": "Morning",
   "actions": 3,
   "actionsRaw": "3 Actions +1 to all Offensives",
   "adv": [
    "caucasus",
    "mesopotamia",
    "sinai"
   ],
   "retreat": [],
   "effect": "Shuffle the Mid-Day cards into the deck.",
   "special": "",
   "effect_zh": "将 Mid-Day 卡洗入抽牌堆。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "14 Nov 1914 Sheikh-ul-Islam declared Jihad; Emir Hussein of Mecca refused to endorse it.",
   "flavor_zh": "1914 年 11 月 14 日，伊斯兰最高教法官（Sheikh-ul-Islam）宣布圣战；麦加的侯赛因埃米尔拒绝背书。",
   "flavor_full_zh": "1914 年 11 月 14 日，苏丹代表宗教领袖谢赫-伊斯兰宣布圣战（holy war），敦促所有穆斯林——包括协约国治下的穆斯林——拿起武器。这一号召在英国统治的穆斯林地区收效有限。麦加埃米尔侯赛因·本·阿里拒绝为圣战背书，称其与一场侵略性战争不相容。",
   "img": "art/os/cards/03.jpg",
   "op": "shuffle_midday",
   "opArg": {
    "drmAll": 1
   }
  },
  {
   "no": 4,
   "title": "Enver To The Front",
   "zh_name": "恩维尔亲赴前线",
   "epoch": "Morning",
   "actions": 2,
   "actionsRaw": "2 Actions (both vs Caucasus)",
   "adv": [
    "caucasus",
    "sinai"
   ],
   "retreat": [],
   "effect": "Both of these Actions must be used in Offensives against Caucasus.",
   "special": "",
   "effect_zh": "本卡的 2 个行动都必须用于对高加索战线的攻势。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Enver Pasha commanded the Caucasus invasion Dec 1914; rout at Sarikamish, 50,000 casualties.",
   "flavor_zh": "恩维尔帕夏于 1914 年 12 月指挥高加索入侵；在萨勒卡默什遭惨败，伤亡五万。",
   "flavor_full_zh": "恩维尔帕夏是通过「统一与进步委员会」（CUP）掌权的「青年土耳其党人」之一。他坚持亲自指挥，在 1914 年 12 月严冬时节率军入侵高加索山区。结果奥斯曼军队在萨勒卡默什战役中惨败，伤亡超过五万人。",
   "img": "art/os/cards/04.jpg",
   "op": "none",
   "opArg": {}
  },
  {
   "no": 5,
   "title": "Ghadar Conspiracy",
   "zh_name": "加达尔党密谋",
   "epoch": "Morning",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "gallipoli",
    "caucasus"
   ],
   "retreat": [],
   "effect": "Coup in India.",
   "special": "",
   "effect_zh": "印度政变。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "German-backed Ghadar plot for an Indian troop mutiny Feb 1915; infiltrated by British intelligence.",
   "flavor_zh": "德国支持的加达尔密谋（Ghadar），意图在 1915 年 2 月煽动印度军队哗变；被英国情报部门渗透。",
   "flavor_full_zh": "战争初期，德国人试图在英国印度煽动革命。他们与该国的激进民族主义者、北美的加达尔党以及德国的印度独立委员会合作，策划了 1915 年 2 月印度军队大规模哗变。由于英国情报部门已成功渗透该计划，起义彻底失败。",
   "img": "art/os/cards/05.jpg",
   "op": "coup",
   "opArg": {
    "coup": "India",
    "bv": 5
   }
  },
  {
   "no": 6,
   "title": "Wassmuss in Persia",
   "zh_name": "瓦斯穆斯在波斯",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "caucasus",
    "gallipoli"
   ],
   "retreat": [],
   "effect": "Coup in Persia.",
   "special": "",
   "effect_zh": "波斯政变。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Wilhelm Wassmuss tried to bring Iran into the Central Powers Feb 1915; lost the German code book.",
   "flavor_zh": "威廉·瓦斯穆萨（Wilhelm Wassmuss）于 1915 年 2 月试图将伊朗拉入同盟国；弄丢了德国密码本。",
   "flavor_full_zh": "1915 年 2 月，威廉·瓦斯穆斯被派往伊朗，试图诱使伊朗与同盟国结盟。这一行动起初显出希望，最终却彻底失败。瓦斯穆斯虽成功煽动了一些南方部落起义，却也弄丢了德国密码本，落入英国人之手。",
   "img": "art/os/cards/06.jpg",
   "op": "coup",
   "opArg": {
    "coup": "Persia",
    "bv": 5
   }
  },
  {
   "no": 7,
   "title": "Turkish Mining",
   "zh_name": "奥斯曼布雷",
   "epoch": "Morning",
   "actions": 2,
   "actionsRaw": "2 Actions +1 to all Offensives vs Mesopotamia",
   "adv": [
    "arab",
    "caucasus"
   ],
   "retreat": [],
   "effect": "You may immediately place one Minefield marker for free, if available.",
   "special": "",
   "effect_zh": "若还有可用雷区，立即免费放置 1 枚雷区标记。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Nusret laid a mine line in Eren Köy Bay night of 8 Mar 1915 — the mines that crippled the Allied fleet.",
   "flavor_zh": "努斯雷特号于 1915 年 3 月 8 日夜在埃伦柯伊湾布设雷线——正是这些水雷重创了协约国舰队。",
   "flavor_full_zh": "1914 年 11 月英国海军炮击Sedülbahir后，土耳其人开始加固脆弱的「海峡」以防舰队行动。海峡防御的基础是一系列共 10 处雷区，布设水雷总数 370 枚。协约国方面不知，1915 年 3 月 8 日夜，土耳其布雷舰努斯雷特号在埃伦柯伊湾布下了一道雷线。",
   "img": "art/os/cards/07.jpg",
   "op": "free_minefield",
   "opArg": {
    "drm": {
     "mesopotamia": 1
    }
   }
  },
  {
   "no": 8,
   "title": "Forcing the Narrows",
   "zh_name": "强闯海峡",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "caucasus"
   ],
   "retreat": [],
   "effect": "Resolve the Forcing the Narrows campaign (see rules 6.4).",
   "special": "",
   "effect_zh": "结算「强闯海峡」战役（见规则 6.4）。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "18 Mar 1915 Allied fleet entered the Narrows; well-placed mines forced retirement.",
   "flavor_zh": "1915 年 3 月 18 日，协约国舰队驶入海峡；布置得当的水雷迫使其撤退。",
   "flavor_full_zh": "加里波利战役最初设想为一场纯海军行动：舰队突破博斯普鲁斯海峡防御，攻占君士坦丁堡。1915 年 3 月 18 日，一支协约国舰队驶入「海峡」，试图从海上夺取土耳其首都。由于水雷布设得当，舰队损失惨重，被迫撤退。",
   "img": "art/os/cards/08.jpg",
   "op": "forcing_narrows",
   "opArg": {}
  },
  {
   "no": 9,
   "title": "Armenian Volunteer Units",
   "zh_name": "亚美尼亚志愿部队",
   "epoch": "Morning",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "caucasus",
    "sinai"
   ],
   "retreat": [],
   "effect": "(Standard Advance: offensives on fronts.)",
   "special": "",
   "effect_zh": "（标准推进：对战线发动攻势。）",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Armenian volunteers served in Russian/British armies; harsh treatment fed the later genocide.",
   "flavor_zh": "亚美尼亚志愿者在俄军、英军中服役；此前的严酷对待埋下了后来种族灭绝的伏笔。",
   "flavor_full_zh": "亚美尼亚志愿部队在一战期间效力于俄国和英国军队。这些部队的来源不一，既有逃离奥斯曼统治的亚美尼亚人，也有生活在沙俄控制区的亚美尼亚人。帝国境内对亚美尼亚人的严酷对待，促使许多人奋起抵抗，这后来被当作随后种族灭绝的借口。",
   "img": "art/os/cards/09.jpg",
   "op": "none",
   "opArg": {}
  },
  {
   "no": 10,
   "title": "Second Battle of Ypres",
   "zh_name": "第二次伊普尔战役",
   "epoch": "Morning",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "caucasus",
    "sinai"
   ],
   "retreat": [],
   "effect": "Conduct this Western Front Battle.",
   "special": "Theater battle: Western Front.",
   "effect_zh": "进行这场西线离屏战斗。",
   "special_zh": "离屏战斗：西线。",
   "effect_zh_src": "ai",
   "flavor": "Apr 1915 — first major use of poison gas.",
   "flavor_zh": "1915 年 4 月——毒气首次大规模使用。",
   "flavor_full_zh": "1914 年 11 月，德军与法军、英军在比利时小镇伊普尔交战。1915 年 4 月，德军发动攻势，夺回该城东侧的高地。这场战役以毒气的首次大规模使用为标志。1917 年第三次伊普尔战役（又称帕斯尚尔战役）中，各方军队伤亡达五十万。",
   "img": "art/os/cards/10.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Western",
    "name": "Second Battle of Ypres",
    "bv": 4,
    "img": "art/os/units/marker-second-ypres.png"
   }
  },
  {
   "no": 11,
   "title": "Gallipoli Landings",
   "zh_name": "加里波利登陆",
   "epoch": "Morning",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "caucasus"
   ],
   "retreat": [],
   "effect": "Place the Hamilton (2) Gallipoli unit on its 4 space, and the Destroyed Seddulbahir Gun Emplacement marker in The Narrows.",
   "special": "",
   "effect_zh": "将汉密尔顿（BV2）加里波利算子放到其轨道第 4 格，并将 Seddulbahir 炮台「已摧毁」标记放入海峡区。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "25 Apr 1915 landings; incompetence and Turkish defense bogged down the campaign.",
   "flavor_zh": "1915 年 4 月 25 日登陆；指挥无能加之土耳其的防御使战役陷入泥潭。",
   "flavor_full_zh": "为打破战争僵局、迅速将奥斯曼帝国踢出战争，年轻的英国海军大臣温斯顿·丘吉尔构想了对加里波利半岛的突袭。1915 年 4 月 25 日登陆开始，但由于指挥无能加上土耳其守军坚决抵抗，战役陷入数月泥潭。",
   "img": "art/os/cards/11.jpg",
   "op": "gallipoli_landings",
   "opArg": {}
  },
  {
   "no": 12,
   "title": "Gorlice-Tarnow",
   "zh_name": "戈尔利采-塔尔努夫攻势",
   "epoch": "Morning",
   "actions": 3,
   "actionsRaw": "3 Actions",
   "adv": [
    "caucasus",
    "sinai"
   ],
   "retreat": [],
   "effect": "Conduct this Eastern Theater Battle.",
   "special": "Theater battle: Eastern.",
   "effect_zh": "进行这场东线离屏战斗。",
   "special_zh": "离屏战斗：东线。",
   "effect_zh_src": "ai",
   "flavor": "May 1915 Austro-German offensive; ~140,000 Russian prisoners.",
   "flavor_zh": "1915 年 5 月奥德攻势；约 14 万俄军被俘。",
   "flavor_full_zh": "1915 年 5 月，奥德联军对俄发动进攻，试图收复加利西亚失地。同盟国的突破导致俄国控制区大片丧失，约十四万俄军被俘。",
   "img": "art/os/cards/12.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Eastern",
    "name": "Gorlice-Tarnow",
    "bv": 2,
    "img": "art/os/units/battle-gorlice.png"
   }
  },
  {
   "no": 13,
   "title": "Italy Joins the War",
   "zh_name": "意大利参战",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "salonika"
   ],
   "retreat": [],
   "effect": "Conduct this Eastern Theater Battle.",
   "special": "Theater battle: Eastern.",
   "effect_zh": "进行这场东线离屏战斗。",
   "special_zh": "离屏战斗：东线。",
   "effect_zh_src": "ai",
   "flavor": "23 May 1915 Italy entered vs former allies; First Isonzo a failure.",
   "flavor_zh": "1915 年 5 月 23 日意大利倒戈参战；第一次伊松佐战役失败。",
   "flavor_full_zh": "1915 年 5 月 23 日，意大利受协约国承诺诱惑，倒戈对昔日盟友参战。不久之后直至当年秋季，准备不足的意大利人发动了第一次伊松佐战役，企图夺取戈里齐亚。尽管意军兵力超过奥军两倍，攻势仍彻底失败，反而激发了奥军的进攻斗志。",
   "img": "art/os/cards/13.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Eastern",
    "name": "Italy Joins",
    "bv": 3,
    "img": "art/os/units/battle-italy.png"
   }
  },
  {
   "no": 14,
   "title": "German U-boats in the Mediterranean",
   "zh_name": "德国 U 艇进驻地中海",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions (+1 vs Gallipoli / +2 vs Salonika)",
   "adv": [
    "caucasus",
    "sinai"
   ],
   "retreat": [],
   "effect": "Place the U-boats marker in The Narrows area. If Forcing the Narrows (card #8) has not yet occurred, that Event does not take place.",
   "special": "",
   "effect_zh": "将 U-boats 标记放入海峡区。若「强闯海峡」（卡 #8）尚未发生，则该事件不再发生。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "U-21 under Hersing sank HMS Triumph 25 May 1915.",
   "flavor_zh": "赫辛指挥的 U-21 于 1915 年 5 月 25 日击沉英国战列舰胜利号（HMS Triumph）。",
   "flavor_full_zh": "1915 年 4 月 25 日，与加里波利登陆同一天，德国政府派出了由奥托·赫辛海军上尉指挥的 U-21 潜艇。在通过直布罗陀海峡并停靠奥地利的卡塔罗港后，该潜艇在地中海展开行动。5 月 25 日，U-21 击沉英国战列舰胜利号（HMS Triumph）。",
   "img": "art/os/cards/14.jpg",
   "op": "uboats",
   "opArg": {
    "drm": {
     "gallipoli": 1,
     "salonika": 2
    }
   }
  },
  {
   "no": 15,
   "title": "Armenian Massacres",
   "zh_name": "亚美尼亚大屠杀",
   "epoch": "Mid-Day",
   "actions": 3,
   "actionsRaw": "3 Actions",
   "adv": [
    "gallipoli",
    "salonika",
    "sinai"
   ],
   "retreat": [],
   "effect": "(Standard Advance: offensives on fronts.) No offensives vs Caucasus this turn.",
   "special": "No offensives vs Caucasus this turn.",
   "effect_zh": "（标准推进：对战线发动攻势。）本回合不可对高加索发动攻势。",
   "special_zh": "本回合不可对高加索发动攻势。",
   "effect_zh_src": "ai",
   "flavor": "24 Apr 1915 arrests of Armenian leaders began the systematic extermination / death marches.",
   "flavor_zh": "1915 年 4 月 24 日逮捕亚美尼亚领袖，开启了有组织的灭绝与死亡行军。",
   "flavor_full_zh": "1915 年 4 月 24 日夜，土耳其政府在君士坦丁堡逮捕了 200 名亚美尼亚社群领袖。此后，他们开始实施大规模、有系统的灭绝计划，起初以驱逐为名，实则包含大规模处决和送往叙利亚沙漠的死亡行军——这是二十世纪的第一场种族灭绝。",
   "img": "art/os/cards/15.jpg",
   "op": "none",
   "opArg": {
    "no_offensive": [
     "caucasus"
    ]
   }
  },
  {
   "no": 16,
   "title": "Suvla Landing",
   "zh_name": "苏夫拉登陆",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "caucasus",
    "gallipoli",
    "sinai"
   ],
   "retreat": [],
   "effect": "If it is on the map, flip the Gallipoli unit to its Gallipoli Post Suvla (3) side.",
   "special": "",
   "effect_zh": "若加里波利单位在盘上，翻到「加里波利·苏夫拉后」（BV3）面。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Aug 1915 Suvla Bay landing; Stopford's delay doomed the breakout.",
   "flavor_zh": "1915 年 8 月苏夫拉湾登陆；斯托普福德的迟疑断送了突围。",
   "flavor_full_zh": "决心为加里波利攻势注入新活力，1915 年 8 月英军在苏夫拉湾增派部队。弗雷德里克·斯托普福德爵士被选来指挥登陆，却因迟迟不推进、非要等火炮上岸而断送了这次行动。这种迟缓导致在安扎克湾的突围尝试失败。",
   "img": "art/os/cards/16.jpg",
   "op": "flip_gallipoli_suvla",
   "opArg": {}
  },
  {
   "no": 17,
   "title": "Grand Duke Nicholas Takes Control",
   "zh_name": "尼古拉大公接管指挥",
   "epoch": "Morning",
   "actions": 3,
   "actionsRaw": "3 Actions",
   "adv": [
    "mesopotamia",
    "gallipoli",
    "salonika"
   ],
   "retreat": [],
   "effect": "If it is on the map, replace the Caucasus Front with its Grand Duke Nicholas unit (showing the same flag it currently shows).",
   "special": "",
   "effect_zh": "若高加索战线在盘上，换为尼古拉大公算子（保留当前旗面）。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Sept 1915 Grand Duke Nicholas took Caucasus command; ran affairs until Feb 1918.",
   "flavor_zh": "1915 年 9 月尼古拉大公接管高加索指挥；执掌军务至 1918 年 2 月。",
   "flavor_full_zh": "1915 年 9 月，尼古拉大公是沙皇尼古拉一世的孙子，此前已被免去东线总司令一职，此时接管了高加索战事的指挥。虽然其能干的部下尤登尼奇名义上负责，战略事务实际由大公决断，直至 1918 年 2 月临时政府接管俄国。",
   "img": "art/os/cards/17.jpg",
   "op": "replace_caucasus",
   "opArg": {
    "unit": "Nicholas",
    "bv": 3,
    "img": "art/os/units/caucasus-nicholas.png"
   }
  },
  {
   "no": 18,
   "title": "Bulgaria Joins the Central Powers",
   "zh_name": "保加利亚加入同盟国",
   "epoch": "Morning",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "mesopotamia",
    "sinai"
   ],
   "retreat": [],
   "effect": "(Standard Advance: offensives on fronts.)",
   "special": "",
   "effect_zh": "（标准推进：对战线发动攻势。）",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Oct 1915 Bulgaria joined the Central Powers; broke through on Salonika Front Sept 1918.",
   "flavor_zh": "1915 年 10 月保加利亚加入同盟国；1918 年 9 月在萨洛尼卡战线突破。",
   "flavor_full_zh": "保加利亚于 1915 年 10 月代表同盟国参战，受德国恢复其旧边界的承诺诱惑。尽管保军对塞尔维亚和罗马尼亚连战连捷并占领了马其顿大部，这场战争却因经济困顿以及与东正教基督徒同穆斯林并肩作战的抵触而迅速不得人心。1918 年 9 月协约国在萨洛尼卡战线突破后，保加利亚求和。",
   "img": "art/os/cards/18.jpg",
   "op": "none",
   "opArg": {}
  },
  {
   "no": 19,
   "title": "Senussi Revolt",
   "zh_name": "塞努西起义",
   "epoch": "Morning",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "mesopotamia",
    "gallipoli"
   ],
   "retreat": [
    "sinai"
   ],
   "effect": "(Advance side) offensives on Advance fronts; (Retreat side) offensive on Retreat front.",
   "special": "Card has Advance (blue) and Retreat (red) sides.",
   "effect_zh": "（推进面）对「推进」战线发动攻势；（后退面）对「后退」战线发动一次攻势。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Nov 1915 Senussi attacked British in Egypt; expelled by Feb 1917.",
   "flavor_zh": "1915 年 11 月塞努西派在埃及攻击英军；1917 年 2 月被驱逐。",
   "flavor_full_zh": "1915 年 11 月，利比亚一个宗教部落教派的领袖艾哈迈德·谢里夫·塞努西受怂恿进攻埃及的英军。在占领数个绿洲后，英军获得南非常规部队支援，于 1917 年 2 月将塞努西派永久逐出埃及。",
   "img": "art/os/cards/19.jpg",
   "op": "none",
   "opArg": {}
  },
  {
   "no": 20,
   "title": "Landings at Salonika",
   "zh_name": "萨洛尼卡登陆",
   "epoch": "Mid-Day",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "caucasus"
   ],
   "retreat": [],
   "effect": "Place the Sarrail (2) Salonika unit on the 4 space of its track.",
   "special": "",
   "effect_zh": "将萨拉伊（BV2）萨洛尼卡算子放到其轨道第 4 格。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Oct 1915 Allied landing at Salonika to forestall Serbia's conquest; stayed active to war's end.",
   "flavor_zh": "1915 年 10 月协约国在萨洛尼卡登陆以阻止塞尔维亚被征服；该战线一直活跃到战争结束。",
   "flavor_full_zh": "1915 年 10 月，协约国在希腊北部的萨洛尼卡登陆，试图阻止塞尔维亚被征服。这条新战线虽未达成该目标，却在战争余下时间里始终活跃。起初局面极为尴尬：希腊国王康斯坦丁亲德，而首相韦尼泽洛斯亲英。",
   "img": "art/os/cards/20.jpg",
   "op": "place_salonika",
   "opArg": {}
  },
  {
   "no": 21,
   "title": "Central Powers Meddling in Afghanistan",
   "zh_name": "同盟国染指阿富汗",
   "epoch": "Mid-Day",
   "actions": 3,
   "actionsRaw": "3 Actions",
   "adv": [
    "caucasus",
    "mesopotamia",
    "sinai"
   ],
   "retreat": [],
   "effect": "Coup in Afghanistan.",
   "special": "",
   "effect_zh": "阿富汗政变。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Niedermayer-Hentig expedition met Emir Habibullah Oct 1915; he did not keep commitments.",
   "flavor_zh": "尼德迈尔-亨蒂希使团于 1915 年 10 月会见了哈比布拉埃米尔；后者并未履行承诺。",
   "flavor_full_zh": "德国人投入大量资源试图诱使阿富汗参战。1915 年 10 月，尼德迈尔—亨蒂希使团设法绕过英国设下的东波斯封锁线，会见了埃米尔哈比布拉汗。会晤最初达成了一份阿富汗—德国友好条约草案，但这位摇摆不定的埃米尔并未履行承诺。",
   "img": "art/os/cards/21.jpg",
   "op": "coup",
   "opArg": {
    "coup": "Afghanistan",
    "bv": 5
   }
  },
  {
   "no": 22,
   "title": "Fortification of Gaza/Beersheba Line",
   "zh_name": "加沙-贝尔谢巴防线筑垒",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions (may forfeit to place marker)",
   "adv": [
    "arab",
    "mesopotamia",
    "salonika"
   ],
   "retreat": [],
   "effect": "You may immediately forfeit this card's 2 Actions to place the Fortification Gaza/Beersheba Line marker in the 4 space of the Sinai Front track if that space is Turkish controlled.",
   "special": "Optional forfeit of 2 Actions to place Fortification marker.",
   "effect_zh": "可立即放弃本卡的 2 个行动；若西奈战线第 4 格由土耳其控制，则在该格放置「加沙-贝尔谢巴防线」要塞标记。",
   "special_zh": "可选择放弃 2 行动放置要塞标记。",
   "effect_zh_src": "ai",
   "flavor": "The Gaza–Beersheba line held through 1917; broken at Beersheba 31 Oct 1917 by Allenby.",
   "flavor_zh": "加沙—贝尔谢巴防线坚守至 1917 年；1917 年 10 月 31 日由艾伦比在贝尔谢巴突破。",
   "flavor_full_zh": "为防止加沙要塞被侧翼包抄，奥斯曼军构筑了一条从海岸向内陆延伸至贝尔谢巴（30 英里）的防线。整个 1917 年英军都无法突破。最终在 1917 年 10 月 31 日的贝尔谢巴战役中，艾伦比将军突破防线，继而攻占加沙。",
   "img": "art/os/cards/22.jpg",
   "op": "fortification_choice",
   "opArg": {}
  },
  {
   "no": 23,
   "title": "Sinai Pipeline",
   "zh_name": "西奈输水管线",
   "epoch": "Mid-Day",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "gallipoli",
    "salonika"
   ],
   "retreat": [],
   "effect": "Shuffle the Dusk cards into the deck. Place the Feisal Hussein (2) Arab unit on the 6 space of its track, if not yet in play. Place the Pipeline Complete marker in its Sinai holding box.",
   "special": "KEY card: shuffles Dusk deck in; introduces Feisal Hussein Arab unit.",
   "effect_zh": "将 Dusk 卡洗入抽牌堆。若费萨尔（BV2）阿拉伯单位尚未入场，将其放到轨道第 6 格。将「输油管建成」标记放入其西奈存放框。",
   "special_zh": "关键卡：洗入 Dusk 牌堆；引入费萨尔阿拉伯单位。",
   "effect_zh_src": "ai",
   "flavor": "1916 British built a rail/water pipeline into Palestine; took Rafah 8 Jan 1917.",
   "flavor_zh": "1916 年英军在巴勒斯坦修建铁路与输水管线；1917 年 1 月 8 日攻取拉法。",
   "flavor_full_zh": "英国进入西奈的行动一直受运输与补给困难掣肘。1916 年英方为便利向巴勒斯坦推进，修建铁路和输水管线。在年末为攻势囤积补给后，1917 年 1 月 8 日英军攻取了加沙的拉法镇。",
   "img": "art/os/cards/23.jpg",
   "op": "shuffle_dusk",
   "opArg": {
    "also": [
     "place_arab",
     "pipeline"
    ]
   }
  },
  {
   "no": 24,
   "title": "Gallipoli Evacuation",
   "zh_name": "加里波利撤离",
   "epoch": "Dusk",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "mesopotamia",
    "sinai"
   ],
   "retreat": [],
   "effect": "Remove the Gallipoli unit if in play. If it is in play, flip the Salonika unit to its D'Esperey (3) side.",
   "special": "",
   "effect_zh": "若加里波利单位在盘上，将其移出游戏；若在盘上，将萨洛尼卡单位翻到德斯佩雷（BV3）面。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "After Aug offensive failed, Monro evacuated the peninsula.",
   "flavor_zh": "八月攻势失败后，蒙罗撤离了半岛。",
   "flavor_full_zh": "八月攻势失败后，公众对加里波利行动的支持枯竭。默多克家族（传媒大亨鲁珀特·默多克之父基思·默多克）一篇尖刻的报告动摇了继续作战的意志。1915 年 10 月，汉密尔顿将军由查尔斯·蒙罗爵士接替，后者承担了撤离半岛这一吃力不讨好的任务。",
   "img": "art/os/cards/24.jpg",
   "op": "gallipoli_evacuation",
   "opArg": {}
  },
  {
   "no": 25,
   "title": "Erzurum Offensive",
   "zh_name": "埃尔祖鲁姆攻势",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "caucasus"
   ],
   "retreat": [],
   "effect": "(Standard Advance: offensives on fronts.) No Offensives vs Caucasus.",
   "special": "No offensives vs Caucasus.",
   "effect_zh": "（标准推进：对战线发动攻势。）不可对高加索发动攻势。",
   "special_zh": "不可对高加索发动攻势。",
   "effect_zh_src": "ai",
   "flavor": "Jan 1916 Yudenich took the Erzurum fortress in winter.",
   "flavor_zh": "1916 年 1 月尤登尼奇在严冬中攻取埃尔祖鲁姆要塞。",
   "flavor_full_zh": "1916 年 1 月初，尤登尼奇将军指挥的俄军向埃尔祖鲁姆要塞发动进攻。守军没有料到会在严冬条件下遭到如此攻势。至 2 月，该城被攻陷。",
   "img": "art/os/cards/25.jpg",
   "op": "none",
   "opArg": {
    "no_offensive": [
     "caucasus"
    ]
   }
  },
  {
   "no": 26,
   "title": "Verdun",
   "zh_name": "凡尔登战役",
   "epoch": "Mid-Day",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "caucasus",
    "mesopotamia"
   ],
   "retreat": [],
   "effect": "Conduct this Western Theater Battle.",
   "special": "Theater battle: Western.",
   "effect_zh": "进行这场西线离屏战斗。",
   "special_zh": "离屏战斗：西线。",
   "effect_zh_src": "ai",
   "flavor": "21 Feb 1916 — 1,000,000 shells; first flamethrowers.",
   "flavor_zh": "1916 年 2 月 21 日——百万发炮弹倾泻；火焰喷射器首次登场。",
   "flavor_full_zh": "1916 年 2 月，德军统帅埃里希·冯·法尔肯海恩在西线发动大规模攻势，目标是夺取历史名城凡尔登并「放干法国人的血」。2 月 21 日德军以 10 小时炮击开始，倾泻超过一百万发炮弹。战役中还首次使用了火焰喷射器。",
   "img": "art/os/cards/26.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Western",
    "name": "Verdun",
    "bv": 4,
    "img": "art/os/units/battle-verdun.png"
   }
  },
  {
   "no": 27,
   "title": "Mesopotamian Siege",
   "zh_name": "美索不达米亚围城战",
   "epoch": "Mid-Day",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "caucasus",
    "salonika"
   ],
   "retreat": [],
   "effect": "Flip the Mesopotamia unit to its Maude (4) side and place it in Basra (space 5). Receive The Siege of Kut Victory marker.",
   "special": "",
   "effect_zh": "将美索不达米亚单位翻到莫德（BV4）面并放到巴士拉（第 5 格）。获得「库特之围胜利」标记。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Kut siege from 7 Dec 1915; relief failed; Townsend surrendered.",
   "flavor_zh": "库特之围始于 1915 年 12 月 7 日；解围失败，汤森德投降。",
   "flavor_full_zh": "泰西封战役后，英军退守库特。至 1915 年 12 月 7 日，土耳其军队开始围城。因补给告急，英军仓促组织解围远征却未能突破。在 T.E. 劳伦斯（「阿拉伯的劳伦斯」）试图贿赂土耳其围城者失败后，汤森德投降。",
   "img": "art/os/cards/27.jpg",
   "op": "mesopotamia_maude",
   "opArg": {}
  },
  {
   "no": 28,
   "title": "Jutland",
   "zh_name": "日德兰海战",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "gallipoli",
    "mesopotamia",
    "salonika"
   ],
   "retreat": [],
   "effect": "Conduct this Naval Theater Battle.",
   "special": "Theater battle: Naval.",
   "effect_zh": "进行这场海军离屏战斗。",
   "special_zh": "离屏战斗：海军。",
   "effect_zh_src": "ai",
   "flavor": "31 May 1916 German fleet engaged the British off Denmark.",
   "flavor_zh": "1916 年 5 月 31 日，德国舰队在丹麦外海与英国交战（日德兰海战）。",
   "flavor_full_zh": "大战前多年，德国的政策是建立并维持一支「风险舰队」以牵制英国海军霸权。该政策的问题在于，为维持威慑，德国人不愿动用舰队。1916 年 5 月 31 日，德军克服这种消极心态，在丹麦外海与英军交战。",
   "img": "art/os/cards/28.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Naval",
    "name": "Jutland",
    "bv": 5,
    "img": "art/os/units/battle-jutland.png"
   }
  },
  {
   "no": 29,
   "title": "Brusilov Offensive",
   "zh_name": "布鲁西洛夫攻势",
   "epoch": "Mid-Day",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "salonika"
   ],
   "retreat": [],
   "effect": "Conduct this Eastern Theater Battle.",
   "special": "Theater battle: Eastern.",
   "effect_zh": "进行这场东线离屏战斗。",
   "special_zh": "离屏战斗：东线。",
   "effect_zh_src": "ai",
   "flavor": "4 Jun 1916 Brusilov broke the Austro-Hungarian army.",
   "flavor_zh": "1916 年 6 月 4 日布鲁西洛夫击溃奥匈军队。",
   "flavor_full_zh": "1916 年 6 月 4 日，摇摇欲坠的俄罗斯帝国在沙皇最优秀的将领阿列克谢·布鲁西洛夫指挥下，于乌克兰对奥匈发动大规模进攻。突击打断了奥匈军队的脊梁，后者仅靠从其他战区调来德军才免于崩溃。这代表了俄军运气的顶点。",
   "img": "art/os/cards/29.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Eastern",
    "name": "Brusilov Offensive",
    "bv": 3,
    "img": "art/os/units/battle-brusilov.png"
   }
  },
  {
   "no": 30,
   "title": "Asia Korps",
   "zh_name": "亚洲军团",
   "epoch": "Mid-Day",
   "actions": 3,
   "actionsRaw": "3 Actions",
   "adv": [
    "mesopotamia"
   ],
   "retreat": [],
   "effect": "(Standard Advance: offensives on fronts.) +1 to all Offensives vs any one front.",
   "special": "+1 to all Offensives vs any one front.",
   "effect_zh": "（标准推进：对战线发动攻势。）对任一战线的所有攻势 +1。",
   "special_zh": "对任一战线的所有攻势 +1。",
   "effect_zh_src": "ai",
   "flavor": "German Pasha I (Mar 1916) and Pasha II (Aug 1917) expeditions to Palestine.",
   "flavor_zh": "德国的帕夏一号（1916 年 3 月）与帕夏二号（1917 年 8 月）远征巴勒斯坦。",
   "flavor_full_zh": "塞尔维亚陷落后，德军得以直接向奥斯曼帝国派兵。第一批德国援军（帕夏一号）于 1916 年 3 月派往巴勒斯坦前线，4 月又派出空中力量。1917 年 8 月派出第二批远征军（帕夏二号）。最终大部分德军被歼灭。",
   "img": "art/os/cards/30.jpg",
   "op": "asia_korps",
   "opArg": {}
  },
  {
   "no": 31,
   "title": "The Somme",
   "zh_name": "索姆河战役",
   "epoch": "Mid-Day",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "gallipoli",
    "salonika"
   ],
   "retreat": [],
   "effect": "Conduct this Western Theater Battle.",
   "special": "Theater battle: Western.",
   "effect_zh": "进行这场西线离屏战斗。",
   "special_zh": "离屏战斗：西线。",
   "effect_zh_src": "ai",
   "flavor": "Jul–Nov 1916; 60,000 British casualties on 1 Jul; first tanks.",
   "flavor_zh": "1916 年 7 月至 11 月；7 月 1 日英军伤亡六万；坦克首次投入战场。",
   "flavor_full_zh": "1916 年 7 月至 11 月，英法协约国在西线对德军发动大规模进攻，造成巨大生命损失，仅夺回 6 英里德军控制的领土。仅 1916 年 7 月 1 日一天，英军就伤亡六万人。不过这场战役首次使用了坦克。",
   "img": "art/os/cards/31.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Western",
    "name": "The Somme",
    "bv": 3,
    "img": "art/os/units/battle-somme.png"
   }
  },
  {
   "no": 32,
   "title": "Arab Revolt",
   "zh_name": "阿拉伯大起义",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "mesopotamia",
    "sinai"
   ],
   "retreat": [],
   "effect": "Place the Feisal Hussein (2) Arab unit on the 6 space of its track, if not yet in play.",
   "special": "",
   "effect_zh": "若费萨尔（BV2）阿拉伯单位尚未入场，将其放到轨道第 6 格。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "c. Jun 1916 alliance with Sharif Hussein; bogged down by Oct 1916.",
   "flavor_zh": "约 1916 年 6 月与侯赛因谢里夫结盟；到 1916 年 10 月陷入停滞。",
   "flavor_full_zh": "约在 1916 年 6 月 8 日，英法与谢里夫侯赛因大公结盟，以战后主权承诺换取阿拉伯起义。在汉志取得初步胜利后，1916 年 10 月战役陷入停滞，因为联军无法攻占麦地那，也无力左右主要战场。",
   "img": "art/os/cards/32.jpg",
   "op": "place_arab",
   "opArg": {}
  },
  {
   "no": 33,
   "title": "Yudenich Named Commander-in-Chief",
   "zh_name": "尤登尼奇出任总司令",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "mesopotamia"
   ],
   "retreat": [],
   "effect": "If in play, replace the Caucasus Front with its Yudenich unit.",
   "special": "",
   "effect_zh": "若在盘上，将高加索战线换为尤登尼奇算子。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Official C-in-C May 1917; dismissed for insubordination; later Russian Civil War figure.",
   "flavor_zh": "1917 年 5 月正式出任总司令；因抗命被解职；后为俄国内战中的重要人物。",
   "flavor_full_zh": "尽管尼古拉大公放手让尤登尼奇将军指挥高加索战役，1917 年 2 月革命后，尤登尼奇还是被正式任命为总司令。到 1917 年 5 月，他因抗命被解职。后来他在随后的俄国内战中成为重要人物。",
   "img": "art/os/cards/33.jpg",
   "op": "replace_caucasus",
   "opArg": {
    "unit": "Yudenich",
    "bv": 4,
    "img": "art/os/units/caucasus-yudenich.png"
   }
  },
  {
   "no": 34,
   "title": "Yildirim (Thunderbolt)",
   "zh_name": "「闪电」军团（Yildirim）",
   "epoch": "Mid-Day",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "caucasus",
    "salonika"
   ],
   "retreat": [],
   "effect": "Place the three Yildirim markers in their Holding Box. They are now available for use.",
   "special": "",
   "effect_zh": "将 3 枚 Yildirim 标记放入其存放框；此后可以使用。",
   "special_zh": "3 枚 Yildirim 标记入场。",
   "effect_zh_src": "ai",
   "flavor": "11 Mar 1917 Army Group Yildirim formed after Baghdad fell; later under Liman von Sanders.",
   "flavor_zh": "1917 年 3 月 11 日巴格达陷落后组建雷霆集团军群（Yildirim）；后由利曼·冯·桑德斯指挥。",
   "flavor_full_zh": "1917 年 3 月 11 日巴格达陷落后，奥斯曼军队组建了一支名为「雷霆」（Yildirim）的集团军群以收复该城。在巴勒斯坦遭遇挫折后，该部队被调去加强当地防御。最初由德国将领埃里希·冯·法尔肯海恩指挥，因其不受欢迎的撤退立场，后被利曼·冯·桑德斯将军取代。",
   "img": "art/os/cards/34.jpg",
   "op": "yildirim",
   "opArg": {}
  },
  {
   "no": 35,
   "title": "Provisional Government Takes Charge",
   "zh_name": "临时政府接管俄国",
   "epoch": "Mid-Day",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "gallipoli",
    "salonika",
    "sinai"
   ],
   "retreat": [],
   "effect": "If the Caucasus unit is on the map, retreat it one space. If it is not, return it to Kars (space 5). Either way, flip it to its reduced side.",
   "special": "",
   "effect_zh": "若高加索单位在盘上，后退 1 格；若不在盘上，放回卡尔斯（第 5 格）。无论哪种，翻到减面。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "Feb 1917 Revolution installed the Provisional Government under Kerensky.",
   "flavor_zh": "1917 年 2 月革命建立了克伦斯基领导的临时政府。",
   "flavor_full_zh": "二月革命发生于 1917 年 3 月 8—12 日（俄国使用不同历法），导致沙皇政权垮台、临时政府成立，最初由利沃夫公爵领导，到夏季则由年轻律师亚历山大·克伦斯基领导。临时政府选择履行俄国对协约国的义务。",
   "img": "art/os/cards/35.jpg",
   "op": "provisional_gov",
   "opArg": {}
  },
  {
   "no": 36,
   "title": "Sandstorms",
   "zh_name": "沙暴",
   "epoch": "Dusk",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "arab"
   ],
   "retreat": [],
   "effect": "Roll a die: on 1, 2, or 3 the Mesopotamia unit retreats one space; on 4, 5, or 6 the Sinai unit retreats one space. No Offensives vs the affected front this turn.",
   "special": "On die 1-3 Mesopotamia retreats one space; on 4-6 Sinai retreats one space; no offensives vs the affected front this turn. [2026-11-10 卡图实读确认]",
   "effect_zh": "掷 1 骰：1–3 美索不达米亚后退 1 格；4–6 西奈后退 1 格。本回合不可对被影响战线发动攻势。",
   "special_zh": "骰 1–3 美索；4–6 西奈；被影响战线本回合禁攻。",
   "effect_zh_src": "ai",
   "flavor": "Desert sandstorms frustrated British campaigning in the Near East.",
   "flavor_zh": "沙漠沙暴挫败了英军在中东的作战。",
   "flavor_full_zh": "一战近东战场的大部分战斗在沙漠地区进行。因此沙尘暴成为作战中的主要因素，尤其令当地英军倍受挫败。",
   "img": "art/os/cards/36.jpg",
   "op": "sandstorms",
   "opArg": {}
  },
  {
   "no": 37,
   "title": "King Constantine Flees Greece",
   "zh_name": "康斯坦丁国王出走希腊",
   "epoch": "Dusk",
   "actions": 3,
   "actionsRaw": "3 Actions",
   "adv": [
    "caucasus",
    "gallipoli",
    "salonika"
   ],
   "retreat": [],
   "effect": "(Standard Advance: offensives on fronts.) -1 to all Offensives vs Salonika.",
   "special": "-1 to all Offensives vs Salonika.",
   "effect_zh": "（标准推进：对战线发动攻势。）对萨洛尼卡的所有攻势 −1。",
   "special_zh": "对萨洛尼卡的所有攻势 −1。",
   "effect_zh_src": "ai",
   "flavor": "Pro-German King Constantine made uncomfortable by arson, occupation of Salonika, and a coup.",
   "flavor_zh": "亲德的康斯坦丁国王因纵火、萨洛尼卡被占以及一场政变而处境尴尬。",
   "flavor_full_zh": "希腊国王康斯坦丁对德国人颇有好感，而其臣民和首相埃莱夫塞里奥斯·韦尼泽洛斯则倾向协约国、反对土耳其。当纵火者焚烧了他的宫殿、协约国占领了该国第二大城市（萨洛尼卡）并发动政变后，国王及其家族的处境日益尴尬。",
   "img": "art/os/cards/37.jpg",
   "op": "none",
   "opArg": {
    "drm": {
     "salonika": -1
    }
   }
  },
  {
   "no": 38,
   "title": "U-boat Campaign",
   "zh_name": "U 艇破交战",
   "epoch": "Dusk",
   "actions": 3,
   "actionsRaw": "3 Actions",
   "adv": [
    "arab",
    "mesopotamia",
    "sinai"
   ],
   "retreat": [],
   "effect": "Conduct this Naval Theater Battle.",
   "special": "Theater battle: Naval.",
   "effect_zh": "进行这场海军离屏战斗。",
   "special_zh": "离屏战斗：海军。",
   "effect_zh_src": "ai",
   "flavor": "Unrestricted submarine warfare caused US entry into the war.",
   "flavor_zh": "无限制潜艇战导致美国参战。",
   "flavor_full_zh": "由于战争之初英国占据海上优势，同盟国寻求拉平竞争的办法。潜艇战的进步使德国有机会干扰对英补给，以报复封锁的影响。起初卓有成效，但无限制潜艇战政策最终导致美国参战。",
   "img": "art/os/cards/38.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Naval",
    "name": "U-boat Campaign",
    "bv": 4,
    "img": "art/os/units/battle-uboat-campaign.png"
   }
  },
  {
   "no": 39,
   "title": "Allenby Takes the Helm",
   "zh_name": "艾伦比接掌指挥",
   "epoch": "Dusk",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "caucasus"
   ],
   "retreat": [],
   "effect": "Flip the Sinai unit to its Allenby (4) side.",
   "special": "",
   "effect_zh": "将西奈单位翻到艾伦比（BV4）面。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "27 Jun 1917 Allenby took command; took Jerusalem and Damascus.",
   "flavor_zh": "1917 年 6 月 27 日艾伦比接管指挥；攻克耶路撒冷与大马士革。",
   "flavor_full_zh": "1917 年 6 月 27 日，埃德蒙·艾伦比被任命为埃及远征军司令。他频繁巡视前线、把司令部设在舒适的开罗之外，迅速赢得部下尊敬。在加沙第一次战役中突破土耳其防线后，他的军队势不可挡，接连攻占耶路撒冷和大马士革。",
   "img": "art/os/cards/39.jpg",
   "op": "flip_sinai_allenby",
   "opArg": {}
  },
  {
   "no": 40,
   "title": "Lawrence Stirs the Arabs",
   "zh_name": "劳伦斯鼓动阿拉伯人",
   "epoch": "Dusk",
   "actions": 1,
   "actionsRaw": "1 Action",
   "adv": [
    "caucasus"
   ],
   "retreat": [],
   "effect": "If it is on the map, flip the Arab unit to its Lawrence (3) side.",
   "special": "",
   "effect_zh": "若在盘上，将阿拉伯单位翻到劳伦斯（BV3）面。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "1917 Lawrence joined the Arab Revolt; captured Aqaba July 1917.",
   "flavor_zh": "1917 年劳伦斯加入阿拉伯起义；1917 年 7 月攻取亚喀巴。",
   "flavor_full_zh": "T.E. 劳伦斯是一位有丰富奥斯曼帝国游历经验的研究生，1917 年由英国外交部阿拉伯局派往汉志，为陷入困境的阿拉伯起义注入动力。7 月，劳伦斯与其阿拉伯伙伴攻占了红海港口亚喀巴，此后在该地区发挥了重要作用。",
   "img": "art/os/cards/40.jpg",
   "op": "flip_arab_lawrence",
   "opArg": {}
  },
  {
   "no": 41,
   "title": "War Weariness Sets In",
   "zh_name": "战争疲态显现",
   "epoch": "Dusk",
   "actions": 0,
   "actionsRaw": "No Actions Allowed",
   "adv": [],
   "retreat": [],
   "effect": "Place the War Weariness marker in the Off-Map Battles holding boxes area of the map. Roll a die: 1 Advance Sinai; 2 Advance Mesopotamia; 3-4 Advance Arab; 5-6 Advance Gallipoli and Salonika.",
   "special": "Die roll (1-6) determines an automatic Advance on named front(s); no player actions allowed.",
   "effect_zh": "将「战争疲态」标记放入版图的离屏战斗存放框区。掷 1 骰：1 西奈推进；2 美索不达米亚推进；3–4 阿拉伯推进；5–6 加里波利与萨洛尼卡推进。",
   "special_zh": "掷骰决定自动推进的战线；本卡不提供玩家行动。",
   "effect_zh_src": "ai",
   "flavor": "8M killed, 7M permanently disabled, 15M seriously injured of 60M mobilized Europeans.",
   "flavor_zh": "在 6000 万被动员的欧洲人中，800 万阵亡、700 万永久伤残、1500 万重伤。",
   "flavor_full_zh": "战争造成的巨大苦难无疑让同盟国和协约国双方都付出了代价。在 1914—1918 年动员的 6000 万欧洲士兵中，800 万人死亡，700 万人永久残疾，1500 万人重伤。德国损失了现役男性人口的 15.1%，奥匈损失 17.1%。",
   "img": "art/os/cards/41.jpg",
   "op": "war_weariness",
   "opArg": {}
  },
  {
   "no": 42,
   "title": "Hoffman Offensive",
   "zh_name": "霍夫曼攻势",
   "epoch": "Dusk",
   "actions": 3,
   "actionsRaw": "3 Actions",
   "adv": [
    "arab",
    "sinai"
   ],
   "retreat": [],
   "effect": "Conduct this Eastern Theater Battle.",
   "special": "+1 to all Offensives vs Caucasus.",
   "effect_zh": "进行这场东线离屏战斗。",
   "special_zh": "离屏战斗：东线；另对高加索所有攻势 +1。",
   "effect_zh_src": "ai",
   "flavor": "Mid-1917 Hoffmann took Riga within a fortnight.",
   "flavor_zh": "1917 年中，霍夫曼在两周内攻取里加。",
   "flavor_full_zh": "1917 年中，马克斯·霍夫曼将军请求从西线增调德军，以便将俄国彻底逐出战争。六个师到位后，他发动大规模攻势，两周内攻里加，使俄军和临时政府陷入震荡。",
   "img": "art/os/cards/42.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Eastern",
    "name": "Hoffman Offensive",
    "bv": 2,
    "drm": {
     "caucasus": 1
    },
    "img": "art/os/units/battle-hoffman.png"
   }
  },
  {
   "no": 43,
   "title": "Bolshevik Revolution",
   "zh_name": "布尔什维克革命",
   "epoch": "Dusk",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "salonika",
    "sinai"
   ],
   "retreat": [],
   "effect": "Remove the Caucasus unit from the map and set it aside (it might re-enter play).",
   "special": "",
   "effect_zh": "将高加索单位移出版图并放到一边（它可能再次入场）。",
   "special_zh": "",
   "effect_zh_src": "ai",
   "flavor": "24-25 Oct 1917 Bolsheviks toppled the Provisional Government; withdrew from the war.",
   "flavor_zh": "1917 年 10 月 24—25 日布尔什维克推翻临时政府；俄国退出战争。",
   "flavor_full_zh": "布尔什维克革命发生于 1917 年 10 月 24—25 日（儒略历）。在列宁及其苏维埃领导下，革命成功推翻俄国临时政府，代之以「无产阶级统治」。新政府的首要任务是兑现革命前退出大战的承诺。",
   "img": "art/os/cards/43.jpg",
   "op": "remove_caucasus",
   "opArg": {}
  },
  {
   "no": 44,
   "title": "Balfour Declaration",
   "zh_name": "贝尔福宣言",
   "epoch": "Dusk",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "gallipoli",
    "mesopotamia"
   ],
   "retreat": [],
   "effect": "(Standard Advance: offensives on fronts.) +1 to all Offensives vs Sinai.",
   "special": "+1 to all Offensives vs Sinai.",
   "effect_zh": "（标准推进：对战线发动攻势。）对西奈的所有攻势 +1。",
   "special_zh": "对西奈的所有攻势 +1。",
   "effect_zh_src": "ai",
   "flavor": "2 Nov 1917 Balfour declared British favour for a Jewish national home in Palestine.",
   "flavor_zh": "1917 年 11 月 2 日，贝尔福宣言宣布英国支持在巴勒斯坦建立犹太民族家园。",
   "flavor_full_zh": "为讨好犹太复国主义者并奖赏为炸药合成丙酮的英国发明家哈伊姆·魏茨曼，英国外交大臣贝尔福勋爵于 1917 年 11 月 2 日宣布：「英王陛下政府赞成在巴勒斯坦为犹太人民建立一个民族家园。」这最终成为现代以色列国。",
   "img": "art/os/cards/44.jpg",
   "op": "none",
   "opArg": {
    "drm": {
     "sinai": 1
    }
   }
  },
  {
   "no": 45,
   "title": "Kaiserschlacht!",
   "zh_name": "皇帝会战（Kaiserschlacht）",
   "epoch": "Dusk",
   "actions": 4,
   "actionsRaw": "4 Actions",
   "adv": [
    "caucasus",
    "mesopotamia"
   ],
   "retreat": [],
   "effect": "Place the Kaiserschlacht marker on the map. Conduct this Phase each turn from now on. +1 to all Offensives including Kaiserschlacht.",
   "special": "Introduces recurring Kaiserschlacht phase; +1 to all Offensives including Kaiserschlacht.",
   "effect_zh": "将「皇帝会战」标记放到版图上。此后每回合进行该阶段。包括皇帝会战在内，所有攻势 +1。",
   "special_zh": "引入每回合皇帝会战阶段；所有攻势 +1。",
   "effect_zh_src": "ai",
   "flavor": "1918 Ludendorff's final offensive; petered out by July.",
   "flavor_zh": "1918 年鲁登道夫的最后攻势；到 7 月逐渐衰竭。",
   "flavor_full_zh": "1918 年皇帝会战攻势（Kaiser's Battle）是同盟国赢得战争的最后一次重大努力。意识到战争疲敝已经显现、美军正大批抵达，鲁登道夫将军投入了东线的最后预备队和渗透部队。攻势起初顺利，但到 7 月便告衰竭。",
   "img": "art/os/cards/45.jpg",
   "op": "kaiserschlacht",
   "opArg": {
    "drmAll": 1
   }
  },
  {
   "no": 46,
   "title": "Army of Islam",
   "zh_name": "伊斯兰军",
   "epoch": "Dusk",
   "actions": 2,
   "actionsRaw": "2 Actions",
   "adv": [
    "arab",
    "mesopotamia",
    "sinai"
   ],
   "retreat": [],
   "effect": "(Standard Advance: offensives on fronts.) +1 to all Offensives.",
   "special": "+1 to all Offensives.",
   "effect_zh": "（标准推进：对战线发动攻势。）所有攻势 +1。",
   "special_zh": "所有攻势 +1。",
   "effect_zh_src": "ai",
   "flavor": "Late-war Pan-Turanian force of Muslim Turks/Dagestanis/Azerbaijanis on the Caucasus Front.",
   "flavor_zh": "战争后期由土耳其、达吉斯坦、阿塞拜疆穆斯林组成的泛图兰军团，部署于高加索战线。",
   "flavor_full_zh": "「伊斯兰军」是战争后期建立的部队，反映了奥斯曼人中泛突厥主义的兴起——即所有突厥民族的统一。该部队完全由穆斯林突厥人、达吉斯坦人和阿塞拜疆人组成，部署在高加索战线。俄国的布尔什维克政权退出战争后，「伊斯兰军」被调去夺取高加索。",
   "img": "art/os/cards/46.jpg",
   "op": "none",
   "opArg": {
    "drmAll": 1
   }
  },
  {
   "no": 47,
   "title": "Dunsterforce",
   "zh_name": "邓斯特部队",
   "epoch": "Dusk",
   "actions": 2,
   "actionsRaw": "2 Actions (or take DEFEAT)",
   "adv": [
    "arab",
    "sinai"
   ],
   "retreat": [],
   "effect": "You must forfeit this card's 2 Actions OR receive the Dunsterforce DEFEAT marker.",
   "special": "Choice: forfeit 2 Actions, or take the Dunsterforce DEFEAT marker.",
   "effect_zh": "必须放弃本卡的 2 个行动，或获得「邓斯特部队失败」标记。",
   "special_zh": "二选一：放弃 2 行动，或拿邓斯特部队失败标记。",
   "effect_zh_src": "ai",
   "flavor": "1917 Dunsterville's 1,000-strong mission to seize Baku oil fields; defeated by Turkish forces.",
   "flavor_zh": "1917 年邓斯特维尔率千人使命夺取巴库油田；被土耳其军队击败。",
   "flavor_full_zh": "1917 年成立的邓斯特维尔部队由莱昂内尔·邓斯特维尔将军领导，是一支由来自美索不达米亚战线、调离波斯的 1000 名澳大利亚、英国和加拿大士兵组成的协约国军事使团。起初用于训练，后来奉命夺取巴库油田。俄国退出战争后，该部队被土耳其击败。",
   "img": "art/os/cards/47.jpg",
   "op": "dunsterforce_choice",
   "opArg": {}
  },
  {
   "no": 48,
   "title": "Vittorio Veneto",
   "zh_name": "维托里奥-韦内托战役",
   "epoch": "Dusk",
   "actions": 3,
   "actionsRaw": "3 Actions",
   "adv": [
    "arab",
    "gallipoli",
    "salonika"
   ],
   "retreat": [],
   "effect": "Conduct this Eastern Theater Battle.",
   "special": "Theater battle: Eastern.",
   "effect_zh": "进行这场东线离屏战斗。",
   "special_zh": "离屏战斗：东线。",
   "effect_zh_src": "ai",
   "flavor": "24 Oct 1918 Italian breakthrough; Austria-Hungary collapsed.",
   "flavor_zh": "1918 年 10 月 24 日意大利突破；奥匈帝国崩溃。",
   "flavor_full_zh": "1917 年卡波雷托战役中，意大利军队损失超过 30 万人，被迫退守皮亚韦河防线。1918 年 6 月，同盟国未能突破该防御阵地。1918 年 10 月 24 日，卡波雷托战役周年之际，意军猛冲并突破防线。随着战争临近尾声，奥匈很快崩溃。",
   "img": "art/os/cards/48.jpg",
   "op": "theater",
   "opArg": {
    "theater": "Eastern",
    "name": "Vittoria Veneto",
    "bv": 4,
    "img": "art/os/units/battle-vittoria.png"
   }
  }
 ],
 "SITES": [
  {
   "front": "mesopotamia",
   "pos": 1,
   "name": "Mosul"
  },
  {
   "front": "mesopotamia",
   "pos": 2,
   "name": "Baghdad"
  },
  {
   "front": "caucasus",
   "pos": 2,
   "name": "Erzurum"
  },
  {
   "front": "arab",
   "pos": 2,
   "name": "Damascus",
   "shared": [
    "sinai",
    "arab"
   ]
  }
 ],
 "KAISER": [
  {
   "seq": 1,
   "nation": "DE",
   "bv": 3,
   "img": "art/os/units/kaiser-de2.png",
   "guid": "40dbcb",
   "seq_conf": "confirmed"
  },
  {
   "seq": 2,
   "nation": "DE",
   "bv": 3,
   "img": "art/os/units/kaiser-de1.png",
   "guid": "a43f6b",
   "seq_conf": "confirmed"
  },
  {
   "seq": 3,
   "nation": "FR",
   "bv": 4,
   "img": "art/os/units/kaiser-fr.png",
   "guid": "c518a2",
   "seq_conf": "confirmed"
  },
  {
   "seq": 4,
   "nation": "GB",
   "bv": 4,
   "img": "art/os/units/kaiser-gb2.png",
   "guid": "7d1579",
   "seq_conf": "confirmed"
  },
  {
   "seq": 5,
   "nation": "US",
   "bv": 5,
   "img": "art/os/units/kaiser-us.png",
   "guid": "083b95",
   "seq_conf": "confirmed"
  },
  {
   "seq": 6,
   "nation": "US",
   "bv": 5,
   "img": "art/os/units/kaiser-us2.png",
   "guid": "7ed081",
   "seq_conf": "confirmed"
  }
 ],
 "ACTIONS": {
  "offensive": {
   "cost": 1,
   "ref": "[8.0].1"
  },
  "resources": {
   "cost": 2,
   "maxPerTheater": 2,
   "ref": "[8.4]"
  },
  "intelligence": {
   "cost": 1,
   "ref": "[8.5]"
  },
  "narrows": {
   "cost": 1,
   "ref": "[8.6]"
  }
 },
 "THEATERS": [
  "Western",
  "Eastern",
  "Naval"
 ],
 "COUP_BOXES": [
  "Turkey",
  "India",
  "Persia",
  "Afghanistan"
 ],
 "NARROWS": {
  "fortitudeStart": 4,
  "fortitudeStartUBoats": 3,
  "printed": [
   {
    "key": "KumKale",
    "name": "Kum Kale",
    "bv": 2,
    "x": 148,
    "y": 985
   },
   {
    "key": "Seddulbahir",
    "name": "Seddulbahir",
    "bv": 4,
    "x": 100,
    "y": 830,
    "destroyable": true
   },
   {
    "key": "Canakkale",
    "name": "Canakkale",
    "bv": 2,
    "x": 464,
    "y": 830
   },
   {
    "key": "ConstantinopleFort",
    "name": "Constantinople",
    "bv": 4,
    "x": 480,
    "y": 675,
    "last": true
   }
  ],
  "slots": [
   {
    "key": "Mine1",
    "kind": "Minefield",
    "name": "Minefield 南槽",
    "bv": 4,
    "x": 261,
    "y": 925
   },
   {
    "key": "Dardanos",
    "kind": "Gun",
    "name": "Dardanos",
    "bv": 3,
    "x": 376,
    "y": 900
   },
   {
    "key": "Yildiz",
    "kind": "Gun",
    "name": "Yildiz",
    "bv": 3,
    "x": 288,
    "y": 795
   },
   {
    "key": "Mine2",
    "kind": "Minefield",
    "name": "Minefield 中槽",
    "bv": 4,
    "x": 366,
    "y": 820
   },
   {
    "key": "Nagara",
    "kind": "Gun",
    "name": "Nagara",
    "bv": 3,
    "x": 392,
    "y": 710
   }
  ],
  "capacity": {
   "Minefield": 2,
   "Gun": 3
  },
  "fortitudeTrack": [
   {
    "v": 4,
    "x": 57,
    "y": 690
   },
   {
    "v": 3,
    "x": 119,
    "y": 690
   },
   {
    "v": 2,
    "x": 182,
    "y": 690
   },
   {
    "v": 1,
    "x": 245,
    "y": 690
   },
   {
    "v": 0,
    "x": 306,
    "y": 690
   }
  ],
  "uboatsBox": {
   "x": 69,
   "y": 1000
  },
  "orderNote": "2026-11-10 功能补全会话实测（O_narrows_full.png 2x 精查图，逐框实读）。结算顺序 = 规则 [6.4] 明文「从西南角开始向君士坦丁堡推进、君堡最后」+「距版图左下角(30,1050)直线距离」客观排序， Constantinople 最后与该排序一致。"
 },
 "MARKERS": {
  "note": "2026-11-10 功能补全会话实测。国家意志轨格线为暗边框投影实测（thr140：x=833..1383 共 10 线 9 格）；其余各区为 2x 精查图逐框实读（P/Q/R/T/O 系列 crop）。War Weariness：2026-11-10 4x 裁图实测到独立专用印刷框 (420,323)-(484,387)，中心 (452,355)，见 war_weariness_box；旧 war_weariness_spot(195,390) 是 #41 明文「Off-Map Battles holding boxes 区」的面板说明带落点，保留作回退。theaters 三框 x/y 与 frame 按 4x 裁图订正（旧值整体偏右上约 40-60px）。",
  "will_track": {
   "y": 85,
   "boxes": [
    {
     "v": -3,
     "x": 863
    },
    {
     "v": -2,
     "x": 924
    },
    {
     "v": -1,
     "x": 985
    },
    {
     "v": 0,
     "x": 1047
    },
    {
     "v": 1,
     "x": 1108
    },
    {
     "v": 2,
     "x": 1169
    },
    {
     "v": 3,
     "x": 1231
    },
    {
     "v": 4,
     "x": 1292
    },
    {
     "v": 5,
     "x": 1353
    }
   ],
   "cap": "5+",
   "cellW": 61,
   "cellH": 45,
   "frameY": [
    62,
    107
   ],
   "conf": "high",
   "note": "2026-11-11 复测：10 条竖线 x=832,893,954,1015,1076,1138,1199,1261,1322,1383（间距 61），y=62..107（高 45）。"
  },
  "outcome_boxes": [
   {
    "key": "Victories",
    "x": 886,
    "y": 201,
    "frame": [
     766,
     162,
     1006,
     240
    ],
    "w": 240,
    "h": 78
   },
   {
    "key": "Defeats",
    "x": 1143,
    "y": 201,
    "frame": [
     1023,
     162,
     1264,
     240
    ],
    "w": 241,
    "h": 78
   },
   {
    "key": "Stalemates",
    "x": 1400,
    "y": 201,
    "frame": [
     1278,
     162,
     1523,
     240
    ],
    "w": 245,
    "h": 78
   }
  ],
  "theaters": [
   {
    "key": "Western",
    "x": 79,
    "y": 312,
    "frame": [
     36,
     272,
     122,
     352
    ]
   },
   {
    "key": "Naval",
    "x": 184,
    "y": 312,
    "frame": [
     142,
     272,
     226,
     352
    ]
   },
   {
    "key": "Eastern",
    "x": 291,
    "y": 312,
    "frame": [
     246,
     272,
     336,
     352
    ]
   }
  ],
  "intel_boxes": [
   {
    "key": "Turkey",
    "x": 83,
    "y": 513,
    "frame": [
     41,
     472,
     125,
     554
    ],
    "w": 84,
    "h": 82,
    "conf": "high"
   },
   {
    "key": "Persia",
    "x": 178,
    "y": 513,
    "frame": [
     136,
     472,
     220,
     554
    ],
    "w": 84,
    "h": 82,
    "conf": "high"
   },
   {
    "key": "Afghanistan",
    "x": 271,
    "y": 513,
    "frame": [
     229,
     472,
     313,
     554
    ],
    "w": 84,
    "h": 82,
    "conf": "high"
   },
   {
    "key": "India",
    "x": 365,
    "y": 513,
    "frame": [
     323,
     472,
     407,
     554
    ],
    "w": 84,
    "h": 82,
    "conf": "high"
   }
  ],
  "kaiser_box": {
   "x": 802,
   "y": 1007
  },
  "yildirim_box": {
   "x": 986,
   "y": 577
  },
  "pipeline_box": {
   "x": 988,
   "y": 810,
   "note": "unbuilt 与 built 为同一印刷框（4x 裁图实读）；2026-11-10 用户裁决按印刷字样双面呈现；2026-11-12 三次实测采用 (988, 810)，旧 (941, 843) 作废。"
  },
  "war_weariness_box": {
   "x": 452,
   "y": 355,
   "frame": [
    420,
    323,
    484,
    387
   ],
   "conf": "high",
   "note": "2026-11-10 FINE_4x.png 实测专用印刷框；依据=版图印刷 WAR WEARINESS -1 DRM 字样 + 卡 #41 区域明文"
  },
  "war_weariness_spot": {
   "x": 195,
   "y": 390,
   "note": "Off-Map Theaters 面板说明带上（#41 明文区域，像素为摆放选择）；保留作 war_weariness_box 缺失时的回退"
  },
  "intel_note": "2026-11-11 实测：暗框投影 x=41..125/136..220/229..313/323..407，y=472..554；四框 84x82。旧值 y=446 落在印刷标题行、x 偏右 31-86（用户截图 1 根因）。",
  "outcome_note": "2026-11-11 实测：V 766..1006 / D 1023..1264 / S 1278..1523，y=162..240（240x78 board）。"
 },
 "SIZES": {
  "cell": 74,
  "piece": 68,
  "L": 72,
  "M": 42,
  "S": 26,
  "fort": 97,
  "note": "2026-11-11（二次）：六战线梯度双边实测框中位 74x72、Gallipoli 72x75、Sinai 65x50；算子按短边 0.94 取（Sinai 47 / 其余 67.7）。情报局框 84x82；意志轨 61x45；结果框 240x78。"
 },
 "COUNTERS": [
  {
   "key": "arab-back",
   "img": "art/os/units/arab-back.png",
   "zh": "阿拉伯军（背面·劳伦斯 BV3）",
   "kind": "战线算子",
   "source": "卡 #40",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "arab-faisal",
   "img": "art/os/units/arab-faisal.png",
   "zh": "阿拉伯军（费萨尔 BV2）",
   "kind": "战线算子",
   "source": "初始",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "battle-brusilov",
   "img": "art/os/units/battle-brusilov.png",
   "zh": "布鲁西洛夫攻势",
   "kind": "离屏战斗",
   "source": "卡 #42",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "battle-gorlice",
   "img": "art/os/units/battle-gorlice.png",
   "zh": "戈尔利采攻势",
   "kind": "离屏战斗",
   "source": "卡 #44",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "battle-hoffman",
   "img": "art/os/units/battle-hoffman.png",
   "zh": "霍夫曼攻势",
   "kind": "离屏战斗",
   "source": "卡 #43",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "battle-italy",
   "img": "art/os/units/battle-italy.png",
   "zh": "意大利战线",
   "kind": "离屏战斗",
   "source": "卡 #38",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "battle-jutland",
   "img": "art/os/units/battle-jutland.png",
   "zh": "日德兰海战",
   "kind": "离屏战斗",
   "source": "卡 #37",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "battle-somme",
   "img": "art/os/units/battle-somme.png",
   "zh": "索姆河",
   "kind": "离屏战斗",
   "source": "卡 #36",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "battle-uboat-campaign",
   "img": "art/os/units/battle-uboat-campaign.png",
   "zh": "U 艇战役",
   "kind": "离屏战斗",
   "source": "卡 #41",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "battle-verdun",
   "img": "art/os/units/battle-verdun.png",
   "zh": "凡尔登",
   "kind": "离屏战斗",
   "source": "卡 #35",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "battle-vittoria",
   "img": "art/os/units/battle-vittoria.png",
   "zh": "维托里奥",
   "kind": "离屏战斗",
   "source": "卡 #48",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "caucasus-back",
   "img": "art/os/units/caucasus-back.png",
   "zh": "达什科夫（临时政府面 BV1）",
   "kind": "战线算子",
   "source": "卡 #35",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "caucasus-dashkov",
   "img": "art/os/units/caucasus-dashkov.png",
   "zh": "达什科夫 BV2",
   "kind": "战线算子",
   "source": "初始",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "caucasus-nicholas-back",
   "img": "art/os/units/caucasus-nicholas-back.png",
   "zh": "尼古拉大公（临时政府面 BV2）",
   "kind": "战线算子",
   "source": "卡 #17",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "caucasus-nicholas",
   "img": "art/os/units/caucasus-nicholas.png",
   "zh": "尼古拉大公 BV3",
   "kind": "战线算子",
   "source": "卡 #17",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "caucasus-yudenich-back",
   "img": "art/os/units/caucasus-yudenich-back.png",
   "zh": "尤登尼奇（临时政府面 BV3）",
   "kind": "战线算子",
   "source": "卡 #33",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "caucasus-yudenich",
   "img": "art/os/units/caucasus-yudenich.png",
   "zh": "尤登尼奇 BV4",
   "kind": "战线算子",
   "source": "卡 #33",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "gallipoli-hamilton",
   "img": "art/os/units/gallipoli-hamilton.png",
   "zh": "汉密尔顿 BV2",
   "kind": "战线算子",
   "source": "初始",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "gallipoli-post-suvla",
   "img": "art/os/units/gallipoli-post-suvla.png",
   "zh": "汉密尔顿（苏夫拉后）BV3",
   "kind": "战线算子",
   "source": "卡 #16",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "kaiser-de1",
   "img": "art/os/units/kaiser-de1.png",
   "zh": "皇帝会战·德军 3",
   "kind": "皇帝会战",
   "source": "卡 #45",
   "idle": {
    "anchor": "kaiser_box",
    "dx": 62,
    "dy": 0
   },
   "idleGroup": "kaiser"
  },
  {
   "key": "kaiser-de2",
   "img": "art/os/units/kaiser-de2.png",
   "zh": "皇帝会战·德军 3（二）",
   "kind": "皇帝会战",
   "source": "卡 #45",
   "idle": {
    "anchor": "kaiser_box",
    "dx": 62,
    "dy": 0
   },
   "idleGroup": "kaiser"
  },
  {
   "key": "kaiser-fr",
   "img": "art/os/units/kaiser-fr.png",
   "zh": "皇帝会战·法军 4",
   "kind": "皇帝会战",
   "source": "卡 #45",
   "idle": {
    "anchor": "kaiser_box",
    "dx": 62,
    "dy": 0
   },
   "idleGroup": "kaiser"
  },
  {
   "key": "kaiser-gb1",
   "img": "art/os/units/kaiser-gb1.png",
   "zh": "皇帝会战·英军 4（备用）",
   "kind": "皇帝会战",
   "source": "卡 #45",
   "idle": {
    "anchor": "kaiser_box",
    "dx": 62,
    "dy": 0
   },
   "idleGroup": "kaiser"
  },
  {
   "key": "kaiser-gb2",
   "img": "art/os/units/kaiser-gb2.png",
   "zh": "皇帝会战·英军 4",
   "kind": "皇帝会战",
   "source": "卡 #45",
   "idle": {
    "anchor": "kaiser_box",
    "dx": 62,
    "dy": 0
   },
   "idleGroup": "kaiser"
  },
  {
   "key": "kaiser-us",
   "img": "art/os/units/kaiser-us.png",
   "zh": "皇帝会战·美军 5",
   "kind": "皇帝会战",
   "source": "卡 #45",
   "idle": {
    "anchor": "kaiser_box",
    "dx": 62,
    "dy": 0
   },
   "idleGroup": "kaiser"
  },
  {
   "key": "kaiser-us2",
   "img": "art/os/units/kaiser-us2.png",
   "zh": "皇帝会战·美军 5（二）",
   "kind": "皇帝会战",
   "source": "卡 #45",
   "idle": {
    "anchor": "kaiser_box",
    "dx": 62,
    "dy": 0
   },
   "idleGroup": "kaiser"
  },
  {
   "key": "marker-asia-korps",
   "img": "art/os/units/marker-asia-korps.png",
   "zh": "亚洲军团",
   "kind": "状态标记",
   "source": "卡 #30 / [8.8]",
   "idle": {
    "anchor": "yildirim_box",
    "dx": 0,
    "dy": 58
   },
   "idleGroup": "yildirim"
  },
  {
   "key": "marker-coup-afghanistan",
   "img": "art/os/units/marker-coup-afghanistan.png",
   "zh": "阿富汗政变",
   "kind": "状态标记",
   "source": "卡 #21 / [6.2]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-coup-india",
   "img": "art/os/units/marker-coup-india.png",
   "zh": "印度政变",
   "kind": "状态标记",
   "source": "卡 #5 / [6.2]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-coup-persia",
   "img": "art/os/units/marker-coup-persia.png",
   "zh": "波斯政变",
   "kind": "状态标记",
   "source": "卡 #6 / [6.2]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-dardanos",
   "img": "art/os/units/marker-dardanos.png",
   "zh": "Dardanos 炮台 BV3",
   "kind": "海峡防御",
   "source": "放置槽",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-dunsterforce-defeat",
   "img": "art/os/units/marker-dunsterforce-defeat.png",
   "zh": "Dunsterforce 失败",
   "kind": "结果标记",
   "source": "卡 #47",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-fortification-weakened",
   "img": "art/os/units/marker-fortification-weakened.png",
   "zh": "加沙要塞（削弱）",
   "kind": "状态标记",
   "source": "卡 #22 / [7.4]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-fortification",
   "img": "art/os/units/marker-fortification.png",
   "zh": "加沙要塞",
   "kind": "状态标记",
   "source": "卡 #22 / [7.4]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-fortitude",
   "img": "art/os/units/marker-fortitude.png",
   "zh": "英军 Fortitude",
   "kind": "海峡防御",
   "source": "[6.4]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-german-staff",
   "img": "art/os/units/marker-german-staff.png",
   "zh": "德军总参资源",
   "kind": "离屏资源",
   "source": "[6.3] / [8.7]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-intel-123",
   "img": "art/os/units/marker-intel-123.png",
   "zh": "情报局（+1 面·[12.3]）",
   "kind": "状态标记",
   "source": "卡 #1 / [12.3]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-intel",
   "img": "art/os/units/marker-intel.png",
   "zh": "情报局（+2 面）",
   "kind": "状态标记",
   "source": "卡 #1 / [8.5]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-kaiserschlacht",
   "img": "art/os/units/marker-kaiserschlacht.png",
   "zh": "皇帝会战进行中",
   "kind": "状态标记",
   "source": "[9.0]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-kemal",
   "img": "art/os/units/marker-kemal.png",
   "zh": "凯末尔",
   "kind": "状态标记",
   "source": "[12.8]",
   "idle": {
    "anchor": "gallipoli4",
    "dx": -64,
    "dy": 0
   },
   "idleGroup": "gallipoli"
  },
  {
   "key": "marker-minefield",
   "img": "art/os/units/marker-minefield.png",
   "zh": "雷区 BV4",
   "kind": "海峡防御",
   "source": "放置槽",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-nagara",
   "img": "art/os/units/marker-nagara.png",
   "zh": "Nagara 炮台 BV3",
   "kind": "海峡防御",
   "source": "放置槽",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-national-will",
   "img": "art/os/units/marker-national-will.png",
   "zh": "国家意志",
   "kind": "状态标记",
   "source": "[10.0]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-pipeline",
   "img": "art/os/units/marker-pipeline.png",
   "zh": "输油管建成",
   "kind": "状态标记",
   "source": "卡 #23",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-royal-navy",
   "img": "art/os/units/marker-royal-navy.png",
   "zh": "皇家海军",
   "kind": "状态标记",
   "source": "备用",
   "idle": {
    "anchor": "uboatsBox",
    "dx": -62,
    "dy": 0
   },
   "idleGroup": "narrows"
  },
  {
   "key": "marker-second-ypres",
   "img": "art/os/units/marker-second-ypres.png",
   "zh": "第二次伊普尔",
   "kind": "离屏战斗",
   "source": "卡 #45 附",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-seddulbahir-destroyed",
   "img": "art/os/units/marker-seddulbahir-destroyed.png",
   "zh": "Seddulbahir 摧毁",
   "kind": "状态标记",
   "source": "卡 #11 / [8.6]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-siege-of-kut-victory",
   "img": "art/os/units/marker-siege-of-kut-victory.png",
   "zh": "库特之围胜利",
   "kind": "结果标记",
   "source": "卡 #20",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-submarines",
   "img": "art/os/units/marker-submarines.png",
   "zh": "英潜艇",
   "kind": "状态标记",
   "source": "[12.11]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-uboats",
   "img": "art/os/units/marker-uboats.png",
   "zh": "U-boats",
   "kind": "状态标记",
   "source": "卡 #14",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-war-weariness",
   "img": "art/os/units/marker-war-weariness.png",
   "zh": "战争疲态",
   "kind": "状态标记",
   "source": "卡 #41",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-yildirim",
   "img": "art/os/units/marker-yildirim.png",
   "zh": "Yildirim",
   "kind": "状态标记",
   "source": "卡 #34 / [7.4]",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "marker-yildiz",
   "img": "art/os/units/marker-yildiz.png",
   "zh": "Yildiz 炮台 BV3",
   "kind": "海峡防御",
   "source": "放置槽",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "mesopotamia-back",
   "img": "art/os/units/mesopotamia-back.png",
   "zh": "美索军（背面·莫德 BV4）",
   "kind": "战线算子",
   "source": "卡 #27",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "mesopotamia-townshend",
   "img": "art/os/units/mesopotamia-townshend.png",
   "zh": "汤申德 BV3",
   "kind": "战线算子",
   "source": "初始",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "salonika-back",
   "img": "art/os/units/salonika-back.png",
   "zh": "萨洛尼卡（背面·德斯佩雷 BV3）",
   "kind": "战线算子",
   "source": "卡 #24",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "salonika-sarrail",
   "img": "art/os/units/salonika-sarrail.png",
   "zh": "萨拉伊 BV2",
   "kind": "战线算子",
   "source": "初始",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "sinai-back",
   "img": "art/os/units/sinai-back.png",
   "zh": "西奈军（背面·艾伦比 BV4）",
   "kind": "战线算子",
   "source": "卡 #39",
   "idle": null,
   "idleGroup": ""
  },
  {
   "key": "sinai-murray",
   "img": "art/os/units/sinai-murray.png",
   "zh": "默里 BV3",
   "kind": "战线算子",
   "source": "初始",
   "idle": null,
   "idleGroup": ""
  }
 ],
 "OPTIONAL": [
  {
   "id": "12.1",
   "key": "flanking",
   "name": "Flanking the Gaza-Beersheba Line",
   "type": "Handicap",
   "ref": "[12.1]",
   "text": "Allies control Tafilah（Arab 3 格，且非本移动阶段刚攻占）时，西奈单位自动通过要塞 Attrition 检定 [7.4]；若因此获胜终局 +1 VP。同盟国失去 Tafilah 即失效。"
  },
  {
   "id": "12.2",
   "key": "historical",
   "name": "The Historical Game",
   "type": "Neutral",
   "ref": "[12.2]",
   "text": "全部事件卡按编号顺序 #1→#48 打出（历史顺序；红圈洗入不再重洗，直接顺延）。"
  },
  {
   "id": "12.3",
   "key": "mil_intel",
   "name": "Military Intelligence",
   "type": "Advantage",
   "designer": true,
   "ref": "[12.3]",
   "text": "启用本规则后：东方情报局标记在 Turkey 框时，对处于 1 格的敌方战线发动攻势 +1 DRM；未启用时无此加成。标记上印的 +2 仅用于政变 [8.5]（启用本规则时翻到 +1 面作提醒）。"
  },
  {
   "id": "12.4",
   "key": "arab_feints",
   "name": "Arab Feints",
   "type": "Handicap",
   "designer": true,
   "ref": "[12.4]",
   "text": "阿拉伯军在第 3 格或更低时，须先对阿拉伯军发动一次攻势（无论成败）才能对西奈发动攻势。德军总参行动不受此限（规则书明文：German Staff Operations are not limited in this manner）——用预备行动发动的「预备攻势」可直接攻西奈，但仍受当前事件卡限制。"
  },
  {
   "id": "12.5",
   "key": "lenin",
   "name": "Lenin",
   "type": "Neutral",
   "ref": "[12.5]",
   "text": "俄国革命脱离抽牌：#35/#43 的事件文本忽略（行动照常）。高加索翻临时政府面：Mid-Day 已洗入 + 花 2 次德军总参（至少 1 次来自东线）+ 东线 ≥2 场胜 → 新动作「列宁调兵·降级」；之后任一回合 Dusk 已洗入 + 花 1 次东线总参 + 东线 ≥3 或 Kaiserschlacht ≥2 场胜（不可混计）→ 新动作「列宁调兵·撤离」。"
  },
  {
   "id": "12.6",
   "key": "german_aid",
   "name": "Additional German Assistance",
   "type": "Advantage",
   "ref": "[12.6]",
   "text": "Mid-Day / Dusk 洗入后新牌堆首卡翻开时，免费得 1 个 Resources 标记并立即按 [8.4] 放入某剧场（当回合即可生效）。"
  },
  {
   "id": "12.7",
   "key": "persia",
   "name": "Persian Intervention",
   "type": "Advantage",
   "ref": "[12.7]",
   "text": "可花 2 行动向 Persia Coup 框投 1 个 Resources（该框上限 1、不影响政变判定）；在场时高加索/美索不达米亚每次推进前掷波斯干预表：≤1 推进且该标记消耗 / 2-3 正常推进 / ≥4 不推进。修正：波斯政变胜 +1、俄临时政府 +1（仅高加索）、Dusk 已洗入 −1、加里波利已撤离 −1（仅美索）。掷出 ≤1 后不再掷，直到再投新标记。"
  },
  {
   "id": "12.8",
   "key": "kemal",
   "name": "Mustafa Kemal",
   "type": "Advantage",
   "ref": "[12.8]",
   "text": "每局至多 3 次：指定一条战线，其下一次攻势 +1 DRM（须仍花行动发动）。加里波利撤离前仅限加里波利战线；撤离后仅限西奈/阿拉伯。"
  },
  {
   "id": "12.9",
   "key": "capital",
   "name": "Capital Resilience",
   "type": "Advantage",
   "ref": "[12.9]",
   "text": "陆军攻入君堡不再立即败：该单位退回其 1 格，Victories 框任一标记移入 Defeats 框（国家意志 2 点摆动）；Victories 框为空则仍然立即败。"
  },
  {
   "id": "12.10",
   "key": "narrows_redux",
   "name": "Forcing the Narrows Redux",
   "type": "Handicap",
   "ref": "[12.10]",
   "text": "允许第二次强闯：首次尝试中开过火的放置防御被消灭（两次尝试之间可重建）；Seddulbahir 可在加里波利撤离后花 1 行动重建；Dusk 前 #8 遇 U 艇在场 → 转入 Dusk 堆延后；首次失败且 Dusk 未洗入 → 本卡转入 Dusk 堆并立即结束该回合；重打时 Fortitude 起点 3（U 艇在场）否则 4。"
  },
  {
   "id": "12.11",
   "key": "submarines",
   "name": "British Submarines",
   "type": "Handicap",
   "ref": "[12.11]",
   "text": "#9 翻开后英潜艇进驻 Kaiserschlacht 盒；此后每回合 Kaiser 阶段掷骰：≥2 无事、1 则任选移除 1 个已放置的Resources（含 Persia 框）。直到 #14/#24/Kaiserschlacht 卡出现，或花 2 行动布设防潜网后移除。"
  },
  {
   "id": "12.12",
   "key": "basra",
   "name": "Basra Landing",
   "type": "Advantage",
   "ref": "[12.12]",
   "text": "美索不达米亚单位开局不入盘；首次被卡面要求推进时放进 Basra（第 5 格）。"
  },
  {
   "id": "12.13",
   "key": "cannibalize",
   "name": "Cannibalizing Narrows Artillery",
   "type": "Advantage",
   "ref": "[12.13]",
   "text": "行动阶段可永久移除 1 个已放置的炮台（限放置位，印刷炮台与雷区不可）→ 该次攻势 +1 DRM。"
  }
 ],
 "WILL": {
  "track": [
   -3,
   -2,
   -1,
   0,
   1,
   2,
   3,
   4,
   5
  ],
  "collapseBelow": -3
 },
 "FINAL": {
  "defeatByCards": [
   {
    "max": 1,
    "zh": "惨胜",
    "en": "Pyrrhic Victory"
   },
   {
    "min": 2,
    "max": 10,
    "zh": "战略僵局",
    "en": "Strategic Stalemate"
   },
   {
    "min": 11,
    "max": 25,
    "zh": "小败",
    "en": "Marginal Defeat"
   },
   {
    "min": 26,
    "max": 35,
    "zh": "战略失败",
    "en": "Strategic Defeat"
   },
   {
    "min": 36,
    "zh": "惨败",
    "en": "Crushing Defeat"
   }
  ],
  "vpLevels": [
   {
    "max": 10,
    "zh": "战术胜利",
    "en": "Tactical"
   },
   {
    "min": 11,
    "max": 19,
    "zh": "小胜",
    "en": "Marginal"
   },
   {
    "min": 20,
    "max": 24,
    "zh": "战役胜利",
    "en": "Operational"
   },
   {
    "min": 25,
    "max": 28,
    "zh": "战略胜利",
    "en": "Strategic"
   },
   {
    "min": 29,
    "zh": "国际胜利",
    "en": "International"
   }
  ],
  "bonus": {
   "caucasusOutByRevolution": 2,
   "narrowsRepelled": 1
  }
 },
 "NOTES": [
  {
   "id": "N-00",
   "text": "【版本口径 · 用户 2026-11-10 确认】规则书 OS_Rules_2.5_(WEBSITE).pdf 是**新版**，TTS Workshop 769785412 导出素材（存档 2016-09-25）是**旧版**，两者可能有差异。RTT 以旧版素材的 48 张卡面 + 版图为可玩基线，规则书 2.5 作为机制裁定依据；凡卡号 / 卡数 / 数值 / 条款引用对不上的一律逐项登记待核，不擅自统一、不用新版数值覆盖旧版卡面、不替用户裁定以哪版为准。",
   "status": "rule"
  },
  {
   "id": "N-01",
   "text": "规则书 2.5 写共 49 张卡（#1–#49，Dusk 15 张），旧版 TTS 素材只有 48 张（Dusk 14）；用户 2026-11-10 裁决「#49 可能是新版加的一张卡，问题不大」→ 以素材 48 张为 RTT 基线，#49 作为新版附赠卡排除。该差异属 N-00 版本口径的首个实例。",
   "status": "closed"
  },
  {
   "id": "N-02",
   "text": "【2026-11-10 定案 · 用户裁决】规则书 [9.0] 写「card #46 触发 Kaiserschlacht」，旧版卡图印刷号为 #45 Kaiserschlacht!（ViewImage 实读卡面确认）。用户裁决：按旧版卡面 #45 触发，就此定案不再重开（N-00 版本口径实例；规则书 12.x 条款引用的#46/#47/#48 等同样按旧版编号 -1 对应，如 12.11 的「#46 Kaiserschlacht」= 本基线 #45）。",
   "status": "closed"
  },
  {
   "id": "N-03",
   "text": "【2026-11-10 结案 · 用户实物图】Kaiserschlacht 标记版式 = 国旗 + 国旗下红色骰子面(=编号 1–6) + 右下角白色大数字(=BV)。6 枚编号 1–6 各一次，依次为 德3/德3/法4/英4/美5/美5，GUID 40dbcb/a43f6b/c518a2/7d1579/083b95/7ed081。规则书 §9.0「numbered ! to ^」即骰子面 1→6（私有字形 !=1,@=2,#=3,$=4,%=5,^=6）；六战打完后掷骰决定重打哪一枚，故直接印骰子面。原「4 枚序号待核、2 英+1 美」清单作废：8161b6 实为独立的 Second Battle of Ypres (BV4, #10 触发)，并非 Kaiserschlacht 英军旗。",
   "status": "closed"
  },
  {
   "id": "N-04",
   "text": "【2026-11-10 结案 + 2026-11-10 复核订正】Strategic Sites 实为 4 处，均带奥斯曼旗（§7.5）：Mosul(pos1) / Baghdad(pos2) / Erzurum(pos2) / Damascus(pos2)。Basra 经版图实读确认无旗（仅美索轨道起点格，编号 5，连 Ctesiphon）——用户复核否认其为 Site，原「含 Basra 共 5 处」作废，已从 SITES 剔除；Adana 无旗（仅 §8.2 Sinai/Arab 共享格）；Constantinople 亦无旗。",
   "status": "closed"
  },
  {
   "id": "N-05",
   "text": "【2026-11-12 三次实测 + 2026-11-16 H10 复测采用值】Sinai/Arab 共享格 Adana (1094.5,469.5) 与 Damascus (1174,652) 坐标按 2x/3x/5x 裁图实读逐格订正；旧 65x50 格框口径与 Adana (1097,473)/Damascus (1203,666) 均作废。Sinai 6 Suez 由 low 置信 (925,1030) 修为 (885,981) high（印刷数字 6 实读，N_suez_fine.png）；El-Arish (975,979)、Jerusalem (1194,816)、Gaza-Beersheba (1110,960)、Tafilah (1295,794)、Salonika 1/2/4 同轮精修。证据图：_work/tmp/feat_081/crops/。",
   "status": "closed"
  },
  {
   "id": "N-06",
   "text": "【2026-11-10 结案 · 算子贴图逐张实读】全部面义已核：Sinai 背=Allenby4 (#39) / Mesopotamia 背=Maude4 (#27) / Salonika 背=D'Esperey3 (#24) / Arab 背=Lawrence3 (#40)；Gallipoli 正=Post Suvla BV3、背=Hamilton BV2（初始）；Caucasus 三枚均为帝俄旗正面(2/3/4) + 临时政府旗背面(1/2/3)，#17/#33 换将「showing the same flag」按旗面保留翻面态；Fortification 正面/Weakened 背面（7xs79P5）。据此 RTT 已按真贴图渲染翻面态。",
   "status": "closed"
  },
  {
   "id": "N-07",
   "text": "【2026-11-10 闭合 · 用户裁决】48 张卡中文译名全篇采用 05_事件卡中文译名草案.md：写入 cards_data.json 的 zh_name 并由本脚本透传；界面显示「中文（English）」，卡面原图与效果正文仍为英文。10 条争议取草案首选（#45 皇帝会战 / #34 闪电军团 / #38 U 艇破交战 / #23 西奈输水管线 等），机制术语 Kaiserschlacht 不动。",
   "status": "closed"
  },
  {
   "id": "N-08",
   "text": "【全部闭合 · 2026-11-10】①#2/#19 双面卡：卡面实读同一卡面同时印 Advance 行与 Retreat 行，按 [4.0].3 两行都执行（用户确认），旧选面待决已撤销。②#36 Sandstorms：卡面明文掷骰 1-3 美索不达米亚退一格、4-6 西奈退一格，禁对受影响战线攻势——实现一致，闭合。③Yildirim 抵消时机：规则 [7.4] 明文「you can wait to see if the Sinai unit actually Advances because of water or fortifications before opting to commit」——已按原文改为「缺水/要塞检定后、移动提交前」待决，非简化。④Event! 标记：TTS 拼图核对无独立「Event!」计数器，卡面 event 标记即事件本身，无需额外标记。",
   "status": "closed"
  },
  {
   "id": "N-09",
   "text": "【2026-11-10 结案 · 规则明文 + 版图实测】①结算顺序：[6.4] 明文「starting in the southwest corner... proceeding up toward Constantinople itself (which is resolved last)」——非推定；RTT 按「距版图西南角(30,1050)直线距离」客观排序，Constantinople 最后与明文一致。②印刷防御 Kum Kale 2 / Seddulbahir 4 / Canakkale 2 / Constantinople 4（坐标已实测，君堡防御 (480,675) 首版漏测已补）。③放置标记 BV：Minefield BV4（T9wTJiJ 计数器实读）、炮台 Dardanos/Nagara/Yildiz 各 BV3（三张计数器实读）——来自旧版素材，按 N-00 为基线。④放置槽容量：Narrows Display 印 2 个 Minefield 槽 + 3 个炮台槽（Yildiz/Nagara/Dardanos），RTT 按此限量。证据：_work/crops/narrows.png、O_narrows_full.png。",
   "status": "closed"
  },
  {
   "id": "N-10",
   "text": "【2026-11-10 结案 · 规则书逐卡交叉核对】已核 #22（弃 2 行动放要塞，4 格须土控）、#36（骰 1-3/4-6 分配）、#41（掷骰 1 西奈/2 美索/3-4 阿拉伯/5-6 加里波利+萨洛尼卡自动推进，无行动）、#47（弃 2 行动或受 DEFEAT 标记，二选一——实现修正：受 DEFEAT 分支不再清零行动）、#24（萨洛尼卡翻面以加里波利在场为条件——实现修正）、#17/#33（换将保留旗面态——实现修正）、#35（未在场重返 Kars，翻减面）、#43（移出可经 #35 重返，重返后撤销终局 +2 VP——实现修正）、#1/#7/#11/#14/#16/#20/#23/#27/#30/#32/#39/#40/#45/#46/#48 逐条一致。其余卡为推进/ DRM/离屏战斗组合，卡面即规则，实现按卡面 op 表执行。",
   "status": "closed"
  },
  {
   "id": "N-11",
   "text": "【2026-11-10 新增 · 基础规则补漏】情报局标记正面印「+2 DRM」（TTS 贴片 wvTHKn6 实读），12.3 翻面印「+1 DRM vs. 1 boxes if in Turkey (see 12.3)」（ttncl6V 实读），规则书 [12.3] 亦写「(not +2)」——三者互证：基础规则应为「情报局在 Turkey 框时，对 1 格战线的攻势 +2 DRM」；启用 12.3 Military Intelligence 时降为 +1。首版漏实现该基础 +2，本轮已补（basis：标记双面印刷 + 规则书 12.3 反推；辅助卡未载此条，如与实物标记原文冲突以用户裁决为准）。",
   "status": "closed"
  }
 ],
 "SOURCE": [
  "cards_data.json",
  "board_coords.json",
  "04_单位BV与Kaiserschlacht.md",
  "02_事件卡OCR.md",
  "01_规则提取.md",
  "OS_Rules_2.5_(WEBSITE).pdf"
 ]
}
})
