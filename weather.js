(function(root){
'use strict';
const pad2=n=>String(n).padStart(2,'0');
function tafParse(raw){
  const toks=String(raw||'').trim().split(/\s+/).filter(Boolean);
  let i=0;
  while(i<toks.length&&/^(TAF|AMD|COR)$/.test(toks[i]))i++;
  if(i<toks.length&&/^[A-Z]{4}$/.test(toks[i]))i++;
  if(i<toks.length&&/^\d{6}Z$/.test(toks[i]))i++;
  let valFrom=null,valTo=null;
  if(i<toks.length&&/^\d{4}\/\d{4}$/.test(toks[i])){
    const[f,t]=toks[i].split('/');valFrom={d:+f.slice(0,2),h:+f.slice(2,4)};valTo={d:+t.slice(0,2),h:+t.slice(2,4)};i++
  }
  const base={type:'Baseline',from:valFrom,to:valTo,text:[]};
  const segs=[base];let cur=base;
  for(;i<toks.length;i++){
    const tk=toks[i];
    if(/^BECMG$/.test(tk)||/^TEMPO$/.test(tk)){
      let rng=null;if(toks[i+1]&&/^\d{4}\/\d{4}$/.test(toks[i+1]))rng=toks[++i];
      let from=null,to=null;if(rng){const[f,t]=rng.split('/');from={d:+f.slice(0,2),h:+f.slice(2,4)};to={d:+t.slice(0,2),h:+t.slice(2,4)}}
      cur={type:tk,from,to,text:[]};segs.push(cur);continue
    }
    if(/^PROB(30|40)$/.test(tk)){
      let type=tk,j=i+1;
      if(toks[j]==='TEMPO'){type+=' TEMPO';j++}
      let rng=null;if(toks[j]&&/^\d{4}\/\d{4}$/.test(toks[j])){rng=toks[j];j++}
      let from=null,to=null;if(rng){const[f,t]=rng.split('/');from={d:+f.slice(0,2),h:+f.slice(2,4)};to={d:+t.slice(0,2),h:+t.slice(2,4)}}
      cur={type,from,to,text:[]};segs.push(cur);i=j-1;continue
    }
    if(/^FM\d{6}$/.test(tk)){
      cur={type:'FM',from:{d:+tk.slice(2,4),h:+tk.slice(4,6),min:+tk.slice(6,8)},to:null,text:[]};segs.push(cur);continue
    }
    cur.text.push(tk)
  }
  for(let k=0;k<segs.length;k++)if(segs[k].type==='FM'&&!segs[k].to)segs[k].to=(segs[k+1]&&segs[k+1].from)?segs[k+1].from:base.to;
  segs.forEach(s=>s.text=s.text.join(' '));
  return segs;
}
/* Pulls the day/time group off a METAR (e.g. "METAR OEJN 231900Z 33013KT..." -> "23/1900"), so the
   Time (day / UTC) field can fill itself the moment a METAR is downloaded or pasted, instead of being
   copied over by hand. */
function metarDayTime(mt){
  const m=String(mt||'').toUpperCase().match(/\b(\d{2})(\d{2})(\d{2})Z\b/);
  return m?m[1]+'/'+m[2]+m[3]:null;
}
/* Lowest prevailing visibility, in metres, anywhere in a METAR / TAF / worked-out TEMPO text, or null if
   none is found. Reads 4-digit groups (9999, 4000, 0800, also with a direction like 2000SW), CAVOK as
   10 km, and statute-mile groups (3SM, 1/2SM, P6SM). Remarks (RMK …) are ignored so their number groups
   are never mistaken for a visibility. Used to flag marginal weather in the summary. */
function wxMinVis(text){
  let min=null;
  String(text||'').toUpperCase().split(/\sRMK\s/)[0].split(/\s+/).forEach(tok=>{
    let m,vis=null;
    if(tok==='CAVOK')vis=10000;
    else if((m=tok.match(/^(\d{4})(?:N|NE|E|SE|S|SW|W|NW|NDV)?$/)))vis=+m[1];
    else if((m=tok.match(/^[PM]?(\d+)?(?:(\d)\/(\d))?SM$/))&&(m[1]||m[2]))vis=Math.round(((m[1]?+m[1]:0)+(m[2]?m[2]/m[3]:0))*1609);
    if(vis!=null&&(min===null||vis<min))min=vis;
  });
  return min;
}
/* Lowest ceiling in feet — the lowest BKN or OVC layer, or vertical visibility (VV) for an obscured sky —
   with the group it came from (e.g. {ft:1200,grp:'BKN012'}), or null if none. Remarks are ignored. */
function wxMinCeil(text){
  let best=null;
  String(text||'').toUpperCase().split(/\sRMK\s/)[0].split(/\s+/).forEach(tok=>{
    const m=tok.match(/^(BKN|OVC|VV)(\d{3})(?:CB|TCU)?$/);
    if(m){const ft=+m[2]*100;if(!best||ft<best.ft)best={ft,grp:tok}}
  });
  return best;
}
/* Marginal weather in one report: visibility 5,000 m or less, and/or a ceiling (BKN/OVC/VV) below
   1,500 ft. Returns the reasons as short phrases, empty when the report is fine. */
function wxMarg(text){
  const r=[],vis=wxMinVis(text),cl=wxMinCeil(text);
  if(vis!=null&&vis<=5000)r.push('visibility '+vis+' m');
  if(cl&&cl.ft<1500)r.push('ceiling '+cl.grp+' ('+cl.ft.toLocaleString('en-US')+' ft)');
  return r;
}
// Keep the full reports visible. Match only the requested airport, never a sole wrong result.
function pick(list,icao){
  return (Array.isArray(list)?list:[]).find(t=>typeof t==='string'&&t.toUpperCase().trim().split(/\s+/).slice(0,5).includes(icao))||'';
}
function refTime(s,k){
  const dt=Date.parse((s.ntDate||'')+'T'+(s.ntETD||'')+':00Z');
  if(!Number.isFinite(dt))return null;
  if(k==='orig')return dt;
  let eta=Date.parse(s.ntDate+'T'+(s.ntETA||'')+':00Z');
  if(!Number.isFinite(eta))return null;
  if(eta<dt)eta+=86400000;
  if(k==='alt1'||k==='alt2'){
    const m=/^(\d{1,2}):(\d{2})$/.exec(s[k+'t']||'');
    if(!m||+m[2]>=60)return null;
    eta+=(+m[1]*60 + +m[2])*60000;
  }
  return eta;
}
// Actual calendar dates, including month rollover. If time/validity cannot be resolved, show full TAF for review.
function resolve(dh,ref){
  if(!dh||!Number.isInteger(dh.d)||dh.d<1||dh.d>31||dh.h<0||dh.h>24)return NaN;
  const base=new Date(ref),opts=[];
  for(let n=-1;n<=1;n++){
    const m=new Date(Date.UTC(base.getUTCFullYear(),base.getUTCMonth()+n,1));
    const start=new Date(Date.UTC(m.getUTCFullYear(),m.getUTCMonth(),dh.d));
    if(start.getUTCMonth()===m.getUTCMonth())opts.push(+start+(dh.h*60+(dh.min||0))*60000);
  }
  return opts.sort((a,b)=>Math.abs(a-ref)-Math.abs(b-ref))[0]??NaN;
}
function relevant(raw,ref){
  if(!raw||!Number.isFinite(ref))return null;
  const segs=tafParse(raw),base=segs[0];
  const start=resolve(base.from,ref),end=resolve(base.to,ref);
  if(!Number.isFinite(start)||!Number.isFinite(end)||ref<start||ref>=end)return null;
  // Retain the baseline and all permanent changes begun before the reference; this is conservative,
  // not a replacement for interpreting the official TAF. Include temporary/probability periods in force.
  return segs.filter((s,i)=>{
    if(!i)return true;
    const from=resolve(s.from,ref),to=resolve(s.to,ref);
    if(!Number.isFinite(from))return true;
    if(s.type==='FM'||s.type==='BECMG')return ref>=from;
    return !Number.isFinite(to)||ref>=from&&ref<to;
  }).map(s=>s.type+': '+s.text).join('\n');
}
async function download(icao,key){
  if(!/^[A-Z]{4}$/.test(icao))throw new Error('Use a four-letter ICAO.');
  const reports=await Promise.allSettled(['metar','taf'].map(async type=>{
    const r=await fetch('https://api.checkwx.com/v2/'+type+'/'+icao+'?x-api-key='+encodeURIComponent(key),{cache:'no-store'});
    if(!r.ok)throw new Error('Weather provider returned '+r.status);
    return pick((await r.json()).data,icao);
  }));
  const metar=reports[0].status==='fulfilled'?reports[0].value:'',taf=reports[1].status==='fulfilled'?reports[1].value:'';
  return {icao,metar,taf,at:new Date().toISOString()};
}
const api={pick,refTime,relevant,wxMarg,metarDayTime,download};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CardsWeather=api;
})(typeof window!=='undefined'?window:globalThis);
