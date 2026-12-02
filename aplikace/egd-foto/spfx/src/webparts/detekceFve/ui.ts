// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../app.js + index.html + style.css (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
import { detectLocal, loadRegistry, preload, hasGpu, downloadStats } from "./detector";
import { fetchZonesSnapshot, suggest, orthoUpdated, orthoSheets, validFrom } from "./ortofoto";
import { storeOn, checkKey, loadCheck, saveCheck, saveOverride, STORE } from "./store";
import { eruInBox, eruIndex } from "./eru";
import { osmInBox, osmIndex } from "./osm";
import { placeInfo, ruianMeta, npuIndex, natureIndex } from "./place";
import { pvEstimate, pvGrid, kwpFromArea } from "./pv";
import { dataStats, net, NET } from "./net";
import { readTable, guessAddress, addressOf, toCsv } from "./tabulka";
export const CSS = ".egdfve{--akce:#1200E0;--akce-hover:#0d00a8;--akce-svetla:#E8E6FD;--inkoust:#261B62;--plocha:#F0F1F5;--okraj:#7D7A99;--linka:#D9DAE5;--tlumeny:#5a5480;--bila:#fff;--ano:#0A7A3E;--ano-svetla:#E3F4EA;--chyba:#B3261E;--chyba-svetla:#FBE9E7;--pozor:#8A5A00;--pozor-svetla:#FFF4D6;--roh-karta:24px;--roh-prvek:16px;--roh-maly:6px;--stin:0 1px 2px rgba(38,27,98,.06),0 8px 24px rgba(38,27,98,.08);--rail:400px;--gap:24px;--panel-h:372px}\n.egdfve{background:var(--plocha);color:var(--inkoust);font:15px/1.5 \"Segoe UI\",system-ui,-apple-system,sans-serif}\n.egdfve,.egdfve *{box-sizing:border-box}\n.egdfve [hidden]{display:none!important}\n.egdfve .app{max-width:1760px;margin:0 auto;padding:16px clamp(16px,3vw,48px) 12px}\n.egdfve .top{display:flex;align-items:center;justify-content:space-between;gap:12px 24px;flex-wrap:wrap;min-height:56px;margin-bottom:16px}\n.egdfve .brand{display:flex;align-items:center;gap:12px}\n.egdfve .logo{display:inline-flex;align-items:center;height:28px;padding:0 12px;border-radius:999px;background:var(--akce);color:#fff;font-weight:700;font-size:13px;letter-spacing:.02em}\n.egdfve .appname{font-size:20px;font-weight:700;margin:0}\n.egdfve .tabs{display:inline-flex;background:var(--bila);border-radius:999px;padding:4px;gap:4px;box-shadow:var(--stin)}\n.egdfve .tabs button{border:0;background:transparent;color:var(--inkoust);font:inherit;font-weight:600;height:36px;padding:0 18px;border-radius:999px;cursor:pointer}\n.egdfve .tabs button[aria-selected=true]{background:var(--akce);color:#fff}\n.egdfve .card,.egdfve .check{background:var(--bila);border-radius:var(--roh-karta);padding:20px;box-shadow:var(--stin)}\n.egdfve .layout{display:grid;gap:var(--gap);align-items:start}\n.egdfve .h2,.egdfve h2{font-size:20px;margin:0 0 12px;font-weight:700}\n.egdfve .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\n.egdfve .row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px}\n.egdfve .tag,.egdfve .badge,.egdfve .lvl,.egdfve .chips span,.egdfve .blist .st,.egdfve .legend span,.egdfve .rconf,.egdfve .flag{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:999px;font-size:13px;font-weight:600;white-space:nowrap;background:var(--plocha);color:var(--inkoust);line-height:1}\n.egdfve .tag:empty,.egdfve .flag:empty,.egdfve .rconf:empty,.egdfve .badge:empty{display:none}\n.egdfve .t-ano,.egdfve .badge.ano,.egdfve .chips .ano,.egdfve .blist li.ok .st{background:var(--ano-svetla);color:var(--ano)}\n.egdfve .t-ne,.egdfve .badge.ne{background:var(--plocha);color:var(--inkoust)}\n.egdfve .t-chyba,.egdfve .badge.chyba,.egdfve .chips .chyba,.egdfve .blist li.err .st{background:var(--chyba-svetla);color:var(--chyba)}\n.egdfve .t-pozor,.egdfve .chips .pozor{background:var(--pozor-svetla);color:var(--pozor)}\n.egdfve .t-akce,.egdfve .badge.bezi,.egdfve .chips .akce,.egdfve .flag{background:var(--akce-svetla);color:var(--akce)}\n.egdfve .lvl.vysoka{background:var(--bila);box-shadow:inset 0 0 0 1px var(--linka);color:var(--tlumeny)}\n.egdfve .lvl.stredni{background:var(--pozor-svetla);color:var(--pozor)}\n.egdfve .lvl.nizka{background:var(--pozor);color:#fff}\n.egdfve .search{position:relative}\n.egdfve .search > .ico{position:absolute;left:16px;top:50%;transform:translateY(-50%);width:20px;height:20px;color:var(--tlumeny)}\n.egdfve .ico{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.egdfve #addr{width:100%;font:inherit;font-size:17px;height:52px;padding:0 16px 0 46px;border:1.5px solid var(--okraj);border-radius:var(--roh-prvek);background:var(--bila);color:var(--inkoust)}\n.egdfve #addr:focus{outline:none;border-color:var(--akce);box-shadow:0 0 0 4px var(--akce-svetla)}\n.egdfve .sugg{position:absolute;z-index:20;left:0;right:0;top:calc(100% + 6px);margin:0;padding:6px;list-style:none;background:var(--bila);border-radius:var(--roh-prvek);box-shadow:0 12px 32px rgba(38,27,98,.18);border:1px solid var(--linka)}\n.egdfve .sugg li{padding:8px 12px;border-radius:12px;cursor:pointer;display:flex;gap:10px;align-items:center}\n.egdfve .sugg li[aria-selected=true],.egdfve .sugg li:hover{background:var(--akce-svetla)}\n.egdfve .sugg .pin{width:16px;height:16px;flex:none;color:var(--akce)}\n.egdfve .seg{border:0;margin:12px 0 0;display:flex;gap:4px;background:var(--plocha);border-radius:999px;padding:4px}\n.egdfve .seg label{position:relative;flex:1}\n.egdfve .seg input{position:absolute;opacity:0;inset:0;cursor:pointer;margin:0}\n.egdfve .seg span{display:flex;align-items:center;justify-content:center;height:32px;border-radius:999px;font-weight:600;cursor:pointer}\n.egdfve .seg input:checked+span{background:var(--bila);color:var(--akce);box-shadow:0 1px 3px rgba(38,27,98,.15)}\n.egdfve .seg input:focus-visible+span{box-shadow:0 0 0 3px var(--akce-svetla)}\n.egdfve .hint{color:var(--tlumeny);font-size:13px;margin:8px 0 0}\n.egdfve button{font:inherit;cursor:pointer}\n.egdfve .primary{display:block;width:100%;height:48px;margin-top:16px;border:0;border-radius:var(--roh-prvek);background:var(--akce);color:#fff;font-weight:700;font-size:15px;padding:0 20px}\n.egdfve .primary:hover{background:var(--akce-hover)}\n.egdfve .primary:disabled{opacity:.5;cursor:default}\n.egdfve .secondary{height:36px;border:1.5px solid var(--akce);color:var(--akce);background:var(--bila);border-radius:999px;padding:0 16px;font-weight:600}\n.egdfve .link{border:0;background:none;color:var(--akce);font-weight:600;padding:4px;text-decoration:underline;text-underline-offset:3px}\n.egdfve .formmsg{margin:12px 0 0;font-size:13px}\n.egdfve .formmsg:empty{display:none}\n.egdfve .formmsg .choices{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}\n.egdfve .choice{height:28px;border:1.5px solid var(--linka);background:var(--bila);color:var(--inkoust);border-radius:999px;padding:0 12px;font-size:13px;font-weight:600}\n.egdfve .choice:hover{border-color:var(--akce);color:var(--akce)}\n.egdfve .err{color:var(--chyba)}\n.egdfve .admin summary{cursor:pointer;font-weight:600;color:var(--akce);font-size:13px}\n.egdfve .drop{border:1.5px dashed var(--okraj);border-radius:var(--roh-prvek);padding:12px 16px;margin-top:8px;background:var(--plocha);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}\n.egdfve .drop button{flex:none;white-space:nowrap}\n.egdfve .drop.over,.egdfve .drop:focus{border-color:var(--akce);outline:none;background:var(--akce-svetla)}\n.egdfve .drop.big{padding:24px;justify-content:flex-start;gap:20px;margin:0}\n.egdfve .drop.big > div{flex:1;display:flex;flex-direction:column}\n.egdfve .drop .up{width:32px;height:32px;color:var(--akce)}\n.egdfve .field{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:var(--tlumeny)}\n.egdfve input[type=number],.egdfve select,.egdfve .admin input{font:inherit;height:40px;padding:0 12px;border:1.5px solid var(--okraj);border-radius:var(--roh-maly);background:var(--bila);color:var(--inkoust)}\n.egdfve .history{display:flex;flex-direction:column}\n.egdfve .histhead{order:2;display:flex;justify-content:flex-end;margin-top:8px}\n.egdfve .histhead .link{font-size:13px}\n.egdfve .empty{margin:0;display:flex;align-items:center;justify-content:center;min-height:240px;border:1.5px dashed var(--linka);border-radius:var(--roh-karta);color:var(--tlumeny)}\n.egdfve #results{display:flex;flex-direction:column;gap:12px}\n.egdfve .chead{display:flex;align-items:center;gap:8px;min-width:0}\n.egdfve .chead .title{margin:0;font-size:15px;font-weight:700;flex:1;min-width:0;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}\n.egdfve #results .check:not(:first-child) .chead .title{-webkit-line-clamp:1}\n.egdfve .subtitle{color:var(--tlumeny)}\n.egdfve #results .check:first-child .badge.ano,.egdfve #results .check:first-child .badge.ne{display:none}\n.egdfve #results .check:not(:first-child){padding:12px 20px;cursor:pointer}\n.egdfve #results .check:not(:first-child):not(.open) .outcome{display:none}\n.egdfve .progress{display:grid;gap:16px 24px;container-type:inline-size}\n.egdfve .live canvas{width:100%;height:auto;display:block}\n.egdfve .live canvas.fadein{position:absolute;inset:0;height:100%;animation:egdfade .6s ease-in-out both}\n.egdfve .live .overlay rect,.egdfve .live .overlay .fadein{animation:egdfade .45s ease-out both}\n.egdfve .live .lstate{transition:opacity .2s}\n.egdfve .outcome:not([hidden]){animation:egdfade .4s ease-out}\n@keyframes egdfade{from{opacity:0}}\n@media (prefers-reduced-motion:reduce){.egdfve .live canvas.fadein,.egdfve .live .overlay rect,.egdfve .live .overlay .fadein,.egdfve .outcome:not([hidden]){animation-duration:.01s}\n}\n.egdfve .live .lstate{position:absolute;left:10px;top:10px;line-height:1;background:rgba(255,255,255,.92)}\n.egdfve .btiles{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:12px;max-height:calc(100vh - 150px);overflow:auto;align-content:start}\n.egdfve .btile{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;animation:egdfade .3s ease-out}\n.egdfve .btile .ph{aspect-ratio:1;border-radius:var(--roh-prvek);overflow:hidden;background:var(--plocha);container-type:size;display:grid;place-items:center}\n.egdfve .btile .ph:has(.live:not([hidden])){background:#111}\n.egdfve .btile .live{border-radius:0;width:calc(100cqw * min(1, var(--ar,1)));aspect-ratio:var(--ar,1)}\n.egdfve .btile .live canvas{width:100%;height:100%}\n.egdfve .btile .lstate{display:none}\n.egdfve .btile.run .lstate{display:none}\n.egdfve .btile .bt{margin:0;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.egdfve .btile .st{position:absolute;right:6px;top:6px;z-index:2}\n.egdfve .btile.wait .st{display:none}\n.egdfve .btile.load .ph{background:linear-gradient(90deg,var(--plocha),var(--linka),var(--plocha));background-size:200% 100%;animation:egdshimmer 1.2s linear infinite}\n.egdfve .btile.run .ph{box-shadow:0 0 0 3px var(--akce)}\n.egdfve .btile.run .st{background:var(--akce-svetla);color:var(--akce)}\n.egdfve .btile.ok .st{background:var(--ano-svetla);color:var(--ano)}\n.egdfve .btile.err .st{background:var(--chyba-svetla);color:var(--chyba)}\n.egdfve .btile.err .ph{background:var(--chyba-svetla)}\n@keyframes egdshimmer{to{background-position:-200% 0}}\n.egdfve .rgrid .rcard{animation:egdfade .4s ease-out both}\n.egdfve .steps{list-style:none;margin:16px 0 0;padding:0;display:flex;flex-direction:column;max-width:640px}\n.egdfve .steps li{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:12px;align-items:start;padding:8px 0;position:relative;color:var(--tlumeny)}\n.egdfve .steps li+li::before{content:\"\";position:absolute;left:9px;top:-10px;height:18px;width:2px;background:var(--linka)}\n.egdfve .steps .dot{width:20px;height:20px;border-radius:50%;border:2px solid var(--linka);display:flex;align-items:center;justify-content:center;background:var(--bila);margin-top:1px}\n.egdfve .steps .dot svg{width:12px;height:12px;stroke-width:3}\n.egdfve .steps .sb{display:flex;flex-direction:column;min-width:0}\n.egdfve .steps .t{font-size:15px;font-weight:600}\n.egdfve .steps .d{font-size:13px}\n.egdfve .steps .bar{margin:6px 0 0;height:4px}\n.egdfve .steps li.done{color:var(--inkoust)}\n.egdfve .steps li.done .dot{background:var(--akce);border-color:var(--akce);color:#fff}\n.egdfve .steps li.done .d{color:var(--tlumeny)}\n.egdfve .steps li.run{color:var(--inkoust)}\n.egdfve .steps li.run .t{color:var(--akce)}\n.egdfve .steps li.run .dot{border-color:var(--akce);border-top-color:transparent;animation:egdspin .9s linear infinite}\n.egdfve .steps li.skip .dot{border-style:dashed}\n.egdfve .steps li.fail .t{color:var(--chyba)}\n.egdfve .steps li.fail .dot{background:var(--chyba);border-color:var(--chyba);color:#fff}\n@keyframes egdspin{to{transform:rotate(360deg)}}\n.egdfve .app{position:relative}\n.egdfve .splash{position:absolute;inset:0;z-index:50;min-height:100vh;background:var(--plocha);display:flex;align-items:center;justify-content:center;padding:16px}\n.egdfve .scard{background:var(--bila);border-radius:var(--roh-karta);box-shadow:var(--stin);padding:28px 32px;width:min(480px,100%);display:flex;flex-direction:column;gap:8px}\n.egdfve .scard .steps{margin:12px 0 4px}\n.egdfve .scard .link{align-self:flex-end;font-size:13px}\n.egdfve .app.ready > main{animation:egdin .35s ease-out}\n@keyframes egdin{from{opacity:0;transform:translateY(6px)}}\n.egdfve .check > .formmsg{font-size:15px}\n.egdfve .outcome{margin-top:16px;display:grid;gap:12px 24px;container-type:inline-size}\n.egdfve .facts{display:flex;flex-direction:column;gap:12px;min-width:0}\n.egdfve .verdict{display:flex;align-items:center;gap:12px}\n.egdfve .verdict .big{display:flex;width:48px;height:48px;border-radius:50%;align-items:center;justify-content:center;background:var(--plocha);color:var(--inkoust);flex:none}\n.egdfve .verdict.ano .big{background:var(--ano-svetla);color:var(--ano)}\n.egdfve .verdict .big .ico{width:26px;height:26px}\n.egdfve .verdict b{font-size:28px;line-height:1.1}\n.egdfve .verdict.ano b{color:var(--ano)}\n.egdfve .tags{display:flex;flex-wrap:wrap;gap:6px}\n.egdfve .tags.res{flex-direction:column;align-items:stretch;gap:8px}\n.egdfve .trow{display:flex;flex-wrap:wrap;gap:6px}\n.egdfve .tag.t-res{background:#E3F4EA;color:#0A7A3E;font-weight:600}\n.egdfve .tag.t-out{white-space:normal;height:auto;min-height:24px;padding-block:3px;text-align:left;max-width:100%;background:transparent;box-shadow:inset 0 0 0 1.5px var(--linka);cursor:pointer;text-decoration:none}\n.egdfve .tag.t-out .k{font-weight:500;color:var(--tlumeny);margin-right:6px}\n.egdfve .tag.t-out.t-pozor{box-shadow:inset 0 0 0 1.5px var(--pozor)}\n@media (hover:none){.egdfve .tip{display:none}\n.egdfve .tip-pill{text-decoration:none}\n}\n.egdfve .imgwrap{position:relative;display:block;margin:0;line-height:0;border-radius:var(--roh-prvek);overflow:hidden;background:#111}\n.egdfve .imgwrap img{width:100%;height:auto;display:block}\n.egdfve .outcome .imgwrap{width:100%}\n.egdfve .overlay{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.egdfve .overlay rect{fill:rgba(255,59,48,.18);stroke:#ff3b30;stroke-width:2.5;vector-effect:non-scaling-stroke}\n.egdfve .overlay .roi-dim{fill:rgba(0,0,0,.5);stroke:none}\n.egdfve .overlay .roi-line{fill:none;stroke:#ffd400;stroke-width:3;vector-effect:non-scaling-stroke}\n.egdfve .pic{display:flex;flex-direction:column;gap:8px;min-width:0}\n.egdfve .legend{margin:0;display:flex;flex-wrap:wrap;gap:6px;line-height:1}\n.egdfve .legend:empty{display:none}\n.egdfve .legend span{background:var(--plocha);height:22px;font-size:12px}\n.egdfve .legend .ldate{background:transparent;padding-left:0;color:var(--tlumeny)}\n.egdfve .legend i{display:inline-block;width:10px;height:10px;border-radius:3px}\n.egdfve .actions{display:flex;gap:12px}\n.egdfve .mods{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:2px}\n.egdfve .mods li{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:36px;padding:0 8px;border-radius:var(--roh-maly)}\n.egdfve .mods li.on{background:var(--plocha)}\n.egdfve .sw-row{position:relative;display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer;font-size:13px;font-weight:600}\n.egdfve .sw-row input{position:absolute;opacity:0;width:1px;height:1px}\n.egdfve .knob{flex:none;width:28px;height:16px;border-radius:999px;background:var(--linka);position:relative;transition:background .15s}\n.egdfve .knob::after{content:\"\";position:absolute;left:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#fff;transition:transform .15s}\n.egdfve .sw-row input:checked+.knob{background:var(--akce)}\n.egdfve .sw-row input:checked+.knob::after{transform:translateX(12px)}\n.egdfve .sw-row input:focus-visible+.knob{box-shadow:0 0 0 3px var(--akce-svetla)}\n.egdfve .sw-row input:disabled+.knob{opacity:.4}\n.egdfve .mname{line-height:1.3;padding:4px 0}\n.egdfve .sw{display:inline-block;flex:none;width:10px;height:10px;border-radius:3px;vertical-align:middle}\n.egdfve .foot{color:var(--tlumeny);font-size:13px;margin-top:16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px 16px}\n.egdfve .admin[open]{flex-basis:100%;order:-1;background:var(--bila);border-radius:var(--roh-karta);padding:16px 20px;color:var(--inkoust)}\n.egdfve .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:12px}\n.egdfve .grid label{display:flex;flex-direction:column;gap:4px;font-weight:600;font-size:13px}\n.egdfve .grid label.check{flex-direction:row;align-items:center;gap:8px;box-shadow:none;padding:0;background:none}\n.egdfve .wide{grid-column:1/-1}\n.egdfve .models{border:1px solid var(--linka);border-radius:var(--roh-maly);padding:8px 12px}\n.egdfve .mlist{display:flex;flex-wrap:wrap;gap:6px 18px}\n.egdfve .mlist label{flex-direction:row;align-items:center;gap:6px;font-weight:500}\n.egdfve .sample{margin:0;padding:0;list-style:none;columns:260px;column-gap:var(--gap)}\n.egdfve .sample li{padding:8px 0;border-bottom:1px solid var(--linka);break-inside:avoid}\n.egdfve .sample li.more{color:var(--tlumeny);border:0}\n.egdfve .bar{height:6px;background:var(--plocha);border-radius:999px;overflow:hidden;margin:4px 0 12px}\n.egdfve .bar>div{height:100%;width:0;background:var(--akce);border-radius:999px;transition:width .4s}\n.egdfve .now{background:var(--plocha);border-radius:var(--roh-prvek);padding:10px 14px;font-size:13px}\n.egdfve .now b{display:block;font-size:15px}\n.egdfve .now:empty{display:none}\n.egdfve .blist{list-style:none;padding:0;margin:0;columns:300px;column-gap:var(--gap);max-height:calc(100vh - 220px);overflow:auto}\n.egdfve .blist li{display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--linka);break-inside:avoid;min-width:0}\n.egdfve .blist li > span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.egdfve .blist li .st{flex:none;min-width:44px;justify-content:center}\n.egdfve .blist li.wait .st{visibility:hidden}\n.egdfve .blist li.run .st{background:var(--akce-svetla);color:var(--akce)}\n.egdfve .dock{position:sticky;top:8px;z-index:5;display:flex;align-items:center;gap:12px 24px;flex-wrap:wrap;background:var(--bila);border-radius:var(--roh-karta);box-shadow:var(--stin);padding:14px 20px;margin-bottom:var(--gap)}\n.egdfve .dtitle .h2{margin:0}\n.egdfve .dtitle .hint{margin:2px 0 0}\n.egdfve .chips{display:flex;flex-wrap:wrap;gap:8px 16px;flex:1;align-items:center}\n.egdfve .chips .seg{display:inline-flex;background:var(--plocha);border-radius:999px;padding:3px;gap:2px}\n.egdfve .chips .seg button{background:transparent}\n.egdfve .chips .seg button[aria-pressed=true]{background:var(--akce);color:#fff;box-shadow:none}\n.egdfve .chips .kcheck{display:flex;flex-wrap:wrap;gap:6px;align-items:center}\n.egdfve .chips .klabel{font-size:13px;color:var(--tlumeny)}\n.egdfve .dact{display:flex;align-items:center;gap:12px;margin-left:auto}\n.egdfve .dact .primary{width:auto;margin:0}\n.egdfve .rgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}\n.egdfve .rcard{background:var(--bila);border-radius:var(--roh-prvek);box-shadow:var(--stin);overflow:hidden;display:flex;flex-direction:column}\n.egdfve .rcard.unsure{box-shadow:var(--stin),inset 0 0 0 2px var(--pozor-svetla)}\n.egdfve .thumb{position:relative;border:0;padding:0;background:#111;display:block;width:100%;aspect-ratio:4/3;overflow:hidden}\n.egdfve .thumb .imgwrap{border-radius:0;height:100%;display:flex;align-items:center;justify-content:center}\n.egdfve .thumb .imgwrap img{width:100%;height:100%;object-fit:contain}\n.egdfve .thumb .rconf{position:absolute;left:10px;top:10px}\n.egdfve .thumb .flag{position:absolute;right:10px;top:10px}\n.egdfve .thumb .rdate{position:absolute;left:8px;bottom:8px;font-size:11px;font-weight:600;line-height:1;padding:4px 7px;border-radius:999px;background:rgba(255,255,255,.9);color:var(--inkoust)}\n.egdfve .thumb .rdate:empty{display:none}\n.egdfve .thumb .noimg{color:var(--chyba);font-size:13px;font-weight:600}\n.egdfve .rcard.err .thumb{aspect-ratio:auto;height:72px;background:var(--chyba-svetla);display:flex;align-items:center;justify-content:center}\n.egdfve .rbody{padding:12px 14px 14px;display:flex;flex-direction:column;gap:4px;flex:1}\n.egdfve .rtitle{margin:0;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.egdfve .raddr{margin:0;color:var(--tlumeny);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.egdfve .raddr:empty{display:none}\n.egdfve .rnote{margin:2px 0 0;display:flex;flex-wrap:wrap;gap:6px}\n.egdfve .rnote:empty{display:none}\n.egdfve .toggle{display:flex;gap:4px;margin-top:auto;padding-top:8px}\n.egdfve .toggle button{flex:1;height:36px;border:1.5px solid var(--linka);background:var(--bila);color:var(--inkoust);border-radius:999px;font-weight:700;font-size:13px}\n.egdfve .toggle button[aria-checked=true][data-v=\"1\"]{background:var(--ano);border-color:var(--ano);color:#fff}\n.egdfve .toggle button[aria-checked=true][data-v=\"0\"]{background:var(--inkoust);border-color:var(--inkoust);color:#fff}\n.egdfve #zoom{border:0;border-radius:var(--roh-karta);padding:16px;max-width:min(96vw,1400px);width:100%}\n.egdfve #zoom::backdrop{background:rgba(38,27,98,.55)}\n.egdfve #zoom .zcap{margin:10px 0}\n@media (min-width:980px){.egdfve .layout{grid-template-columns:var(--rail) minmax(0,1fr)}\n.egdfve .rail{position:sticky;top:16px}\n.egdfve .outcome{grid-template-columns:auto minmax(340px,1fr);align-items:start}\n.egdfve .progress{grid-template-columns:auto minmax(260px,1fr);align-items:start}\n.egdfve .progress .live{order:-1;width:min(calc((100vh - 215px) * var(--ar,1)),calc(100cqw - 284px));min-width:280px}\n.egdfve .outcome .pic{width:min(calc((100vh - 245px) * var(--ar,1)),calc(100cqw - 364px));min-width:280px}\n.egdfve .history .actions{display:none}\n.egdfve .empty{min-height:calc(100vh - 180px)}\n}\n@media (min-width:1600px){.egdfve{--rail:440px}\n}\n@media (max-width:979px){.egdfve .layout{grid-template-columns:minmax(0,1fr)}\n.egdfve .outcome{grid-template-columns:minmax(0,1fr)}\n.egdfve .outcome .facts{display:contents}\n.egdfve .outcome .verdict{order:-2}\n.egdfve .outcome .pic{order:-1}\n.egdfve .empty{min-height:120px}\n}\n@media (max-width:560px){.egdfve .top{flex-direction:column;align-items:stretch}\n.egdfve .tabs{display:flex}\n.egdfve .tabs button{flex:1;padding:0 8px}\n.egdfve .verdict b{font-size:22px}\n.egdfve .rgrid{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}\n.egdfve .dact{width:100%}\n.egdfve .dact .primary{flex:1}\n.egdfve .drop.big{flex-wrap:wrap}\n}\n.egdfve .storesw{font-weight:500}\n.egdfve .storesw[hidden]{display:none}\n.egdfve .overlay .eru-line{fill:none;stroke:#00c2ff;stroke-width:2.5;stroke-dasharray:6 4;vector-effect:non-scaling-stroke}\n.egdfve .legend i.osm{border:2px dotted #b14bff;background:rgba(177,75,255,.18)}\n.egdfve summary:focus-visible,.egdfve .tip-pill:focus-visible{outline:3px solid var(--akce-svetla);outline-offset:2px;box-shadow:0 0 0 2px var(--akce)}\n.egdfve .tipw{position:relative;display:inline-flex}\n.egdfve .tip-pill{cursor:help;text-decoration:underline dotted rgba(38,27,98,.35);text-underline-offset:3px}\n.egdfve .t-pozor.tip-pill{text-decoration-color:rgba(138,90,0,.5)}\n.egdfve .tip{position:absolute;z-index:30;left:0;top:calc(100% + 6px);width:max-content;max-width:min(260px,calc(100vw - 48px));padding:8px 12px;border-radius:12px;background:var(--inkoust);color:#fff;font-size:13px;font-weight:400;line-height:1.4;box-shadow:0 8px 24px rgba(38,27,98,.3);visibility:hidden;opacity:0;transition:opacity .12s;white-space:normal}\n.egdfve .tipw:hover .tip,.egdfve .tipw:focus-within .tip,.egdfve .tipw.open .tip{visibility:visible;opacity:1}\n.egdfve .tipw.right .tip{left:auto;right:0}\n@media (prefers-reduced-motion:reduce){.egdfve .tip{transition:none}\n}\n.egdfve .pbody{display:flex;flex-direction:column;gap:6px}\n.egdfve details.grp{border-radius:12px;background:var(--plocha);margin:0}\n.egdfve details.grp > summary{list-style:none;display:flex;align-items:baseline;gap:10px;padding:10px 12px;cursor:pointer;min-width:0}\n.egdfve details.grp > summary::-webkit-details-marker{display:none}\n.egdfve details.grp > summary::before{content:\"\";flex:none;width:7px;height:7px;border-right:2px solid var(--tlumeny);border-bottom:2px solid var(--tlumeny);transform:rotate(-45deg);margin-right:2px;position:relative;top:-1px;transition:transform .15s}\n.egdfve details.grp[open] > summary::before{transform:rotate(45deg)}\n.egdfve details.grp .gt{flex:none;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tlumeny);width:76px}\n.egdfve details.grp .gs{min-width:0;font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.egdfve details.grp[open] .gs{white-space:normal}\n.egdfve details.grp.warn > summary .gs{color:var(--pozor)}\n.egdfve .gbody{padding:0 12px 12px;display:flex;flex-direction:column;gap:8px}\n.egdfve .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}\n.egdfve .ti{background:var(--bila);border-radius:10px;padding:7px 10px;display:flex;flex-direction:column;gap:1px;min-width:0}\n.egdfve .ti.wide{grid-column:1/-1}\n.egdfve .ti .tl{font-size:12px;color:var(--tlumeny)}\n.egdfve .ti .tv{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n.egdfve .ti .tn{font-size:12px;color:var(--tlumeny)}\n.egdfve .ti.warn .tv{color:var(--pozor)}\n.egdfve .ti a{color:var(--akce);font-weight:500}\n.egdfve .bars{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;height:64px;align-items:end;margin-top:4px}\n.egdfve .bar1{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:2px}\n.egdfve .bar1 i{display:block;width:100%;max-width:18px;background:var(--akce);border-radius:3px 3px 0 0;opacity:.75}\n.egdfve .bar1 small{font-size:10px;color:var(--tlumeny);font-weight:400;line-height:1}\n.egdfve details.ids{font-size:13px}\n.egdfve details.ids > summary{cursor:pointer;color:var(--akce);font-weight:600;width:max-content}\n.egdfve details.ids dl{margin:6px 0 0;display:grid;grid-template-columns:minmax(110px,36%) minmax(0,1fr);gap:2px 12px}\n.egdfve details.ids dt{color:var(--tlumeny)}\n.egdfve details.ids dd{margin:0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}\n.egdfve .grp{margin:0 0 14px}\n.egdfve .grp h4{margin:0 0 4px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--tlumeny)}\n.egdfve .grp dl{margin:0;display:grid;grid-template-columns:minmax(120px,40%) 1fr;gap:3px 12px;font-size:14px}\n.egdfve .grp dt{color:var(--tlumeny)}\n.egdfve .grp dd{margin:0;font-variant-numeric:tabular-nums}\n.egdfve .grp dd.na{color:var(--okraj)}\n.egdfve .grp .line{margin:0;font-size:14px}\n.egdfve .grp .line+.line{margin-top:4px}\n.egdfve .src-line{font-size:12px;color:var(--tlumeny);margin:4px 0 0}\n.egdfve .src-line a{color:inherit}\n@media (max-width:560px){.egdfve .grp dl{grid-template-columns:1fr}\n.egdfve .grp dt{margin-top:6px}\n}\n.egdfve .overlay .osm-line{fill:rgba(177,75,255,.18);stroke:#b14bff;stroke-width:3;stroke-dasharray:2 5;vector-effect:non-scaling-stroke}\n.egdfve .tip-pill{border:0;font-family:inherit}\n.egdfve .zones{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0}\n.egdfve .zones:empty{display:none}\n.egdfve .zone{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:12px;background:var(--plocha);border:2px solid transparent;min-width:0}\n.egdfve .zone.main{border-color:var(--akce);background:var(--bila)}\n.egdfve .zone b{display:flex;align-items:center;gap:6px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--tlumeny)}\n.egdfve .zone b i{width:10px;height:10px;border-radius:3px;flex:none}\n.egdfve .zone .zv{font-size:18px;font-weight:700}\n.egdfve .zone.ano .zv{color:var(--ano,#1f7a3a)}\n.egdfve .zone.na .zv{color:var(--tlumeny)}\n.egdfve .zone .zd{font-size:12px;color:var(--tlumeny);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-height:18px}\n.egdfve .tag.zmini{letter-spacing:.02em}\n.egdfve .overlay .roi-line.z-okoli{stroke-dasharray:10 7;stroke-width:2}\n.egdfve .overlay .roi-line.z-parcela{stroke-width:5}\n.egdfve .overlay .roi-line.z-budova{stroke-width:2.5}\n.egdfve .tag.zpill{border:1.5px solid var(--zc);background:var(--bila)}\n.egdfve .tag.zpill.on{background:var(--zc);color:#14112e}\n.egdfve .tag.zpill.na{border-style:dashed;color:var(--tlumeny)}\n.egdfve .tag.zpill.on[style*=\"#ffffff\"],.egdfve .tag.zpill[style*=\"#ffffff\"]{border-color:var(--okraj)}\n.egdfve #zoom .zstage{overflow:hidden;touch-action:none;cursor:grab;border-radius:var(--roh-prvek);background:#111;max-height:78vh;display:flex;justify-content:center}\n.egdfve #zoom .zstage figure{margin:0;transform-origin:0 0;flex:none;width:min(100%,calc(78vh * var(--ar,1)));height:auto;align-self:center}\n.egdfve #zoom .zstage:active{cursor:grabbing}\n.egdfve #zoom .zbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}\n.egdfve #zoom .zbar form{margin-left:auto}\n.egdfve #zoom .zbar .secondary{min-width:44px}\n.egdfve .imgwrap.zoomable{cursor:zoom-in}\n.egdfve .rtabs{display:flex;background:var(--plocha);border-radius:999px;padding:4px;gap:4px}\n.egdfve .rtabs [role=tab]{flex:1;border:0;background:transparent;color:var(--inkoust);font:inherit;font-weight:600;font-size:14px;height:36px;padding:0 8px;border-radius:999px;white-space:nowrap;cursor:pointer}\n.egdfve .rtabs [role=tab][aria-selected=true]{background:var(--akce);color:#fff}\n.egdfve .rtabs [role=tab][aria-selected=false]:hover{background:var(--bila)}\n.egdfve .rtabs [role=tab]:focus-visible{outline:3px solid var(--akce);outline-offset:2px;box-shadow:none}\n.egdfve .rpanel{min-height:var(--panel-h);padding:4px 0;overflow-x:clip}\n.egdfve .rpanel.place{height:var(--panel-h);min-height:0;display:flex;flex-direction:column;padding:0}\n.egdfve .rpanel.place .pbody{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 4px 4px 0;scrollbar-gutter:stable}\n.egdfve .rpanel[hidden]{display:none}\n.egdfve .rpanel:focus-visible{outline-offset:-3px}\n.egdfve .rpanel .stack{display:flex;flex-direction:column;gap:12px}\n.egdfve .rpanel .snote:empty{display:none}\n.egdfve .rpanel .hint{margin:0}\n.egdfve .rpanel .mods{margin:0}\n.egdfve .grp .more-rows{display:none}\n.egdfve .grp.open .more-rows{display:contents}\n.egdfve .grp .grp-more{margin-top:2px;padding:4px 0;font-size:13px}\n@media (max-width:560px){.egdfve{--panel-h:400px}\n.egdfve .rtabs [role=tab]{font-size:13px;padding:0 4px}\n}\n.egdfve .check{container-type:inline-size}\n@container (max-width:720px){.egdfve .outcome{grid-template-columns:minmax(0,1fr)!important}\n.egdfve .outcome .facts{display:contents}\n.egdfve .outcome .verdict{order:-2}\n.egdfve .outcome .pic{order:-1;width:100%!important;min-width:0}\n}\n.egdfve .rfacts{margin:6px 0 0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;font-size:13px}\n.egdfve .rfacts:empty{display:none}\n.egdfve .rfacts dt{color:var(--tlumeny)}\n.egdfve .rfacts dd{margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.egdfve .rfacts dd.warn{color:var(--pozor);font-weight:600}\n.egdfve .chips button{display:inline-flex;align-items:center;height:28px;padding:0 12px;border:0;border-radius:999px;font:inherit;font-size:13px;font-weight:600;white-space:nowrap;background:var(--plocha);color:var(--inkoust);cursor:pointer}\n.egdfve .chips button.ano{background:var(--ano-svetla);color:var(--ano)}\n.egdfve .chips button.pozor{background:var(--pozor-svetla);color:var(--pozor)}\n.egdfve .chips button.chyba{background:var(--chyba-svetla);color:var(--chyba)}\n.egdfve .chips button.akce{background:var(--akce-svetla);color:var(--akce)}\n.egdfve .chips button[aria-pressed=true]{box-shadow:inset 0 0 0 2px currentColor}\n.egdfve .rcard[hidden]{display:none}\n.egdfve .legend .lwarn{background:var(--pozor-svetla);color:var(--pozor);padding:2px 8px;border-radius:999px;cursor:help}\n.egdfve .zone .zshort{display:none}\n@container (max-width:480px){.egdfve .zone .zfull{display:none}\n.egdfve .zone .zshort{display:inline}\n}\n.egdfve .slot{display:grid;place-items:center;width:100%;aspect-ratio:1;background:var(--plocha);border-radius:var(--roh-prvek);overflow:hidden}\n.egdfve .slot > .imgwrap{width:calc(100% * min(1, var(--ar,1)));aspect-ratio:var(--ar,1);border-radius:0}\n.egdfve .slot > .imgwrap img,.egdfve .slot > .imgwrap canvas{width:100%;height:100%;display:block}\n.egdfve .progress .pic .legend{min-height:22px}\n.egdfve .progress .ldate{color:var(--tlumeny)}\n.egdfve .progress .facts{min-width:0}\n.egdfve .verdict.run .big{background:var(--akce-svetla)}\n.egdfve .verdict.run .spin{width:24px;height:24px;border-radius:50%;border:3px solid var(--akce);border-top-color:transparent;animation:egdspin .9s linear infinite}\n.egdfve .verdict.run b{color:var(--akce)}\n.egdfve .steps .d{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.egdfve .steps li > .tag{max-width:160px;overflow:hidden;text-overflow:ellipsis}\n.egdfve .steps .bar{position:absolute;left:32px;right:0;bottom:0;margin:0}\n.egdfve .outcome:not([hidden]){animation:none}\n.egdfve .outcome:not([hidden]) .facts > :not(.verdict),.egdfve .outcome:not([hidden]) .legend{animation:egdfade .25s ease-out}\n.egdfve #results .check:first-child .badge.bezi{display:none}\n@media (min-width:980px){.egdfve .progress{grid-template-columns:auto minmax(340px,1fr);align-items:start;margin-top:16px}\n.egdfve .progress .pic,.egdfve .outcome .pic{width:min(calc(100vh - 245px),calc(100cqw - 364px));min-width:280px}\n.egdfve .progress .live{order:0;width:calc(100% * min(1, var(--ar,1)));min-width:0}\n}\n@media (max-width:979px){.egdfve .progress{grid-template-columns:minmax(0,1fr);margin-top:16px}\n.egdfve .progress .facts{display:contents}\n.egdfve .progress .verdict{order:-2}\n.egdfve .progress .pic{order:-1}\n}\n@media (prefers-reduced-motion:reduce){.egdfve .verdict.run .spin{animation-duration:2s}\n}\n.egdfve .verdict .vcol{display:flex;flex-direction:column;gap:4px;min-width:0}\n.egdfve .verdict .vsub{font-size:13px;color:var(--tlumeny);line-height:1.2}\n.egdfve .field[hidden]{display:none}\n.egdfve .verdict{min-height:60px}\n.egdfve #results .check:first-child .chead .title{min-height:2lh}\n.egdfve .progress{gap:12px 24px}\n";
export const HTML = "<div class=\"egdfve\"><div class=\"app\">\n<div id=\"splash\" class=\"splash\" role=\"status\" aria-live=\"polite\">\n  <div class=\"scard\">\n    <div class=\"brand\"><span class=\"logo\">EG.D</span><span class=\"appname\">Kontrola fotovoltaiky</span></div>\n    <ol class=\"steps\">\n      <li id=\"spModels\" class=\"run\"><span class=\"dot\"></span><div class=\"sb\"><b class=\"t\">Modely pro hledání panelů</b><span class=\"d\">Stahujeme je do prohlížeče, poprvé to chvíli trvá.</span><div class=\"bar\"><div></div></div></div><span class=\"tag\"></span></li>\n      <li id=\"spGpu\" class=\"run\"><span class=\"dot\"></span><div class=\"sb\"><b class=\"t\">Grafická karta</b><span class=\"d\">Zjišťujeme, jestli můžeme počítat na grafické kartě.</span></div><span class=\"tag\"></span></li>\n      <li id=\"spData\" class=\"run\"><span class=\"dot\"></span><div class=\"sb\"><b class=\"t\">Data o místech</b><span class=\"d\">Registr ERÚ, OpenStreetMap, katastr, památky a mřížka výroby.</span><div class=\"bar\"><div></div></div></div><span class=\"tag\"></span></li>\n      <li id=\"spSuggest\" class=\"run\"><span class=\"dot\"></span><div class=\"sb\"><b class=\"t\">Našeptávač adres</b><span class=\"d\">Ověřujeme spojení s registrem adres.</span></div><span class=\"tag\"></span></li>\n    </ol>\n    <button type=\"button\" id=\"spGo\" class=\"link\">Přeskočit</button>\n  </div>\n</div>\n<header class=\"top\">\n  <div class=\"brand\"><span class=\"logo\">EG.D</span><h1 class=\"appname\">Kontrola fotovoltaiky</h1></div>\n  <nav class=\"tabs\" role=\"tablist\" aria-label=\"Režim\">\n    <button type=\"button\" role=\"tab\" id=\"tabOne\" aria-selected=\"true\" aria-controls=\"viewOne\">Jedna adresa</button>\n    <button type=\"button\" role=\"tab\" id=\"tabMany\" aria-selected=\"false\" aria-controls=\"viewMany\">Seznam z Excelu</button>\n  </nav>\n  <label class=\"sw-row storesw\" id=\"storeSw\" hidden title=\"Vypnuto = zkontrolovat znovu a přepsat uložené.\">\n    <input type=\"checkbox\" id=\"useStore\" checked><span class=\"knob\" aria-hidden=\"true\"></span>Použít uložené\n  </label>\n</header>\n\n<main>\n<div id=\"viewOne\" class=\"layout\" role=\"tabpanel\" aria-labelledby=\"tabOne\">\n  <section class=\"card rail\" aria-label=\"Nová kontrola\">\n    <form id=\"addrForm\" autocomplete=\"off\">\n      <div class=\"search\">\n        <svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-4-4\"/></svg>\n        <input type=\"text\" id=\"addr\" placeholder=\"Vinohradská 12, Praha\" role=\"combobox\" aria-label=\"Adresa\" aria-expanded=\"false\" aria-controls=\"sugg\" aria-autocomplete=\"list\" spellcheck=\"false\">\n        <ul id=\"sugg\" class=\"sugg\" role=\"listbox\" hidden></ul>\n      </div>\n      <p id=\"roiHint\" class=\"hint\">Kontrolujeme budovu, pozemek a pás 2 m kolem.</p>\n      <button type=\"submit\" id=\"addrGo\" class=\"primary\">Zkontrolovat</button>\n      <div id=\"addrMsg\" class=\"formmsg\" role=\"status\"></div>\n    </form>\n  </section>\n\n  <section class=\"stage history\" id=\"history\" aria-label=\"Vaše kontroly\">\n    <div class=\"histhead\"><button type=\"button\" id=\"clear\" class=\"link\" hidden>Vymazat</button></div>\n    <p id=\"empty\" class=\"empty\">Výsledek se zobrazí tady</p>\n    <div id=\"results\"></div>\n  </section>\n</div>\n\n<div id=\"viewMany\" role=\"tabpanel\" aria-labelledby=\"tabMany\" hidden>\n  <section class=\"card\" id=\"bUpload\">\n    <div id=\"bDrop\" class=\"drop big\" tabindex=\"0\">\n      <svg class=\"ico up\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 16V4m0 0-4 4m4-4 4 4\"/><path d=\"M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3\"/></svg>\n      <div><b>Přetáhněte Excel nebo CSV</b><span class=\"hint\">Jeden řádek = jedna adresa</span></div>\n      <button type=\"button\" id=\"bPick\" class=\"secondary\">Vybrat soubor</button>\n      <input type=\"file\" id=\"bFile\" accept=\".xlsx,.xlsm,.csv,.txt\" hidden>\n    </div>\n    <p id=\"bErr\" class=\"formmsg err\" role=\"alert\"></p>\n  </section>\n\n  <section class=\"layout\" id=\"bPreview\" hidden>\n    <div class=\"card rail\">\n      <h2 class=\"h2\" id=\"bTitle\"></h2>\n      <label class=\"field\">Sloupec s adresou<select id=\"bCol\"></select></label>\n      <button type=\"button\" id=\"bStart\" class=\"primary\">Zkontrolovat</button>\n      <div class=\"row\"><span id=\"bEst\" class=\"tag\"></span><button type=\"button\" id=\"bBack\" class=\"link\">Jiný soubor</button></div>\n    </div>\n    <div class=\"card stage\"><ul id=\"bSample\" class=\"sample\"></ul></div>\n  </section>\n\n  <section class=\"layout\" id=\"bRun\" hidden>\n    <div class=\"card rail\">\n      <h2 class=\"h2\"><span id=\"bCount\"></span> <span id=\"bEta\" class=\"tag\"></span></h2>\n      <div class=\"bar\" role=\"progressbar\" aria-valuemin=\"0\" id=\"bBarWrap\"><div id=\"bBar\"></div></div>\n      <div class=\"now\" id=\"bNow\"></div>\n      <p class=\"hint\">Nechte okno otevřené.</p>\n      <button type=\"button\" id=\"bStop\" class=\"link\">Zastavit</button>\n    </div>\n    <div class=\"card stage\"><ol class=\"btiles\" id=\"bList\"></ol></div>\n  </section>\n\n  <section id=\"bReview\" hidden>\n    <div class=\"dock\">\n      <div class=\"dtitle\"><h2 class=\"h2\">Zkontrolujte výsledky</h2><p class=\"hint\">Nejisté jsou nahoře. Opravte verdikt tlačítky ANO/NE.</p></div>\n      <div class=\"chips\" id=\"bSummary\"></div>\n      <span id=\"bDockInfo\" hidden></span>\n      <div class=\"dact\"><button type=\"button\" id=\"bNew\" class=\"link\">Nový seznam</button><button type=\"button\" id=\"bCsv\" class=\"primary\">Stáhnout CSV</button></div>\n    </div>\n    <div class=\"rgrid\" id=\"bGrid\"></div>\n  </section>\n</div>\n</main>\n\n<footer class=\"foot\">\n<span>Odhad z leteckého snímku · © ČÚZK, IPR Praha</span>\n<details class=\"admin\" id=\"settings\">\n  <summary>Nastavení</summary>\n  <div class=\"grid\">\n    <fieldset class=\"wide models\"><legend>Použité modely</legend><div id=\"modelList\" class=\"mlist\">Načítám…</div></fieldset>\n    <label hidden>Velikost „okolí“ (m)\n      <input type=\"number\" id=\"areaSize\" value=\"250\" min=\"50\" max=\"600\" step=\"10\">\n    </label>\n    <label hidden>Režim modelů\n      <select id=\"ensembleMode\">\n        <option value=\"auto\" selected>všechny modely + kombinace (výchozí)</option>\n        <option value=\"single\">jen první zaškrtnutý model</option>\n        <option value=\"wbf\">kombinace WBF</option>\n        <option value=\"vote\">hlasování (≥2 modely)</option>\n      </select>\n    </label>\n    <label hidden>Práh skóre (prázdné = dle modelu)\n      <input type=\"number\" id=\"scoreThr\" min=\"0.01\" max=\"1\" step=\"0.01\" placeholder=\"dle modelu\">\n    </label>\n    <label hidden>Práh IoU (prázdné = dle modelu)\n      <input type=\"number\" id=\"iouThr\" min=\"0.05\" max=\"1\" step=\"0.01\" placeholder=\"dle modelu\">\n    </label>\n    <label hidden>Posuvné okno\n      <select id=\"localTiling\">\n        <option value=\"\" selected>dle modelu</option>\n        <option value=\"auto\">automaticky (snímek &gt; 1280 px)</option>\n        <option value=\"on\">vždy</option>\n        <option value=\"off\">nikdy</option>\n      </select>\n    </label>\n    <label class=\"check\" hidden><input type=\"checkbox\" id=\"tta\"> TTA (převrácení) u všech modelů</label>\n    <label class=\"check\" hidden><input type=\"checkbox\" id=\"releaseAfter\"> Šetřit paměť (uvolnit model po použití)</label>\n  </div>\n</details>\n</footer>\n\n<template id=\"tplResult\">\n  <article class=\"check\">\n    <header class=\"chead\">\n      <h3 class=\"title\"></h3>\n      <span class=\"subtitle tag\"></span>\n      <span class=\"badge\"></span>\n    </header>\n    <div class=\"progress\">\n      <div class=\"pic\"><div class=\"slot\"><figure class=\"imgwrap live\" hidden><canvas></canvas><svg class=\"overlay\" preserveAspectRatio=\"none\"></svg><span class=\"lstate tag\"></span></figure></div><p class=\"legend\"><span class=\"ldate\">Načítáme snímek…</span></p></div>\n      <div class=\"facts\"><div class=\"verdict run\"><span class=\"big\"><span class=\"spin\" aria-hidden=\"true\"></span></span><b>Kontroluje se</b></div><ol class=\"steps\"></ol></div>\n    </div>\n    <div class=\"outcome\" hidden>\n      <div class=\"pic\"><div class=\"slot\"><figure class=\"imgwrap\"><img alt=\"Letecký snímek s vyznačeným územím\"><svg class=\"overlay\" preserveAspectRatio=\"none\"></svg></figure></div><p class=\"legend\"></p></div>\n      <div class=\"facts\">\n        <div class=\"verdict\"></div>\n        <div class=\"rtabs\" role=\"tablist\" aria-label=\"Podrobnosti výsledku\">\n          <button type=\"button\" role=\"tab\" data-p=\"vys\" aria-selected=\"true\" tabindex=\"0\">Přehled</button>\n          <button type=\"button\" role=\"tab\" data-p=\"mis\" aria-selected=\"false\" tabindex=\"-1\">O místě</button>\n          <button type=\"button\" role=\"tab\" data-p=\"mod\" aria-selected=\"false\" tabindex=\"-1\">AI Modely</button>\n        </div>\n        <div class=\"rpanel\" role=\"tabpanel\" data-p=\"vys\" tabindex=\"0\"><div class=\"stack\"><div class=\"zones\"></div><div class=\"tags res\"></div></div></div>\n        <div class=\"rpanel place\" role=\"tabpanel\" data-p=\"mis\" tabindex=\"0\" hidden><div class=\"pbody\"></div></div>\n        <div class=\"rpanel expert\" role=\"tabpanel\" data-p=\"mod\" tabindex=\"0\" hidden><div class=\"stack\">\n          <div class=\"src tags\"></div>\n          <p class=\"snote hint\"></p>\n          <p class=\"hint mhint\">Přepínačem ukážete na snímku, co model označil.</p>\n          <ul class=\"mods\"></ul>\n        </div></div>\n        <div class=\"actions\"><button type=\"button\" class=\"secondary again\">Další adresa</button></div>\n      </div>\n    </div>\n  </article>\n</template>\n\n<template id=\"tplReview\">\n  <article class=\"rcard\">\n    <button type=\"button\" class=\"thumb\" aria-label=\"Zvětšit snímek\"><span class=\"imgwrap\"><img alt=\"\"><svg class=\"overlay\" preserveAspectRatio=\"none\"></svg></span><span class=\"rconf\"></span><span class=\"flag\"></span><span class=\"rdate\"></span></button>\n    <div class=\"rbody\">\n      <p class=\"rtitle\"></p>\n      <p class=\"raddr\"></p>\n      <p class=\"rnote\"></p>\n      <dl class=\"rfacts\"></dl>\n      <div class=\"toggle\" role=\"radiogroup\" aria-label=\"Fotovoltaika\">\n        <button type=\"button\" role=\"radio\" data-v=\"1\">ANO</button>\n        <button type=\"button\" role=\"radio\" data-v=\"0\">NE</button>\n      </div>\n    </div>\n  </article>\n</template>\n\n<dialog id=\"zoom\"><div class=\"zstage\"><figure class=\"imgwrap\"><img alt=\"\"><svg class=\"overlay\" preserveAspectRatio=\"none\"></svg></figure></div><p class=\"zcap\"></p>\n  <div class=\"zbar\"><button type=\"button\" class=\"secondary zminus\" aria-label=\"Oddálit\">−</button><button type=\"button\" class=\"secondary zfit\">Celý snímek</button><button type=\"button\" class=\"secondary zplus\" aria-label=\"Přiblížit\">+</button><span class=\"hint\">Kolečko nebo prsty přibližují, tažením posunete.</span><form method=\"dialog\"><button class=\"primary\">Zavřít</button></form></div></dialog>\n</div>\n</div>";
export function mount(root) {
const $ = (id) => root.querySelector("#" + id);
const qa = (sel) => [...root.querySelectorAll(sel)];
const cleanups = [];
const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); cleanups.push(() => t.removeEventListener(ev, fn, o)); };
const LS = {
  get(k, d = "") { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignorováno */ } },
};

// ---------- pevné hodnoty UI ----------
const SUGGEST_DELAY_MS = 180;          // prodleva našeptávače po psaní
const SUGGEST_MIN_CHARS = 3;
const CONF_HIGH = 0.8, CONF_MID = 0.6; // podíl shodných modelů → jistota vysoká / střední / nízká
const BATCH_AHEAD = 3;                 // dávka: kolik dalších adres stahovat dopředu (měřeno: 4 souběžně bez 429, ≈2,5× rychlejší)
const SVGNS = "http://www.w3.org/2000/svg";
const FINAL_COLOR = "#ff3b30", ROI_COLOR = "#ffd400", ERU_COLOR = "#00c2ff", OSM_COLOR = "#b14bff";
// tři oblasti jedné kontroly: obrys na snímku a barva panelů podle nejužší oblasti, ve které leží
const ZONES = [["budova", "Budova", "na budově"], ["parcela", "Pozemek", "na pozemku"], ["okoli", "Okolí pozemku", "v okolí"]];
// okolí = pás 2 m kolem pozemku; bez pozemku kolem budovy
const zoneName = (k, name, data) => (k === "okoli" && data.zones && !data.zones.parcela ? (data.zones.budova ? "Okolí budovy" : "Okolí") : name);
const ZONE_LINE = { budova: "#34c759", parcela: ROI_COLOR, okoli: "#ffffff" };
const ZONE_PANEL = ZONE_LINE; // panely v barvě své (nejužší) oblasti – stejná barva jako hranice a štítek
const PRIMARY = ["parcela", "budova", "okoli"]; // hlavní verdikt (a ruční přepnutí): pozemek, bez něj budova, bez ní okolí
const ICON_CHECK = '<svg viewBox="0 0 24 24" class="ico"><path d="m5 12 5 5 9-10"/></svg>';
const ICON_X = '<svg viewBox="0 0 24 24" class="ico"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const ICON_SUN = '<svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const ICON_HOUSE = '<svg viewBox="0 0 24 24" class="ico"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>';
const ICON_PIN = '<svg viewBox="0 0 24 24" class="ico pin"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';

// ---------- pomocné ----------
const cz = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
const num = (n) => Math.round(n).toLocaleString("cs-CZ");
const secs = (ms) => (ms < 60000 ? `${Math.max(1, Math.round(ms / 1000))} s` : `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s`);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const tag = (text, cls = "", title = "") => { const t = el("span", "tag" + (cls ? " " + cls : ""), text); if (title) t.title = title; return t; };
const approx = (ms) => (ms < 60000 ? `≈ ${Math.max(5, Math.round(ms / 5000) * 5)} s` : `≈ ${Math.round(ms / 60000)} min`);
const clamp01 = (v) => Math.min(1, Math.max(0, Number(v) || 0));

function getSettings() {
  return {
    modelIds: qa("#modelList input:checked").map((e) => e.value), ensembleMode: $("ensembleMode").value, tta: $("tta").checked,
    scoreThr: $("scoreThr").value ? +$("scoreThr").value : null, iouThr: $("iouThr").value ? +$("iouThr").value : null,
    localTiling: $("localTiling").value || null, tileOverlap: 0.2, releaseAfter: $("releaseAfter").checked,
  };
}

function loadImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob), img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => reject(new Error("Soubor nelze načíst jako obrázek."));
    img.src = url;
  });
}

// Modely běží jeden po druhém (paměť GPU) – fronta přes řetěz slibů, sdílená oběma režimy.
let lock = Promise.resolve();
const exclusive = (fn) => { const p = lock.then(fn, fn); lock = p.catch(() => {}); return p; };
let modelsWarm = false; // první běh stahuje modely (stovky MB) – řekneme to uživateli

// ---------- filtr na parcelu/budovu ----------
const inPoly = ([x, y], poly) => {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
};
const centerIn = (ins, poly) => { const [x1, y1, x2, y2] = ins.bbox || [0, 0, 0, 0]; return inPoly([(x1 + x2) / 2, (y1 + y2) / 2], poly); };
const boxArea = (ins) => { const [x1, y1, x2, y2] = ins.bbox || [0, 0, 0, 0]; return Math.abs((x2 - x1) * (y2 - y1)); };
// plocha sjednocení obdélníků (podíl snímku 0–1); překryvy se nepočítají dvakrát. Mřížka AREA_GRID × AREA_GRID přes snímek.
const AREA_GRID = 512;
function unionArea(list) {
  if (!list?.length) return 0; if (list.length === 1) return boxArea(list[0]);
  const G = AREA_GRID, m = new Uint8Array(G * G); let n = 0;
  for (const ins of list) { const [a, b, c, d] = ins.bbox || [0, 0, 0, 0];
    const x0 = Math.max(0, Math.round(Math.min(a, c) * G)), x1 = Math.min(G, Math.round(Math.max(a, c) * G)), y0 = Math.max(0, Math.round(Math.min(b, d) * G)), y1 = Math.min(G, Math.round(Math.max(b, d) * G));
    for (let y = y0; y < y1; y++) for (let x = x0, i = y * G + x0; x < x1; x++, i++) if (!m[i]) { m[i] = 1; n++; } }
  return n / (G * G);
}
function applyRoi(result, roi) {
  if (!roi || roi.length < 3) return result;
  const per_model = (result.per_model || []).map((p) => {
    if (p.error) return p;
    const all = p.installations || [], kept = all.filter((x) => centerIn(x, roi));
    const q = { ...p, installations: kept, count: kept.length };
    if (p.areaPx != null) { const a0 = all.reduce((s, x) => s + boxArea(x), 0), a1 = kept.reduce((s, x) => s + boxArea(x), 0); q.areaPx = a0 ? Math.round(p.areaPx * a1 / a0) : 0; }
    if (p.maskCanvas) Object.defineProperty(q, "maskCanvas", { value: p.maskCanvas, enumerable: false });
    return q;
  });
  const ok = per_model.filter((p) => !p.error), yes = ok.filter((p) => p.count > 0).length;
  let installations = (result.installations || []).filter((x) => centerIn(x, roi));
  const mode = result.ensemble_mode;
  const hasPv = mode === "vote" || mode === "single" || ok.length === 1 ? installations.length > 0 : yes * 2 > ok.length;
  if (!hasPv) installations = [];
  else if (!installations.length) { // většina modelů říká ANO, ale společný výsledek vypadl mimo území → ukaž nálezy nejsilnějšího modelu
    const best = ok.filter((p) => p.count > 0).sort((a, b) => b.count - a.count)[0];
    installations = best ? best.installations : [];
  }
  const w = (p) => (p.weight > 0 ? p.weight : 1), wAll = ok.reduce((s, p) => s + w(p), 0), wYes = ok.filter((p) => p.count > 0).reduce((s, p) => s + w(p), 0);
  return { ...result, per_model, installations, contains_pv: hasPv, installations_count: installations.length,
    agreement: { agree: hasPv ? yes : ok.length - yes, total: ok.length, yes, wShare: wAll ? (hasPv ? wYes : wAll - wYes) / wAll : 0 } };
}

// Shrnutí pro člověka: { hasPv, count, areaM2, agree, total, share, level }
function summarize(result, W, H, gsd) {
  const ag = result.agreement || { agree: 1, total: 1 };
  const share = ag.wShare ?? (ag.total ? ag.agree / ag.total : 0);
  const areaPx = unionArea(result.installations) * W * H;
  return { hasPv: !!result.contains_pv, count: result.installations_count || 0, areaM2: gsd ? areaPx * gsd * gsd : null, agree: ag.agree, total: ag.total, share,
    level: share >= CONF_HIGH ? "vysoká" : share >= CONF_MID ? "střední" : "nízká" };
}
// nálezy celého snímku → výsledek a shrnutí pro každou oblast (obrys chybí → oblast není)
function zonesOf(raw, snap, W, H) {
  const defs = snap.zones || { okoli: { ring: null, label: "celý snímek" } }, z = {};
  for (const [k] of ZONES) if (defs[k]) { const result = applyRoi(raw, defs[k].ring); z[k] = { ...defs[k], result, sum: summarize(result, W, H, snap.gsd) }; }
  return z;
}
function withZones(data, raw) {
  data.raw = raw; data.zones = zonesOf(raw, data.snap, data.W, data.H);
  data.primary = PRIMARY.find((k) => data.zones[k]);
  data.result = data.zones[data.primary].result; data.sum = data.zones[data.primary].sum;
  return data;
}
const zoneRings = (snap) => Object.values(snap.zones || {}).filter((z) => z?.ring?.length > 2).map((z) => z.ring);
const lvlClass = (l) => ({ vysoká: "vysoka", střední: "stredni", nízká: "nizka" })[l];
const pct = (s) => `${Math.round(s.share * 100)} %`;
const confText = (s) => (s.total > 1 ? `Vážený podíl modelů, které souhlasí s verdiktem (${s.agree} z ${s.total}). Váhy modelů zatím stejné.` : "Výsledek jediného modelu.");

// ---------- jedna kontrola: snímek (adresa nebo soubor) → modely ----------
// job: { kind: "addr", query, magicKey }; onStep(krok, stav, data)
// ---------- uložené kontroly (SharePoint): stejná adresa = výsledek bez stahování (všechny tři oblasti) ----------
const useStore = () => storeOn() && $("useStore").checked;
const sigOf = (s) => JSON.stringify([s.modelIds.slice().sort(), s.ensembleMode, s.tta, s.scoreThr, s.iouThr, s.localTiling]);
const fmtDate = (ms) => new Date(ms).toLocaleDateString("cs-CZ");
const monthYear = (ms) => new Date(ms).toLocaleDateString("cs-CZ", { month: "numeric", year: "numeric" });
// datum snímku: list pod adresou; když výřez zasahuje listy snímkované jindy, upozornit na šev
const sheetDates = (snap) => [...new Set((snap.sheets?.length ? snap.sheets : snap.sheet ? [snap.sheet] : []).map((s) => s.date))].sort();
function sheetTags(snap) {
  const own = snap.sheet, dates = sheetDates(snap), info = `Snímkováno ${fmtDate(own.date)}, mapový list ${own.name}, originál ${nf(own.px * 100, 1)} cm/bod (ČÚZK)`;
  const out = [tag(`Snímek ${monthYear(own.date)}`, "", info)];
  if (dates.length > 1) out.push(tag("Snímky z více dní", "t-pozor", `Výřez leží na ${snap.sheets.length} mapových listech snímkovaných ${dates.map(fmtDate).join(", ")}. Na hranici listů je šev: budovy tam mohou být posunuté nebo jinak osvětlené. Náklon budov jsme odhadli podle části snímku z ${fmtDate(own.date)}, kde leží adresa.`));
  return out;
}
// Snímek adresy: z úložiště (když je zapnuté a platné), jinak čerstvě. Kroky průběhu se u uloženého přehrají hned.
async function getSnap(query, opts = {}) {
  const sizeM = +$("areaSize").value || undefined, step = opts.onStep || (() => {});
  const key = storeOn() ? await checkKey(query, "zony", sizeM).catch(() => null) : null;
  if (key && useStore()) {
    const hit = await loadCheck(key, (rec) => validFrom(rec.snap)).catch((e) => { console.warn("úložiště kontrol:", e); return null; });
    if (hit) {
      const s = hit.rec.snap, saved = { saved: hit.rec.savedAt };
      const snap = { ...s, blob: hit.image, raw: hit.raw, key, hDims: hit.rec.hDims, cached: { rec: hit.rec, result: hit.result, manual: hit.manual } };
      step("geocode", "done", { name: s.name, src: s.src, ambiguous: s.ambiguous, ...saved });
      const lab = [s.zones?.parcela?.label, s.zones?.budova?.label].filter(Boolean).join(" · ");
      step("outline", lab ? "done" : "skip", lab ? { label: lab, ...saved } : null);
      if (hit.raw) step("image", "done", { preview: await createImageBitmap(hit.raw), crop: s.rawCrop, roi: s.roi, ...saved });
      else step("image", "done", saved);
      if (s.fix) step("fix", "done", { ...s.fix, preview: await createImageBitmap(hit.image), roi: s.roi, ...saved });
      else step("fix", "skip");
      return snap;
    }
  }
  const snap = await fetchZonesSnapshot(query, sizeM, opts);
  snap.key = key;
  return snap;
}
// Uloží hotovou kontrolu na pozadí (chyba úložiště kontrolu nezkazí, jen se nezapíše).
function storeCheck(job, data, sig) {
  const { snap, raw: result, sum } = data; // ukládáme nálezy celého snímku, oblasti se z nich spočítají
  if (!snap.key || !storeOn()) return;
  const savedAt = Date.now();
  const keep = ({ blob, raw, H, cached, key, hDims, ...rest }) => rest;
  const c = snap.rawCrop, imageAt = snap.cached?.rec.imageAt || savedAt; // jen přepočet modelů nad uloženým snímkem: stáří snímku zůstává
  const hDims = snap.H && c ? [c[2] + 2 * c[0], c[3] + 2 * c[1]] : snap.hDims || null;
  const sums = Object.fromEntries(Object.entries(data.zones).map(([k, z]) => [k, z.sum]));
  const rec = { v: STORE.VERSION, savedAt, imageAt, sig, snap: keep(snap), W: data.W, H: data.H, sum, sums, primary: data.primary, hDims };
  const cols = { query: job.query, found: snap.name, mode: "budova+pozemek+okoli", imageDate: snap.src === "ipr" ? "IPR 2024" : `CUZK ${fmtDate(snap.sheet?.date || imageAt)}`, verdict: sum.hasPv ? `ANO (${sum.count})` : "NE" };
  saveCheck(snap.key, rec, { image: snap.blob, raw: snap.raw, H: snap.H, result }, cols)
    .then(() => { snap.cached = { rec, result }; })
    .catch((e) => console.warn("uložení kontroly se nepovedlo:", e));
}

// kontext pro chytré párování ERÚ: pozemek adresy, parcela budovy, k.ú. a části adresy z RÚIAN
function eruCtx(snap, pl) {
  const a = pl?.address, obec = /\d{3}\s?\d{2}\s+(.+)$/.exec(a?.text || snap.name || "")?.[1] || "";
  return { own: snap.parcelKey || null, building: pl?.parcel?.key || null, ku: pl?.parcel?.attrs?.katastralniuzemi || null,
    address: a ? { ulice: a.ulice, cp: a.cp, co: a.co, cast: row(pl.building?.rows, "castobce")?.value || "", obec } : null };
}
async function runCheck(job, onStep, snapPromise) {
  const snap = await (snapPromise || getSnap(job.query, { magicKey: job.magicKey, onStep }));
  onStep("detect", "wait");
  // místo (RÚIAN, NPÚ), registr ERÚ a OSM souběžně s modely; výpadek zdroje kontrolu nezastaví
  const fail = (e) => ({ error: e?.message || String(e), hits: [], items: [] });
  const placeP = snap.x != null && snap.bbox ? placeInfo(snap).catch((e) => ({ errors: { ruian: e?.message || String(e) } })) : Promise.resolve(null);
  const eruP = snap.bbox ? placeP.then((pl) => eruInBox(snap.bbox, eruCtx(snap, pl))).catch(fail) : Promise.resolve(null);
  const osmP = snap.bbox ? osmInBox(snap.bbox).catch(fail) : Promise.resolve(null);
  const extras = async () => { const [place, eru, osm] = await Promise.all([placeP, eruP, osmP]); return { place, eru, osm }; };
  const withPv = async (data) => { data.pv = await pvEstimate(snap.x, snap.y, kwpOf(data)).catch((e) => ({ error: e?.message || String(e) })); return data; };
  return exclusive(async () => {
    onStep("detect", "run", { i: 0, n: 0, first: !modelsWarm });
    const { img, url } = await loadImage(snap.blob);
    onStep("preview", "img", { img, roi: snap.roi, name: snap.name });
    const settings = getSettings(), sig = sigOf(settings);
    if (snap.cached && snap.cached.rec.sig === sig) { // uložená kontrola se stejnými modely: výsledek bez počítání
      const result = snap.cached.result;
      for (const pm of result.per_model || []) onStep("model", "done", { pm, rois: zoneRings(snap) });
      const W = result.image?.w || img.naturalWidth, H = result.image?.h || img.naturalHeight;
      onStep("detect", "done", { saved: snap.cached.rec.savedAt });
      return withPv(withZones({ snap, url, W, H, ms: 0, savedAt: snap.cached.rec.savedAt, manual: snap.cached.manual ?? null, ...(await extras()) }, result));
    }
    settings.onModel = (pm) => onStep("model", "done", { pm, rois: zoneRings(snap) });
    settings.onProgress = (i, n, label) => onStep("detect", "run", { i, n, label, first: !modelsWarm });
    const t0 = performance.now();
    const raw = await detectLocal(img, settings);
    modelsWarm = true;
    const W = raw.result.image?.w || img.naturalWidth, H = raw.result.image?.h || img.naturalHeight;
    onStep("detect", "done", { ms: performance.now() - t0 });
    const data = await withPv(withZones({ snap, url, W, H, ms: performance.now() - t0, ...(await extras()) }, raw.result));
    if (job.kind === "addr") storeCheck(job, data, sig);
    return data;
  });
}

// ---------- kreslení snímku s obrysem a nalezenými panely ----------
let maskN = 0;
function drawOverlay(svg, img, data, shown = new Set(["final"])) {
  const { result, snap } = data;
  const draw = () => {
    const vw = 1000 * (img.naturalWidth / img.naturalHeight);
    svg.parentElement?.style.setProperty("--ar", (img.naturalWidth / img.naturalHeight).toFixed(3));
    svg.setAttribute("viewBox", `0 0 ${vw.toFixed(1)} 1000`);
    svg.replaceChildren();
    const path = (ring) => "M" + ring.map(([x, y]) => `${(x * vw).toFixed(1)},${(y * 1000).toFixed(1)}`).join("L") + "Z";
    // oblasti od nejširší: okolí, pozemek, budova (bez oblastí = starý tvar dat s jedním obrysem)
    const same = data.zones && zonesSame(data);
    const zs = data.zones ? ZONES.slice().reverse().map(([k]) => [k, data.zones[k]]).filter(([k, z]) => z?.ring?.length > 2 && (!same || k === data.primary))
      : snap.roi?.length > 2 ? [["parcela", { ring: snap.roi }]] : [];
    if (zs.length) { // ztmavit vše mimo oblasti (maska: sjednocení obrysů)
      const id = `egdm${++maskN}`, mask = document.createElementNS(SVGNS, "mask"); mask.id = id;
      const all = document.createElementNS(SVGNS, "rect"); all.setAttribute("width", vw); all.setAttribute("height", 1000); all.setAttribute("fill", "#fff"); mask.append(all);
      for (const [, z] of zs) { const h = document.createElementNS(SVGNS, "path"); h.setAttribute("d", path(z.ring)); h.setAttribute("fill", "#000"); mask.append(h); }
      const d = document.createElementNS(SVGNS, "rect"); d.setAttribute("width", vw); d.setAttribute("height", 1000); d.setAttribute("class", "roi-dim"); d.setAttribute("mask", `url(#${id})`);
      svg.append(mask, d);
    }
    const inner = (ins) => ["budova", "parcela", "okoli"].find((k) => data.zones?.[k]?.ring && centerIn(ins, data.zones[k].ring));
    const layers = [];
    if (shown.has("final")) { // panely všech oblastí, barva podle nejužší oblasti
      const seen = new Set(), list = [];
      for (const [k] of ZONES) for (const ins of (data.zones ? data.zones[k]?.result.installations : result.installations) || []) {
        const id = (ins.bbox || []).join(); if (!seen.has(id)) { seen.add(id); list.push(ins); }
      }
      layers.push({ list, color: (ins) => (same ? ZONE_PANEL[data.primary] : ZONE_PANEL[inner(ins)]) || FINAL_COLOR });
    }
    const inAny = (ins) => !zs.length || zs.some(([, z]) => centerIn(ins, z.ring));
    for (const p of (data.raw || result).per_model || []) if (shown.has(p.id) && !p.error) layers.push({ list: (p.installations || []).filter(inAny), color: () => p.color, mask: p.maskCanvas });
    for (const L of layers) {
      if (L.mask) { const im = document.createElementNS(SVGNS, "image"); im.setAttribute("href", L.mask.toDataURL()); im.setAttribute("width", vw); im.setAttribute("height", 1000); im.setAttribute("preserveAspectRatio", "none"); svg.append(im); }
      for (const ins of L.list) {
        const [x1, y1, x2, y2] = (ins.bbox || [0, 0, 0, 0]).map(clamp01);
        const r = document.createElementNS(SVGNS, "rect");
        r.setAttribute("x", Math.min(x1, x2) * vw); r.setAttribute("y", Math.min(y1, y2) * 1000);
        r.setAttribute("width", Math.abs(x2 - x1) * vw); r.setAttribute("height", Math.abs(y2 - y1) * 1000);
        const c = L.color(ins); r.style.stroke = c; r.style.fill = c; r.style.fillOpacity = "0.18"; svg.append(r);
      }
    }
    for (const o of data.osm?.items || []) { // fotovoltaiky zakreslené v OpenStreetMap
      if (o.point || o.ring.length < 3) { const [x, y] = osmCenter(o); const c = document.createElementNS(SVGNS, "circle"); c.setAttribute("cx", x * vw); c.setAttribute("cy", y * 1000); c.setAttribute("r", 8); c.setAttribute("class", "osm-line"); svg.append(c); continue; }
      const e = document.createElementNS(SVGNS, "path"); e.setAttribute("class", "osm-line");
      e.setAttribute("d", "M" + o.ring.map(([x, y]) => `${(x * vw).toFixed(1)},${(y * 1000).toFixed(1)}`).join("L") + "Z"); svg.append(e);
    }
    for (const h of data.eru?.hits || []) if (h.ring.length > 2) { // parcely, kde registr ERÚ eviduje FVE
      const e = document.createElementNS(SVGNS, "path"); e.setAttribute("class", "eru-line");
      e.setAttribute("d", "M" + h.ring.map(([x, y]) => `${(x * vw).toFixed(1)},${(y * 1000).toFixed(1)}`).join("L") + "Z"); svg.append(e);
    }
    for (const [k, z] of zs) { const o = document.createElementNS(SVGNS, "path"); o.setAttribute("d", path(z.ring)); o.setAttribute("class", `roi-line z-${k}`); o.style.stroke = ZONE_LINE[k]; svg.append(o); }
  };
  if (img.complete && img.naturalWidth) draw(); else img.onload = draw;
  return draw;
}
// ---------- průběžný náhled: snímek → srovnaný snímek → nálezy jednotlivých modelů ----------
function makeLive(fig) {
  const cv = fig.querySelector("canvas"), svg = fig.querySelector("svg"), lab = fig.querySelector(".lstate");
  let W = 0, H = 0, roi = null, fromSteps = false, nModel = 0, nAll = 0; // fromSteps: snímek už ukázaly kroky stahování → hotový snímek znovu neprolínat
  const rect = (b, color) => {
    const [x1, y1, x2, y2] = (b.bbox || [0, 0, 0, 0]).map(clamp01), r = document.createElementNS(SVGNS, "rect");
    r.setAttribute("x", Math.min(x1, x2) * W); r.setAttribute("y", Math.min(y1, y2) * H);
    r.setAttribute("width", Math.abs(x2 - x1) * W); r.setAttribute("height", Math.abs(y2 - y1) * H); r.style.stroke = color; svg.append(r);
  };
  const paint = (src, crop, r) => {
    const [x, y, w, h] = crop || [0, 0, src.naturalWidth || src.width, src.naturalHeight || src.height];
    const first = fig.hidden || !W;
    // plynulý přechod: nový snímek se prolne přes starý (u srovnání to vypadá jako postupné narovnání), pak ho převezme spodní plátno
    const top = first ? cv : el("canvas", "fadein");
    top.width = w; top.height = h; top.getContext("2d").drawImage(src, x, y, w, h, 0, 0, w, h);
    if (!first) {
      fig.insertBefore(top, svg);
      const settle = () => { cv.width = w; cv.height = h; cv.getContext("2d").drawImage(top, 0, 0); top.remove(); };
      top.addEventListener("animationend", settle, { once: true });
      setTimeout(() => top.isConnected && settle(), 1000); // pojistka, když animace neproběhne (skrytá karta, omezený pohyb)
    }
    W = w; H = h; roi = r || null; fig.style.setProperty("--ar", (w / h).toFixed(3)); fig.hidden = false;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.replaceChildren();
    if (roi?.length > 2) {
      const d = "M" + roi.map(([px, py]) => `${(px * w).toFixed(1)},${(py * h).toFixed(1)}`).join("L") + "Z";
      const dim = document.createElementNS(SVGNS, "path"); dim.setAttribute("d", `M0,0H${w}V${h}H0Z` + d); dim.setAttribute("fill-rule", "evenodd"); dim.setAttribute("class", "roi-dim");
      const line = document.createElementNS(SVGNS, "path"); line.setAttribute("d", d); line.setAttribute("class", "roi-line");
      if (first) { dim.classList.add("fadein"); line.classList.add("fadein"); }
      svg.append(dim, line);
    }
  };
  const say = (t) => { lab.textContent = t; };
  return (k, s, d = {}) => {
    if (k === "image" && s === "done" && d.preview) { paint(d.preview, d.crop, d.roi); say("Letecký snímek"); fromSteps = true; }
    else if (k === "fix" && s === "done" && d.preview) { paint(d.preview, d.crop, d.roi); say("Srovnaný snímek"); fromSteps = true; }
    else if (k === "preview") { if (!fromSteps) { paint(d.img, null, d.roi); say("Snímek ke kontrole"); } else roi = d.roi || roi; fromSteps = false; }
    else if (k === "detect" && s === "run" && d.n) { nAll = d.n; if (!nModel) say(`Hledáme panely · ${d.n} modelů`); }
    else if (k === "model" && W) {
      say(`${++nModel}/${nAll || "?"} · ${d.pm.short || d.pm.label || d.pm.id}`);
      const rs = d.rois?.length ? d.rois : roi?.length > 2 ? [roi] : null;
      const list = (d.pm.installations || []).filter((x) => !rs || rs.some((r) => centerIn(x, r)));
      for (const b of list) rect(b, d.pm.color);
    }
  };
}
const roiShort = (label, mode) => { const m = /parcela č\. ([^,]+)/.exec(label || ""); return m ? `Pozemek ${m[1]}` : mode === "budova" ? "Budova" : "Území"; };
function legendFor(p, data) {
  const { snap, eru, osm } = data;
  p.replaceChildren();
  const add = (color, text, tip) => { const s = el("span"); const i = el("i"); i.style.background = color; s.append(i, text); if (tip) s.title = tip; p.append(s); };
  const srcName = (snap.source || "").split(/[,(]/)[0].trim().replace(/^ortofoto /, "");
  if (srcName) { const ld = el("span", "ldate", `Snímek ${srcName}${snap.sheet ? ` ${monthYear(snap.sheet.date)}` : ""}`);
    const tips = snap.sheet ? sheetTags(snap).map((x) => x.title).filter(Boolean) : []; if (tips.length) ld.title = tips.join("\n\n"); p.append(ld);
    if (snap.sheet && sheetDates(snap).length > 1) { const w = el("span", "lwarn", "Snímky z více dní"); w.title = tips[1] || ""; p.append(w); } }
  if (eru?.hits?.some((h) => h.ring.length > 2)) add(ERU_COLOR, "ERÚ", "Výrobna z registru ERÚ");
  if (osm?.items?.length) add(OSM_COLOR, "OSM", "Fotovoltaika zakreslená v OpenStreetMap");
  if (!data.zones) add(FINAL_COLOR, "Panely");
}

// ======================================================================
// REŽIM 1: jedna adresa
// ======================================================================

// --- našeptávač ---
let chosen = null, sugTimer = 0, sugAbort = null, sugItems = [], sugIdx = -1;
const sugBox = $("sugg"), addr = $("addr");
function showSugg(items) {
  sugItems = items; sugIdx = -1; sugBox.replaceChildren();
  items.forEach((s, i) => {
    const li = el("li"); li.setAttribute("role", "option"); li.id = "sugg-" + i;
    li.innerHTML = ICON_PIN; li.append(el("span", "", s.text));
    on(li, "mousedown", (e) => { e.preventDefault(); pick(i); });
    sugBox.append(li);
  });
  sugBox.hidden = !items.length; addr.setAttribute("aria-expanded", String(!!items.length));
}
function pick(i) { const s = sugItems[i]; if (!s) return; addr.value = s.text; chosen = s; showSugg([]); $("addrMsg").textContent = ""; }
function highlight(i) { sugIdx = i; [...sugBox.children].forEach((li, k) => li.setAttribute("aria-selected", String(k === i))); addr.setAttribute("aria-activedescendant", i >= 0 ? "sugg-" + i : ""); }
on(addr, "input", () => {
  chosen = null; clearTimeout(sugTimer);
  const q = addr.value.trim();
  if (q.length < SUGGEST_MIN_CHARS) { showSugg([]); return; }
  sugTimer = setTimeout(async () => {
    sugAbort?.abort(); sugAbort = new AbortController();
    try { const items = await suggest(q, sugAbort.signal); if (addr.value.trim() === q) showSugg(items); } catch { /* zrušeno nebo bez sítě */ }
  }, SUGGEST_DELAY_MS);
});
on(addr, "keydown", (e) => {
  if (sugBox.hidden) return;
  if (e.key === "ArrowDown") { e.preventDefault(); highlight(Math.min(sugItems.length - 1, sugIdx + 1)); }
  else if (e.key === "ArrowUp") { e.preventDefault(); highlight(Math.max(0, sugIdx - 1)); }
  else if (e.key === "Enter" && sugIdx >= 0) { e.preventDefault(); pick(sugIdx); }
  else if (e.key === "Escape") showSugg([]);
});
on(addr, "blur", () => setTimeout(() => showSugg([]), 120));

// --- kroky průběhu: co se právě děje, jednou větou ---
const STEP_DEF = {
  geocode: { t: "Adresa", say: () => "Najdeme adresu v registru adres ČÚZK." },
  outline: { t: "Hranice", say: () => "V katastru najdeme obrys budovy a hranice pozemku." },
  image: { t: "Snímek", say: () => "Stáhneme nejnovější letecký snímek místa." },
  fix: { t: "Srovnání", say: () => "Šikmo vyfocené budovy narovnáme, aby střechy seděly na mapu." },
  detect: { t: "Panely", say: (c) => (c.n > 1 ? `${c.n} ${cz(c.n, "nezávislý model hledá", "nezávislé modely hledají", "nezávislých modelů hledá")} na snímku solární panely.` : "Model hledá na snímku solární panely.") },
};
function stepTag(k, state, data, ctx) {
  if (state === "fail") return ["Chyba", "t-chyba"];
  if (state === "skip") return [k === "fix" ? "Není potřeba" : "Nenalezeno", ""];
  if (state === "wait") return k === "detect" ? ["Ve frontě", ""] : ["", ""];
  if (state === "run") {
    if (k === "detect") return [data.n ? `${data.i}/${data.n}` : data.first ? "poprvé ≈ 1 min" : "…", "t-akce"];
    return ["…", "t-akce"];
  }
  if (data?.saved) return [k === "detect" ? `Uloženo ${fmtDate(data.saved)}` : "Uloženo", ""];
  if (k === "outline" && data?.label) return [roiShort(data.label, ctx.mode), ""];
  if (k === "detect" && data?.ms) return [secs(data.ms), ""];
  return ["", ""];
}
function makeSteps(ol, keys, ctx = {}) {
  const map = {};
  for (const k of keys) {
    const li = el("li", "wait"); const dot = el("span", "dot"); const body = el("div", "sb");
    const t = el("b", "t", STEP_DEF[k].t); const d = el("span", "d", STEP_DEF[k].say(ctx)); const st = tag("");
    body.append(t, d); li.append(dot, body, st); ol.append(li); map[k] = { li, dot, st, body };
  }
  return (k, state, data = {}) => {
    const s = map[k]; if (!s) return;
    s.li.className = state;
    s.dot.innerHTML = state === "done" ? ICON_CHECK : state === "fail" ? ICON_X : "";
    const [text, cls] = stepTag(k, state, data || {}, ctx);
    s.st.textContent = text; s.st.className = "tag" + (cls ? " " + cls : "");
    if (k === "detect") {
      s.body.querySelector(".bar")?.remove();
      if (state === "run" && data.n) { const b = el("div", "bar"), f = el("div"); f.style.width = `${Math.round(((data.i - 1) / data.n) * 100)}%`; b.append(f); s.body.append(b); }
    }
  };
}

// ---------- místo: RÚIAN, registr ERÚ, OpenStreetMap, památková ochrana ----------
const finalPv = (data) => (data.manual != null ? data.manual : data.sum.hasPv); // ruční přepnutí má přednost
let tipN = 0;
// štítek s krátkou vysvětlivkou: bublina při najetí myší, fokusu i ťuknutí (title na dotyku nefunguje)
function pill(text, tip, cls = "") {
  const w = el("span", "tipw"), b = el("button", "tag tip-pill" + (cls ? " " + cls : ""), text), t = el("span", "tip", tip);
  b.type = "button"; t.setAttribute("role", "tooltip"); t.id = `egdtip${++tipN}`; b.setAttribute("aria-describedby", t.id);
  w.append(b, t); return w;
}
const tipAlign = (w) => { w.classList.remove("right"); if (w.getBoundingClientRect().left + 260 > innerWidth - 16) w.classList.add("right"); };
on(document, "click", (e) => { const w = e.target.closest?.(".tipw"); for (const x of document.querySelectorAll(".tipw.open")) if (x !== w) x.classList.remove("open"); if (w) { tipAlign(w); w.classList.toggle("open"); } });
on(document, "mouseover", (e) => { const w = e.target.closest?.(".tipw"); if (w) tipAlign(w); });
on(document, "keydown", (e) => { if (e.key === "Escape") for (const x of document.querySelectorAll(".tipw.open")) x.classList.remove("open"); });

const nf = (n, d = 1) => Number(n).toLocaleString("cs-CZ", { maximumFractionDigits: d });
const kwText = (pl) => `${nf(pl.reduce((s, x) => s + x.kw, 0))} kW`;
const plantText = (x) => `${nf(x.kw)} kW${x.year ? ` od ${x.year}` : ""} (licence ${x.lic}${x.name ? `, „${x.name}“` : ""})`;
const tezDate = (t) => (t ? new Date(t).toLocaleDateString("cs-CZ") : "");
const REL_TEXT = { pozemek: "na pozemku adresy", budova: "na parcele budovy", adresa: "podle adresy v názvu výrobny", vyrez: "ve výřezu snímku", vedle: "na sousední parcele" };
function eruSplit(data) {
  const hits = data.eru?.hits || [];
  return { here: hits.filter((h) => h.rel !== "vedle"), near: hits.filter((h) => h.rel === "vedle") };
}
// OSM: kreslené fotovoltaiky; „zde“ = střed objektu leží v území kontroly
const osmCenter = (o) => o.ring.reduce((s, [x, y]) => [s[0] + x / o.ring.length, s[1] + y / o.ring.length], [0, 0]);
function osmSplit(data) {
  const items = data.osm?.items || [], roi = data.snap.roi;
  const inside = (o) => { const [x, y] = osmCenter(o); return roi?.length > 2 ? inPoly([x, y], roi) : x >= 0 && x <= 1 && y >= 0 && y <= 1; };
  return { here: items.filter(inside), near: items.filter((o) => !inside(o)) };
}
const osmKw = (tags) => { const m = /([\d.,]+)\s*(k|m)?w/i.exec(tags["generator:output:electricity"] || tags["plant:output:electricity"] || ""); return m ? parseFloat(m[1].replace(",", ".")) * (/m/i.test(m[2] || "") ? 1000 : 1) : null; };
const osmText = (o) => { const t = o.tags, kw = osmKw(t);
  return [t.name, kw ? `${nf(kw)} kWp` : "", t.location === "roof" || t["generator:place"] === "roof" ? "na střeše" : t.location ? t.location : "", t["generator:method"] === "photovoltaic" ? "fotovoltaika" : t["generator:method"] || "",
    t.start_date ? `od ${t.start_date}` : "", t.operator ? `provozuje ${t.operator}` : ""].filter(Boolean).join(", ") || "bez dalších údajů"; };
const row = (rows, key) => rows?.find((r) => r.key === key);
// instalovaný výkon pro odhad výroby: registr ERÚ k adrese → OpenStreetMap → plocha panelů nalezená modely
function kwpOf(data) {
  const own = eruSplit(data).here.filter((h) => h.rel !== "vyrez").flatMap((h) => h.plants);
  if (own.length) return { value: own.reduce((s, x) => s + x.kw, 0), source: "eru" };
  const osm = osmSplit(data).here.map((o) => osmKw(o.tags)).filter(Boolean);
  if (osm.length) return { value: osm.reduce((s, x) => s + x, 0), source: "osm" };
  if (finalPv(data) && data.sum.areaM2) return { value: kwpFromArea(data.sum.areaM2), source: "plocha" };
  return null;
}
const PV_SRC = { eru: "výkonu z registru ERÚ", osm: "výkonu zakresleného v OpenStreetMap", plocha: "plochy panelů nalezené na snímku" };
const mwh = (kwh) => (kwh >= 1000 ? `${nf(kwh / 1000, kwh >= 100000 ? 0 : 1)} MWh` : `${nf(kwh, 0)} kWh`);
const pvText = (pv) => `${mwh(pv.kwh)} za rok z ${nf(pv.kwp)} kWp (${nf(pv.kwhKwp, 0)} kWh/kWp podle PVGIS; ${PV_SRC[pv.source]}; střecha ${pv.params.angle}° k jihu, ztráty ${pv.params.loss} %)`;
const MONTHS = ["led", "úno", "bře", "dub", "kvě", "čer", "čvc", "srp", "zář", "říj", "lis", "pro"];
const pvMore = (pv) => [pv.range ? `Podle sklonu a orientace střechy ${mwh(pv.range.min)} (${pv.range.minRoof}) až ${mwh(pv.range.max)} (${pv.range.maxRoof}).` : "",
  pv.sd ? `Rok od roku kolísá o ±${mwh(pv.sd)}.` : "", pv.months ? `Po měsících: ${pv.months.map((v, i) => `${MONTHS[i]} ${mwh(v)}`).join(", ")}.` : ""].filter(Boolean).join(" ");
const PROT_ORDER = ["monument", "settlement", "cultural"];
const NAT_ORDER = ["np", "npr", "npp", "pr", "pp", "chko-zona", "chko", "evl", "po"];
// chráněná území bez Natura 2000, nejpřesnější první; CHKO vynechat, když je známá její zóna
const natureMain = (list = []) => { const l = list.filter((p) => p.kind !== "evl" && p.kind !== "po").sort((a, b) => NAT_ORDER.indexOf(a.kind) - NAT_ORDER.indexOf(b.kind));
  return l.filter((p) => !(p.kind === "chko" && l.some((z) => z.kind === "chko-zona"))); };
const natLabel = (p) => ({ np: `NP ${p.name.replace(/^Národní park\s*|\s*národní park$/i, "")}`, chko: `CHKO ${p.name}`, "chko-zona": p.name, npr: `NPR ${p.name}`, npp: `NPP ${p.name}`, pr: `PR ${p.name}`, pp: `PP ${p.name}` })[p.kind] || p.name;
const protLabel = (p) => (p.kind === "settlement" ? (/zón/i.test(p.doc) ? "Památková zóna" : "Památková rezervace") : p.kind === "monument" ? "Kulturní památka" : p.kind === "cultural" ? "UNESCO" : p.kindText);
// štítky o místě v pořadí: ručně opraveno → varování (památka) → registry (ERÚ, OSM) → popis místa
function placePills(data, { compact = false, labeled = false, open = null } = {}) {
  const out = [], pv = finalPv(data), pl = data.place, b = pl?.building?.rows;
  // labeled: obrysový štítek „<popisek> hodnota“, klik otevře skupinu v O místě
  const lp = (k, val, tip, g, cls = "") => { if (!labeled) return pill(`${k}: ${val}`, tip, cls);
    const w = pill("", tip, "t-out" + (cls ? " " + cls : "")), bt = w.querySelector("button"); bt.append(el("span", "k", k), val);
    if (open) on(bt, "click", () => open(g)); return w; };
  if (data.manual != null && data.manual !== data.sum.hasPv) out.push(pill(`Ručně opraveno: ${data.manual ? "ANO" : "NE"}`, "Člověk v přehledu dávky změnil verdikt modelů.", "t-pozor"));
  const prot = (pl?.protection || []).slice().sort((a, b2) => PROT_ORDER.indexOf(a.kind) - PROT_ORDER.indexOf(b2.kind));
  if (prot.length) out.push(pill(protLabel(prot[0]), `${prot.map((p) => `${protLabel(p)}: ${p.name}`).join("; ")}. Panely mohou potřebovat souhlas památkářů.`, "t-pozor"));
  const nat = (pl?.nature || []).slice().sort((a, b2) => NAT_ORDER.indexOf(a.kind) - NAT_ORDER.indexOf(b2.kind)), nat0 = nat.find((p) => p.kind !== "evl" && p.kind !== "po");
  if (nat0) out.push(pill(natLabel(nat0), `${nat.map((p) => `${p.kindText}: ${p.name}`).join("; ")}. V nejpřísnějších zónách panely posuzuje AOPK.`, "t-pozor"));
  if (data.eru && !data.eru.error) {
    const { here, near } = eruSplit(data), src = `ERÚ – stav k ${tezDate(data.eru.tez)}. Malé FVE (do 50 kW, po 2015) v něm většinou nejsou.`;
    if (here.length) { const plants = here.flatMap((h) => h.plants);
      out.push(lp("ERÚ", labeled ? kwText(plants) : `FVE ${kwText(plants)}`, `${src} Eviduje ${REL_TEXT[here[0].rel]} ${kwText(plants)}.${pv ? "" : " Modely nic nenašly."}`, "Registry", pv ? "" : "t-pozor")); }
    else if (near.length && !compact) out.push(lp("ERÚ", "FVE vedle", `${src} Eviduje elektrárnu na sousední parcele ${near[0].label}.`, "Registry", pv ? "" : "t-pozor"));
  }
  if (data.osm && !data.osm.error) {
    const { here } = osmSplit(data);
    if (here.length && (!compact || !pv)) { const kw = here.map((o) => osmKw(o.tags)).filter(Boolean).reduce((s, x) => s + x, 0);
      out.push(lp("OSM", labeled ? (kw ? `${nf(kw)} kWp` : "zakresleno") : `FVE${kw ? ` ${nf(kw)} kWp` : ""}`, `Zdroj OSM: zakreslili dobrovolníci, nemusí být úplné.${pv ? "" : " Modely nic nenašly."}`, "Registry", pv ? "" : "t-pozor")); }
  }
  if (!compact && data.pv?.kwh) out.push(lp("Výroba", `≈ ${mwh(data.pv.kwh)}/rok`, `Odhad podle PVGIS z ${nf(data.pv.kwp)} kWp. Podrobnosti v O místě.`, "Výroba"));
  if (!compact && b) {
    const use = row(b, "zpusobvyuzitikod")?.value, fl = row(b, "pocetpodlazi")?.raw, area = row(b, "zastavenaplocha")?.raw;
    if (labeled) { const v = [use, fl ? `${fl} podl.` : "", area ? `${nf(area, 0)} m²` : ""].filter(Boolean).join(" · ");
      if (v) out.push(lp("Budova", v, "Podle katastru (RÚIAN).", "Budova")); }
    else {
    if (use) out.push(pill(`${use}${fl ? ` · ${fl} podlaží` : ""}`, "Způsob využití a počet podlaží budovy podle katastru nemovitostí (RÚIAN)."));
    if (area) out.push(pill(`Zastavěno ${nf(area, 0)} m²`, "Zastavěná plocha budovy podle katastru; pro srovnání s odhadem plochy panelů."));
    }
  }
  return out;
}
const placeDigest = (pl) => {
  const b = pl?.building?.rows, p = pl?.parcel;
  const use = row(b, "zpusobvyuzitikod")?.value, fl = row(b, "pocetpodlazi")?.raw;
  const par = p ? `parcela ${p.attrs.druhcislovanikod === 1 ? "st. " : ""}${p.attrs.cisloparcely || p.attrs.kmenovecislo}${p.attrs.vymeraparcely ? `, ${nf(p.attrs.vymeraparcely, 0)} m²` : ""}` : "";
  return [use, fl ? `${fl} podlaží` : "", par].filter(Boolean).join(" · ") || (pl?.errors?.ruian ? "Údaje z katastru se nepodařilo načíst." : "Katastr k adrese nic neuvádí.");
};
// O místě: skupina = rozbalovací řádek se souhrnem; uvnitř minidlaždice (lidské popisky), hlouběji identifikátory a kódy.
// [popisek, úroveň (1 = dlaždice, 3 = identifikátory, 0 = skrýt), jednotka]; neznámá pole jdou mezi identifikátory
const FIELDS = {
  Adresa: { adresa: ["Adresa", 1], ulice: ["Ulice", 1], cislodomovni: ["Číslo domovní", 1], cisloorientacni: ["Číslo orientační", 1], cisloorientacnipismeno: ["Písmeno čísla orientačního", 3],
    psc: ["PSČ", 0], kod: ["Kód adresy", 3], stavebniobjekt: ["Kód budovy", 3], platiod: ["Platí od", 3] },
  Budova: { zpusobvyuzitikod: ["Využití", 1], pocetpodlazi: ["Podlaží", 1], zastavenaplocha: ["Zastavěná plocha", 1, "m²"], podlahovaplocha: ["Podlahová plocha", 1, "m²"],
    dokonceni: ["Dokončeno", 1], pocetbytu: ["Byty", 1], druhkonstrukcekod: ["Konstrukce", 1], zpusobvytapenikod: ["Vytápění", 1], obestavenyprostor: ["Obestavěný prostor", 1, "m³"],
    typstavebnihoobjektukod: ["Typ stavby", 1], castobce: ["Část obce", 1], cisladomovni: ["Čísla domovní", 3], kod: ["Kód stavby", 3], identifikacniparcela: ["Parcela pod budovou (ID)", 3],
    isknbudovaid: ["ID v katastru", 3], momc: ["Městská část (kód)", 3], platiod: ["Platí od", 3] },
  Pozemek: { cisloparcely: ["Parcela", 1], vymeraparcely: ["Výměra", 1, "m²"], druhpozemkukod: ["Druh pozemku", 1], zpusobyvyuzitipozemku: ["Využití pozemku", 1], katastralniuzemi: ["Katastrální území", 1],
    id: ["ID parcely", 3], kmenovecislo: ["Kmenové číslo", 3], poddelenicisla: ["Poddělení čísla", 3], druhcislovanikod: ["Číslování", 3], platiod: ["Platí od", 3] },
};
const UTILITY = ["pripojenivodovodkod", "pripojenikanalizacekod", "pripojeniplynkod", "vybavenivytahemkod"]; // přípojky jedním řádkem
let moreUid = 0;
const parcelNo = (p) => (p ? `${p.attrs.druhcislovanikod === 1 ? "st. " : ""}${p.attrs.cisloparcely || p.attrs.kmenovecislo}` : "");
function placeBody(box, data) {
  box.replaceChildren();
  const pl = data.place || { errors: {} };
  const tile = (label, value, { wide = false, warn = false, note = "" } = {}) => {
    const d = el("div", "ti" + (wide ? " wide" : "") + (warn ? " warn" : "")); d.append(el("span", "tl", label));
    const v = el("b", "tv"); if (value instanceof Node) v.append(value); else v.textContent = value; d.append(v);
    if (note) d.append(el("span", "tn", note)); return d;
  };
  const ids = (pairs) => { if (!pairs.length) return null;
    const det = el("details", "ids"), dl = el("dl"); det.append(el("summary", "", "Identifikátory a kódy"));
    for (const [k, v] of pairs) dl.append(el("dt", "", k), el("dd", "", v)); det.append(dl); return det; };
  const grp = (title, summary, tiles, extra = null, { warn = false } = {}) => {
    const d = el("details", "grp" + (warn ? " warn" : "")); d.dataset.g = title;
    const s = el("summary"); s.append(el("span", "gt", title), el("span", "gs", summary)); d.append(s);
    const body = el("div", "gbody"); if (tiles.length) { const g = el("div", "tiles"); g.append(...tiles); body.append(g); }
    if (extra) body.append(extra); d.append(body); box.append(d); return d;
  };
  const fromRows = (kind, rows) => {
    const map = FIELDS[kind], tiles = [], idp = [], util = [], order = Object.keys(map), rank = (k) => (order.includes(k) ? order.indexOf(k) : order.length);
    for (const r of rows.filter((r) => r.value).sort((a, b2) => rank(a.key) - rank(b2.key))) {
      if (UTILITY.includes(r.key)) { util.push(r.value); continue; }
      const [label, lvl, unit] = map[r.key] || [r.label, 3];
      if (!lvl) continue;
      const value = r.key === "cisloparcely" ? parcelNo(pl.parcel) : unit ? `${r.value} ${unit}` : r.value;
      (lvl === 1 ? tiles : idp).push([label, value]);
    }
    if (util.length) tiles.push(["Přípojky", util.join(", ")]);
    return { tiles: tiles.map(([l, v]) => tile(l, v)), ids: ids(idp) };
  };
  if (pl.errors?.ruian) grp("Katastr", "nedostupný", [tile("Chyba", `RÚIAN je teď nedostupný (${pl.errors.ruian}).`, { wide: true, warn: true })]);
  const b = pl.building?.rows, P = pl.parcel;
  if (pl.address) { const r = fromRows("Adresa", pl.address.rows); grp("Adresa", row(pl.address.rows, "adresa")?.value || data.snap.name, r.tiles, r.ids); }
  if (pl.building) { const r = fromRows("Budova", b);
    grp("Budova", [row(b, "zpusobvyuzitikod")?.value, row(b, "pocetpodlazi")?.raw ? `${row(b, "pocetpodlazi").raw} podlaží` : "", row(b, "zastavenaplocha")?.raw ? `${nf(row(b, "zastavenaplocha").raw, 0)} m²` : ""].filter(Boolean).join(" · "), r.tiles, r.ids); }
  if (P) { const r = fromRows("Pozemek", P.rows);
    grp("Pozemek", [`parcela ${parcelNo(P)}`, P.attrs.vymeraparcely ? `${nf(P.attrs.vymeraparcely, 0)} m²` : "", row(P.rows, "druhpozemkukod")?.value].filter(Boolean).join(" · "), r.tiles, r.ids); }
  // registry: ERÚ a OpenStreetMap
  const regT = [], regIds = [], regSum = [];
  if (data.eru?.error) { regT.push(tile("ERÚ", "registr je teď nedostupný", { warn: true })); regSum.push("ERÚ nedostupný"); }
  else if (data.eru) { const { here, near } = eruSplit(data);
    for (const h of [...here, ...near]) { regT.push(tile(h.rel === "vedle" ? "ERÚ vedle" : "ERÚ", h.plants.map((x) => `${nf(x.kw)} kW${x.year ? ` · od ${x.year}` : ""}`).join(", "), { note: `${REL_TEXT[h.rel]}${h.rel === "vedle" || h.rel === "vyrez" ? ` (parcela ${h.label})` : ""}` }));
      for (const x of h.plants) regIds.push([`Licence ERÚ${x.name ? ` – ${x.name}` : ""}`, String(x.lic)]); }
    if (!here.length && !near.length) regT.push(tile("ERÚ", "bez výrobny"));
    regSum.push(here.length ? `ERÚ ${kwText(here.flatMap((h) => h.plants))}` : near.length ? "ERÚ vedle" : "ERÚ ne"); }
  if (data.osm?.error) { regT.push(tile("OpenStreetMap", "nedostupné", { warn: true })); regSum.push("OSM nedostupné"); }
  else if (data.osm) { const { here, near } = osmSplit(data);
    const grouped = (list) => [...list.reduce((m, o) => m.set(osmText(o), [...(m.get(osmText(o)) || []), o]), new Map())];
    for (const [text, os] of grouped(here)) { regT.push(tile("OpenStreetMap", `${os.length > 1 ? `${os.length} objektů · ` : ""}${text}`)); regIds.push(["OSM", os.map((o) => o.id).join(", ")]); }
    for (const [text, os] of grouped(near)) { regT.push(tile("OSM vedle", `${os.length > 1 ? `${os.length} objektů · ` : ""}${text}`)); regIds.push(["OSM vedle", os.map((o) => o.id).join(", ")]); }
    if (!here.length && !near.length) regT.push(tile("OpenStreetMap", "nic nezakresleno"));
    regSum.push(here.length ? `OSM ${here.length} ${cz(here.length, "objekt", "objekty", "objektů")}` : "OSM ne"); }
  if (regT.length) grp("Registry", regSum.join(" · "), regT, ids(regIds));
  // odhad výroby: lidské popisky jako u katastru, měsíce jako sloupečky
  const pv = data.pv;
  if (pv?.kwh) {
    const tiles = [tile("Roční výroba", `≈ ${mwh(pv.kwh)}`), tile("Výkon", `${nf(pv.kwp)} kWp`, { note: { eru: "z registru ERÚ", osm: "z OpenStreetMap", plocha: "z plochy panelů na snímku" }[pv.source] }),
      tile("Na 1 kWp", `${nf(pv.kwhKwp, 0)} kWh za rok`)];
    if (pv.range) tiles.push(tile("Podle sklonu a orientace", `${mwh(pv.range.min)} – ${mwh(pv.range.max)}`, { note: `${pv.range.minRoof} až ${pv.range.maxRoof}` }));
    if (pv.sd) tiles.push(tile("Kolísání mezi roky", `± ${mwh(pv.sd)}`));
    if (pv.months) { const max = Math.max(...pv.months), bars = el("span", "bars");
      pv.months.forEach((v, i) => { const c = el("span", "bar1"); c.title = `${MONTHS[i]} ${mwh(v)}`; const f = el("i"); f.style.height = `${Math.round((v / max) * 100)}%`; c.append(f, el("small", "", MONTHS[i][0].toUpperCase())); bars.append(c); });
      tiles.push(tile("Po měsících", bars, { wide: true })); }
    grp("Výroba", `≈ ${mwh(pv.kwh)}/rok`, tiles, ids([["Předpoklad", `střecha ${pv.params.angle}° k jihu, ztráty ${pv.params.loss} %`], ["Mřížka PVGIS", tezDate(pv.date)]]));
  } else if (pv?.error) grp("Výroba", "nedostupná", [tile("Chyba", `PVGIS: ${pv.error}`, { wide: true, warn: true })]);
  // ochrana: jen když místo nějakou má (nebo když zdroj neodpověděl)
  const prot = (pl.protection || []).slice().sort((a, b2) => PROT_ORDER.indexOf(a.kind) - PROT_ORDER.indexOf(b2.kind));
  const nat = (pl.nature || []).slice().sort((a, b2) => NAT_ORDER.indexOf(a.kind) - NAT_ORDER.indexOf(b2.kind));
  const link = (text, url, label) => { const s = el("span", "", text); if (url) { const a = el("a", "", label); a.href = url; a.target = "_blank"; a.rel = "noopener"; s.append(" ", a); } return s; };
  const pt = [...prot.map((p) => tile(protLabel(p), link(p.name, p.url, "katalog"), { warn: true })), ...nat.map((p) => tile(p.kindText, link(p.name, p.url, "AOPK"), { warn: p.kind !== "evl" && p.kind !== "po" }))];
  if (pl.errors?.npu) pt.push(tile("Památky", `NPÚ je teď nedostupný (${pl.errors.npu}).`, { warn: true }));
  if (pl.errors?.priroda) pt.push(tile("Příroda", `index ochrany přírody je nedostupný (${pl.errors.priroda}).`, { warn: true }));
  if (pt.length) grp("Ochrana", [...prot.map(protLabel), ...natureMain(pl.nature).map(natLabel)].join(" · ") || "zdroj nedostupný", pt, null, { warn: true });
  // zdroje jedním řádkem na konci
  const src = ["katastr RÚIAN © ČÚZK", data.eru?.tez ? `ERÚ – stav k ${tezDate(data.eru.tez)}, malé FVE (do 50 kW, po 2015) v registru většinou nejsou` : "",
    data.osm?.date ? `OpenStreetMap © přispěvatelé, ODbL, stav k ${tezDate(data.osm.date)}` : "", pv?.kwh ? "PVGIS © Evropská komise, JRC" : "", "památky NPÚ", "příroda AOPK ČR"].filter(Boolean);
  box.append(el("p", "src-line", `Zdroje: ${src.join(" · ")}`));
}
// záložky karty výsledku (WAI-ARIA tabs, ruční přepínání: šipky, Home/End)
function cardTabs(out) {
  const tabs = [...out.querySelectorAll(".rtabs [role=tab]")]; if (tabs[0].dataset.ready) return;
  const id = `ct${++moreUid}`;
  tabs.forEach((t) => { const p = out.querySelector(`.rpanel[data-p="${t.dataset.p}"]`); t.id = `${id}t${t.dataset.p}`; p.id = `${id}p${t.dataset.p}`;
    t.setAttribute("aria-controls", p.id); p.setAttribute("aria-labelledby", t.id); t.dataset.ready = "1"; });
  const sel = (t, focus) => { tabs.forEach((b) => { const onb = b === t; b.setAttribute("aria-selected", String(onb)); b.tabIndex = onb ? 0 : -1;
    out.querySelector(`#${b.getAttribute("aria-controls")}`).hidden = !onb; }); if (focus) t.focus(); };
  tabs.forEach((b, i) => { on(b, "click", () => sel(b));
    on(b, "keydown", (e) => { const n = tabs.length, j = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (j != null) { e.preventDefault(); sel(tabs[j], true); } }); });
}
// tři oblasti vedle sebe: odpověď, počet míst a plocha; barva tečky = barva panelů té oblasti na snímku
function zoneTiles(box, data) {
  box.replaceChildren();
  const cnt = ZONES.map(([k]) => data.zones?.[k]).filter((z) => z?.sum.hasPv).map((z) => z.sum.count);
  const same = new Set(cnt).size <= 1, countOn = data.zones?.budova?.sum.hasPv ? "budova" : data.primary; // stejné počty → jen jednou
  for (let [k, name] of ZONES) {
    const z = data.zones?.[k], t = el("div", "zone" + (z ? (z.sum.hasPv ? " ano" : " ne") : " na") + (k === data.primary ? " main" : ""));
    const dot = el("i"); dot.style.background = ZONE_PANEL[k];
    name = zoneName(k, name, data); const h = el("b"); h.append(dot);
    if (/^Okolí /.test(name)) h.append(el("span", "zfull", name), el("span", "zshort", "Okolí")); else h.append(name);
    const v = el("span", "zv", z ? (z.sum.hasPv ? "ANO" : "NE") : "–");
    const d = el("span", "zd", !z ? "obrys nenalezen" : z.sum.hasPv && (!same || k === countOn) ? `${z.sum.count} ${cz(z.sum.count, "místo", "místa", "míst")}` : "");
    t.title = !z ? `${name}: obrys nenalezen` : `${z.label ? `${name} – ${z.label}` : name} · shoda ${z.sum.agree}/${z.sum.total}`;
    t.append(h, v, d); box.append(t);
  }
}
// štítky oblastí v barvě hranice na snímku: ANO = plný, NE = jen obrys, obrys nenalezen = přerušovaný
function zonePills(data) {
  return ZONES.map(([k, name]) => {
    const z = data.zones?.[k]; name = zoneName(k, name, data);
    const text = `${name} ${z ? (z.sum.hasPv ? `ANO ${z.sum.count}` : "NE") : "–"}`;
    const tip = !z ? `${name}: obrys nenalezen`
      : `${z.label ? `${name} – ${z.label}` : name}: ${z.sum.hasPv ? `${z.sum.count} ${cz(z.sum.count, "místo", "místa", "míst")}${z.sum.areaM2 ? `, ≈ ${num(Math.max(5, Math.round(z.sum.areaM2 / 5) * 5))} m²` : ""}` : "bez panelů"}, shoda ${z.sum.agree}/${z.sum.total}`;
    const w = pill(text, tip, `zpill ${z ? (z.sum.hasPv ? "on" : "off") : "na"}`), b = w.querySelector("button");
    b.style.setProperty("--zc", ZONE_LINE[k]);
    return w;
  });
}
// plocha, kterou model označil (maska nebo obdélníky), v m²; zaokrouhleno na 5 m²
const modelArea = (p, data) => { const g = data.snap.gsd; if (!g) return null;
  const px = p.areaPx != null ? p.areaPx : unionArea(p.installations) * data.W * data.H;
  return Math.max(5, Math.round((px * g * g) / 5) * 5); };
// klik na štítek místa: záložka O místě a rozbalená skupina
function openPlace(out, g) {
  out.querySelector('.rtabs [data-p="mis"]').click();
  const d = out.querySelector(`.place details.grp[data-g="${g}"]`); if (d) { d.open = true; d.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
}
function renderOutcome(card, data) {
  const { result, snap, url, sum } = data;
  const out = card.querySelector(".outcome"); out.hidden = false;
  const pv = finalPv(data);
  const v = out.querySelector(".verdict"); v.className = "verdict " + (pv ? "ano" : "ne"); v.replaceChildren();
  const ic = el("span", "big"); ic.innerHTML = pv ? ICON_SUN : ICON_HOUSE;
  v.append(ic, el("b", "", pv ? "Panely ANO" : "Panely NE"));
  const tg = out.querySelector(".tags.res"); tg.replaceChildren();
  cardTabs(out);
  const zt = out.querySelector(".zones"), same = data.zones && zonesSame(data);
  if (zt) { zt.replaceChildren(); if (data.zones && !same) zoneTiles(zt, data); }
  if (same) { // shoda oblastí: místo tří dlaždic jeden tlumený řádek pod verdiktem
    const ACC = { budova: "budovu", parcela: "pozemek", okoli: "okolí" }; // 4. pád: „stejně pro budovu, pozemek i okolí“
    const names = ZONES.filter(([k]) => data.zones[k]).map(([k]) => ACC[k]);
    const txt = names.length > 1 ? `Stejně pro ${names.slice(0, -1).join(", ")} i ${names.at(-1)}` : `Kontrolována jen oblast: ${names[0] || "okolí"}`;
    const w = el("span", "vcol"); w.append(v.querySelector("b"), el("span", "vsub", txt)); v.append(w);
  }
  const r1 = el("div", "trow r1"), r2 = el("div", "trow r2");
  if (same && sum.hasPv) r1.append(tag(`${sum.count} ${cz(sum.count, "místo", "místa", "míst")}`, "t-res"));
  if (sum.hasPv && sum.areaM2) r1.append(tag(`≈ ${num(Math.max(5, Math.round(sum.areaM2 / 5) * 5))} m² panelů`, "t-res"));
  r1.append(tag(`jistota ${pct(sum)}`, sum.level === "vysoká" ? "t-res" : "lvl " + lvlClass(sum.level), confText(sum)));
  if (snap.ambiguous) r1.append(tag("Ověřte adresu", "t-pozor", "Adresa není jednoznačná – ověřte místo."));
  if (snap.zones && !snap.zones.parcela && !snap.zones.budova) r1.append(tag("Jen okolí", "t-pozor", "Katastr nic nenašel, kontrolováno jen okolí."));
  r2.append(...placePills(data, { labeled: true, open: (g) => openPlace(out, g) }));
  tg.append(r1); if (r2.childElementCount) tg.append(r2);
  // detail „O místě“: sbaleně jednořádkové shrnutí, po rozkliknutí vše z katastru, registrů a památkové ochrany
  placeBody(out.querySelector(".place .pbody"), data);
  const img = out.querySelector("img"); img.src = url;
  if (data.W && data.H) out.querySelector(".imgwrap").style.setProperty("--ar", (data.W / data.H).toFixed(3));
  const fig = out.querySelector(".imgwrap"); fig.classList.add("zoomable"); fig.title = "Zvětšit snímek";
  fig.onclick = () => openZoom(data, `${snap.name} · ${finalPv(data) ? "ANO" : "NE"} · jistota ${pct(data.sum)}`);
  const shown = new Set(["final"]);
  const redraw = drawOverlay(out.querySelector("svg"), img, data, shown);
  legendFor(out.querySelector(".legend"), data);
  // podrobnosti: odkud je snímek a co řekl každý model (přepínač ho ukáže na snímku)
  const src = out.querySelector(".src"); src.replaceChildren();
  const srcName = (snap.source || "").split(/[,(]/)[0].trim();
  if (data.savedAt) src.append(tag(`Uloženo ${fmtDate(data.savedAt)}`, "", "Výsledek z uložené kontroly. Znovu stáhnout: vypněte vpravo nahoře „Použít uložené“."));
  out.querySelector(".snote").textContent = snap.note || "";
  const ul = out.querySelector(".mods"); ul.replaceChildren();
  for (const p of result.per_model || []) {
    const li = el("li"); const lab = el("label", "sw-row"); const cb = el("input"); cb.type = "checkbox"; cb.disabled = !!p.error;
    on(cb, "change", () => { cb.checked ? shown.add(p.id) : shown.delete(p.id); li.classList.toggle("on", cb.checked); redraw(); });
    const dot = el("i", "sw"); dot.style.background = p.color;
    const name = el("span", "mname", p.short || (p.label || p.id).split(" – ")[0]); name.title = p.label || p.id;
    const pa = p.count > 0 ? modelArea(p, data) : null;
    const ans = p.error ? tag("Chyba", "t-chyba", p.error) : tag(p.count > 0 ? `ANO${pa ? ` · ≈ ${num(pa)} m²` : ""}` : "NE", p.count > 0 ? "t-ano" : "");
    lab.append(cb, el("span", "knob"), dot, name); li.append(lab, ans); ul.append(li);
  }
  on(out.querySelector(".again"), "click", () => { $("viewOne").scrollIntoView({ behavior: "smooth" }); addr.value = ""; chosen = null; addr.focus(); });
}

function newCard(title, subtitle) {
  const card = $("tplResult").content.firstElementChild.cloneNode(true);
  card.querySelector(".title").textContent = title;
  card.querySelector(".subtitle").textContent = subtitle;
  on(card.querySelector(".chead"), "click", () => { if (card !== $("results").firstElementChild) card.classList.toggle("open"); });
  $("results").prepend(card); $("empty").hidden = true; $("clear").hidden = $("results").children.length < 2;
  return card;
}
function setBadge(card, cls, text) { const b = card.querySelector(".badge"); b.className = "badge " + cls; b.textContent = text; }

// tempo průběhu jedné adresy (ms): nejkratší doba kroku / modelu na obrazovce a podržení snímku před výsledkem
const STEP_MIN_MS = 400, END_HOLD_MS = 600;
const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
async function startCheck(job) {
  const card = newCard(job.query, new Date().toLocaleTimeString("cs-CZ", { hour: "2-digit", minute: "2-digit" }));
  setBadge(card, "bezi", "Probíhá");
  const tStart = performance.now();
  const keys = ["geocode", "outline", "image", "fix", "detect"];
  const step = makeSteps(card.querySelector(".steps"), keys, { n: getSettings().modelIds.length });
  const live = makeLive(card.querySelector(".live"));
  let current = keys[0];
  // průběh se ukazuje z fronty: každý hotový krok a každý model zůstane vidět aspoň STEP_MIN_MS, ať se dá přečíst
  const vq = []; let pumping = null;
  const pump = async () => { while (vq.length) { const [fn, ms] = vq.shift(); fn(); if (ms) await sleepMs(ms); } };
  const later = (fn, ms) => { vq.push([fn, ms]); if (!pumping) pumping = pump().finally(() => { pumping = null; }); };
  const drain = async () => { while (pumping) await pumping; };
  const onStep = (k, s, d) => later(() => {
    if (k === "geocode" && s === "done") card.querySelector(".title").textContent = d.name;
    if (s === "run" || s === "wait") current = k;
    step(k, s, d); live(k, s, d);
  }, k === "model" || s === "done" || s === "skip" ? STEP_MIN_MS : 0);
  try {
    const data = await runCheck(job, onStep);
    await drain(); await sleepMs(END_HOLD_MS);
    setBadge(card, finalPv(data) ? "ano" : "ne", finalPv(data) ? "Panely ANO" : "Panely NE");
    renderOutcome(card, data);
    card.querySelector(".progress").hidden = true; // hotovo – průběh už nepotřebujeme, zůstane shrnutí
    card.querySelector(".subtitle").title = `Hotovo za ${secs(performance.now() - tStart)}`;
  } catch (e) {
    await drain();
    step(current, "fail"); setBadge(card, "chyba", "Chyba");
    const msg = el("p", "formmsg err", (e?.message || String(e)) + " ");
    if (job.kind === "addr") { const b = el("button", "link", "Zkusit znovu"); b.type = "button"; on(b, "click", () => { card.remove(); startCheck(job); }); msg.append(b); }
    card.append(msg);
  }
}

on($("addrForm"), "submit", async (e) => {
  e.preventDefault();
  const q = addr.value.trim(), msg = $("addrMsg");
  showSugg([]);
  if (!q) { msg.textContent = "Zadejte adresu."; addr.focus(); return; }
  const job = { kind: "addr", query: q, magicKey: chosen?.text === q ? chosen.magicKey : undefined };
  if (!job.magicKey) { // nevybral z našeptávače: když je víc možností, zeptáme se
    try {
      const all = await suggest(q), items = all.filter((s) => /\d/.test(s.text)); // jen konkrétní adresy s číslem domu
      const exact = all.find((s) => s.text.toLowerCase() === q.toLowerCase());
      if (!/\d/.test(q) && items.length) { // bez čísla domu nevíme, který dům
        const box = el("div", "choices");
        msg.replaceChildren(el("b", "", "Kterou adresu?"), box);
        for (const s of items) { const b = el("button", "choice", s.text.replace(/,\s*\d{3}\s?\d{2}\s/, ", ")); b.type = "button"; b.title = s.text; on(b, "click", () => { addr.value = s.text; chosen = s; msg.textContent = ""; $("addrForm").requestSubmit(); }); box.append(b); }
        addr.focus(); return;
      }
      if (exact) job.magicKey = exact.magicKey; // s číslem domu jinak rozhodne geokodér (nejednoznačnost pak ukážeme u výsledku)
    } catch { /* bez našeptávače to zkusíme rovnou */ }
  }
  msg.textContent = "";
  startCheck(job);
  addr.value = ""; chosen = null;
  $("results").firstElementChild?.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
on($("clear"), "click", () => { $("results").replaceChildren(); $("empty").hidden = false; $("clear").hidden = true; });


// ======================================================================
// REŽIM 2: seznam adres z Excelu
// ======================================================================
const show = (id) => ["bUpload", "bPreview", "bRun", "bReview"].forEach((k) => { $(k).hidden = k !== id; });
let table = null, how = null, batch = [], stopFlag = false, batchFile = "";
const avgSecs = () => (modelsWarm ? 6 : 8); // hrubý odhad na adresu před prvním měřením

async function loadTable(file) {
  $("bErr").textContent = "";
  try {
    table = await readTable(file);
    if (!table.rows.length) throw new Error("V souboru jsme nenašli žádné řádky s adresou.");
    batchFile = file.name || "seznam";
    how = guessAddress(table.headers, table.rows);
    const sel = $("bCol"); sel.replaceChildren();
    if (how.kind === "parts") { const o = el("option", "", how.cols.filter((i) => i >= 0).map((i) => table.headers[i]).join(" + ")); o.value = "parts"; sel.append(o); }
    table.headers.forEach((h, i) => { const o = el("option", "", h); o.value = String(i); sel.append(o); });
    sel.value = how.kind === "parts" ? "parts" : String(how.col);
    sel.closest("label").hidden = table.headers.length === 1; // jediný sloupec = adresa, není se na co ptát
    previewTable(); show("bPreview");
  } catch (e) { $("bErr").textContent = e?.message || String(e); }
}
function previewTable() {
  const n = table.rows.length;
  $("bTitle").replaceChildren(el("span", "", batchFile + " "), tag(`${n} ${cz(n, "adresa", "adresy", "adres")}`));
  const ul = $("bSample"); ul.replaceChildren();
  const shown = n > 12 ? 11 : n;
  for (const r of table.rows.slice(0, shown)) ul.append(el("li", "", addressOf(r, how) || "(prázdné)"));
  if (n > shown) ul.append(el("li", "more", `+${n - shown}`));
  $("bEst").textContent = `Potrvá ${approx(n * avgSecs() * 1000)}`; $("bEst").title = "Odhad doby kontroly";
  $("bStart").textContent = `Zkontrolovat ${n} ${cz(n, "adresu", "adresy", "adres")}`;
}
on($("bCol"), "change", () => { const v = $("bCol").value; how = v === "parts" ? guessAddress(table.headers, table.rows) : { kind: "col", col: +v }; previewTable(); });
on($("bPick"), "click", () => $("bFile").click());
on($("bFile"), "change", (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) loadTable(f); });
const bDrop = $("bDrop");
["dragenter", "dragover"].forEach((t) => on(bDrop, t, (e) => { e.preventDefault(); bDrop.classList.add("over"); }));
["dragleave", "drop"].forEach((t) => on(bDrop, t, (e) => { e.preventDefault(); bDrop.classList.remove("over"); }));
on(bDrop, "drop", (e) => { const f = e.dataTransfer.files[0]; if (f) loadTable(f); });
on($("bBack"), "click", () => show("bUpload"));
on($("bNew"), "click", () => { batch = []; show("bUpload"); });

const ROW_STATE = { wait: "", load: "", ready: "", run: "Kontroluje se", ok: "ANO", no: "NE", err: "Chyba" };
function rowState(it, s) { it.state = s; it.li.className = "btile " + s; it.li.querySelector(".st").textContent = ROW_STATE[s]; }
// dlaždice dávky: snímek se ukáže hned po stažení, nálezy modelů průběžně, nakonec verdikt
function batchTile(it) {
  const li = el("li"), fig = el("figure", "imgwrap live"); fig.hidden = true;
  const svg = document.createElementNS(SVGNS, "svg"); svg.setAttribute("class", "overlay"); svg.setAttribute("preserveAspectRatio", "none");
  fig.append(el("canvas"), svg, el("span", "lstate tag"));
  const name = el("p", "bt", it.query || "(prázdný řádek)"); name.title = it.query || "";
  const ph = el("div", "ph"); ph.append(fig); // čtverec; snímek uvnitř v poměru stran, aby obrys seděl
  li.append(ph, name, el("span", "st tag"));
  it.li = li; it.live = makeLive(fig); it.name = name;
  return li;
}

on($("bStart"), "click", async () => {
  batch = table.rows.map((row, i) => ({ i, row, query: addressOf(row, how).trim() }));
  const list = $("bList"); list.replaceChildren();
  for (const it of batch) { list.append(batchTile(it)); rowState(it, "wait"); }
  show("bRun"); stopFlag = false;
  const n = batch.length, t0 = performance.now(); let done = 0;
  const progress = () => {
    $("bCount").textContent = `${done} / ${n}`;
    $("bBar").style.width = `${Math.round((done / n) * 100)}%`;
    const per = done ? (performance.now() - t0) / done : avgSecs() * 1000;
    $("bEta").textContent = done < n ? `zbývá ${approx(per * (n - done))}` : "";
  };
  progress();
  // snímky dalších adres se stahují souběžně (čekání na servery ČÚZK je delší než práce modelů); modely běží po jedné adrese
  // průběh stahování přímo v dlaždici: stav kroku v pilulce, surový → srovnaný snímek s prolnutím
  const tileStep = (t) => (k, s, d = {}) => {
    t.live(k, s, d);
    if (k === "geocode" && s === "done" && d.name) t.name.textContent = d.name;
  };
  const snapOf = (it) => (it.query ? getSnap(it.query, { onStep: tileStep(it) }) : Promise.reject(new Error("Prázdná adresa.")));
  const ahead = new Map(); // index → slib snímku
  const prefetch = (k) => {
    for (let j = k; j < Math.min(n, k + 1 + BATCH_AHEAD); j++) if (!ahead.has(j)) {
      const t = batch[j]; t.busy0 = net.busy; const p = snapOf(t); ahead.set(j, p);
      if (t.state === "wait") rowState(t, "load");
      p.then(async (snap) => { // stažený snímek hned do dlaždice
        if (t.state === "load") rowState(t, "ready");
        t.name.textContent = snap.name; t.live("preview", "img", { img: await createImageBitmap(snap.blob), roi: snap.roi });
      }).catch(() => {});
    }
  };
  const again = [];
  // přetížení serveru: hláška v panelu průběhu (všechny dotazy na ten server teď čekají)
  const onPause = (e) => { const s = Math.ceil(e.detail.ms / 1000); if (s >= 2) $("bNow").append(el("p", "hint", `Server ${e.detail.host} žádá o zpomalení – čekáme ${s} s.`)); };
  net.events.addEventListener("pause", onPause);
  // jedna adresa; false = selhala na přetížení serveru a stojí za to ji zkusit znovu
  const checkItem = async (it, onStep, snapP) => {
    const b0 = it.busy0 ?? net.busy;
    try {
      it.data = await runCheck({ kind: "addr", query: it.query }, onStep, snapP);
      if (it.data.manual != null && it.data.manual !== it.data.sum.hasPv) it.override = it.data.manual; // dřív ručně přepnuto
      it.error = null; rowState(it, it.data.sum.hasPv ? "ok" : "no"); return true;
    } catch (e) {
      if (net.busy > b0) return false;
      it.error = e?.message || String(e); rowState(it, "err"); return true;
    }
  };
  for (let k = 0; k < n && !stopFlag; k++) {
    const it = batch[k];
    prefetch(k);
    rowState(it, "run");
    it.li.scrollIntoView({ block: "nearest" });
    const now = $("bNow"); now.replaceChildren(el("b", "", it.query)); const st = el("span", "", "Stahujeme snímek…"); now.append(document.createElement("br"), st);
    const onStep = (key, s, d = {}) => {
      if (key !== "preview") it.live(key, s, d); // snímek už dlaždice má z předstahování
      if (key === "preview" && d.name) now.querySelector("b").textContent = d.name;
      if (key === "detect" && s === "run") st.textContent = `Hledáme panely…${d.n ? ` ${d.i}/${d.n}` : ""}${d.first ? " (poprvé asi minutu)" : ""}`;
      else if (key === "detect" && s === "wait") st.textContent = "Čeká ve frontě";
    };
    const cur = { p: ahead.get(k) }; ahead.delete(k);
    if (await checkItem(it, onStep, cur.p)) { done++; progress(); }
    else { again.push(it); rowState(it, "wait"); it.li.querySelector(".st").textContent = "Znovu na konci"; }
  }
  ahead.clear();
  // adresy, které selhaly na přetížení serveru (429/503/vypršení): po pauze ještě jednou, po jedné
  if (again.length && !stopFlag) {
    $("bNow").replaceChildren(el("b", "", `Servery ČÚZK jsou přetížené – ${again.length} ${cz(again.length, "adresu", "adresy", "adres")} zkusíme za ${Math.round(NET.RETRY_AFTER_MAX_MS / 1000)} s znovu.`));
    await new Promise((res) => setTimeout(res, NET.RETRY_AFTER_MAX_MS));
    for (const it of again) {
      if (stopFlag) break;
      rowState(it, "run"); it.busy0 = Infinity; // podruhé už chybu nechat
      $("bNow").replaceChildren(el("b", "", it.query), document.createElement("br"), el("span", "", "Druhý pokus…"));
      await checkItem(it, () => {}, undefined); done++; progress();
    }
  }
  net.events.removeEventListener("pause", onPause);
  $("bNow").replaceChildren();
  showReview();
});
on($("bStop"), "click", () => { stopFlag = true; $("bStop").textContent = "Zastavuji…"; });

// nejistota: chyba > nejednoznačná adresa > nízká shoda modelů
const certainty = (it) => (it.error ? -1 : it.data ? it.data.sum.share - (it.data.snap.ambiguous ? 1 : 0) : 2);
const verdictOf = (it) => (it.override != null ? it.override : it.data ? it.data.sum.hasPv : null);

function showReview() {
  bFilter = "all";
  const items = batch.filter((it) => it.data || it.error).sort((a, b) => certainty(a) - certainty(b) || a.i - b.i);
  const grid = $("bGrid"); grid.replaceChildren();
  for (const it of items) grid.append(reviewCard(it));
  summaryChips(); show("bReview"); $("bReview").scrollIntoView({ behavior: "smooth" });
}
// souhrn dávky; každý štítek je zároveň filtr přehledu (klik = jen tyto adresy, znovu = vše)
const eruHere = (it) => !!(it.data?.eru && !it.data.eru.error && eruSplit(it.data).here.length);
const FILTERS = {
  all: [() => true, ""],
  ano: [(it) => verdictOf(it) === true, "ano"],
  ne: [(it) => verdictOf(it) === false, ""],
  nejiste: [(it) => it.data && (it.data.sum.level !== "vysoká" || it.data.snap.ambiguous), "pozor", "Modely se neshodly nebo adresa není jistá."],
  rozpor: [(it) => eruHere(it) && verdictOf(it) === false, "pozor", "ERÚ eviduje FVE, modely nic nenašly."],
  pamatka: [(it) => !!it.data?.place?.protection?.length, "pozor", "Kulturní památka, památková rezervace nebo zóna (NPÚ)."],
  priroda: [(it) => !!it.data?.place?.nature?.some((p) => p.kind !== "evl" && p.kind !== "po"), "pozor", "Národní park, CHKO nebo přírodní rezervace či památka (AOPK)."],
  chyby: [(it) => !!it.error, "chyba"],
  zmeneno: [(it) => it.override != null, "akce", "Verdikt jste ručně změnili."],
};
let bFilter = "all";
function applyFilter() { for (const it of batch) if (it.card) it.card.hidden = !FILTERS[bFilter][0](it); }
function summaryChips() {
  const done = batch.filter((it) => it.data || it.error);
  const c = $("bSummary"); c.replaceChildren();
  const label = { all: `Vše ${done.length}`, ano: "ANO", ne: "NE", nejiste: "Nejisté", rozpor: "Rozpor s ERÚ", pamatka: "Památka", priroda: "Příroda", chyby: "Chyby", zmeneno: "Změněno" };
  const seg = el("div", "seg"), rest = el("div", "kcheck");
  for (const [k, [f, cls, tip]] of Object.entries(FILTERS)) {
    const n = done.filter(f).length, main = ["all", "ano", "ne"].includes(k);
    if (!n && !main) continue;
    const b = el("button", main ? "" : cls, k === "all" ? label.all : `${label[k]} ${n}`); b.type = "button";
    b.setAttribute("aria-pressed", String(bFilter === k)); if (tip) b.title = tip;
    on(b, "click", () => { bFilter = bFilter === k ? "all" : k; summaryChips(); applyFilter(); });
    (main ? seg : rest).append(b);
  }
  c.append(seg);
  if (rest.children.length) { rest.prepend(el("span", "klabel", "Ke kontrole:")); c.append(rest); }
  $("bDockInfo").textContent = String(done.filter((it) => it.override != null).length);
}
// údaje v kartě dávky: budova a registry (výroba, snímek a ochrana jsou v CSV, ve zvětšení a v upozorněních)
function reviewFacts(dl, it) {
  const d = it.data, b = d.place?.building?.rows, add = (k, v, tip = "", cls = "") => { if (!v) return; const dd = el("dd", cls, v); dd.title = tip || v; dl.append(el("dt", "", k), dd); };
  add("Budova", [row(b, "zpusobvyuzitikod")?.value, row(b, "pocetpodlazi")?.raw ? `${row(b, "pocetpodlazi").raw} podl.` : "", row(b, "zastavenaplocha")?.raw ? `${nf(row(b, "zastavenaplocha").raw, 0)} m²` : ""].filter(Boolean).join(" · "));
  const reg = [];
  if (d.eru?.error) reg.push("ERÚ nedostupný"); else if (d.eru) { const { here, near } = eruSplit(d); reg.push(here.length ? `ERÚ ${kwText(here.flatMap((h) => h.plants))}` : near.length ? "ERÚ vedle" : "ERÚ ne"); }
  if (d.osm?.error) reg.push("OSM nedostupné"); else if (d.osm) { const n = osmSplit(d).here.length; reg.push(n ? `OSM ${n} ${cz(n, "objekt", "objekty", "objektů")}` : "OSM ne"); }
  add("Registry", reg.join(" · "), "", eruHere(it) && verdictOf(it) === false ? "warn" : "");
}
// oblasti se neshodnou (jedna ANO, jiná NE) → štítky oblastí v kartě mají smysl
// oblasti se shodují = stejná odpověď i stejný počet míst → stačí jeden výsledek a jedna hranice (pozemku)
const zonesSame = (data) => { const zs = ZONES.map(([k]) => data.zones?.[k]).filter(Boolean);
  return new Set(zs.map((z) => z.sum.hasPv)).size <= 1 && new Set(zs.map((z) => (z.sum.hasPv ? z.sum.count : 0))).size <= 1; };
const zonesDisagree = (data) => new Set(ZONES.map(([k]) => data.zones?.[k]?.sum.hasPv).filter((v) => v != null)).size > 1;
function reviewCard(it) {
  const card = $("tplReview").content.firstElementChild.cloneNode(true); it.card = card;
  card.querySelector(".rtitle").textContent = it.query || "(prázdný řádek)"; card.querySelector(".rtitle").title = it.query || "";
  const tg = card.querySelector(".toggle"), note = card.querySelector(".rnote");
  if (it.error) {
    card.classList.add("err");
    const th = card.querySelector(".thumb"); th.replaceChildren(el("span", "noimg", "Bez snímku")); th.disabled = true;
    note.append(tag("Chyba", "t-chyba", it.error), el("span", "hint", it.error.split(/\.\s/)[0].replace(/\.$/, "")));
  } else {
    const { snap, sum, url } = it.data;
    const fold = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const same = fold(it.query).split(/[^a-z0-9]+/).filter(Boolean).every((w) => fold(snap.name).includes(w)); // nalezená adresa ukazuje jen když se liší
    if (!same) card.querySelector(".raddr").textContent = snap.name;
    card.querySelector(".raddr").title = snap.name + (snap.roiLabel ? ` · ${snap.roiLabel}` : "");
    if (sum.level !== "vysoká") { const cf = card.querySelector(".rconf"); cf.className = "rconf lvl " + lvlClass(sum.level); cf.textContent = `Nejisté ${pct(sum)}`; cf.title = confText(sum); }
    if (snap.sheet) { const ds = sheetDates(snap); card.querySelector(".rdate").textContent = `ČÚZK ${monthYear(snap.sheet.date)}`; card.querySelector(".rdate").title = `Snímkováno ${ds.map(fmtDate).join(", ")}`; }
    if (sum.level !== "vysoká" || snap.ambiguous) card.classList.add("unsure");
    if (snap.ambiguous) note.append(tag("Ověřte adresu", "t-pozor", "Adresa není jednoznačná – ověřte místo."));
    if (eruHere(it) && verdictOf(it) === false) note.append(tag("Rozpor s ERÚ", "t-pozor", "ERÚ eviduje FVE, modely nic nenašly."));
    const pl = it.data.place, prot = [...(pl?.protection || []).map((p) => `${protLabel(p)} ${p.name}`), ...natureMain(pl?.nature).map(natLabel)];
    if (prot.length) note.append(tag(prot[0], "t-pozor", prot.join(" · ")));
    if (sheetDates(snap).length > 1) note.append(tag("Snímky z více dní", "t-pozor", "Na švu snímků mohou být budovy posunuté."));
    if (it.data.zones && zonesDisagree(it.data)) note.append(...zonePills(it.data)); // jen když se oblasti neshodnou
    reviewFacts(card.querySelector(".rfacts"), it);
    { const d = placeDigest(it.data.place); if (it.data.place) card.querySelector(".raddr").title += ` · ${d}`; }
    const img = card.querySelector("img"); img.src = url; drawOverlay(card.querySelector("svg"), img, it.data);
    on(card.querySelector(".thumb"), "click", () => zoom(it));
  }
  const paint = () => {
    const v = verdictOf(it);
    tg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(v != null && (b.dataset.v === "1") === v)));
    const fl = card.querySelector(".flag"); if (fl) fl.textContent = it.override != null ? "Změněno" : "";
  };
  tg.querySelectorAll("button").forEach((b) => on(b, "click", () => {
    const v = b.dataset.v === "1";
    it.override = it.data && v === it.data.sum.hasPv ? null : v; // návrat k automatickému = bez změny
    paint(); summaryChips(); applyFilter();
    if (it.data?.snap.key && storeOn()) saveOverride(it.data.snap.key, it.override).catch((e) => console.warn("ruční přepnutí se neuložilo:", e));
  }));
  paint();
  return card;
}
function zoom(it) { openZoom(it.data, `${it.data.snap.name} · ${verdictOf(it) ? "ANO" : "NE"} · jistota ${pct(it.data.sum)}`); }
// zvětšený snímek: kolečko / dva prsty přibližují k místu kurzoru, tažení posouvá, dvojklik přepíná 1× ↔ 3×
const ZOOM_MAX = 8, ZOOM_STEP = 1.5;
const zoomView = { s: 1, x: 0, y: 0 };
function zoomApply() { const f = $("zoom").querySelector(".zstage figure"); f.style.transform = `translate(${zoomView.x}px, ${zoomView.y}px) scale(${zoomView.s})`; }
function zoomTo(s, cx, cy) { // cx, cy = bod ve scéně, který zůstane na místě
  const stage = $("zoom").querySelector(".zstage"), r = stage.getBoundingClientRect();
  s = Math.min(ZOOM_MAX, Math.max(1, s));
  const px = cx ?? r.width / 2, py = cy ?? r.height / 2, k = s / zoomView.s;
  zoomView.x = px - (px - zoomView.x) * k; zoomView.y = py - (py - zoomView.y) * k; zoomView.s = s;
  if (s === 1) { zoomView.x = 0; zoomView.y = 0; }
  zoomApply();
}
function openZoom(data, caption) {
  const d = $("zoom"), img = d.querySelector("img");
  img.src = data.url; drawOverlay(d.querySelector("svg"), img, data);
  d.querySelector(".zcap").textContent = caption;
  Object.assign(zoomView, { s: 1, x: 0, y: 0 }); zoomApply();
  d.showModal();
}
{
  const d = $("zoom"), stage = d.querySelector(".zstage"), pts = new Map(); let last = null;
  const local = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  on(stage, "wheel", (e) => { e.preventDefault(); const [x, y] = local(e); zoomTo(zoomView.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), x, y); }, { passive: false });
  on(stage, "dblclick", (e) => { const [x, y] = local(e); zoomTo(zoomView.s > 1 ? 1 : 3, x, y); });
  on(stage, "pointerdown", (e) => { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, local(e)); last = null; });
  on(stage, "pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId), cur = local(e); pts.set(e.pointerId, cur);
    if (pts.size === 2) { // dva prsty: vzdálenost = přiblížení, střed = bod
      const [a, b] = [...pts.values()], dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (last) zoomTo(zoomView.s * dist / last, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      last = dist;
    } else if (zoomView.s > 1) { zoomView.x += cur[0] - prev[0]; zoomView.y += cur[1] - prev[1]; zoomApply(); }
  });
  const up = (e) => { pts.delete(e.pointerId); last = null; };
  on(stage, "pointerup", up); on(stage, "pointercancel", up);
  on(d.querySelector(".zplus"), "click", () => zoomTo(zoomView.s * ZOOM_STEP));
  on(d.querySelector(".zminus"), "click", () => zoomTo(zoomView.s / ZOOM_STEP));
  on(d.querySelector(".zfit"), "click", () => zoomTo(1));
}

// export: vše, co o místě víme – všechny atributy RÚIAN (sjednocené sloupce přes celou dávku), registry, ochrana, odhad výroby
const PLACE_PARTS = [["address", "RÚIAN adresa"], ["building", "RÚIAN budova"], ["parcel", "RÚIAN pozemek"]];
on($("bCsv"), "click", () => {
  const cols = PLACE_PARTS.map(([part]) => { const seen = new Map();
    for (const it of batch) for (const r of it.data?.place?.[part]?.rows || []) if (!seen.has(r.key)) seen.set(r.key, r.label);
    return [...seen]; });
  const head = [...table.headers, "Nalezená adresa", "Fotovoltaika", "Kdo rozhodl", "Odhad aplikace", "Jistota", "Shoda kontrol", "Počet míst s panely", "Plocha panelů (m2)", "Hlavní oblast", "Snímek", "Datum snímku", "Mapové listy", "Poznámka kontroly",
    ...ZONES.flatMap(([, name]) => [`${name}: panely`, `${name}: míst`, `${name}: plocha (m2)`, `${name}: shoda kontrol`, `${name}: vymezení`]),
    "Registr ERÚ na pozemku (kW)", "Registr ERÚ vedle (kW)", "Registr ERÚ shoda", "Registr ERÚ výrobny",
    "OSM počet", "OSM výkon (kWp)", "OSM tagy", "OSM ID",
    "Památková ochrana", "Památka druh", "Památka název", "Ochrana přírody", "Příroda druh", "Příroda název",
    "Odhad výroby (kWh/rok)", "Odhad výkonu (kWp)", "Zdroj výkonu", "Měrná výroba (kWh/kWp)", "Výroba nejhorší střecha (kWh/rok)", "Výroba nejlepší střecha (kWh/rok)", "Meziroční odchylka (kWh)", "Výroba po měsících (kWh, led–pro)",
    ...PLACE_PARTS.flatMap(([, title], k) => cols[k].map(([, label]) => `${title}: ${label}`))];
  const rows = batch.map((it) => {
    const d = it.data, v = verdictOf(it), ok = (x) => x && !x.error;
    const eru = ok(d?.eru) ? eruSplit(d) : null, osm = ok(d?.osm) ? osmSplit(d).here : null, prot = d?.place?.protection;
    return [...it.row,
      d?.snap.name || "", v == null ? "" : v ? "ANO" : "NE", it.override != null ? "ručně" : d ? "aplikace" : "",
      d ? (d.sum.hasPv ? "ANO" : "NE") : "", d ? pct(d.sum) : "", d ? `${d.sum.agree}/${d.sum.total}` : "",
      d ? d.sum.count : "", d ? (d.sum.areaM2 ? Math.round(d.sum.areaM2) : 0) : "", d ? (ZONES.find(([k]) => k === d.primary) || [, ""])[1] : "",
      d?.snap.source || "", d?.snap.sheet ? sheetDates(d.snap).map((ms) => new Date(ms).toISOString().slice(0, 10)).join("; ") : "", d?.snap.sheets?.length ? d.snap.sheets.map((s) => s.name).join("; ") : d?.snap.sheet?.name || "", it.error || (d?.snap.ambiguous ? "adresa nejednoznačná" : "") || (it.data || it.error ? "" : "nezkontrolováno"),
      ...ZONES.flatMap(([k]) => { const z = d?.zones?.[k]; return z ? [z.sum.hasPv ? "ANO" : "NE", z.sum.count, z.sum.areaM2 ? Math.round(z.sum.areaM2) : 0, `${z.sum.agree}/${z.sum.total}`, z.label || ""] : ["", "", "", "", d ? "obrys nenalezen" : ""]; }),
      eru?.here.length ? kwText(eru.here.flatMap((h) => h.plants)) : "", eru?.near.length ? kwText(eru.near.flatMap((h) => h.plants)) : "",
      eru ? [...new Set(d.eru.hits.map((h) => REL_TEXT[h.rel]))].join("; ") : d?.eru?.error || "",
      eru ? d.eru.hits.flatMap((h) => h.plants.map(plantText)).join("; ") : "",
      osm ? osm.length : d?.osm?.error || "", osm ? osm.map((o) => osmKw(o.tags)).filter(Boolean).reduce((s, x) => s + x, 0) || "" : "",
      osm ? osm.map((o) => Object.entries(o.tags).map(([k, x]) => `${k}=${x}`).join(" ")).join(" | ") : "", osm ? osm.map((o) => o.id).join(" ") : "",
      prot ? (prot.length ? "ANO" : "NE") : d?.place?.errors?.npu || "", prot ? prot.map(protLabel).join("; ") : "", prot ? prot.map((p) => p.name).join("; ") : "",
      d?.place?.nature ? (d.place.nature.length ? "ANO" : "NE") : d?.place?.errors?.priroda || "", (d?.place?.nature || []).map((p) => p.kindText).join("; "), (d?.place?.nature || []).map((p) => p.name).join("; "),
      d?.pv?.kwh || "", d?.pv?.kwp || "", d?.pv ? { eru: "ERÚ", osm: "OSM", plocha: "plocha panelů" }[d.pv.source] || "" : "", d?.pv?.kwhKwp || "",
      d?.pv?.range?.min || "", d?.pv?.range?.max || "", d?.pv?.sd || "", d?.pv?.months ? d.pv.months.join(";") : "",
      ...PLACE_PARTS.flatMap(([part], k) => { const rs = d?.place?.[part]?.rows || []; return cols[k].map(([key]) => rs.find((r) => r.key === key)?.csv ?? ""); })];
  });
  const blob = new Blob([toCsv(head, rows)], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = batchFile.replace(/\.[^.]+$/, "") + " – kontrola FVE.csv"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

// ---------- záložky ----------
function tab(which) {
  const one = which === "one";
  $("tabOne").setAttribute("aria-selected", String(one)); $("tabMany").setAttribute("aria-selected", String(!one));
  $("viewOne").hidden = !one; $("viewMany").hidden = one; LS.set("egd_tab", which);
}
on($("tabOne"), "click", () => tab("one"));
on($("tabMany"), "click", () => tab("many"));
tab(LS.get("egd_tab", "one") === "many" ? "many" : "one");

// ---------- nastavení pro správce ----------
const registryReady = loadRegistry().then((reg) => {
  const saved = LS.get("egd_modelIds", "");
  const sel = saved ? saved.split(",") : reg.map((m) => m.id);
  const box = $("modelList"); box.replaceChildren();
  for (const m of reg) {
    const l = el("label"), cb = el("input"); cb.type = "checkbox"; cb.value = m.id; cb.checked = sel.includes(m.id);
    on(cb, "change", () => LS.set("egd_modelIds", qa("#modelList input:checked").map((e) => e.value).join(",")));
    const sw = el("i", "sw"); sw.style.background = m.color; l.append(cb, sw, m.label); box.append(l);
  }
}).catch((e) => { $("modelList").textContent = "Registr modelů: " + e.message; });

// ---------- úvodní načítání: modely + našeptávač, pak teprve appka ----------
{
  const sp = $("splash"), MB = (b) => Math.round(b / 1048576), SPLASH_SLOW_MS = 3000; // vysvětlující věta jen u kroku, který běží déle
  sp.querySelectorAll(".d").forEach((d) => { d.hidden = true; });
  const item = (id) => { const li = $(id); return { li, d: li.querySelector(".d"), st: li.querySelector(".tag"), bar: li.querySelector(".bar > div"), dot: li.querySelector(".dot") }; };
  const set = (it, state, text, tagText = "", tagCls = "") => {
    it.li.className = state; it.dot.innerHTML = state === "done" ? ICON_CHECK : state === "fail" ? ICON_X : "";
    if (text != null) it.d.textContent = text;
    if (state === "run" && !it.timer) it.timer = setTimeout(() => { it.slow = true; it.d.hidden = it.li.className !== "run"; }, SPLASH_SLOW_MS);
    it.d.hidden = !(state === "fail" || state === "skip" || (state === "run" && it.slow)); it.st.textContent = tagText; it.st.className = "tag" + (tagCls ? " " + tagCls : "");
  };
  const reveal = () => { sp.hidden = true; root_app().classList.add("ready"); };
  const root_app = () => sp.parentElement;
  on($("spGo"), "click", reveal);
  const models = item("spModels"), sugg = item("spSuggest"), gpuIt = item("spGpu"), dataIt = item("spData");
  if (storeOn()) { $("storeSw").hidden = false; orthoUpdated(); }
  // předpočítaná data dopředu (uložená v prohlížeči), ať jsou u první kontroly hned; výpadek appku nezastaví
  const DATA = [["registr ERÚ", eruIndex], ["OpenStreetMap", osmIndex], ["číselníky katastru", ruianMeta], ["památky NPÚ", npuIndex], ["ochrana přírody", natureIndex], ["mřížka výroby PVGIS", pvGrid], ["mapové listy ortofota", orthoSheets]];
  let dataDone = 0; const dataFail = [];
  const pData = Promise.all(DATA.map(([name, f]) => f().catch((e) => { dataFail.push(name); console.warn("předpočítaná data:", name, e); })
    .finally(() => { dataDone++; dataIt.bar.style.width = `${Math.round((dataDone / DATA.length) * 100)}%`; set(dataIt, "run", null, `${dataDone}/${DATA.length}`, "t-akce"); })))
    .then(() => {
      const st = [...dataStats.values()], mb = st.reduce((s, x) => s + x.bytes, 0) / 1048576, cached = st.length && st.every((x) => x.fromCache);
      if (dataFail.length) set(dataIt, "skip", `Nedostupné: ${dataFail.join(", ")}. Kontrola poběží bez nich.`, "Částečně", "t-pozor");
      else set(dataIt, "done", `${DATA.map(([n]) => n).join(", ")} · ${mb.toLocaleString("cs-CZ", { maximumFractionDigits: 1 })} MB ${cached ? "z paměti prohlížeče" : "staženo a uloženo v prohlížeči"}.`, "");
      return true;
    });
  const pGpu = hasGpu().then((ok) => {
    if (ok) set(gpuIt, "done", "Kontrola poběží na grafické kartě.");
    else set(gpuIt, "skip", "Grafickou kartu prohlížeč nenabízí. Kontrola poběží na procesoru, asi 10× pomaleji.", "Pomalejší", "t-pozor");
    return ok;
  });
  const pModels = registryReady.then(async () => {
    const ids = getSettings().modelIds;
    if (!ids.length) { set(models, "skip", "Žádný model není zapnutý.", "Vypnuto"); return true; }
    if ($("releaseAfter").checked) { set(models, "skip", "Režim šetření paměti: načtou se až při kontrole.", "Později"); return true; }
    await exclusive(() => preload(ids, (i, n, cfg, got, total) => {
      models.bar.style.width = `${Math.round(((i + (total ? got / total : 0)) / n) * 100)}%`;
      if (i < n) set(models, "run", `Model ${i + 1} z ${n}${got ? ` · ${MB(got)}${total ? ` z ${MB(total)}` : ""} MB` : ""}`, `${i}/${n}`, "t-akce");
    }));
    modelsWarm = true;
    set(models, "done", downloadStats.fromNet ? "Staženo a uloženo v prohlížeči, příště to bude rychlé." : "Načteno z paměti prohlížeče.", ""); return true;
  }).catch((e) => { set(models, "fail", e?.message || String(e), "Chyba", "t-chyba"); return false; });
  const pSugg = suggest("Praha").then((x) => { set(sugg, "done", x.length ? "Adresy z registru ČÚZK jsou dostupné." : "Registr adres neodpověděl, zkusíme to při psaní.", x.length ? "" : "Pomalé", x.length ? "" : "t-pozor"); return true; })
    .catch((e) => { set(sugg, "fail", "Registr adres ČÚZK je teď nedostupný.", "Chyba", "t-chyba"); return false; });
  // bez grafické karty počkáme na potvrzení, ať si uživatel varování přečte
  Promise.all([pModels, pSugg, pGpu, pData]).then(([a, b, g]) => { if (a && b && g) reveal(); else { $("spGo").textContent = a && b ? "Pokračovat" : "Pokračovat i tak"; $("spGo").className = "primary"; } });
}

return () => { for (const f of cleanups.splice(0)) f(); };
}
