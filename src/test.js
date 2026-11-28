const {T,make,topicsFor,TOPIC_IDS}=require('./engine.js');
let bad=0,n=0;const fail=(m,q)=>{if(bad++<25)console.log('FAIL',m,JSON.stringify(q))};
for(const id of TOPIC_IDS)for(const cls of ['1-5','6','7','8','9','10','11','12'])for(let l=1;l<=6;l++)for(let i=0;i<60;i++){
  let q;try{q=make(id,l,cls)}catch(e){fail('throw '+e.message,{id,l});continue}
  n++;const txt=JSON.stringify(q);
  if(/NaN|undefined|Infinity|null/.test(txt))fail('bad text',q);
  if(new Set(q.opts).size!==q.opts.length||!q.opts.includes(q.ans))fail('opts',q);
  if(q.type==='mcq'&&q.opts.length!==4)fail('4opts',q);
  const raw=q.q;
  // independent arithmetic checks
  const m=raw.match(/^(.+) = \?$/);
  if(m&&['add','sub','mul','div','table','bodmas','int','quick','dec'].includes(id)&&q.type==='mcq'){
    try{const e=m[1].replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');const v=Math.round(eval(e)*100)/100;if(String(v)!==q.ans)fail('arith '+e+' got '+q.ans+' want '+v,q)}catch(e){fail('eval',q)}}
  if(id==='lin'&&q.type==='mcq'){const mm=raw.match(/Solve: (\d+)x \+ (\d+) = (-?\d+)/);if(mm&&(+mm[1]*+q.ans+ +mm[2])!==+mm[3])fail('lin',q)}
  if(id==='quad'&&q.type==='mcq'){const mm=raw.match(/x² (.) (\d+)x (.) (\d+) = 0/);if(mm){const b=(mm[1]==='−'?-1:1)*mm[2],c=(mm[3]==='−'?-1:1)*mm[4],x=+q.ans;if(x*x+b*x+c!==0)fail('quad',q)}}
}
console.log('checked',n,'bad',bad,'topics',TOPIC_IDS.length);
