const find = s => document.querySelector(s);
const from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const root = 'https://github.com/Ogniopal/OgniForge/releases/';
const key = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEROfC18QcpcBl7Gh/uklnnqJlpGwebKlFY7Yp/XVAq6lOBpxIoHiiLQCLc8VH6aJkNb/nl48HDAmLxsJTCNq/Rw==';
const names = new Map([['Winter burrow','Winter Burrow'],['Best served cold','Best Served Cold'],['Cinna bunny','Cinnabunny'],['Hello Kitty Island Adventur','Hello Kitty Island Adventure'],['Shiba sweet','Shiba Sweet'],['OutAndAbout','Out and About']]);
const norm = s => s.normalize('NFD').toLowerCase().replace(/[\s\u0300-\u036f]/g,'');
function gameName(item){
 const name=item.Name.trim().replace(/\s*[-–—]\s*čeština$/iu,'').trim();
 return names.get(name)||name;
}
function anchor(item){
 const slug=gameName(item).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 return 'cestina-'+(slug?slug+'-':'')+(item.SteamAppId||item.Id);
}
function card(item) {
 const name=gameName(item), id=item.SteamAppId;
 const box=document.createElement('article'), link=document.createElement('a');
 box.id=anchor(item);
 link.href=root+'tag/'+encodeURIComponent(item.Tag);
 const img=document.createElement('img');
 img.alt=''; img.loading='lazy';
 function logo(){img.onerror=null;img.className='logo';img.src='OgniForge.png'}
 if(/^\d+$/.test(id)){
   const base='https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'+id+'/';
   const urls=[base+'header.jpg','https://cdn.cloudflare.steamstatic.com/steam/apps/'+id+'/library_hero.jpg'];
   if(/^[a-f0-9]{40}$/i.test(item.HeaderFolder))urls.unshift(base+item.HeaderFolder+'/header.jpg');
   img.onerror=()=>{if(urls.length)img.src=urls.shift();else logo()};
   img.src=urls.shift();
 }
 else logo();
 const title=document.createElement('h3'), info=document.createElement('div'), action=document.createElement('span');
 title.textContent=name+' - čeština';
 info.textContent=(id?'Steam · ':'PC · ')+'Verze '+item.Version;
 action.textContent='Vydání ↗';
 info.append(action);
 if(item.Build && item.Build!==item.Version) info.append(document.createElement('br'),'Hra '+item.Build);
 link.append(img,title,info); box.append(link);
 const jump=document.createElement('a');
 jump.className='permalink';jump.href='#'+box.id;jump.textContent='Odkaz na češtinu';
 jump.setAttribute('aria-label','Odkaz na češtinu pro '+name);
 box.append(jump);
 return box;
}
async function load(){
 const response=await fetch('./catalog.json',{cache:'no-store'});
 if(!response.ok) throw Error('HTTP '+response.status);
 const {Data,Signature}=await response.json(), data=from64(Data);
 const pub=await crypto.subtle.importKey('spki',from64(key),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pub,from64(Signature),data)) throw Error('Podpis');
 const items=JSON.parse(new TextDecoder().decode(data));
 const app=items.find(i=>i.Launcher);
 if(app && /^ogniforge-[\d-]+$/.test(app.Tag) && app.Url===root+'download/'+app.Tag+'/OgniForge-User-Setup.exe'){
   find('#download').href=app.Url;
   find('#download').textContent='↓  Stáhnout launcher pro Windows';
   find('#size').textContent='· '+Math.ceil(app.Size/1048576)+' MB';
 }
 const list=items.filter(i=>!i.Launcher).sort((a,b)=>a.Name.localeCompare(b.Name,'cs'));
 const input=find('#hry input');
 window.dispatchEvent(new CustomEvent('catalogready',{detail:list.flatMap(i=>[i.Name,gameName(i)])}));
 function show(){
  const visible=list.filter(i=>norm(gameName(i)+' čeština '+i.Version).includes(norm(input.value)));
  find('#count').textContent=visible.length;
  find('#status').textContent=!list.length?'Zatím tu nejsou žádné češtiny.':visible.length?'Neoficiální české překlady pro Windows stáhnete v OgniForge Launcheru v nabídce „Češtiny a aktualizace“. Kliknutím na obrázek otevřete vydání na GitHubu.':'Nic jsme nenašli. Zkuste kratší název.';
  find('#games').replaceChildren(...visible.map(card));
 }
 input.disabled=false;input.oninput=show;show();
 function jumpToGame(){
  const target=location.hash.slice(1);
  if(!target.startsWith('cestina-'))return;
  if(input.value&&!document.getElementById(target)){input.value='';show()}
  document.getElementById(target)?.scrollIntoView({block:'center'});
 }
 window.addEventListener('hashchange',jumpToGame);
 jumpToGame();
}
load().catch(error=>{console.error(error);find('#status').textContent='Katalog se nepodařilo načíst nebo ověřit. Zkuste obnovit stránku nebo otevřete vydání na GitHubu.'});
