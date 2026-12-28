// Pure search logic: used by the page and by test.js
const SUFFIX = new Set(['private','pvt','limited','ltd','llp','opc','and','the']);
const words = s => s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(w => w && !SUFFIX.has(w));
const compact = s => s.toUpperCase().replace(/[^A-Z0-9]/g,'');

function parseCSV(text){
  const rows=[]; let row=[], cell='', q=false;
  text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){ if(c!=='"') cell+=c; else if(text[i+1]==='"'){cell+='"';i++;} else q=false; }
    else if(c==='"') q=true;
    else if(c===','){row.push(cell);cell='';}
    else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
    else if(c!=='\r') cell+=c;
  }
  if(cell||row.length){row.push(cell);rows.push(row);}
  const head=rows.shift();
  return rows.map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]||''])));
}

// Edit distance; a swap of two neighbouring letters counts as one mistake
function distance(a,b){
  const d=[...Array(a.length+1)].map((_,i)=>[i]);
  for(let j=1;j<=b.length;j++) d[0][j]=j;
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }
  return d[a.length][b.length];
}

function wordScore(q,w,loose){
  if(q===w) return 1;
  if(w.startsWith(q)) return 0.9;
  const allowed=(q.length<4?0:q.length<8?1:2)+(loose&&q.length>2?1:0);
  if(!allowed) return 0;
  // compare with the whole word, and with its start (half-typed word with a typo)
  const d=Math.min(distance(q,w), distance(q,w.slice(0,q.length))+0.5);
  return d<=allowed ? 0.85-d*0.15 : 0;
}

function nameScore(qw,name,loose){
  const nw=words(name); if(!nw.length) return 0;
  let total=0; const hit=new Set();
  for(const q of qw){
    let best=0,at=-1;
    nw.forEach((w,i)=>{const s=wordScore(q,w,loose); if(s>best){best=s;at=i;}});
    if(!best){total=0;break;}
    total+=best; hit.add(at);
  }
  let score=total ? total/qw.length + 0.1*hit.size/nw.length : 0;
  // missing or extra spaces: "blue peak" finds "Bluepeak"
  const a=qw.join(''), b=nw.join('');
  if(a.length>=5){
    if(b.startsWith(a)) score=Math.max(score,0.92+0.1*a.length/b.length);
    else if(distance(a,b)<=(loose?3:2)) score=Math.max(score,0.6);
  }
  return score;
}

function looksLikeNumber(query){ return (compact(query).match(/\d/g)||[]).length>=4; }

function search(list,query,{state='',status='',loose=false}={}){
  const pool=list.filter(c=>(!state||c.state===state)&&(!status||c.status===status));
  if(!query.trim()) return pool.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>({c,score:0}));
  const out=[];
  if(looksLikeNumber(query)){
    const n=compact(query);
    for(const c of pool){
      let score=0;
      if(c.company_number===n) score=2;
      else if(c.company_number.includes(n)) score=1;
      else if(n.length>=18){const d=distance(n,c.company_number); if(d<=2) score=0.8-d*0.1;}
      if(score) out.push({c,score,by:'number'});
    }
  } else {
    const qw=words(query).slice(0,8); if(!qw.length) return [];
    for(const c of pool){
      const now=nameScore(qw,c.name,loose);
      const old=c.old_name ? nameScore(qw,c.old_name,loose)*0.95 : 0;
      const score=Math.max(now,old);
      if(score) out.push({c,score,by:old>now?'old':'name'});
    }
  }
  return out.sort((a,b)=>b.score-a.score
    || (b.c.status==='Active')-(a.c.status==='Active')
    || a.c.name.localeCompare(b.c.name));
}
if(typeof module!=='undefined') module.exports={parseCSV,search,words,looksLikeNumber};
