let state={q:'all',sort:'yd',s:'',g:'all',sub:'all'};
const fmt=s=>(s/1048576).toFixed(1)+' МБ';
function initials(a){return a.split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase()}
function hue(a){let h=0;for(const c of a)h=(h*31+c.charCodeAt(0))%360;return h}
function render(){
  let al=DATA.albums.filter(a=>{
    if(state.q==='hires'&&!a.hires)return false;
    if(state.q==='sd'&&a.hires)return false;
    if(state.q==='coll'&&!a.coll)return false;
    if(state.q==='iso'&&!a.iso)return false;
    if(state.q==='wv'&&!a.wv)return false;
    if(state.g!=='all'&&a.genre!==state.g)return false;
    if(state.sub!=='all'&&a.subgenre!==state.sub)return false;
    if(state.s){
      let words=state.s.toLowerCase().split(/\s+/).filter(Boolean);
      const collOnly=words.some(w=>w.startsWith('сбор'));
      if(collOnly)words=words.filter(w=>!w.startsWith('сбор'));
      if(collOnly&&!a.coll)return false;
      if(words.length){
        const s=words.join(' ');
        const hit=(a.artist+' '+a.title).toLowerCase().includes(s)
          ||(a.genre+' '+(a.subgenre||'')).toLowerCase().includes(s)
          ||a.tracks.some(t=>t[0].toLowerCase().includes(s));
        if(!hit)return false;
      }
    }
    return true;
  });
  al.sort((a,b)=>{
    if(state.sort==='az')return a.artist.localeCompare(b.artist,'ru')||a.year-b.year;
    return state.sort==='yu'?a.year-b.year:b.year-a.year;
  });
  const tr=al.reduce((s,a)=>s+a.tracks.length,0);
  const hr=al.filter(a=>a.hires).length;
  const gb=al.reduce((s,a)=>s+a.total,0)/1073741824;
  document.getElementById('stats').innerHTML=
    '<span><b>'+al.length+'</b> '+plural(al.length,'альбом','альбома','альбомов')+'</span>'+
    '<span><b>'+tr+'</b> '+plural(tr,'трек','трека','треков')+'</span>'+
    (hr?'<span class="hi"><b>'+hr+'</b> в Hi-Res</span>':'')+
    '<span><b>'+gb.toFixed(1)+'</b> ГБ</span>';
  document.getElementById('grid').innerHTML=al.map(a=>
    '<div class="card" onclick="openModal(\''+a.id+'\')">'+
      '<div class="cov">'+(a.cover?'<div class="ph" style="position:absolute;inset:0;'+'background:linear-gradient(135deg,hsl('+hue(a.artist)+',45%,32%),hsl('+((hue(a.artist)+60)%360)+',40%,22%))'+'">'+initials(a.artist)+'</div>'+'<img src="'+(a.thumb||a.cover)+'" width="440" height="440" loading="lazy" decoding="async" onerror="this.remove()" alt="">':'<div class="ph" style="background:linear-gradient(135deg,hsl('+hue(a.artist)+',45%,32%),hsl('+((hue(a.artist)+60)%360)+',40%,22%))">'+initials(a.artist)+'</div>')+
      (a.hires?'<span class="badge">HI-RES</span>':'<span class="badge sd">LOSSLESS</span>')+(a.dsdTag?'<span class="badge dsd">'+a.dsdTag+'</span>':'')+(a.bitTag?'<span class="badge bit32">'+a.bitTag+'</span>':'')+(a.iso?'<span class="badge iso">ISO</span>':'')+(a.wv?'<span class="badge wv">.WV</span>':'')+'</div>'+
      '<div class="meta"><div class="art">'+esc(a.artist||'')+(a.coll?' <span class="collTag">сборник</span>':'')+'</div><div class="ttl">'+esc(a.title||'')+'</div>'+
      '<div class="row"><span class="q">'+(a.qlabel||'')+'</span><span>'+a.year+'</span></div></div>'+
    '</div>').join('');
}
function plural(n,a,b,c){n=Math.abs(n)%100;const n1=n%10;if(n>10&&n<20)return c;if(n1>1&&n1<5)return b;if(n1==1)return a;return c}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function openModal(id){
  const a=DATA.albums.find(x=>x.id===id);if(!a)return;
  document.getElementById('mbody').innerHTML=
    '<div class="mhead"><div class="cov2" style="position:relative">'+(a.cover?'<div class="ph" style="position:absolute;inset:0;'+'background:linear-gradient(135deg,hsl('+hue(a.artist)+',45%,32%),hsl('+((hue(a.artist)+60)%360)+',40%,22%))'+'">'+initials(a.artist)+'</div>'+'<img src="'+a.cover+'" data-thumb="'+(a.thumb||a.cover)+'" decoding="async" onerror="this.remove()">':'<div class="ph" style="height:100%;background:linear-gradient(135deg,hsl('+hue(a.artist)+',45%,32%),hsl('+((hue(a.artist)+60)%360)+',40%,22%))">'+initials(a.artist)+'</div>')+'</div>'+
    '<div class="minfo"><div class="a">'+esc(a.artist||'')+'</div><h2>'+esc(a.title||'')+'</h2>'+
    '<div class="sub">Жанр: '+a.genre+' / '+(a.subgenre||'—')+' · '+a.tracks.length+' '+plural(a.tracks.length,'трек','трека','треков')+' · '+fmt(a.total)+ (a.yearNote?'<br>Год: '+a.year+' ('+a.yearNote+')':'')+'</div>'+
    '<span class="pill '+(a.hires?'g':'')+'">'+(a.qlabel||'')+'</span>'+
    (a.coll?'<span class="pill">Сборник</span>':'')+
    (a.hires?'<span class="pill g">Hi-Res</span>':'')+
    (a.dsdTag?'<span class="pill g">'+a.dsdTag+'</span>':'')+
    (a.bitTag?'<span class="pill g">'+a.bitTag+'</span>':'')+
    (a.iso?'<span class="pill g">ISO-образ</span>':'')+
    '<span class="pill">'+(a.fmtLabel||'')+'</span></div></div>'+
    '<div class="tracks"><table><tr><td class="th">#</td><td class="th">Название</td><td class="th sz">Размер</td></tr>'+
    a.tracks.map((t,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(t[0]||'')+'</td><td class="sz">'+fmt(t[1])+'</td></tr>').join('')+
    '</table></div>';
  document.getElementById('ov').classList.add('show');
  document.body.style.overflow='hidden';
}
function closeModal(){document.getElementById('ov').classList.remove('show');document.body.style.overflow=''}
function fillGenre(){
  const gs=[...new Set(DATA.albums.map(a=>a.genre||'—'))].sort();
  const fg=document.getElementById('fgenre');
  fg.innerHTML='<option value="all">Все жанры</option>'+gs.map(g=>'<option value="'+esc(g)+'">'+esc(g)+'</option>').join('');
  fg.value=state.g;
  fillSub();
}
function fillSub(){
  const subs=[...new Set(DATA.albums.filter(a=>state.g==='all'||a.genre===state.g).map(a=>a.subgenre||'—'))].sort();
  const fs=document.getElementById('fsub');
  fs.innerHTML='<option value="all">Все субжанры</option>'+subs.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
  fs.value=state.sub;
  if(![...fs.options].some(o=>o.value===state.sub)){state.sub='all';fs.value='all';}
}
function boot(d){
  DATA=d;
document.getElementById('mbody').addEventListener('error',function(e){var img=e.target;if(img&&img.tagName==='IMG'&&img.dataset.thumb){img.onerror=null;img.src=img.dataset.thumb;}},true);
  fillGenre();
  document.getElementById('fgenre').addEventListener('change',e=>{state.g=e.target.value;state.sub='all';fillSub();render()});
  document.getElementById('fsub').addEventListener('change',e=>{state.sub=e.target.value;render()});
  document.getElementById('q').addEventListener('input',e=>{state.s=e.target.value.trim();render()});
  document.getElementById('sort').addEventListener('change',e=>{state.sort=e.target.value;render()});
  document.querySelectorAll('.chip[data-q]').forEach(c=>c.addEventListener('click',()=>{
    document.querySelectorAll('.chip[data-q]').forEach(x=>{x.classList.remove('on','gold-on')});
    c.classList.add(c.dataset.q==='hires'?'gold-on':'on');state.q=c.dataset.q;render();
  }));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
  render();
}
(async()=>{
try{
const st=document.getElementById('stats');
st.textContent='Загрузка каталога…';
const r=await fetch('data.json');
if(!r.ok)throw new Error('HTTP '+r.status);
const len=+(r.headers.get('content-length')||0);
let text;
const ce=(r.headers.get('content-encoding')||'').toLowerCase();if(r.body&&len&&(ce===''||ce==='identity')){
const rd=r.body.getReader();let buf=new Uint8Array(len);let pos=0;
for(;;){const {done,value}=await rd.read();if(done)break;if(pos+value.length>buf.length){const nb=new Uint8Array(Math.max(buf.length*2,pos+value.length));nb.set(buf);buf=nb;}buf.set(value,pos);pos+=value.length;
st.textContent='Загрузка каталога… '+Math.min(100,Math.round(pos/len*100))+'%';}
text=new TextDecoder('utf-8').decode(buf.subarray(0,pos));
} else { text=await r.text(); }
st.textContent='Обработка каталога…';
boot(JSON.parse(text));
}catch(e){console.error(e);
document.getElementById('stats').innerHTML='<span style="color:#f28b82">Не удалось загрузить каталог: '+e.message+'</span>';}})();
