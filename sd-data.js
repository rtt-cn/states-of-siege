/* 自动生成，请勿手改 —— 由卡表与版图坐标表机读导出（卡号 row_id / 坐标 cid 为准） */
var data = {
 "META": {
  "series": "四面楚歌",
  "series_en": "States of Siege",
  "title": "苏维埃的黎明",
  "title_en": "Soviet Dawn: The Russian Civil War, 1918-1921",
  "version": "0.2.0",
  "built": "2026-11-07",
  "source": "cards.csv / coordinates.csv"
 },
 "SCENARIOS": [
  {
   "id": "soviet-dawn",
   "zh": "苏维埃的黎明",
   "name": "苏维埃的黎明",
   "sub": "1918–1921 苏俄内战 · 单人",
   "board": "art/board.jpg"
  }
 ],
 "EPOCHS": [
  {
   "zh": "白昼",
   "en": "Twilight"
  },
  {
   "zh": "黑夜",
   "en": "Darkness"
  },
  {
   "zh": "黎明",
   "en": "Dawn"
  }
 ],
 "DECKS": {
  "白昼": [
   "01",
   "02",
   "03",
   "04",
   "05",
   "06",
   "07",
   "08",
   "09",
   "10",
   "11",
   "12",
   "13",
   "14",
   "15"
  ],
  "黑夜": [
   "16",
   "17",
   "18",
   "19",
   "20",
   "21",
   "22",
   "23",
   "24",
   "25",
   "26",
   "27",
   "28",
   "29",
   "30",
   "31",
   "32",
   "33",
   "34"
  ],
  "黎明": [
   "35",
   "36",
   "37",
   "38",
   "39",
   "40",
   "41",
   "42",
   "43",
   "44",
   "45",
   "46",
   "47",
   "48"
  ]
 },
 "CARDS": {
  "01": {
   "id": "01",
   "no": "12",
   "name": "少数民族正脱离共和国",
   "epoch": "白昼",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "FINLAND",
     "ALLIED",
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 协约国 芬兰 东线"
   },
   "effect": "苏维埃行动阶段：行动阶段没有限制",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动阶段没有限制"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "俄罗斯帝国在第一次世界大战中的灾难表现使得许多非俄罗斯的民族试图脱离俄罗斯联邦。芬兰，波兰和波罗的海三国（立陶宛，拉脱维亚，爱沙尼亚）获得独立。但与此同时乌克兰，格鲁吉亚，白俄罗斯，亚美尼亚和阿塞拜疆等国缓慢而有力的加入了新生的苏维埃共和国。"},
  "02": {
   "id": "02",
   "no": "5",
   "name": "没有战争 就没有和平",
   "epoch": "白昼",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "FINLAND",
     "BALTIC",
     "SOUTHERN",
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 芬兰 东线 南线"
   },
   "effect": "苏维埃行动阶段：行动阶段没有限制",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动阶段没有限制"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1918年2月10日，里昂·托洛茨基退出了停战谈判，并宣布“没有战争，就没有和平” 大约一个星期后，德国人也拒绝了停战协议 再次向俄国人发起进攻。如果《布列斯特-立陶夫斯克条约》已经签署，这张卡片则代表修正主义者挑起的边界冲突。"},
  "03": {
   "id": "03",
   "no": "23",
   "name": "红色恐怖",
   "epoch": "白昼",
   "ap": 1,
   "ap_raw": "1",
   "advance": {
    "push": [
     "FINLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰"
   },
   "effect": "苏维埃行动阶段：行动阶段没有限制",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动阶段没有限制"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "红色恐怖是由苏联人实施的一系列大规模处决和逮捕。1918年9月2日，谢尔盖·梅尔古诺夫正式宣布红色恐怖，在苏联历史上，红色恐怖据说在1918年10月结束——然而，许多人将这个词广泛用于整个俄罗斯内战期间由契卡(Cheka)(苏联国家安全机构)发动的大规模镇压。"},
  "04": {
   "id": "04",
   "no": "6",
   "name": "霍夫曼发起攻势！",
   "epoch": "白昼",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "BALTIC",
     "SOUTHERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 南线"
   },
   "effect": "苏维埃行动阶段：本回合不允许对德国发动攻势",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "ACTION_RESTRICTION",
     "forbid": [
      "BALTIC"
     ],
     "kind": "attack",
     "unit_hint": "GERMANY",
     "text": "本回合不允许对德国发动攻势"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "由德国将领霍夫曼和胡蒂尔发起的“拳击行动”攻势严重削弱了俄罗斯继续参加第一次世界大战的意愿，同时“拳击行动”也在俄德双方最终签署和平条约的过程中发挥了重要作用。如果这张卡是在布列斯特-立陶夫斯克条约（8）生效后抽出，则将其视为与德国的外交乌龙事件。"},
  "05": {
   "id": "05",
   "no": "21",
   "name": "沙皇的命运",
   "epoch": "白昼",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "BALTIC",
     "ALLIED",
     "SOUTHERN",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 协约国 波兰 南线"
   },
   "effect": "头条阶段：检查东方战线敌军的推进位置并执行规则10.2以判定沙皇的命运。",
   "ops": [
    {
     "phase": "headline",
     "op": "SPECIAL_EVENT",
     "event_no": 21,
     "rules_ref": "[10.2]",
     "check_front": "EASTERN",
     "text": "检查东方战线位置并执行 10.2 判定沙皇的命运"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "昔日的俄罗斯领袖-沙皇尼古拉二世，现在依然是引领白军复兴的关键政治人物。当捷克军团的叛乱威胁到了苏维埃政权对叶卡捷琳堡的控制时，沙皇一家正被流放到那里。于是布尔什维克迅速派人去叶卡捷琳堡将罗曼诺夫王朝的主要成员挨个处决。"},
  "06": {
   "id": "06",
   "no": "11",
   "name": "饥饿之春",
   "epoch": "白昼",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "BALTIC",
     "EASTERN",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 波兰 东线"
   },
   "effect": "苏维埃行动阶段：本回合不允许对南线发动进攻",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "ACTION_RESTRICTION",
     "forbid": [
      "SOUTHERN"
     ],
     "kind": "attack",
     "text": "本回合不允许对南线发动进攻"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "苏联政权面临的第一个挑战是严重的粮食短缺。作为回应，苏联成立了粮食供应人民政委，负责从富农(富农阶级)手中夺取粮食。随后的“富农起义”束缚了大量俄国军队，扩大了革命的阶级斗争"},
  "07": {
   "id": "07",
   "no": "29",
   "name": "拉脱维亚步枪兵",
   "epoch": "白昼",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "EASTERN",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 东线 波兰"
   },
   "effect": "苏维埃行动阶段：进攻波罗的海时投掷点数+2；进攻东线或南线时投掷点数+1；",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "per_front": {
      "BALTIC": 2,
      "EASTERN": 1,
      "SOUTHERN": 1
     },
     "duration": "turn",
     "text": "进攻波罗的海+2；进攻东线或南线+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "大部分拉脱维亚人都反对布尔什维克的无政府主义军队。他们主要通过升起黑旗和进攻苏维埃来打击布尔什维克政权。他们最终被德国-波罗的海志愿军击败并于俄国内战结束之后才被允许返回国内。而拉脱维亚步兵却是效忠布尔什维克的部队，他们在镇压这些左派社会革命党的起义时发挥了关键作用"},
  "08": {
   "id": "08",
   "no": "3",
   "name": "解散制宪会议",
   "epoch": "白昼",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "FINLAND",
     "BALTIC"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 波罗的海"
   },
   "effect": "政见分歧阶段：投掷政见分歧表",
   "ops": [
    {
     "phase": "political",
     "op": "ROLL_POLITICAL_TABLE",
     "text": "投掷政见分歧表"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "正如临时政府在革命前所承诺的那样，在1917年11月12日举行了俄罗斯制宪会议选举。令人惊讶的是，社会主义革命者以压倒性优势获胜，轻松地击败了布尔什维克。1918年1月5日至6日的通宵会议之后，由于苏联军队封锁了会议大厅，大会被解散。"},
  "09": {
   "id": "09",
   "no": "14",
   "name": "捷克军团叛乱！",
   "epoch": "白昼",
   "ap": 4,
   "ap_raw": "4",
   "advance": {
    "push": [
     "FINLAND",
     "EASTERN",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 波兰 东线"
   },
   "effect": "头条阶段：放置捷克军团标记，之后在东线发动攻势的投掷点数-1，直到事件“捷克军团的帆船”【54号事件卡】生效",
   "ops": [
    {
     "phase": "headline",
     "op": "PLACE_MARKER",
     "marker": "CZECH_LEGION",
     "text": "放置捷克军团标记（东线攻势 -1，直到 54 号事件「捷克军团的帆船」生效）"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "捷克军团是一个希望建立起属于自己的独立国家而为协约国效力的战斗组织。他们在俄国爆发内战后被困在了敌后。起初托洛茨基和布尔什维克政权试图用让他们安全通过西伯利亚的承诺以解除他们的武装。但不巧的是由于一场阴差阳错的冲突，导致捷克军团加入白军并介入了俄国内战"},
  "10": {
   "id": "10",
   "no": "8",
   "name": "布列斯特-立陶夫斯克条约",
   "epoch": "白昼",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "FINLAND",
     "SOUTHERN"
    ],
    "pull": [
     "BALTIC"
    ],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 南线；敌军后撤 波罗的海"
   },
   "effect": "政见分歧阶段：黑暗时期卡牌加入抽牌组；激活协约国战线；休眠德国（波罗的海）战线",
   "ops": [
    {
     "phase": "political",
     "op": "ADD_DECK",
     "deck": "DARKNESS",
     "text": "黑暗时期卡牌加入抽牌组"
    },
    {
     "phase": "political",
     "op": "ACTIVATE_FRONT",
     "front": "ALLIED",
     "text": "激活协约国战线"
    },
    {
     "phase": "political",
     "op": "DEACTIVATE_FRONT",
     "front": "BALTIC",
     "text": "休眠德国（波罗的海）战线"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "即使经过了漫长的谈判，德国却依旧没有得到满意的答复。他们再一次发动的进攻成功迫使新生苏维埃政权在1918年3月接受了这个屈辱的条约。这个条约事实上使德国脱离了东线战场，并且让苏联失去了对芬兰，波罗的海诸国和乌克兰的控制，另外条约还要求将苏联的一部分领土割让给了土耳其。"},
  "11": {
   "id": "11",
   "no": "2",
   "name": "芬兰内战爆发",
   "epoch": "白昼",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "BALTIC"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海"
   },
   "effect": "头条阶段：激活芬兰战线",
   "ops": [
    {
     "phase": "headline",
     "op": "ACTIVATE_FRONT",
     "front": "FINLAND",
     "text": "激活芬兰战线"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "从1918年1月到5月，芬兰爆发了“红军”（由芬兰人民代表大会领导的社会民主党）和参议院领导的保守派“白军”之间的内战。芬兰的红白两党得到了俄罗斯国内各自派系的支持。"},
  "12": {
   "id": "12",
   "no": "7",
   "name": "波罗的海防卫军登陆芬兰",
   "epoch": "白昼",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "FINLAND",
     "BALTIC",
     "SOUTHERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 芬兰 南线"
   },
   "effect": "苏维埃行动阶段：行动阶段没有限制",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动阶段没有限制"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1918年3月，吕迪格·冯·德·戈尔茨将军率领的波罗的海防卫军登陆芬兰，帮助内战中的白军，后来成功地将芬兰人民代表团（芬兰内战时期的亲苏红色政权）赶出该地区。"},
  "13": {
   "id": "13",
   "no": "1",
   "name": "白军志愿军",
   "epoch": "白昼",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "FINLAND",
     "SOUTHERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 南线"
   },
   "effect": "苏维埃行动阶段：行动阶段没有限制",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动阶段没有限制"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "“志愿军”是俄国内战中的一支早期的白军部队，最初是由俄国将军米哈伊尔·阿列克谢耶夫和拉夫尔·科尔尼洛夫在1917年末建立的。这支部队包括学生，支持民主的军校生，前政府官员和哥萨克。在1918年的3月份，安东·邓尼金将军接手了这支部队，此时“志愿军”人数已经接近6000人。"},
  "14": {
   "id": "14",
   "no": "15",
   "name": "奥斯曼占领高加索",
   "epoch": "白昼",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "FINLAND",
     "SOUTHERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 南线"
   },
   "effect": "头条阶段：进攻所有战线时投掷点数-1",
   "ops": [
    {
     "phase": "headline",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "FINLAND",
      "BALTIC",
      "ALLIED",
      "SOUTHERN",
      "EASTERN",
      "POLAND"
     ],
     "delta": -1,
     "duration": "turn",
     "text": "进攻所有战线时-1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "土耳其军队在俄罗斯签署《布列斯特-立陶夫斯克条约》投降后，出兵占领了高加索地区。但他们很快发现自己与英国领导的“邓斯特部队”，里海舰队中央委员会独裁政权和亚美尼亚山地共和国等白人势力纠缠在了一起。1918年10月30日慕德鲁斯停战后，土耳其军队撤离该地区。"},
  "15": {
   "id": "15",
   "no": "4",
   "name": "卡尔·曼纳海姆",
   "epoch": "白昼",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "FINLAND",
     "BALTIC"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 芬兰"
   },
   "effect": "头条阶段：用Mannerheim(4)单位取代芬兰前线;保持其激活/非激活状态。",
   "ops": [
    {
     "phase": "headline",
     "op": "REPLACE_FRONT",
     "front": "FINLAND",
     "to_unit": "MANNERHEIM",
     "combat_value": 4,
     "keep_activation": true,
     "text": "用 Mannerheim(4) 取代芬兰前线，保持激活状态"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1918年1月15日，卡尔·曼纳海姆成为芬兰白卫军的最高指挥官。在对工业城市坦佩雷的一系列战役中取得胜利后，1918年春天，他将红军赶出芬兰，赶到了卡累利阿。"},
  "16": {
   "id": "16",
   "no": "35",
   "name": "西班牙大流感",
   "epoch": "黑夜",
   "ap": 0,
   "ap_raw": "0",
   "advance": {
    "push": [],
    "pull": [
     "FINLAND",
     "BALTIC",
     "ALLIED",
     "SOUTHERN",
     "EASTERN",
     "POLAND"
    ],
    "steps": 1,
    "dice": null,
    "raw": "敌军后撤；全部前线后撤"
   },
   "effect": "苏维埃行动阶段：本回合不允许发起进攻",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "ACTION_RESTRICTION",
     "forbid_all_attack": true,
     "kind": "attack",
     "text": "本回合不允许发起进攻"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1919年，世界上最大的流感大流行席卷全球，俄罗斯的军队也未能幸免。斑疹伤寒在俄罗斯内战中是一个伟大的杀手，在盟军干预期间死亡的90%的美国人都是这样是西班牙流感的受害者，甚至苏联俄共（布）中央书记处主任雅科布·斯维尔德洛夫也被西班牙流感的爆发击倒。"},
  "17": {
   "id": "17",
   "no": "52",
   "name": "极端天气",
   "epoch": "黑夜",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [],
    "pull": [],
    "steps": 1,
    "dice": "按牌面骰点分支（1–3 / 4–6）",
    "raw": "敌军推进（掷骰）：（1/2/3）协约国 波罗的海 波兰 / （4/5/6）南线 东线"
   },
   "effect": "苏维埃行动阶段：（1/2/3）本回合不允许对南线和东线发起进攻；苏维埃行动阶段：（4/5/6）本回合不允许对协约国，波罗的海和波兰发起进攻",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "CONDITIONAL",
     "on": "die_1d6",
     "branches": [
      {
       "roll": [
        1,
        2,
        3
       ],
       "op": "ACTION_RESTRICTION",
       "forbid": [
        "SOUTHERN",
        "EASTERN"
       ],
       "kind": "attack"
      },
      {
       "roll": [
        4,
        5,
        6
       ],
       "op": "ACTION_RESTRICTION",
       "forbid": [
        "ALLIED",
        "BALTIC",
        "POLAND"
       ],
       "kind": "attack"
      }
     ],
     "text": "(1/2/3) 禁南线与东线；(4/5/6) 禁协约国、波罗的与波兰"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "俄国内战时有许截然不同的气候。天气一个会影响战争的重要因素，常常会打乱和妨碍原先战略部署。"},
  "18": {
   "id": "18",
   "no": "33",
   "name": "大波兰起义",
   "epoch": "黑夜",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "FINLAND",
     "SOUTHERN",
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 东线 芬兰 南线"
   },
   "effect": "头条阶段：波兰战线激活",
   "ops": [
    {
     "phase": "headline",
     "op": "ACTIVATE_FRONT",
     "front": "POLAND",
     "text": "波兰战线激活"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "在第一次世界大战之后的1918年12月，波兰钢琴家伊格纳西·帕德雷夫斯在波兹南发动了一场波兰民族主义起义。直到1919年6月《凡尔赛条约》签署时，波兰已被认定为一个“未确定边界”的国家。"},
  "19": {
   "id": "19",
   "no": "24",
   "name": "“北极熊远征”",
   "epoch": "黑夜",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 东线"
   },
   "effect": "本回合不允许对芬兰发动攻势；头条阶段：激活协约国战线",
   "ops": [
    {
     "phase": "unspecified",
     "op": "ACTION_RESTRICTION",
     "forbid": [
      "FINLAND"
     ],
     "kind": "attack",
     "text": "本回合不允许对芬兰发动攻势"
    },
    {
     "phase": "headline",
     "op": "ACTIVATE_FRONT",
     "front": "ALLIED",
     "text": "激活协约国战线"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1918年9月，美国总统伍德罗·威尔逊应法国和英国的请求，向俄罗斯北部派遣了5000名美军。这些美军直到1919年7月被召回之前一直留在苏联境内并持续与苏联军队交战。"},
  "20": {
   "id": "20",
   "no": "50",
   "name": "引进政委制度",
   "epoch": "黑夜",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "ALLIED"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 协约国"
   },
   "effect": "苏维埃行动阶段：所有进攻投掷点数+1；政见分歧阶段：自动损失1点政治点数",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "FINLAND",
      "BALTIC",
      "ALLIED",
      "SOUTHERN",
      "EASTERN",
      "POLAND"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "所有进攻投掷+1"
    },
    {
     "phase": "political",
     "op": "POLITICAL_LEVEL_DELTA",
     "delta": -1,
     "timing": "phase4",
     "text": "自动损失 1 点政治点数"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "列夫·托洛茨基(原名列夫·戴维德维奇·布朗斯坦)是一个顽固的布尔什维克，他创建的红军是苏联赢得了最终胜利的关键。托洛茨基制定了任命政治委员到军队中去的程序，政委可以用于监督军官的表现和他的忠诚。"},
  "21": {
   "id": "21",
   "no": "20",
   "name": "左派社会主义者大起义",
   "epoch": "黑夜",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "BALTIC",
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 东线"
   },
   "effect": "政见分歧阶段：如果“布列斯特-立陶夫斯克条约”已生效，则在政见分歧阶段使用政见分歧表修正政治点数；如果“布哈林的选择”已生效，则自动获得1点政治点数；",
   "ops": [
    {
     "phase": "political",
     "op": "ROLL_POLITICAL_TABLE",
     "condition": {
      "card_active": "10"
     },
     "text": "若布列斯特条约已生效，用政见分歧表修正政治点数"
    },
    {
     "phase": "political",
     "op": "POLITICAL_LEVEL_DELTA",
     "delta": 1,
     "condition": {
      "card_active": "49"
     },
     "text": "若布哈林的选择已生效，自动获得 1 点政治点数"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1918年7月4日，第五届全俄苏维埃大会未能就“德国政策”达成共识，左翼社会革命党发起了一场重大的政治叛乱，试图重启与德国的战争。起义导致德国大使被暗杀，克里姆林宫被爆破，列宁也因此受伤(颈部中弹)。"},
  "22": {
   "id": "22",
   "no": "25",
   "name": "卡尔王子退位",
   "epoch": "黑夜",
   "ap": 1,
   "ap_raw": "1",
   "advance": {
    "push": [
     "BALTIC",
     "SOUTHERN",
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 东线 波罗的海 南线"
   },
   "effect": "苏维埃行动阶段：行动阶段没有限制；政见分歧阶段：撤退：芬兰战线可以在本回合被移除（见规则10.1.3）",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动阶段没有限制"
    },
    {
     "phase": "political",
     "op": "REMOVE_FRONT_ROLL",
     "front": "FINLAND",
     "rule": "10.1.3",
     "optional": true,
     "text": "撤退：芬兰战线可以在本回合被移除"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1918年10月，德国皇帝的弟弟弗里德里希·卡尔被选为芬兰王子。大约一个月后，德国投降，他觉得自己的王位站不住脚，甚至在进入德国之前就放弃了王位。"},
  "23": {
   "id": "23",
   "no": "41",
   "name": "无政府主义大起义",
   "epoch": "黑夜",
   "ap": 1,
   "ap_raw": "1",
   "advance": {
    "push": [],
    "pull": [],
    "steps": 1,
    "dice": "按牌面骰点分支（1–3 / 4–6）",
    "raw": "（掷骰）敌军推进（1/2/3）/ 敌军后撤（4/5/6）南线"
   },
   "effect": "政见分歧阶段：投掷政见分歧表；政见分歧阶段：如果黎明牌组尚未加入游戏，将这张牌放进黎明牌组中。",
   "ops": [
    {
     "phase": "political",
     "op": "ROLL_POLITICAL_TABLE",
     "text": "投掷政见分歧表"
    },
    {
     "phase": "political",
     "op": "SHUFFLE_SELF_INTO_DECK",
     "deck": "DAWN",
     "condition": {
      "deck_not_in_game": "DAWN"
     },
     "text": "若黎明牌组未加入游戏，把这张牌放进黎明牌组"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "农民工厂工人内斯托尔·马赫诺利用了他的祖国乌克兰对极权的不信任,将一个农民联盟组织成一支无政府主义军队，升起黑旗，同时攻击红军和白军。在与红军短暂结盟后，玛赫诺再次反对红军，到1920年11月下旬，他的军队被清算，他本人则被流放。"},
  "24": {
   "id": "24",
   "no": "46",
   "name": "保卫圣彼得堡",
   "epoch": "黑夜",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "SOUTHERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 南线"
   },
   "effect": "2 行动点 或 在圣彼得堡放置一个要塞标记（见规则10.2）；苏维埃行动阶段：行动阶段没有限制",
   "ops": [
    {
     "phase": "unspecified",
     "op": "CHOICE",
     "options": [
      {
       "gain_ap": 2
      },
      {
       "op": "PLACE_MARKER",
       "marker": "FORTRESS",
       "location": "PETROGRAD",
       "rules_ref": "[10.2]"
      }
     ],
     "text": "2 行动点 或 在圣彼得堡放置要塞标记"
    },
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动阶段没有限制"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1919年10月，列宁得到了一个坏消息，邓尼金的白军已经对莫斯科的威胁而尤登尼奇的军队已经抵达了彼得格勒的郊区，此时列宁决定放弃彼得格勒。然而，托洛茨基表示反对并说服中央委员会前去保护彼得格勒;他亲自指挥士气低落的季诺维也夫，进行了英勇的防御，从而保住了曾经的首都。"},
  "25": {
   "id": "25",
   "no": "30",
   "name": "雅西会议",
   "epoch": "黑夜",
   "ap": 1,
   "ap_raw": "1",
   "advance": {
    "push": [],
    "pull": [
     "ALLIED"
    ],
    "steps": 1,
    "dice": null,
    "raw": "敌军后撤 协约国"
   },
   "effect": "政见分歧阶段：重复投掷骰子以调整政治等级且骰子修正+1（不可叠加）；直到判定失败或者获得胜利",
   "ops": [
    {
     "phase": "political",
     "op": "ROLL_POLITICAL_LEVEL",
     "repeat": "until_fail_or_victory",
     "drm": 1,
     "stackable": false,
     "text": "重复掷骰调整政治等级，骰子修正 +1（不可叠加），直到失败或获胜"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "在与德国签署停战协议10天后，来自白人各政治派别的代表在当时的罗马尼亚首都雅西召开会议。这些代表试图消除他们在政治上的分歧和统一战略目标，但这次会议是一次巨大的失败，同时也向西方同盟国揭示了各种白人派系之间的分裂程度。"},
  "26": {
   "id": "26",
   "no": "22",
   "name": "邓斯特部队",
   "epoch": "黑夜",
   "ap": null,
   "ap_raw": "如果“德国投降”已激活，获得3行动点；否则获得1行动点",
   "advance": {
    "push": [
     "ALLIED",
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 东线 协约国"
   },
   "effect": "苏维埃行动阶段：行动阶段没有限制；政见分歧阶段：政治分歧阶段自动失去1点政治点数",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动阶段没有限制"
    },
    {
     "phase": "political",
     "op": "POLITICAL_LEVEL_DELTA",
     "delta": -1,
     "timing": "phase4",
     "term_normalize": "政治分歧阶段→政见分歧阶段",
     "text": "自动失去 1 点政治点数"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "邓斯特部队是一支大约1000人左右的小规模部队，其中有英国人，加拿大人和新西兰人组成。他们在布列斯特-立陶夫斯克条约签订之后奉命前往石油资源丰富的里海地区。他们在里海的部署不仅是为了防止土耳其的占领，同时也是为了防止这里成为红色政权的立足之地。邓斯特部队在库班战役之后的九月十四号撤离该区域"},
  "27": {
   "id": "27",
   "no": "26",
   "name": "“红色凡尔登”",
   "epoch": "黑夜",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "BALTIC",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 波兰"
   },
   "effect": "苏维埃行动阶段：进攻南线时投掷点数+1；重建红军时投掷点数+1；",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "SOUTHERN"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "进攻南线+1"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "rebuild",
     "delta": 1,
     "duration": "turn",
     "text": "重建红军+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "察里津，这座在伏尔加河旁边的城市已经被邓尼金所率领的白军占领了。为了夺回这座城市，列宁派遣布尔什维克中最残酷的拥护者约瑟夫·斯大林带兵前往察里津，斯大林命令日洛巴带领其手下的“钢铁师”突破白军的包围并攻击了白军的后方。由于大多数战役发生在这座城市，因此这里也被称为“红色凡尔登”，后来这座城市亦被改名为“斯大林格勒”"},
  "28": {
   "id": "28",
   "no": "27",
   "name": "德国投降矣！",
   "epoch": "黑夜",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "SOUTHERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 南线"
   },
   "effect": "头条阶段：将黎明牌组加入游戏；头条阶段：将波罗的海战线上的德国算子换成尤登尼奇算子；头条阶段：激活协约国战线；苏维埃行动阶段：本回合不允许对波罗的海战线发起进攻",
   "ops": [
    {
     "phase": "headline",
     "op": "ADD_DECK",
     "deck": "DAWN",
     "text": "将黎明牌组加入游戏"
    },
    {
     "phase": "headline",
     "op": "REPLACE_FRONT",
     "front": "BALTIC",
     "from_unit": "GERMANY",
     "to_unit": "YUDENICH",
     "text": "波罗的海德国算子换尤登尼奇算子"
    },
    {
     "phase": "headline",
     "op": "ACTIVATE_FRONT",
     "front": "ALLIED",
     "text": "激活协约国战线"
    },
    {
     "phase": "soviet_action",
     "op": "ACTION_RESTRICTION",
     "forbid": [
      "BALTIC"
     ],
     "kind": "attack",
     "text": "本回合不允许对波罗的海战线进攻"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "尽管消除了来自俄国东线的巨大压力，德国军队仍无法在西线击败盟军的联合部队。1918年11月11日，停战协议生效，德国投降，第一次世界大战结束。苏联也趁此机会拒绝了《布列斯特-立陶夫斯克条约》。"},
  "29": {
   "id": "29",
   "no": "16",
   "name": "顿河哥萨克人发动进攻",
   "epoch": "黑夜",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "SOUTHERN",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 南线 波兰"
   },
   "effect": "苏维埃行动阶段：进攻南线时投掷点数-1；重建红军时投掷点数+1；",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "SOUTHERN"
     ],
     "delta": -1,
     "duration": "turn",
     "text": "进攻南线-1"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "rebuild",
     "delta": 1,
     "duration": "turn",
     "text": "重建红军+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1918年3月，彼得·克拉斯诺夫被推举成为反布尔什维克的顿河哥萨克人的最高领袖。他的骑兵部队在德国人的武器和物资支持下成为了令苏维埃头疼的一股反抗力量（但彼得和他的盟友宣称他们从来没有得到过境外势力的援助）"},
  "30": {
   "id": "30",
   "no": "13",
   "name": "冰上行军",
   "epoch": "黑夜",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "EASTERN"
    ],
    "pull": [
     "SOUTHERN"
    ],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 东线；敌军后撤 南线"
   },
   "effect": "苏维埃行动阶段：行动阶段没有限制",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动阶段没有限制"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "俄国内战的一个决定性时刻发生在1918年的春天。“白卫军”，一支由志愿军组成的白军部队因为抵御不了红军的猛攻，开始主动向库班方向撤退，他们希望在库班得到顿河哥萨克人的支持来反抗红军。这次的撤退也被成为“冰上行军”。"},
  "31": {
   "id": "31",
   "no": "47",
   "name": "高尔察克拒绝合作",
   "epoch": "黑夜",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "BALTIC",
     "ALLIED"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 协约国"
   },
   "effect": "政见分歧阶段：如果波罗的海战线已经推进到了彼得格勒，在这一个回合将他赶出去，否则直接输掉游戏；苏维埃行动阶段：进攻波罗的海和芬兰时投掷点数+1",
   "ops": [
    {
     "phase": "political",
     "op": "CHECK_LOSE",
     "condition": {
      "front_at": {
       "front": "BALTIC",
       "cell": "PETROGRAD"
      }
     },
     "remedy": {
      "push_back": "BALTIC",
      "within": "turn"
     },
     "on_fail": "lose",
     "text": "若波罗的海已推进到彼得格勒，本回合必须把他赶出去，否则直接输掉"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "BALTIC",
      "FINLAND"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "进攻波罗的海和芬兰+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "芬兰的曼纳海姆将军向他的朋友、波罗的海帝国军队的尤德尼奇将军提议联合进攻，条件是他必须接受芬兰的独立。然而，在东线的海军上将高尔察克拒绝了这个条件后，芬兰人拒绝进一步参与，让尤登尼奇的部队自生自灭。"},
  "32": {
   "id": "32",
   "no": "42",
   "name": "波罗的海皇家舰队",
   "epoch": "黑夜",
   "ap": 3,
   "ap_raw": "3（规则7.6）",
   "advance": {
    "push": [
     "FINLAND",
     "BALTIC",
     "ALLIED"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 协约国 波罗的海 芬兰"
   },
   "effect": "政见分歧阶段：投掷政见分歧表",
   "ops": [
    {
     "phase": "political",
     "op": "ROLL_POLITICAL_TABLE",
     "text": "投掷政见分歧表"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1919年夏天，皇家海军出征波罗的海。负责防卫彼得格勒的斯大林面临着更大的麻烦。在克拉斯纳亚戈尔卡堡和塞拉亚洛沙德海军基地将重炮对准了克朗施塔特的水手。起义被镇压后，斯大林在克伦施塔特处决了近70名海军军官，理由是他们同情叛乱。"},
  "33": {
   "id": "33",
   "no": "34",
   "name": "伊哈米尔·图卡切夫斯基",
   "epoch": "黑夜",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "FINLAND",
     "SOUTHERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 南线"
   },
   "effect": "苏维埃行动阶段：进攻东线或波兰时投掷点数+1；重建红军时投掷点数+1",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "EASTERN",
      "POLAND"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "进攻东线或波兰+1"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "rebuild",
     "delta": 1,
     "duration": "turn",
     "text": "重建红军+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "年仅25岁的米哈伊尔·图卡切夫斯基是一位才华横溢的红军领袖，他受命击败了海军上将高尔察克的西伯利亚军队和元帅毕苏斯基的波兰军队。尽管他为苏联做出了许多的贡献，但最终他在1937年被斯大林处决并清洗。"},
  "34": {
   "id": "34",
   "no": "17",
   "name": "日本干涉西伯利亚",
   "epoch": "黑夜",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "BALTIC",
     "ALLIED",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 波兰 协约国"
   },
   "effect": "政见分歧阶段：自动损失1点政治点数；苏维埃行动阶段：进攻东线时投掷点数+1；重建红军时投掷点数+1",
   "ops": [
    {
     "phase": "political",
     "op": "POLITICAL_LEVEL_DELTA",
     "delta": -1,
     "timing": "phase4",
     "text": "自动损失 1 点政治点数"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "EASTERN"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "进攻东线+1"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "rebuild",
     "delta": 1,
     "duration": "turn",
     "text": "重建红军+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1918年5月，大谷喜久藏将军率领的日本军队在西伯利亚的太平洋港口符拉迪沃斯托克登陆。他们表面上对外宣称这个行动是为了帮助捷克军团撤离，但日本军队在该地区呆了两年，甚至是在其他盟国的军队撤离之后才不情愿的离开。"},
  "35": {
   "id": "35",
   "no": "53",
   "name": "高尔察克被俘",
   "epoch": "黎明",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "FINLAND",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 波兰"
   },
   "effect": "苏维埃行动阶段：进攻东线时投掷点数+1",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "EASTERN"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "进攻东线+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "白军在东部的失利给他们带来了政治动荡。在1920年1月15日，西伯利亚所谓的“政治中心”为了讨好不断前进的苏联军队，他们抓住了高尔察克上将，并把他交给了红色当局。这些当地的布尔什维克党人后来开枪打死了他，把他的尸体扔进了冰冷的安加拉河。"},
  "36": {
   "id": "36",
   "no": "31",
   "name": "乌克兰督政府",
   "epoch": "黎明",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "ALLIED",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 协约国 波兰"
   },
   "effect": "苏维埃行动阶段：进攻南线时投掷点数+1",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "SOUTHERN"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "进攻南线+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "在前保险簿记员西蒙·彼得留拉的影响下，乌克兰督政府(或“Rada”)在海特曼（军事指挥官）斯科罗帕德斯基垮台后开始在乌克兰掌权。尽管它得到了民族主义者的大力支持，但它未能在该地区站稳脚跟，也未能解决乌克兰的经济问题。被红军驱逐流亡后，执政当局与波兰结成了联盟。"},
  "37": {
   "id": "37",
   "no": "44",
   "name": "伏龙芝攻势",
   "epoch": "黎明",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "BALTIC",
     "SOUTHERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 南线"
   },
   "effect": "政见分歧阶段：撤退：东部战线可以在本回合被移除；苏维埃行动阶段：进攻东线时投掷点数+2",
   "ops": [
    {
     "phase": "political",
     "op": "REMOVE_FRONT_ROLL",
     "front": "EASTERN",
     "rule": "10.1.3",
     "optional": true,
     "text": "撤退：东部战线可以在本回合被移除"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "EASTERN"
     ],
     "delta": 2,
     "duration": "turn",
     "text": "进攻东线+2"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "现年33岁的米哈伊尔·伏龙芝是一名磨坊工人，他的第一次军事经验是在10月的彼得格勒起义中领导了一个旅的士兵。他在起义中出色的表现使他得到了大量的军事支持被用以镇压东部科扎克的白军。1919年8月，他把高尔察克被赶出乌拉尔山脉，赶到了西伯利亚中部深处。"},
  "38": {
   "id": "38",
   "no": "40",
   "name": "目标：莫斯科",
   "epoch": "黎明",
   "ap": null,
   "ap_raw": "",
   "advance": {
    "push": [
     "SOUTHERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 / 行动点；南线向莫斯科推进一格"
   },
   "effect": "白军移动阶段：南线向莫斯科推进一格；苏维埃行动阶段：然后你获得一行动点；使用行动点对南线发起攻击，如果攻击失败继续需重复以上两个步骤，直到南线推进至莫斯科，则游戏直接失败",
   "ops": [
    {
     "phase": "white_move",
     "op": "SPECIAL_EVENT",
     "event_no": 40,
     "rules_ref": "[10.2]",
     "text": "南线向莫斯科推进一格（10.2 #40）"
    },
    {
     "phase": "white_move",
     "op": "ADVANCE_FRONT",
     "front": "SOUTHERN",
     "steps": 1,
     "loop": "until_moscow",
     "text": "南线向莫斯科推进一格"
    },
    {
     "phase": "soviet_action",
     "op": "GAIN_AP",
     "amount": 1,
     "text": "然后获得 1 行动点"
    },
    {
     "phase": "soviet_action",
     "op": "LOOP_STEPS",
     "steps": [
      "attack SOUTHERN"
     ],
     "on_fail": "repeat_prev_two",
     "text": "用行动点攻南线，失败则重复以上两步"
    },
    {
     "phase": "any",
     "op": "LOSE_GAME",
     "condition": {
      "front_at": {
       "front": "SOUTHERN",
       "cell": "MOSCOW"
      }
     },
     "text": "南线推进至莫斯科则游戏直接失败"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1919年夏天，邓尼金将军得意于近期进攻的胜利，下令南线全部部队向莫斯科挺进。虽然这一攻势一直延伸到奥廖尔，但最终还是失败了。弗兰格男爵后来写道，这次进攻是\"无异于给南俄的军队判了死刑\"。"},
  "39": {
   "id": "39",
   "no": "32",
   "name": "法国军队占领敖德萨",
   "epoch": "黎明",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "BALTIC",
     "EASTERN",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 东线 波兰"
   },
   "effect": "苏维埃行动阶段：进攻南线时自动损失1点行动点，南线后撤1格；重建红军时投掷点数+1",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "SPEND_AP",
     "amount": 1,
     "trigger": "attack SOUTHERN",
     "automatic": true,
     "text": "进攻南线时自动损失 1 点行动点"
    },
    {
     "phase": "soviet_action",
     "op": "RETREAT_FRONT",
     "front": "SOUTHERN",
     "steps": 1,
     "text": "南线后撤 1 格"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "rebuild",
     "delta": 1,
     "duration": "turn",
     "text": "重建红军+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1918年12月18日，法国军队在黑海港口敖德萨登陆并将其迅速占领。他们的目的是支持白军志愿军，但很快他们之间产生了分歧，法国人甚至不接受白军在城市防御方面的援助。"},
  "40": {
   "id": "40",
   "no": "43",
   "name": "英军士兵抗命",
   "epoch": "黎明",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "FINLAND",
     "SOUTHERN",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 南线 波兰"
   },
   "effect": "政见分歧阶段：撤退：本回合可以移除协约国前线；苏维埃行动阶段：进攻协约国时投掷点数+1",
   "ops": [
    {
     "phase": "political",
     "op": "REMOVE_FRONT_ROLL",
     "front": "ALLIED",
     "rule": "10.1.3",
     "optional": true,
     "text": "撤退：本回合可以移除协约国前线"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "ALLIED"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "进攻协约国+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1919年8月28日，英国军队奉命占领Koikori村，但是英军进攻被击退了。一周后，当面对突袭另一个村庄的命令时，英国士兵拒绝了命令，这导致军事法庭对93名士兵进行了审判，行刑队处决了其中13人。"},
  "41": {
   "id": "41",
   "no": "60",
   "name": "波兰人发起反攻",
   "epoch": "黎明",
   "ap": 4,
   "ap_raw": "4",
   "advance": {
    "push": [
     "SOUTHERN",
     "EASTERN",
     "POLAND"
    ],
    "pull": [],
    "steps": 2,
    "frontSteps": { "POLAND": 2, "EASTERN": 1, "SOUTHERN": 1 },
    "dice": null,
    "raw": "敌军推进 东线 南线 波兰（推进2格）"
   },
   "effect": "苏维埃行动阶段：行动没有限制",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "NO_RESTRICTION",
     "text": "行动没有限制"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "在华沙岌岌可危的情况下，1920年8月16日，约瑟夫·毕苏斯基发动了一次突然的反击，他将部队直接带到了图哈切夫斯基元帅指挥的苏联部队后方，发起了偷袭。这次进攻的胜利给了波兰人赢得了一些喘息的空间，也提高了和平谈判的可能性。"},
  "42": {
   "id": "42",
   "no": "54",
   "name": "捷克军团的帆船",
   "epoch": "黎明",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "ALLIED",
     "POLAND"
    ],
    "pull": [
     "SOUTHERN"
    ],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 协约国 波兰；敌军撤退 南线"
   },
   "effect": "苏维埃行动阶段：移除捷克军团标记",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "REMOVE_MARKER",
     "marker": "CZECH_LEGION",
     "text": "移除捷克军团标记"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "到1920年，受困的捷克军团终于能够在穿越西伯利亚后撤离，并从符拉迪沃斯托克港口起航，返回他们的新国家。在此之后谣言四起，说这次交易涉及沙皇帝国黄金储备的归还，但这从未被完全证实。"},
  "43": {
   "id": "43",
   "no": "55",
   "name": "布拉克·俾路支维茨",
   "epoch": "黎明",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "FINLAND",
     "EASTERN",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 东线 波兰"
   },
   "effect": "苏维埃行动阶段：进攻波兰战线时投掷点数-1",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "POLAND"
     ],
     "delta": -1,
     "duration": "turn",
     "text": "进攻波兰战线-1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "冒险家布拉克·俾路支维茨在1920年初与波兰人取得联系，提出帮助他们对抗苏联。他参加了波兰骑兵团的多场战役，甚至还参与了白俄罗斯起义。他与波兰的联系也没有随着俄国内战而结束；当纳粹德国在1939年9月入侵华沙时，他也在那里保卫过华沙。"},
  "44": {
   "id": "44",
   "no": "49",
   "name": "反犹大屠杀",
   "epoch": "黎明",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "BALTIC",
     "ALLIED",
     "POLAND"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 波罗的海 协约国 波兰"
   },
   "effect": "苏维埃行动阶段：进攻南线和协约国时投掷点数+1；同时这个回合里修正政治点数+1",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "SOUTHERN",
      "ALLIED"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "进攻南线和协约国+1"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "political",
     "delta": 1,
     "duration": "turn",
     "note": "卡面「修正政治点数+1」未指明是掷骰 DRM 还是等级 +1；按 DRM 记，待用户定",
     "text": "本回合修正政治点数+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1919年夏秋两季，在基辅附近爆发了各种反犹大屠杀(有组织的屠杀和财产破坏)，这些大屠杀通常有白军志愿军部队的协助。他们的指挥官安东尼·德尼金将军否认对此负责，但对犹太人使用的暴力令白军的事业受到了极大的打击。"},
  "45": {
   "id": "45",
   "no": "56",
   "name": "海间联邦",
   "epoch": "黎明",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "SOUTHERN"
    ],
    "pull": [
     "BALTIC"
    ],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 南线；敌军后撤 波罗的海"
   },
   "effect": "苏维埃行动阶段：进攻波兰战线时投掷点数+1",
   "ops": [
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "POLAND"
     ],
     "delta": 1,
     "duration": "turn",
     "text": "进攻波兰战线+1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "新波兰国家的领导人约瑟夫·毕苏斯基梦想着一个统一的大波兰联邦，由于它将延伸到波罗的海、黑海和亚得里亚海，因此被称为\"海间联邦\"。这个联邦将包括波罗的海国家、白俄罗斯、乌克兰、罗马尼亚、南斯拉夫等国。这将是对新苏联和德国的制衡。虽然波兰奉行扩张主义政策，但这个计划绝对是是不切实际的。"},
  "46": {
   "id": "46",
   "no": "51",
   "name": "跨越寇松线",
   "epoch": "黎明",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "ALLIED",
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 东线 协约国"
   },
   "effect": "头条阶段：放置寇松线标记",
   "ops": [
    {
     "phase": "headline",
     "op": "PLACE_MARKER",
     "marker": "KURZON_LINE",
     "text": "放置寇松线标记"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1919年12月8日，英国外交大臣寇松勋爵表示协约国已经确定了波兰东部与俄罗斯的边界。这条人工划定的边界线被称为寇松线，大致相当于今天波兰东部的疆界线。1920年夏天，图哈切夫斯基率领的红军公然越界，企图占领华沙。"},
  "47": {
   "id": "47",
   "no": "57",
   "name": "克里米亚孤岛",
   "epoch": "黎明",
   "ap": 2,
   "ap_raw": "2",
   "advance": {
    "push": [
     "FINLAND",
     "BALTIC",
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 波罗的海 东线"
   },
   "effect": "政见分歧阶段：撤退：南部战线可以在本回合被移除；苏维埃行动阶段：进攻波兰和南线时投掷点数-1",
   "ops": [
    {
     "phase": "political",
     "op": "REMOVE_FRONT_ROLL",
     "front": "SOUTHERN",
     "rule": "10.1.3",
     "optional": true,
     "text": "撤退：南部战线可以在本回合被移除"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "POLAND",
      "SOUTHERN"
     ],
     "delta": -1,
     "duration": "turn",
     "text": "进攻波兰和南线-1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "1920年4月，邓尼金将军逃离俄罗斯，并将他的部队移交给彼得·弗兰格男爵，后者继续在克里米亚半岛建立要塞。经过艰苦卓绝的努力，红军得以攻入半岛，这迫使男爵和他的部队进行了紧急撤退。"},
  "48": {
   "id": "48",
   "no": "59",
   "name": "赤色骑兵",
   "epoch": "黎明",
   "ap": 3,
   "ap_raw": "3",
   "advance": {
    "push": [
     "SOUTHERN",
     "EASTERN"
    ],
    "pull": [],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 东线 南线"
   },
   "effect": "政见分歧阶段：撤退：波兰战线可以在本回合被移除（见规则10.1.3）；苏维埃行动阶段：进攻波兰战线时投掷点数-1",
   "ops": [
    {
     "phase": "political",
     "op": "REMOVE_FRONT_ROLL",
     "front": "POLAND",
     "rule": "10.1.3",
     "optional": true,
     "text": "撤退：波兰战线可以在本回合被移除"
    },
    {
     "phase": "soviet_action",
     "op": "DRM_DELTA",
     "target": "attack",
     "fronts": [
      "POLAND"
     ],
     "delta": -1,
     "duration": "turn",
     "text": "进攻波兰战线-1"
    }
   ],
   "deck_card": true,
   "confirmed": true
  ,
   "historical_text": "前金属加工工人克利缅特·伏罗希洛夫受到斯大林的庇护，在红军中步步高升。由于表现出了极强的组织能力，他成为了科纳米亚骑兵队(Konarmia)的首席政治官。科纳米亚骑兵队主要由哥萨克人组成。科纳米亚在随后的战役中表现出了巨大的战斗力，除了华沙战役。"},
  "49": {
   "id": "49",
   "no": "8",
   "name": "布哈林的选择",
   "epoch": "",
   "ap": 1,
   "ap_raw": "1",
   "advance": {
    "push": [
     "FINLAND",
     "EASTERN"
    ],
    "pull": [
     "BALTIC"
    ],
    "steps": 1,
    "dice": null,
    "raw": "敌军推进 芬兰 东线；敌军后撤 波罗的海"
   },
   "effect": "将黑夜事件卡加入抽牌堆；德国战线依旧保持激活；协约国战线依旧保持未激活；提高1点政治等级",
   "ops": [
    {
     "phase": "headline",
     "op": "ADD_DECK",
     "deck": "DARKNESS",
     "text": "将黑夜事件卡加入抽牌堆"
    },
    {
     "phase": "headline",
     "op": "KEEP_FRONT_STATE",
     "front": "BALTIC",
     "state": "active",
     "text": "德国战线依旧保持激活"
    },
    {
     "phase": "headline",
     "op": "KEEP_FRONT_STATE",
     "front": "ALLIED",
     "state": "inactive",
     "text": "协约国战线依旧保持未激活"
    },
    {
     "phase": "political",
     "op": "POLITICAL_LEVEL_DELTA",
     "delta": 1,
     "text": "提高 1 点政治等级"
    }
   ],
   "deck_card": false,
   "confirmed": true
  ,
   "historical_text": "奥地利和德国在布列斯特-利托夫斯克的和平协议激怒了布尔什维克领导层中的大部分人，因为这项协议会使他们失去很多战略原材料和农业用地。布尔什维克其中的一个领袖-尼古拉·布哈林选择拒绝和平协议并继续这场反对德国的“革命战争”"}
 },
 "FRONTS": [
  {
   "id": "FINLAND",
   "zh": "芬兰",
   "unit": "Svinhufvud",
   "active": false,
   "combat": 3,
   "start_order": 1,
   "faces": [
    {
     "unit": "Svinhufvud",
     "face": "active",
     "combat": 3
    },
    {
     "unit": "Mannerheim",
     "face": "active",
     "combat": 4
    },
    {
     "unit": "Svinhufvud",
     "face": "inactive",
     "combat": null
    },
    {
     "unit": "Mannerheim",
     "face": "inactive",
     "combat": null
    }
   ]
  },
  {
   "id": "BALTIC",
   "zh": "波罗的",
   "unit": "Germany",
   "active": true,
   "combat": 4,
   "start_order": 1,
   "faces": [
    {
     "unit": "Yudenich",
     "face": "active",
     "combat": 3
    },
    {
     "unit": "Germany",
     "face": "active",
     "combat": 4
    },
    {
     "unit": "Germany",
     "face": "inactive",
     "combat": null
    }
   ]
  },
  {
   "id": "ALLIED",
   "zh": "协约国",
   "unit": "U.S.",
   "active": false,
   "combat": 4,
   "start_order": 1,
   "faces": [
    {
     "unit": "U.S.",
     "face": "active",
     "combat": 4
    },
    {
     "unit": "U.S.",
     "face": "inactive",
     "combat": null
    }
   ]
  },
  {
   "id": "SOUTHERN",
   "zh": "南方",
   "unit": "Denikin",
   "active": true,
   "combat": 3,
   "start_order": 1,
   "faces": [
    {
     "unit": "Denikin",
     "face": "active",
     "combat": 3
    }
   ]
  },
  {
   "id": "EASTERN",
   "zh": "东方",
   "unit": "Kolchak",
   "active": true,
   "combat": 3,
   "start_order": 1,
   "faces": [
    {
     "unit": "Kolchak",
     "face": "active",
     "combat": 3
    }
   ]
  },
  {
   "id": "POLAND",
   "zh": "波兰",
   "unit": "Pilsudski",
   "active": false,
   "combat": 3,
   "start_order": 1,
   "faces": [
    {
     "unit": "Pilsudski",
     "face": "active",
     "combat": 3
    },
    {
     "unit": "Pilsudski",
     "face": "inactive",
     "combat": null
    }
   ]
  }
 ],
 "UNIT_COMBAT": {
  "SVINHUFVUD": 3,
  "MANNERHEIM": 4,
  "DENIKIN": 3,
  "YUDENICH": 3,
  "KOLCHAK": 3,
  "GERMANY": 4,
  "US": 4,
  "PILSUDSKI": 3
 },
 "POLITICAL_TRACK": [
  {
   "level": 0,
   "resist": null,
   "label": "革命失败"
  },
  {
   "level": 1,
   "resist": 3,
   "label": "被国际所排斥"
  },
  {
   "level": 2,
   "resist": 3,
   "label": "被国际所排斥"
  },
  {
   "level": 3,
   "resist": 3,
   "label": "被国际所排斥"
  },
  {
   "level": 4,
   "resist": 4,
   "label": "获得左派的同情"
  },
  {
   "level": 5,
   "resist": 4,
   "label": "获得左派的同情"
  },
  {
   "level": 6,
   "resist": 4,
   "label": "获得左派的同情"
  },
  {
   "level": 7,
   "resist": 5,
   "label": "协约国开始退缩"
  },
  {
   "level": 8,
   "resist": 5,
   "label": "协约国开始退缩"
  },
  {
   "level": 9,
   "resist": null,
   "label": "革命胜利！"
  },
  {
   "level": 10,
   "resist": null,
   "label": "10*（仅 C3i 可选规则）"
  }
 ],
 "BOARD": {
  "size": [
   6600,
   5102
  ],
  "spaces": [
   {
    "id": "SPACE_FIN_4",
    "name": "瓦萨",
    "x": 1751,
    "y": 318,
    "w": 382,
    "h": 384,
    "track": "FINLAND",
    "order": 1,
    "value": 4,
    "crisis": false,
    "center": [
     1942,
     510
    ]
   },
   {
    "id": "SPACE_FIN_3",
    "name": "赫尔辛基",
    "x": 1844,
    "y": 902,
    "w": 382,
    "h": 384,
    "track": "FINLAND",
    "order": 2,
    "value": 3,
    "crisis": false,
    "center": [
     2035,
     1094
    ]
   },
   {
    "id": "SPACE_FIN_2",
    "name": "卡累利阿",
    "x": 2516,
    "y": 771,
    "w": 382,
    "h": 383,
    "track": "FINLAND",
    "order": 3,
    "value": 2,
    "crisis": false,
    "center": [
     2707,
     962
    ]
   },
   {
    "id": "SPACE_FIN_1",
    "name": "圣彼得堡",
    "x": 1983,
    "y": 1398,
    "w": 364,
    "h": 364,
    "track": "FINLAND",
    "order": 4,
    "value": 1,
    "crisis": true,
    "center": [
     2165,
     1580
    ]
   },
   {
    "id": "SPACE_BAL_1",
    "name": "圣彼得堡",
    "x": 1983,
    "y": 1398,
    "w": 364,
    "h": 364,
    "track": "BALTIC",
    "order": 4,
    "value": 1,
    "crisis": true,
    "center": [
     2165,
     1580
    ]
   },
   {
    "id": "SPACE_BAL_4",
    "name": "里加",
    "x": 893,
    "y": 1353,
    "w": 360,
    "h": 360,
    "track": "BALTIC",
    "order": 1,
    "value": 4,
    "crisis": false,
    "center": [
     1073,
     1533
    ]
   },
   {
    "id": "SPACE_BAL_3",
    "name": "爱沙尼亚",
    "x": 1373,
    "y": 1183,
    "w": 371,
    "h": 380,
    "track": "BALTIC",
    "order": 2,
    "value": 3,
    "crisis": false,
    "center": [
     1558,
     1373
    ]
   },
   {
    "id": "SPACE_BAL_2",
    "name": "普斯科夫",
    "x": 1563,
    "y": 1775,
    "w": 365,
    "h": 368,
    "track": "BALTIC",
    "order": 3,
    "value": 2,
    "crisis": false,
    "center": [
     1745,
     1959
    ]
   },
   {
    "id": "SPACE_ALL_4",
    "name": "摩尔曼斯克",
    "x": 3594,
    "y": 307,
    "w": 366,
    "h": 366,
    "track": "ALLIED",
    "order": 1,
    "value": 4,
    "crisis": false,
    "center": [
     3777,
     490
    ]
   },
   {
    "id": "SPACE_ALL_3",
    "name": "阿尔汉格尔斯克",
    "x": 3327,
    "y": 1084,
    "w": 395,
    "h": 397,
    "track": "ALLIED",
    "order": 2,
    "value": 3,
    "crisis": false,
    "center": [
     3524,
     1282
    ]
   },
   {
    "id": "SPACE_ALL_2",
    "name": "奥涅加湖",
    "x": 2734,
    "y": 1440,
    "w": 400,
    "h": 398,
    "track": "ALLIED",
    "order": 3,
    "value": 2,
    "crisis": false,
    "center": [
     2934,
     1639
    ]
   },
   {
    "id": "SPACE_ALL_1",
    "name": "沃洛格达",
    "x": 2746,
    "y": 2116,
    "w": 398,
    "h": 386,
    "track": "ALLIED",
    "order": 4,
    "value": 1,
    "crisis": false,
    "center": [
     2945,
     2309
    ]
   },
   {
    "id": "SPACE_SOU_4",
    "name": "克里米亚",
    "x": 462,
    "y": 4052,
    "w": 372,
    "h": 374,
    "track": "SOUTHERN",
    "order": 1,
    "value": 4,
    "crisis": false,
    "center": [
     648,
     4239
    ]
   },
   {
    "id": "SPACE_SOU_3",
    "name": "哈尔科夫",
    "x": 1304,
    "y": 3434,
    "w": 372,
    "h": 375,
    "track": "SOUTHERN",
    "order": 2,
    "value": 3,
    "crisis": false,
    "center": [
     1490,
     3621
    ]
   },
   {
    "id": "SPACE_SOU_2",
    "name": "察里津",
    "x": 2099,
    "y": 4135,
    "w": 374,
    "h": 368,
    "track": "SOUTHERN",
    "order": 3,
    "value": 2,
    "crisis": false,
    "center": [
     2286,
     4319
    ]
   },
   {
    "id": "SPACE_SOU_1",
    "name": "奥廖尔",
    "x": 1599,
    "y": 2938,
    "w": 373,
    "h": 376,
    "track": "SOUTHERN",
    "order": 4,
    "value": 1,
    "crisis": false,
    "center": [
     1785,
     3126
    ]
   },
   {
    "id": "SPACE_EAS_5",
    "name": "伊尔库茨克",
    "x": 5897,
    "y": 3815,
    "w": 360,
    "h": 360,
    "track": "EASTERN",
    "order": 1,
    "value": 5,
    "crisis": false,
    "center": [
     6077,
     3995
    ]
   },
   {
    "id": "SPACE_EAS_4",
    "name": "鄂木斯克",
    "x": 5265,
    "y": 3558,
    "w": 360,
    "h": 360,
    "track": "EASTERN",
    "order": 2,
    "value": 4,
    "crisis": false,
    "center": [
     5445,
     3738
    ]
   },
   {
    "id": "SPACE_EAS_3",
    "name": "叶卡捷琳堡",
    "x": 4621,
    "y": 3328,
    "w": 360,
    "h": 360,
    "track": "EASTERN",
    "order": 3,
    "value": 3,
    "crisis": false,
    "center": [
     4801,
     3508
    ]
   },
   {
    "id": "SPACE_EAS_2",
    "name": "乌法",
    "x": 3851,
    "y": 3621,
    "w": 403,
    "h": 406,
    "track": "EASTERN",
    "order": 4,
    "value": 2,
    "crisis": false,
    "center": [
     4052,
     3824
    ]
   },
   {
    "id": "SPACE_EAS_1",
    "name": "喀山",
    "x": 3221,
    "y": 3152,
    "w": 397,
    "h": 406,
    "track": "EASTERN",
    "order": 5,
    "value": 1,
    "crisis": false,
    "center": [
     3419,
     3355
    ]
   },
   {
    "id": "SPACE_POL_4",
    "name": "华沙",
    "x": 92,
    "y": 1804,
    "w": 376,
    "h": 376,
    "track": "POLAND",
    "order": 1,
    "value": 4,
    "crisis": false,
    "center": [
     280,
     1992
    ]
   },
   {
    "id": "SPACE_POL_3",
    "name": "利沃夫",
    "x": 98,
    "y": 2349,
    "w": 374,
    "h": 374,
    "track": "POLAND",
    "order": 2,
    "value": 3,
    "crisis": false,
    "center": [
     285,
     2536
    ]
   },
   {
    "id": "SPACE_POL_2",
    "name": "日托米尔",
    "x": 332,
    "y": 2917,
    "w": 374,
    "h": 374,
    "track": "POLAND",
    "order": 3,
    "value": 2,
    "crisis": false,
    "center": [
     519,
     3104
    ]
   },
   {
    "id": "SPACE_POL_1",
    "name": "基辅",
    "x": 932,
    "y": 2845,
    "w": 368,
    "h": 368,
    "track": "POLAND",
    "order": 4,
    "value": 1,
    "crisis": true,
    "center": [
     1116,
     3029
    ]
   }
  ],
  "tracks": [
   {
    "track": "FINLAND",
    "name": "芬兰战线",
    "path": [
     [
      1942,
      510
     ],
     [
      2035,
      1094
     ],
     [
      2707,
      962
     ],
     [
      2165,
      1580
     ],
     [
      2258,
      2721
     ]
    ]
   },
   {
    "track": "BALTIC",
    "name": "波罗的海战线",
    "path": [
     [
      1073,
      1533
     ],
     [
      1558,
      1373
     ],
     [
      1745,
      1959
     ],
     [
      2165,
      1580
     ],
     [
      2258,
      2721
     ]
    ]
   },
   {
    "track": "ALLIED",
    "name": "协约国战线",
    "path": [
     [
      3777,
      490
     ],
     [
      3524,
      1282
     ],
     [
      2934,
      1639
     ],
     [
      2945,
      2309
     ],
     [
      2258,
      2721
     ]
    ]
   },
   {
    "track": "EASTERN",
    "name": "东方战线",
    "path": [
     [
      6077,
      3995
     ],
     [
      5445,
      3738
     ],
     [
      4801,
      3508
     ],
     [
      4052,
      3824
     ],
     [
      3419,
      3355
     ],
     [
      2258,
      2721
     ]
    ]
   },
   {
    "track": "SOUTHERN",
    "name": "南方战线",
    "path": [
     [
      648,
      4239
     ],
     [
      1490,
      3621
     ],
     [
      2286,
      4319
     ],
     [
      1785,
      3126
     ],
     [
      2258,
      2721
     ]
    ]
   },
   {
    "track": "POLAND",
    "name": "波兰战线",
    "path": [
     [
      280,
      1992
     ],
     [
      285,
      2536
     ],
     [
      519,
      3104
     ],
     [
      1116,
      3029
     ],
     [
      2258,
      2721
     ]
    ]
   }
  ],
  "moscow": {
   "center": [
    2258,
    2721
   ],
   "x": 2066,
   "y": 2535,
   "w": 384,
   "h": 373,
   "verified": true
  },
  "pollevels": [
   {
    "level": 0,
    "x": 2647,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     2797,
     4635
    ]
   },
   {
    "level": 1,
    "x": 2958,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     3108,
     4635
    ]
   },
   {
    "level": 2,
    "x": 3256,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     3406,
     4635
    ]
   },
   {
    "level": 3,
    "x": 3554,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     3704,
     4635
    ]
   },
   {
    "level": 4,
    "x": 3864,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     4014,
     4635
    ]
   },
   {
    "level": 5,
    "x": 4175,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     4325,
     4635
    ]
   },
   {
    "level": 6,
    "x": 4475,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     4625,
     4635
    ]
   },
   {
    "level": 7,
    "x": 4785,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     4935,
     4635
    ]
   },
   {
    "level": 8,
    "x": 5094,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     5244,
     4635
    ]
   },
   {
    "level": 9,
    "x": 5404,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     5554,
     4635
    ]
   },
   {
    "level": 10,
    "x": 5714,
    "y": 4470,
    "w": 300,
    "h": 330,
    "center": [
     5864,
     4635
    ]
   }
  ],
  "areas": [
   {
    "id": "AREA_DISSENT",
    "name": "政见分歧表",
    "x": 2555,
    "y": 3500,
    "w": 600,
    "h": 780,
    "verified": true
   },
   {
    "id": "AREA_EVENT_DECK",
    "name": "事件牌堆",
    "x": 4380,
    "y": 2000,
    "w": 620,
    "h": 1050,
    "verified": true
   },
   {
    "id": "AREA_SEQUENCE",
    "name": "游戏程序",
    "x": 3580,
    "y": 2580,
    "w": 600,
    "h": 480,
    "verified": true
   },
   {
    "id": "AREA_GREATWAR",
    "name": "第一次世界大战状态",
    "x": 3655,
    "y": 1676,
    "w": 735,
    "h": 811,
    "verified": true
   },
   {
    "id": "AREA_REORG",
    "name": "红军重建表",
    "x": 5330,
    "y": 200,
    "w": 970,
    "h": 2850,
    "verified": true
   },
   {
    "id": "AREA_AVAILABLE",
    "name": "可用资源格",
    "x": 4176,
    "y": 228,
    "w": 907,
    "h": 611,
    "verified": true
   },
   {
    "id": "AREA_REMOVED",
    "name": "已移除战线 / 不在游戏中使用",
    "x": 1400,
    "y": 4020,
    "w": 330,
    "h": 690,
    "verified": true
   },
   {
    "id": "AREA_PETROGRAD",
    "name": "圣彼得堡要塞",
    "x": 2030,
    "y": 1860,
    "w": 380,
    "h": 320,
    "verified": true
   }
  ],
  "slots": {
   "DECREE_1": {
    "id": "SLOT_DECREE_1",
    "name": "政治法令标记位 1",
    "x": 4307,
    "y": 335,
    "w": 170,
    "h": 170,
    "center": [
     4392,
     420
    ]
   },
   "DECREE_2": {
    "id": "SLOT_DECREE_2",
    "name": "政治法令标记位 2",
    "x": 4307,
    "y": 575,
    "w": 170,
    "h": 170,
    "center": [
     4392,
     660
    ]
   },
   "RESERVE_1": {
    "id": "SLOT_RESERVE_1",
    "name": "预备攻势标记位 1",
    "x": 4681,
    "y": 290,
    "w": 170,
    "h": 170,
    "center": [
     4766,
     375
    ]
   },
   "RESERVE_2": {
    "id": "SLOT_RESERVE_2",
    "name": "预备攻势标记位 2",
    "x": 4881,
    "y": 290,
    "w": 170,
    "h": 170,
    "center": [
     4966,
     375
    ]
   },
   "RESERVE_3": {
    "id": "SLOT_RESERVE_3",
    "name": "预备攻势标记位 3",
    "x": 4681,
    "y": 455,
    "w": 170,
    "h": 170,
    "center": [
     4766,
     540
    ]
   },
   "RESERVE_4": {
    "id": "SLOT_RESERVE_4",
    "name": "预备攻势标记位 4",
    "x": 4881,
    "y": 455,
    "w": 170,
    "h": 170,
    "center": [
     4966,
     540
    ]
   },
   "RESERVE_5": {
    "id": "SLOT_RESERVE_5",
    "name": "预备攻势标记位 5",
    "x": 4681,
    "y": 620,
    "w": 170,
    "h": 170,
    "center": [
     4766,
     705
    ]
   },
   "REORG_1": {
    "id": "SLOT_REORG_1",
    "name": "重建表标记位 1",
    "x": 5458,
    "y": 358,
    "w": 170,
    "h": 170,
    "center": [
     5543,
     443
    ]
   },
   "REORG_2": {
    "id": "SLOT_REORG_2",
    "name": "重建表标记位 2",
    "x": 5458,
    "y": 660,
    "w": 170,
    "h": 170,
    "center": [
     5543,
     745
    ]
   },
   "REORG_3": {
    "id": "SLOT_REORG_3",
    "name": "重建表标记位 3",
    "x": 5458,
    "y": 960,
    "w": 170,
    "h": 170,
    "center": [
     5543,
     1045
    ]
   },
   "REORG_4": {
    "id": "SLOT_REORG_4",
    "name": "重建表标记位 4",
    "x": 5458,
    "y": 1261,
    "w": 170,
    "h": 170,
    "center": [
     5543,
     1346
    ]
   },
   "REORG_5": {
    "id": "SLOT_REORG_5",
    "name": "重建表标记位 5",
    "x": 5458,
    "y": 1561,
    "w": 170,
    "h": 170,
    "center": [
     5543,
     1646
    ]
   },
   "REORG_6": {
    "id": "SLOT_REORG_6",
    "name": "重建表标记位 6",
    "x": 5458,
    "y": 1862,
    "w": 170,
    "h": 170,
    "center": [
     5543,
     1947
    ]
   },
   "REORG_7": {
    "id": "SLOT_REORG_7",
    "name": "重建表标记位 7",
    "x": 5458,
    "y": 2202,
    "w": 170,
    "h": 170,
    "center": [
     5543,
     2287
    ]
   },
   "WAR_RU_IN": {
    "id": "SLOT_WAR_RU_IN",
    "name": "世界大战·俄国参与一战",
    "x": 3780,
    "y": 1764,
    "w": 140,
    "h": 140,
    "center": [
     3850,
     1834
    ]
   },
   "WAR_BUKHARIN": {
    "id": "SLOT_WAR_BUKHARIN",
    "name": "世界大战·布哈林的选择",
    "x": 4127,
    "y": 1764,
    "w": 140,
    "h": 140,
    "center": [
     4197,
     1834
    ]
   },
   "WAR_GER_OUT": {
    "id": "SLOT_WAR_GER_OUT",
    "name": "世界大战·德国投降",
    "x": 4128,
    "y": 2164,
    "w": 140,
    "h": 140,
    "center": [
     4198,
     2234
    ]
   },
   "WAR_RU_EXIT": {
    "id": "SLOT_WAR_RU_EXIT",
    "name": "世界大战·俄国退出一战",
    "x": 3780,
    "y": 2164,
    "w": 140,
    "h": 140,
    "center": [
     3850,
     2234
    ]
   }
  }
 },
 "RULES": {
  "political_start": 1,
  "political_win": 9,
  "political_win_c3i": 10,
  "political_lose": 0,
  "reserve_offensive": 5,
  "political_decree": 2
 }
};
if (typeof module !== "undefined" && module.exports) module.exports = data;
