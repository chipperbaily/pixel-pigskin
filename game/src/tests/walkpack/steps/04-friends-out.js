// FRIENDS signed out (v5.16-v5.20): the screen, the sign-in button, a way home.
const F=pp.FD;F.st='out';F.busy=false;F.list=null;pp.fdShow();await W(300);const e=document.querySelector('#fd');const t=e?e.innerText:'';
ok(!!e&&e.getBoundingClientRect().width>0,'FRIENDS opens signed out');ok(/Google sign-in/.test(t)&&(/SIGN IN WITH GOOGLE/.test(t)||!/^https:/.test(location.href)),'it says friends need a Google sign-in'+(/SIGN IN WITH GOOGLE/.test(t)?' and shows SIGN IN WITH GOOGLE':' (the button shows only on the real https site)'));
ok(/Invite a friend|leaderboard/i.test(t),'it says what FRIENDS does');ok(!!document.querySelector('#fd .rkhome'),'it has HOME at the top right');
