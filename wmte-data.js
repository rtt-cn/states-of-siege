/* 我们必须禀报天皇 (WMTE) · 数据层 —— 自动生成，请勿手改
   由 我们必须禀报天皇/_work/tools/build_wmte_data.py 生成；改数据请改脚本或源 Markdown。
   UMD：CommonJS 走 module.exports（平台回放用 Function(module,exports,require,src) 加载）。 */
;(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory()
  else root.WMTE_DATA = factory()
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict"
  var D = {
  "VERSION": "0.10.0-wmte-data-3",
  "VERSION_POLICY": {
    "rules_source": "02_规则书-中文.md（粉丝汉化 v1-0 标准版 [1.0]-[13.0]）",
    "expansion_source": "03_扩展规则-中文.md（Doolittle to Downfall [1.0]-[14.0]）",
    "priority": "规则书 》辅助卡 》基础卡；本剧本暂无辅助卡中文版，最高优先级即规则书译本",
    "pending_rule": "未经确认的数值/译名/坐标一律 null|pending + NOTES 登记 + [待核] 日志，绝不臆造",
    "generated_by": "我们必须禀报天皇/_work/tools/build_wmte_data.py（生成物，请勿手改）",
    "generated_at": "2026-11-29T20:32:08+08:00"
  },
  "SCENARIO": {
    "id": "wmte",
    "zh": "我们必须禀报天皇",
    "name": "我们必须禀报天皇",
    "sub": "1941-1945 太平洋战争 · 单人 · 60 张事件卡（标准版 + 扩展包）",
    "board": "board.jpg"
  },
  "EPOCHS": {
    "early": [
      1,
      19
    ],
    "mid": [
      20,
      40
    ],
    "late": [
      41,
      60
    ]
  },
  "BOARD": {
    "w": 7500,
    "h": 4852,
    "img": "art/wmte/board.jpg",
    "printMap": "MapForPrintingV1a.jpg",
    "printMapWH": [
      5100,
      3300
    ],
    "note": "board.jpg 与 Map.jpg 同源 1:1；与印刷版等比（差异 0.94px，可互校）",
    "measuredAt": "2026-11-10",
    "session": "S2（P2 版图实测）",
    "statusLegend": {
      "measured": "色块/投影/填充掩膜实测（种子区域生长→填充bbox中心）；机器精化，verified_by 留空待人工复看（精度约≤50px，非≤10px；红线：核不过不回填）",
      "estimated": "flood 精化候选或 S2 标签重心/网格实读；仅作显示锚点，待边框色掩膜终核",
      "manual": "人工在地图上对印刷格拖框核对（2026-11-29，map-annotator 导出）；以人眼对印刷格为准，优先于机器实测"
    },
    "boxes": [
      {
        "id": "available_kamikaze",
        "zh": "神风可用格",
        "en": "AVAILABLE KAMIKAZES",
        "x0": 590,
        "y0": 74,
        "x1": 1824,
        "y1": 545,
        "note": "绿色圆角框；[6.5] 神风标记放此处"
      },
      {
        "id": "available_fortification",
        "zh": "防御工事可用格",
        "en": "AVAILABLE FORTIFICATIONS",
        "x0": 3976,
        "y0": 2838,
        "x1": 4570,
        "y1": 3213,
        "note": "红白放射条框；[8.4.1] 可用防御工事单位放此处"
      },
      {
        "id": "us_subs",
        "zh": "美国潜艇档位",
        "en": "U.S. SUBS / OIL DRM",
        "x0": 4174,
        "y0": 1160,
        "x1": 4535,
        "y1": 1507,
        "note": "单槽而非多格轨道：印刷只有「0」圈；[8.5.3] 的 1/2 档由标记面表示（版面无 1/2 格）"
      },
      {
        "id": "japan_home",
        "zh": "日本本土（格 0）",
        "en": "JAPAN",
        "x0": 3176,
        "y0": 705,
        "x1": 3695,
        "y1": 1266,
        "note": "五条战线共同终点格 0；VASSAL 本土要塞落点 (3445,1000) 与本框中心 (3435,985) 吻合"
      }
    ],
    "resourceTracks": {
      "army": {
        "cells": [
          {
            "pos": 0,
            "x": 4300,
            "y": 296,
            "coordStatus": "estimated",
            "method": "格中心实测（印刷 0 在图标下）",
            "note": "0 格为宽格（4183..4845），印刷「0」在图标正下方 x≈4298；VASSAL 威望标记落在 4545（偏 245px，应是手摆偏位），回填取印刷 0"
          },
          {
            "pos": 1,
            "x": 5025,
            "y": 296,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 2,
            "x": 5355,
            "y": 296,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 3,
            "x": 5685,
            "y": 296,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 4,
            "x": 6014,
            "y": 296,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 5,
            "x": 6344,
            "y": 296,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 6,
            "x": 6673,
            "y": 296,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          }
        ],
        "max": 6,
        "grid_note": "三行共用 x 栅格；行带实测 ARM 147-446 / PRE 481-780 / OIL 815-1113（x=6300 剖面）"
      },
      "prestige": {
        "cells": [
          {
            "pos": 0,
            "x": 4300,
            "y": 630,
            "coordStatus": "estimated",
            "method": "格中心实测（印刷 0 在图标下）",
            "note": "0 格为宽格（4183..4845），印刷「0」在图标正下方 x≈4298；VASSAL 威望标记落在 4545（偏 245px，应是手摆偏位），回填取印刷 0"
          },
          {
            "pos": 1,
            "x": 5025,
            "y": 630,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 2,
            "x": 5355,
            "y": 630,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 3,
            "x": 5685,
            "y": 630,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 4,
            "x": 6014,
            "y": 630,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 5,
            "x": 6344,
            "y": 630,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 6,
            "x": 6673,
            "y": 630,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          }
        ],
        "max": 6,
        "grid_note": "三行共用 x 栅格；行带实测 ARM 147-446 / PRE 481-780 / OIL 815-1113（x=6300 剖面）"
      },
      "oil": {
        "cells": [
          {
            "pos": 0,
            "x": 4300,
            "y": 964,
            "coordStatus": "estimated",
            "method": "格中心实测（印刷 0 在图标下）",
            "note": "0 格为宽格（4183..4845），印刷「0」在图标正下方 x≈4298；VASSAL 威望标记落在 4545（偏 245px，应是手摆偏位），回填取印刷 0"
          },
          {
            "pos": 1,
            "x": 5025,
            "y": 964,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 2,
            "x": 5355,
            "y": 964,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 3,
            "x": 5685,
            "y": 964,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 4,
            "x": 6014,
            "y": 964,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 5,
            "x": 6344,
            "y": 964,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          },
          {
            "pos": 6,
            "x": 6673,
            "y": 964,
            "coordStatus": "measured",
            "method": "色块/投影实测（≤10px）",
            "note": ""
          }
        ],
        "max": 6,
        "grid_note": "三行共用 x 栅格；行带实测 ARM 147-446 / PRE 481-780 / OIL 815-1113（x=6300 剖面）"
      }
    },
    "fronts": {
      "china": {
        "zh": "中国",
        "cells": [
          {
            "pos": 1,
            "en": "Manchuria",
            "zh": "满洲",
            "x": 2750,
            "y": 294,
            "coordStatus": "measured",
            "method": "蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心",
            "frame": "regular",
            "island": false,
            "note": "精化实测 bbox 290x176 area 8777（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(2797,176), 偏差100px, 待人工复看 | WMTE坐标纠错2026-11-13：蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心；与已核格校准中位偏差 17.7px）；原值 (2533,484) 为相邻蓝框粘连后的连通域重心（h≈157px），偏下 288px",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 2533,
            "prev_y": 484,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 2,
            "en": "Beijing",
            "zh": "北京",
            "x": 2355,
            "y": 661,
            "coordStatus": "measured",
            "method": "蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心",
            "frame": "regular",
            "island": false,
            "note": "精化实测 bbox 200x112 area 5576（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(2121,608), 偏差183px, 待人工复看 | WMTE坐标修正2026-11-13：蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心；与 21 个已核格校准中位偏差 17.7px）；原值 (1906,800) 与 Hubei 蓝圈错配（两值相距 8px 同落 Hubei 格），本轮纠正",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 1906,
            "prev_y": 800,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 3,
            "en": "Hubei",
            "zh": "湖北",
            "x": 1905,
            "y": 867,
            "coordStatus": "measured",
            "method": "蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心",
            "frame": "regular",
            "island": false,
            "note": "仅 2 块碎片，重心可能偏向邻格一侧 | 精化实测 bbox 398x198 area 25314（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1958,670), 偏差143px, 待人工复看 | WMTE坐标修正2026-11-13：蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心；与 21 个已核格校准中位偏差 17.7px）；原值 (1898,800) 落在格上沿文字区，内域中心下移",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 1898,
            "prev_y": 800,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 4,
            "en": "Hunan",
            "zh": "湖南",
            "x": 2210,
            "y": 1316.3,
            "coordStatus": "manual",
            "method": "用户蓝圈漏画此格（用户已确认）；沿用 2026-11-13 视觉读点，未做推算",
            "frame": "regular",
            "island": false,
            "note": "VASSAL 中国落点 (2205,1355) 与本法差 37px | 精化实测 bbox 55x113 area 3859（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(2213,1314), 偏差41px, 待人工复看 | WMTE坐标修正2026-11-13：用户蓝圈漏画此格（用户已确认）；保留既有视觉读点，未做推算",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 2173,
            "prev_y": 1304,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 5,
            "en": "Guizhou",
            "zh": "贵州",
            "x": 1764.3,
            "y": 1543.9,
            "coordStatus": "manual",
            "method": "蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心",
            "frame": "regular",
            "island": false,
            "note": "精化实测 bbox 220x92 area 3731（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1831,1373), 偏差111px, 待人工复看 | WMTE坐标修正2026-11-13：蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心；与 21 个已核格校准中位偏差 17.7px）；原值 (1781,1473) 偏差 9px，同法复算一致",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 1789,
            "prev_y": 1476,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 6,
            "en": "Yunnan",
            "zh": "云南",
            "x": 1434.3,
            "y": 980.1,
            "coordStatus": "manual",
            "method": "蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心",
            "frame": "allied_fortified",
            "island": false,
            "note": "黑虚线框＝Allied Fortified Space（-1 DRM） | 精化实测 bbox 40x120 area 3116（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1414,968), 偏差20px, 待人工复看 | WMTE坐标纠错2026-11-13：蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心；与已核格校准中位偏差 17.7px）；原值 (1339,1223) 为 Yunnan+Chongqing 蓝框粘连重心（h≈166px），偏下 228px",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 1422,
            "prev_y": 1011,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 7,
            "en": "Chongqing",
            "zh": "重庆",
            "x": 1285.9,
            "y": 1484.4,
            "coordStatus": "manual",
            "method": "蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心",
            "frame": "knock_out",
            "island": false,
            "note": "红实线框＝Knock-Out Blow Space（-2 DRM、2 行动＋1 石油） | 放大窗精化 bbox 345x215 area 38521（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1261,1423), 偏差31px, 待人工复看 | WMTE坐标修正2026-11-13：蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心；与 21 个已核格校准中位偏差 17.7px）；原值 (1271,1453) 偏差 9px，同法复算一致",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 1264,
            "prev_y": 1448,
            "remeasured_at": "2026-11-29"
          }
        ]
      },
      "nimitz": {
        "zh": "尼米兹",
        "cells": [
          {
            "pos": 1,
            "en": "Okinawa",
            "zh": "冲绳",
            "x": 3165.2,
            "y": 1812,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "island",
            "island": true,
            "note": "2026-11-11 目视复核：S2 旧值 (3100,1700) 落在 OKINAWA 印刷字上（文字块重心），深绿椭圆（Island Space）在其下方，目测中心约 (3125,1785)（bbox 约 2930-3320 × 1610-1960），按显示锚点语义更新坐标。机器掩膜终测不可行：椭圆填充为灰绿(85-126,111-143,99-128)且与 teal 航道带(56,96,92)色域重叠、中央大数字 1 干扰，Iwo Jima 参考色法亦失败（其中心采样为数字深色）。仍 estimated 待人工复看。 | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(3125,1785), 偏差22px, 待人工复看",
            "prev_x": 3122,
            "prev_y": 1812,
            "remeasured_at": "2026-11-29",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13"
          },
          {
            "pos": 2,
            "en": "Iwo Jima",
            "zh": "硫黄岛",
            "x": 3779.3,
            "y": 1729.3,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "island",
            "island": true,
            "note": "同上 | 精化实测 bbox 100x139 area 3878（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(3776,1726), 偏差0px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 3767,
            "prev_y": 1717,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 3,
            "en": "Marianas",
            "zh": "马里亚纳",
            "x": 3936.4,
            "y": 2406.7,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "island",
            "island": true,
            "note": "同上 | 精化实测 bbox 331x263 area 69496（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(3735,2644), 偏差203px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 3900,
            "prev_y": 2312,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 4,
            "en": "Marshalls",
            "zh": "马绍尔",
            "x": 5150,
            "y": 2807,
            "coordStatus": "measured",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "island",
            "island": true,
            "note": "同上 | 放大窗精化 bbox 193x77 area 3145（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(5141,2670), 偏差120px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 5141,
            "prev_y": 2670,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 5,
            "en": "Solomons",
            "zh": "所罗门",
            "x": 4574.8,
            "y": 3714.2,
            "coordStatus": "manual",
            "method": "目视椭圆格中心（5× 放大图判读",
            "frame": "island",
            "island": true,
            "note": "[8.4.1] 明文「Solomons 区域＝Nimitz 轨道区域 5」 | 精化实测 bbox 100x98 area 2625（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(4008,3593), 偏差519px, 待人工复看 | WMTE坐标修正2026-11-13：目视椭圆格中心（5× 放大图判读；蓝框闭合但 flood 受航道带干扰未采信机器值）",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 4476,
            "prev_y": 3634,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 6,
            "en": "New Hebrides",
            "zh": "新赫布里底",
            "x": 5165.1,
            "y": 4287.1,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "精化实测 bbox 596x438 area 63433（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(4608,3835), 偏差134px, 待人工复看 | 2026-11-29 S-E：用户裁决「只有尼米兹1-5和麦克阿瑟1-2是圆形岛屿」→ 本格非圆形区域（矩形/多边形），frame 由 island 改 regular，island=false；岛屿类规则判定改看 island 字段",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 4628,
            "prev_y": 3713,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 7,
            "en": "Midway",
            "zh": "中途岛",
            "x": 5928,
            "y": 1617,
            "coordStatus": "measured",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "2026-11-11 掩膜实测：绿框（含 MIDWAY/7/日文名）双种子候选 (5884,1590) bbox 425x345 与 (5889,1578) bbox 413x320 一致，取 (5889,1578)（area 43663）。已知偏差：掩膜底部含日文名光晕（目测框 5735-6105 × 1410-1675，中心约 (5920,1545)，与机器值差约 40px，均在 ≤50px 精度带）。旧值 (5800,1470) 落在 MIDWAY 白字上偏上偏左。verified_by 留空待人工复看。 | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(5889,1578), 偏差50px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 5889,
            "prev_y": 1578,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 8,
            "en": "Hawaii",
            "zh": "夏威夷",
            "x": 7031,
            "y": 2105,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "hawaii_fortified",
            "island": false,
            "note": "红虚线框＝Hawaiian Islands Fortified Space（-2 DRM） | 精化实测 bbox 296x272 area 30138（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(7015,2045), 偏差40px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 6994,
            "prev_y": 2068,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 9,
            "en": "West Coast",
            "zh": "西海岸",
            "x": 7151,
            "y": 858.3,
            "coordStatus": "manual",
            "method": "蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心",
            "frame": "knock_out",
            "island": false,
            "note": "贴右边界，红实线粗边框（图例=Knock-Out Blow -2DRM+2行动1石油），2026-11-11 读图确认=knock_out；精化实测 bbox 422x409 area 56848（坐标待人工复看）。 | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(7238,764), 偏差168px, 待人工复看 | WMTE坐标纠错2026-11-13：蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心；与已核格校准中位偏差 17.7px）；原值 (7144,845) 为圈心，内域中心右下移 58px",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 7188,
            "prev_y": 883,
            "remeasured_at": "2026-11-29"
          }
        ]
      },
      "macarthur": {
        "zh": "麦克阿瑟",
        "cells": [
          {
            "pos": 1,
            "en": "Formosa",
            "zh": "台湾",
            "x": 2600,
            "y": 1879,
            "coordStatus": "measured",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "island",
            "island": true,
            "note": "2026-11-11 判 Island Space（深绿椭圆/岛屿区）：同战线 Hollandia(mac4) 已判 island，菲律宾诸岛地理为岛屿，图像显示深色非白框区域（非 Ceylon/中国那种白方框 Regular）。规则书未明文、图像半透明叠加层色彩不可靠→标待核，待用户凭实物/高清版图确认。 | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(2588,2053), 偏差80px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 2588,
            "prev_y": 2053,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 2,
            "en": "Luzon",
            "zh": "吕宋",
            "x": 2617,
            "y": 2438,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "allied_fortified",
            "island": true,
            "note": "2026-11-11 目视复核：旧值 (2656,2429) 落在吕宋区域牌（盟军设防深色叠加层）内、大数字 2 上，与目测区域中心差约 ±25px，可作显示锚点。机器终测不可行：暗色掩膜最大连通域为窗右缘地图深色美术（非区域牌），文字「ルソン島」与区域同色无法剥离（腐蚀法亦失败）。VASSAL 落点 (2630,2475) 差 52px 同在区域内。仍 estimated 待人工复看。 | flood精化(Luzon)偏出印刷色块已弃用，保留S2推算值待终核 | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(2656,2429), 偏差30px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 2617,
            "prev_y": 2401,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 3,
            "en": "Mindanao",
            "zh": "棉兰老",
            "x": 2874.9,
            "y": 2911.8,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "2026-11-11 判 Island Space（）：同战线 Hollandia(mac4) 已判 island；图像显示与 Luzon 同款深色齿轮边区域（非白方框 Regular）；规则书[8.2.4]仅明文 Luzon 设防、未列 Mindanao -1DRM→非 allied_fortified。规则书未单列 Mindanao=island、图像半透明叠加层色彩不可靠→标待核，待用户确认。 | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(2837,2876), 偏差50px, 待人工复看 | 2026-11-29 S-E：用户裁决「只有尼米兹1-5和麦克阿瑟1-2是圆形岛屿」→ 本格非圆形区域（矩形/多边形），frame 由 island 改 regular，island=false；岛屿类规则判定改看 island 字段",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 2844,
            "prev_y": 2918,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 4,
            "en": "Hollandia",
            "zh": "荷兰迪亚",
            "x": 3637.2,
            "y": 3408.5,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "深绿椭圆＝Island Space | 放大窗精化 bbox 880x629 area 80866（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(3359,3335), 偏差208px, 待人工复看 | 2026-11-29 S-E：用户裁决「只有尼米兹1-5和麦克阿瑟1-2是圆形岛屿」→ 本格非圆形区域（矩形/多边形），frame 由 island 改 regular，island=false；岛屿类规则判定改看 island 字段",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 3594,
            "prev_y": 3390,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 5,
            "en": "Port Moresby",
            "zh": "莫尔兹比港",
            "x": 3783,
            "y": 4040.4,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "allied_fortified",
            "island": false,
            "note": "黑虚线框＝Allied Fortified Space（-1 DRM） | 精化实测 bbox 364x443 area 16560（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(3569,4037), 偏差241px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 3783,
            "prev_y": 3991,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 6,
            "en": "Australia",
            "zh": "澳大利亚",
            "x": 4411,
            "y": 4563,
            "coordStatus": "measured",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "knock_out",
            "island": false,
            "note": "红实线框＝Knock-Out Blow Space | 精化实测 bbox 618x574 area 46281（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(3939,4292), 偏差496px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 3939,
            "prev_y": 4292,
            "remeasured_at": "2026-11-13"
          }
        ]
      },
      "british": {
        "zh": "英国",
        "cells": [
          {
            "pos": 1,
            "en": "Hong Kong",
            "zh": "香港",
            "x": 2011,
            "y": 1945,
            "coordStatus": "measured",
            "method": "蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心",
            "frame": "regular",
            "island": false,
            "note": "2026-11-11 读图：浅白底方框、无明显彩色边框（Regular 样式），与 Ceylon 同类。 | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(2034,1745), 偏差80px, 待人工复看 | WMTE坐标纠错2026-11-13：蓝框内域实测（手绘蓝框 flood fill→内域 bbox 中心；与已核格校准中位偏差 17.7px）；原值 (1917,1740) 为相邻蓝框粘连重心（h≈167px），偏上偏左 226px；中性灰格实测 bbox 中心 (2011,1923) 互校",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 1917,
            "prev_y": 1740,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 2,
            "en": "British Borneo",
            "zh": "北婆罗洲",
            "x": 2078,
            "y": 2851,
            "coordStatus": "measured",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "2026-11-11 读图：浅白底方框（Regular 样式）。 | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1777,2825), 偏差224px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 1777,
            "prev_y": 2825,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 3,
            "en": "Malaya",
            "zh": "马来亚",
            "x": 1433,
            "y": 2907,
            "coordStatus": "measured",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "allied_fortified",
            "island": false,
            "note": "黑虚线框＝Allied Fortified Space（-1 DRM） | 精化实测 bbox 310x274 area 21812（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1464,2872), 偏差52px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 1464,
            "prev_y": 2872,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 4,
            "en": "Burma",
            "zh": "缅甸",
            "x": 1154.8,
            "y": 2056.7,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "allied_fortified",
            "island": false,
            "note": "黑虚线框＝Allied Fortified Space（-1 DRM） | 精化实测 bbox 418x378 area 21768（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1298,1564), 偏差512px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 1161,
            "prev_y": 1995,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 5,
            "en": "Ceylon",
            "zh": "锡兰",
            "x": 447.6,
            "y": 2898.4,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "钢蓝底常规框 | 放大窗精化 bbox 683x863 area 79180（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(586,2936), 偏差15px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 433,
            "prev_y": 2862,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 6,
            "en": "India",
            "zh": "印度",
            "x": 444,
            "y": 1895,
            "coordStatus": "measured",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "knock_out",
            "island": false,
            "note": "红实线框＝Knock-Out Blow Space；红框外接框 (240,1694)-(615,2138) | 精化实测 bbox 39x121 area 3153（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(431,1919), 偏差20px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 431,
            "prev_y": 1919,
            "remeasured_at": "2026-11-13"
          }
        ]
      },
      "abda": {
        "zh": "ABDA",
        "cells": [
          {
            "pos": 1,
            "en": "Dutch Borneo",
            "zh": "南婆罗洲",
            "x": 1979,
            "y": 3420.3,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "红棕底框；VASSAL ABDA 落点 (1960,3435) 与本值差 63px | 精化实测 bbox 633x357 area 92761（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1975,3339), 偏差20px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 1928,
            "prev_y": 3362,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 2,
            "en": "Sumatra",
            "zh": "苏门答腊",
            "x": 1404.9,
            "y": 3608,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "精化实测 bbox 390x309 area 50035（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1400,3524), 偏差14px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 1383,
            "prev_y": 3557,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 3,
            "en": "Celebes",
            "zh": "西里伯斯",
            "x": 2524.5,
            "y": 3412.6,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "精化实测 bbox 47x119 area 3624（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(2541,3349), 偏差14px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 2506,
            "prev_y": 3357,
            "remeasured_at": "2026-11-29"
          },
          {
            "pos": 4,
            "en": "Timor",
            "zh": "帝汶",
            "x": 2939,
            "y": 3840,
            "coordStatus": "measured",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "regular",
            "island": false,
            "note": "精化实测 bbox 197x86 area 3921（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(2930,3722), 偏差72px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 2930,
            "prev_y": 3722,
            "remeasured_at": "2026-11-13"
          },
          {
            "pos": 5,
            "en": "Java",
            "zh": "爪哇",
            "x": 1912.1,
            "y": 4128.9,
            "coordStatus": "manual",
            "method": "用户手绘蓝圈圈心(全图缩略1350x873→7500x4852)",
            "frame": "java_oil",
            "island": false,
            "note": "棕框＋油井图标＝Java Oil Space；[9.3] 明文「ABDA 的格 5」；格框实读 (1518,3809)-(1955,4282) | 精化实测 bbox 390x378 area 86952（待人工复看） | WMTE坐标重测2026-11-13: 机器视觉实读方块中心, 旧值(1870,4066), 偏差53px, 待人工复看",
            "verified_by": "user-circled",
            "verified_at": "2026-11-13",
            "prev_x": 1883,
            "prev_y": 4107,
            "remeasured_at": "2026-11-29"
          }
        ]
      },
      "japan": {
        "zh": "日本本土",
        "cells": [
          {
            "pos": 0,
            "en": "Japan",
            "zh": "日本本土",
            "x": 3450,
            "y": 989,
            "coordStatus": "measured",
            "method": "红底框内域实测（同法 flood fill）",
            "frame": "japan_home",
            "island": false,
            "note": "五战线共同格 0；红底框实测 | 精化实测 bbox 291x278 area 28192（待人工复看） | WMTE坐标纠错2026-11-13：红底框内域实测（同法 flood fill）；原值 (3441,925) 为合并域重心，偏上 65px；与 japan_home 框实测中心 (3435,985) 互校",
            "verified_by": null,
            "verified_at": null,
            "prev_x": 3441,
            "prev_y": 925,
            "remeasured_at": "2026-11-13"
          }
        ]
      }
    },
    "manualReview": {
      "at": "2026-11-29",
      "by": "用户（地图标记器拖框）",
      "source": "_work/review/board-annotations (1).json",
      "scope": "21 个战线格人工订正；其余 13 个战线格、21 个资源轨格、4 个放置框维持原值",
      "changes": [
        {
          "zh": "湖南",
          "en": "Hunan",
          "front": "china",
          "from": [
            2173,
            1304
          ],
          "to": [
            2210,
            1316.3
          ]
        },
        {
          "zh": "贵州",
          "en": "Guizhou",
          "front": "china",
          "from": [
            1789,
            1476
          ],
          "to": [
            1764.3,
            1543.9
          ]
        },
        {
          "zh": "云南",
          "en": "Yunnan",
          "front": "china",
          "from": [
            1422,
            1011
          ],
          "to": [
            1434.3,
            980.1
          ]
        },
        {
          "zh": "重庆",
          "en": "Chongqing",
          "front": "china",
          "from": [
            1264,
            1448
          ],
          "to": [
            1285.9,
            1484.4
          ]
        },
        {
          "zh": "冲绳",
          "en": "Okinawa",
          "front": "nimitz",
          "from": [
            3122,
            1812
          ],
          "to": [
            3165.2,
            1812
          ]
        },
        {
          "zh": "硫黄岛",
          "en": "Iwo Jima",
          "front": "nimitz",
          "from": [
            3767,
            1717
          ],
          "to": [
            3779.3,
            1729.3
          ]
        },
        {
          "zh": "马里亚纳",
          "en": "Marianas",
          "front": "nimitz",
          "from": [
            3900,
            2312
          ],
          "to": [
            3936.4,
            2406.7
          ]
        },
        {
          "zh": "所罗门",
          "en": "Solomons",
          "front": "nimitz",
          "from": [
            4476,
            3634
          ],
          "to": [
            4574.8,
            3714.2
          ]
        },
        {
          "zh": "新赫布里底",
          "en": "New Hebrides",
          "front": "nimitz",
          "from": [
            4628,
            3713
          ],
          "to": [
            5165.1,
            4287.1
          ]
        },
        {
          "zh": "夏威夷",
          "en": "Hawaii",
          "front": "nimitz",
          "from": [
            6994,
            2068
          ],
          "to": [
            7031,
            2105
          ]
        },
        {
          "zh": "西海岸",
          "en": "West Coast",
          "front": "nimitz",
          "from": [
            7188,
            883
          ],
          "to": [
            7151,
            858.3
          ]
        },
        {
          "zh": "吕宋",
          "en": "Luzon",
          "front": "macarthur",
          "from": [
            2617,
            2401
          ],
          "to": [
            2617,
            2438
          ]
        },
        {
          "zh": "棉兰老",
          "en": "Mindanao",
          "front": "macarthur",
          "from": [
            2844,
            2918
          ],
          "to": [
            2874.9,
            2911.8
          ]
        },
        {
          "zh": "荷兰迪亚",
          "en": "Hollandia",
          "front": "macarthur",
          "from": [
            3594,
            3390
          ],
          "to": [
            3637.2,
            3408.5
          ]
        },
        {
          "zh": "莫尔兹比港",
          "en": "Port Moresby",
          "front": "macarthur",
          "from": [
            3783,
            3991
          ],
          "to": [
            3783,
            4040.4
          ]
        },
        {
          "zh": "缅甸",
          "en": "Burma",
          "front": "british",
          "from": [
            1161,
            1995
          ],
          "to": [
            1154.8,
            2056.7
          ]
        },
        {
          "zh": "锡兰",
          "en": "Ceylon",
          "front": "british",
          "from": [
            433,
            2862
          ],
          "to": [
            447.6,
            2898.4
          ]
        },
        {
          "zh": "南婆罗洲",
          "en": "Dutch Borneo",
          "front": "abda",
          "from": [
            1928,
            3362
          ],
          "to": [
            1979,
            3420.3
          ]
        },
        {
          "zh": "苏门答腊",
          "en": "Sumatra",
          "front": "abda",
          "from": [
            1383,
            3557
          ],
          "to": [
            1404.9,
            3608
          ]
        },
        {
          "zh": "西里伯斯",
          "en": "Celebes",
          "front": "abda",
          "from": [
            2506,
            3357
          ],
          "to": [
            2524.5,
            3412.6
          ]
        },
        {
          "zh": "爪哇",
          "en": "Java",
          "front": "abda",
          "from": [
            1883,
            4107
          ],
          "to": [
            1912.1,
            4128.9
          ]
        }
      ]
    }
  },
  "CARDS": [
    {
      "no": 1,
      "printed_card_no": "01",
      "row_id": 51,
      "epoch": "early",
      "title_zh": "偷袭珍珠港",
      "res_text": "国威+3，石油-1",
      "res": {
        "prestige": 3,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "见战斗表",
      "ap": null,
      "chart_ref": "pearl_harbor",
      "effect_text": "-1DRM 对 ABDA",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-04"
      ],
      "drm_effects": [
        {
          "target": "abda",
          "n": -1
        }
      ]
    },
    {
      "no": 2,
      "printed_card_no": "02",
      "row_id": 52,
      "epoch": "early",
      "title_zh": "占领香港",
      "res_text": "国威+1",
      "res": {
        "prestige": 1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-1DRM 对 ABDA；+1DRM 对英国；+1DRM 对日军",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "drm_effects": [
        {
          "target": "abda",
          "n": -1
        },
        {
          "target": "british",
          "n": 1
        }
      ],
      "effect_unparsed": {
        "drm": [
          "+1日军"
        ]
      }
    },
    {
      "no": 3,
      "printed_card_no": "03",
      "row_id": 53,
      "epoch": "early",
      "title_zh": "入侵菲律宾",
      "res_text": "（无）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对麦克阿瑟",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "drm_effects": [
        {
          "target": "macarthur",
          "n": 1
        }
      ]
    },
    {
      "no": 4,
      "printed_card_no": "04",
      "row_id": 54,
      "epoch": "early",
      "title_zh": "中国攻势·长沙会战",
      "res_text": "日军-1，国威-1",
      "res": {
        "army": -1,
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对中国；-1DRM 对麦克阿瑟",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "drm_effects": [
        {
          "target": "china",
          "n": 1
        },
        {
          "target": "macarthur",
          "n": -1
        }
      ]
    },
    {
      "no": 5,
      "printed_card_no": "05",
      "row_id": 55,
      "epoch": "early",
      "title_zh": "新年行动",
      "res_text": "日军-1，石油-1",
      "res": {
        "army": -1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "4 行动点",
      "ap": 4,
      "chart_ref": null,
      "effect_text": "-1DRM 对中国和尼米兹；+1DRM 对日军和国威（人物：尼米兹、麦大帅）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz",
          "macarthur"
        ]
      },
      "drm_effects": [
        {
          "target": "china",
          "n": -1
        },
        {
          "target": "nimitz",
          "n": -1
        },
        {
          "target": "prestige",
          "n": 1
        }
      ],
      "effect_unparsed": {
        "drm": [
          "+1日军"
        ]
      }
    },
    {
      "no": 6,
      "printed_card_no": "06",
      "row_id": 56,
      "epoch": "early",
      "title_zh": "入侵荷属东印度",
      "res_text": "石油+1",
      "res": {
        "oil": 1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对 ABDA；+1DRM 对国威",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "drm_effects": [
        {
          "target": "abda",
          "n": 1
        },
        {
          "target": "prestige",
          "n": 1
        }
      ]
    },
    {
      "no": 7,
      "printed_card_no": "07",
      "row_id": 57,
      "epoch": "early",
      "title_zh": "入侵新几内亚",
      "res_text": "（无）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对麦克阿瑟；+1DRM 对日军",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "drm_effects": [
        {
          "target": "macarthur",
          "n": 1
        }
      ],
      "effect_unparsed": {
        "drm": [
          "+1日军"
        ]
      }
    },
    {
      "no": 8,
      "printed_card_no": "08",
      "row_id": 58,
      "epoch": "early",
      "title_zh": "新加坡沦陷",
      "res_text": "国威+1，石油+1",
      "res": {
        "prestige": 1,
        "oil": 1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-2DRM 对英国；-1DRM 对麦克阿瑟；+1DRM 对日军（英国撤退）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "retreat": [
          "british"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": -2
        },
        {
          "target": "macarthur",
          "n": -1
        }
      ],
      "effect_unparsed": {
        "drm": [
          "+1日军"
        ]
      }
    },
    {
      "no": 9,
      "printed_card_no": "09",
      "row_id": 59,
      "epoch": "early",
      "title_zh": "海战：爪哇海（海军入侵爪哇海）",
      "res_text": "（无）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "+1DRM 对 ABDA；-1DRM 对其他战线；+1DRM 对国威（ABDA 见 6.7）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "abda"
        ]
      },
      "drm_effects": [
        {
          "target": "abda",
          "n": 1
        },
        {
          "target": "others",
          "n": -1
        },
        {
          "target": "prestige",
          "n": 1
        }
      ]
    },
    {
      "no": 10,
      "printed_card_no": "10",
      "row_id": 60,
      "epoch": "early",
      "title_zh": "美军航母突袭",
      "res_text": "国威-1",
      "res": {
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-1DRM 对尼米兹；-1DRM 对石油（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": -1
        },
        {
          "target": "oil",
          "n": -1
        }
      ]
    },
    {
      "no": 11,
      "printed_card_no": "11",
      "row_id": 61,
      "epoch": "early",
      "title_zh": "中国远征军",
      "res_text": "日军-1",
      "res": {
        "army": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "4 行动点",
      "ap": 4,
      "chart_ref": null,
      "effect_text": "-1DRM 对英国；+1DRM 对中国；+1DRM 对国威（中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "china"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": -1
        },
        {
          "target": "china",
          "n": 1
        },
        {
          "target": "prestige",
          "n": 1
        }
      ]
    },
    {
      "no": 12,
      "printed_card_no": "12",
      "row_id": 62,
      "epoch": "early",
      "title_zh": "印度洋突袭",
      "res_text": "国威+1，石油-1",
      "res": {
        "prestige": 1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "+1DRM 对英国；-2DRM 对尼米兹（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": 1
        },
        {
          "target": "nimitz",
          "n": -2
        }
      ]
    },
    {
      "no": 13,
      "printed_card_no": "13",
      "row_id": 63,
      "epoch": "early",
      "title_zh": "杜立特空袭",
      "res_text": "日军-1，国威-1",
      "res": {
        "army": -1,
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "+1DRM 对尼米兹；-1DRM 对英国（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": 1
        },
        {
          "target": "british",
          "n": -1
        }
      ]
    },
    {
      "no": 14,
      "printed_card_no": "14",
      "row_id": 64,
      "epoch": "early",
      "title_zh": "\"I SHALL RETURN\"",
      "res_text": "国威+1",
      "res": {
        "prestige": 1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-1DRM 对英国和尼米兹；-2DRM 对麦克阿瑟；+1DRM 对石油（麦大帅 撤退）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "retreat": [
          "macarthur"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": -1
        },
        {
          "target": "nimitz",
          "n": -1
        },
        {
          "target": "macarthur",
          "n": -2
        },
        {
          "target": "oil",
          "n": 1
        }
      ]
    },
    {
      "no": 15,
      "printed_card_no": "15",
      "row_id": 65,
      "epoch": "early",
      "title_zh": "珊瑚海海战",
      "res_text": "日军-1，国威-1，石油-1",
      "res": {
        "army": -1,
        "prestige": -1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "见战斗表",
      "ap": null,
      "chart_ref": "coral_sea",
      "effect_text": "-1DRM 对 ABDA 和尼米兹（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-04"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "abda",
          "n": -1
        },
        {
          "target": "nimitz",
          "n": -1
        }
      ]
    },
    {
      "no": 16,
      "printed_card_no": "16",
      "row_id": 66,
      "epoch": "early",
      "title_zh": "缅甸沦陷",
      "res_text": "石油+1",
      "res": {
        "oil": 1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对英国；-1DRM 对尼米兹；+1DRM 对国威",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "drm_effects": [
        {
          "target": "british",
          "n": 1
        },
        {
          "target": "nimitz",
          "n": -1
        },
        {
          "target": "prestige",
          "n": 1
        }
      ]
    },
    {
      "no": 17,
      "printed_card_no": "17",
      "row_id": 67,
      "epoch": "early",
      "title_zh": "中国攻势·浙赣会战",
      "res_text": "日军-1，国威-1",
      "res": {
        "army": -1,
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "4 行动点",
      "ap": 4,
      "chart_ref": null,
      "effect_text": "+1DRM 对中国（中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "china"
        ]
      },
      "drm_effects": [
        {
          "target": "china",
          "n": 1
        }
      ]
    },
    {
      "no": 18,
      "printed_card_no": "18",
      "row_id": 68,
      "epoch": "early",
      "title_zh": "入侵阿留申",
      "res_text": "国威+1，石油-1",
      "res": {
        "prestige": 1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "-1DRM 对 ABDA；-2DRM 对尼米兹；-1DRM 对日军",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "drm_effects": [
        {
          "target": "abda",
          "n": -1
        },
        {
          "target": "nimitz",
          "n": -2
        }
      ],
      "effect_unparsed": {
        "drm": [
          "-1日军"
        ]
      }
    },
    {
      "no": 19,
      "printed_card_no": "19",
      "row_id": 69,
      "epoch": "early",
      "title_zh": "中途岛海战",
      "res_text": "日军-2，国威-2，石油-1",
      "res": {
        "army": -2,
        "prestige": -2,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "见战斗表",
      "ap": null,
      "chart_ref": "midway",
      "effect_text": "-2DRM 对尼米兹；-1DRM 对日军；精锐+1DRM 不再可用（尼米兹；**基础卡，早期战争最后一张**）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-04",
        "N-14"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ],
        "dropped": [
          "**基础卡，早期战争最后一张**"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": -2
        }
      ],
      "effect_unparsed": {
        "drm": [
          "-1日军"
        ]
      },
      "special": {
        "flags": [
          "epoch_base",
          "elite_bonus_lost"
        ],
        "text": "早期战争基础卡，早期牌堆最后一张；精锐 +1DRM 不再可用",
        "src": "02 [3.0][7.3.1] / events_zh #19"
      }
    },
    {
      "no": 20,
      "printed_card_no": "20",
      "row_id": 70,
      "epoch": "mid",
      "title_zh": "所罗门海战",
      "res_text": "国威-1",
      "res": {
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-2DRM 对尼米兹；-1DRM 对要塞化（尼米兹；Solomons[3] 可放可用区）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ],
        "dropped": [
          "Solomons[3] 可放可用区"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": -2
        },
        {
          "target": "fort",
          "n": -1
        }
      ]
    },
    {
      "no": 21,
      "printed_card_no": "21",
      "row_id": 71,
      "epoch": "mid",
      "title_zh": "海军入侵萨沃岛",
      "res_text": "国威+1",
      "res": {
        "prestige": 1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "-2DRM 对尼米兹；+1DRM 对要塞化（尼米兹；撤退）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "retreat": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": -2
        },
        {
          "target": "fort",
          "n": 1
        }
      ]
    },
    {
      "no": 22,
      "printed_card_no": "22",
      "row_id": 72,
      "epoch": "mid",
      "title_zh": "东所罗门群岛海战",
      "res_text": "石油-1",
      "res": {
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "见战斗表",
      "ap": null,
      "chart_ref": "eastern_solomons",
      "effect_text": "-1DRM 对日军（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-04",
        "N-14"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "effect_unparsed": {
        "drm": [
          "-1日军"
        ]
      }
    },
    {
      "no": 23,
      "printed_card_no": "23",
      "row_id": 73,
      "epoch": "mid",
      "title_zh": "东京快车",
      "res_text": "（无）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "+1DRM 对要塞化；+1DRM 对日军和石油",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "drm_effects": [
        {
          "target": "fort",
          "n": 1
        },
        {
          "target": "oil",
          "n": 1
        }
      ],
      "effect_unparsed": {
        "drm": [
          "+1日军"
        ]
      }
    },
    {
      "no": 24,
      "printed_card_no": "24",
      "row_id": 74,
      "epoch": "mid",
      "title_zh": "米尔恩湾",
      "res_text": "日军-1",
      "res": {
        "army": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对英国；-1DRM 对麦克阿瑟；-1DRM 对国威（麦大帅；英国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "macarthur",
          "british"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": 1
        },
        {
          "target": "macarthur",
          "n": -1
        },
        {
          "target": "prestige",
          "n": -1
        }
      ]
    },
    {
      "no": 25,
      "printed_card_no": "25",
      "row_id": 75,
      "epoch": "mid",
      "title_zh": "中国攻势·四川抗战",
      "res_text": "日军-1，国威-1",
      "res": {
        "army": -1,
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "4 行动点",
      "ap": 4,
      "chart_ref": null,
      "effect_text": "+1DRM 对中国；-1DRM 对尼米兹（中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "china"
        ]
      },
      "drm_effects": [
        {
          "target": "china",
          "n": 1
        },
        {
          "target": "nimitz",
          "n": -1
        }
      ]
    },
    {
      "no": 26,
      "printed_card_no": "26",
      "row_id": 76,
      "epoch": "mid",
      "title_zh": "伊号潜艇",
      "res_text": "日军+1，国威+1，石油-1",
      "res": {
        "army": 1,
        "prestige": 1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "+1DRM 对尼米兹；+1DRM 对其他战线；+1DRM 对要塞化（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": 1
        },
        {
          "target": "others",
          "n": 1
        },
        {
          "target": "fort",
          "n": 1
        }
      ]
    },
    {
      "no": 27,
      "printed_card_no": "27",
      "row_id": 77,
      "epoch": "mid",
      "title_zh": "圣克鲁斯群岛战役",
      "res_text": "石油-1",
      "res": {
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "见战斗表",
      "ap": null,
      "chart_ref": "santa_cruz",
      "effect_text": "-1DRM 对日军（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-04",
        "N-14"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "effect_unparsed": {
        "drm": [
          "-1日军"
        ]
      }
    },
    {
      "no": 28,
      "printed_card_no": "28",
      "row_id": 78,
      "epoch": "mid",
      "title_zh": "科科达小径战役",
      "res_text": "日军-1，国威-1",
      "res": {
        "army": -1,
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对英国；-1DRM 对要塞化（麦大帅、英国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "macarthur",
          "british"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": 1
        },
        {
          "target": "fort",
          "n": -1
        }
      ]
    },
    {
      "no": 29,
      "printed_card_no": "29",
      "row_id": 79,
      "epoch": "mid",
      "title_zh": "仙人掌航空队",
      "res_text": "日军-1，石油-1",
      "res": {
        "army": -1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-1DRM 对尼米兹；-2DRM 对要塞化（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": -1
        },
        {
          "target": "fort",
          "n": -2
        }
      ]
    },
    {
      "no": 30,
      "printed_card_no": "30",
      "row_id": 80,
      "epoch": "mid",
      "title_zh": "瓜达尔卡纳尔海战",
      "res_text": "国威-1，石油-1",
      "res": {
        "prestige": -1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "-1DRM 对尼米兹；-1DRM 对日军；-2DRM 对要塞化",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "drm_effects": [
        {
          "target": "nimitz",
          "n": -1
        },
        {
          "target": "fort",
          "n": -2
        }
      ],
      "effect_unparsed": {
        "drm": [
          "-1日军"
        ]
      }
    },
    {
      "no": 31,
      "printed_card_no": "31",
      "row_id": 81,
      "epoch": "mid",
      "title_zh": "天皇调停",
      "res_text": "日军+1",
      "res": {
        "army": 1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-2DRM 对尼米兹；若 Solomons[3] 处于可用区，永久移除之（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": -2
        }
      ]
    },
    {
      "no": 32,
      "printed_card_no": "32",
      "row_id": 82,
      "epoch": "mid",
      "title_zh": "俾斯麦海海战",
      "res_text": "日军-1",
      "res": {
        "army": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "见战斗表",
      "ap": null,
      "chart_ref": "bismarck_sea",
      "effect_text": "-1DRM 对麦克阿瑟",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-04"
      ],
      "drm_effects": [
        {
          "target": "macarthur",
          "n": -1
        }
      ]
    },
    {
      "no": 33,
      "printed_card_no": "33",
      "row_id": 83,
      "epoch": "mid",
      "title_zh": "若开山脉",
      "res_text": "国威+1",
      "res": {
        "prestige": 1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对英国和中国（英国 中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "british",
          "china"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": 1
        },
        {
          "target": "china",
          "n": 1
        }
      ]
    },
    {
      "no": 34,
      "printed_card_no": "34",
      "row_id": 84,
      "epoch": "mid",
      "title_zh": "复仇行动·击落山本五十六",
      "res_text": "国威-1",
      "res": {
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "-1DRM 对所有战线（麦大帅）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "macarthur"
        ]
      },
      "drm_effects": [
        {
          "target": "all",
          "n": -1
        }
      ]
    },
    {
      "no": 35,
      "printed_card_no": "35",
      "row_id": 85,
      "epoch": "mid",
      "title_zh": "美国潜艇战",
      "res_text": "移动 US Subs 至 -1 DRM；石油-2",
      "res": {
        "oil": -2
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "（尼米兹 麦大帅 英国 中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz",
          "macarthur",
          "british",
          "china"
        ]
      }
    },
    {
      "no": 36,
      "printed_card_no": "36",
      "row_id": 86,
      "epoch": "mid",
      "title_zh": "国共合作破裂",
      "res_text": "开始抽调驻华师团 见 8.6",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "+1DRM 对英国和中国（China 翻面为[3]；此后可「撤军行动」）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "drm_effects": [
        {
          "target": "british",
          "n": 1
        },
        {
          "target": "china",
          "n": 1
        }
      ],
      "effect_unparsed": {
        "moves": "China 翻面为[3]、此后可「撤军行动」"
      },
      "special": {
        "flags": [
          "enable_china_withdraw"
        ],
        "text": "国共合作破裂：开始抽调驻华师团（见 8.6），China 翻面为 [3]",
        "src": "events_zh #36 / 06 §3"
      }
    },
    {
      "no": 37,
      "printed_card_no": "37",
      "row_id": 87,
      "epoch": "mid",
      "title_zh": "新几内亚和新英国行动",
      "res_text": "（无，卡面资源行空白）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对英国（麦大帅）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "macarthur"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": 1
        }
      ]
    },
    {
      "no": 38,
      "printed_card_no": "38",
      "row_id": 88,
      "epoch": "mid",
      "title_zh": "塔拉瓦环礁",
      "res_text": "（无，卡面资源行空白）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对尼米兹；+1DRM 对国威（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": 1
        },
        {
          "target": "prestige",
          "n": 1
        }
      ]
    },
    {
      "no": 39,
      "printed_card_no": "39",
      "row_id": 89,
      "epoch": "mid",
      "title_zh": "被压制的特鲁克和拉包尔",
      "res_text": "日军-1；Island[2]；石油-1",
      "res": {
        "army": -1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "在可用区放置 Island[2]；-1DRM 对尼米兹；-1DRM 对国威（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": -1
        },
        {
          "target": "prestige",
          "n": -1
        }
      ]
    },
    {
      "no": 40,
      "printed_card_no": "40",
      "row_id": 90,
      "epoch": "mid",
      "title_zh": "盟军奇袭霍兰迪亚",
      "res_text": "（无，卡面资源行空白）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-1DRM 对麦克阿瑟；-1DRM 对日军和国威（麦大帅）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "macarthur"
        ]
      },
      "drm_effects": [
        {
          "target": "macarthur",
          "n": -1
        },
        {
          "target": "prestige",
          "n": -1
        }
      ],
      "effect_unparsed": {
        "drm": [
          "-1日军"
        ]
      }
    },
    {
      "no": 41,
      "printed_card_no": "41",
      "row_id": 91,
      "epoch": "late",
      "title_zh": "英帕尔和科希马",
      "res_text": "日军-2，国威-1",
      "res": {
        "army": -2,
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "4 行动点",
      "ap": 4,
      "chart_ref": null,
      "effect_text": "+1DRM 对中国；将 2 个美国战线（尼米兹和麦克阿瑟）翻为[4]；可选将英国翻面为[4]（尼米兹；**晚期战争第一张**）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ],
        "dropped": [
          "**晚期战争第一张**"
        ]
      },
      "drm_effects": [
        {
          "target": "china",
          "n": 1
        }
      ],
      "special": {
        "flags": [
          "late_epoch_first"
        ],
        "text": "晚期战争第一张；两条美国战线可翻为 [4]，英国可选翻 [4]",
        "src": "events_zh #41 / 02 [10.0]"
      }
    },
    {
      "no": 42,
      "printed_card_no": "42",
      "row_id": 92,
      "epoch": "late",
      "title_zh": "东京玫瑰",
      "res_text": "（无，卡面资源行空白）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "+1DRM 对所有资源行动（选择 1 个战线前进；卡面原带「?」）",
      "pending_choice": true,
      "choice_options": null,
      "note_ref": [
        "N-03"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "choose_one": true
      },
      "drm_effects": [
        {
          "target": "res_all",
          "n": 1
        }
      ]
    },
    {
      "no": 43,
      "printed_card_no": "43",
      "row_id": 93,
      "epoch": "late",
      "title_zh": "马里亚纳猎火鸡大赛",
      "res_text": "日军-2，国威-1，石油-1",
      "res": {
        "army": -2,
        "prestige": -1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对要塞化；-1DRM 对尼米兹（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "fort",
          "n": 1
        },
        {
          "target": "nimitz",
          "n": -1
        }
      ]
    },
    {
      "no": 44,
      "printed_card_no": "44",
      "row_id": 94,
      "epoch": "late",
      "title_zh": "密支那之围",
      "res_text": "国威-1",
      "res": {
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "（英国、中国；无附加列出）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "british",
          "china"
        ],
        "dropped": [
          "无附加列出"
        ]
      }
    },
    {
      "no": 45,
      "printed_card_no": "45",
      "row_id": 95,
      "epoch": "late",
      "title_zh": "中国攻势·一号作战",
      "res_text": "日军-1，国威+1",
      "res": {
        "army": -1,
        "prestige": 1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对中国",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "drm_effects": [
        {
          "target": "china",
          "n": 1
        }
      ]
    },
    {
      "no": 46,
      "printed_card_no": "46",
      "row_id": 96,
      "epoch": "late",
      "title_zh": "\"I HAVE RETURNED\"",
      "res_text": "（无）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "（麦大帅）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "macarthur"
        ]
      }
    },
    {
      "no": 47,
      "printed_card_no": "47",
      "row_id": 97,
      "epoch": "late",
      "title_zh": "美国继续潜艇战",
      "res_text": "移动 US Subs 至 -2 DRM；石油-2",
      "res": {
        "oil": -2
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "（尼米兹、麦大帅；英国、中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz",
          "macarthur",
          "british",
          "china"
        ]
      }
    },
    {
      "no": 48,
      "printed_card_no": "48",
      "row_id": 98,
      "epoch": "late",
      "title_zh": "神风特攻队",
      "res_text": "若未进入游戏，在可用区放置 3 个 Kamikaze（见 10.0）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对尼米兹；+1DRM 对所有资源行动（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": 1
        },
        {
          "target": "res_all",
          "n": 1
        }
      ],
      "special": {
        "flags": [
          "kamikaze_intro"
        ],
        "text": "若神风未入游戏，在可用区放置 3 个 Kamikaze（见 10.0）",
        "src": "events_zh #48 / 06 §3"
      }
    },
    {
      "no": 49,
      "printed_card_no": "49",
      "row_id": 99,
      "epoch": "late",
      "title_zh": "莱特湾海战",
      "res_text": "日军-2，国威-1，石油-1",
      "res": {
        "army": -2,
        "prestige": -1,
        "oil": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "见战斗表",
      "ap": null,
      "chart_ref": "leyte_gulf",
      "effect_text": "+1DRM 对麦克阿瑟（尼米兹 麦大帅）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-04"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz",
          "macarthur"
        ]
      },
      "drm_effects": [
        {
          "target": "macarthur",
          "n": 1
        }
      ]
    },
    {
      "no": 50,
      "printed_card_no": "50",
      "row_id": 100,
      "epoch": "late",
      "title_zh": "美国支援中国",
      "res_text": "（无）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "+1DRM 对中国；-1DRM 对尼米兹（将 CHINA 翻回[4]；英国 中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "british",
          "china"
        ],
        "dropped": [
          "将 CHINA 翻回[4]"
        ]
      },
      "drm_effects": [
        {
          "target": "china",
          "n": 1
        },
        {
          "target": "nimitz",
          "n": -1
        }
      ]
    },
    {
      "no": 51,
      "printed_card_no": "51",
      "row_id": 101,
      "epoch": "late",
      "title_zh": "神风 / 恶劣天气",
      "res_text": "（无）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "+1DRM 对日军；仅适用于下一张牌；取消下一张牌中一个军队的前进",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "effect_unparsed": {
        "drm": [
          "+1日军"
        ]
      },
      "special": {
        "flags": [
          "next_card_only"
        ],
        "text": "仅适用于下一张牌；取消下一张牌中一个军队的前进",
        "src": "events_zh #51 / 06 §3"
      }
    },
    {
      "no": 52,
      "printed_card_no": "52",
      "row_id": 102,
      "epoch": "late",
      "title_zh": "硫磺岛战役",
      "res_text": "日军-1，国威-1",
      "res": {
        "army": -1,
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "见战斗表",
      "ap": null,
      "chart_ref": "iwo_jima",
      "effect_text": "-1DRM 对尼米兹；+1DRM 对要塞化（尼米兹）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-04"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz"
        ]
      },
      "drm_effects": [
        {
          "target": "nimitz",
          "n": -1
        },
        {
          "target": "fort",
          "n": 1
        }
      ]
    },
    {
      "no": 53,
      "printed_card_no": "53",
      "row_id": 103,
      "epoch": "late",
      "title_zh": "B29 战略轰炸",
      "res_text": "国威-1",
      "res": {
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "1 行动点",
      "ap": 1,
      "chart_ref": null,
      "effect_text": "+1DRM 对日军；-2DRM 对国威；若有 4 张或更多未打出的牌执行后，将本牌混洗入牌堆（人物行原带「?」）",
      "pending_choice": true,
      "choice_options": null,
      "note_ref": [
        "N-03",
        "N-14"
      ],
      "moves": {
        "choose_one": true,
        "source": "卡面单位区「选择 1 个战线前进」+ 四战线名带「?」（2026-11-11 unitrow_special4.png）"
      },
      "drm_effects": [
        {
          "target": "prestige",
          "n": -2
        }
      ],
      "effect_unparsed": {
        "drm": [
          "+1日军"
        ]
      },
      "special": {
        "flags": [
          "reshuffle"
        ],
        "text": "若有 4 张或更多未打出的牌，执行后将本牌混洗入牌堆；人物行原带「?」",
        "src": "events_zh #53 / 06 §3"
      }
    },
    {
      "no": 54,
      "printed_card_no": "54",
      "row_id": 104,
      "epoch": "late",
      "title_zh": "曼德勒之路",
      "res_text": "国威-1",
      "res": {
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-1DRM 对英国；+1DRM 对中国；-1DRM 对日军和石油（英国 中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "british",
          "china"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": -1
        },
        {
          "target": "china",
          "n": 1
        },
        {
          "target": "oil",
          "n": -1
        }
      ],
      "effect_unparsed": {
        "drm": [
          "-1日军"
        ]
      }
    },
    {
      "no": 55,
      "printed_card_no": "55",
      "row_id": 105,
      "epoch": "late",
      "title_zh": "冲绳岛战役",
      "res_text": "日军-2，国威-2",
      "res": {
        "army": -2,
        "prestige": -2
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "见战斗表",
      "ap": null,
      "chart_ref": "okinawa",
      "effect_text": "+1DRM 对英国；-1DRM 对尼米兹（尼米兹 麦大帅 英国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-04"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz",
          "macarthur",
          "british"
        ]
      },
      "drm_effects": [
        {
          "target": "british",
          "n": 1
        },
        {
          "target": "nimitz",
          "n": -1
        }
      ]
    },
    {
      "no": 56,
      "printed_card_no": "56",
      "row_id": 106,
      "epoch": "late",
      "title_zh": "撤离中国",
      "res_text": "日军+1，国威-1",
      "res": {
        "army": 1,
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "本局游戏禁止抽调驻华师团（见 8.6）（尼米兹 中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz",
          "china"
        ]
      },
      "special": {
        "flags": [
          "no_china_withdraw"
        ],
        "text": "本局游戏禁止抽调驻华师团（见 8.6）",
        "src": "events_zh #56 / 06 §3"
      }
    },
    {
      "no": 57,
      "printed_card_no": "57",
      "row_id": 107,
      "epoch": "late",
      "title_zh": "解放菲律宾",
      "res_text": "国威-1",
      "res": {
        "prestige": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-1DRM 对日军和石油（麦大帅）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [
        "N-14"
      ],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "macarthur"
        ]
      },
      "drm_effects": [
        {
          "target": "oil",
          "n": -1
        }
      ],
      "effect_unparsed": {
        "drm": [
          "-1日军"
        ]
      }
    },
    {
      "no": 58,
      "printed_card_no": "58",
      "row_id": 108,
      "epoch": "late",
      "title_zh": "千机轰炸",
      "res_text": "（无）",
      "res": {},
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-1DRM 对所有资源行动；所有战线前进但掷骰：1/2 英国不前进；3 中国不前进；4 麦克阿瑟不前进；5 尼米兹不前进；6 无战线不前进",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "all_advance_roll": true,
        "source": "卡面「所有战线前进，但掷骰：1-2 英国不前进；3 中国不前进；4 麦克阿瑟不前进；5 尼米兹不前进；6 无战线不前进」（2026-11-11 probe58_full.png）"
      },
      "drm_effects": [
        {
          "target": "res_all",
          "n": -1
        }
      ]
    },
    {
      "no": 59,
      "printed_card_no": "59",
      "row_id": 109,
      "epoch": "late",
      "title_zh": "苏联对日宣战",
      "res_text": "日军-1",
      "res": {
        "army": -1
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "3 行动点",
      "ap": 3,
      "chart_ref": null,
      "effect_text": "-1DRM 对苏联；本局禁止抽调驻华师团；在 Manchuria(1) 放置 Soviet Union[4]；若有 4 张+未打出牌则忽略本牌，放回抽牌堆底",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "drm_effects": [
        {
          "target": "soviet",
          "n": -1
        }
      ],
      "special": {
        "flags": [
          "soviet",
          "no_china_withdraw",
          "conditional_skip"
        ],
        "text": "苏联对日宣战：Manchuria(1) 放置 Soviet[4]；若有 4 张+未打出牌则忽略本牌放回牌堆底",
        "src": "events_zh #59 / 06 §3"
      }
    },
    {
      "no": 60,
      "printed_card_no": "60",
      "row_id": 110,
      "epoch": "late",
      "title_zh": "无条件投降！",
      "res_text": "国威-2；神风+1DRM 改为仅对本土且在掷骰后生效",
      "res": {
        "prestige": -2
      },
      "res_note": null,
      "res_partial": false,
      "res_unparsed": null,
      "command_text": "2 行动点",
      "ap": 2,
      "chart_ref": null,
      "effect_text": "仅当本牌是最后一张牌时执行，否则放回抽牌堆底（尼米兹 麦大帅 苏联 英国 中国）",
      "pending_choice": false,
      "choice_options": null,
      "note_ref": [],
      "moves": {
        "source": "卡面单位区（events_zh 括号 + 2026-11-11 拼图核对）",
        "advance": [
          "nimitz",
          "macarthur",
          "soviet",
          "british",
          "china"
        ]
      },
      "special": {
        "flags": [
          "last_card_only"
        ],
        "text": "无条件投降：仅当本牌是最后一张牌时执行，否则放回抽牌堆底",
        "src": "events_zh #60 / 06 §3"
      }
    }
  ],
  "CHART_CARDS": [
    "01",
    "15",
    "19",
    "22",
    "27",
    "32",
    "49",
    "52",
    "55"
  ],
  "BV": {
    "fronts": {
      "nimitz": 3,
      "macarthur": 3,
      "abda": 2,
      "british": 3,
      "china": 4,
      "soviet": 4
    },
    "fortifications": {
      "homeland": 3,
      "island": 2,
      "solomons": 3,
      "burma_malaya": 3
    }
  },
  "FRONTS": {
    "nimitz": {
      "zh": "尼米兹",
      "bv": 3,
      "start_space": "Hawaiian Islands",
      "start_track": 8
    },
    "macarthur": {
      "zh": "麦克阿瑟",
      "bv": 3,
      "start_space": "Luzon",
      "start_track": 2
    },
    "abda": {
      "zh": "ABDA",
      "bv": 2,
      "start_space": "Dutch Borneo",
      "start_track": 1
    },
    "british": {
      "zh": "英国",
      "bv": 3,
      "start_space": "Hong Kong",
      "start_track": 1
    },
    "china": {
      "zh": "中国",
      "bv": 4,
      "start_space": "Hunan",
      "start_track": 4
    },
    "soviet": {
      "zh": "苏联",
      "bv": 4,
      "start_space": null,
      "start_track": null,
      "expansion_only": true,
      "note": "扩展包新增，与中国共用中国战线轨道（03_扩展规则 [5.0]）；起始格待核"
    }
  },
  "RESOURCES": {
    "army": {
      "zh": "陆-海军",
      "start_track": 5,
      "max": 6,
      "min": 0
    },
    "prestige": {
      "zh": "威望",
      "start_track": 0,
      "max": 6,
      "min": 0
    },
    "oil": {
      "zh": "石油",
      "start_track": 3,
      "max": 6,
      "min": 0,
      "start_face": "No Oil Rolls Take Java!",
      "bonus_value": null,
      "note": "奖励面数值待核（04 A3 标 ?），见 NOTES N-05"
    },
    "us_subs": {
      "zh": "美国潜艇",
      "start_track": 0,
      "max": null,
      "min": null,
      "note": "潜艇轨道为 DRM 档位，上限/下限规则书未在本段给出，待核"
    }
  },
  "CHART": {
    "status": "transcribed",
    "type": "per_battle",
    "source": "Chart.jpg（VASSAL images/，视觉模型逐区块转录）",
    "transcribed_by": "ViewImage 视觉模型（本机无 tesseract/easyocr）",
    "verified": false,
    "note_ref": "N-04",
    "verification": "待英文原版规则书/官方卡面终校（关联 N-06）",
    "die": "1d6，档位 1-2 / 3-4 / 5-6（与规则书[8.x]一致）",
    "cost": "消耗 1 行动 或 1 神风标记；无 DRM、不可重掷；结果为卡面效果之外的附加（见 Chart.jpg 表头）",
    "battle_key_by_card": {
      "01": "pearl_harbor",
      "15": "coral_sea",
      "19": "midway",
      "22": "eastern_solomons",
      "27": "santa_cruz",
      "32": "bismarck_sea",
      "49": "leyte_gulf",
      "52": "iwo_jima",
      "55": "okinawa"
    },
    "battles": {
      "pearl_harbor": {
        "card": "01",
        "en": "Battle at Pearl Harbor",
        "zh": "偷袭珍珠港",
        "ap": 2,
        "rolls": {
          "1-2": "Retreat the NIMITZ unit to the West Coast space",
          "3-4": "No Effect",
          "5-6": "-1 ARMY-NAVY; -1 PRESTIGE; -1 OIL"
        }
      },
      "coral_sea": {
        "card": "15",
        "en": "Battle of Coral Sea",
        "zh": "珊瑚海海战",
        "ap": 3,
        "rolls": {
          "1-2": "+1 PRESTIGE; Retreat the NIMITZ unit one space",
          "3-4": "No Effect",
          "5-6": "-1 ARMY-NAVY"
        }
      },
      "midway": {
        "card": "19",
        "en": "Battle of Midway",
        "zh": "中途岛海战",
        "ap": 2,
        "rolls": {
          "1-2": "+1 ARMY-NAVY; +1 PRESTIGE",
          "3-4": "No Effect",
          "5-6": "-1 ARMY-NAVY"
        }
      },
      "eastern_solomons": {
        "card": "22",
        "en": "Battle of the Eastern Solomons",
        "zh": "东所罗门海战",
        "ap": 2,
        "rolls": {
          "1-2": "+1 PRESTIGE; Place a Fortification marker from the Available box onto an Island (O) space that is currently not Allied controlled (see 8.4.1 and 8.4.2)",
          "3-4": "No Effect",
          "5-6": "-1 ARMY-NAVY"
        }
      },
      "santa_cruz": {
        "card": "27",
        "en": "Battle of Santa Cruz",
        "zh": "圣克鲁斯海战",
        "ap": 2,
        "rolls": {
          "1-2": "+1 ARMY-NAVY; +1 PRESTIGE",
          "3-4": "No Effect",
          "5-6": "-1 ARMY-NAVY"
        }
      },
      "bismarck_sea": {
        "card": "32",
        "en": "Battle of the Bismarck Sea",
        "zh": "俾斯麦海海战",
        "ap": 3,
        "rolls": {
          "1-2": "Retreat the MACARTHUR unit one space",
          "3-4": "+1 ARMY-NAVY",
          "5-6": "-1 PRESTIGE; -1 OIL"
        }
      },
      "leyte_gulf": {
        "card": "49",
        "en": "Battle of Leyte Gulf",
        "zh": "莱特湾海战",
        "ap": 4,
        "rolls": {
          "1-2": "Retreat the NIMITZ or MACARTHUR unit one space (player's choice)",
          "3-4": "+1 PRESTIGE",
          "5-6": "-1 OIL"
        }
      },
      "iwo_jima": {
        "card": "52",
        "en": "Battle for Iwo Jima",
        "zh": "硫磺岛战役",
        "ap": 3,
        "rolls": {
          "1-2": "Retreat the NIMITZ unit one space",
          "3-4": "+1 PRESTIGE",
          "5-6": "-1 OIL"
        }
      },
      "okinawa": {
        "card": "55",
        "en": "Battle for Okinawa",
        "zh": "冲绳战役",
        "ap": 4,
        "rolls": {
          "1-2": "Retreat the NIMITZ unit one space",
          "3-4": "+1 PRESTIGE",
          "5-6": "-1 OIL"
        }
      }
    }
  },
  "SPECIAL_CARDS": {
    "19": {
      "flags": [
        "epoch_base",
        "elite_bonus_lost"
      ],
      "text": "早期战争基础卡，早期牌堆最后一张；精锐 +1DRM 不再可用",
      "src": "02 [3.0][7.3.1] / events_zh #19"
    },
    "36": {
      "flags": [
        "enable_china_withdraw"
      ],
      "text": "国共合作破裂：开始抽调驻华师团（见 8.6），China 翻面为 [3]",
      "src": "events_zh #36 / 06 §3"
    },
    "41": {
      "flags": [
        "late_epoch_first"
      ],
      "text": "晚期战争第一张；两条美国战线可翻为 [4]，英国可选翻 [4]",
      "src": "events_zh #41 / 02 [10.0]"
    },
    "48": {
      "flags": [
        "kamikaze_intro"
      ],
      "text": "若神风未入游戏，在可用区放置 3 个 Kamikaze（见 10.0）",
      "src": "events_zh #48 / 06 §3"
    },
    "51": {
      "flags": [
        "next_card_only"
      ],
      "text": "仅适用于下一张牌；取消下一张牌中一个军队的前进",
      "src": "events_zh #51 / 06 §3"
    },
    "53": {
      "flags": [
        "reshuffle"
      ],
      "text": "若有 4 张或更多未打出的牌，执行后将本牌混洗入牌堆；人物行原带「?」",
      "src": "events_zh #53 / 06 §3"
    },
    "56": {
      "flags": [
        "no_china_withdraw"
      ],
      "text": "本局游戏禁止抽调驻华师团（见 8.6）",
      "src": "events_zh #56 / 06 §3"
    },
    "59": {
      "flags": [
        "soviet",
        "no_china_withdraw",
        "conditional_skip"
      ],
      "text": "苏联对日宣战：Manchuria(1) 放置 Soviet[4]；若有 4 张+未打出牌则忽略本牌放回牌堆底",
      "src": "events_zh #59 / 06 §3"
    },
    "60": {
      "flags": [
        "last_card_only"
      ],
      "text": "无条件投降：仅当本牌是最后一张牌时执行，否则放回抽牌堆底",
      "src": "events_zh #60 / 06 §3"
    }
  },
  "NOTES": [
    {
      "id": "N-01",
      "status": "已裁决",
      "topic": "时代分界",
      "text": "按 02_规则书-中文.md [2.2][3.0] 明文：早期 #1-19 / 中期 #20-40 / 晚期 #41-60；04_VASSAL组件清单.md 原记「1-20 / 21-40」系误记（已订正）。依据用户「规则书》辅助卡》基础卡」优先级链。",
      "source": "02:22,172-174,437,970 / 04:62 / 05:5"
    },
    {
      "id": "N-02",
      "status": "待核",
      "topic": "卡面资源数字",
      "text": "#37/#38/#40/#42 资源行在拼图中未见具体数字 -> res=null，规则层跳过资源增减并写 [待核] 日志；如原卡即空则资源无增减。绝不填 0。",
      "source": "05:6,87"
    },
    {
      "id": "N-03",
      "status": "待核",
      "topic": "卡面「?」选择项",
      "text": "#42/#53 卡面原印「?」-> pending_choice=true, choice_options=null，规则层只给 resolve_choice，不臆造选项列表。",
      "source": "05:6,86"
    },
    {
      "id": "N-04",
      "status": "已转录待核",
      "topic": "战斗判定表",
      "text": "Chart.jpg 战斗表已视觉转录（9 战役 × 3 档 1-2/3-4/5-6，英文原文照抄）-> CHART.status=transcribed、verified=false；卡 chart_ref 由 pending 改为 battle key（按 CHART_CARDS 顺序与历史战役顺序对齐，待英文原版终校）。2026-11-12 起战斗表由规则层自动结算：parseBattleRoll 解析 ±N ARMY-NAVY/PRESTIGE/OIL、Retreat … one space、NIMITZ or MACARTHUR 与 Place a Fortification（后两者弹待决）、No Effect（只写日志）；解析不了的英文原文留日志交玩家手动。9 张卡的行动点取自 CHART.battles[*].ap（卡面 ap=null）。仅 verified=false 待英文原版终校（N-06），自动结算本身不再等终校。",
      "source": "Chart.jpg / 06 §4,§11.1 / 我们必须禀报天皇/_work/wmte_chart/"
    },
    {
      "id": "N-05",
      "status": "待核",
      "topic": "资源标记奖励面数值",
      "text": "石油[?] / 精锐 / 武士道 / 石油生产奖励面数值在 04 A3 标 ?，RESOURCES.oil.bonus_value=null，不填值。",
      "source": "04:35-36 / 06 §4"
    },
    {
      "id": "N-06",
      "status": "待核",
      "topic": "英文原版缺失",
      "text": "标准版规则英文原版与官方英文卡面底本缺失（本仓仅有中文汉化卡面 + 扩展包英文规则），60 张卡 OCR 数值无法与官方底本逐张终校；以中文译本 + 扩展英文为底，差异并列登记不擅自统一。",
      "source": "01 §4 / 06 §8"
    },
    {
      "id": "N-07",
      "status": "待核",
      "topic": "规则书/素材版本口径",
      "text": "汉化基于哪一版原版（v1.0？）、标准版+扩展包组合后是否有差异未确认；规则书 v1-0 为当前唯一底本。",
      "source": "06 §8 / 01 §1"
    },
    {
      "id": "N-08",
      "status": "待核",
      "topic": "未识别素材",
      "text": "pic824362.jpg 与素材根 JPG×2 用途未明；资产脚本不复制、不命名。",
      "source": "04 C 节 / 06 §5 / build_wmte_assets.py EXCLUDED"
    },
    {
      "id": "N-09",
      "status": "待核",
      "topic": "#53「?」措辞不一",
      "text": "05:74 写「人物行原带 ?」、05:86 写「#42/#53 的选择战线行原印 ?」；两处措辞不一，pending_choice 按「存在待决」处理，具体选项留待核。",
      "source": "05:74,86"
    },
    {
      "id": "N-10",
      "status": "待核",
      "topic": "复杂资源行",
      "text": "部分卡资源列含非数值动作（US Subs DRM、Island[2]、Kamikaze 放置、抽调驻华师团等），已解析出的数值放 res，其余片段存 res_unparsed + res_partial=true，规则层须单独实现，不臆造。",
      "source": "05 各卡资源列"
    },
    {
      "id": "N-11",
      "status": "已裁决",
      "topic": "授权",
      "text": "用户 2026-11-10 书面裁决「别管授权」→ 汉化素材开发可用、可进未来部署包；本轮不出包。该裁决只解决授权，不解决 N-02..N-10 数据待核项。",
      "source": "01_来源与授权.md §2/§4"
    },
    {
      "id": "N-12",
      "status": "已裁决",
      "topic": "scenario id",
      "text": "已定 wmte；显示名「我们必须禀报天皇」（VASSAL 内部名「我们必须告诉」不一致，文档已统一）。",
      "source": "用户 2026-11-10 拍板 / 04:6 / 06 §8"
    },
    {
      "id": "N-13",
      "status": "待核",
      "topic": "区域格坐标精度",
      "text": "五条战线的格是不规则地理区域牌，版面无矩形边框可套：共 34 格 = 13 measured + 21 estimated（china 湖南[4]、china 贵州[5]、china 云南[6]、china 重庆[7]、nimitz 冲绳[1]、nimitz 硫黄岛[2]、nimitz 马里亚纳[3]、nimitz 所罗门[5]、nimitz 新赫布里底[6]、nimitz 夏威夷[8]、nimitz 西海岸[9]、macarthur 吕宋[2]、macarthur 棉兰老[3]、macarthur 荷兰迪亚[4]、macarthur 莫尔兹比港[5]、british 缅甸[4]、british 锡兰[5]、abda 南婆罗洲[1]、abda 苏门答腊[2]、abda 西里伯斯[3]、abda 爪哇[5]，用户已确认该格蓝圈漏画，按红线不推算，仅保留印刷文字读点）。measured 以「手绘蓝框内域 flood fill 取 bbox 中心」为主（2026-11-13 纠错，与已核格校准偏差中位 17.7px），精度约 ≤50px（视觉微调级）；每格来源写在 method 字段，勿一律当 ≤20px 格心引用。verified_by：user-circled 23 格、null 11 格；其中 23 格为用户亲手蓝圈（verified_at=2026-11-13，即画圈当日，按「只认用户亲手标注」口径视为已签），其余 11 格（AI 实测/推定）签名留空待复看——AI 不代填签名（用户 2026-11-29 S-E 裁决，见 06 §12.L）。资源轨道 21 格与 4 个放置框均为 ≤10px 实测。",
      "source": "我们必须禀报天皇/_work/p2/S2_实测报告.md（S2）+ 2026-11-13 蓝框内域实测（07 §16）"
    },
    {
      "id": "N-14",
      "status": "已收口（卡面单位区结构化，2026-11-11）",
      "topic": "卡面「挺进单位 / DRM」结构化",
      "text": "events_zh.md 的「附加效果 / 特殊」列把卡面两行（挺进单位、行动修正）并成一段文字；2026-11-11 按卡面拼图核对后结构化（_work/wmte_chart/unitrow_batch1/batch2/unitrow_special4）：卡面单位区列出战线名＝挺进，带「撤退」＝撤退；#42/#53「选择 1 个战线前进」＝玩家任选一条；#58「所有战线前进，但掷骰」＝掷 1d6 决定哪条不前进；#36「China 翻面」/#50「将 CHINA 翻回」属特殊指示、不是挺进。规则层据此在军事阶段自动移动、抽卡自动登记 DRM，并保留手动补正与撤销。仍待核：DRM 行「对日军」在规则书 [8.2.4] 无定义，未结构化、不自动登记，待英文原版卡面终校。",
      "source": "S3（P5 规则层）2026-11-10 / 2026-11-11 卡面拼图核对"
    },
    {
      "id": "N-15",
      "status": "已收口（2026-11-29）",
      "topic": "资源行动判定值「向上值」",
      "text": "规则书 [2.3] 组件说明把「向上值」列在标记属性（正面/背面/向上值/标记名称），即标记当前朝上的数值；版图三条资源轨格内直接印 0–6，故标记所在格号＝向上值。判定：掷骰 ≤ 向上值失败、> 向上值成功并右移一格（5→6 只有原始 6 能成功，受 [8.1] 原始 6 必成功）。2026-11-29 用户确认「就是 0/1/2/3/4/5/6」，收口，不再是推定值。",
      "source": "S3（P5）2026-11-10 / 02_规则书-中文.md [2.3]+[8.5] / 版图资源轨读数 2026-11-29"
    },
    {
      "id": "N-16",
      "status": "已收口（2026-11-29 S-E 用户订正）",
      "topic": "区域形状（圆形岛屿 / 方形领土）与三格框型",
      "text": "2026-11-11 读版图裁定：Luzon 盟军设防区域 → frame=allied_fortified（[8.2.4] 例文明写 -1DRM + 读图黑虚线齿轮边；FRAME_OVERRIDE 仍保留为权威 -1 来源）。West Coast 红实线粗边框=Knock-Out Blow（同 India/Chongqing/Australia）；HK / British Borneo 读图为浅白底方框=regular。2026-11-11 曾据「深色非白框」把 Formosa / Mindanao / Hollandia 一并判 island，属误判：版图 [2.1]「圆形区域表示岛屿及其周围区域」只在 nimitz 1-5（Okinawa / Iwo Jima / Marianas / Marshalls / Solomons）与 macarthur 1-2（Formosa / Luzon）共 7 格；Mindanao / Hollandia / New Hebrides 是方块面板。2026-11-29 S-E 用户订正「只有尼米兹 1-5 和麦克阿瑟 1-2 是圆形岛屿」后落地：新增 cell.island 布尔（形状）与 frame（框线/DRM 语义）分离——上述 3 格 frame 由 island 改 regular；Luzon 圆形且盟军设防 → frame 仍 allied_fortified、island=true（两个属性正交）；岛屿类判定（[8.4.2] 岛屿工事可放格、[10.2] 神风攻击目标、[10.3] 神风支援）一律改看 island，不再看 frame。规则书[8.2.4] 仅明文 Luzon 设防、未列 Mindanao -1DRM。",
      "source": "S2 实测报告 + 02_规则书-中文.md [2.1]/[8.2.4] / 06 §2 / 版图裁图读核 2026-11-11 / 用户订正 2026-11-29"
    }
  ],
  "ASSETS": {
    "board": "board.jpg",
    "card_back": "card-back.jpg",
    "cards": {
      "01": "cards/01.jpg",
      "02": "cards/02.jpg",
      "03": "cards/03.jpg",
      "04": "cards/04.jpg",
      "05": "cards/05.jpg",
      "06": "cards/06.jpg",
      "07": "cards/07.jpg",
      "08": "cards/08.jpg",
      "09": "cards/09.jpg",
      "10": "cards/10.jpg",
      "11": "cards/11.jpg",
      "12": "cards/12.jpg",
      "13": "cards/13.jpg",
      "14": "cards/14.jpg",
      "15": "cards/15.jpg",
      "16": "cards/16.jpg",
      "17": "cards/17.jpg",
      "18": "cards/18.jpg",
      "19": "cards/19.jpg",
      "20": "cards/20.jpg",
      "21": "cards/21.jpg",
      "22": "cards/22.jpg",
      "23": "cards/23.jpg",
      "24": "cards/24.jpg",
      "25": "cards/25.jpg",
      "26": "cards/26.jpg",
      "27": "cards/27.jpg",
      "28": "cards/28.jpg",
      "29": "cards/29.jpg",
      "30": "cards/30.jpg",
      "31": "cards/31.jpg",
      "32": "cards/32.jpg",
      "33": "cards/33.jpg",
      "34": "cards/34.jpg",
      "35": "cards/35.jpg",
      "36": "cards/36.jpg",
      "37": "cards/37.jpg",
      "38": "cards/38.jpg",
      "39": "cards/39.jpg",
      "40": "cards/40.jpg",
      "41": "cards/41.jpg",
      "42": "cards/42.jpg",
      "43": "cards/43.jpg",
      "44": "cards/44.jpg",
      "45": "cards/45.jpg",
      "46": "cards/46.jpg",
      "47": "cards/47.jpg",
      "48": "cards/48.jpg",
      "49": "cards/49.jpg",
      "50": "cards/50.jpg",
      "51": "cards/51.jpg",
      "52": "cards/52.jpg",
      "53": "cards/53.jpg",
      "54": "cards/54.jpg",
      "55": "cards/55.jpg",
      "56": "cards/56.jpg",
      "57": "cards/57.jpg",
      "58": "cards/58.jpg",
      "59": "cards/59.jpg",
      "60": "cards/60.jpg"
    },
    "units": {
      "abda-2.jpg": "units/abda-2.jpg",
      "abda-allow-oil-roll.jpg": "units/abda-allow-oil-roll.jpg",
      "soviet-4.jpg": "units/soviet-4.jpg",
      "macarthur-3.jpg": "units/macarthur-3.jpg",
      "macarthur-4.jpg": "units/macarthur-4.jpg",
      "nimitz-3.jpg": "units/nimitz-3.jpg",
      "nimitz-4.jpg": "units/nimitz-4.jpg",
      "british-3.jpg": "units/british-3.jpg",
      "british-4-optional.jpg": "units/british-4-optional.jpg",
      "china-4.jpg": "units/china-4.jpg",
      "china-3.jpg": "units/china-3.jpg",
      "homeland-fort-3.jpg": "units/homeland-fort-3.jpg",
      "invasion-prep-4.jpg": "units/invasion-prep-4.jpg",
      "burma-malaya-fort-3.png": "units/burma-malaya-fort-3.png",
      "island-fort-2.jpg": "units/island-fort-2.jpg",
      "solomons-fort-3.jpg": "units/solomons-fort-3.jpg",
      "imperial-intervention-3.jpg": "units/imperial-intervention-3.jpg",
      "prestige-3.jpg": "units/prestige-3.jpg",
      "bushido-bonus.jpg": "units/bushido-bonus.jpg",
      "army-3.jpg": "units/army-3.jpg",
      "army-elite.jpg": "units/army-elite.jpg",
      "no-oil-rolls.jpg": "units/no-oil-rolls.jpg",
      "oil-2.jpg": "units/oil-2.jpg",
      "oil-production-1drm.jpg": "units/oil-production-1drm.jpg",
      "kamikaze.png": "units/kamikaze.png",
      "us-sub.jpg": "units/us-sub.jpg",
      "china-withdraw-2.jpg": "units/china-withdraw-2.jpg",
      "china-withdraw-3.jpg": "units/china-withdraw-3.jpg",
      "china-withdraw-4.jpg": "units/china-withdraw-4.jpg",
      "china-withdraw-5.jpg": "units/china-withdraw-5.jpg",
      "china-withdraw-6.jpg": "units/china-withdraw-6.jpg",
      "yamato-drm-base.jpg": "units/yamato-drm-base.jpg"
    }
  }
}
  D.cardByNo = function (n) {
    var k = (typeof n === "number" ? n : parseInt(n, 10))
    for (var i = 0; i < D.CARDS.length; i++) if (D.CARDS[i].no === k) return D.CARDS[i]
    return null
  }
  D.noteById = function (id) {
    for (var i = 0; i < D.NOTES.length; i++) if (D.NOTES[i].id === id) return D.NOTES[i]
    return null
  }
  return D
})
