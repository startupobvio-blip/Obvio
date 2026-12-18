try{var t=localStorage.obvio_theme;if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}
/* Red de seguridad: si la app no logra arrancar, en vez de quedarse "cargando" muestra qué pasó y cómo salir */
(function(){
 var logs=[];
 window.addEventListener("error",function(e){logs.push((e.message||"error")+(e.filename?" ("+String(e.filename).split("/").pop()+")":""))},true);
 document.addEventListener("securitypolicyviolation",function(e){logs.push("Bloqueado por la política de seguridad: "+e.violatedDirective+" -> "+(e.blockedURI||"?"))});
 window.addEventListener("unhandledrejection",function(e){logs.push("Error: "+(e.reason&&e.reason.message||e.reason))});
 function reset(){var p=[];
  try{p.push(caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}))}catch(e){}
  try{p.push(navigator.serviceWorker.getRegistrations().then(function(r){return Promise.all(r.map(function(x){return x.unregister()}))}))}catch(e){}
  try{Object.keys(localStorage).filter(function(x){return x.indexOf("sb-")===0}).forEach(function(x){localStorage.removeItem(x)})}catch(e){}
  return Promise.all(p).catch(function(){})}
 window.__obvioReiniciar=reset;
 /* Enlace de rescate: abre  .../Obvio-/?reiniciar=1  y la app borra su caché y se reinicia sola */
 if(/[?&]reiniciar=1/.test(location.search)){reset().then(function(){location.replace(location.pathname)});return}
 var en=false;try{en=String(localStorage.obvio_lang||navigator.language||"es").toLowerCase().indexOf("en")===0}catch(e){}
 var T=en?{t:"We couldn't load Obvio!",p:"Something is preventing the app from starting. Try again, or restart the app.",r:"Try again",s:"Restart the app"}:{t:"No pudimos cargar Obvio!",p:"Algo impide que la app arranque. Intenta de nuevo o reinicia la app.",r:"Reintentar",s:"Reiniciar la app"};
 setTimeout(function(){
  if(window.__obvioListo)return;
  var sp=document.getElementById("splash");
  if(!sp){sp=document.createElement("div");sp.style.cssText="position:fixed;top:0;right:0;bottom:0;left:0;background:#1e5eff;color:#fff;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center";document.body.appendChild(sp)}
  sp.classList.remove("out");sp.style.opacity="1";sp.style.pointerEvents="auto";sp.style.padding="24px";sp.style.textAlign="center";
  while(sp.firstChild)sp.removeChild(sp.firstChild);
  function el(tag,txt,css){var x=document.createElement(tag);if(txt)x.textContent=txt;if(css)x.style.cssText=css;return x}
  sp.appendChild(el("h2",T.t,"margin:0 0 8px;font:800 26px system-ui,sans-serif"));
  sp.appendChild(el("p",T.p,"margin:0 0 14px;max-width:420px"));
  var det=logs.slice(0,6).join("\n");
  if(det)sp.appendChild(el("pre",det,"margin:0 0 16px;max-width:520px;max-height:30vh;overflow:auto;text-align:left;white-space:pre-wrap;word-break:break-word;font-size:12px;background:rgba(0,0,0,.25);padding:10px;border-radius:10px"));
  var b1=el("button",T.r,"margin:4px;padding:12px 18px;border:0;border-radius:12px;font:700 16px system-ui,sans-serif;background:#fff;color:#1e5eff");b1.onclick=function(){location.reload()};
  var b2=el("button",T.s,"margin:4px;padding:12px 18px;border:2px solid #fff;border-radius:12px;font:700 16px system-ui,sans-serif;background:transparent;color:#fff");b2.onclick=function(){reset().then(function(){location.reload()})};
  sp.appendChild(b1);sp.appendChild(b2);
 },window.__obvioMs||9000);
})();
