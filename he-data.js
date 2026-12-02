/* he-data.js · 哈布斯堡的月蚀数据层（由 哈布斯堡的月蚀/_work/build_he_data.py 生成，勿手改）
 * UMD：CommonJS 走 module.exports（平台回放用 Function(module,exports,require,src) 加载）。
 * 权威源：cards_data.json / board_coords.json；卡↔战斗绑定与待核项见 NOTES。
 */
;(function(root,factory){
	if(typeof module!=="undefined"&&module.exports) module.exports=factory()
	else root.HE_DATA=factory()
})(typeof globalThis!=="undefined"?globalThis:this,function(){
const DATA = {
 "META": {
  "game": "Hapsburg Eclipse / 哈布斯堡的月蚀",
  "designer": "Darren Lemke",
  "publisher": "Victory Point Games",
  "year": 2013,
  "id": "he",
  "version": "0.12.85",
  "rulesSource": "规则书/HapsEclip_Rules_v3-6(WEBSITE).pdf (v3.6)",
  "cardsSource": "卡牌/HapsburgsEclipseCardsManifest.xlsx (Foglio1)",
  "boardSource": "版图/新地图.png (900x581 实物扫描) + 组件与实物/pic1936561|1936562.webp 算子板切图",
  "cardEpochs": [
   "Morning",
   "Mid-Day",
   "Dusk"
  ],
  "epochCounts": {
   "Morning": 15,
   "Mid-Day": 16,
   "Dusk": 19
  },
  "epochNote": "HE 用 Morning / Mid-Day / Dusk，勿与 OS 的 Morning/Afternoon/Evening 混淆"
 },
 "BOARD": {
  "img": "art/he/board.png",
  "w": 900,
  "h": 581,
  "vienna": {
   "x": 490,
   "y": 210
  },
  "fronts": {
   "Polish": {
    "id": "Polish",
    "zh": "波兰",
    "color": "#1e50c8",
    "max": 5,
    "bv": 3,
    "bvMax": 3,
    "bvWeak": 2,
    "unit": "Plehve(3)",
    "entryCard": null,
    "weakUnit": "Provisional(2)",
    "art": {
     "3": "unit.polish.plehve.3.png"
    },
    "artWeak": "unit.polish.provisional.2.png",
    "unitByBv": {},
    "cells": [
     {
      "pos": 1,
      "name": "Cracow",
      "x": 421.4,
      "y": 82.7,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 2,
      "name": "Tarnow",
      "x": 493.9,
      "y": 78.9,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 3,
      "name": "Krasnik",
      "x": 520.4,
      "y": 26.9,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 4,
      "name": "Lublin",
      "x": 583.7,
      "y": 36.4,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 5,
      "name": "Brest-Litovsk",
      "x": 649.9,
      "y": 27.4,
      "conf": "high",
      "namePending": false
     }
    ]
   },
   "Carpathian": {
    "id": "Carpathian",
    "zh": "喀尔巴阡",
    "color": "#965a1e",
    "max": 6,
    "bv": 4,
    "bvMax": 4,
    "bvWeak": 3,
    "unit": "Brusilov(4)",
    "entryCard": null,
    "weakUnit": "Brusilov Provisional(3)",
    "art": {
     "4": "unit.carpathian.brusilov.4.png"
    },
    "artWeak": "unit.carpathian.brusilov_prov.3.png",
    "unitByBv": {},
    "cells": [
     {
      "pos": 1,
      "name": "Budapest",
      "x": 492.8,
      "y": 185.7,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 2,
      "name": "Debrecen",
      "x": 589.7,
      "y": 205.2,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 3,
      "name": "Ungvár",
      "x": 582.5,
      "y": 136.6,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 4,
      "name": "Przemysl",
      "x": 641,
      "y": 93.1,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 5,
      "name": "Lemberg",
      "x": 719,
      "y": 96,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 6,
      "name": "Rovno",
      "x": 789.1,
      "y": 124.2,
      "conf": "high",
      "namePending": false
     }
    ]
   },
   "Romanian": {
    "id": "Romanian",
    "zh": "罗马尼亚",
    "color": "#dc8214",
    "max": 5,
    "bv": 2,
    "bvMax": 4,
    "bvWeak": null,
    "unit": "Prezan(2)",
    "entryCard": 22,
    "weakUnit": null,
    "art": {
     "2": "unit.romanian.prezaN.2.png",
     "4": "unit.romanian.averescu.4.png"
    },
    "artWeak": null,
    "unitByBv": {
     "2": "Prezan(2)",
     "4": "Averescu(4)"
    },
    "cells": [
     {
      "pos": 1,
      "name": "Budapest",
      "x": 492.8,
      "y": 185.7,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 2,
      "name": "Hermannstadt",
      "x": 620.8,
      "y": 289.2,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 3,
      "name": "Bucharest",
      "x": 735.1,
      "y": 355,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 4,
      "name": "Dobruja",
      "x": 830.8,
      "y": 352.6,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 5,
      "name": "Jassy",
      "x": 805.7,
      "y": 238.3,
      "conf": "high",
      "namePending": false
     }
    ]
   },
   "Balkan": {
    "id": "Balkan",
    "zh": "巴尔干",
    "color": "#c81e1e",
    "max": 5,
    "bv": 2,
    "bvMax": 4,
    "bvWeak": null,
    "unit": "Sarrail(2)",
    "entryCard": 17,
    "weakUnit": null,
    "art": {
     "2": "unit.balkan.sarrail.2.png",
     "3": "unit.balkan.desperey.3.png",
     "4": "unit.balkan.desperey.4.png"
    },
    "artWeak": null,
    "unitByBv": {
     "3": "d'Esperey(3)",
     "4": "d'Esperey(4)"
    },
    "cells": [
     {
      "pos": 1,
      "name": "Belgrade",
      "x": 514.3,
      "y": 356.8,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 2,
      "name": "Nis",
      "x": 569.9,
      "y": 411.6,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 3,
      "name": "Skopje",
      "x": 559.3,
      "y": 510.9,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 4,
      "name": "Veles",
      "x": 588.1,
      "y": 560.6,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 5,
      "name": "Salonika",
      "x": 669.5,
      "y": 559.3,
      "conf": "high",
      "namePending": false
     }
    ]
   },
   "Italian": {
    "id": "Italian",
    "zh": "意大利",
    "color": "#b4a014",
    "max": 6,
    "bv": 2,
    "bvMax": 4,
    "bvWeak": null,
    "unit": "Cadorna(2)",
    "entryCard": 15,
    "weakUnit": null,
    "art": {
     "2": "unit.italy.cadorna.2.png",
     "3": "unit.italy.diaz.3.png",
     "4": "unit.italy.diaz.4.png"
    },
    "artWeak": null,
    "unitByBv": {
     "3": "Diaz(3)",
     "4": "Diaz(4)"
    },
    "cells": [
     {
      "pos": 1,
      "name": "Graz",
      "x": 296,
      "y": 198.6,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 2,
      "name": "Gorizia",
      "x": 281.2,
      "y": 259.8,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 3,
      "name": "Udine",
      "x": 211,
      "y": 276.2,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 4,
      "name": "Vittorio Veneto",
      "x": 141.2,
      "y": 276.7,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 5,
      "name": "Piave",
      "x": 78.6,
      "y": 294.6,
      "conf": "high",
      "namePending": false
     },
     {
      "pos": 6,
      "name": "Treviso",
      "x": 124.8,
      "y": 345.8,
      "conf": "high",
      "namePending": false
     }
    ]
   }
  },
  "shared_cells": [
   {
    "name": "Budapest",
    "pos": 1,
    "shared_by": [
     "Carpathian",
     "Romanian"
    ],
    "cx": 490.2,
    "cy": 200.7,
    "conf": "high"
   }
  ]
 },
 "CARDS": [
  {
   "id": 1,
   "no": 1,
   "name": "Second Army Out of Position",
   "nameZh": "第二集团军部署失当",
   "nameZhDraft": true,
   "nameZhNote": "奥匈第二集团军开战部署失误；亦作“位置失当”",
   "epoch": "Morning",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Carpathian, Polish",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Random +1",
   "triggers": [
    {
     "kind": "random",
     "times": 1,
     "drm": 1
    }
   ],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "-1 DRM on Polish, Carpathian",
   "notesZh": "对波兰、喀尔巴阡的攻势 -1 DRM。",
   "errata": null,
   "mods": {
    "offFront": {
     "Polish": -1,
     "Carpathian": -1
    }
   },
   "op": "none",
   "opArg": {}
  },
  {
   "id": 2,
   "no": 2,
   "name": "Drive into Galicia",
   "nameZh": "挺进加利西亚",
   "nameZhDraft": true,
   "nameZhNote": "亦作“加利西亚攻势”",
   "epoch": "Morning",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Carpathian, Polish, Romanian",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "-1 to All Offensives. No Offensives vs. Balkan",
   "notesZh": "所有攻势 -1 DRM；不得对巴尔干发动攻势。",
   "errata": null,
   "mods": {
    "offAll": -1,
    "noOffFront": [
     "Balkan"
    ]
   },
   "op": "none",
   "opArg": {}
  },
  {
   "id": 3,
   "no": 3,
   "name": "Battle of Cer",
   "nameZh": "策尔河战役",
   "nameZhDraft": true,
   "nameZhNote": "Cer=策尔河，1914 塞尔维亚战场",
   "epoch": "Morning",
   "effect": "Conduct this Serbian Battle.",
   "effectZh": "进行这场塞尔维亚战斗。",
   "advanceRaw": "Italian, Balkan, Carpathian",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Carpathian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "3",
   "actions": 3,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "cer"
   }
  },
  {
   "id": 4,
   "no": 4,
   "name": "Battle of Mons",
   "nameZh": "蒙斯战役",
   "nameZhDraft": true,
   "nameZhNote": "1914 西线",
   "epoch": "Morning",
   "effect": "Conduct this Western Theater Battle.",
   "effectZh": "进行这场西线战区战斗。",
   "advanceRaw": "Polish, Balkan, Italian",
   "advances": [
    {
     "front": "Polish",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Italian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Random",
   "triggers": [
    {
     "kind": "random",
     "times": 1,
     "drm": 0
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "mons"
   }
  },
  {
   "id": 5,
   "no": 5,
   "name": "Battle of Tannenberg",
   "nameZh": "坦能堡战役",
   "nameZhDraft": true,
   "nameZhNote": "1914 东普鲁士",
   "epoch": "Morning",
   "effect": "Conduct this Eastern Theater Battle.",
   "effectZh": "进行这场东线战区战斗。",
   "advanceRaw": "Carpathian, Polish",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "tannenberg"
   }
  },
  {
   "id": 6,
   "no": 6,
   "name": "Russian Cipher Cracked",
   "nameZh": "俄军密码破译",
   "nameZhDraft": true,
   "nameZhNote": "",
   "epoch": "Morning",
   "effect": "Receive 3 Radio Intercept markers. These can be used to cancel one enemy advance on the Romanian, Carpathian, Polish or Italian Fronts.",
   "effectZh": "获得 3 枚无线电侦听标记。每枚可取消罗马尼亚、喀尔巴阡、波兰或意大利战线上的一次敌军推进。",
   "advanceRaw": "Italian, Balkan",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "gain_marker",
   "opArg": {
    "marker": "radio",
    "n": 3
   }
  },
  {
   "id": 7,
   "no": 7,
   "name": "Drina Campaign",
   "nameZh": "德里纳河战役",
   "nameZhDraft": true,
   "nameZhNote": "Drina=德里纳河，塞尔维亚边境",
   "epoch": "Morning",
   "effect": "Conduct this Serbian Battle.",
   "effectZh": "进行这场塞尔维亚战斗。",
   "advanceRaw": "Italian, Polish",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Czech",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "drina"
   }
  },
  {
   "id": 8,
   "no": 8,
   "name": "Battle of Lodz",
   "nameZh": "罗兹战役",
   "nameZhDraft": true,
   "nameZhNote": "Łódź=罗兹，波兰",
   "epoch": "Morning",
   "effect": "Conduct this Eastern Theater Battle.",
   "effectZh": "进行这场东线战区战斗。",
   "advanceRaw": "Balkan, Romanian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Random -1",
   "triggers": [
    {
     "kind": "random",
     "times": 1,
     "drm": -1
    }
   ],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "lodz"
   }
  },
  {
   "id": 9,
   "no": 9,
   "name": "Battle of the Falkland Islands",
   "nameZh": "福克兰群岛海战",
   "nameZhDraft": true,
   "nameZhNote": "1914 南大西洋",
   "epoch": "Morning",
   "effect": "Conduct this Naval Theater Battle.",
   "effectZh": "进行这场海战战区战斗。",
   "advanceRaw": "Italian, Carpathian",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Carpathian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "falklands"
   }
  },
  {
   "id": 10,
   "no": 10,
   "name": "German 9th Army",
   "nameZh": "德军第九集团军",
   "nameZhDraft": true,
   "nameZhNote": "",
   "epoch": "Morning",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Balkan, Italian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Italian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "+1 on Polish and Carpathian",
   "notesZh": "对波兰、喀尔巴阡 +1 DRM。",
   "errata": null,
   "mods": {
    "offFront": {
     "Polish": 1,
     "Carpathian": 1
    }
   },
   "op": "none",
   "opArg": {}
  },
  {
   "id": 11,
   "no": 11,
   "name": "Putnik Reclaims Belgrade",
   "nameZh": "普特尼克收复贝尔格莱德",
   "nameZhDraft": true,
   "nameZhNote": "Putnik=拉多米尔·普特尼克，塞尔维亚元帅",
   "epoch": "Morning",
   "effect": "Conduct this Serbian Battle.",
   "effectZh": "进行这场塞尔维亚战斗。",
   "advanceRaw": "Italian, Carpathian, Balkan",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": "勘误片段指出 Advance 应为 Italian, Carpathian, and Balkan（原 manifest 缺 Balkan）；已补 Balkan。",
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "belgrade"
   }
  },
  {
   "id": 12,
   "no": 12,
   "name": "Battle of Dogger Bank",
   "nameZh": "多格尔沙洲海战",
   "nameZhDraft": true,
   "nameZhNote": "1915 北海",
   "epoch": "Mid-Day",
   "effect": "Conduct this Naval Theater Battle.",
   "effectZh": "进行这场海战战区战斗。",
   "advanceRaw": "Polish, Romanian",
   "advances": [
    {
     "front": "Polish",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Czech",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 1
    }
   ],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "dogger"
   }
  },
  {
   "id": 13,
   "no": 13,
   "name": "Czechoslovak Legion",
   "nameZh": "捷克斯洛伐克军团",
   "nameZhDraft": true,
   "nameZhNote": "WWI 在东线活动的捷克军团",
   "epoch": "Morning",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Carpathian, Polish",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Czech (x2)",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 2
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "none",
   "opArg": {}
  },
  {
   "id": 14,
   "no": 14,
   "name": "Gallipoli Campaign",
   "nameZh": "加里波利战役",
   "nameZhDraft": true,
   "nameZhNote": "1915–16 达达尼尔",
   "epoch": "Mid-Day",
   "effect": "Conduct this Near East Theater Battle.",
   "effectZh": "进行这场近东战区战斗。",
   "advanceRaw": "Balkan",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Random",
   "triggers": [
    {
     "kind": "random",
     "times": 1,
     "drm": 0
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "gallipoli"
   }
  },
  {
   "id": 15,
   "no": 15,
   "name": "Treaty of London",
   "nameZh": "伦敦条约",
   "nameZhDraft": true,
   "nameZhNote": "1915 秘密条约",
   "epoch": "Morning",
   "effect": "Move the War Status marker one to Expanded War. Add the Mid-Day cards into the Draw Pile. Place the Cadorna (2) Italian unit on its 3 space.",
   "effectZh": "将战争状态标记右移至「扩大战争」。把日中（Mid-Day）卡洗入抽牌堆。将 Cadorna(2) 意大利单位置于其第 3 格。",
   "advanceRaw": "Carpathian, Polish",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat (x2)",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 2
    }
   ],
   "actionsRaw": "3",
   "actions": 3,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "treaty_london",
   "opArg": {}
  },
  {
   "id": 16,
   "no": 16,
   "name": "Mackensen Takes Command",
   "nameZh": "马肯森接管指挥",
   "nameZhDraft": true,
   "nameZhNote": "August von Mackensen",
   "epoch": "Morning",
   "effect": "Receive 5 Mackensen markers. They can be used to roll two dice on any one attack per marker.",
   "effectZh": "获得 5 枚马肯森标记。每消耗 1 枚，可在一次攻势中掷两骰取优。",
   "advanceRaw": "Balkan, Italian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Italian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Random",
   "triggers": [
    {
     "kind": "random",
     "times": 1,
     "drm": 0
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": "xlsx 原 Effect 文本为 '+1DRM'，与规则书[9.2]及勘误帖冲突；采用勘误版（掷两骰取优，每攻势最多1枚、同回合不可用于不同Front、可与German Aid叠加）。",
   "mods": {},
   "op": "gain_marker",
   "opArg": {
    "marker": "mackensen",
    "n": 5
   }
  },
  {
   "id": 17,
   "no": 17,
   "name": "Bulgaria Joins the War",
   "nameZh": "保加利亚参战",
   "nameZhDraft": true,
   "nameZhNote": "",
   "epoch": "Mid-Day",
   "effect": "Move the War Status marker one to the right. Place the (2) Salonika unit on its 5 space. Place the Bulgarian Entry marker, granting a permanent +1DRM against Romanian track.",
   "effectZh": "将战争状态标记右移一格。将 Salonika(2) 单位置于其第 5 格。放置保加利亚参战标记：对罗马尼亚战线永久 +1 DRM。",
   "advanceRaw": "Italian, Polish",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "You may forfait this card's actions to place the Bulgarian Trench Line marker in the 4 space of the Balkan Front Track.",
   "notesZh": "可放弃本卡全部行动点，把保加利亚壕沟标记放到巴尔干战线轨的第 4 格。",
   "errata": null,
   "mods": {},
   "op": "bulgaria_joins",
   "opArg": {}
  },
  {
   "id": 18,
   "no": 18,
   "name": "Lettow Von-Vorbeck",
   "nameZh": "莱托-福尔贝克",
   "nameZhDraft": true,
   "nameZhNote": "Paul von Lettow-Vorbeck，德属东非指挥官；待核音译",
   "epoch": "Mid-Day",
   "effect": "Conduct this Miscellaneous Theater Battle.",
   "effectZh": "进行这场杂项战区战斗。",
   "advanceRaw": "Balkan, Carpathian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Carpathian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Czech",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "lettow"
   }
  },
  {
   "id": 19,
   "no": 19,
   "name": "Battle of Ctesiphon",
   "nameZh": "泰西封战役",
   "nameZhDraft": true,
   "nameZhNote": "Ctesiphon=泰西封，1915 美索不达米亚；待核音译",
   "epoch": "Mid-Day",
   "effect": "Conduct this Near East Theater Battle.",
   "effectZh": "进行这场近东战区战斗。",
   "advanceRaw": "Romanian",
   "advances": [
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "ctesiphon"
   }
  },
  {
   "id": 20,
   "no": 20,
   "name": "Strafexpedition",
   "nameZh": "惩罚远征",
   "nameZhDraft": true,
   "nameZhNote": "Strafexpedition，1916 意大利对奥匈蒂罗尔进攻，字面 punitive expedition；待核",
   "epoch": "Mid-Day",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Carpathian, Polish",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Random (x2)",
   "triggers": [
    {
     "kind": "random",
     "times": 2,
     "drm": 0
    }
   ],
   "actionsRaw": "3",
   "actions": 3,
   "actionsSpecial": null,
   "notes": "+1 on Italian",
   "notesZh": "对意大利 +1 DRM。",
   "errata": null,
   "mods": {
    "offFront": {
     "Italian": 1
    }
   },
   "op": "none",
   "opArg": {}
  },
  {
   "id": 21,
   "no": 21,
   "name": "Brusilov Offensive",
   "nameZh": "布鲁西洛夫攻势",
   "nameZhDraft": true,
   "nameZhNote": "1916",
   "epoch": "Mid-Day",
   "effect": "If the Carpathian Front is pushed back to Przemysl at the end of the turn, receive the Russia Tires marker as a Victory.",
   "effectZh": "若回合结束时喀尔巴阡战线被推回普热梅希尔（Przemyśl），获得「俄国疲惫」标记并计为 1 个胜利。",
   "advanceRaw": "Carpathian x2, Polish",
   "advances": [
    {
     "front": "Carpathian",
     "times": 2
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Czech & Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 1
    },
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "brusilov",
   "opArg": {}
  },
  {
   "id": 22,
   "no": 22,
   "name": "Romania Joins Allies",
   "nameZh": "罗马尼亚加入协约国",
   "nameZhDraft": true,
   "nameZhNote": "",
   "epoch": "Mid-Day",
   "effect": "Move the War Status marker one to the right. Place the Prezan (2) Romanian unit on its 3 space.",
   "effectZh": "将战争状态标记右移一格。将 Prezan(2) 罗马尼亚单位置于其第 3 格。",
   "advanceRaw": "Balkan, Carpathian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Carpathian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "3",
   "actions": 3,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "romania_joins",
   "opArg": {}
  },
  {
   "id": 23,
   "no": 23,
   "name": "Flamanda Maneuver",
   "nameZh": "弗拉曼达机动",
   "nameZhDraft": true,
   "nameZhNote": "Flamanda=罗马尼亚多瑙河边地名，1917；待核音译",
   "epoch": "Dusk",
   "effect": "Retreat: Romanian",
   "effectZh": "撤退：罗马尼亚战线。",
   "advanceRaw": "Italian, Balkan",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "none",
   "opArg": {}
  },
  {
   "id": 24,
   "no": 24,
   "name": "Danube Flotilla Sails",
   "nameZh": "多瑙河舰队启航",
   "nameZhDraft": true,
   "nameZhNote": "勘误修正名（原印错为 The Great Retreat）",
   "epoch": "Mid-Day",
   "effect": "Conduct this Naval Theater Battle (value 4)",
   "effectZh": "进行这场海战战区战斗（战力 4）。",
   "advanceRaw": "Balkan, Italian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Italian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "+1 on Romanian",
   "notesZh": "对罗马尼亚 +1 DRM。",
   "errata": "勘误片段确认：发行版**无「The Great Retreat」卡**；原 manifest 的 #24 名为「The Great Retreat」、效果写「移除波兰战线」均为印错。#24 实为「Danube Flotilla Sails」（海军战 value 4），Advance Balkan/Italian、Trigger None、Actions 2、+1 on Romanian 已正确。依用户裁决与勘误修正名称与效果，卡 #24 保留（共 50 张）。",
   "mods": {
    "offFront": {
     "Romanian": 1
    }
   },
   "op": "battle",
   "opArg": {
    "battle": "danube"
   }
  },
  {
   "id": 25,
   "no": 25,
   "name": "Death of Franz Josef",
   "nameZh": "弗朗茨·约瑟夫之死",
   "nameZhDraft": true,
   "nameZhNote": "1916 奥匈皇帝驾崩",
   "epoch": "Mid-Day",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Italian, Balkan, Carpathian",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Carpathian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "All",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 1
    },
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    },
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "none",
   "opArg": {}
  },
  {
   "id": 26,
   "no": 26,
   "name": "Fighting in the Trentino",
   "nameZh": "特伦蒂诺之战",
   "nameZhDraft": true,
   "nameZhNote": "Trentino，1916 意大利前线",
   "epoch": "Mid-Day",
   "effect": "Conduct this Miscellaneous Battle. The battle is modified depending upon the Italian Front's position, as per 6.3.",
   "effectZh": "进行这场杂项战斗。按 [6.3] 依意大利战线所在格修正。",
   "advanceRaw": "Carpathian, Balkan",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": "勘误片段指出 Advance 应为 Carpathian and Balkan（原 manifest 缺 Balkan）；已补 Balkan。",
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "trentino"
   }
  },
  {
   "id": 27,
   "no": 27,
   "name": "Provisional Gov. Takes Charge",
   "nameZh": "临时政府接管",
   "nameZhDraft": true,
   "nameZhNote": "俄国临时政府",
   "epoch": "Mid-Day",
   "effect": "Flip the Polish and Carpathian Fronts to their weaker side. If they are on the map, retreat them one space. If not, return them to the highest numbered space on their track.",
   "effectZh": "将波兰与喀尔巴阡战线翻至较弱一面。若在场则各后退一格；若不在场，则回到其轨道最高编号格。",
   "advanceRaw": "Balkan, Italian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Italian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "provisional_gov",
   "opArg": {}
  },
  {
   "id": 28,
   "no": 28,
   "name": "Romanian Army Reformed",
   "nameZh": "罗马尼亚军队整编",
   "nameZhDraft": true,
   "nameZhNote": "Averescu 整编",
   "epoch": "Dusk",
   "effect": "If it is still in play, flip the Romanian Front over to its Averescu (4) side. If out of play, return it to its Prezan (2) side on its 5 space.",
   "effectZh": "若罗马尼亚战线仍在场，翻至 Averescu(4) 面；若不在场，以 Prezan(2) 面回到其第 5 格。",
   "advanceRaw": "Balkan, Carpathian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Carpathian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "romanian_reformed",
   "opArg": {}
  },
  {
   "id": 29,
   "no": 29,
   "name": "Otranto Barrage",
   "nameZh": "奥特朗托封锁",
   "nameZhDraft": true,
   "nameZhNote": "Otranto Barrage，奥特朗托海峡协约国封锁",
   "epoch": "Mid-Day",
   "effect": "Conduct this Naval Theater Battle.",
   "effectZh": "进行这场海战战区战斗。",
   "advanceRaw": "Italian, Balkan, Romanian",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "otranto"
   }
  },
  {
   "id": 30,
   "no": 30,
   "name": "Nivelle Offensive",
   "nameZh": "尼韦勒攻势",
   "nameZhDraft": true,
   "nameZhNote": "1917 法军（actions 勘误由3改2）",
   "epoch": "Mid-Day",
   "effect": "Conduct this Western Theater Battle.",
   "effectZh": "进行这场西线战区战斗。",
   "advanceRaw": "Carpathian, Polish",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "3",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": "勘误片段指出 Actions 应为 2（原 manifest 写 3）；已改为 2。",
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "nivelle"
   }
  },
  {
   "id": 31,
   "no": 31,
   "name": "Kerensky Offensive",
   "nameZh": "克伦斯基攻势",
   "nameZhDraft": true,
   "nameZhNote": "1917 俄军",
   "epoch": "Dusk",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Carpathian, Polish, Romanian",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "3",
   "actions": 3,
   "actionsSpecial": null,
   "notes": "+1 DRM on Polish and Carpathian",
   "notesZh": "对波兰、喀尔巴阡 +1 DRM。",
   "errata": null,
   "mods": {
    "offFront": {
     "Polish": 1,
     "Carpathian": 1
    }
   },
   "op": "none",
   "opArg": {}
  },
  {
   "id": 32,
   "no": 32,
   "name": "Corfu Declaration",
   "nameZh": "科孚宣言",
   "nameZhDraft": true,
   "nameZhNote": "Corfu=科孚岛，1917 南斯拉夫人宣言",
   "epoch": "Dusk",
   "effect": "Increase the Battle Value of the Balkan Front by 1.",
   "effectZh": "巴尔干战线战力 +1。",
   "advanceRaw": "Italian, Balkan",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat (x2)",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 2
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "bv_plus",
   "opArg": {
    "front": "Balkan",
    "n": 1
   }
  },
  {
   "id": 33,
   "no": 33,
   "name": "Battle of Passchendaele",
   "nameZh": "帕森达勒战役",
   "nameZhDraft": true,
   "nameZhNote": "Passchendaele，1917 第三次伊普尔；亦译帕森达勒",
   "epoch": "Mid-Day",
   "effect": "Conduct this Western Theater Battle.",
   "effectZh": "进行这场西线战区战斗。",
   "advanceRaw": "Balkan, Romanian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Random",
   "triggers": [
    {
     "kind": "random",
     "times": 1,
     "drm": 0
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "passchendaele"
   }
  },
  {
   "id": 34,
   "no": 34,
   "name": "Hungarian Food Shortages",
   "nameZh": "匈牙利粮食短缺",
   "nameZhDraft": true,
   "nameZhNote": "",
   "epoch": "Mid-Day",
   "effect": "No Offensives except from German Staff Operations.",
   "effectZh": "除德军参谋行动外，本回合不得发动任何攻势。",
   "advanceRaw": "Balkan, Polish, Italian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    },
    {
     "front": "Italian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian (x2)",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 2
    }
   ],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {
    "noOffensive": true,
    "allowStaff": true
   },
   "op": "none",
   "opArg": {}
  },
  {
   "id": 35,
   "no": 35,
   "name": "German Aid",
   "nameZh": "德军援助",
   "nameZhDraft": true,
   "nameZhNote": "",
   "epoch": "Morning",
   "effect": "Receive 3 German Aid markers to be used as a +2 DRM against a Front for an entire turn.",
   "effectZh": "获得 3 枚德军援助标记，可使某条战线整回合 +2 DRM。",
   "advanceRaw": "Italian, Romanian, Balkan",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "gain_marker",
   "opArg": {
    "marker": "germanAid",
    "n": 3
   }
  },
  {
   "id": 36,
   "no": 36,
   "name": "Bolshevik Revolution",
   "nameZh": "布尔什维克革命",
   "nameZhDraft": true,
   "nameZhNote": "1917",
   "epoch": "Dusk",
   "effect": "Remove Polish and Carpathian Fronts.",
   "effectZh": "移除波兰与喀尔巴阡战线。",
   "advanceRaw": "Italian, Balkan",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "remove_fronts",
   "opArg": {
    "fronts": [
     "Polish",
     "Carpathian"
    ]
   }
  },
  {
   "id": 37,
   "no": 37,
   "name": "Caporetto Offensive",
   "nameZh": "卡波雷托战役",
   "nameZhDraft": true,
   "nameZhNote": "Caporetto，1917；亦译卡波雷托",
   "epoch": "Dusk",
   "effect": "If, at the end of the turn, the Italian Front is in the 6 space, remove it. If the Itlian Front is not removed, increase its Battle Value by 1.",
   "effectZh": "若回合结束时意大利战线在第 6 格，将其移除；若未被移除，其战力 +1。",
   "advanceRaw": "Carpathian, Balkan",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Czech",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "+1 DRM on Italian",
   "notesZh": "对意大利 +1 DRM。",
   "errata": null,
   "mods": {
    "offFront": {
     "Italian": 1
    }
   },
   "op": "caporetto",
   "opArg": {}
  },
  {
   "id": 38,
   "no": 38,
   "name": "Rommel's Alpine Korps",
   "nameZh": "隆美的阿尔卑斯军团",
   "nameZhDraft": true,
   "nameZhNote": "Rommel=年轻的埃尔温·隆美尔，时任山地部队中尉",
   "epoch": "Dusk",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Polish, Balkan, Romanian",
   "advances": [
    {
     "front": "Polish",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "3",
   "actions": 3,
   "actionsSpecial": null,
   "notes": "if all actions used against Italian, 1 otherwise. +1 DRM on Italian.",
   "notesZh": "按用户 2026-11-22 裁决：全打意大利 3 AP，打其他只有 1 AP（非意行动累计上限 1）；另对意大利 +1 DRM。",
   "errata": null,
   "mods": {
    "offFront": {
     "Italian": 1
    },
    "notePending": "【已实装 2026-11-22】#38 Notes：本回合 3 AP；全部用于意大利战线则全额可用，非意大利行动的 AP 累计上限 1（card38Allows/card38Mark）；另有对意大利 +1 DRM"
   },
   "op": "none",
   "opArg": {}
  },
  {
   "id": 39,
   "no": 39,
   "name": "Diaz Takes Command",
   "nameZh": "迪亚斯接管指挥",
   "nameZhDraft": true,
   "nameZhNote": "Armando Diaz，接替卡多尔纳",
   "epoch": "Dusk",
   "effect": "If in play, increase the Battle Value of the Italian Front by 1.",
   "effectZh": "若意大利战线在场，其战力 +1。",
   "advanceRaw": "Polish, Balkan, Romanian",
   "advances": [
    {
     "front": "Polish",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Random +1",
   "triggers": [
    {
     "kind": "random",
     "times": 1,
     "drm": 1
    }
   ],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "bv_plus_if_inplay",
   "opArg": {
    "front": "Italian",
    "n": 1
   }
  },
  {
   "id": 40,
   "no": 40,
   "name": "Focsani Armistice",
   "nameZh": "福克沙尼停战",
   "nameZhDraft": true,
   "nameZhNote": "Focsani=福克沙尼，1917 罗马尼亚与同盟国停战",
   "epoch": "Dusk",
   "effect": "If at the end of the turn the Romanian Front is at space 5, remove it.",
   "effectZh": "若回合结束时罗马尼亚战线在第 5 格，将其移除。",
   "advanceRaw": "Italian, Balkan, Polish",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "3",
   "actions": 3,
   "actionsSpecial": null,
   "notes": "+1 DRM on Romanian",
   "notesZh": "对罗马尼亚 +1 DRM。",
   "errata": null,
   "mods": {
    "offFront": {
     "Romanian": 1
    }
   },
   "op": "focsani",
   "opArg": {}
  },
  {
   "id": 41,
   "no": 41,
   "name": "Palestine Campaign",
   "nameZh": "巴勒斯坦战役",
   "nameZhDraft": true,
   "nameZhNote": "1917–18 艾伦比",
   "epoch": "Dusk",
   "effect": "Conduct this Near East Theater Battle.",
   "effectZh": "进行这场近东战区战斗。",
   "advanceRaw": "Italian, Carpathian",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Carpathian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "battle",
   "opArg": {
    "battle": "palestine"
   }
  },
  {
   "id": 42,
   "no": 42,
   "name": "Kaiserschlacht Begins",
   "nameZh": "皇帝会战开始",
   "nameZhDraft": true,
   "nameZhNote": "Kaiserschlacht 德文“皇帝战役”，1918 鲁登道夫春季攻势；待核",
   "epoch": "Dusk",
   "effect": "Place the Kaiserschlacht Phase marker. Conduct this Phase each turn.",
   "effectZh": "放置皇帝会战阶段标记。此后每回合执行该阶段。",
   "advanceRaw": "Balkan, Romanian",
   "advances": [
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "All",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 1
    },
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    },
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "4",
   "actions": 4,
   "actionsSpecial": null,
   "notes": "+1 to all Offensives including Kaiserschlacht.",
   "notesZh": "所有攻势（含皇帝会战）+1 DRM。",
   "errata": null,
   "mods": {
    "offAll": 1,
    "kaiser": 1
   },
   "op": "kaiser_begins",
   "opArg": {}
  },
  {
   "id": 43,
   "no": 43,
   "name": "Peace Feelers",
   "nameZh": "和平试探",
   "nameZhDraft": true,
   "nameZhNote": "",
   "epoch": "Dusk",
   "effect": "Retreat any 1 Front. Reduce Czech, Croat, and Hungarian loyalty by one, no ethnic cascading.",
   "effectZh": "任选 1 条战线后退一格。捷克、克罗地亚、匈牙利忠诚各 -1，不触发民族级联。",
   "advanceRaw": "None",
   "advances": [],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "3",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": "勘误片段明确指出 Actions 应为 2（原 manifest 写 3）；已改为 2。2026-11-29 用户裁决「按勘误改掉」——此前误判「勘误帖未附具体修正文字」，实际 xlsx 勘误片段第 6 条即有 `Card #43 \"Peace Feelers\" -Actions: 2`，与 #30 同格式。",
   "mods": {},
   "op": "peace_feelers",
   "opArg": {}
  },
  {
   "id": 44,
   "no": 44,
   "name": "Greece Enters the War",
   "nameZh": "希腊参战",
   "nameZhDraft": true,
   "nameZhNote": "1917",
   "epoch": "Dusk",
   "effect": "Increase the Battle Value of the Balkan Front by 1.",
   "effectZh": "巴尔干战线战力 +1。",
   "advanceRaw": "Carpathian, Balkan",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "2",
   "actions": 2,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "bv_plus",
   "opArg": {
    "front": "Balkan",
    "n": 1
   }
  },
  {
   "id": 45,
   "no": 45,
   "name": "War Weariness",
   "nameZh": "战争疲敝",
   "nameZhDraft": true,
   "nameZhNote": "亦作“战争疲惫”",
   "epoch": "Dusk",
   "effect": "Place the War Weariness marker in its box.",
   "effectZh": "将战争疲敝标记放入其格。",
   "advanceRaw": "Roll a die, on a 1 Advance Polish, 2 Balkan, 3 or 4 Italian, 5 or 6 Romanian and Carpathian",
   "advances": [],
   "retreats": [],
   "triggerRaw": "All",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 1
    },
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    },
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "0",
   "actions": 0,
   "actionsSpecial": null,
   "notes": "No Actions Allowed",
   "notesZh": "本回合不得执行任何行动。",
   "errata": null,
   "mods": {
    "noActions": true
   },
   "op": "war_weariness",
   "opArg": {}
  },
  {
   "id": 46,
   "no": 46,
   "name": "Dismissal of Conrad",
   "nameZh": "康拉德被解职",
   "nameZhDraft": true,
   "nameZhNote": "Conrad von Hötzendorf，奥匈总参谋长",
   "epoch": "Dusk",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Italian, Carpathian",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Carpathian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "3",
   "actions": 3,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "none",
   "opArg": {}
  },
  {
   "id": 47,
   "no": 47,
   "name": "Flight Over Vienna",
   "nameZh": "飞越维也纳",
   "nameZhDraft": true,
   "nameZhNote": "协约国飞机飞越/轰炸维也纳",
   "epoch": "Dusk",
   "effect": "Receive the Flight Over Vienna defeat.",
   "effectZh": "获得「维也纳上空的飞行」失败标记（计 1 个败）。",
   "advanceRaw": "Italian, Romanian, Polish",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    },
    {
     "front": "Polish",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Hungarian",
   "triggers": [
    {
     "kind": "nation",
     "nation": "hungarian",
     "times": 1
    }
   ],
   "actionsRaw": "1",
   "actions": 1,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "flight_over_vienna",
   "opArg": {}
  },
  {
   "id": 48,
   "no": 48,
   "name": "D'Esperey Breaks Out",
   "nameZh": "德斯佩雷突破",
   "nameZhDraft": true,
   "nameZhNote": "Franchet d'Esperey，协约国巴尔干攻势",
   "epoch": "Dusk",
   "effect": "Advance the Balkan Front a box, regardless of the Bulgarian Trenches, then take 1 Action. If the Action does not result in the Balkan Front being pushed back, repeat the procedure until the Balkan Front is either successfully pushed back or Advances into Vienna. If the Balkan Front ends the turn in or ahead of the 4 box, remove the Bulgarian Entry and Trench modifiers, if in place.",
   "effectZh": "无视保加利亚壕沟，将巴尔干战线推进一格，然后获得 1 个行动点。若该行动未能击退巴尔干战线，重复此流程，直到它被击退或推进至维也纳。若巴尔干战线在回合结束时位于第 4 格或更前，移除保加利亚参战与壕沟修正。",
   "advanceRaw": "",
   "advances": [],
   "retreats": [],
   "triggerRaw": "Croat",
   "triggers": [
    {
     "kind": "nation",
     "nation": "croat",
     "times": 1
    }
   ],
   "actionsRaw": "*",
   "actions": 1,
   "actionsSpecial": {
    "fixed": 1,
    "note": "卡面 Actions 列为 *，依 Effect「take 1 Action」取 1；后续循环每次再给 1 AP"
   },
   "notes": "",
   "notesZh": "",
   "errata": "Actions 列 '*'，由 Effect 文本 'take 1 Action' 提取为 1（详见该卡 Effect 的特殊循环流程）。",
   "mods": {},
   "op": "desperey",
   "opArg": {}
  },
  {
   "id": 49,
   "no": 49,
   "name": "National Parliament Reconvened",
   "nameZh": "国民议会重新召开",
   "nameZhDraft": true,
   "nameZhNote": "奥匈帝国议会重开",
   "epoch": "Dusk",
   "effect": "Each National Readjustment is automatically successful. Is not applicable to German Staff Operations expended.",
   "effectZh": "每次民族忠诚调整自动成功。不适用于已消耗的德军参谋行动。",
   "advanceRaw": "Carpathian, Balkan, Romanian, Italian",
   "advances": [
    {
     "front": "Carpathian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    },
    {
     "front": "Romanian",
     "times": 1
    },
    {
     "front": "Italian",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "None",
   "triggers": [],
   "actionsRaw": "3",
   "actions": 3,
   "actionsSpecial": null,
   "notes": "",
   "notesZh": "",
   "errata": null,
   "mods": {},
   "op": "parliament",
   "opArg": {}
  },
  {
   "id": 50,
   "no": 50,
   "name": "Czech Declaration of Independence",
   "nameZh": "捷克独立宣言",
   "nameZhDraft": true,
   "nameZhNote": "1918",
   "epoch": "Dusk",
   "effect": "No Event this turn.",
   "effectZh": "本回合无事件。",
   "advanceRaw": "Italian, Balkan",
   "advances": [
    {
     "front": "Italian",
     "times": 1
    },
    {
     "front": "Balkan",
     "times": 1
    }
   ],
   "retreats": [],
   "triggerRaw": "Czech",
   "triggers": [
    {
     "kind": "nation",
     "nation": "czech",
     "times": 1
    }
   ],
   "actionsRaw": "*",
   "actions": null,
   "actionsSpecial": {
    "dynamic": "czechLoyalty",
    "note": "勘误：Actions = 当前 Czech Loyalty（0–3），非 0–4"
   },
   "notes": "Keep rolling for Czech loyalty until it enters Revolt or the marker does not move down. Actions equal to Czech Loyalty, (0-4)",
   "notesZh": "持续为捷克忠诚掷骰，直到它进入叛乱或标记不再左移。行动点 = 捷克当前忠诚值（0–3）。",
   "errata": "Actions 列 '*'，Notes 原写 (0-4)；勘误帖指出应为 (0-3)。采用 0-3。Actions 动态 = 当前 Czech Loyalty 值。",
   "mods": {},
   "op": "czech_declaration",
   "opArg": {}
  }
 ],
 "BATTLES": {
  "cer": {
   "zh": "策尔河战役",
   "theater": "Serbian",
   "bv": 5,
   "resource": false
  },
  "mons": {
   "zh": "蒙斯战役",
   "theater": "Western",
   "bv": 4,
   "resource": true
  },
  "tannenberg": {
   "zh": "坦能堡战役",
   "theater": "Eastern",
   "bv": 2,
   "resource": true
  },
  "drina": {
   "zh": "德里纳河战役",
   "theater": "Serbian",
   "bv": 3,
   "resource": false
  },
  "lodz": {
   "zh": "罗兹战役",
   "theater": "Eastern",
   "bv": 3,
   "resource": true
  },
  "falklands": {
   "zh": "福克兰群岛海战",
   "theater": "Naval",
   "bv": 5,
   "resource": true
  },
  "belgrade": {
   "zh": "普特尼克收复贝尔格莱德",
   "theater": "Serbian",
   "bv": 4,
   "resource": false
  },
  "dogger": {
   "zh": "多格尔沙洲海战",
   "theater": "Naval",
   "bv": 4,
   "resource": true
  },
  "gallipoli": {
   "zh": "加里波利战役",
   "theater": "Near East",
   "bv": 3,
   "resource": true
  },
  "lettow": {
   "zh": "莱托-福尔贝克",
   "theater": "Misc",
   "bv": 2,
   "resource": false
  },
  "ctesiphon": {
   "zh": "泰西封战役",
   "theater": "Near East",
   "bv": 3,
   "resource": true
  },
  "danube": {
   "zh": "多瑙河舰队启航",
   "theater": "Naval",
   "bv": 4,
   "resource": true
  },
  "trentino": {
   "zh": "特伦蒂诺之战",
   "theater": "Misc",
   "bv": 3,
   "resource": false,
   "positional": true
  },
  "otranto": {
   "zh": "奥特朗托封锁",
   "theater": "Naval",
   "bv": 4,
   "resource": true
  },
  "nivelle": {
   "zh": "尼韦勒攻势",
   "theater": "Western",
   "bv": 3,
   "resource": true
  },
  "passchendaele": {
   "zh": "帕森达勒战役",
   "theater": "Western",
   "bv": 4,
   "resource": true
  },
  "palestine": {
   "zh": "巴勒斯坦战役",
   "theater": "Near East",
   "bv": 5,
   "resource": true
  }
 },
 "THEATERS": {
  "Western": {
   "zh": "西线",
   "resourceCap": 2,
   "battleCap": 3
  },
  "Naval": {
   "zh": "海战",
   "resourceCap": 2,
   "battleCap": 4
  },
  "Eastern": {
   "zh": "东线 / 近东",
   "resourceCap": 2,
   "battleCap": 5
  },
  "Serbian": {
   "zh": "塞尔维亚（杂项）",
   "resourceCap": 0,
   "battleCap": 0
  },
  "Misc": {
   "zh": "杂项",
   "resourceCap": 0,
   "battleCap": 0
  }
 },
 "THEATER_OF": {
  "Near East": "Eastern"
 },
 "KAISER": [
  {
   "no": 1,
   "flag": "德",
   "bv": 3
  },
  {
   "no": 2,
   "flag": "德",
   "bv": 3
  },
  {
   "no": 3,
   "flag": "法",
   "bv": 4
  },
  {
   "no": 4,
   "flag": "英",
   "bv": 4
  },
  {
   "no": 5,
   "flag": "美",
   "bv": 5
  },
  {
   "no": 6,
   "flag": "美",
   "bv": 5
  }
 ],
 "NIR": {
  "czech": 4,
  "croat": 3,
  "hungarian": 2
 },
 "NATION_ZH": {
  "czech": "捷克",
  "croat": "克罗地亚",
  "hungarian": "匈牙利"
 },
 "NATION_ORDER": [
  "czech",
  "croat",
  "hungarian"
 ],
 "WAR_STATUS": [
  "Mobilization（动员）",
  "Expanded War（扩大战争）",
  "Total War（总体战）",
  "Great War（大战）"
 ],
 "CONST": {
  "nwStart": 0,
  "nwMin": -5,
  "nwDefeat": -6,
  "loyalMax": 3,
  "revolt": 0,
  "fortressStart": 3,
  "fortressMax": 3,
  "resourceMax": 6,
  "resourceCost": 2,
  "refortifyCost": 2,
  "greatRetreatCost": 2,
  "radioMax": 3,
  "germanAidMax": 3,
  "mackensenMax": 5,
  "vienna": 0,
  "udinePos": 3,
  "piavePos": 5,
  "przemyslPos": 4
 },
 "VP_TABLE": [
  {
   "max": 8,
   "zh": "战术胜利 Tactical Victory"
  },
  {
   "max": 17,
   "zh": "边际胜利 Marginal Victory"
  },
  {
   "max": 22,
   "zh": "战役胜利 Operational Victory"
  },
  {
   "max": 30,
   "zh": "战略胜利 Strategic Victory"
  },
  {
   "max": 1000000,
   "zh": "国际胜利 International Victory"
  }
 ],
 "VIENNA_TABLE": [
  {
   "max": 3,
   "zh": "惨胜 Pyrrhic Victory"
  },
  {
   "max": 13,
   "zh": "战略僵持 Strategic Stalemate"
  },
  {
   "max": 28,
   "zh": "边际失败 Marginal Defeat"
  },
  {
   "max": 39,
   "zh": "战略失败 Strategic Defeat"
  },
  {
   "max": 1000000,
   "zh": "毁灭性失败 Crushing Defeat"
  }
 ],
 "STRATEGIC_SITES": [
  {
   "name": "Debrecen",
   "front": "Carpathian",
   "pos": 2,
   "value": 1
  },
  {
   "name": "Budapest",
   "front": "Carpathian",
   "pos": 1,
   "value": 2,
   "shared": "Romanian"
  },
  {
   "name": "Przemysl",
   "front": "Carpathian",
   "pos": 4,
   "value": 2,
   "conditional": "fortressDestroyed"
  },
  {
   "name": "Bucharest",
   "front": "Romanian",
   "pos": 3,
   "value": 1
  }
 ],
 "PHASES": [
  {
   "id": "headline",
   "zh": "头条",
   "ref": "[4.0-1]"
  },
  {
   "id": "event",
   "zh": "事件结算",
   "ref": "[6.0]"
  },
  {
   "id": "movement",
   "zh": "军队移动",
   "ref": "[7.0]"
  },
  {
   "id": "loyalty",
   "zh": "忠诚调整",
   "ref": "[8.0]"
  },
  {
   "id": "action",
   "zh": "玩家行动",
   "ref": "[9.0]"
  },
  {
   "id": "kaiser",
   "zh": "皇帝会战",
   "ref": "[10.0]"
  },
  {
   "id": "fortress",
   "zh": "要塞削弱",
   "ref": "[7.3]"
  },
  {
   "id": "will",
   "zh": "国家意志",
   "ref": "[11.0]"
  }
 ],
 "NOTES": [
  "【已确认 2026-11-13】Polish / Carpathian 弱面 BV（卡 #27 翻面目标）= 2 / 3：据用户导出的算子板切图（板 B：Provisional 2、Brusilov Provisional 3）实物读数，规则层翻面时直接落到弱面 BV 与弱面单位名。",
  "【已闭合 2026-11-21】Czech / Croat / Hungarian NIR（Support）骰面点数 = 4 / 3 / 2：由算子实物 art/he/counters/nation.{czech.4,croat.3,hung.2}.png 明印 \"Support 4/3/2\" 确认（板面骰图标 pip 低分辨率读不准，数值以算子为准）。",
  "【已闭合 2026-11-21】Czech / Hungarian Revolt 框文字：规则书 §8.3.2 明文（Czech 对 Polish/Carpathian −1；Hungarian 对 Romanian/Carpathian −1），代码 revoltDrmValue() 与之一致；版图该处只有轨道格无框文字，以规则书为准，无需实物截图。",
  "【已确认 2026-11-13】卡 ↔ 命名战斗绑定按同名匹配：Nivelle BV = 3（算子板切图实物读数为 3，此前 2/3 存疑已闭合）；塞尔维亚 Cer5 / Belgrade4 / Drina3 已由同一批切图确认。2026-11-29 用户裁决「那就按卡名算」→ 17 场 pending 全部取消，不再等卡面复核。",
  "【已确认 2026-11-13】Italian 双 +1（#37/#39）的物理上限 = 4：算子板切图存在 Cadorna3 与 Diaz4 两枚，故 #37/#39 为 Cadorna2 → Diaz3 → Diaz4 三级链，非两级。",
  "【已实装 2026-11-22】#38 Notes 按用户裁决：全打意大利=3 AP、打其他=1 AP；非意行动 AP 累计上限 1（card38Allows 前置拦截、card38Mark 记账），意大利攻势不设限；对意大利 +1 DRM 照旧。无卡面图可终核，按用户口径定案。",
  "【待核】#43 勘误帖未附修正文字，保留社区卡表原数据。",
  "【已定案 2026-11-29】#21「Carpathian 被推回 Przemysl」= 回合结束时 Carpathian pos ≤ 4（退到 Przemyśl 该格或更前即算）；#47「Flight Over Vienna defeat」= 加入 1 个 Defeat（另有同名算子标记）。均经用户裁决。",
  "【待核】#48 D'Esperey 循环流程在电子版简化为「推进 Balkan 1 格 → 给 1 AP → 若该行动未把 Balkan 击退则重复」，上限 20 次防死循环。",
  "【待核】[7.4] 保加利亚壕沟掷骰规则书未给阈值，本版按 [7.5] Isonzo 同口径「掷骰 < Balkan BV」推定，命中时写 [待核] 日志。",
  "【待核】War Status 右移卡：01 文档写 #15/#17/#21，卡表实际为 #15/#17/#22；按卡表明文实装。",
  "【待核】事件卡中文译名取自 05 草案，未经用户裁定，界面标「译名草案」；卡名以英文原文为准。",
  "【已实装 2026-11-13】算子贴图全套 76 枚（art/he/counters/，清单见 _manifest.json）：14 枚军队算子按 (战线, BV, 弱面) 选面；要塞 4 态（3/3 · 2/3 · 1/3 · Destroyed）；18 枚离屏战斗 + Russia Tires；皇帝会战 6 枚；民族 Support/Revolt 6 枚；Resources / German Aid / War Status / War Weariness / Bulgarian Entry / 壕沟 / National Will 等标记。无映射的 BV 组合仍回落 CSS 算子。",
  "【挂起·不做 2026-11-29】HE 计数器 GUID（用户「挂掉，不管 TTS」）/ 卡面图与 headline 史实文字（无实体卡素材）/ 版图 AH 旗全量扫描（纯组件核对，规则层无按旗判定）——三项均不影响可玩，退出待办清单，界面继续用英文卡名 + 事件正文 + 算子贴图。",
  "【已实装】可选规则 [13.0] 七条（Historical Game / Coalition / War Weariness / Treaty of Spa / Emergency Aid / Przemyśl Must Hold / Fair Weather Friends），创建页勾选、默认全关 = 核心规则；编号 13.1–13.7 与 type 归类为电子版自编（规则书 [13.0] 未分条，只标 Handicap / Advantage / Neutral）。",
  "【未实装】双人合战 [14.0]（Iron Cross 卡、Berlin-Baghdad Railroad、跨图 Off-Map Battle、双人皇帝会战、Russian Exit）——本模组为单人 RTT，仅作扩展预留。"
 ],
 "OPTIONAL": [
  {
   "id": "13.1",
   "key": "historical",
   "name": "The Historical Game",
   "type": "Neutral",
   "ref": "[13.0]",
   "text": "50 张事件卡按编号 #1→#50 顺序打出，不洗混；War Status 加牌节点不再洗入 Mid-Day / Dusk，直接按编号顺延。"
  },
  {
   "id": "13.2",
   "key": "coalition",
   "name": "Coalition Victory / Defeat",
   "type": "Neutral",
   "ref": "[13.0]",
   "text": "皇帝会战六战全 Victory → 以 Coalition Victory 结束；六战全 Defeat → 以 Coalition Defeat 结束。"
  },
  {
   "id": "13.3",
   "key": "war_weariness_opt",
   "name": "War Weariness（Handicap）",
   "type": "Handicap",
   "ref": "[13.0]",
   "text": "所有 [8.1] 忠诚检定与 [9.6] 忠诚提升尝试 -1 DRM（与卡 #45 的 War Weariness 标记是两回事，二者可叠加）。"
  },
  {
   "id": "13.4",
   "key": "treaty_spa",
   "name": "Treaty of Spa（Handicap）",
   "type": "Handicap",
   "ref": "[13.0]",
   "text": "「Kaiserschlacht Begins」(#42) 或「Peace Feelers」(#43) 抽出后，本局不可再使用 German Aid 标记。"
  },
  {
   "id": "13.5",
   "key": "emergency_aid",
   "name": "Emergency Aid（Advantage）",
   "type": "Advantage",
   "ref": "[13.0]",
   "text": "国家意志阶段若将因 NW ≤ -6 崩溃，可耗 1 枚离屏 Resources 放入 Victories 盒以避免失败；仅在此举否则将败时可用。"
  },
  {
   "id": "13.6",
   "key": "przemysl_hold",
   "name": "Przemyśl Must Hold（Handicap）",
   "type": "Handicap",
   "ref": "[13.0]",
   "text": "要塞一旦 Destroyed，Przemyśl 两枚 Strategic Site 标记全作 Defeats，且本局不可再重建（陷落前仍可按 [9.7] 加固）。"
  },
  {
   "id": "13.7",
   "key": "fair_weather",
   "name": "Fair Weather Friends（Neutral）",
   "type": "Neutral",
   "ref": "[13.0]",
   "text": "National Will < -3 时 [8.1] 忠诚检定与 [9.6] 提升尝试 -1 DRM；NW > 3 时 +1 DRM。"
  }
 ]
}
return DATA
})
