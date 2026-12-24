const find = s => document.querySelector(s);
const from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const root = 'https://github.com/Ogniopal/OgniForge/releases/';
const key = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEROfC18QcpcBl7Gh/uklnnqJlpGwebKlFY7Yp/XVAq6lOBpxIoHiiLQCLc8VH6aJkNb/nl48HDAmLxsJTCNq/Rw==';
const games = new Map([
 ['Winter Burrow',3008740],['Discounty',2274620],['Best Served Cold',3218530],
 ['Cinnabunny',2794830],['Hello Kitty Island Adventure',2495100],['Tales of Seikyu',2340520],
 ['Shiba Sweet',3015360],['Starsand Island',2966320],['Out and About',1671570],['Moonlight Peaks',2209900]
]);
const norm = s => s.normalize('NFD').toLowerCase().replace(/[\s\u0300-\u036f]/g,'');
function card(item) {
 const [name,id] = [...games].find(([name])=>norm(name)===norm(item.Name) ||
   (name==='Hello Kitty Island Adventure' && item.Name==='Hello Kitty Island Adventur')) || [item.Name,item.SteamAppId];
 const box=document.createElement('article'), link=document.createElement('a');
 link.href=root+'tag/'+encodeURIComponent(item.Tag);
 const img=document.createElement('img');
 img.alt=''; img.loading='lazy';
 function logo(){img.onerror=null;img.className='logo';img.src='OgniForge.png'}
 if(/^\d+$/.test(id)){img.onerror=logo;img.src='https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'+id+'/header.jpg'}
 else logo();
 const title=document.createElement('h3'), info=document.createElement('div'), action=document.createElement('span');
 title.textContent=name;
 info.textContent='Verze '+item.Version;
 action.textContent='Vydání ↗';
 info.append(action);
 if(item.Build && item.Build!==item.Version) info.append(document.createElement('br'),'Hra '+item.Build);
 link.append(img,title,info); box.append(link);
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
 const input=find('input');
 function show(){
  const visible=list.filter(i=>norm(i.Name+' '+i.Version).includes(norm(input.value)));
  find('#count').textContent=visible.length;
  find('#status').textContent=!list.length?'Zatím tu nejsou žádné češtiny.':visible.length?'Češtiny nainstalujete v launcheru. Kliknutím na hru otevřete podrobnosti na GitHubu.':'Nic jsme nenašli. Zkuste kratší název.';
  find('#games').replaceChildren(...visible.map(card));
 }
 input.disabled=false;input.oninput=show;show();
}
load().catch(error=>{console.error(error);find('#status').textContent='Katalog se nepodařilo načíst nebo ověřit. Zkuste obnovit stránku nebo otevřete vydání na GitHubu.'});
