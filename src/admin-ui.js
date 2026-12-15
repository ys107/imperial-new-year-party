import {COLORS,GROUPS,money} from './logic.js?v=2';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title={delete_expense:'刪除此筆食材／支出',delete_rainbow:'刪除此張聖光照片',delete_gallery:'刪除此張留影',reset_group:'清空此採買組',reset_round:'清空此輪聖光',reset_rainbow:'清空全部聖光',reset_gallery:'清空回憶錄',reset_slides:'重置列傳進度',reset_finance:'清空御膳與銀庫',reset_all:'重置整場活動',reset_eggs:'重置全員彩蛋與成就'};
export const adminTitle=a=>title[a];
export const adminConfirmation=a=>a.startsWith('delete_')?'確認刪除':['reset_finance','reset_all'].includes(a)?'確認清除帳務':'確認重置';
export function adminWarning(a){
 if(a==='reset_all')return '將清空所有食材支出、匯款紀錄、十二色聖光、回憶錄，並重置活動流程、抽籤、簡報完成狀態及全員彩蛋與成就。保留五人帳號、肖像、語錄、簡報與相關連結。這不會撤銷任何實際銀行轉帳。';
 if(a==='reset_eggs')return '五位成員的七項隱藏成就、老爺爺收集紀錄及未完成的彩蛋互動進度將歸零。各裝置更新至 V4.2 並同步後生效，不影響食材、聖光照片、財務或其他活動資料。';
 if(a==='reset_finance')return '將清空所有食材、支出、分攤及匯款紀錄，重開帳冊並重新封存四組食材。這不會撤銷任何實際銀行轉帳。';
 if(a==='delete_expense'||a==='reset_group')return '食材與支出是同一筆資料，刪除將重新計算帳務並撤回相關組別完成狀態。若有匯款紀錄，系統將拒絕此操作。';
 if(a==='delete_rainbow'||a==='reset_round')return '若此輪已揭曉或已經過，會回到該輪，該輪及後續輪次重新封印；未選取的照片仍保留。';
 if(a==='reset_rainbow')return '所有十二色本命照片紀錄與揭曉狀態將清除，活動回到尚未開始。';
 if(a==='reset_slides')return '只清除抽籤順序及簡報播放進度，保留所有簡報檔案與連結。';
 return '將刪除選定的留影紀錄。';
}
export function adminHTML(inv,members){
 const who=id=>esc(members.find(m=>m.id===id)?.name||id);
 const btn=(a,id='',r='',label=title[a],desc='')=>`<button type="button" class="btn secondary small admin-command" data-action="admin-run" data-op="${a}" data-id="${esc(id)}" data-round="${esc(r)}" data-description="${esc(desc)}"><img class="v3-icon" src="./public/icons/ui/delete.svg" alt=""><span>${esc(label)}</span></button>`;
 const row=(text,button)=>`<div class="admin-row"><div>${text}</div>${button}</div>`;
 const empty='<p class="muted">目前沒有紀錄。</p>';
 return `<div class="admin-content"><p class="notice">僅司儀可操作。請先停止其他成員上傳或記帳；刪除紀錄後無法在網站內還原。原始 Storage 檔案暫保留，不等於永久抹除。</p>
 <div class="admin-summary">${[['食材／支出',inv.expenses.length],['聖光照片',inv.rainbow.length],['回憶錄',inv.gallery.length],['匯款紀錄',inv.transfers]].map(([k,v])=>`<div><strong>${v}</strong><small>${k}</small></div>`).join('')}</div>
 <section class="admin-section"><h3>御膳與銀庫</h3><p class="muted">已確認匯款 ${inv.confirmed} 筆；${inv.locked?'帳冊已封存':'帳冊開放中'}。尚未揭盅的其他組食材只顯示進貢者與登記時間。</p>
 ${GROUPS.map(g=>{const items=inv.expenses.filter(e=>e.group===g.id);return `<details class="admin-details" ${items.length?'open':''}><summary>${esc(g.name)} · ${esc(g.food)}（${items.length}）</summary>${items.map(e=>{const desc=e.name?`${e.name}／${money(e.amount)}`:'密封食材';return row(`<strong>${esc(desc)}</strong><small>${who(e.owner)} · ${esc(new Date(e.created).toLocaleString('zh-TW'))}</small>`,btn('delete_expense',e.id,'','刪除',`${members.find(m=>m.id===e.owner)?.name||e.owner}：${desc}`))}).join('')||empty}<div class="admin-actions">${btn('reset_group',g.id,'','清空此組',g.name)}</div></details>`}).join('')}
 <div class="admin-actions">${btn('reset_finance')}</div></section>
 <section class="admin-section"><h3>十二色聖光</h3><p class="muted">只列姓名及顏色，不顯示未揭曉照片。</p>${COLORS.map((c,i)=>{const items=inv.rainbow.filter(x=>x.round===i+1);return `<details class="admin-details" ${items.length?'open':''}><summary>${c.heart} ${c.name}（${items.length}/5）</summary>${items.map(r=>row(`<strong>${who(r.member)}</strong><small>已上傳</small>`,btn('delete_rainbow',r.member,r.round,'刪除',`${members.find(m=>m.id===r.member)?.name||r.member}／${c.name}`))).join('')||empty}<div class="admin-actions">${btn('reset_round','',i+1,'清空此輪',c.name)}</div></details>`}).join('')}<div class="admin-actions">${btn('reset_rainbow')}</div></section>
 <section class="admin-section"><h3>回憶錄</h3>${inv.gallery.map(a=>row(`<strong>${esc(a.caption||'無題留影')}</strong><small>${who(a.owner)} · ${esc(new Date(a.created).toLocaleString('zh-TW'))}</small>`,btn('delete_gallery',a.id,'','刪除',a.caption||'無題留影'))).join('')||empty}<div class="admin-actions">${btn('reset_gallery')}</div></section>
 <section class="admin-section"><h3>列傳與活動進度</h3><p class="muted">保留簡報檔案及連結。</p><div class="admin-actions">${btn('reset_slides')}</div></section>
 <section class="admin-section"><h3>宮廷荒唐事件簿 · 彩蛋重置</h3><p class="muted">只重置五位成員的隱藏成就、老爺爺收集及彩蛋進度；不更動正式活動資料。各裝置同步後生效。</p><div class="admin-actions">${btn('reset_eggs','','','一鍵重置全員彩蛋')}</div></section>
 <section class="admin-section admin-danger"><h3>御令重置 · 整場活動</h3><p>清除活動產生的紀錄（含全員彩蛋進度），但保留成員帳號、照片、年度語錄、簡報及個人連結。</p><div class="admin-actions">${btn('reset_all')}</div></section></div>`;
}
