// Checks every sum, the random days and the number words, then prints sample sentences. Run: node tests/maths.mjs
import {readFileSync as rd} from "node:fs";
const g=rd(new URL("../game.js",import.meta.url),"utf8").split("let st = {")[0], l=rd(new URL("../lang.js",import.meta.url),"utf8").replace(/^const \$.*$/m,"");
const M=new Function(l+g+";return {L,EN,TL,PT,ES,lig,fem,un,stepsOf,startFill,make,makeDay,result,cratesFor,DAYS}")();
let bad=0,n=0; const ok=(c,...m)=>{n++; if(!c){bad++; if(bad<10)console.log("BAD",...m)}};
const sim=(op,a,b)=>{const f=M.startFill(op,a);let k=op=="x"?a*b:op=="d"?a:0,bag=0,last=op=="x"?0:a;
 for(const s of M.stepsOf(op,a,b)){ok(s.moves.length>0&&s.moves.length<=10,op,a,b);for(const[x,y]of s.moves){x==="k"?k--:f[x]--;y==="g"?bag++:f[y]++;} ok(f.every(v=>v>=0&&v<=10)&&k>=0,"range",op,a,b,f);
  const on=f.reduce((x,y)=>x+y,0); ok(s.n===(op=="d"?k:on),"n",op,a,b,s.n); ok(Math.abs(s.n-last)===(op=="d"?b:s.jump),"jump");last=s.n;}
 const r=M.result(op,a,b),on=f.reduce((x,y)=>x+y,0); if(op=="x")ok(on===r&&k===0&&f.slice(0,a).every(v=>v===b)); if(op=="d")ok(k===0&&f.slice(0,b).every(v=>v===r)&&f.slice(b).every(v=>!v)); if(op=="m")ok(on===r&&bag===b);};
for(let a=1;a<=10;a++)for(let b=1;b<=10;b++){sim("x",a,b);sim("d",a*b,a)}
for(let a=1;a<=100;a++)for(let b=1;b<=a;b++)sim("m",a,b);
for(let i=0;i<30000;i++){const lv=i%3+1,op="xdm"[i%7%3],[a,b]=M.make(op,lv),r=M.result(op,a,b);ok(Number.isInteger(r)&&r>0&&(op!="x"||(a<=10&&b<=10))&&(op!="d"||(b<=10&&r<=10&&a<=100))&&(op!="m"||a<=100),"make",op,lv,a,b)}
for(let i=0;i<4000;i++){const d=M.makeDay(i%4,i%3+1);ok(d.length===5&&new Set(d.map(o=>o.who)).size===5&&new Set(d.map(o=>o.op+o.a+','+o.b)).size===5,'day',JSON.stringify(d))}
const K=o=>Object.entries(o).flatMap(([k,v])=>v&&typeof v=="object"?K(v).split(",").map(x=>k+"."+x):[k]).sort().join();
const base=K({...M.L.en,who:0}); for(const q of ["tl","pt","es"])ok(K({...M.L[q],who:0})===base,"keys",q);
console.log("checks",n,"bad",bad); if(bad)process.exitCode=1;
for(const f of ["EN","TL","PT","ES"])console.log([0,16,20,21,22,26,31,42,57,99,100].map(M[f]).join(", "));
console.log([1,4,10,11,21,24,30,100].map(M.lig).join(", "),"|",[1,2,21,42].map(M.fem).join(", "),"|",[1,21,31].map(M.un).join(", "));
const s=h=>h.replace(/<[^>]+>/g,"");
for(const q of ["en","tl","pt","es"]){const t=M.L[q];for(const [op,a,b] of [["x",4,6],["x",1,1],["d",24,4],["d",2,2],["m",52,17],["m",21,20],["m",9,9]])for(const [v,p] of [[0,t.who[1]],[0,null],[1,null]])console.log(q,t[op](v,a,b,M.result(op,a,b),p).map(s).join(" "))}
