const Auth = (() => {
    const root = new URL('../', document.currentScript.src);
    const url = p => new URL(p, root).href;
    const user = () => { const u = sessionStorage.getItem('ipdeokUser'); return ['demo','friend'].includes(u) ? u : null; };
    const purposes = {
 checkout:{path:"sub/payment/payment.html",title:"회원 할인 혜택을 받아보세요",message:"로그인 후 현재 주문으로 돌아갑니다."},
        mypage: {path:'sub/mypage/mypage.html', title:'나만의 입덕볶이를 만나보세요', message:'로그인하면 주문 내역과 회원 혜택을 확인할 수 있어요.'},
        pay: {path:'sub/mypage/mypage.html', anchor:'#balance', title:'입덕 PAY를 이용해 보세요', message:'입덕머니 충전과 이용내역을 확인하려면 로그인해 주세요.'},
        gift: {path:'sub/gift/gift.html', title:'맛있는 마음을 전해 보세요', message:'선물을 구매하려면 로그인해 주세요.'},
        giftbox: {path:'sub/gift_box/gift_box.html', title:'나의 선물을 확인해 보세요', message:'받은 선물과 보낸 선물을 확인하려면 로그인해 주세요.'},
        coupon: {path:'sub/gift_box/gift_box.html', title:'회원 전용 혜택을 만나보세요', message:'쿠폰과 선물을 등록하려면 로그인해 주세요.'}
    };
    const allowed = [...new Set(Object.values(purposes).map(p=>p.path))];
    const params = () => new URLSearchParams(location.search);
    const purpose = () => {const key=params().get('purpose'); const next=params().get('next'); return Object.hasOwn(purposes,key)&&purposes[key].path===next?purposes[key]:Object.values(purposes).find(p=>p.path===next);};
    const loginURL = key => url('sub/login/login.html')+'?'+new URLSearchParams({next:purposes[key].path,purpose:key});
    const logout = () => sessionStorage.removeItem('ipdeokUser');
    let pending=false;
    async function open(key) {
        if(!Object.hasOwn(purposes,key)||pending)return;
        if(user()){location.href=url(purposes[key].path)+(purposes[key].anchor||'');return;}
        pending=true;
        try {
            const p=purposes[key];
            if(!window.IPUI?.modal || await IPUI.modal({kind:'login',title:p.title,message:p.message,confirmText:'로그인하기',cancelText:'다음에 할게요',cancel:true})) location.href=loginURL(key);
        } finally {pending=false;}
    }
    function require(){if(!user()){const key=Object.keys(purposes).find(k=>url(purposes[k].path)===location.href.split(/[?#]/)[0])||'mypage';location.replace(loginURL(key));}}
    function menu(){
        const profile=document.querySelector('#header_account');
        if(profile){const member=user();profile.href=url(member?'sub/mypage/mypage.html':'sub/login/login.html');profile.setAttribute('aria-label',member?'마이페이지':'로그인');profile.innerHTML=member?'<span class="account_avatar"><i data-lucide="user-round"></i></span><span class="account_name">'+(member==='demo'?'입덕회원':'입덕친구')+'</span>':'<i data-lucide="user-round"></i>';if(window.lucide)lucide.createIcons();}
        const nav=document.querySelector('.side_menu_nav');if(!nav)return;
        if(nav.dataset.memberDrawer==='true'){renderDrawer(nav);return;}
        let a=[...nav.querySelectorAll('a')].find(a=>/로그인|로그아웃/.test(a.textContent));if(!a){a=document.createElement('a');nav.append(a);}
        let m=[...nav.querySelectorAll('a')].find(a=>a.textContent.includes('마이페이지'));if(!m){m=document.createElement('a');nav.insertBefore(m,a);}
        m.href=url(purposes.mypage.path);m.dataset.authPurpose='mypage';m.innerHTML='<span>마이페이지</span><i data-lucide="'+(user()?'chevron-right':'lock-keyhole')+'"></i>';
        a.href=url('sub/login/login.html');a.innerHTML='<span>'+(user()?'로그아웃':'로그인')+'</span><i data-lucide="chevron-right"></i>';
        a.onclick=async e=>{if(!user())return;e.preventDefault();if(pending)return;pending=true;try{const ok=window.IPUI?.modal?await IPUI.modal({kind:'logout',title:'로그아웃 하시겠어요?',message:'다시 로그인하면 회원 전용 서비스를 이용할 수 있어요.',confirmText:'로그아웃',cancelText:'취소',cancel:true}):confirm('로그아웃 하시겠습니까?');if(ok){logout();location.reload();}}finally{pending=false;}};
        if(window.lucide)lucide.createIcons();
    }
    function renderDrawer(nav){
        const member=user();
        let balance='확인 불가';
        if(member){try{balance=Number(Gift.account().balance).toLocaleString('ko-KR')+'원';}catch(e){console.warn('입덕 PAY 잔액 확인 실패',e);}}
        const link=(label,icon,path,key)=>`<a href="${url(path)}" ${key?`data-auth-purpose="${key}"`:''}><i data-lucide="${icon}"></i><span>${label}</span><i class="drawer_end" data-lucide="${key&&!member?'lock-keyhole':'chevron-right'}"></i></a>`;
        nav.innerHTML=`<div class="drawer_profile"><div class="drawer_identity"><div class="drawer_avatar"><i data-lucide="user-round"></i></div><div><strong>${member?(member==='demo'?'입덕회원님':'입덕친구님'):'반가워요!'}</strong><p>${member?'일반 회원':'로그인하고 혜택을 받아보세요.'}</p></div></div>${member?`<div class="drawer_pay"><small>입덕 PAY</small><strong class="drawer_balance"></strong><div class="drawer_pay_actions"><a href="${url(purposes.mypage.path)}#balance" data-auth-purpose="pay">충전하기</a><a href="${url(purposes.gift.path)}" data-auth-purpose="gift">선물하기</a><a href="${url(purposes.mypage.path)}#balance" data-auth-purpose="pay">이용내역</a></div></div>`:`<div class="drawer_auth_actions"><a class="drawer_login" href="${url('sub/login/login.html')}">로그인</a><a class="drawer_signup" href="${url('sub/signup/signup.html')}">회원가입</a></div>`}</div><div class="drawer_group"><h3>주문 서비스</h3>${link('메뉴판','utensils','sub/list/list.html')}${link('메뉴 상세페이지','clipboard-list','sub/detail/detail.html')}${link('장바구니','shopping-cart','sub/cart/cart.html')}${link('결제페이지','credit-card','sub/payment/payment.html')}</div>${member?`<div class="drawer_group"><h3>회원 서비스</h3>${link('마이페이지','user-round',purposes.mypage.path,'mypage')}${link('보유 쿠폰','ticket',purposes.coupon.path,'coupon')}${link('선물하기','gift',purposes.gift.path,'gift')}${link('입덕 PAY','wallet',purposes.pay.path,'pay')}</div>`:''}${member?'<button class="drawer_logout" type="button" data-drawer-action="logout"><i data-lucide="log-out"></i>로그아웃</button>':''}`;
        if(member)nav.querySelector('.drawer_balance').textContent=balance;
        if(window.lucide)lucide.createIcons();
    }
    document.addEventListener('click',async e=>{
        const action=e.target.closest?.('[data-drawer-action]')?.dataset.drawerAction;
        if(!action||pending)return;
        pending=true;
        try{
            if(action==='benefits'){
                const ok=window.IPUI?.modal?await IPUI.modal({title:'입덕볶이 회원 혜택',message:'회원 전용 할인 쿠폰, 입덕 PAY, 선물하기, 주문 내역을 이용할 수 있어요. 테스트 회원가입을 체험해 보세요.',confirmText:'회원가입',cancelText:'닫기',cancel:true}):confirm('테스트 로그인 페이지로 이동할까요?');
                if(ok)location.href=url('sub/signup/signup.html');
            }else if(action==='logout'&&user()){
                const ok=window.IPUI?.modal?await IPUI.modal({kind:'logout',title:'로그아웃 하시겠어요?',message:'다시 로그인하면 회원 전용 서비스를 이용할 수 있어요.',confirmText:'로그아웃',cancelText:'취소',cancel:true}):confirm('로그아웃 하시겠습니까?');
                if(ok){logout();if(/\/sub\/(mypage|gift_box)\//.test(location.pathname)){location.replace(url('index.html'));}else{menu();}}
            }
        }finally{pending=false;}
    });
    function loginIntro(){const p=purpose();if(!p||location.pathname!==new URL(url('sub/login/login.html')).pathname)return;const h=document.querySelector('.intro h2'),d=document.querySelector('.intro p');if(h)h.textContent=p.title;if(d)d.textContent=p.message;}
    document.addEventListener('click',e=>{const a=e.target.closest?.('[data-auth-purpose]');if(!a)return;const key=a.dataset.authPurpose;if(!Object.hasOwn(purposes,key))return;e.preventDefault();open(key);});
    return {url,user,login:id=>sessionStorage.setItem('ipdeokUser',id),logout,destination:()=>url(allowed.includes(params().get('next'))?params().get('next'):'index.html')+(purpose()?.anchor||''),require,menu,open,loginIntro};
})();
window.addEventListener('DOMContentLoaded',()=>{Auth.menu();Auth.loginIntro();});
window.addEventListener('pageshow',()=>{Auth.menu();Auth.loginIntro();});
