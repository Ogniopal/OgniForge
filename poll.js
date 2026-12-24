(()=>{
 const api='https://api.github.com/repos/Ogniopal/OgniForge/issues';
 const github='https://github.com/Ogniopal/OgniForge/issues';
 const get=id=>document.getElementById(id);
 const input=get('proposal'),button=get('vote'),note=get('pollstatus'),rank=get('ranking'),refresh=get('refresh');
 const clean=s=>s.trim().replace(/\s+/g,' ');
 const key=s=>clean(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[\s.:_’'–—-]+/g,'');
 const existing=new Set();
 let entries=new Map(), ready=false, busy=false, pending=false;
 async function pages(path){
  const all=[];
  for(let page=1;;page++){
   const r=await fetch(api+path+'&per_page=100&page='+page,{cache:'no-cache',credentials:'omit',signal:AbortSignal.timeout(12000)});
   if(!r.ok)throw Error('GitHub '+r.status);
   const items=await r.json();all.push(...items);
   if(items.length<100)return all;
  }
 }
 async function collect(issues){
  const groups=new Map();
  for(const issue of issues){
   const match=issue.title.match(/^\[Čeština\]\s+(.+)$/iu);
   if(!match||issue.pull_request||issue.user?.type!=='User'||!Number.isSafeInteger(issue.number))continue;
   const name=clean(match[1]), k=key(name);
   if(!k||name.length>90||!/\p{L}|\p{N}/u.test(name))continue;
   const group=groups.get(k)||{name,number:issue.number,voters:new Set()};
   group.number=Math.min(group.number,issue.number);
   group.voters.add(issue.user.id);
   groups.set(k,group);
   if(issue.reactions?.['+1']){
    const votes=await pages('/'+issue.number+'/reactions?content=%2B1');
    for(const v of votes)if(v.user?.type==='User')group.voters.add(v.user.id);
   }
  }
  return groups;
 }
 function update(){
  const k=key(input.value), found=entries.has(k), done=existing.has(k);
  button.disabled=busy||!ready||done||!k||!/[\p{L}\p{N}]/u.test(k);
  button.textContent=done?'Čeština už je v katalogu':found?'Hlasovat přes 👍 na GitHubu ↗':'Navrhnout hru ↗';
  for(const a of rank.children)a.classList.toggle('match',a.dataset.k===k);
 }
 function draw(){
  rank.replaceChildren();
  const sorted=[...entries].filter(([k])=>!existing.has(k)).sort((a,b)=>b[1].voters.size-a[1].voters.size||a[1].name.localeCompare(b[1].name,'cs'));
  for(const [k,g] of sorted){
   const a=document.createElement('a'),count=document.createElement('span');
   a.href=github+'/'+g.number;a.target='_blank';a.rel='noopener';a.dataset.k=k;
   a.textContent=g.name;count.textContent='👍 '+g.voters.size;a.append(count);
   a.title='Hlasovat pro '+g.name+' na GitHubu';rank.append(a);
  }
  if(ready&&!busy)note.textContent=sorted.length?'Klikněte na hru a přidejte 👍 na GitHubu.':'Zatím žádné návrhy. Kterou hru přidáte jako první?';
  update();
 }
 async function loadVotes(){
  if(busy)return;
  busy=refresh.disabled=true;update();note.textContent='Načítám návrhy…';
  try{
   const results=await collect(await pages('?state=open'));
   entries=results;ready=true;busy=false;draw();
  }catch{
   ready=false;note.textContent='Hlasy se nepodařilo obnovit. Zkuste to později nebo otevřete návrhy přímo na GitHubu.';
  }finally{busy=refresh.disabled=false;update()}
 }
 get('suggest').onsubmit=e=>{
  e.preventDefault();update();if(button.disabled)return;
  const name=clean(input.value), g=entries.get(key(name));
  const params=new URLSearchParams({title:'[Čeština] '+name,body:'Navrhuji tuto hru k překladu do češtiny v OgniForge. Pokud ji chcete také, přidejte prosím 👍 k tomuto příspěvku.'});
  pending=true;window.open(g?github+'/'+g.number:github+'/new?'+params,'_blank','noopener');
 };
 rank.onclick=()=>{pending=true};
 window.addEventListener('focus',()=>{if(pending){pending=false;loadVotes()}});
 window.addEventListener('catalogready',e=>{for(const title of e.detail)existing.add(key(title));draw()});
 input.oninput=update;refresh.onclick=loadVotes;loadVotes();
})();
