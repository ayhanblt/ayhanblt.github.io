# -*- coding: utf-8 -*-
import html, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from content import roadmap, shelf
from story import TR, EN

FX = {
 "cekim": '<span class="fx flash" style="--x:85;--y:43"></span><span class="fx tw" style="--x:7;--y:11;--d:.2"></span><span class="fx tw" style="--x:35;--y:9;--d:1.1"></span><span class="fx tw" style="--x:61;--y:20;--d:.6"></span><span class="fx tw" style="--x:94;--y:35;--d:1.8"></span><span class="fx tw" style="--x:24;--y:37;--d:2.3"></span><span class="fx shoot" style="--x:88;--y:6;--d:2"></span><span class="fx glow" style="--x:15;--y:21;--s:16;--d:1"></span>',
 "kloda": '<span class="fx glow" style="--x:33;--y:56;--s:16"></span><span class="fx glow" style="--x:60;--y:51;--s:9;--d:1.4"></span><span class="fx glow" style="--x:44;--y:41;--s:7;--d:.7"></span><span class="fx tw" style="--x:12;--y:14;--d:.5"></span><span class="fx tw" style="--x:49;--y:10;--d:1.6"></span><span class="fx tw" style="--x:84;--y:31;--d:2.4"></span><span class="fx tw" style="--x:95;--y:41;--d:1"></span>',
 "atolye": '<span class="fx glow" style="--x:17;--y:32;--s:5"></span><span class="fx glow" style="--x:29;--y:31;--s:5;--d:.8"></span><span class="fx glow" style="--x:41;--y:33;--s:5;--d:1.6"></span><span class="fx glow" style="--x:53;--y:32;--s:5;--d:2.4"></span><span class="fx glow" style="--x:66;--y:30;--s:5;--d:.4"></span><span class="fx glow" style="--x:84;--y:31;--s:5;--d:1.2"></span><span class="fx glow" style="--x:64;--y:57;--s:12;--d:2"></span><span class="fx tw" style="--x:23;--y:9;--d:.5"></span><span class="fx tw" style="--x:47;--y:14;--d:1.5"></span><span class="fx tw" style="--x:64;--y:9;--d:2.5"></span>',
 "yol": '<span class="fx fly" style="--x:31;--y:49;--d:1"></span><span class="fx fly" style="--x:38;--y:66;--d:3"></span><span class="fx fly" style="--x:63;--y:43;--d:5"></span><span class="fx fly" style="--x:88;--y:55;--d:2"></span><span class="fx fly" style="--x:13;--y:72;--d:4"></span><span class="fx fly" style="--x:57;--y:80;--d:6"></span><span class="fx fly" style="--x:76;--y:76;--d:.5"></span><span class="fx tw" style="--x:9;--y:15;--d:.4"></span><span class="fx tw" style="--x:58;--y:12;--d:1.9"></span>',
 "gozlemevi": '<span class="fx glow" style="--x:24;--y:62;--s:10"></span><span class="fx glow" style="--x:75;--y:58;--s:12;--d:1.2"></span><span class="fx shoot" style="--x:70;--y:10;--d:4"></span><span class="fx tw" style="--x:9;--y:13;--d:.3"></span><span class="fx tw" style="--x:47;--y:13;--d:1.3"></span><span class="fx tw" style="--x:73;--y:19;--d:2.1"></span><span class="fx tw" style="--x:90;--y:37;--d:.9"></span>',
 "kutuphane": '<span class="fx glow" style="--x:66;--y:47;--s:18"></span><span class="fx glow" style="--x:73;--y:46;--s:8;--d:1.5"></span><span class="fx page" style="--x:12;--y:30;--d:2"></span><span class="fx page" style="--x:30;--y:18;--d:7"></span><span class="fx tw" style="--x:6;--y:16;--d:.3"></span><span class="fx tw" style="--x:32;--y:10;--d:1.2"></span><span class="fx tw" style="--x:89;--y:38;--d:2.2"></span>',
 "varis": '<span class="fx sun" style="--x:50;--y:52"></span><span class="fx glow" style="--x:50;--y:52;--s:22;--d:.5"></span><span class="fx tw" style="--x:15;--y:10;--d:.3"></span><span class="fx tw" style="--x:70;--y:7;--d:1.4"></span><span class="fx tw" style="--x:85;--y:22;--d:2.2"></span>',
}

def build(L, tpl, out):
    rm = roadmap(L["roadmap"], L["labels"])
    sh = shelf(L["roadmap"], L["labels"], "")
    secs = []
    for i, s in enumerate(L["scenes"]):
        items = []
        if s["iz"]:
            xy, txt = s["iz"]
            x, y = xy.split(",")
            items.append('<li class="iz" data-x="%s" data-y="%s" data-label="%s">%s</li>' % (x, y, L["iz_label"], txt))
        for xy, lab, txt in s["clues"]:
            x, y = xy.split(",")
            txt = txt.replace("{ROADMAP}", rm).replace("{SHELF}", sh)
            items.append('<li data-x="%s" data-y="%s" data-label="%s">%s</li>' % (x, y, lab, txt))
        h = "h1" if i == 0 else "h2"
        nxt = '<span class="next" data-hint="%s">%s</span>' % (html.escape(L["hint"]), s["next"]) if s["next"] else ""
        btns = '<div class="btns">%s</div>' % L["end_btns"] if s["id"] == "varis" else ""
        fin = '<p class="fin" data-all="%s" data-some="%s"></p>' % (html.escape(L["finale_all"]), html.escape(L["finale_some"])) if s["id"] == "varis" else ""
        secs.append('''<section class="scene pos-%s%s" id="%s" data-portal="%s">
<div class="frame"><img src="%simg/%s.svg" alt="%s">%s</div>
<div class="art-shade"></div>
<div class="sign">
<div class="stop">%s</div>
<%s>%s</%s>
<p>%s</p>%s
<div class="count"></div>
<ul class="items">
%s
</ul>%s
</div>
%s
</section>''' % (s["pos"], (" fit" if s.get("fit") else "")+(" center" if s.get("center") else ""), s["id"], s["portal"], L["root"], s["img"], s["alt"], FX[s["id"]], s["stop"], h, s["h1"], h, s["p"], fin, "\n".join(items), btns, nxt))
    cfg = dict(count=L["count_tpl"], izy=L["iz_yes"], izn=L["iz_no"], hud=L["hud_q"], done=L["found_all"], tap=L["tap"])
    page = (tpl.replace("{{LANG}}", L["lang"]).replace("{{TITLE}}", L["title"]).replace("{{DESC}}", L["desc"])
            .replace("{{OTHER}}", L["other"]).replace("{{OTHER_LABEL}}", L["other_label"]).replace("{{ROOT}}", L["root"] or "./")
            .replace("{{SERIES}}", L["series"]).replace("{{CUE}}", L["cue"]).replace("{{CLOSE}}", L["close"])
            .replace("{{SCENES}}", "\n\n".join(secs)).replace("{{CFG}}", json.dumps(cfg, ensure_ascii=False)))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w").write(page)

tpl = open(os.path.join(os.path.dirname(__file__), "template.html")).read()
dst = sys.argv[1]
build(TR, tpl, os.path.join(dst, "index.html"))
build(EN, tpl, os.path.join(dst, "en", "index.html"))
print("built")
