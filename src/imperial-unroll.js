// V3.4 — native scroll controls the physical paper edge. No network, no scroll hijacking.
const root=document.getElementById('app');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let main=null,sheet=null,rod=null,label=null,frame=0,resizeObserver=null,focusStatic=false;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function schedule(){if(!frame)frame=requestAnimationFrame(update)}
function update(){
  frame=0;if(!main?.isConnected||!sheet?.isConnected)return;
  const staticMode=reduce.matches||focusStatic||!!document.fullscreenElement||innerHeight<400;
  main.classList.toggle('is-static',staticMode);
  const h=sheet.offsetHeight;
  if(staticMode){sheet.style.setProperty('--unopened','0px');rod.style.setProperty('--rod-y',`${sheet.offsetTop+h}px`);label.textContent='御卷已展';return}
  const nav=root.querySelector('.mobile-nav');
  const navTop=nav&&getComputedStyle(nav).display!=='none'?nav.getBoundingClientRect().top:innerHeight;
  const viewport=window.visualViewport;
  const visibleBottom=Math.min(innerHeight,navTop,viewport?viewport.offsetTop+viewport.height:innerHeight);
  const rect=sheet.getBoundingClientRect(),rh=rod.offsetHeight;
  // Reveal to the bottom of the available reading area; the rest retains its native layout height.
  const opened=clamp(visibleBottom-rh-8-rect.top,0,h);
  sheet.style.setProperty('--unopened',`${Math.max(0,h-opened)}px`);
  rod.style.setProperty('--rod-y',`${sheet.offsetTop+opened-rh/2}px`);
  const percent=h?Math.round(opened/h*100):100;
  label.textContent=percent>=100?'御卷已展':`徐徐展卷 · ${percent}%`;
  main.dataset.unrollProgress=String(percent);
}
function init(){
  const next=root.querySelector('#main');if(next===main)return;
  resizeObserver?.disconnect();main=next;sheet=rod=label=null;focusStatic=false;if(!main)return;
  main.classList.add('imperial-unroll');
  sheet=document.createElement('div');sheet.className='imperial-sheet';
  // Move the actual nodes, rather than copying HTML; existing listeners and media remain intact.
  while(main.firstChild)sheet.append(main.firstChild);
  const top=document.createElement('div');top.className='imperial-rod imperial-rod-top';top.setAttribute('aria-hidden','true');
  top.innerHTML='<span class="imperial-rod-label">御藏 · 開卷</span>';
  rod=document.createElement('div');rod.className='imperial-rod imperial-rod-bottom';rod.setAttribute('aria-hidden','true');
  label=document.createElement('span');label.className='imperial-rod-label';rod.append(label);
  main.append(top,sheet,rod);
  if('ResizeObserver' in window){resizeObserver=new ResizeObserver(schedule);resizeObserver.observe(sheet);const nav=root.querySelector('.mobile-nav');if(nav)resizeObserver.observe(nav)}
  update();schedule();
}
// app.js replaces the page on navigation or data refresh. Reattach without changing scroll position.
new MutationObserver(init).observe(root,{childList:true});
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
window.visualViewport?.addEventListener('resize',schedule,{passive:true});window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
reduce.addEventListener?.('change',schedule);document.addEventListener('fullscreenchange',schedule);
// Never clip a focused form control or a keyboard-navigated button. Resume after leaving focus.
root.addEventListener('focusin',e=>{if(!sheet?.contains(e.target))return;const r=e.target.getBoundingClientRect(),nav=root.querySelector('.mobile-nav');const bottom=nav&&getComputedStyle(nav).display!=='none'?nav.getBoundingClientRect().top:innerHeight;const editable=e.target.matches('input,textarea,select,[contenteditable=true]');if(editable||e.target.matches(':focus-visible')||r.bottom>bottom-rod.offsetHeight-12){focusStatic=true;update()}});
root.addEventListener('focusout',()=>{focusStatic=false;schedule()});
init();
