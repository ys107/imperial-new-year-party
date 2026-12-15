import {initialState} from './logic.js?v=2';
export function adminInventory(d,m){
 if(!m.host)throw Error('僅司儀可操作');
 const s=d.state;
 return {expenses:d.expenses.map(e=>({id:e.id,owner:e.owner,group:e.group,created:e.created,name:e.group===m.group||s.groups.includes(e.group)?e.name:null,amount:e.group===m.group||s.groups.includes(e.group)?e.amount:null})),rainbow:d.rainbow.map(({member,round})=>({member,round})),gallery:d.gallery.map(({id,owner,caption,created})=>({id,owner,caption,created})),transfers:d.transfers.length,confirmed:d.transfers.filter(t=>t.status==='confirmed').length,locked:s.locked};
}
export function adminApply(d,m,p){
 if(!m.host)throw Error('僅司儀可操作');
 const {p_action:a,p_id:id,p_round:r,p_confirm:c}=p,s=d.state;
 const singles=['delete_expense','delete_rainbow','delete_gallery'],finance=['reset_finance','reset_all'],resets=['reset_group','reset_round','reset_rainbow','reset_gallery','reset_slides','reset_eggs'];
 const expected=singles.includes(a)?'確認刪除':finance.includes(a)?'確認清除帳務':resets.includes(a)?'確認重置':null;
 if(!expected||expected!==c)throw Error('確認文字不正確');
 if(['delete_expense','reset_group'].includes(a)&&d.transfers.length)throw Error('已有匯款紀錄，不能局部刪除帳務');
 const remove=(key,predicate,required=false)=>{const before=d[key].length;const after=d[key].filter(x=>!predicate(x));if(required&&before===after.length)throw Error('紀錄已不存在，請刷新清單');d[key]=after;return before-after.length;};
 const rewind=()=>{if(s.round>r||s.revealed.includes(r)){s.round=r;s.revealed=s.revealed.filter(x=>x<r);s.finished=false;}};
 const validRound=()=>{if(!Number.isInteger(r)||r<1||r>12)throw Error('無效的聖光輪次');};
 const resetFinance=()=>{d.expenses=[];d.transfers=[];d.groupReady={};s.groups=[];s.locked=false;};
 switch(a){
 case 'delete_expense':{const e=d.expenses.find(x=>x.id===id);remove('expenses',x=>x.id===id,true);d.groupReady[e.group]=false;s.locked=false;break;}
 case 'reset_group':if(!['veg','broth','meat','sweet'].includes(id))throw Error('未知組別');remove('expenses',x=>x.group===id);d.groupReady[id]=false;s.groups=s.groups.filter(x=>x!==id);s.locked=false;break;
 case 'delete_rainbow':validRound();remove('rainbow',x=>x.member===id&&x.round===r,true);rewind();break;
 case 'reset_round':validRound();remove('rainbow',x=>x.round===r);rewind();break;
 case 'reset_rainbow':d.rainbow=[];s.round=0;s.revealed=[];s.finished=false;break;
 case 'delete_gallery':remove('gallery',x=>x.id===id,true);break;
 case 'reset_gallery':d.gallery=[];break;
 case 'reset_slides':s.order=[];s.done=[];s.active=null;break;
 case 'reset_finance':resetFinance();break;
 case 'reset_eggs':s.egg_epoch=(s.egg_epoch??0)+1;break;
 case 'reset_all':s.egg_epoch=(s.egg_epoch??0)+1;resetFinance();d.rainbow=[];d.gallery=[];Object.assign(s,initialState());break;
 }
 return {action:a};
}
