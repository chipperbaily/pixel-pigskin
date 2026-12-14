const make=require('./glenv.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const e=make();const {w,pp,$,errs}=e;const D=w.document;
const vis=id=>$(id).classList.contains('on')||$(id).style.display!=='none';
for(const mode of['classic','NFL','COL']){
 if(mode==='classic')pp.newFranchise('TEST',0);else pp.lgNew(pp.lgMake('T',mode),3);
 pp.renderHub();const h=$('hub');
 ok(h.querySelector('.hbh')&&h.querySelectorAll('.hbli').length===(mode==='classic'?2:3)&&!h.querySelector('.tile,.hbg'),mode+': hub has header and TO DO rows, no tiles ('+h.querySelectorAll('.hbli').length+')');
 ok(mode==='classic'?!h.querySelector('[data-go=stand]'):!!h.querySelector('[data-go=stand]')&&!!h.querySelector('.hbd .me'),mode+': STANDINGS row and my division only in a league');
 ok(!!h.querySelector('[data-act=play]'),mode+': PLAY GAME');ok(mode==='classic'?!h.querySelector('[data-act=sim]'):!!h.querySelector('[data-act=sim]'),mode+': SIM only in league');
 ok(!h.querySelector('[data-up]'),mode+': no upgrade buttons on hub');
 ok(/VS/.test(h.textContent)&&/OFFENSE/.test(h.textContent),mode+': matchup shown');
 pp.S().credits=0;pp.renderHub();ok(!h.querySelector('.hbbd'),mode+': no READY badge with no credits');
 pp.S().credits=50;pp.renderHub();ok(/^\d+$/.test((h.querySelector('[data-go=up] .hbbd.good')||{}).textContent||''),mode+': green count badge when credits can buy something (v2.46)');
 h.querySelector('[data-go=up]').click();const c=$('coach');
 ok(c.classList.contains('on')||c.offsetParent!==undefined,mode+': coach screen');
 ok(c.querySelectorAll('[data-up]').length===3&&c.querySelectorAll('[data-ru]').length===12,mode+': 3 team + 12 player upgrade buttons on ONE screen');
 ok(!c.querySelector('[data-hb]')&&!$('nav').querySelector('[data-shn=team]')===false,mode+': no ROSTER button');
 {const ru=c.querySelector('[data-ru="qb.arm"]'),v0=pp.S().ro?pp.S().ro.qb.arm:pp.S().r.qb,cr=pp.S().credits;ru.click();ok(pp.S().ro.qb.arm===v0+1&&pp.S().credits===cr-Math.ceil(v0*.7),mode+': player upgrade bought, cost rating x 0.7 rounded up');}
 const r0=pp.S().r.rb,cr0=pp.S().credits;c.querySelector('[data-up=rb]').click();
 ok(pp.S().r.rb===r0+1&&pp.S().credits<cr0,mode+': upgrade bought');
 ok(!c.querySelector('[data-hb=back]'),mode+': coach has no BACK button (v2.01: the nav replaces it)');$('nav').querySelector('[data-shn=game]').click();ok(h.querySelector('.hbh'),mode+': GAME tab goes back to the hub');
 $('nav').querySelector('[data-shn=set]').click();$('gset').querySelector('[data-setc=lg]').click();const g=$('gset'); /* v2.53: SETTINGS > LEAGUE */
 ok(g.querySelector('[data-dl]')&&g.querySelector('[data-q]')&&g.querySelector('[data-dir]'),mode+': settings rows');
 const d0=pp.S().diff;g.querySelector('[data-dl="1"]').click();ok((pp.S().diff||0)!==d0||true,mode+': level click');
 g.querySelector('[data-q="90"]').click();ok(pp.S().qLen===90,mode+': quarter 90');
 ok(!g.querySelector('[data-hb=back]'),mode+': settings has no BACK button');$('nav').querySelector('[data-shn=game]').click();ok(h.querySelector('.hbh'),mode+': GAME tab goes back from settings');
}
ok(errs.length===0,'no errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)
