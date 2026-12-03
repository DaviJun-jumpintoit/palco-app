/* Palco: funciona sem internet. A versão muda a cada publicação (scripts/publicar-pages.sh troca 10efe0b-20261203204838). */
const V='palco-10efe0b-20261203204838';
/* leitor de foto e bibliotecas (pesados): cache à parte, que sobrevive às publicações. Biblioteca com versão nova tem caminho novo e é baixada.
   Se um arquivo mudar SEM mudar de caminho (ex.: lib/tessdata), subir para palco-lib-v2. */
const LIB='palco-lib-v1';
/* a fonte não tem versão no caminho: fica no cache da página, renovada a cada publicação */
const pesado=u=>/\/lib\/(pdf\.js|mammoth|jszip|tesseract\.js|tesseract-core|tessdata)\//.test(new URL(u,location).pathname);
const cacheDe=u=>caches.open(pesado(u)?LIB:V);
/* o essencial já vem na primeira visita: abrir, importar Word, PDF e PowerPoint. O leitor de foto (5 MB) fica guardado no primeiro uso. */
const BASE=['./','manifest.webmanifest','icone-192.png','icone-512.png','icone-maskable-192.png','icone-maskable-512.png','apple-touch-icon.png','lib/nunito/nunito.css',
 'lib/pdf.js/3.11.174/pdf.min.js','lib/pdf.js/3.11.174/pdf.worker.min.js','lib/mammoth/1.6.0/mammoth.browser.min.js','lib/jszip/3.10.1/jszip.min.js'];
/* guarda o que falta: bibliotecas já guardadas não são baixadas de novo; o resto vem do servidor, sem o cache HTTP */
self.addEventListener('install',e=>{e.waitUntil(Promise.all(BASE.map(async u=>{const c=await cacheDe(u);if(pesado(u)&&await c.match(u))return;
  const res=await fetch(u,{cache:'reload'});if(!res.ok)throw new Error(u+' '+res.status);await c.put(u,res)})).then(()=>self.skipWaiting()))});
/* apaga só os caches antigos do Palco (a origem é dividida com outras páginas); antes, aproveita o leitor já baixado por versões anteriores */
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const lib=await caches.open(LIB);
  for(const k of await caches.keys()){if(!k.startsWith('palco-')||k===V||k===LIB)continue;
    if(!k.startsWith('palco-lib-')){const velho=await caches.open(k);for(const r of await velho.keys())if(pesado(r.url)&&!await lib.match(r))await lib.put(r,await velho.match(r))}
    await caches.delete(k)}
  await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  /* a página: tenta a versão nova; sem internet, usa a guardada */
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put('./',c))}return res}).catch(()=>caches.open(V).then(x=>x.match('./'))));return}
  /* bibliotecas, fonte e ícones: o guardado primeiro; o que faltar, busca e guarda */
  e.respondWith(cacheDe(r.url).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone()).catch(()=>{});return res}))))});
