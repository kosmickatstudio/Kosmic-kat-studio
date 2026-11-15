/* KOSMIC KAT — shared glassmorphic chat kit
 * Same look and controls as Video Studio, used by the Image module and Agent Feline:
 *   header (history / title / new chat / delete chat), glass bubbles, glass composer
 *   with a settings button + summary chip, and a slide-up chat-history sheet.
 * Pure presentation + a history sheet: generation logic stays in each module.
 */
(function(){
  "use strict";
  if(window.KosmicChatGlass)return;

  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ic=(d,w=19)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC={
    menu:ic('<path d="M4 7h16M4 12h10M4 17h16"/>'),
    plus:ic('<path d="M12 5v14M5 12h14"/>'),
    trash:ic('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'),
    sliders:ic('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    send:ic('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'),
    spark:ic('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',26),
    chev:ic('<path d="M9 6l6 6-6 6"/>',16)
  };

  function injectCss(){
    if(document.getElementById("kc-css"))return;
    const s=document.createElement("style");s.id="kc-css";
    s.textContent=`
.kc{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;isolation:isolate;border-radius:inherit;color:var(--text,#1e1230);font-size:13px}
.kc *{box-sizing:border-box}
.kc::before{content:"";position:absolute;inset:-25%;z-index:-1;pointer-events:none;filter:blur(36px);
  background:radial-gradient(38% 32% at 14% 12%,rgba(98,64,176,.34),transparent 70%),radial-gradient(34% 30% at 92% 28%,rgba(94,210,225,.28),transparent 70%),radial-gradient(46% 38% at 38% 98%,rgba(196,181,253,.36),transparent 70%)}
.kc-glass{background:var(--glass,rgba(255,255,255,.55));-webkit-backdrop-filter:blur(20px) saturate(1.5);backdrop-filter:blur(20px) saturate(1.5);border:1px solid var(--glass-brd,rgba(61,31,122,.14));box-shadow:0 8px 32px rgba(61,31,122,.10),inset 0 1px 0 rgba(255,255,255,.32)}
.kc-head{display:flex;align-items:center;gap:8px;padding:8px 10px;margin:8px 8px 0;border-radius:20px;flex:0 0 auto;z-index:2}
.kc-htitle{flex:1;min-width:0;padding:0 2px}
.kc-title{font-size:15px;font-weight:800;color:var(--violet,#3d1f7a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kc-subt{font-size:10px;color:var(--texts,#9488ae);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kc-ibtn{width:38px;height:38px;flex:0 0 auto;border-radius:13px;border:1px solid var(--glass-brd,rgba(61,31,122,.14));background:var(--glass,rgba(255,255,255,.55));color:var(--textm,#5a4880);display:grid;place-items:center;cursor:pointer;padding:0}
.kc-ibtn:active{transform:scale(.94)}
.kc-ibtn.sm{width:36px;height:36px;border-radius:12px}
.kc-thread.ig-chat-thread{flex:1!important;height:auto!important;min-height:0!important;max-height:none!important;overflow-y:auto!important;overflow-x:hidden;padding:14px 12px 10px!important;gap:14px!important;background:transparent!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.kc .ig-bubble-user{background:linear-gradient(135deg,rgba(98,64,176,.96),rgba(61,31,122,.96))!important;color:#fff!important;border-radius:20px 20px 6px 20px!important;box-shadow:0 10px 26px rgba(61,31,122,.30)!important;border:0!important;animation:kcIn .28s ease both;overflow-wrap:anywhere}
.kc .ig-bubble-assistant,.kc .ig-bubble-loading{background:var(--glass,rgba(255,255,255,.55))!important;-webkit-backdrop-filter:blur(18px) saturate(1.4)!important;backdrop-filter:blur(18px) saturate(1.4)!important;border:1px solid var(--glass-brd,rgba(61,31,122,.14))!important;border-radius:20px 20px 20px 6px!important;box-shadow:0 8px 28px rgba(61,31,122,.10),inset 0 1px 0 rgba(255,255,255,.3)!important;animation:kcIn .28s ease both;overflow-wrap:anywhere}
.kc .ig-bubble-assistant img{max-width:100%;height:auto}
@keyframes kcIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.kc-empty{margin:auto;text-align:center;padding:18px 10px;max-width:420px}
.kc-orb{width:64px;height:64px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:28px;background:linear-gradient(135deg,#6240b0,#5ed2e1);box-shadow:0 12px 34px rgba(98,64,176,.4)}
.kc-etitle{font-size:16px;font-weight:800;color:var(--violet,#3d1f7a)}
.kc-esub{font-size:12px;color:var(--texts,#9488ae);line-height:1.5;margin:6px 0 14px}
.kc-ideas{display:flex;flex-direction:column;gap:8px}
.kc-idea{text-align:left;border:1px solid var(--glass-brd,rgba(61,31,122,.14));background:var(--glass,rgba(255,255,255,.55));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:var(--textm,#5a4880);border-radius:14px;padding:10px 12px;font-size:12px;line-height:1.4;cursor:pointer;font-family:inherit}
.kc-attach{margin:0 10px 6px;border-radius:14px;padding:6px 12px;font-size:11px;color:var(--textm,#5a4880);align-items:center;gap:8px}
.kc-composer-wrap.ig-chat-inputbar{flex:0 0 auto;display:flex;padding:6px 8px calc(8px + env(safe-area-inset-bottom,0px))!important;z-index:2}
.kc-composer{flex:1;min-width:0;border-radius:26px;padding:10px 10px 8px}
.kc-ta{display:block;width:100%;border:0!important;outline:0;background:transparent!important;box-shadow:none!important;resize:none;font:inherit;font-size:14px;line-height:1.45;color:var(--text,#1e1230);max-height:140px;min-height:30px;padding:4px 8px;overflow-y:auto}
.kc-ta::placeholder{color:var(--texts,#9488ae)}
.kc-crow{display:flex;align-items:center;gap:6px;margin-top:6px}
.kc-summary{flex:1;min-width:0;text-align:left;border:0;background:rgba(98,64,176,.12);color:var(--textm,#5a4880);border-radius:99px;padding:9px 13px;font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;font-family:inherit}
.kc-tbtn{width:36px;height:36px;flex:0 0 auto;border-radius:50%;border:0;background:rgba(98,64,176,.10);color:var(--textm,#5a4880);display:grid;place-items:center;cursor:pointer;padding:0}
.kc-tbtn.recording{background:var(--red,#d93a52);color:#fff}
.kc-send{width:44px;height:44px;flex:0 0 auto;border-radius:50%;border:0;background:linear-gradient(135deg,#6240b0,#5ed2e1);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 8px 22px rgba(98,64,176,.4);padding:0}
.kc-send:disabled{opacity:.5;cursor:not-allowed;box-shadow:none}
.kc-hint{font-size:9.5px;color:var(--texts,#9488ae);padding:4px 8px 0;display:flex;justify-content:space-between;gap:8px}
#igGalleryView.kc-gal{flex:1;min-height:0;overflow-y:auto}
#igGalleryView.kc-gal>div:last-child{max-height:none!important}
/* settings shutter = the module's existing bottom sheet, restyled to match */
html .ig-settings-sheet.kc-sheet{background:var(--glass-solid,rgba(252,250,255,.96))!important;-webkit-backdrop-filter:blur(26px) saturate(1.6)!important;backdrop-filter:blur(26px) saturate(1.6)!important;border:1px solid var(--glass-brd,rgba(61,31,122,.14))!important;border-bottom:0!important;border-radius:26px 26px 0 0!important;box-shadow:0 -12px 48px rgba(61,31,122,.22)!important}
html .ig-settings-backdrop{background:rgba(15,8,32,.38)!important;-webkit-backdrop-filter:blur(3px)!important;backdrop-filter:blur(3px)!important}
.kc-sheet .ig-sheet-handle{background:var(--lav2,#d8ccf5)!important;box-shadow:none!important;opacity:1!important;height:5px!important;width:42px!important;border-radius:99px!important}
.kc-sheet .ig-sheet-header{background:transparent!important;border-bottom:0!important}
.kc-sheet .ig-sheet-header>div{font-family:inherit!important;font-weight:800!important;font-size:15px!important}
.kc-sheet .ig-icon-btn{border-radius:12px!important}
.kc-tools{margin-top:14px;border-top:1px solid var(--glass-brd,rgba(61,31,122,.12));padding-top:12px}
/* settings shutter controls (same look as Video Studio's shutter) */
.ks-body{padding:4px 14px 18px}
.ks-lab{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:800;color:var(--textm,#5a4880);margin-bottom:6px;text-transform:uppercase;letter-spacing:.04em}
.ks-lab small{font-weight:600;text-transform:none;letter-spacing:0;color:var(--texts,#9488ae)}
.ks-lab b{color:var(--violet,#3d1f7a);font-size:13px;text-transform:none;letter-spacing:0}
.ks-hint{font-size:10.5px;color:var(--texts,#9488ae);line-height:1.4;margin:2px 0 8px}
.ks-hint:empty{display:none}
.ks-card{background:var(--glass,rgba(255,255,255,.55));border:1px solid var(--glass-brd,rgba(61,31,122,.1));border-radius:16px;padding:12px;margin-bottom:10px}
.ks-warn{font-size:11px;line-height:1.4;color:var(--gold,#9a6b00);background:var(--gold-p,rgba(212,160,23,.14));border-radius:10px;padding:8px 10px;margin-bottom:8px}
.ks-seg{display:flex;background:rgba(98,64,176,.10);border-radius:13px;padding:3px;margin-bottom:6px;overflow-x:auto;scrollbar-width:none;gap:2px}.ks-seg::-webkit-scrollbar{display:none}
.ks-seg button{flex:1 0 auto;border:0;background:transparent;color:var(--textm,#5a4880);padding:9px 14px;border-radius:10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit}
.ks-seg button.on{background:var(--surface,#fff);color:var(--violet,#3d1f7a);box-shadow:0 1px 8px rgba(61,31,122,.14)}
.ks-rail{position:relative;display:flex;gap:10px;overflow-x:auto;padding:8px 8px 14px;margin:-2px -8px 0;scrollbar-width:none;isolation:isolate;-webkit-overflow-scrolling:touch}.ks-rail::-webkit-scrollbar{display:none}
.ks-card .ks-rail{margin:0 -6px}
.ks-mcard{flex:0 0 auto;min-width:118px;max-width:190px;text-align:left;border:1px solid var(--glass-brd,rgba(61,31,122,.12));background:var(--glass,rgba(255,255,255,.55));color:var(--text,#1e1230);border-radius:15px;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;gap:5px;font-family:inherit}
.ks-mcard b{font-size:12.5px;line-height:1.25}.ks-mcard small{font-size:9.5px;color:var(--texts,#9488ae);line-height:1.3}
.ks-mcard.on{background:var(--glass-solid,#fcfaff)!important}
.ks-chips{display:flex;flex-wrap:wrap;gap:8px;padding:3px;isolation:isolate}
.ks-chip{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--glass-brd,rgba(61,31,122,.14));background:rgba(98,64,176,.08);color:var(--textm,#5a4880);border-radius:999px;padding:7px 13px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}
.ks-chip.on{background:linear-gradient(135deg,#6240b0,#3d1f7a);color:#fff;border-color:transparent}
.ks-ratio{display:inline-block;border:1.6px solid currentColor;border-radius:3px;opacity:.85;flex:0 0 auto}
.ks-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.ks-btn{flex:1 1 auto;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--glass-brd,rgba(61,31,122,.14));background:rgba(98,64,176,.10);color:var(--textm,#5a4880);border-radius:11px;padding:9px 11px;font-size:11.5px;font-weight:700;cursor:pointer;font-family:inherit}
.ks-btn.sm{flex:0 0 auto;padding:7px 13px}
.ks-btn.ghost{background:transparent}
.ks-btn:disabled{opacity:.45;cursor:not-allowed}
.ks-ta,.ks-sel{width:100%;border:1px solid var(--glass-brd,rgba(61,31,122,.12));background:rgba(98,64,176,.06);color:var(--text,#1e1230);border-radius:12px;padding:10px 12px;font:inherit;font-size:13px;line-height:1.45;outline:0}
.ks-ta{resize:vertical}.ks-ta:focus,.ks-sel:focus{border-color:var(--vm,#6240b0)}
.ks-thumb{width:56px;height:56px;border-radius:12px;background:rgba(98,64,176,.14);color:var(--violet,#3d1f7a);display:flex;align-items:center;justify-content:center;overflow:hidden;flex:0 0 auto;cursor:pointer}
.ks-thumb img{width:100%;height:100%;object-fit:cover}
.ks-range{-webkit-appearance:none!important;appearance:none!important;width:100%;height:34px!important;margin:0!important;padding:0;background:transparent!important;outline:0;--ksf:0%;touch-action:pan-y}
.ks-range::-webkit-slider-runnable-track{height:8px;border-radius:99px;border:0!important;background:linear-gradient(90deg,#6240b0 0,#5ed2e1 var(--ksf),rgba(98,64,176,.18) var(--ksf))!important}
.ks-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:26px;height:26px;margin-top:-9px;border-radius:50%;background:#fff!important;border:3px solid #6240b0!important;box-shadow:0 2px 10px rgba(98,64,176,.5)!important}
.ks-range::-moz-range-track{height:8px;border-radius:99px;background:rgba(98,64,176,.18)}
.ks-range::-moz-range-progress{height:8px;border-radius:99px;background:linear-gradient(90deg,#6240b0,#5ed2e1)}
.ks-range::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#fff;border:3px solid #6240b0}
/* glassmorphic shutter + rainbow slider with kitten thumb + cost calculator (shared by Image, Agent Feline and the other sheets) */
html .ig-settings-sheet.kc-sheet{background:radial-gradient(60% 34% at 12% 0%,rgba(255,154,213,.30),transparent 70%),radial-gradient(55% 34% at 95% 6%,rgba(94,210,225,.28),transparent 70%),radial-gradient(70% 40% at 50% 100%,rgba(138,108,255,.22),transparent 70%),linear-gradient(160deg,color-mix(in srgb,var(--glass-solid,#fcfaff) 58%,transparent),color-mix(in srgb,var(--glass-solid,#fcfaff) 34%,transparent))!important;-webkit-backdrop-filter:blur(34px) saturate(1.9) brightness(1.04)!important;backdrop-filter:blur(34px) saturate(1.9) brightness(1.04)!important;border:1px solid rgba(255,255,255,.55)!important;border-bottom:0!important;box-shadow:0 -18px 60px rgba(61,31,122,.28),inset 0 1.5px 0 rgba(255,255,255,.7),inset 0 0 40px rgba(255,255,255,.12)!important}
.kc-sheet .ig-sheet-handle{background:linear-gradient(90deg,#ff9ad5,#8a6cff,#5ed2e1)!important;box-shadow:0 0 10px rgba(138,108,255,.5)!important}
.kc-sheet .ks-card,.kc-sheet .ks-pick{background:color-mix(in srgb,var(--glass-solid,#fcfaff) 38%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);border:1px solid rgba(255,255,255,.5);box-shadow:0 6px 22px rgba(61,31,122,.10),inset 0 1px 0 rgba(255,255,255,.6)}
.kc-sheet .ks-mcard{background:color-mix(in srgb,var(--glass-solid,#fcfaff) 42%,transparent);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);border:1px solid rgba(255,255,255,.55);box-shadow:0 4px 16px rgba(61,31,122,.10),inset 0 1px 0 rgba(255,255,255,.6)}
.kc-sheet .ks-chip{background:color-mix(in srgb,var(--glass-solid,#fcfaff) 40%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-color:rgba(255,255,255,.55)}
.kc-sheet .ks-chip.on{background:linear-gradient(135deg,rgba(98,64,176,.92),rgba(61,31,122,.92))}
.kc-sheet .ks-seg{background:color-mix(in srgb,var(--glass-solid,#fcfaff) 30%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.45)}
.kc-sheet .ks-seg button.on{background:color-mix(in srgb,var(--glass-solid,#fcfaff) 85%,transparent)}
.kc-sheet .ks-btn{background:color-mix(in srgb,var(--glass-solid,#fcfaff) 40%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-color:rgba(255,255,255,.55)}
.ks-pick{display:flex;align-items:center;gap:10px;border-radius:14px;padding:9px 12px;cursor:pointer;margin:3px}
.ks-pick .ks-pt{flex:1;min-width:0}.ks-pick .ks-pt b{display:block;font-size:12.5px;color:var(--text,#1e1230)}.ks-pick .ks-pt small{display:block;font-size:10.5px;color:var(--textm,#5a4880)}
.ks-pick .model-badge{flex:0 0 auto;border-radius:8px;overflow:hidden;display:grid;place-items:center}.ks-pick .model-badge img{width:78%;height:78%;object-fit:contain}
.ks-range{height:44px!important}
.ks-range::-webkit-slider-runnable-track{height:10px!important;background:linear-gradient(90deg,transparent var(--ksf),var(--lav2,#d8ccf5) var(--ksf)),linear-gradient(90deg,#ff4fb8,#ffb347,#f5f545,#4dff9e,#4fd8ff,#6a7cff,#c04fff)!important;box-shadow:inset 0 1px 2px rgba(61,31,122,.25),0 0 14px rgba(106,124,255,.25)}
.ks-range::-webkit-slider-thumb{width:46px!important;height:42px!important;margin-top:-16px!important;border:0!important;border-radius:0!important;background:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2044%2040'%3E%3Cdefs%3E%3ClinearGradient%20id='g'%20x1='0'%20y1='0'%20x2='1'%20y2='1'%3E%3Cstop%20offset='0'%20stop-color='%23ff9ad5'/%3E%3Cstop%20offset='1'%20stop-color='%238a6cff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d='M5%2017%20L8%202%20L20%2010%20Z'%20fill='url(%23g)'/%3E%3Cpath%20d='M39%2017%20L36%202%20L24%2010%20Z'%20fill='url(%23g)'/%3E%3Cpath%20d='M8.5%208%20L10%2014%20L15%2011%20Z'%20fill='%23ffd1ea'/%3E%3Cpath%20d='M35.5%208%20L34%2014%20L29%2011%20Z'%20fill='%23ffd1ea'/%3E%3Cellipse%20cx='22'%20cy='24'%20rx='17'%20ry='14'%20fill='%23fff'%20stroke='url(%23g)'%20stroke-width='2.4'/%3E%3Cellipse%20cx='15.5'%20cy='23'%20rx='2.6'%20ry='3.4'%20fill='%233d1f7a'/%3E%3Cellipse%20cx='28.5'%20cy='23'%20rx='2.6'%20ry='3.4'%20fill='%233d1f7a'/%3E%3Ccircle%20cx='16.3'%20cy='21.8'%20r='1'%20fill='%23fff'/%3E%3Ccircle%20cx='29.3'%20cy='21.8'%20r='1'%20fill='%23fff'/%3E%3Cpath%20d='M20%2028%20L24%2028%20L22%2030.4%20Z'%20fill='%23ff6fb5'/%3E%3Cpath%20d='M22%2030.4%20Q20%2033.5%2017.5%2032.2%20M22%2030.4%20Q24%2033.5%2026.5%2032.2'%20fill='none'%20stroke='%233d1f7a'%20stroke-width='1.4'%20stroke-linecap='round'/%3E%3Cpath%20d='M10%2027%20L3%2025.5%20M10%2029.5%20L3%2030.5%20M34%2027%20L41%2025.5%20M34%2029.5%20L41%2030.5'%20stroke='%238a6cff'%20stroke-width='1.2'%20stroke-linecap='round'/%3E%3C/svg%3E") center/contain no-repeat!important;box-shadow:none!important;filter:drop-shadow(0 4px 6px rgba(98,64,176,.5));transition:transform .15s ease}
.ks-range:active::-webkit-slider-thumb{transform:scale(1.14) rotate(-7deg)}
.ks-range::-moz-range-track{height:10px!important;background:var(--lav2,#d8ccf5)!important}
.ks-range::-moz-range-progress{height:10px!important;background:linear-gradient(90deg,#ff4fb8,#ffb347,#f5f545,#4dff9e,#4fd8ff,#6a7cff,#c04fff)!important}
.ks-range::-moz-range-thumb{width:46px!important;height:42px!important;border:0!important;border-radius:0!important;background:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2044%2040'%3E%3Cdefs%3E%3ClinearGradient%20id='g'%20x1='0'%20y1='0'%20x2='1'%20y2='1'%3E%3Cstop%20offset='0'%20stop-color='%23ff9ad5'/%3E%3Cstop%20offset='1'%20stop-color='%238a6cff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d='M5%2017%20L8%202%20L20%2010%20Z'%20fill='url(%23g)'/%3E%3Cpath%20d='M39%2017%20L36%202%20L24%2010%20Z'%20fill='url(%23g)'/%3E%3Cpath%20d='M8.5%208%20L10%2014%20L15%2011%20Z'%20fill='%23ffd1ea'/%3E%3Cpath%20d='M35.5%208%20L34%2014%20L29%2011%20Z'%20fill='%23ffd1ea'/%3E%3Cellipse%20cx='22'%20cy='24'%20rx='17'%20ry='14'%20fill='%23fff'%20stroke='url(%23g)'%20stroke-width='2.4'/%3E%3Cellipse%20cx='15.5'%20cy='23'%20rx='2.6'%20ry='3.4'%20fill='%233d1f7a'/%3E%3Cellipse%20cx='28.5'%20cy='23'%20rx='2.6'%20ry='3.4'%20fill='%233d1f7a'/%3E%3Ccircle%20cx='16.3'%20cy='21.8'%20r='1'%20fill='%23fff'/%3E%3Ccircle%20cx='29.3'%20cy='21.8'%20r='1'%20fill='%23fff'/%3E%3Cpath%20d='M20%2028%20L24%2028%20L22%2030.4%20Z'%20fill='%23ff6fb5'/%3E%3Cpath%20d='M22%2030.4%20Q20%2033.5%2017.5%2032.2%20M22%2030.4%20Q24%2033.5%2026.5%2032.2'%20fill='none'%20stroke='%233d1f7a'%20stroke-width='1.4'%20stroke-linecap='round'/%3E%3Cpath%20d='M10%2027%20L3%2025.5%20M10%2029.5%20L3%2030.5%20M34%2027%20L41%2025.5%20M34%2029.5%20L41%2030.5'%20stroke='%238a6cff'%20stroke-width='1.2'%20stroke-linecap='round'/%3E%3C/svg%3E") center/contain no-repeat!important}
.ks-calcwrap{overflow-x:auto;margin:0 -4px;padding:2px 4px;scrollbar-width:none}.ks-calcwrap::-webkit-scrollbar{display:none}
.ks-calc{width:100%;border-collapse:separate;border-spacing:4px;font-size:11px}
.ks-calc th{font-weight:800;color:var(--textm,#5a4880);text-align:center;white-space:nowrap}
.ks-calc tbody th{text-align:left;font-size:12px}.ks-calc tbody th small{display:block;font-size:9px;font-weight:600;color:var(--texts,#9488ae)}
.ks-cc{width:100%;border:1px solid rgba(255,255,255,.55);background:color-mix(in srgb,var(--glass-solid,#fcfaff) 45%,transparent);color:var(--text,#1e1230);border-radius:10px;padding:8px 4px;font-size:11.5px;font-weight:800;cursor:pointer;font-variant-numeric:tabular-nums;font-family:inherit}
.ks-cc.on{background:linear-gradient(135deg,#6240b0,#3d1f7a);color:#fff;border-color:transparent;box-shadow:0 0 12px rgba(138,108,255,.55)}
.ks-cc:disabled{cursor:default}
/* multi-colour glowing outline on the selected option */
@property --ksa{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes ksSpin{to{--ksa:360deg}}
.ks-glow{position:relative}
.ks-glow.on{border-color:transparent!important}
.ks-glow.on::before,.ks-glow.on::after{content:"";position:absolute;pointer-events:none;border-radius:inherit;background:conic-gradient(from var(--ksa),#ff4fb8,#ffb347,#f5f545,#4dff9e,#4fd8ff,#6a7cff,#c04fff,#ff4fb8);animation:ksSpin 3.6s linear infinite}
.ks-glow.on::before{inset:-2px;padding:2px;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask-composite:exclude}
.ks-glow.on::after{inset:0;z-index:-1;filter:blur(8px);opacity:.55}
@media (prefers-reduced-motion:reduce){.ks-glow.on::before,.ks-glow.on::after{animation:none}}
/* history sheet */
.kch-back{position:fixed;inset:0;z-index:2147481000;background:rgba(15,8,32,.38);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .25s ease}
.kch-sheet{position:fixed;left:0;right:0;bottom:0;z-index:2147481001;max-height:78vh;display:flex;flex-direction:column;border-radius:26px 26px 0 0;transform:translateY(104%);transition:transform .32s cubic-bezier(.2,.8,.2,1);padding-bottom:env(safe-area-inset-bottom,0px);background:var(--glass-solid,rgba(252,250,255,.96));-webkit-backdrop-filter:blur(26px) saturate(1.6);backdrop-filter:blur(26px) saturate(1.6);border:1px solid var(--glass-brd,rgba(61,31,122,.14));border-bottom:0;box-shadow:0 -12px 48px rgba(61,31,122,.22);color:var(--text,#1e1230);max-width:640px;margin:0 auto}
.kch-open .kch-back{opacity:1}.kch-open .kch-sheet{transform:none}
.kch-grab{width:42px;height:5px;border-radius:99px;background:var(--lav2,#d8ccf5);margin:9px auto 4px;flex:0 0 auto;cursor:pointer}
.kch-head{display:flex;align-items:center;justify-content:space-between;padding:6px 16px 8px;flex:0 0 auto}
.kch-head b{font-size:15px;color:var(--violet,#3d1f7a)}
.kch-body{overflow-y:auto;padding:4px 12px 16px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.kch-row{display:flex;align-items:center;gap:6px;border-radius:16px;padding:4px 4px 4px 4px;margin-bottom:8px;background:var(--glass,rgba(255,255,255,.55));border:1px solid var(--glass-brd,rgba(61,31,122,.12))}
.kch-row.cur{border-color:var(--vm,#6240b0);background:rgba(98,64,176,.14)}
.kch-main{flex:1;min-width:0;text-align:left;border:0;background:transparent;color:inherit;padding:9px 10px;cursor:pointer;font-family:inherit}
.kch-main b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kch-main small{display:block;font-size:10.5px;color:var(--texts,#9488ae);margin-top:2px}
.kch-btn{border:1px solid var(--glass-brd,rgba(61,31,122,.14));background:rgba(98,64,176,.10);color:var(--textm,#5a4880);border-radius:11px;padding:7px 13px;font-size:11.5px;font-weight:700;cursor:pointer;font-family:inherit}
.kch-del{width:36px;height:36px;border-radius:12px;border:0;background:transparent;color:#b3263e;display:grid;place-items:center;cursor:pointer;flex:0 0 auto;padding:0}
.kch-danger{width:100%;margin-top:4px;background:rgba(200,50,70,.12);color:#b3263e;border-color:rgba(200,50,70,.25);padding:10px}
.kch-none{text-align:center;color:var(--texts,#9488ae);font-size:12px;padding:22px 10px;line-height:1.5}
@media(min-width:760px){.kc-head,.kc-composer-wrap{max-width:820px;width:100%;margin-left:auto;margin-right:auto}.kc-thread.ig-chat-thread{padding-left:max(12px,calc(50% - 410px))!important;padding-right:max(12px,calc(50% - 410px))!important}}
`;
    document.head.appendChild(s);
  }

  /* ── building blocks (return HTML strings) ── */
  function header(o){
    return `<div class="kc-head kc-glass">
      <button class="kc-ibtn" onclick="${o.hist}" aria-label="Chats" title="Chats">${IC.menu}</button>
      <div class="kc-htitle"><div class="kc-title">${o.title}</div><div class="kc-subt" ${o.subId?`id="${o.subId}"`:""}>${o.sub||""}</div></div>
      <button class="kc-ibtn" onclick="${o.newChat}" aria-label="New chat" title="New chat">${IC.plus}</button>
      <button class="kc-ibtn" onclick="${o.delChat}" aria-label="Delete this chat" title="Delete this chat">${IC.trash}</button>
    </div>`;
  }

  function composer(o){
    const tools=(o.tools||[]).map(t=>`<button type="button" class="kc-tbtn"${t.id?` id="${t.id}"`:""} onclick="${t.onclick}" title="${esc(t.title)}" aria-label="${esc(t.title)}">${t.icon}</button>`).join("");
    return `<div class="kc-composer-wrap ig-chat-inputbar">
      <div class="kc-composer kc-glass">
        <textarea class="kc-ta" id="${o.inputId}" rows="1" placeholder="${esc(o.placeholder)}" onkeydown="${o.keydown}" oninput="this.style.height='auto';this.style.height=Math.min(this.scrollHeight,140)+'px'"></textarea>
        <div class="kc-crow">
          <button type="button" class="kc-tbtn" onclick="${o.settings}" aria-label="Settings" title="Settings">${IC.sliders}</button>
          <button type="button" class="kc-summary" id="${o.summaryId}" onclick="${o.settings}"></button>
          ${tools}
          <button type="button" class="kc-send" id="${o.sendId}" onclick="${o.send}" aria-label="Send" title="Send">${IC.send}</button>
        </div>
        ${o.hint||""}
      </div>
    </div>`;
  }

  function empty(o){
    const ideas=(o.ideas||[]).map(t=>`<button type="button" class="kc-idea" onclick="KosmicChatGlass.useIdea('${o.inputId}',this)" data-t="${esc(t)}">${esc(t)}</button>`).join("");
    return `<div class="kc-empty"><div class="kc-orb">${o.icon||IC.spark}</div><div class="kc-etitle">${esc(o.title)}</div><div class="kc-esub">${esc(o.sub)}</div>${ideas?`<div class="kc-ideas">${ideas}</div>`:""}</div>`;
  }

  function useIdea(inputId,btn){
    const ta=document.getElementById(inputId);if(!ta)return;
    ta.value=btn.dataset.t||"";ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus();
  }

  function setSummary(id,text){
    const el=document.getElementById(id);if(el)el.textContent=text||"Settings";
  }

  /* ── history sheet ──
   * o: {title, current:{title,meta}|null, sessions:[{id,title,meta}], load:"fn", del:"fn", clear:"fn", newChat:"fn", empty:"text"}
   * load/del take the session id string. */
  function closeHistory(){
    const el=document.getElementById("kchRoot");if(!el)return;
    el.classList.remove("kch-open");
    setTimeout(()=>el.remove(),300);
  }
  function openHistory(o){
    injectCss();
    const old=document.getElementById("kchRoot");if(old)old.remove();
    const q=s=>String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'");
    const cur=o.current?`<div class="kch-row cur"><div class="kch-main" style="cursor:default"><b>${esc(o.current.title)}</b><small>Current chat · ${esc(o.current.meta||"")}</small></div></div>`:"";
    const rows=(o.sessions||[]).map(s=>`<div class="kch-row">
        <button class="kch-main" onclick="KosmicChatGlass.closeHistory();${o.load}('${q(s.id)}')"><b>${esc(s.title||"Untitled chat")}</b><small>${esc(s.meta||"")}</small></button>
        <button class="kch-del" onclick="KosmicChatGlass.closeHistory();${o.del}('${q(s.id)}')" aria-label="Delete chat">${IC.trash}</button>
      </div>`).join("");
    const body=(cur||rows)?cur+rows:`<div class="kch-none">${esc(o.empty||"No chats yet — start a new chat and your current one will be saved here.")}</div>`;
    const root=document.createElement("div");root.id="kchRoot";
    root.innerHTML=`<div class="kch-back" onclick="KosmicChatGlass.closeHistory()"></div>
      <div class="kch-sheet" role="dialog" aria-label="Chats">
        <div class="kch-grab" onclick="KosmicChatGlass.closeHistory()"></div>
        <div class="kch-head"><b>${esc(o.title||"Chats")}</b><button class="kch-btn" onclick="KosmicChatGlass.closeHistory();${o.newChat}()">＋ New chat</button></div>
        <div class="kch-body">${body}${(o.sessions||[]).length>1?`<button class="kch-btn kch-danger" onclick="KosmicChatGlass.closeHistory();${o.clear}()">Delete all saved chats</button>`:""}</div>
      </div>`;
    document.body.appendChild(root);
    requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add("kch-open")));
  }

  function ago(iso){
    const t=new Date(iso).getTime();if(!t)return"";
    const s=Math.max(0,Math.round((Date.now()-t)/1000));
    if(s<60)return"just now";if(s<3600)return Math.floor(s/60)+" min ago";
    if(s<86400)return Math.floor(s/3600)+" h ago";return new Date(t).toLocaleDateString();
  }

  injectCss();
  window.KosmicChatGlass={esc,IC,header,composer,empty,useIdea,setSummary,openHistory,closeHistory,ago,injectCss};
})();
