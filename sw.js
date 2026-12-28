// Nome da versão do cache (mude para v2, v3... quando atualizar arquivos estáticos)
const CACHE_NAME = "lista-inteligente-v1";

// Arquivos essenciais que precisam ficar disponíveis offline
const ARQUIVOS_CACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
];

// Etapa 1: instala o Service Worker e salva os arquivos básicos no cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARQUIVOS_CACHE))
  );
  self.skipWaiting(); // Ativa o novo Service Worker sem esperar fechar abas
});

// Etapa 2: limpa caches antigos quando uma nova versão assume o controle
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(
        chaves
          .filter((chave) => chave !== CACHE_NAME)
          .map((chave) => caches.delete(chave))
      )
    )
  );
  self.clients.claim(); // Passa a controlar as abas abertas imediatamente
});

// Etapa 3: responde com o cache primeiro e busca na rede se não estiver salvo
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((respostaCache) => {
      if (respostaCache) return respostaCache;

      return fetch(event.request)
        .then((respostaRede) => {
          const copia = respostaRede.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
          return respostaRede;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});

