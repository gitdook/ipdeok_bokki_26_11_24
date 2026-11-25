(() => {
  'use strict';
  let active = null, toastTimer, toastNode;
  function modal({title='안내', message='', kind='info', confirmText='확인', cancelText='취소', cancel=false}={}) {
    if(active) active.close('cancel');
    return new Promise(resolve => {
      const previous = document.activeElement;
      const d = document.createElement('dialog');
      d.className='ip-modal'; d.dataset.kind=kind;
      d.setAttribute('aria-labelledby','ip-modal-title'); d.setAttribute('aria-describedby','ip-modal-message');
      d.innerHTML='<button type="button" class="ip-close" aria-label="닫기">×</button><div class="ip-symbol" aria-hidden="true"></div><h2 id="ip-modal-title"></h2><p id="ip-modal-message"></p><div class="ip-actions"><button type="button" class="ip-secondary"></button><button type="button" class="ip-primary"></button></div>';
      d.querySelector('h2').textContent=title; d.querySelector('p').textContent=message;
      d.querySelector('.ip-symbol').textContent=({success:'✓',error:'!',login:'♙',logout:'↪',info:'i'})[kind] || 'i';
      const yes=d.querySelector('.ip-primary'), no=d.querySelector('.ip-secondary');
      yes.textContent=confirmText; no.textContent=cancelText; no.hidden=!cancel; if(!cancel) no.style.display='none';
      yes.onclick=()=>d.close('confirm'); no.onclick=()=>d.close('cancel'); d.querySelector('.ip-close').onclick=()=>d.close('cancel');
      d.addEventListener('cancel',e=>{e.preventDefault();d.close('cancel');});
      d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close('cancel');});
      d.addEventListener('close',()=>{const ok=d.returnValue==='confirm';d.remove();if(active===d){active=null;previous?.focus?.();}resolve(ok);},{once:true});
      document.body.append(d);active=d;d.showModal();(cancel?no:yes).focus();
    });
  }
  function toast(message, duration=2500){clearTimeout(toastTimer);toastNode?.remove();toastNode=document.createElement('div');toastNode.className='ip-toast';toastNode.setAttribute('role','status');document.body.append(toastNode);toastNode.textContent=message;toastTimer=setTimeout(()=>{toastNode?.remove();toastNode=null;},duration);}
  window.IPUI={modal,toast};
})();
