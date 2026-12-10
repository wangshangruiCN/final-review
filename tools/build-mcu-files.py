# -*- coding: utf-8 -*-
"""从课件的真实工程目录生成 assets/data/mcu-files.js

只做两件事：
1) 把 6 个工程（GPIO/UART/Systick/PWM/Flash/ADC）的 main.c、isr.c、includes.h、user.h
   按原样（GBK->UTF-8）转成 JSON 写进 window.MCU_PROJECTS；
2) 每个工程额外给一份“挖空版 main.c”：把指定的几条语句换成 TODO 注释，
   其余源码一个字不动（用于作业仿真让同学自己填）。

运行：python tools/build-mcu-files.py
"""
import json
import pathlib
import re

ROOT = pathlib.Path(r"C:\Users\G15\Desktop\CDJC\2\AHL-MCU6-V2.0-20240118\04-Software")
OUT = pathlib.Path("assets/data/mcu-files.js")

PROJECTS = {
    "gpio": "CH04/GPIO-Output-Component_STM32L431_20200928",
    "uart": "CH06/UART-STM32L431-Sent-20210103",
    "systick": "CH07-20231215/Systick-STM32L431-20211028",
    "pwm": "CH07-20231215/PWM-STM32L431-20211029",
    "flash": "CH08/Flash-STM32L431-20220330",
    "adc": "CH08/ADC-STM32L431-20220613",
}

# 每个工程挖空哪几条：正则 + 这条要提示什么
BLANKS = {
    "gpio": [
        (r"^\s*gpio_init\(LIGHT_RED.*$", "初始化红灯：引脚、方向、初始电平"),
        (r"^\s*gpio_init\(LIGHT_BLUE.*$", "初始化蓝灯"),
        (r"^\s*gpio_set\(LIGHT_RED.*$", "点亮/熄灭红灯"),
    ],
    "uart": [
        (r"^\s*emuart_init\(UART_User.*$", "初始化用户串口与波特率"),
        (r"^\s*uart_send1\(.*$", "发一个字节"),
    ],
    "systick": [
        (r"^\s*systick_init\(.*$", "SysTick 定时 ms"),
        (r"^\s*if \(gTickMs.*$", "中断里累计到 1s 置秒标志"),
    ],
    "pwm": [
        (r"^\s*pwm_init\(.*$", "PWM 引脚、频率、占空比"),
        (r"^\s*pwm_update\(.*$", "改占空比"),
    ],
    "flash": [
        (r"^\s*flash_erase\(.*$", "擦扇区"),
        (r"^\s*flash_write\(.*$", "写数据"),
        (r"^\s*flash_read_logic\(.*$", "读回校验"),
    ],
    "adc": [
        (r"^\s*adc_init\(.*$", "ADC 通道与单端/差分"),
        (r"^\s*raw\s*=.*adc_.*$", "读 ADC 原始值/平均值"),
    ],
}


def read(p):
    b = pathlib.Path(p).read_bytes()
    for enc in ("utf-8", "gbk"):
        try:
            return b.decode(enc)
        except UnicodeDecodeError:
            continue
    return b.decode("gbk", "ignore")


def find(d, names):
    for n in names:
        p = pathlib.Path(d) / n
        if p.exists():
            return p
    return None


def main():
    out = {"projects": {}, "blanked": {}}
    for key, rel in PROJECTS.items():
        d = ROOT / rel
        prg = None
        for sub in ("07_NosPrg", "07_AppPrg"):
            if (d / sub).is_dir():
                prg = d / sub
                break
        if prg is None:
            print("skip", key, "no 07_* dir")
            continue
        files = {}
        for name in ("main.c", "isr.c", "includes.h"):
            p = prg / name
            if p.exists():
                files[name] = read(p)
        uh = find(d / "05_UserBoard", ["user.h"])
        if uh:
            files["user.h"] = read(uh)
        main_c = files.get("main.c", "")
        blanked = main_c
        for pat, hint in BLANKS.get(key, []):
            blanked = re.sub(
                pat,
                lambda m, h=hint: re.match(r"^\s*", m.group(0)).group(0) + "/* TODO: " + h + " */",
                blanked,
                flags=re.M,
            )
        out["projects"][key] = {
            "name": d.name,
            "dir": rel.replace("\\", "/"),
            "files": files,
        }
        out["blanked"][key] = blanked
        print(key, "ok", len(files), "files", "blank-lines", blanked.count("TODO"))

    js = "/* 由 tools/build-mcu-files.py 生成，勿手改 */\n"
    js += "window.MCU_PROJECTS = " + json.dumps(out["projects"], ensure_ascii=False, indent=1) + ";\n"
    js += "window.MCU_BLANKED = " + json.dumps(out["blanked"], ensure_ascii=False, indent=1) + ";\n"
    js += "/* 兼容旧代码：默认工程 = flash */\nwindow.MCU_FILES = (window.MCU_PROJECTS.flash || {}).files || {};\n"
    OUT.write_text(js, encoding="utf-8")
    print("written", OUT, OUT.stat().st_size)


if __name__ == "__main__":
    main()
