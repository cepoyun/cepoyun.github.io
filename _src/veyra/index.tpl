<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#0b141d"><title>VEYRA • Kırılma Hattı</title>
<meta name="description" content="Dört harita, üç oyun modu. Buz Limanı ve Safran’da botlarla çatış. VEYRA'yı tarayıcında oyna.">
<meta property="og:title" content="VEYRA • Kırılma Hattı">
<meta property="og:description" content="Dört harita, üç oyun modu. Sarp Ada’dan Safran’a uzanan çatışmalara katıl.">
<meta property="og:url" content="https://cepoyun.github.io/veyra/">
<meta property="og:type" content="website"><meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="Cep Oyun">
<meta property="og:image" content="https://cepoyun.github.io/veyra/cover.jpg?v=040"><meta property="og:image:alt" content="Buz Limanı’nda bir VEYRA operatörü">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="VEYRA • Kırılma Hattı">
<meta name="twitter:image" content="https://cepoyun.github.io/veyra/cover.jpg?v=040">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='9' fill='%2308131c'/%3E%3Cpath fill='%23eec384' d='M4 11H17L32 41L47 11H60L37 55H27ZM25 11H39L32 25Z'/%3E%3C/svg%3E">
<style>
/*FONTS*/
*{box-sizing:border-box;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
:root{font-size:clamp(10.5px,min(1.36vw,2.8vh),21px);--hot:#f6c67f;--cold:#97e3ec;--line:#d6ecff40;--l:max(4.8vw,env(safe-area-inset-left));--r:max(4.5vw,env(safe-area-inset-right))}
body{margin:0;color:#f6f6ec;background:#07151c;font:600 1.16rem Barlow,Arial,sans-serif;overflow:hidden;overscroll-behavior:none}
button,input,a{color:inherit;touch-action:manipulation}
button,a{background:none;border:0;font:700 1.31rem BC,Arial,sans-serif;letter-spacing:.04em;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.65em;padding:.05rem;text-decoration:none;transition:transform .14s}
button:active,a:active{transform:scale(.97);filter:brightness(1.23)}
button:focus-visible{outline:2px solid var(--cold)}
svg{width:1.52em;height:1.52em;flex-shrink:0;display:block}
.fill,#view,#hud{position:fixed;inset:0;width:100%;height:100%}
#home{isolation:isolate;background:#04141c}
#cover{width:100%;height:100%;object-fit:cover;object-position:58% 26%;position:absolute;inset:0;z-index:-2}
#home:before{content:'';position:absolute;inset:0;background:linear-gradient(0deg,#00101bf5 0%,#01132076 20%,transparent 45%,transparent 73%,#0311163b),linear-gradient(90deg,#00182565,transparent 61%);z-index:-1}
#embers{position:absolute;inset:0;overflow:hidden;z-index:-1}
#embers i{position:absolute;bottom:-5%;width:1.6px;background:#ffdc90;box-shadow:0 0 6px #fe711f;animation:spark 7s linear infinite;opacity:0}
@keyframes spark{15%,61%{opacity:.8}100%{transform:translate(-14vw,-64vh) rotate(25deg);opacity:0}}
header,footer,#nav{position:absolute;left:var(--l);right:var(--r);display:flex;align-items:center;gap:1rem}
header{top:max(4.6vh,env(safe-area-inset-top));gap:.68rem}footer{bottom:max(5vh,env(safe-area-inset-bottom))}
.push{margin-left:auto}
.glass,.square,.opt,.pick{background:linear-gradient(118deg,#152e3ae5,#04131deb);border:1px solid var(--line);border-radius:3px}
.square{height:max(3.4rem,35px);width:max(3.4rem,35px);font-size:1.17rem;flex-shrink:0}
#rank{text-align:left;gap:.8rem}#rank svg{width:3.3rem;height:3.55rem}#rank strong{font:700 1.28rem BC;letter-spacing:.06em}
#rank small{display:block;font:600 1rem Barlow;color:#d3e2e6}
#rank i{display:block;height:3px;background:#cee3e846;margin:.3rem 0;width:10rem}#rank b{height:100%;display:block;background:var(--hot)}
#logo{position:absolute;left:var(--l);top:40%;width:clamp(165px,min(37.3vw,70vh),730px);transform:translateY(-50%)}
#logo svg{width:100%;height:auto;filter:drop-shadow(0 3px 10px #02111866)}
#logo div{display:flex;gap:1em;align-items:center;letter-spacing:.38em;text-indent:.38em;font:700 1.42rem BC;margin-top:.8rem}
#logo div:before,#logo div:after{content:'';height:2px;background:var(--hot);flex:1}
#nav{bottom:calc(max(5vh,env(safe-area-inset-bottom)) + 6.25rem);gap:1.3rem}
#choose{gap:.7em;text-align:left;letter-spacing:.02em}#choose svg{color:var(--hot);width:2.5rem;height:2.5rem}
#choose strong{font:700 1.64rem BC}
#choose small{display:block;font:600 1.14rem Barlow;letter-spacing:0;color:#d6e5e7;margin-top:.1rem}
#diff{height:3.16rem;padding:0 1.2rem;font-size:1.15rem}
#light{padding:0 .91rem;font-size:1.16rem;width:auto}#light svg{color:#ffbc67}
.main,.btn{font:800 1.86rem BC;letter-spacing:.035em;height:5.1rem;padding:0 2rem;gap:.85em}
.main{background:linear-gradient(105deg,#ff963e,#ff661e);color:#07151c;clip-path:polygon(0 0,100% 0,100% 75%,95% 100%,0 100%);position:relative}
.main:after{content:'';position:absolute;inset:0;opacity:.1;background:repeating-linear-gradient(120deg,transparent 0 5px,#7a3102 5px 7px);mask-image:linear-gradient(90deg,transparent 45%,black)}
.main svg{width:1.18em;height:1.18em}.btn{font:700 1.4rem BC}
#start{width:24.5rem;justify-content:space-between}#region{height:5.1rem;text-align:left;gap:1em;padding:0 1.5rem;min-width:15rem;justify-content:center}
#region small{font:700 1.05rem BC;letter-spacing:.11em;color:var(--cold);display:block}#region b{font:700 1.5rem BC}#region svg{color:var(--cold)}
#drawer,#loading,#result{display:flex;align-items:center;justify-content:center;background:#010e17bf;z-index:4;padding:2.4vh min(5vw,55px)}
#loading{flex-direction:column;gap:1.5rem;background:#05131ee8}#loading i{width:20rem;height:3px;background:#ffffff3d;overflow:hidden}
#loading i:after{content:'';display:block;width:55%;height:100%;background:var(--hot);animation:load 1.1s ease-in-out infinite}
@keyframes load{0%{transform:translateX(-105%)}100%{transform:translateX(190%)}}
.panel{position:relative;width:min(54rem,91vw);max-height:95vh;background:linear-gradient(140deg,#142f3dec,#081720fc 85%);padding:1.4rem 2rem 1.7rem;border:1px solid var(--line);border-top:3px solid var(--hot);overscroll-behavior:contain;overflow:auto;touch-action:pan-y;scrollbar-width:thin;box-shadow:0 2rem 6rem #02081066}
h1,h2,h3,p{margin:0}h1,h2,h3{font-family:BC;letter-spacing:.025em}h2{font-size:2.26rem}h3{font-size:1.45rem}h1{font:800 3.8rem BC;margin:.5rem 0}
p{font:600 1.28rem/1.36 Barlow;letter-spacing:0;color:#d0e2eb}
#heading,.row,.opts,.pick,.actions,.stats{display:flex;align-items:center;gap:.9rem}
#heading,.row{justify-content:space-between}#heading{margin-bottom:1rem}
.flow{display:grid;gap:.65rem}.row{min-height:3.6rem;background:#04131b80;padding:.6rem 1rem}
.opts{gap:.46rem}.opt{min-width:4.5rem;font-size:1.2rem;padding:.6rem .95rem}.opt.on{background:var(--hot);border-color:var(--hot);color:#06151b}
input{width:44%;height:2.4rem;accent-color:var(--hot);touch-action:none}
.pick{width:100%;text-align:left;justify-content:start;gap:1.5rem;padding:.78rem 1.2rem;background:#05151dbd;min-height:5.31rem}
.pick.on{border-color:var(--hot);background:#ff752014}
.pick h3{font-size:1.51rem;margin-bottom:.16rem}.pick p{font-size:1.15rem}.pick small{margin-left:auto;color:var(--hot);white-space:nowrap;font-size:1.18rem}
.pick svg{width:2.4rem;height:2.4rem;color:var(--hot)}
.actions{margin-top:1rem}.actions>*{flex:1;padding:0 .74rem;height:4.45rem;font-size:1.39rem}
.stats{margin:1.4rem 0}.stats div{flex:1;background:#04121d9e;padding:1.05rem .2rem;text-align:center;font:700 1.12rem BC;color:#acd1d6}.stats b{display:block;color:white;font-size:2.22rem}
.hot{color:var(--hot)}.cold{color:var(--cold)}
#code{width:100%;color:var(--cold);background:#05141d;padding:.45rem 1rem;height:4rem;border:1px solid var(--line);font:700 clamp(14px,2.1vw,20px) monospace;-webkit-user-select:text;user-select:text;touch-action:manipulation}
#play,#pad{touch-action:none}#hud,#pad{pointer-events:none}
.ctrl{position:absolute;width:var(--size);height:var(--size);transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;background:#06131c52;border:1.4px solid #ffffff9a;border-radius:50%;color:#fff;box-shadow:0 1px 5px #03111744,inset 0 0 5px #d9f8ff22}
.ctrl svg{width:54%;height:54%;filter:drop-shadow(0px 1px 2px #06131e)}
#c-fire{border-width:2px;background:#07172172}#c-echo{color:var(--cold);background:#04212b8f;border-color:var(--cold)}
#c-pause{border-radius:4px;background:#06141ecd}#knob{width:45%;height:45%;border-radius:50%;border:1px solid white;background:#dae8ecab}
.ctrl.active,.ctrl.mark{background:#ff7226ad!important;border-color:#ffdfaa!important}
.ctrl.busy svg{display:none}.ctrl.busy{background:#061720c9!important}.ctrl span{font:700 calc(var(--size)*.33) BC}
#editor{z-index:6;display:flex;align-items:center;flex-direction:column;background:linear-gradient(#051924e8,#081722c6),repeating-linear-gradient(90deg,#ffffff14 0 1px,transparent 1px 5vw),repeating-linear-gradient(0deg,#ffffff14 0 1px,transparent 1px 5vh);touch-action:none}
#toolbar{z-index:20;display:grid;justify-items:center;gap:.5rem;padding:1rem 1.5rem;background:#07141bec;border:1px solid var(--line);box-shadow:0 2px 30px #0006}
#toolbar .actions{margin:0}#toolbar .actions button{min-width:7rem;font-size:1.12rem;height:3.1rem}
#toolbar .opts button{font-size:1.4rem;min-width:3.4rem}#bartext{font:700 1.28rem BC;color:var(--cold)}
#editor .ctrl:not(#c-pause){pointer-events:auto;cursor:move;touch-action:none}
@media(max-width:660px){#start{width:21rem}header{gap:.39rem}#rank svg{width:2.5rem}#rank i{width:7rem}.btn{padding:0 1.1rem}#light span{display:none}#light{width:34px;padding:0}#region{min-width:13rem;padding:0 .8rem;gap:.6rem}}
@media(orientation:portrait){#cover{object-position:61% center}#home:before{background:linear-gradient(#02151dda 0%,transparent 26%,#03111bfd 90%)}#logo{top:52%;width:66vw}footer{flex-wrap:wrap;gap:.75rem}#start{width:100%;order:3}#gear,#region{flex:1}#nav{bottom:calc(max(5vh,env(safe-area-inset-bottom)) + 12.2rem)}#rank i{width:6rem}#rank{gap:.4rem}#rank svg{width:2rem}#rank strong{font-size:1.05rem}.panel{padding:1.1rem}#heading{margin-bottom:1rem}.pick{padding:1.05rem .7rem;gap:.65rem}.row{flex-wrap:wrap}.stats div{font-size:.9rem}.stats b{font-size:2rem}.opt{padding:.57rem .76rem}header{gap:.28rem}.square{min-width:31px;width:31px}#light{width:31px}}
@media(max-height:335px){#logo{top:36%;width:49vh}#nav{bottom:23vh}footer{bottom:3vh}header{top:3vh}}
/*THEME*/
</style></head><body>
<canvas id="view"></canvas>
<section class="fill" id="home"><img alt="" id="cover" src="cover.jpg?v=040" fetchpriority="high"><div id="embers"></div>
<header><button id="rank" aria-label="Kariyer"><svg viewBox="0 0 50 54"><path d="M25 2L47 14V39L25 52L3 39V14Z" fill="#091c24" stroke="#edc083" stroke-width="2"/><path d="M10 22L25 13L40 22V29L25 20L10 29ZM10 33L25 24L40 33V39L25 31L10 39Z" fill="#edc083"/></svg><span><strong id="lvl"></strong><i><b id="xp"></b></i><small id="points"></small></span></button>
<button class="square push" id="light" aria-label="Aydınlatma"></button><button class="square" id="help" aria-label="Kılavuz" data-i="help"></button><button class="square" id="sound" aria-label="Ses"></button><button class="square" id="full" aria-label="Tam ekran" data-i="full"></button><button class="square" id="settings" aria-label="Ayarlar" data-i="settings"></button></header>
<div id="logo"><svg viewBox="0 0 592 108" aria-label="VEYRA" role="img"><defs><linearGradient id="silver" x2="0" y2="1"><stop stop-color="#fffef8"/><stop offset=".75" stop-color="#e4edf2"/><stop offset="1" stop-color="#bbcdd8"/></linearGradient></defs>
<g fill="url(#silver)" fill-rule="evenodd">
<path d="M0 3H27L60 75 93 3H120L71 105H49Z"/>
<path d="M103 3H120L107 30H90ZM44 3H76L60 37Z" fill="#efbd75"/>
<path d="M134 3H229V23H134ZM134 43H216V63H159V85H229V105H134Z"/>
<path d="M238 3H268L298 44L329 3H358L311 65V105H285V65Z"/>
<path d="M372 3H444Q474 3 474 35Q474 59 453 65L485 105H454L419 60V48H441Q449 48 449 36Q449 24 440 24H372ZM372 44H398V105H372Z"/>
<path d="M480 105L526 3H549L592 105H565L537 35L507 105Z"/><path d="M522 105H552L537 75Z" fill="#efbd75"/>
</g></svg><div>KIRILMA HATTI</div></div>
<div id="nav"><button id="choose"></button><button class="glass" id="diff"></button></div>
<footer><button class="main" id="start">HAREKÂTA BAŞLA <span data-i="aim"></span></button><button class="btn glass" id="gear"><span data-i="rifle"></span>TEÇHİZAT</button><button class="glass push" id="region"><small>HARİTA SEÇ</small><b id="maptitle"></b><span data-i="map"></span></button></footer></section>
<section class="fill" id="play" hidden><canvas id="hud"></canvas><div id="pad" class="fill"></div></section>
<section class="fill" id="editor" hidden><div id="toolbar"><p id="bartext">Düğmeleri sürükle</p><div class="opts"><button id="smaller" class="opt">−</button><button class="opt" id="bigger">+</button><button class="opt" id="dim">◐</button><button class="opt" id="shiftbar">Panel</button></div><div class="actions"><button class="btn glass" id="reset">SIFIRLA</button><button class="btn glass" id="cancel">İPTAL</button><button id="apply" class="main">KAYDET</button></div></div></section>
<div id="loading" hidden class="fill"><h2 id="loadtext"></h2><i></i><p>Saha hazırlanıyor</p></div>
<section id="result" class="fill" hidden><article class="panel" id="summary"></article></section>
<section id="drawer" class="fill" hidden><article class="panel"><div id="heading"><h2 id="title"></h2><button id="close" class="square" data-i="close" aria-label="Kapat"></button></div><div id="content"></div></article></section>
<script src="play.js?v=040"></script><!--LICENSES--></body></html>
