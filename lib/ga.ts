/**
 * GA4 bootstrap. Lessons from Northstar Numbers baked in:
 * - GA gets origin + path only. Query strings and hashes can carry what people typed, so page_location,
 *   page_referrer and every /g/collect hit (sendBeacon/fetch) are cut at the transport.
 * - Every hit carries bet_id, so one shared property can be split by bet as well as by hostname.
 */
export function gaInlineScript(gaId: string, betId: string): string {
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
(function(){
  function cut(u){return u?String(u).split(/[?#]/)[0]:u}
  var cfg={page_location:location.origin+location.pathname,page_referrer:cut(document.referrer),bet_id:${JSON.stringify(betId)}};
  gtag('set',cfg);
  gtag('config', ${JSON.stringify(gaId)}, cfg);
  function isGa(u){u=String(u||'');return u.indexOf('/g/collect')>-1&&(u.indexOf('google-analytics.com')>-1||u.indexOf('analytics.google.com')>-1)}
  function params(q){return q.split('&').map(function(kv){var i=kv.indexOf('=');if(i<0)return kv;var v;try{v=decodeURIComponent(kv.slice(i+1).replace(/[+]/g,' '))}catch(e){return kv}
    return /^https?:/i.test(v)&&/[?#]/.test(v)?kv.slice(0,i+1)+encodeURIComponent(cut(v)):kv}).join('&')}
  function url(u){u=String(u);var i=u.indexOf('?');return i<0?u:u.slice(0,i+1)+params(u.slice(i+1))}
  function body(b){return typeof b==='string'?b.split('\\r\\n').map(params).join('\\r\\n'):b}
  var nb=navigator.sendBeacon&&navigator.sendBeacon.bind(navigator);
  if(nb)navigator.sendBeacon=function(u,d){return isGa(u)?nb(url(u),body(d)):nb(u,d)};
  var nf=window.fetch&&window.fetch.bind(window);
  if(nf)window.fetch=function(u,o){if(typeof u==='string'&&isGa(u)){u=url(u);if(o&&o.body)o=Object.assign({},o,{body:body(o.body)})}return nf(u,o)};
})();
`
}
