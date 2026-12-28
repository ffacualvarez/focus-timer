/* Focus Timer - service worker
   Estrategia:
   - El HTML va primero a la red: si hay internet, siempre ves la ultima version
     apenas abris la app, sin reinstalar ni reiniciar nada.
   - Si la red no responde en 3,5 segundos o no hay conexion, usa la copia guardada.
   - Los iconos y el manifest salen de la copia guardada al instante y se
     refrescan en segundo plano.
   Resultado: sigue funcionando en modo avion, pero las actualizaciones entran solas.

   Solo hace falta subir el numero de version de abajo si agregas o quitas
   archivos de la lista ASSETS. Para cambios dentro de index.html, no. */
var CACHE = "focus-timer-v4";
var NET_TIMEOUT = 3500;

var ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(CACHE)
      .then(function(c){ return c.addAll(ASSETS); })
      .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

// Pide a la red y guarda una copia fresca.
// fresh = true salta tambien el cache HTTP del navegador, que si no puede
// devolver una pagina vieja sin llegar nunca al servidor.
function fromNetwork(req, fresh){
  var hit = fresh
    ? fetch(req.url, { cache: "no-store", credentials: "same-origin" })
    : fetch(req);
  return hit.then(function(resp){
    if(resp && resp.ok && resp.type !== "opaque"){
      var copy = resp.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); });
    }
    return resp;
  });
}

// Ultimo recurso: la copia guardada, o el index, o un aviso legible
function fromCache(req){
  return caches.match(req, { ignoreSearch: true }).then(function(hit){
    if(hit) return hit;
    return caches.match("./index.html").then(function(h){
      return h || new Response(
        "Sin conexion y sin copia guardada todavia.",
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
      );
    });
  });
}

// HTML: primero la red, con la copia guardada como red de contencion
function networkFirst(req){
  return new Promise(function(resolve){
    var settled = false;
    function finish(r){ if(!settled){ settled = true; resolve(r); } }

    var timer = setTimeout(function(){
      if(!settled) fromCache(req).then(finish);
    }, NET_TIMEOUT);

    fromNetwork(req, true).then(function(resp){
      clearTimeout(timer);
      finish(resp);
    }).catch(function(){
      clearTimeout(timer);
      fromCache(req).then(finish);
    });
  });
}

// Iconos y manifest: la copia guardada al instante, refresco por detras
function cacheFirst(req){
  return caches.match(req, { ignoreSearch: true }).then(function(hit){
    if(hit){
      fromNetwork(req).catch(function(){});
      return hit;
    }
    return fromNetwork(req).catch(function(){ return fromCache(req); });
  });
}

function isDocument(req){
  if(req.mode === "navigate") return true;
  if(req.destination === "document") return true;
  return req.url.split("?")[0].slice(-5) === ".html";
}

self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  if(new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(isDocument(req) ? networkFirst(req) : cacheFirst(req));
});
