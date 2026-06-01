/* ============================================================
   VOLTZ — motion engine
   GSAP + ScrollTrigger + Lenis
   ============================================================ */
(function(){
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);
  const ScrollTrigger = window.ScrollTrigger;

  /* ---------- Lenis smooth scroll ---------- */
  let lenis = null;
  if(!REDUCED && window.Lenis){
    lenis = new window.Lenis({ duration:1.15, easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)), smoothWheel:true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time)=> lenis.raf(time*1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }
  // anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      const id = a.getAttribute('href'); if(id.length<2) return;
      const el = document.querySelector(id); if(!el) return;
      e.preventDefault();
      if(lenis) lenis.scrollTo(el, {offset:0, duration:1.4});
      else el.scrollIntoView({behavior:'smooth'});
    });
  });

  /* ---------- split helper ---------- */
  function splitLetters(el){
    const words = el.textContent.trim().split(' ');
    el.textContent='';
    words.forEach((w,wi)=>{
      const word=document.createElement('span'); word.className='word';
      [...w].forEach(ch=>{
        const s=document.createElement('span'); s.textContent=ch; word.appendChild(s);
      });
      el.appendChild(word);
      if(wi<words.length-1) el.appendChild(document.createTextNode(' '));
    });
    return el.querySelectorAll('.word span');
  }

  /* ============================================================
     CURTAIN LOADER
     ============================================================ */
  const curtain = document.getElementById('curtain');
  const heroBg = document.querySelector('.hero__bgimg');

  function preload(){
    const tasks = [];
    ['assets/voltz_rays.png','assets/frames/f01.png','assets/frames/f02.png'].forEach(src=>{
      const img=new Image();
      tasks.push(new Promise(r=>{ img.onload=img.onerror=r; img.src=src; }));
    });
    return Promise.race([ Promise.all(tasks), new Promise(r=>setTimeout(r,4500)) ]);
  }

  function runCurtain(){
    const letters = curtain.querySelectorAll('.curtain__word span');
    const tl = gsap.timeline();
    tl.to('.curtain__bar i', {scaleX:1, duration:1.1, ease:'power2.inOut'}, 0)
      .to('.curtain__pct', {textContent:'100', snap:{textContent:1}, duration:1.1, ease:'power2.inOut',
           onUpdate:function(){ const t=document.querySelector('.curtain__pct'); if(t) t.firstChild.nodeValue = Math.round(this.targets()[0].textContent)+'%'; }}, 0)
      .to(letters, {y:'0%', rotate:0, duration:.78, ease:'power4.out', stagger:.075}, .15)
      .to('.curtain__word', {filter:'drop-shadow(0 0 50px rgba(157,0,255,.55))', duration:.4}, '-=.4')
      .to({}, {duration:.25})
      // open panels
      .to('.curtain__bar, .curtain__pct', {opacity:0, duration:.3}, '<')
      .to('.curtain__word', {y:'-2%', scale:1.06, duration:.6, ease:'power3.inOut'}, '>-.1')
      .to('.curtain__panel--top', {yPercent:-100, duration:1.0, ease:'expo.inOut'}, '>-.15')
      .to('.curtain__panel--bot', {yPercent:100, duration:1.0, ease:'expo.inOut'}, '<')
      .to('.curtain__word', {scale:1.25, opacity:0, filter:'blur(8px)', duration:.7, ease:'power2.in'}, '<')
      .set(curtain, {display:'none'})
      .add(heroIntro(), '-=.55');
    return tl;
  }

  /* ============================================================
     HERO INTRO
     ============================================================ */
  function heroIntro(){
    const tl = gsap.timeline();
    // background pushes in (slow cinematic scale settle)
    tl.fromTo(heroBg,
      { scale:1.14, opacity:0 },
      { scale:1, opacity:1, duration:1.7, ease:'expo.out' }, 0);
    // title letters
    const lines = document.querySelectorAll('.hero__title .word span');
    tl.fromTo(lines, { yPercent:120, rotate:9 }, { yPercent:0, rotate:0, duration:.95, ease:'power4.out', stagger:.035 }, .45);
    tl.fromTo('.hero__slogan', {opacity:0, y:18}, {opacity:1, y:0, duration:.7, ease:'power3.out'}, .35);
    tl.fromTo('.hero__sub', {opacity:0, y:18}, {opacity:1, y:0, duration:.7, ease:'power3.out'}, 1.0);
    tl.fromTo('.hero__cta-wrap', {opacity:0, y:22}, {opacity:1, y:0, duration:.7, ease:'power3.out'}, 1.1);
    tl.fromTo('.scroll-hint', {opacity:0}, {opacity:1, duration:.6}, 1.3);
    return tl;
  }

  /* ============================================================
     HERO PARALLAX
     ============================================================ */
  function heroParallax(){
    if(REDUCED) return;
    // background drifts up + scales slightly as you leave the hero
    gsap.fromTo('.hero__bgimg', {yPercent:0}, { yPercent:-8, scale:1.08, ease:'none',
      scrollTrigger:{ trigger:'.hero', start:'top top', end:'bottom top', scrub:true }});
    gsap.to('.hero__content', { yPercent:-30, opacity:0, ease:'none',
      scrollTrigger:{ trigger:'.hero', start:'25% top', end:'bottom top', scrub:true }});
    // subtle pointer parallax on the can/background
    const hero=document.querySelector('.hero');
    hero.addEventListener('mousemove', e=>{
      const mx=(e.clientX/window.innerWidth-.5), my=(e.clientY/window.innerHeight-.5);
      gsap.to('.hero__bgimg', {x:mx*-18, y:my*-12, duration:1, ease:'power3.out'});
    });
  }

  /* ============================================================
     LIGHTNING FLICKER — storm strikes brighten the hero
     ============================================================ */
  function lightning(){
    if(REDUCED || !heroBg) return;
    function strike(){
      const tl=gsap.timeline();
      tl.to(heroBg,{filter:'brightness(1.55) contrast(1.05)',duration:.06,ease:'none'})
        .to(heroBg,{filter:'brightness(1)',duration:.12,ease:'none'})
        .to(heroBg,{filter:'brightness(1.35)',duration:.05,ease:'none'},'+=.04')
        .to(heroBg,{filter:'brightness(1)',duration:.3,ease:'power2.out'});
      gsap.delayedCall(2.2+Math.random()*4.2, strike);
    }
    gsap.delayedCall(2.0, strike);
  }

  /* ============================================================
     MAGNETIC BUTTONS
     ============================================================ */
  function magnetic(){
    if(REDUCED) return;
    document.querySelectorAll('.btn-magnetic').forEach(btn=>{
      const s=0.4;
      btn.addEventListener('mousemove', e=>{
        const r=btn.getBoundingClientRect();
        gsap.to(btn,{x:(e.clientX-(r.left+r.width/2))*s, y:(e.clientY-(r.top+r.height/2))*s, duration:.5, ease:'power3.out'});
      });
      btn.addEventListener('mouseleave', ()=> gsap.to(btn,{x:0,y:0,duration:.7,ease:'elastic.out(1,.35)'}));
    });
  }

  /* ============================================================
     PRODUCT — scroll-scrubbed 12-frame canvas sequence
     ============================================================ */
  function productSequence(){
    const canvas=document.querySelector('.product__canvas');
    if(!canvas) return;
    const ctx=canvas.getContext('2d');
    const COUNT=12;
    const frames=[];
    const state={ i:0 };
    const ZOOM=1.08; // crop edges (hides the corner watermark)

    for(let k=0;k<COUNT;k++){
      const img=new Image();
      img.src=`assets/frames/f${String(k+1).padStart(2,'0')}.png`;
      frames[k]=img;
    }

    function dpr(){ return Math.min(window.devicePixelRatio||1, 2); }
    function resize(){
      const r=canvas.getBoundingClientRect();
      const d=dpr();
      canvas.width=Math.max(1, Math.round(r.width*d));
      canvas.height=Math.max(1, Math.round(r.height*d));
      ctx.setTransform(d,0,0,d,0,0);
      render();
    }
    function render(){
      const idx=Math.max(0,Math.min(COUNT-1,Math.round(state.i)));
      const img=frames[idx];
      if(!img||!img.complete||!img.naturalWidth) return;
      const d=dpr();
      const cw=canvas.width/d, ch=canvas.height/d;
      const iw=img.naturalWidth, ih=img.naturalHeight;
      const scale=Math.max(cw/iw, ch/ih)*ZOOM;
      const dw=iw*scale, dh=ih*scale;
      ctx.clearRect(0,0,cw,ch);
      ctx.drawImage(img,(cw-dw)/2,(ch-dh)/2,dw,dh);
    }

    // first paint when frame 1 ready
    if(frames[0].complete && frames[0].naturalWidth) resize();
    else frames[0].addEventListener('load', resize, {once:true});
    window.addEventListener('resize', resize);

    // scrub frame index to scroll (can stays centred via cover-draw)
    gsap.to(state, { i:COUNT-1, ease:'none', onUpdate:render,
      scrollTrigger:{ trigger:'.product', start:'top top', end:'bottom bottom', scrub: REDUCED?true:0.3 }});
    // gentle centred scale-in through the first part of the section
    gsap.fromTo('.product__canvas', {scale:1.12}, {scale:1.0, ease:'none',
      scrollTrigger:{ trigger:'.product', start:'top top', end:'55% bottom', scrub:true }});

    // refresh once all frames decoded
    Promise.all(frames.map(f=> f.complete? Promise.resolve() : new Promise(r=>{ f.onload=f.onerror=r; })))
      .then(()=>{ resize(); ScrollTrigger.refresh(); });

    // attributes reveal
    gsap.fromTo('.attr--caf', {opacity:0, x:-50}, {opacity:1, x:0, ease:'power3.out', duration:.6,
      scrollTrigger:{ trigger:'.product', start:'24% top', toggleActions:'play none none reverse' }});
    gsap.fromTo('.attr--sugar', {opacity:0, x:50}, {opacity:1, x:0, ease:'power3.out', duration:.6,
      scrollTrigger:{ trigger:'.product', start:'52% top', toggleActions:'play none none reverse' }});
    gsap.fromTo('.product__eyebrow', {opacity:0, y:-20}, {opacity:1, y:0, duration:.6,
      scrollTrigger:{ trigger:'.product', start:'top top', toggleActions:'play none none reverse' }});
  }

  /* ============================================================
     FLAVORS — pinned horizontal + ambient hue
     ============================================================ */
  function flavors(){
    const track=document.querySelector('.flavors__track');
    const panels=document.querySelectorAll('.flavor');
    if(!track||!panels.length) return;
    const n=panels.length;
    const root=document.documentElement;
    const colors=[...panels].map(p=>p.dataset.amb||'#9D00FF');
    const bars=document.querySelectorAll('.flavors__progress i b');

    function lerpColor(a,b,t){
      const pa=hex(a),pb=hex(b);
      return `rgb(${Math.round(pa[0]+(pb[0]-pa[0])*t)},${Math.round(pa[1]+(pb[1]-pa[1])*t)},${Math.round(pa[2]+(pb[2]-pa[2])*t)})`;
    }
    function hex(h){ h=h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }

    gsap.to(track, { xPercent:-100*(n-1), ease:'none',
      scrollTrigger:{ trigger:'.flavors', start:'top top', end:'bottom bottom', scrub: REDUCED?false:.8,
        onUpdate:(self)=>{
          const p=self.progress*(n-1);
          const i=Math.min(n-2,Math.floor(p)); const t=p-i;
          const c=lerpColor(colors[i],colors[i+1],t);
          root.style.setProperty('--amb', c);
          bars.forEach((b,bi)=>{
            let f=0; if(bi<p) f=1; else if(bi<=p) f=p-bi; else f=0;
            if(bi===Math.round(p)) f=1;
            gsap.set(b,{scaleX: bi<=p? Math.min(1,Math.max(p-bi,0)+ (bi<p?1:0)) : 0});
          });
        }}});
    // simple progress fill
    gsap.to({}, {scrollTrigger:{ trigger:'.flavors', start:'top top', end:'bottom bottom', scrub:true,
      onUpdate:(self)=>{ const p=self.progress*n; bars.forEach((b,bi)=> gsap.set(b,{scaleX: gsap.utils.clamp(0,1, p-bi)})); }}});

    // per panel inner reveal + can parallax
    panels.forEach((panel,i)=>{
      const media=panel.querySelector('.flavor__media img');
      const txt=panel.querySelectorAll('.flavor__no,.flavor__name,.flavor__desc,.flavor__tags');
      gsap.fromTo(txt,{opacity:0,y:40},{opacity:1,y:0,duration:.7,stagger:.06,ease:'power3.out',
        scrollTrigger:{ trigger:'.flavors', start: (i===0?'top top':`${(i/n)*100-6}% top`), toggleActions:'play none none reverse'}});
      if(media&&!REDUCED){
        gsap.fromTo(media,{rotateZ:-6,scale:.9},{rotateZ:0,scale:1,ease:'none',
          scrollTrigger:{ trigger:'.flavors', start:`${(i/n)*100-10}% top`, end:`${(i/n)*100+24}% top`, scrub:true }});
      }
    });
  }

  /* ============================================================
     MARQUEE — base loop + scroll velocity reaction
     ============================================================ */
  function marquee(){
    document.querySelectorAll('.marquee__row').forEach((row,idx)=>{
      const dir = row.dataset.dir==='r'? 1 : -1;
      const half = row.scrollWidth/2;
      let x = 0, base = (REDUCED?0:0.55)*dir;
      let boost = 0;
      gsap.ticker.add(()=>{
        x += base + boost;
        if(x<=-half) x+=half; if(x>=0 && dir>0) x-=half;
        row.style.transform = `translate3d(${x}px,0,0) skewX(-7deg)`;
        boost *= 0.9;
      });
      if(lenis){
        lenis.on('scroll', (e)=>{ boost = gsap.utils.clamp(-6,6, (e.velocity||0)*0.25)*dir; });
      } else {
        let last=window.scrollY;
        window.addEventListener('scroll', ()=>{ const dv=window.scrollY-last; last=window.scrollY; boost=gsap.utils.clamp(-6,6,dv*0.3)*dir; }, {passive:true});
      }
    });
  }

  /* ============================================================
     CTA — purple rays
     ============================================================ */
  function ctaRays(){
    const wrap=document.querySelector('.cta__rays'); if(!wrap) return;
    const N=14;
    for(let i=0;i<N;i++){
      const s=document.createElement('span');
      const ang=(i/N)*360;
      s.style.transform=`translateX(-50%) rotate(${ang}deg)`;
      s.style.opacity=(.18+Math.random()*.4).toFixed(2);
      wrap.appendChild(s);
    }
    if(REDUCED) return;
    gsap.to('.cta__rays', {rotate:360, duration:90, ease:'none', repeat:-1, transformOrigin:'50% 55%'});
    gsap.to('.cta__rays span', {opacity:'+=.0', duration:1, repeat:-1, yoyo:true, stagger:{each:.2,from:'random'},
      onRepeat:function(){ this.targets().forEach(t=> gsap.set(t,{opacity:(.15+Math.random()*.45)})); }});
    // reveal
    gsap.fromTo('.cta__title .word span', {yPercent:120, rotate:8}, {yPercent:0, rotate:0, duration:.9, ease:'power4.out', stagger:.03,
      scrollTrigger:{ trigger:'.cta', start:'top 65%' }});
    gsap.fromTo('.cta__sub, .cta__inner .btn', {opacity:0, y:24}, {opacity:1, y:0, duration:.7, ease:'power3.out', stagger:.1,
      scrollTrigger:{ trigger:'.cta', start:'top 55%' }});
  }

  /* ============================================================
     GENERIC REVEALS
     ============================================================ */
  function reveals(){
    gsap.utils.toArray('.reveal').forEach(el=>{
      gsap.to(el,{opacity:1,y:0,duration:.9,ease:'power3.out',
        scrollTrigger:{trigger:el,start:'top 85%'}});
    });
    // stats count
    gsap.utils.toArray('.stat__n em[data-count]').forEach(el=>{
      const end=+el.dataset.count;
      const o={v:0};
      gsap.to(o,{v:end,duration:1.4,ease:'power2.out',snap:{v:1},
        scrollTrigger:{trigger:el,start:'top 85%'},
        onUpdate:()=>{ el.textContent = Math.round(o.v).toLocaleString(); }});
    });
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init(){
    // split kinetic titles
    document.querySelectorAll('[data-split]').forEach(splitLetters);

    heroParallax();
    lightning();
    magnetic();
    productSequence();
    flavors();
    marquee();
    ctaRays();
    reveals();

    if(REDUCED){
      gsap.set('.hero__bgimg',{scale:1,opacity:1});
      gsap.set('.hero__title .word span, .cta__title .word span',{yPercent:0,rotate:0});
      gsap.set('.hero__slogan,.hero__sub,.hero__cta-wrap,.scroll-hint',{opacity:1,y:0});
      ScrollTrigger.refresh();
      return;
    }
    // run loader -> hero
    preload().then(()=>{ runCurtain(); setTimeout(()=>ScrollTrigger.refresh(), 1200); });
  }

  if(document.readyState==='complete') init();
  else window.addEventListener('load', init);
})();
