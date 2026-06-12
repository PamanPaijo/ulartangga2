<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Ular Tangga 3D</title>
<meta name="description" content="Permainan ular tangga 3D untuk anak, hingga 4 pemain. Bisa dimainkan offline!">
<meta name="theme-color" content="#7EC8E3">
<link rel="manifest" href="manifest.json">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style>
@font-face{font-family:'Baloo 2';font-weight:400;font-style:normal;font-display:swap;src:url('fonts/baloo-2-latin-400-normal.woff2') format('woff2')}
@font-face{font-family:'Baloo 2';font-weight:600;font-style:normal;font-display:swap;src:url('fonts/baloo-2-latin-600-normal.woff2') format('woff2')}
@font-face{font-family:'Baloo 2';font-weight:800;font-style:normal;font-display:swap;src:url('fonts/baloo-2-latin-800-normal.woff2') format('woff2')}

:root{
  --langit:#7EC8E3; --langit-muda:#C9ECF8;
  --jeruk:#FF8A3D; --jeruk-tua:#E06A1B;
  --ceri:#FF5D73; --kuning:#FFC93C;
  --biru:#4FA3F7; --ungu:#B07CF7; --hijau:#79B843;
  --tinta:#2B3A4A; --kartu:#FFFFFF;
}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{height:100%;overflow:hidden;font-family:'Baloo 2','Comic Sans MS','Chalkboard SE',system-ui,sans-serif;color:var(--tinta);
  background:linear-gradient(180deg,var(--langit-muda) 0%,var(--langit) 100%);touch-action:none}
#scene{position:fixed;inset:0;display:block}
button{font-family:inherit;border:none;cursor:pointer;user-select:none}
button:focus-visible{outline:4px solid var(--tinta);outline-offset:3px}

/* ===== HUD ===== */
#hud{position:fixed;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:max(10px,env(safe-area-inset-top)) 10px max(12px,env(safe-area-inset-bottom))}
#players{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.chip{pointer-events:auto;display:flex;align-items:center;gap:6px;background:var(--kartu);border-radius:999px;padding:6px 14px 6px 8px;
  box-shadow:0 3px 0 rgba(43,58,74,.18);font-weight:600;font-size:15px;border:3px solid transparent;transition:transform .25s,border-color .25s}
.chip .ava{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:17px;color:#fff}
.chip .kotak{font-size:12px;opacity:.65;display:block;line-height:1}
.chip.aktif{border-color:var(--jeruk);transform:scale(1.1);animation:goyang 1s infinite}
@keyframes goyang{0%,100%{transform:scale(1.1) rotate(-2deg)}50%{transform:scale(1.1) rotate(2deg)}}

#bawah{display:flex;align-items:flex-end;justify-content:center;gap:12px}
#pesan{position:fixed;left:50%;bottom:120px;transform:translateX(-50%) scale(0);background:var(--kartu);padding:10px 22px;border-radius:20px;
  font-weight:800;font-size:clamp(16px,4.5vw,24px);box-shadow:0 5px 0 rgba(43,58,74,.18);transition:transform .3s cubic-bezier(.34,1.56,.64,1);text-align:center;max-width:90vw}
#pesan.tampil{transform:translateX(-50%) scale(1)}
#btnKocok{pointer-events:auto;background:linear-gradient(180deg,var(--jeruk),var(--jeruk-tua));color:#fff;font-weight:800;
  font-size:clamp(20px,5.5vw,28px);padding:16px 38px;border-radius:999px;box-shadow:0 6px 0 #b1500e, 0 10px 18px rgba(0,0,0,.18);transition:transform .1s,box-shadow .1s,opacity .3s}
#btnKocok:active{transform:translateY(5px);box-shadow:0 1px 0 #b1500e}
#btnKocok:disabled{opacity:.45;transform:none}
.btnKecil{pointer-events:auto;width:52px;height:52px;border-radius:50%;background:var(--kartu);font-size:22px;box-shadow:0 4px 0 rgba(43,58,74,.18)}
.btnKecil:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(43,58,74,.18)}

/* ===== Overlay umum ===== */
.layar{position:fixed;inset:0;display:grid;place-items:center;background:rgba(126,200,227,.92);backdrop-filter:blur(4px);z-index:20;padding:16px;overflow:auto}
.layar[hidden]{display:none}
.kartu{background:var(--kartu);border-radius:28px;padding:26px 22px;max-width:480px;width:100%;text-align:center;box-shadow:0 10px 0 rgba(43,58,74,.15)}
h1.judul{font-size:clamp(30px,8vw,44px);font-weight:800;line-height:1.05;color:var(--tinta)}
h1.judul .ular{color:var(--ceri)} h1.judul .tangga{color:var(--hijau)}
.sub{font-weight:600;opacity:.7;margin:6px 0 18px}
.label{font-weight:800;font-size:14px;letter-spacing:.06em;text-transform:uppercase;opacity:.55;margin:14px 0 8px;display:block}
#pilihJumlah{display:flex;gap:10px;justify-content:center}
#pilihJumlah button{width:64px;height:64px;border-radius:20px;font-size:26px;font-weight:800;background:var(--langit-muda);color:var(--tinta);box-shadow:0 4px 0 rgba(43,58,74,.15);transition:transform .15s}
#pilihJumlah button.pilih{background:var(--jeruk);color:#fff;transform:scale(1.12)}
#slotPemain{display:flex;flex-direction:column;gap:8px;margin-top:6px}
.slot{display:flex;align-items:center;gap:10px;background:var(--langit-muda);border-radius:16px;padding:8px 10px}
.slot .ava{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:20px;color:#fff;flex:none}
.slot .nama{font-weight:800;font-size:17px;flex:1;text-align:left}
.slot .jenis{background:#fff;border-radius:999px;padding:7px 14px;font-weight:800;font-size:14px;box-shadow:0 3px 0 rgba(43,58,74,.12)}
.btnBesar{display:inline-block;background:linear-gradient(180deg,var(--hijau),#5E9E33);color:#fff;font-weight:800;font-size:clamp(20px,5vw,26px);
  padding:14px 44px;border-radius:999px;box-shadow:0 6px 0 #43761f;margin-top:20px;transition:transform .1s,box-shadow .1s}
.btnBesar:active{transform:translateY(5px);box-shadow:0 1px 0 #43761f}

/* ===== Menang ===== */
#layarMenang .kartu{background:linear-gradient(180deg,#fff,#FFF6E3)}
#piala{font-size:90px;animation:loncat 1s infinite}
@keyframes loncat{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}
#namaMenang{font-size:clamp(26px,7vw,38px);font-weight:800;margin-top:4px}
.konfeti{position:fixed;top:-50px;font-size:26px;z-index:30;animation:jatuh linear forwards;pointer-events:none}
@keyframes jatuh{to{transform:translateY(110vh) rotate(720deg)}}

#offlineTanda{position:fixed;top:max(10px,env(safe-area-inset-top));left:10px;background:var(--kartu);border-radius:999px;padding:5px 12px;font-weight:800;font-size:12px;box-shadow:0 3px 0 rgba(43,58,74,.15);display:none;z-index:15}

@media (prefers-reduced-motion: reduce){
  .chip.aktif{animation:none}#piala{animation:none}.konfeti{display:none}
}
@media (max-width:480px){
  .chip{font-size:13px;padding:4px 10px 4px 6px}.chip .ava{width:24px;height:24px;font-size:14px}
  #btnKocok{padding:14px 30px}
}
</style>
</head>
<body>
<canvas id="scene"></canvas>
<div id="offlineTanda">📴 Mode Offline</div>

<div id="hud">
  <div id="players"></div>
  <div id="bawah">
    <button class="btnKecil" id="btnSuara" aria-label="Suara">🔊</button>
    <button id="btnKocok">KOCOK! 🎲</button>
    <button class="btnKecil" id="btnUlang" aria-label="Mulai ulang">🔄</button>
  </div>
</div>
<div id="pesan" role="status"></div>

<div class="layar" id="layarMulai">
  <div class="kartu">
    <h1 class="judul"><span class="ular">Ular</span> <span class="tangga">Tangga</span> 3D</h1>
    <p class="sub">Siapa duluan sampai kotak 100? 🏁</p>
    <span class="label">Berapa pemain?</span>
    <div id="pilihJumlah">
      <button data-n="2">2</button><button data-n="3" class="pilih">3</button><button data-n="4">4</button>
    </div>
    <span class="label">Siapa saja yang main?</span>
    <div id="slotPemain"></div>
    <button class="btnBesar" id="btnMulai">Main! 🚀</button>
  </div>
</div>

<div class="layar" id="layarMenang" hidden>
  <div class="kartu">
    <div id="piala">🏆</div>
    <div id="namaMenang"></div>
    <p class="sub">sampai di kotak 100 duluan!</p>
    <button class="btnBesar" id="btnLagi">Main Lagi! 🎉</button>
  </div>
</div>

<script type="importmap">
{ "imports": { "three": "./three.module.js", "three/addons/": "./addons/" } }
</script>
<script type="module" src="game.js"></script>
<script>
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
}
function tandaiOffline(){ document.getElementById('offlineTanda').style.display = navigator.onLine ? 'none' : 'block'; }
window.addEventListener('online', tandaiOffline);
window.addEventListener('offline', tandaiOffline);
tandaiOffline();
</script>
</body>
</html>
