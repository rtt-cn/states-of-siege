# -*- coding: utf-8 -*-
"""为平台 common/client.js 打「.includes / on_update 类型守护」补丁（幂等）。

背景：房间页 / 对局页偶发
    TypeError: Cannot read properties of undefined (reading 'includes')
    TypeError: ... is not a function
触发点在平台公共层 common/client.js（不随模组包分发）：
  1) case "presence"：arg.includes(...) —— presence 广播为空时 arg 是 undefined；
  2) action_button_with_argument_imp：view.actions[verb].includes(noun)；
  3) send_action：view.actions[verb].includes(realnoun)；
  4) socket.onclose / case "error"：on_update() 在模块脚本未就绪时可能不是函数。
本脚本按精确字符串替换（不依赖行号，容忍平台版本差异），已打过则跳过。

用法：
    python apply_includes_guard.py <path/to/common/client.js>
    python apply_includes_guard.py --dry-run <path/to/common/client.js>

成功后会生成同目录 client.js.bak-<时间戳>；不改动其他任何文件。
"""
import io
import os
import re
import sys
import time


# (说明, 旧串, 新串)
RULES = [
    (
        "presence 广播",
        'role.element.classList.toggle("present", arg.includes(role.role))',
        'role.element.classList.toggle("present", arg != null && typeof arg.includes === "function" && arg.includes(role.role))',
    ),
    (
        "行动按钮参数",
        "if (view.actions && view.actions[verb] && view.actions[verb].includes(noun)) {",
        'if (view.actions && view.actions[verb] && typeof view.actions[verb].includes === "function" && view.actions[verb].includes(noun)) {',
    ),
    (
        "send_action 参数",
        "if (view.actions && view.actions[verb] && view.actions[verb].includes(realnoun)) {",
        'if (view.actions && view.actions[verb] && typeof view.actions[verb].includes === "function" && view.actions[verb].includes(realnoun)) {',
    ),
]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if len(args) != 1:
        print(__doc__)
        return 2
    path = args[0]
    if not os.path.isfile(path):
        print("找不到文件：" + path)
        return 2

    with io.open(path, "r", encoding="utf-8", errors="surrogateescape", newline="") as f:
        src = f.read()
    out = src
    report = []

    for label, old, new in RULES:
        if new in out:
            report.append("跳过（已打过）  " + label)
            continue
        n = out.count(old)
        if n == 0:
            report.append("未命中（版本不同，请手工核）  " + label)
            continue
        out = out.replace(old, new)
        report.append("已替换 x%d  %s" % (n, label))

    # 4/5：view.actions = null 之后的裸 on_update() 加类型保护
    pat = re.compile(r"view\.actions = null(\s*)on_update\(\)")
    hits = pat.findall(out)
    if "typeof on_update === \"function\"" in out:
        pass
    if hits:
        out = pat.sub(lambda m: "view.actions = null" + m.group(1) + 'if (typeof on_update === "function") on_update()', out)
        report.append("已替换 x%d  on_update() 冷启动守护" % len(hits))
    else:
        report.append("跳过或未命中  on_update() 冷启动守护")

    changed = out != src
    print("目标：" + path)
    for line in report:
        print("  - " + line)

    if not changed:
        print("无需改动。")
        return 0
    if dry:
        print("（--dry-run）未写入。")
        return 0

    bak = path + ".bak-" + time.strftime("%Y%m%d-%H%M%S")
    with io.open(bak, "w", encoding="utf-8", errors="surrogateescape", newline="") as f:
        f.write(src)
    with io.open(path, "w", encoding="utf-8", errors="surrogateescape", newline="") as f:
        f.write(out)
    print("已写入；备份：" + bak)
    print("请重启 / 刷新平台前端（玩家 Ctrl+F5）。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
