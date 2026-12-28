// GRIDIRON ON PHONES (#360, v5.48; #439, v5.73): SETTINGS > PLAY shows ENGINE (with the download size) exactly where GRIDIRON can run: a touch phone or tablet, or a computer with a mouse and a wide window.
pp.newFranchise('OF',0);pp.hsSetTab('play');await W(400);
const want=pp.n3CanOffer(),row=document.querySelector('.n3ew'),line=row?row.textContent.replace(/\s+/g,' '):'';
ok(!!row===want&&(!row||/MB/.test(line)),'ENGINE '+(row?'shown with its size ('+line.slice(0,70)+')':'not shown')+' on this device (width '+innerWidth+')');
