const Cart=(()=>{const key='ipdeokCartV2',root=new URL('../',document.currentScript.src);const read=k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch{return null}};const id=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);const unit=i=>i.basePrice+(i.spicy?.price||0)+(i.toppings||[]).reduce((s,t)=>s+t.price,0);const signature=i=>JSON.stringify([i.menuId,i.spicy?.name||'',(i.toppings||[]).map(t=>t.name).sort()]);function get(){let a=read(key);if(!Array.isArray(a)){a=(read('paymentCart')||[]);if(!Array.isArray(a))a=[];const incoming=read('orderData');if(incoming?.menuId)a.push(incoming);a=a.map(i=>({...i,id:id(),selected:true}));sessionStorage.setItem(key,JSON.stringify(a));sessionStorage.removeItem('orderData');sessionStorage.removeItem('paymentCart')}return a}function save(a){sessionStorage.setItem(key,JSON.stringify(a));refresh();return a}function add(item,edit){let a=get();const old=a.find(i=>i.id===edit);if(old)a=a.filter(i=>i.id!==edit);const same=a.find(i=>signature(i)===signature(item));if(same){if(same.quantity+item.quantity>99)throw Error('동일 옵션은 최대 99개까지 담을 수 있어요.');same.quantity+=item.quantity;same.totalPrice=unit(same)*same.quantity}else a.push({...item,id:old?.id||id(),selected:old?.selected??true});save(a)}function refresh(){const n=get().length;document.querySelectorAll('.ip-cart-badge').forEach(b=>{b.hidden=!n;b.textContent=n>99?'99+':n;b.parentElement.setAttribute('aria-label',`장바구니 상품 ${n}종류`)})}function checkout(){const a=get().filter(i=>i.selected);sessionStorage.setItem('paymentCart',JSON.stringify(a));return a.length}function complete(items){const ids=new Set(items.map(i=>i.id));save(get().filter(i=>!ids.has(i.id)))}async function animate(source){
 const target=document.querySelector('.ip-cart-link');
 if(!target||!source||matchMedia('(prefers-reduced-motion: reduce)').matches||!source.animate)return;
 const a=source.getBoundingClientRect(),b=target.getBoundingClientRect(),style=getComputedStyle(source);
 const w=document.documentElement.clientWidth,h=window.innerHeight;
 const width=Math.min(a.width,w-16),height=Math.min(a.height,h-16);
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const x=clamp(a.left+a.width/2,width/2,w-width/2),y=clamp(a.top+a.height/2,height/2,h-height/2);
 const tx=clamp(b.left+b.width/2,8,w-8),ty=clamp(b.top+b.height/2,8,h-8);
 const f=document.createElement('div');f.textContent=source.textContent.trim();f.setAttribute('aria-hidden','true');
 Object.assign(f.style,{position:'fixed',left:(x-width/2)+'px',top:(y-height/2)+'px',width:width+'px',height:height+'px',margin:'0',boxSizing:'border-box',display:'flex',alignItems:'center',justifyContent:'center',background:style.backgroundColor,color:style.color,font:style.font,borderRadius:style.borderRadius,zIndex:99999,pointerEvents:'none',boxShadow:'0 4px 12px #0002',transformOrigin:'center'});
 document.body.append(f);
 const middle=`translate(${w/2-x}px,${h/2-y}px) scale(.65)`;
 const finish=`translate(${tx-x}px,${ty-y}px) scale(.06)`;
 try{
 await f.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:middle,opacity:1}],{duration:350,easing:'ease-out',fill:'forwards'}).finished;
 await f.animate([{transform:middle,opacity:1},{transform:finish,opacity:0}],{duration:400,easing:'ease-in',fill:'forwards'}).finished;
 }catch{}finally{f.remove();target.animate([{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:200});}
}addEventListener('DOMContentLoaded',refresh);addEventListener('pageshow',refresh);return{get,save,add,unit,checkout,complete,refresh,animate,url:p=>new URL(p,root).href}})();
