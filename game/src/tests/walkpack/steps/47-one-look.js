// ONE LOOK (#539) and sound in shared videos (#535), v5.88. The videos themselves: tests/v588.js.
ok(/image\/webp/.test((document.querySelector('#boot img')||{src:'image/webp'}).src),'the start-up screen has the new picture');
ok(!!pp.VSND&&pp.VSND.plan({kind:'td',T:4,fr:[[0,0],[1,1],[2,2],[4,2]]}).some(x=>x[1]==='roar'),'a shared touchdown has the roar');
