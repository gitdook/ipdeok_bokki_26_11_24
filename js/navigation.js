(() => {
    const trigger = document.querySelector('.ip-nav-trigger');
    if (!trigger || typeof Auth === 'undefined') return;
    const layer = document.createElement('div');
    layer.className = 'menu_layer'; layer.inert = true;
    layer.innerHTML = `<div class="menu_overlay" aria-hidden="true"></div><aside class="side_menu" id="side_menu" role="dialog" aria-modal="true" aria-labelledby="side_menu_title"><div class="side_menu_header"><h2 class="side_menu_title" id="side_menu_title">전체 메뉴</h2><button type="button" class="menu_close_btn" aria-label="메뉴 닫기"><i data-lucide="x"></i></button></div><nav class="side_menu_nav" data-member-drawer="true"></nav></aside>`;
    document.body.append(layer);
    const panel = layer.querySelector('.side_menu'), closeButton = layer.querySelector('.menu_close_btn');
    trigger.setAttribute('aria-controls','side_menu'); trigger.setAttribute('aria-expanded','false');
    let previous = [];
    function open() {
        Auth.menu(); previous = [...document.body.children].filter(e => e !== layer && !['SCRIPT','STYLE','LINK'].includes(e.tagName)).map(e => [e,e.inert]);
        previous.forEach(([e]) => e.inert = true);
        layer.inert = false; layer.classList.add('active'); document.body.classList.add('menu_open');
        trigger.setAttribute('aria-expanded','true'); panel.scrollTop = 0; closeButton.focus({preventScroll:true});
    }
    function close() {
        if (!layer.classList.contains('active')) return;
        layer.classList.remove('active'); document.body.classList.remove('menu_open');
        previous.forEach(([e,v]) => e.inert = v); previous = [];
        trigger.setAttribute('aria-expanded','false'); trigger.focus({preventScroll:true}); layer.inert = true;
    }
    trigger.addEventListener('click',open); closeButton.addEventListener('click',close);
    layer.querySelector('.menu_overlay').addEventListener('click',close);
    layer.querySelector('nav').addEventListener('click',e => {if(e.target.closest('a,[data-drawer-action]')) close();});
    document.addEventListener('keydown',e => {
        if (!layer.classList.contains('active')) return;
        if(e.key === 'Escape'){e.preventDefault();close();}
        if(e.key === 'Tab'){
            const nodes = [...panel.querySelectorAll('button:not([disabled]),a[href]')];
            const first=nodes[0],last=nodes[nodes.length-1];
            if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus({preventScroll:true});}
            else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus({preventScroll:true});}
        }
    });
    window.addEventListener('pageshow',close);
    Auth.menu();
})();
