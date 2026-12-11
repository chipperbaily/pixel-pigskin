/* v2.30: the three screenshots at 844x390 (LOOK wardrobe step, locker room, settings with the slider) + a few measurements. node shot230.js */
const {chromium}=require('playwright');const {FONT}=require('./uis.js');
const IDX='file:///home/claude/pp/index.html';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(f=>{let s=0;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};const st=document.createElement('style');st.textContent="@font-face{font-family:'Press Start 2P';src:url("+f+") format('woff2')}";const add=()=>document.head.appendChild(st);if(document.head)add();else document.addEventListener('DOMContentLoaded',add)},FONT);
 await p.goto(IDX);await p.waitForTimeout(600);
 await p.evaluate(()=>{__pp.openMenu();document.querySelector('[data-tab=new]').click()});await p.waitForTimeout(150);await p.evaluate(()=>document.querySelector('[data-act2=start]').click());await p.waitForTimeout(500);
 await p.evaluate(()=>{__pp.openMenu();document.querySelector('[data-tab=new]').click()});await p.waitForTimeout(150);
 await p.evaluate(()=>document.querySelector('[data-act2=cust]').click());await p.waitForTimeout(250);
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300);
 await p.click('[data-czstep=ward]');await p.waitForTimeout(300);
 await p.screenshot({path:'s230/look_844x390.png'});
 console.log('look canvas',await p.evaluate(()=>{const c=document.getElementById('czp'),r=c.getBoundingClientRect();return[c.width,c.height,r.width,r.height,devicePixelRatio]}));
 /* locker room */
 await p.evaluate(()=>{__pp.openMenu()});await p.waitForTimeout(100);
 await p.evaluate(()=>{const pp=__pp;pp.lgNew(pp.lgMake('LCK','NFL'),1);pp.openLocker()});await p.waitForTimeout(400);
 await p.screenshot({path:'s230/locker_844x390.png'});
 console.log('locker canvases',await p.evaluate(()=>[...document.querySelectorAll('canvas[data-lkc]')].map(c=>{const r=c.getBoundingClientRect();return[c.width,c.height,r.width,r.height]})));
 await p.evaluate(()=>{__pp.openMenu();__pp.HOME.tab='help';__pp.renderHome()});await p.waitForTimeout(250);await p.evaluate(()=>document.querySelector('#mbody .spdw').scrollIntoView({block:'center'}));await p.waitForTimeout(150);
 await p.screenshot({path:'s230/settings_844x390.png'});
 console.log('errs',errs);
 await b.close()})()
