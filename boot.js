
/* one home for everyone's data: older addresses pass their saved planners on to the main address */
(function(){const MAIN='dirasa-app.vercel.app',h=location.hostname;
 if(/\.vercel\.app$/.test(h)&&h!==MAIN){const data={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^isp2[:-]|^isp-bg$/.test(k))data[k]=localStorage.getItem(k)}}catch(e){}
  const keys=Object.keys(data);location.replace('https://'+MAIN+'/'+(keys.length?'#import='+encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(data))))):location.hash));
  document.documentElement.style.visibility='hidden';throw new Error('moving to '+MAIN)}
 // an import link is only held here; the app asks before anything is saved, and it never replaces a planner already in this browser
 if(location.hash.indexOf('#import=')===0){try{const data=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(location.hash.slice(8))))));const keep={};
  for(const k in data){const v=data[k];if(typeof v!=='string'||v.length>3e6)continue;if(/^isp2:[^\s:<>"']{3,120}$/.test(k)){try{const o=JSON.parse(v);if(o&&typeof o==='object'&&Array.isArray(o.courses))keep[k]=v}catch(e){}}}
  if(Object.keys(keep).length)sessionStorage.setItem('isp-import',JSON.stringify(keep))}catch(e){}
  history.replaceState(null,'',location.pathname)}})();
