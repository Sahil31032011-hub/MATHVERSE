// ===== MATHVERSE question engine (part 1: helpers, basic, arithmetic) =====
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const P=a=>a[R(0,a.length-1)];
const SH=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const F=n=>{if(typeof n==='string')return n;const r=Math.round(n*100)/100;return Object.is(r,-0)?'0':String(r)};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const lcm=(a,b)=>a/gcd(a,b)*b;
const MAG=l=>[10,20,50,100,500,1000][l-1]; // magnitude by level
function num(l,lo=1){return R(lo,MAG(l))}
function mk(q,ans,wr,steps,formula,opt){
  opt=opt||{};ans=F(ans);const set=new Set([ans]);
  const out=[];
  for(const w of wr){const s=F(w);if(!set.has(s)){set.add(s);out.push(s)}}
  let k=1,guard=0;const base=parseFloat(ans);
  while(out.length<3&&guard++<200){
    let s;
    if(isFinite(base)&&!opt.str){const d=(R(1,3)*(guard%2?1:-1))*Math.max(1,Math.round(Math.abs(base)*0.1*k)||k);s=F(base+d);k+=0.3}
    else{s=ans+' '+String.fromCharCode(97+guard)}
    if(!set.has(s)){set.add(s);out.push(s)}
  }
  return {q:q,ans:ans,opts:SH([ans,...out.slice(0,3)]),steps:steps,formula:formula||'',fill:!!opt.fill&&isFinite(base),num:isFinite(base)&&!opt.str}
}
const T={}; // topics: id -> {n:name,g:group,c:min class,f:fn(l,cls)}
const G={A:'Basic Mathematics',B:'Arithmetic',C:'Algebra',D:'Geometry',E:'Mensuration',F:'Trigonometry',G:'Statistics & Probability',H:'Advanced Mathematics',I:'Mental Mathematics'};
function add(id,n,g,c,f,ic){T[id]={id,n,g,c,f,ic:ic||'✦'}}
// ---- A. Basic
add('add','Addition','A',1,l=>{const a=num(l),b=num(l);return mk(`${a} + ${b} = ?`,a+b,[a+b+10,a+b-10,a+b+1,a+b-1],[`Add ${a} and ${b}.`,`${a} + ${b} = ${a+b}`],'a + b',{fill:1})},'+');
add('sub','Subtraction','A',1,l=>{let a=num(l,2),b=num(l);if(b>a)[a,b]=[b,a];return mk(`${a} − ${b} = ?`,a-b,[a-b+10,a-b-10,a-b+1,b-a+a+b],[`Subtract ${b} from ${a}.`,`${a} − ${b} = ${a-b}`],'a − b',{fill:1})},'−');
add('mul','Multiplication','A',1,l=>{const a=R(2,[5,9,12,20,50,99][l-1]),b=R(2,[5,9,12,20,30,60][l-1]);return mk(`${a} × ${b} = ?`,a*b,[a*b+a,a*b-b,a*b+10,a*b-10],[`Multiply ${a} by ${b}.`,`${a} × ${b} = ${a*b}`],'a × b',{fill:1})},'×');
add('div','Division','A',1,l=>{const b=R(2,[5,9,12,20,30,50][l-1]),q=R(2,[9,12,20,50,99,200][l-1]);return mk(`${b*q} ÷ ${b} = ?`,q,[q+1,q-1,q+b,q*2],[`Find how many times ${b} fits in ${b*q}.`,`${b} × ${q} = ${b*q}`],'dividend ÷ divisor = quotient',{fill:1})},'÷');
add('table','Multiplication Tables','A',1,l=>{const t=R(2,[5,10,12,15,19,25][l-1]),k=R(2,[10,10,12,15,19,20][l-1]);return mk(`${t} × ${k} = ?`,t*k,[t*k+t,t*k-t,t*(k+2),t*k+k],[`Use the table of ${t}.`,`${t} × ${k} = ${t*k}`],'Table of n',{fill:1})},'⊞');
add('place','Place Value','A',2,l=>{const d=Math.min(l+2,7);let s='';for(let i=0;i<d;i++)s+=i?R(0,9):R(1,9);const i=R(0,d-1);const dig=+s[i];const pv=Math.pow(10,d-1-i);const v=dig*pv;
  if(dig===0)return T.place.f(l);
  return mk(`What is the place value of ${dig} in ${(+s).toLocaleString('en-IN')} (the ${i+1}${['st','nd','rd'][i]||'th'} digit from left)?`,v,[dig*pv*10,dig*pv/10<1?dig:dig*pv/10,dig,dig*pv*100],[`The digit sits ${d-1-i} places from the right.`,`Place value = ${dig} × ${pv} = ${v}`],'Place value = digit × 10ⁿ')},'#');
add('number','Number System','A',3,l=>{const k=R(0,2);const m=MAG(l);
  if(k===0){const a=R(2,m);return mk(`Which number comes just after ${a}?`,a+1,[a-1,a+2,a],['Next number = number + 1.'],'n + 1',{fill:1})}
  if(k===1){const a=R(2,m)*3;return mk(`The predecessor of ${a} is?`,a-1,[a+1,a-2,a],['Predecessor = n − 1.'],'n − 1',{fill:1})}
  const t=R(1,m),u=R(0,9);const n=t*10+u;return mk(`Round ${n} to the nearest ten.`,Math.round(n/10)*10,[Math.floor(n/10)*10-10,Math.ceil(n/10)*10+10,n,Math.round(n/10)*10+10],[`Look at the units digit (${u}). 5 or more rounds up.`],'Rounding rule',{fill:1})},'∞');
add('fm','Factors and Multiples','A',4,l=>{const n=R(2,[6,10,12,20,30,50][l-1])*P([2,3,4,6]);let c=0;for(let i=1;i<=n;i++)if(n%i===0)c++;
  return mk(`How many factors does ${n} have?`,c,[c+1,c-1,c+2,c*2],[`List all numbers that divide ${n} exactly.`,`Count = ${c}`],'Factor: divides exactly')},'⧉');
add('hcf','HCF','A',5,l=>{const g=R(2,[6,9,12,15,20,30][l-1]),a=g*R(2,9),b=g*R(2,9);const h=gcd(a,b);return mk(`HCF of ${a} and ${b} = ?`,h,[h*2,lcm(a,b),h+1,Math.max(1,h-1)],[`Use prime factorisation or Euclid's algorithm.`,`HCF(${a}, ${b}) = ${h}`],'HCF × LCM = a × b',{fill:1})},'H');
add('lcm','LCM','A',5,l=>{const a=R(2,[6,9,12,15,20,30][l-1]),b=R(2,[6,9,12,15,20,30][l-1]);const m=lcm(a,b);return mk(`LCM of ${a} and ${b} = ?`,m,[a*b===m?m+a:a*b,gcd(a,b),m*2,m+a],[`LCM = (a × b) ÷ HCF`,`(${a} × ${b}) ÷ ${gcd(a,b)} = ${m}`],'LCM = a × b ÷ HCF',{fill:1})},'L');
add('bodmas','BODMAS','A',6,l=>{const a=R(2,12),b=R(2,12),c=R(2,12);const d=R(2,9);let q,v,st;
  const k=l<3?0:l<5?1:2;
  if(k===0){q=`${a} + ${b} × ${c}`;v=a+b*c;st=[`Multiply first: ${b} × ${c} = ${b*c}`,`${a} + ${b*c} = ${v}`]}
  else if(k===1){q=`(${a} + ${b}) × ${c} − ${d}`;v=(a+b)*c-d;st=[`Brackets: ${a+b}`,`${a+b} × ${c} = ${(a+b)*c}`,`− ${d} = ${v}`]}
  else{const e=d*c;q=`${a} × ${b} + ${e} ÷ ${c} − (${d} − 1)`;v=a*b+d-(d-1);st=[`Division: ${e} ÷ ${c} = ${d}`,`Bracket: ${d-1}`,`${a*b} + ${d} − ${d-1} = ${v}`]}
  return mk(`${q} = ?`,v,[v+c,v-b,v+1,v+d],st,'B-O-D-M-A-S order',{fill:1})},'()');
add('int','Integers','A',6,l=>{const m=[9,15,30,60,99,200][l-1],a=R(-m,m),b=R(-m,m);const op=P(['+','−','×']);const v=op==='+'?a+b:op==='−'?a-b:a*b;const bs=b<0?`(${b})`:b;
  return mk(`${a<0?`(${a})`:a} ${op} ${bs} = ?`,v,[-v,v+2,v-2,a+b+(op==='×'?1:0)],[`Apply sign rules carefully.`,`Result = ${v}`],'Same signs: add; (−)×(−)=+',{fill:1})},'±');
add('whole','Whole Numbers','A',6,l=>{const a=R(1,MAG(l)),b=R(1,12);return mk(`Which property gives ${a} × ${b} = ${b} × ${a}?`,'Commutative',['Associative','Distributive','Identity'],['Order does not change a product.'],'a×b = b×a',{str:1})},'W');
add('nat','Natural Numbers','A',6,l=>{const n=R(5,[9,19,49,99,199,499][l-1]);const s=n*(n+1)/2;return mk(`Sum of first ${n} natural numbers = ?`,s,[s+n,n*n,s-n,s+1],[`Use n(n+1)/2.`,`${n} × ${n+1} ÷ 2 = ${s}`],'Sₙ = n(n+1)/2',{fill:1})},'ℕ');
// ---- B. Arithmetic
function frac(a,b){const g=gcd(a,b);return `${a/g}/${b/g}`}
add('frac','Fractions','B',4,l=>{const b=P([2,3,4,5,6,8,10]),d=P([2,3,4,5,6,8,10]);const a=R(1,b),c=R(1,d);const n=a*d+c*b,dn=b*d;
  return mk(`${a}/${b} + ${c}/${d} = ?`,frac(n,dn),[frac(a+c,b+d),frac(Math.abs(a*d-c*b)||1,dn),frac(n+1,dn),frac(n,dn+b)],[`LCD method: (${a}×${d} + ${c}×${b}) / (${b}×${d}) = ${n}/${dn}`,`Simplify → ${frac(n,dn)}`],'a/b + c/d = (ad+bc)/bd',{str:1})},'½');
add('dec','Decimals','B',4,l=>{const a=R(11,99+l*100)/10,b=R(11,99+l*50)/10;const op=P(['+','−','×']);let v=op==='+'?a+b:op==='−'?a-b:a*b;
  return mk(`${a} ${op} ${b} = ?`,v,[v+0.1,v-0.1,v*10,v+1],[`Line up the decimal points (or count decimal places for ×).`,`Answer = ${F(v)}`],'Decimal arithmetic',{fill:1})},'.');
add('pct','Percentages','B',5,l=>{const p=P([5,10,12,15,20,25,30,40,50,60,75]),n=R(2,[5,10,20,40,80,100][l-1])*20;const v=n*p/100;
  return mk(`${p}% of ${n} = ?`,v,[v+p,n-v,v*2,v/2],[`${p}/100 × ${n}`,`= ${v}`],'x% of N = x/100 × N',{fill:1})},'%');
add('ratio','Ratio and Proportion','B',6,l=>{const a=R(2,9),b=R(2,9),k=R(2,[3,5,8,12,20,30][l-1]);const tot=(a+b)*k;
  return mk(`Divide ${tot} in the ratio ${a}:${b}. What is the larger share?`,Math.max(a,b)*k,[Math.min(a,b)*k,tot/2+k,Math.max(a,b)*k+k],[`Total parts = ${a+b}`,`One part = ${tot} ÷ ${a+b} = ${k}`,`Larger share = ${Math.max(a,b)} × ${k}`],'Share = part/total × amount',{fill:1})},':');
add('avg','Average','B',5,l=>{const n=R(3,6),k=R(5,[10,20,40,80,100,200][l-1]);const arr=[];let s=0;for(let i=0;i<n-1;i++){const x=R(k,k*2);arr.push(x);s+=x}const avg=R(k,k*2);const last=avg*n-s;if(last<1)return T.avg.f(l);arr.push(last);
  return mk(`The average of ${arr.slice(0,-1).join(', ')} and x is ${avg}. Find x.`,last,[last+n,last-n,avg,last+avg],[`Total = ${avg} × ${n} = ${avg*n}`,`x = ${avg*n} − ${s} = ${last}`],'Average = Sum ÷ Count',{fill:1})},'x̄');
add('pl','Profit and Loss','B',7,l=>{const cp=R(2,[10,20,40,80,100,200][l-1])*50,p=P([5,10,15,20,25,30]);const profit=P([true,false]);const sp=cp*(profit?100+p:100-p)/100;
  return mk(`An item bought for ₹${cp} is sold at ₹${sp}. ${profit?'Profit':'Loss'} % = ?`,p,[p+5,p-2>0?p-2:p+10,p*2,p+10],[`${profit?'Profit':'Loss'} = ₹${Math.abs(sp-cp)}`,`% = ${Math.abs(sp-cp)}/${cp} × 100 = ${p}%`],'P% = (P / CP) × 100',{fill:1})},'₹');
add('si','Simple Interest','B',7,l=>{const p=R(1,[5,10,20,40,80,100][l-1])*500,r=R(2,12),t=R(1,6);const i=p*r*t/100;
  return mk(`Simple interest on ₹${p} at ${r}% p.a. for ${t} years = ₹?`,i,[i*2,p*r/100,i+p,i/2],[`SI = P×R×T/100`,`${p}×${r}×${t}/100 = ${i}`],'SI = PRT/100',{fill:1})},'₹');
add('ci','Compound Interest','B',8,l=>{const p=R(1,[2,4,8,16,20,40][l-1])*1000,r=P([5,10,20]),t=2;const a=p*Math.pow(1+r/100,t);const ci=Math.round((a-p)*100)/100;
  return mk(`Compound interest on ₹${p} at ${r}% p.a. for 2 years = ₹?`,ci,[p*r*t/100,ci+p,ci*1.1,ci-p*0.01],[`A = P(1+R/100)ⁿ = ${p}×(${(100+r)/100})² = ${F(a)}`,`CI = A − P = ${F(ci)}`],'A = P(1 + R/100)ⁿ',{fill:1})},'⟳');
add('tw','Time and Work','B',8,l=>{const a=P([6,10,12,15,20,30]),b=P([6,10,12,15,20,30]);const t=a*b/(a+b);
  return mk(`A finishes a job in ${a} days, B in ${b} days. Together they take (days)?`,t,[(a+b)/2,a+b,a*b/(a+b)+1],[`Rate together = 1/${a} + 1/${b}`,`Time = ${a}×${b}/(${a}+${b}) = ${F(t)}`],'T = ab/(a+b)',{fill:1})},'⏱');
add('sdt','Speed, Distance and Time','B',6,l=>{const s=R(2,[6,10,20,40,60,90][l-1])*5,t=R(2,[5,6,8,10,12,15][l-1]);const k=P(['d','s','t']);
  if(k==='d')return mk(`A car at ${s} km/h travels for ${t} h. Distance (km)?`,s*t,[s+t,s*t+s,s*t-t,s*t*2],[`Distance = Speed × Time`,`${s} × ${t} = ${s*t}`],'D = S × T',{fill:1});
  if(k==='s')return mk(`A car covers ${s*t} km in ${t} h. Speed (km/h)?`,s,[s*2,s+t,s-t>0?s-t:s+5],[`Speed = Distance ÷ Time`,`${s*t} ÷ ${t} = ${s}`],'S = D ÷ T',{fill:1});
  return mk(`A car at ${s} km/h covers ${s*t} km. Time (h)?`,t,[t+1,t*2,Math.max(1,t-1)],[`Time = Distance ÷ Speed`,`${s*t} ÷ ${s} = ${t}`],'T = D ÷ S',{fill:1})},'🚗');
add('unit','Unitary Method','B',5,l=>{const n=R(3,12),c=R(2,[9,20,50,90,150,300][l-1]),m=R(2,12);return mk(`${n} pens cost ₹${n*c}. Cost of ${m} pens = ₹?`,m*c,[n*c+m,m*c+c,(n+m)*c,c],[`1 pen = ${n*c} ÷ ${n} = ₹${c}`,`${m} pens = ${m} × ${c} = ₹${m*c}`],'Find the value of one unit',{fill:1})},'1');
add('prop','Direct and Inverse Proportion','B',8,l=>{const w=R(2,10),d=R(3,12),w2=R(2,10);const dir=P([true,false]);
  if(dir){const c=R(2,[9,20,40,80,100,200][l-1]);return mk(`If ${w} kg of rice costs ₹${w*c}, then ${w+w2} kg costs ₹?`,(w+w2)*c,[w*c+w2,(w+w2)*c+c,w2*c],[`Direct proportion: cost ∝ weight`,`Cost per kg = ${c}`],'x₁/y₁ = x₂/y₂',{fill:1})}
  const tot=w*d*w2;return mk(`${w*w2} workers finish a job in ${d} days. ${w2} workers take (days)?`,w*d,[d*2,d+w,w2*d],[`Inverse proportion: workers × days = constant = ${w*w2*d}`,`Days = ${w*w2*d} ÷ ${w2} = ${w*d}`],'x₁y₁ = x₂y₂',{fill:1})},'⇄');
// ===== part 2: algebra, geometry, mensuration =====
const sg=n=>n<0?`− ${-n}`:`+ ${n}`;
const co=(c,v)=>c===1?v:c===-1?'−'+v:c+v;
add('var','Variables','C',6,l=>{const x=R(2,[9,12,20,30,50,99][l-1]),a=R(2,9),b=R(1,20);return mk(`If x = ${x}, find ${a}x + ${b}.`,a*x+b,[a*x-b,a+x+b,a*(x+b)],[`Substitute x = ${x}.`,`${a}×${x} + ${b} = ${a*x+b}`],'Substitute the value',{fill:1})},'x');
add('expr','Algebraic Expressions','C',7,l=>{const a=R(2,9),b=R(2,9),c=R(2,9),d=R(1,9);const k=a+c;return mk(`Simplify: ${a}x + ${b} + ${c}x + ${d}. Give the coefficient of x.`,k,[a*c,k+1,k-1],[`Combine like terms: ${a}x + ${c}x = ${k}x`,`Expression = ${k}x + ${b+d}`],'Like terms add',{fill:1})},'𝑥');
add('ident','Algebraic Identities','C',8,l=>{const a=R(2,[9,12,20,30,50,99][l-1]),b=R(1,9);const k=P([0,1]);
  if(k===0)return mk(`(${a}+${b})² = ?`,(a+b)**2,[a*a+b*b,(a+b)*2,a*a+b*b+a*b],[`(a+b)² = a² + 2ab + b²`,`${a*a} + ${2*a*b} + ${b*b} = ${(a+b)**2}`],'(a+b)² = a²+2ab+b²',{fill:1});
  return mk(`${a}² − ${b}² = ?`,(a-b)*(a+b),[(a-b)**2,a*a+b*b,(a+b)**2],[`a² − b² = (a−b)(a+b)`,`(${a-b})(${a+b}) = ${(a-b)*(a+b)}`],'a² − b² = (a−b)(a+b)',{fill:1})},'²');
add('lin','Linear Equations','C',7,l=>{const x=R(-[5,9,12,20,30,50][l-1],[5,9,12,20,30,50][l-1]),a=R(2,9),b=R(1,30);const c=a*x+b;
  return mk(`Solve: ${a}x + ${b} = ${c}`,x,[x+1,-x,x-1,x+a],[`${a}x = ${c} − ${b} = ${c-b}`,`x = ${c-b} ÷ ${a} = ${x}`],'Isolate x',{fill:1})},'=');
add('lin2','Linear Equations in Two Variables','C',9,l=>{const x=R(1,[5,8,10,15,20,30][l-1]),y=R(1,[5,8,10,15,20,30][l-1]);const a=R(1,4),b=R(1,4),c=R(1,4),d=R(1,4);if(a*d-b*c===0)return T.lin2.f(l);
  return mk(`Solve: ${a}x + ${b}y = ${a*x+b*y} and ${c}x + ${d}y = ${c*x+d*y}. Find x + y.`,x+y,[x+y+1,x*y,x-y,x+y-1],[`Solve by elimination / substitution.`,`x = ${x}, y = ${y}`,`x + y = ${x+y}`],'Elimination method',{fill:1})},'⫴');
add('poly','Polynomials','C',9,l=>{const a=R(1,5),b=R(-9,9),c=R(-9,9),x=R(-3,3)+(l>3?R(0,3):0);const v=a*x*x+b*x+c;
  return mk(`Value of p(x) = ${a}x² ${sg(b)}x ${sg(c)} at x = ${x}`,v,[v+a,v-b,a*x+b*x+c,v+2],[`Substitute x = ${x}`,`${a}(${x*x}) + (${b})(${x}) + (${c}) = ${v}`],'p(a) = value at a',{fill:1})},'P');
add('fac','Factorisation','C',8,l=>{const p=R(1,[5,8,10,12,15,20][l-1]),q=R(1,[5,8,10,12,15,20][l-1]);
  return mk(`Factorise x² + ${p+q}x + ${p*q}. What are the factors (x + a)(x + b) with a−b = ?  (a ≥ b)`,Math.abs(p-q),[p+q,p*q,Math.abs(p-q)+1],[`Find two numbers with sum ${p+q} and product ${p*q}`,`They are ${p} and ${q}`,`Difference = ${Math.abs(p-q)}`],'x²+(a+b)x+ab=(x+a)(x+b)',{fill:1})},'⊗');
add('quad','Quadratic Equations','C',10,l=>{const r1=R(-[5,6,8,10,12,15][l-1],[5,6,8,10,12,15][l-1]),r2=R(1,[5,6,8,10,12,15][l-1]);const b=-(r1+r2),c=r1*r2;const big=Math.max(r1,r2);
  return mk(`Larger root of x² ${sg(b)}x ${sg(c)} = 0 is?`,big,[Math.min(r1,r2),-big,big+1,r1+r2],[`Sum of roots = ${r1+r2}, product = ${c}`,`Roots: ${r1}, ${r2}`],'x = [−b ± √(b²−4ac)] / 2a',{fill:1})},'√');
add('exp','Exponents and Powers','C',7,l=>{const b=R(2,[3,5,7,9,10,12][l-1]),m=R(2,6),n=R(2,6);const k=P([0,1]);
  if(k===0)return mk(`${b}^${m} × ${b}^${n} = ${b}^?`,m+n,[m*n,m-n+0,m+n+1,m+n-1],[`Same base: add exponents`,`${m} + ${n} = ${m+n}`],'aᵐ × aⁿ = aᵐ⁺ⁿ',{fill:1});
  return mk(`${b}^${m+n} ÷ ${b}^${n} = ${b}^?`,m,[m+n,m+n+n,n,m+1],[`Same base: subtract exponents`,`${m+n} − ${n} = ${m}`],'aᵐ ÷ aⁿ = aᵐ⁻ⁿ',{fill:1})},'ⁿ');
add('seq','Sequences and Series','C',10,l=>{const a=R(1,20),d=R(2,[5,8,10,12,15,20][l-1]);const n=R(4,10);const s=[0,1,2,3].map(i=>a+i*d);const t=a+(n-1)*d;
  return mk(`Sequence: ${s.join(', ')}, … Find the ${n}th term.`,t,[t+d,t-d,a*n,t+a],[`Common difference d = ${d}`,`aₙ = ${a} + (${n}−1)×${d} = ${t}`],'aₙ = a + (n−1)d',{fill:1})},'⋯');
add('ap','Arithmetic Progressions','C',10,l=>{const a=R(1,15),d=R(2,[5,8,10,12,15,20][l-1]),n=R(5,[10,12,15,20,25,30][l-1]);const s=n*(2*a+(n-1)*d)/2;
  return mk(`Sum of first ${n} terms of AP with a = ${a}, d = ${d}.`,s,[s+n,s-d,n*(a+d),s*2],[`Sₙ = n/2 [2a + (n−1)d]`,`= ${n}/2 × ${2*a+(n-1)*d} = ${s}`],'Sₙ = n/2 [2a+(n−1)d]',{fill:1})},'Σ');
// ---- D. Geometry
add('angles','Lines and Angles','D',6,l=>{const a=R(10,[80,85,88,89,89,89][l-1]);const k=P([0,1,2]);
  if(k===0)return mk(`Complement of ${a}° = ?`,90-a,[180-a,a,90+a,360-a],[`Complementary angles sum to 90°.`,`90 − ${a} = ${90-a}`],'Complement = 90° − θ',{fill:1});
  if(k===1)return mk(`Supplement of ${a}° = ?`,180-a,[90-a,a,360-a,180+a],[`Supplementary angles sum to 180°.`,`180 − ${a} = ${180-a}`],'Supplement = 180° − θ',{fill:1});
  return mk(`Two lines intersect forming an angle of ${a}°. The adjacent angle is?`,180-a,[90-a,a+90,a,360-a],[`Linear pair adds to 180°.`,`180 − ${a} = ${180-a}`],'Linear pair = 180°',{fill:1})},'∠');
add('tri','Triangles','D',6,l=>{const a=R(20,80),b=R(20,Math.min(100,159-a));const c=180-a-b;if(c<=0)return T.tri.f(l);
  return mk(`Angles of a triangle are ${a}° and ${b}°. The third angle is?`,c,[180-a,c+10,c-10,360-a-b],[`Angle sum = 180°.`,`180 − ${a} − ${b} = ${c}`],'Sum of angles = 180°',{fill:1})},'△');
add('quadl','Quadrilaterals','D',8,l=>{const a=R(60,110),b=R(60,110),c=R(60,110);const d=360-a-b-c;if(d<=20||d>=180)return T.quadl.f(l);
  return mk(`Three angles of a quadrilateral are ${a}°, ${b}°, ${c}°. Fourth angle?`,d,[d+10,180-a,d-10,360-a-b],[`Sum of angles = 360°.`,`360 − ${a+b+c} = ${d}`],'Sum = 360°',{fill:1})},'▱');
add('circ','Circles','D',9,l=>{const a=R(20,[60,80,100,120,140,170][l-1]);
  return mk(`An arc subtends ${a*2}° at the centre. Angle at the circumference = ?`,a,[a*2,180-a,a/2,a+10],[`Angle at centre = 2 × angle at circumference.`,`${a*2} ÷ 2 = ${a}`],'Centre angle = 2 × circumference angle',{fill:1})},'◯');
add('poly2','Polygons','D',8,l=>{const n=R(5,[8,10,12,14,16,20][l-1]);const s=(n-2)*180;
  return mk(`Sum of interior angles of a polygon with ${n} sides = ?`,s,[(n-1)*180,n*180,(n-2)*90,s+180],[`(n−2) × 180°`,`(${n}−2) × 180 = ${s}`],'(n−2) × 180°',{fill:1})},'⬡');
add('cong','Congruence','D',7,l=>{const c=P([['SSS','three sides of one triangle equal three sides of another'],['SAS','two sides and the included angle equal'],['ASA','two angles and the included side equal'],['RHS','hypotenuse and one side of right triangles equal']]);
  return mk(`Which rule: ${c[1]}?`,c[0],['SSS','SAS','ASA','RHS','AAA'].filter(x=>x!==c[0]),[`This is the ${c[0]} criterion.`],'SSS, SAS, ASA, RHS',{str:1})},'≅');
add('sim','Similarity','D',10,l=>{const a=R(2,9),k=R(2,[3,4,5,6,8,10][l-1]);
  return mk(`Triangles are similar with scale ratio 1:${k}. A side of 1st triangle is ${a} cm. Matching side of 2nd?`,a*k,[a+k,a*k*k,a*k+1],[`Corresponding sides are in the ratio.`,`${a} × ${k} = ${a*k}`],'Corresponding sides proportional',{fill:1})},'∼');
add('coord','Coordinate Geometry','D',9,l=>{const m=[5,8,12,20,30,50][l-1];const x1=R(-m,m),y1=R(-m,m),dx=R(1,m),dy=R(1,m);const x2=x1+dx*2,y2=y1+dy*2;
  return mk(`Midpoint x-coordinate of (${x1}, ${y1}) and (${x2}, ${y2})?`,(x1+x2)/2,[x1+x2,(x1+x2)/2+1,(y1+y2)/2,x2-x1],[`Midpoint = ((x₁+x₂)/2, (y₁+y₂)/2)`,`(${x1}+${x2})/2 = ${(x1+x2)/2}`],'M = ((x₁+x₂)/2, (y₁+y₂)/2)',{fill:1})},'⊹');
add('constr','Geometrical Constructions','D',9,l=>{const q=P([['Bisect a 60° angle: each part measures (°)',30,[60,15,45]],['Angle made by constructing an equilateral triangle (°)',60,[90,45,30]],['Perpendicular bisector divides a segment into parts with ratio (x:1) x =',1,[2,3,0]],['Number of equal angles formed when you trisect 90° each (°)',30,[45,60,15]]]);
  return mk(q[0],q[1],q[2],[`Use compass and straightedge properties.`],'Construction rules',{fill:1})},'✎');
add('thm','Theorems and Proofs','D',9,l=>{const a=R(3,[5,8,12,20,30,50][l-1]);const trip=P([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29]]);const k=R(1,3);const [x,y,z]=trip.map(v=>v*k);
  return mk(`Pythagoras: a right triangle has legs ${x} and ${y}. Hypotenuse = ?`,z,[x+y,z+1,z-1,Math.abs(x-y)],[`c² = a² + b²`,`${x*x} + ${y*y} = ${z*z} → c = ${z}`],'c² = a² + b²',{fill:1})},'∴');
// ---- E. Mensuration
const pi=22/7;
add('perim','Perimeter','E',4,l=>{const a=R(2,[10,15,30,50,80,120][l-1]),b=R(2,[10,15,30,50,80,120][l-1]);const sq=P([0,1]);
  return sq?mk(`Perimeter of a square of side ${a} cm = ? cm`,4*a,[a*a,2*a,a*4+a,3*a],[`P = 4 × side`,`4 × ${a} = ${4*a}`],'P = 4a',{fill:1}):mk(`Perimeter of a rectangle ${a} cm × ${b} cm = ? cm`,2*(a+b),[a*b,a+b,2*a+b,4*(a+b)],[`P = 2(l + b)`,`2 × ${a+b} = ${2*(a+b)}`],'P = 2(l+b)',{fill:1})},'▭');
add('area','Area','E',4,l=>{const a=R(2,[10,15,30,50,80,120][l-1]),b=R(2,[10,15,30,50,80,120][l-1]);const k=P([0,1,2]);
  if(k===0)return mk(`Area of rectangle ${a} cm × ${b} cm = ? cm²`,a*b,[2*(a+b),a+b,a*b+a,a*b-b],[`A = l × b`,`${a} × ${b} = ${a*b}`],'A = l × b',{fill:1});
  if(k===1){const e=a*2;return mk(`Area of triangle: base ${e} cm, height ${b} cm = ? cm²`,e*b/2,[e*b,e+b,e*b/2+b],[`A = ½ × b × h`,`½ × ${e} × ${b} = ${e*b/2}`],'A = ½ b h',{fill:1})}
  const r=R(1,[7,14,21,28,35,42][l-1]);const v=Math.round(pi*r*r*100)/100;return mk(`Area of circle with radius ${r} cm (π = 22/7) = ? cm²`,v,[2*pi*r,pi*r,pi*r*r*2,pi*r*r+r],[`A = πr²`,`22/7 × ${r}² = ${F(v)}`],'A = πr²',{fill:1})},'▦');
add('sa','Surface Area','E',8,l=>{const a=R(2,[6,9,12,15,20,30][l-1]);const k=P([0,1]);
  if(k===0)return mk(`Total surface area of a cube of edge ${a} cm = ? cm²`,6*a*a,[4*a*a,a**3,6*a,12*a],[`TSA = 6a²`,`6 × ${a*a} = ${6*a*a}`],'TSA = 6a²',{fill:1});
  const r=7*R(1,3),h=R(2,[8,10,15,20,25,30][l-1]);const v=2*pi*r*(r+h);return mk(`TSA of a cylinder r = ${r} cm, h = ${h} cm (π=22/7) = ? cm²`,v,[2*pi*r*h,pi*r*r*h,2*pi*r*r,pi*r*(r+h)],[`TSA = 2πr(r + h)`,`2×22/7×${r}×${r+h} = ${F(v)}`],'TSA = 2πr(r+h)',{fill:1})},'▣');
add('vol','Volume','E',8,l=>{const a=R(2,[6,9,12,15,20,30][l-1]),b=R(2,12),c=R(2,12);return mk(`Volume of a cuboid ${a}×${b}×${c} cm = ? cm³`,a*b*c,[2*(a*b+b*c+c*a),a+b+c,a*b*c+a,a*b],[`V = l × b × h`,`${a}×${b}×${c} = ${a*b*c}`],'V = lbh',{fill:1})},'▤');
add('d2','2D Shapes','E',5,l=>{const d=R(2,[10,15,30,50,80,120][l-1]);const e=R(2,12);return mk(`Area of a rhombus with diagonals ${d*2} cm and ${e*2} cm = ? cm²`,d*e*2,[d*e*4,d*2+e*2,d*e],[`A = ½ d₁ d₂`,`½ × ${d*2} × ${e*2} = ${d*e*2}`],'A = ½ d₁ d₂',{fill:1})},'◇');
add('d3','3D Shapes','E',6,l=>{const sh=P([['cube',6,12,8],['cuboid',6,12,8],['square pyramid',5,8,5],['triangular prism',5,9,6]]);const k=P([1,2,3]);const nm=['','faces','edges','vertices'][k];
  return mk(`Number of ${nm} in a ${sh[0]}?`,sh[k],[sh[k]+1,sh[k]-1,sh[k]+2,sh[k]*2],[`Euler: F + V − E = 2`,`${sh[0]} has ${sh[1]} faces, ${sh[2]} edges, ${sh[3]} vertices`],'F + V − E = 2',{fill:1})},'◈');
add('cube','Cube','E',7,l=>{const a=R(2,[5,8,10,12,15,20][l-1]);return mk(`Volume of cube with edge ${a} cm = ? cm³`,a**3,[a*a,6*a*a,3*a,a**3+a],[`V = a³`,`${a}³ = ${a**3}`],'V = a³',{fill:1})},'🧊');
add('cuboid','Cuboid','E',7,l=>{const a=R(2,[5,8,10,12,15,20][l-1]),b=R(2,9),c=R(2,9);const v=2*(a*b+b*c+c*a);return mk(`TSA of cuboid ${a}×${b}×${c} cm = ? cm²`,v,[a*b*c,a+b+c,v/2,v+a],[`TSA = 2(lb + bh + hl)`,`2(${a*b} + ${b*c} + ${c*a}) = ${v}`],'TSA = 2(lb+bh+hl)',{fill:1})},'▥');
add('cyl','Cylinder','E',8,l=>{const r=7*R(1,3),h=R(2,[8,10,14,20,28,35][l-1]);const v=pi*r*r*h;return mk(`Volume of cylinder r=${r}, h=${h} (π=22/7) = ?`,v,[2*pi*r*h,pi*r*r,3*v,v+h],[`V = πr²h`,`22/7 × ${r*r} × ${h} = ${F(v)}`],'V = πr²h',{fill:1})},'⌭');
add('cone','Cone','E',9,l=>{const r=7*R(1,3),h=3*R(1,[3,4,5,6,8,10][l-1]);const v=pi*r*r*h/3;return mk(`Volume of cone r=${r}, h=${h} (π=22/7) = ?`,v,[pi*r*r*h,pi*r*h/3,2*v,v+h],[`V = ⅓πr²h`,`⅓ × 22/7 × ${r*r} × ${h} = ${F(v)}`],'V = ⅓πr²h',{fill:1})},'▲');
add('sph','Sphere','E',9,l=>{const r=7*R(1,[1,2,3,3,4,5][l-1]);const v=4/3*pi*r**3;return mk(`Volume of sphere radius ${r} (π=22/7) = ?`,v,[4*pi*r*r,pi*r**3,2/3*pi*r**3,v+r],[`V = 4/3 πr³`,`4/3 × 22/7 × ${r**3} = ${F(v)}`],'V = 4/3 πr³',{fill:1})},'●');
add('hemi','Hemisphere','E',9,l=>{const r=7*R(1,[1,2,3,3,4,5][l-1]);const v=3*pi*r*r;return mk(`Total surface area of a solid hemisphere r=${r} (π=22/7) = ?`,v,[2*pi*r*r,4*pi*r*r,pi*r*r,v+r],[`TSA = 3πr²`,`3 × 22/7 × ${r*r} = ${F(v)}`],'TSA = 3πr²',{fill:1})},'◖');
// ===== part 3: trig, stats, advanced, mental =====
const TR={sin:{30:'1/2',45:'√2/2',60:'√3/2',0:'0',90:'1'},cos:{30:'√3/2',45:'√2/2',60:'1/2',0:'1',90:'0'},tan:{30:'1/√3',45:'1',60:'√3',0:'0'}};
const allv=['0','1/2','√2/2','√3/2','1','1/√3','√3'];
add('trat','Trigonometric Ratios','F',10,l=>{const f=P(['sin','cos','tan']);const as=Object.keys(TR[f]).filter(a=>l>2||(a!=='0'&&a!=='90'));const a=P(as);const ans=TR[f][a];
  return mk(`${f} ${a}° = ?`,ans,allv.filter(v=>v!==ans),[`Use the standard-angle table.`,`${f} ${a}° = ${ans}`],'Standard angle values',{str:1})},'sin');
add('tid','Trigonometric Identities','F',10,l=>{const k=R(0,2);
  if(k===0)return mk(`sin²θ + cos²θ = ?`,1,[0,2,'tanθ'],[`Fundamental Pythagorean identity.`],'sin²θ + cos²θ = 1',{str:1});
  if(k===1)return mk(`1 + tan²θ = ?`,'sec²θ',['cosec²θ','cot²θ','sin²θ','1'],[`Divide sin²+cos²=1 by cos²θ.`],'1 + tan²θ = sec²θ',{str:1});
  return mk(`1 + cot²θ = ?`,'cosec²θ',['sec²θ','tan²θ','cos²θ','1'],[`Divide sin²+cos²=1 by sin²θ.`],'1 + cot²θ = cosec²θ',{str:1})},'≡');
add('hd','Heights and Distances','F',10,l=>{const d=R(1,[5,8,10,15,20,30][l-1])*3;const a=P([30,45,60]);
  const h=a===45?d:a===30?d/Math.sqrt(3):d*Math.sqrt(3);const hv=Math.round(h*100)/100;
  return mk(`From ${d} m away the angle of elevation of a tower's top is ${a}°. Tower height (m, 2 dp)?`,hv,[Math.round(d*Math.sin(a*Math.PI/180)*100)/100,d*2,Math.round(d/Math.tan(a*Math.PI/180)*(a===45?2:1)*100)/100,d+5],[`tan ${a}° = h/${d}`,`h = ${d} × tan ${a}° = ${hv}`],'tan θ = height / distance',{fill:1})},'🗼');
add('itrig','Inverse Trigonometric Functions','F',12,l=>{const f=P([['sin⁻¹(1/2)',30],['cos⁻¹(1/2)',60],['tan⁻¹(1)',45],['sin⁻¹(1)',90],['cos⁻¹(0)',90],['tan⁻¹(√3)',60],['sin⁻¹(√3/2)',60],['cos⁻¹(√3/2)',30]]);
  return mk(`${f[0]} = ? (degrees)`,f[1],[f[1]+15,180-f[1],90-f[1]||45,f[1]*2],[`Principal value from the standard table.`],'Principal value branches',{fill:1})},'⁻¹');
// ---- G
const L=(n,m)=>Array.from({length:n},()=>R(1,m));
add('data','Data Handling','G',4,l=>{const a=L(5,[9,20,50,99,99,99][l-1]);const s=a.reduce((x,y)=>x+y);return mk(`Total of the data ${a.join(', ')} = ?`,s,[s+5,s-5,s+10],[`Add all observations.`],'Σx',{fill:1})},'📋');
add('mean','Mean','G',6,l=>{const n=R(4,7),m=R(3,[9,20,50,99,150,200][l-1]);const k=R(m,m+10);const a=L(n-1,m*2);const t=k*n-a.reduce((x,y)=>x+y);if(t<1)return T.mean.f(l);a.push(t);
  return mk(`Mean of ${SH(a).join(', ')} = ?`,k,[k+1,k-1,k+2,Math.max(...a)],[`Sum = ${k*n}`,`Mean = ${k*n} ÷ ${n} = ${k}`],'Mean = Σx / n',{fill:1})},'μ');
add('median','Median','G',6,l=>{const n=P([5,7,9]);const a=SH([...new Set(L(n*3,[20,40,60,99,99,99][l-1]))]).slice(0,n);if(a.length<n)return T.median.f(l);const s=a.slice().sort((x,y)=>x-y);
  return mk(`Median of ${a.join(', ')} = ?`,s[(n-1)/2],[s[(n-1)/2+1],s[(n-1)/2-1],a[0]===s[(n-1)/2]?s[0]:a[0],s[n-1]],[`Sorted: ${s.join(', ')}`,`Middle value = ${s[(n-1)/2]}`],'Middle value of sorted data',{fill:1})},'M̃');
add('mode','Mode','G',6,l=>{const m=R(2,[9,20,40,60,99,99][l-1]);const a=SH([m,m,m,...L(4,[9,20,40,60,99,99][l-1]).map((x,i)=>x===m?x+1+i:x)]);const cnt={};a.forEach(x=>cnt[x]=(cnt[x]||0)+1);const mo=+Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x])[0];
  return mk(`Mode of ${a.join(', ')} = ?`,mo,[a.find(x=>x!==mo)??mo+1,Math.max(...a)+1,Math.min(...a)-1],[`Mode = most frequent value`,`${mo} appears ${cnt[mo]} times`],'Mode = most frequent',{fill:1})},'Mo');
add('range','Range','G',6,l=>{const a=L(6,[20,40,60,99,150,200][l-1]);const r=Math.max(...a)-Math.min(...a);return mk(`Range of ${a.join(', ')} = ?`,r,[Math.max(...a),r+1,r-1,Math.max(...a)+Math.min(...a)],[`Max = ${Math.max(...a)}, Min = ${Math.min(...a)}`,`Range = ${r}`],'Range = Max − Min',{fill:1})},'↔');
add('bar','Bar Graphs','G',5,l=>{const nm=['Mon','Tue','Wed','Thu'];const v=nm.map(()=>R(2,[9,20,40,60,99,99][l-1]));const i=R(0,3),j=(i+R(1,3))%4;
  return mk(`Books sold: ${nm.map((n,k)=>`${n} ${v[k]}`).join(', ')}. How many more on ${nm[i]} than ${nm[j]}?`,v[i]-v[j],[v[i]+v[j],v[j]-v[i]+1,v[i]],[`Read the bars: ${v[i]} and ${v[j]}`,`${v[i]} − ${v[j]} = ${v[i]-v[j]}`],'Difference of bar heights',{fill:1})},'📊');
add('hist','Histograms','G',9,l=>{const f=L(4,[9,15,20,30,40,60][l-1]);const t=f.reduce((x,y)=>x+y);const cl=['0–10','10–20','20–30','30–40'];const mx=f.indexOf(Math.max(...f));
  return mk(`Class frequencies: ${cl.map((c,i)=>c+': '+f[i]).join(', ')}. Total observations?`,t,[t+4,Math.max(...f),t-1],[`Add all frequencies.`,`Total = ${t}`],'Σf = N',{fill:1})},'▮');
add('prob','Probability','G',9,l=>{const r=R(2,[5,8,10,15,20,30][l-1]),b=R(2,[5,8,10,15,20,30][l-1]);const t=r+b;
  return mk(`A bag has ${r} red and ${b} blue balls. P(red) = ?`,frac(r,t),[frac(b,t),frac(r,b),frac(r+1,t),frac(t-r+1,t)],[`P = favourable / total`,`${r}/${t} = ${frac(r,t)}`],'P(E) = favourable / total',{str:1})},'🎲');
add('rexp','Random Experiments','G',9,l=>{const k=P([['A fair die is rolled. How many outcomes are in the sample space?',6,[3,12,36]],['Two coins are tossed. Number of outcomes?',4,[2,3,8]],['A die is rolled twice. Number of outcomes?',36,[12,6,18]],['Three coins are tossed. Number of outcomes?',8,[6,3,9]],['A card is drawn from a standard deck. Outcomes?',52,[13,26,54]]]);
  return mk(k[0],k[1],k[2],['Count every possible outcome.'],'n(S) = number of outcomes',{fill:1})},'🪙');
// ---- H
add('sets','Sets','H',11,l=>{const a=R(10,[20,30,40,60,90,150][l-1]),b=R(10,[20,30,40,60,90,150][l-1]),c=R(1,Math.min(a,b)-1);
  return mk(`n(A) = ${a}, n(B) = ${b}, n(A∩B) = ${c}. n(A∪B) = ?`,a+b-c,[a+b,a+b+c,a-c,Math.abs(a-b)],[`n(A∪B) = n(A)+n(B)−n(A∩B)`,`${a}+${b}−${c} = ${a+b-c}`],'n(A∪B) = n(A)+n(B)−n(A∩B)',{fill:1})},'∪');
add('func','Relations and Functions','H',11,l=>{const a=R(2,9),b=R(-9,9),x=R(-9,9)+l;const v=a*x+b;return mk(`f(x) = ${a}x ${sg(b)}. f(${x}) = ?`,v,[v+a,a*(x+b),x+b,v-b*2],[`Substitute x = ${x}.`,`${a}(${x}) ${sg(b)} = ${v}`],'f(a): substitute',{fill:1})},'ƒ');
add('lim','Limits','H',11,l=>{const a=R(1,5),k=R(1,[3,4,5,6,8,9][l-1]);const f=P([0,1]);
  if(f===0)return mk(`lim x→${a} (x² − ${a*a})/(x − ${a}) = ?`,2*a,[a,a*a,0,2*a+1],[`Factor: (x−${a})(x+${a})/(x−${a}) = x + ${a}`,`At x = ${a}: ${2*a}`],'a²−b² = (a−b)(a+b)',{fill:1});
  return mk(`lim x→${k} (x² + ${a}x) = ?`,k*k+a*k,[k*k,a*k,k+a,k*k+a*k+1],[`Direct substitution.`,`${k}² + ${a}×${k} = ${k*k+a*k}`],'Direct substitution',{fill:1})},'lim');
add('cont','Continuity','H',12,l=>{const a=R(2,[5,8,10,12,15,20][l-1]),b=R(1,9);return mk(`f(x) = ${a}x + ${b} for x≠2, f(2)=k. Value of k making f continuous at 2?`,2*a+b,[a+b,2*a,2*a+b+1,a*b],[`Continuity: k = lim x→2 f(x)`,`${a}(2)+${b} = ${2*a+b}`],'lim f(x) = f(a)',{fill:1})},'⌇');
add('diff','Differentiation','H',11,l=>{const a=R(2,9),n=R(2,[3,4,5,6,7,8][l-1]),x=R(1,3);const v=a*n*x**(n-1);
  return mk(`If y = ${a}x^${n}, find dy/dx at x = ${x}.`,v,[a*x**n,a*n*x**n,(n-1)*a*x**(n-1),v+a],[`dy/dx = ${a*n}x^${n-1}`,`At x=${x}: ${v}`],'d/dx (xⁿ) = n xⁿ⁻¹',{fill:1})},'d/dx');
add('integ','Integration','H',12,l=>{const n=R(1,[3,4,5,6,7,8][l-1]),a=n+1,lo=1,hi=R(2,3);const k=R(1,5);const v=k*(hi**a-lo**a)/a;if(!Number.isInteger(v*100))return T.integ.f(l);
  return mk(`∫ from 1 to ${hi} of ${k*a}x^${n} dx = ?`,k*(hi**a-1),[k*hi**a,k*a*hi**n,k*(hi**a+1)],[`∫ ${k*a}xⁿ dx = ${k}x^${a}`,`${k}(${hi**a} − 1) = ${k*(hi**a-1)}`],'∫xⁿ dx = xⁿ⁺¹/(n+1)',{fill:1})},'∫');
add('mat','Matrices','H',12,l=>{const m=[5,9,15,20,30,50][l-1];const a=R(1,m),b=R(1,m),c=R(1,m),d=R(1,m),e=R(1,m),f=R(1,m);return mk(`A = [${a} ${b}] and B = [${c} ${d}] are 1×2 matrices. The first element of A + B is?`,a+c,[a+d,b+c,a*c,a+c+1],[`Add corresponding elements.`,`${a} + ${c} = ${a+c}`],'(A+B)ᵢⱼ = Aᵢⱼ + Bᵢⱼ',{fill:1})},'⊞');
add('det','Determinants','H',12,l=>{const m=[5,9,12,15,20,30][l-1];const a=R(1,m),b=R(1,m),c=R(1,m),d=R(1,m);return mk(`|${a} ${b}; ${c} ${d}| (rows separated by ;) = ?`,a*d-b*c,[a*d+b*c,a*c-b*d,b*c-a*d+1,a*b-c*d],[`det = ad − bc`,`${a}×${d} − ${b}×${c} = ${a*d-b*c}`],'|A| = ad − bc',{fill:1})},'|A|');
add('vec','Vectors','H',12,l=>{const m=[5,9,12,15,20,30][l-1];const a=R(1,m),b=R(1,m),c=R(1,m),d=R(1,m);return mk(`Dot product of (${a}, ${b}) and (${c}, ${d}) = ?`,a*c+b*d,[a*d+b*c,a+c+b+d,a*c-b*d,a*c*b*d],[`a·b = a₁b₁ + a₂b₂`,`${a*c} + ${b*d} = ${a*c+b*d}`],'a·b = a₁b₁ + a₂b₂',{fill:1})},'→');
add('d3g','Three-Dimensional Geometry','H',12,l=>{const t=P([[2,3,6,7],[1,2,2,3],[4,4,2,6],[2,6,9,11],[3,4,12,13]]);const k=R(1,3);const [x,y,z,r]=t.map(v=>v*k);
  return mk(`Distance of the point (${x}, ${y}, ${z}) from the origin = ?`,r,[x+y+z,r+1,r-1,x*y*z],[`d = √(x²+y²+z²)`,`√(${x*x}+${y*y}+${z*z}) = √${r*r} = ${r}`],'d = √(x²+y²+z²)',{fill:1})},'⟁');
const fact=n=>n<2?1:n*fact(n-1);
add('pnc','Permutations and Combinations','H',11,l=>{const n=R(4,[6,7,8,9,10,12][l-1]),r=R(2,Math.min(4,n-1));const k=P([0,1]);const p=fact(n)/fact(n-r),c=p/fact(r);
  return k?mk(`ⁿCᵣ with n=${n}, r=${r}: ${n}C${r} = ?`,c,[p,c+n,c*2,n*r],[`C = n! / (r!(n−r)!)`,`= ${c}`],'ⁿCᵣ = n!/(r!(n−r)!)',{fill:1}):mk(`${n}P${r} = ?`,p,[c,p+n,p*2,n*r],[`P = n!/(n−r)!`,`= ${p}`],'ⁿPᵣ = n!/(n−r)!',{fill:1})},'nCr');
add('binom','Binomial Theorem','H',11,l=>{const n=R(3,[4,5,6,7,8,9][l-1]),a=R(1,3);const k=R(1,n-1);const c=fact(n)/(fact(k)*fact(n-k));
  return mk(`Coefficient of x^${k} in (1 + x)^${n} = ?`,c,[c+n,n*k,fact(n),c-1],[`General term: ⁿCₖ xᵏ`,`${n}C${k} = ${c}`],'(1+x)ⁿ = Σ ⁿCₖ xᵏ',{fill:1})},'(a+b)ⁿ');
// ---- I Mental
add('mental','Mental Calculation','I',2,l=>{const a=R(2,[9,19,49,99,99,99][l-1]);const k=P([0,1,2]);
  if(k===0)return mk(`${a} × 9 = ?`,a*9,[a*10+a,a*8,a*9+9],[`${a} × 10 − ${a} = ${a*9}`],'×9 = ×10 − itself',{fill:1});
  if(k===1)return mk(`${a} × 11 = ?`,a*11,[a*10,a*12,a*11+10],[`${a} × 10 + ${a} = ${a*11}`],'×11 = ×10 + itself',{fill:1});
  return mk(`${a}² = ?`,a*a,[a*a+a,a*(a-1),a*2,a*a-a+1],[`Multiply ${a} × ${a}`],'n × n',{fill:1})},'🧠');
add('puzzle','Number Puzzles','I',3,l=>{const a=R(2,[9,12,20,30,50,99][l-1]),b=R(2,9);return mk(`I think of a number, multiply it by ${b}, add ${a} and get ${a+b*(a+3)}. My number?`,a+3,[a+b,a+2,a+4,b+3],[`(${a+b*(a+3)} − ${a}) ÷ ${b} = ${a+3}`],'Work backwards',{fill:1})},'🧩');
add('missing','Missing Numbers','I',2,l=>{const a=R(1,[9,20,40,60,99,99][l-1]),b=R(1,[9,20,40,60,99,99][l-1]);const k=P([0,1]);
  return k?mk(`${a} + ? = ${a+b}`,b,[b+1,b-1,a,b+2],[`${a+b} − ${a} = ${b}`],'Inverse operation',{fill:1}):mk(`? − ${a} = ${b}`,a+b,[b-a,a+b+1,a,a+b-1],[`${b} + ${a} = ${a+b}`],'Inverse operation',{fill:1})},'？');
add('pattern','Number Patterns','I',3,l=>{const a=R(1,9),d=R(2,[5,7,9,12,15,20][l-1]);const m=l>3?R(2,3):1;const s=[0,1,2,3,4].map(i=>m===1?a+i*d:a*Math.pow(m,i));const nx=m===1?a+5*d:a*Math.pow(m,5);
  return mk(`${s.join(', ')}, ?`,nx,[nx+m,nx-1,nx+d,s[4]*2+1],[m===1?`Add ${d} each time.`:`Multiply by ${m} each time.`,`Next = ${nx}`],'Find the rule',{fill:1})},'🔢');
add('logic','Logical Reasoning','I',4,l=>{const n=R(3,[5,6,7,8,9,10][l-1]);return mk(`If ${n} cats catch ${n} mice in ${n} minutes, how many cats catch 100 mice in 100 minutes?`,n,[100,n*2,1,n+1],[`Each cat catches 1 mouse per ${n} minutes.`,`So ${n} cats still do it.`],'Rate reasoning',{fill:1})},'🔍');
add('riddle','Mathematical Riddles','I',4,l=>{const k=P([['I am a two-digit number whose digits sum to 9 and I am the smallest such multiple of 9. I am',18,[27,9,36]],['How many sides do 3 triangles have in total?',9,[6,3,12]],['What comes next: 1, 1, 2, 3, 5, 8, ?',13,[11,12,15]],['A dozen dozen equals',144,[24,122,156]],['The smallest prime number is',2,[1,3,0]],['How many zeros in one thousand?',3,[2,4,5]],['Half of 2 + 2 is',3,[1,2,4]]]);
  return mk(k[0],k[1],k[2],['Think it through step by step.'],'Lateral thinking',{fill:1})},'❓');
add('quick','Quick Calculation','I',2,l=>{const a=R(10,[30,60,99,150,300,500][l-1]),b=R(10,[30,60,99,150,300,500][l-1]);return mk(`${a} + ${b} = ?`,a+b,[a+b+10,a+b-10,a+b+1,a+b-1],[`${a} + ${b} = ${a+b}`],'Round and adjust',{fill:1})},'⚡');
add('memory','Memory Challenges','I',2,l=>{const n=l+2;let s='';for(let i=0;i<n;i++)s+=R(1,9);const sm=[...s].reduce((x,y)=>x+ +y,0);return mk(`Memorise the digits ${s}. What is their sum?`,sm,[sm+1,sm-1,sm+2,sm+3],[`Add digits: ${[...s].join(' + ')} = ${sm}`],'Memorise and add',{fill:1})},'🧿');
add('nseries','Numerical Series','I',5,l=>{const a=R(1,9),k=P([0,1,2]);let s,nx,r;
  if(k===0){s=[1,2,3,4,5].map(i=>i*i+a);nx=36+a;r='Squares plus '+a}else if(k===1){s=[1,2,3,4,5].map(i=>i*(i+1)+a);nx=42+a;r='n(n+1) plus '+a}else{s=[1,2,3,4,5].map(i=>2**i+a);nx=64+a;r='Powers of 2 plus '+a}
  return mk(`${s.join(', ')}, ?`,nx,[nx+1,nx-2,nx+a,nx+10],[`Rule: ${r}`],'Identify the rule',{fill:1})},'∿');

// ===== API =====
const TOPIC_IDS=Object.keys(T);
function classLevel(c){return c==='1-5'?1:+c}
function topicsFor(cls){const c=classLevel(cls);return TOPIC_IDS.filter(id=>T[id].c<=(c===1?5:c))}
function make(id,level,cls,fmt){
  const t=T[id];let q,tries=0;
  do{q=t.f(level,cls);tries++}while((!q||!q.opts||new Set(q.opts).size<4)&&tries<20);
  q.topic=id;q.level=level;q.type='mcq';
  let f=fmt||(Math.random()<0.7?'mcq':P(['tf','fill','tf']));
  if(f==='fill'&&q.fill)q.type='fill';
  else if(f==='tf'&&q.num||f==='tf'&&q.opts.length===4){
    // True/False: assert a candidate answer
    const truth=Math.random()<0.5;const cand=truth?q.ans:q.opts.find(o=>o!==q.ans);
    q.q=/= \?$/.test(q.q)?q.q.replace(/\?$/,cand+'.  True or False?'):q.q.replace(/\??$/,'')+'.  Proposed answer: '+cand+'.  True or False?';
    q.type='tf';q.opts=['True','False'];q.ans=truth?'True':'False';
  }
  return q;
}
const MATCH=[['Area of circle','πr²'],['Perimeter of square','4a'],['Volume of cube','a³'],['Area of triangle','½bh'],['Pythagoras','a²+b²=c²'],['Sum of AP','n/2[2a+(n−1)d]'],['Simple interest','PRT/100'],['Mean','Σx/n'],['Volume of sphere','4/3πr³'],['Quadratic formula','(−b±√D)/2a']];
function makeMatch(){const p=SH(MATCH).slice(0,4);return {type:'match',q:'Match the following',pairs:p,steps:p.map(x=>x[0]+' → '+x[1]),formula:'Formula matching',topic:'mixed',level:3}}
if(typeof module!=='undefined')module.exports={T,G,make,topicsFor,makeMatch,TOPIC_IDS};
