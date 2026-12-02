/* 自动生成，请勿手改 —— 版图印刷表格的机读副本 */
var TABLES = {
 "DISSENT": [
  {
   "min": 1,
   "max": 2,
   "key": "POL_MINUS_1",
   "zh": "政治等级 -1",
   "kind": "政治等级调整",
   "rules_ref": "[8.0]",
   "roll": "掷骰 1–2",
   "status": "已转录待核"
  },
  {
   "min": 3,
   "max": 4,
   "key": "NONE",
   "zh": "无修正",
   "kind": "政治等级调整",
   "rules_ref": "[8.0]",
   "roll": "掷骰 3–4",
   "status": "已转录待核"
  },
  {
   "min": 5,
   "max": 6,
   "key": "POL_PLUS_1",
   "zh": "政治等级 +1",
   "kind": "政治等级调整",
   "rules_ref": "[8.0]",
   "roll": "掷骰 5–6",
   "status": "已转录待核"
  },
  {
   "min": 7,
   "max": 99,
   "key": "POL_PLUS_2",
   "zh": "政治等级 +2",
   "kind": "政治等级调整",
   "rules_ref": "[8.0]",
   "roll": "掷骰 >6（含修正）",
   "status": "已转录待核"
  }
 ],
 "REORG": [
  {
   "min": 1,
   "max": 1,
   "key": "CHEKA",
   "zh": "契卡",
   "kind": "标记",
   "rules_ref": "[7.5.1]",
   "roll": "重建成功后的第二次掷骰 1",
   "status": "已判定(推定)"
  },
  {
   "min": 2,
   "max": 2,
   "key": "TANK",
   "zh": "红色坦克军团",
   "kind": "标记",
   "rules_ref": "[7.5.2]",
   "roll": "掷骰 2",
   "status": "已判定(推定)"
  },
  {
   "min": 3,
   "max": 3,
   "key": "TRAIN",
   "zh": "装甲列车",
   "kind": "标记",
   "rules_ref": "[7.5.3]",
   "roll": "掷骰 3",
   "status": "已判定(推定)"
  },
  {
   "min": 4,
   "max": 4,
   "key": "EXP",
   "zh": "军事经验",
   "kind": "标记",
   "rules_ref": "[7.5.4]",
   "roll": "掷骰 4",
   "status": "已判定(推定)"
  },
  {
   "min": 5,
   "max": 5,
   "key": "SUBV",
   "zh": "共产党员颠覆活动",
   "kind": "标记",
   "rules_ref": "[7.5.5]",
   "roll": "掷骰 5",
   "status": "已判定(推定)"
  },
  {
   "min": 6,
   "max": 6,
   "key": "COMINTERN",
   "zh": "共产国际",
   "kind": "标记",
   "rules_ref": "[7.5.6]",
   "roll": "掷骰 6",
   "status": "已判定(推定)"
  },
  {
   "min": 0,
   "max": 0,
   "key": "GOLD",
   "zh": "帝国黄金储备",
   "kind": "标记(重复时)",
   "rules_ref": "[7.5.7]",
   "roll": "非掷骰结果",
   "status": "已转录待核"
  }
 ],
 "POL_WIN_LV": [
  {
   "min": 6,
   "max": 18,
   "key": "POL_WIN_A",
   "zh": "苏维埃俄国",
   "kind": "胜利等级",
   "rules_ref": "[9.1.1]",
   "roll": "得分 6–18",
   "status": "已转录待核"
  },
  {
   "min": 19,
   "max": 26,
   "key": "POL_WIN_B",
   "zh": "苏维埃社会主义共和国联盟",
   "kind": "胜利等级",
   "rules_ref": "[9.1.1]",
   "roll": "得分 19–26",
   "status": "已转录待核"
  },
  {
   "min": 27,
   "max": 35,
   "key": "POL_WIN_C",
   "zh": "东欧社会主义阵营",
   "kind": "胜利等级",
   "rules_ref": "[9.1.1]",
   "roll": "得分 27–35",
   "status": "已转录待核"
  },
  {
   "min": 36,
   "max": 99,
   "key": "POL_WIN_D",
   "zh": "全世界无产者联合起来！",
   "kind": "胜利等级",
   "rules_ref": "[9.1.1]",
   "roll": "得分 36+",
   "status": "已转录待核"
  }
 ],
 "POL_LOSE_LV": [
  {
   "min": 1,
   "max": 23,
   "key": "POL_LOSE_A",
   "zh": "被扫进历史的垃圾箱",
   "kind": "失败等级",
   "rules_ref": "[9.1.2]",
   "roll": "弃牌 1–23 张",
   "status": "已转录待核"
  },
  {
   "min": 24,
   "max": 35,
   "key": "POL_LOSE_B",
   "zh": "彻底失败的人类社会实验",
   "kind": "失败等级",
   "rules_ref": "[9.1.2]",
   "roll": "弃牌 24–35 张",
   "status": "已转录待核"
  },
  {
   "min": 36,
   "max": 44,
   "key": "POL_LOSE_C",
   "zh": "历史上的前车之覆",
   "kind": "失败等级",
   "rules_ref": "[9.1.2]",
   "roll": "弃牌 36–44 张",
   "status": "已转录待核"
  },
  {
   "min": 45,
   "max": 99,
   "key": "POL_LOSE_D",
   "zh": "此天之亡我，非战之罪也！",
   "kind": "失败等级",
   "rules_ref": "[9.1.2]",
   "roll": "弃牌 45+ 张",
   "status": "已转录待核"
  }
 ],
 "MIL_WIN_LV": [
  {
   "min": 6,
   "max": 14,
   "key": "MIL_WIN_A",
   "zh": "小胜，沦为小国",
   "kind": "胜利等级",
   "rules_ref": "[9.2.1]",
   "roll": "得分 6–14",
   "status": "已转录待核"
  },
  {
   "min": 15,
   "max": 20,
   "key": "MIL_WIN_B",
   "zh": "胜利，沦为二流国家",
   "kind": "胜利等级",
   "rules_ref": "[9.2.1]",
   "roll": "得分 15–20",
   "status": "已转录待核"
  },
  {
   "min": 21,
   "max": 26,
   "key": "MIL_WIN_C",
   "zh": "大胜，成为区域强国",
   "kind": "胜利等级",
   "rules_ref": "[9.2.1]",
   "roll": "得分 21–26",
   "status": "已转录待核"
  },
  {
   "min": 27,
   "max": 35,
   "key": "MIL_WIN_D",
   "zh": "完胜，成为世界列强",
   "kind": "胜利等级",
   "rules_ref": "[9.2.1]",
   "roll": "得分 27–35",
   "status": "已转录待核"
  },
  {
   "min": 36,
   "max": 99,
   "key": "MIL_WIN_E",
   "zh": "领导无产阶级世界革命！",
   "kind": "胜利等级",
   "rules_ref": "[9.2.1]",
   "roll": "得分 36+",
   "status": "已转录待核"
  }
 ],
 "MIL_LOSE_LV": [
  {
   "min": 0,
   "max": 8,
   "key": "MIL_LOSE_D",
   "zh": "不分胜负，咱们走着瞧！",
   "kind": "失败等级",
   "rules_ref": "[9.2.2]",
   "roll": "未弃牌 0–8 张",
   "status": "已转录待核"
  },
  {
   "min": 9,
   "max": 22,
   "key": "MIL_LOSE_C",
   "zh": "小失败，一朵历史的浪花",
   "kind": "失败等级",
   "rules_ref": "[9.2.2]",
   "roll": "未弃牌 9–22 张",
   "status": "已转录待核"
  },
  {
   "min": 23,
   "max": 35,
   "key": "MIL_LOSE_B",
   "zh": "失败，来去匆匆",
   "kind": "失败等级",
   "rules_ref": "[9.2.2]",
   "roll": "未弃牌 23–35 张",
   "status": "已转录待核"
  },
  {
   "min": 36,
   "max": 99,
   "key": "MIL_LOSE_A",
   "zh": "大败，昙花一现",
   "kind": "失败等级",
   "rules_ref": "[9.2.2]",
   "roll": "未弃牌 36+ 张",
   "status": "已转录待核"
  }
 ]
};
if (typeof module !== "undefined" && module.exports) module.exports = TABLES;
