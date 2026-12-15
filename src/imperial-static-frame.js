// V3.6 — static scroll frame. No scroll/resize listeners, layout measurements or clipping.
const root=document.getElementById('app');
function makeRod(position,text){
  const rod=document.createElement('div');
  rod.className=`imperial-rod imperial-rod-${position}`;
  rod.setAttribute('aria-hidden','true');
  const label=document.createElement('span');label.className='imperial-rod-label';label.textContent=text;rod.append(label);
  return rod;
}
const scenes=[['palace','palace-main','ACT I · THE INVITATION','宮門初啟','五位貴客，奉旨赴宴。','今夜不問尊卑，只問誰的故事最荒唐。'],['broth','feast-pot','ACT II · THE BANQUET','奇珍進貢','一鍋定天下，揭盅見真章。','戶部提醒：感情可以算不清，火鍋錢不行。'],['rainbow7','sacred-light','ACT III · THE REVELATION','聖光與秘史','十二色為引，五卷人生為證。','今晚的黑歷史，明日不必上呈。']];
function makeOverture(){
 const section=document.createElement('section');section.className='static-overture';section.setAttribute('aria-label','御宴三幕序曲');
 section.innerHTML=scenes.map(([art,icon,en,title,lead,quip])=>`<article style="--scene:url('./public/art/${art}.svg')"><img src="./public/icons/main/${icon}.svg" alt="" width="64" height="64"><p class="eyebrow">${en}</p><h2>${title}</h2><p>${lead}</p><p class="overture-quip">${quip}</p></article>`).join('');return section;
}
function init(){
  const main=root.querySelector('#main');
  if(!main||main.classList.contains('imperial-unroll'))return;
  main.classList.add('imperial-unroll');
  main.dataset.scrollMode='static';
  const hero=main.querySelector('.hero');if(hero)hero.after(makeOverture());
  const sheet=document.createElement('div');sheet.className='imperial-sheet';
  while(main.firstChild)sheet.append(main.firstChild);
  main.append(makeRod('top','御藏 · 開卷'),sheet,makeRod('bottom','御卷 · 珍藏'));
}
// Only rebuild the decorative frame when app.js replaces the page.
new MutationObserver(init).observe(root,{childList:true});
init();
