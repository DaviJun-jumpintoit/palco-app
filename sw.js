/* Palco: funciona sem internet. A versão muda a cada publicação (scripts/publicar-pages.sh troca 0478962-20261203162030). */
const V='palco-0478962-20261203162030';
/* o essencial já vem na primeira visita: abrir, importar Word, PDF e PowerPoint. O leitor de foto (5 MB) fica guardado no primeiro uso. */
const BASE=['./','manifest.webmanifest','icone-192.png','icone-512.png','apple-touch-icon.png','lib/nunito/nunito.css',
 'lib/pdf.js/3.11.174/pdf.min.js','lib/pdf.js/3.11.174/pdf.worker.min.js','lib/mammoth/1.6.0/mammoth.browser.min.js','lib/jszip/3.10.1/jszip.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  /* a página: tenta a versão nova; sem internet, usa a guardada */
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('./',c));return res}).catch(()=>caches.match('./')));return}
  /* bibliotecas, fonte e ícones: o guardado primeiro; o que faltar, busca e guarda */
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})))});
