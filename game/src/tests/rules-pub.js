/* v5.31 (#301): the gate's rules check (warn only). firestore.rules is the rules text Build edits; firestore.rules.published is a copy of what
   the owner last published. When they differ, a rules change is waiting for the owner: the gate says so (it never fails on it).
   After the owner publishes, Build copies firestore.rules over firestore.rules.published in the same job that hears it.
   usage: node rules-pub.js [game root, default ../..] */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..','..'));
const rd=f=>{try{return fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n')}catch(e){return null}};
const h=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,10);
const a=rd('firestore.rules'),b=rd('firestore.rules.published');
if(a==null){console.log('WARN RULES no firestore.rules in '+root+' (pass the game folder)');process.exit(0)}
if(b==null){console.log('WARN RULES no firestore.rules.published in '+root+': nothing to compare with');process.exit(0)}
if(a===b){console.log('ok   RULES firestore.rules = the published copy ('+h(a)+')');process.exit(0)}
const la=a.split('\n'),lb=b.split('\n');let i=0;while(i<la.length&&la[i]===lb[i])i++;
console.log('WARN RULES firestore.rules differs from firestore.rules.published (first change at line '+(i+1)+'): owner to publish. Paste in PowerShell:');
console.log('WARN RULES   cd D:\\Pigskin; npx -y firebase-tools deploy --only firestore:rules');
process.exit(0);
