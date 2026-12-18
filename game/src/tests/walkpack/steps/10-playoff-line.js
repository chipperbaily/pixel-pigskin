// The playoff record line on the season screens: my score first, the round named, nothing with no playoff games. (Main, #297)
const f=pp.lgPoLine,cf={};
const a=f({poRes:[{r:0,games:[[0,1,21,14]]}],me:0,champ:null},cf),
 b=f({poRes:[{r:0,games:[[0,1,21,14]]},{r:1,games:[[2,0,30,10]]}],me:0,champ:2},cf),
 c=f({poRes:[{r:0,games:[[0,1,21,14]]},{r:1,games:[[0,2,17,13]]},{r:2,games:[[3,0,7,24]]}],me:0,champ:0},cf),
 d=f({poRes:[],me:0},cf);
ok(/won/i.test(a)&&/21-14/.test(a),'won a first-round game: "'+a+'"');
ok(/lost/i.test(b)&&/10-30/.test(b),'lost the second round, my score first: "'+b+'"');
ok(/title|champ/i.test(c)&&/24-7/.test(c),'won the final: "'+c+'"');
ok(d==='','no playoff games: no line ("'+d+'")');
