(function(root){
'use strict';
const MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const pad=n=>('0'+n).slice(-2);
function toNum(s){s=String(s).trim().replace(/[.,]$/,'');if(/^\d{1,3}([.,]\d{3})+$/.test(s))return parseInt(s.replace(/[.,]/g,''),10);const n=parseFloat(s.replace(',','.'));return isFinite(n)?Math.round(n):null}
/* CEO vs NEO: the ICAO type designator A19N / A20N / A21N (spoken "Alpha 20 November" etc.) identifies the
   neo family directly; a dash-suffix ending in N (e.g. A320-251N) is the same signal in the other common
   format. Absent either, a bare A3xx designator with no N means CEO. */
function detectCeoNeo(cfp,up){
  if(/\bA(19|20|21)N\b/.test(cfp)||/\bA(19|20|21)N\b/.test(up))return 'NEO';
  if(/A3\d{2}-\d{3}N\b/.test(cfp)||/A3\d{2}-\d{3}N\b/.test(up))return 'NEO';
  if(/\bA3\d{2}\b/.test(cfp)||/\bA3\d{2}\b/.test(up))return 'CEO';
  return null;
}
/* Mission Plus OFP. Page 3, the Computer Flight Plan, is the main source; pages 1 and 2 (Dispatch Release) are only a fallback. */
/* Phase of flight of the max shear point: before TOC = climb, TOC to TOD = cruise, after TOD = descent.
   The waypoint is looked up in the flight log, next to the TOC and TOD lines. */
/* Also the elapsed time from takeoff at that point (ETE): the ACC time on the flight log line below the waypoint. */
function ofpShearPhase(L,wp,dep,dest){
  wp=String(wp||'').toUpperCase().trim();if(!wp)return {ph:'',ete:''};
  if(dep&&wp===dep)return {ph:'CLB',ete:''};if(dest&&wp===dest)return {ph:'DES',ete:''};
  const look=wp==='T/C'?'TOC':wp==='T/D'?'TOD':wp;
  const tk=(l,t)=>new RegExp('(^|[^A-Z0-9])'+t.replace(/\//g,'\\/')+'([^A-Z0-9]|$)').test(String(l).toUpperCase());
  const skip=l=>/PLND ROUTE|MAX WNDSH|ROUTE TO ALTERNATE|CLIMB\s*:|DESCENT\s*:|TIME TO/i.test(l);
  let toc=-1,tod=-1;
  for(let i=0;i<L.length;i++){if(skip(L[i]))continue;if(toc<0){if(tk(L[i],'TOC')||tk(L[i],'T/C'))toc=i;continue}if(tk(L[i],'TOD')||tk(L[i],'T/D')){tod=i;break}}
  if(toc<0||tod<0)return {ph:'',ete:''};
  const hit=look==='TOC'?[{i:toc,d:0}]:look==='TOD'?[{i:tod,d:0}]:[];
  if(!hit.length)for(let i=0;i<L.length;i++)if(!skip(L[i])&&tk(L[i],look))hit.push({i,d:i<toc?toc-i:i>tod?i-tod:0});
  if(!hit.length)return {ph:'',ete:''};
  hit.sort((a,b)=>a.d-b.d||a.i-b.i);const h=hit[0];if(h.d>80)return {ph:'',ete:''};
  const ph=look==='TOC'?'CLB':look==='TOD'?'DES':h.i<toc?'CLB':h.i>tod?'DES':'CRZ';
  let ete='';for(let j=h.i+1;j<=Math.min(L.length-1,h.i+2)&&!ete;j++){const t=String(L[j]).match(/(?:^|\s)(\d{1,2}):(\d{2})(?=\s|$)/);if(t)ete=pad(t[1])+':'+t[2]}
  return {ph,ete};
}
function parseOFP(text){
  const T=String(text).replace(/ /g,' ').replace(/^=== PAGE \d+ ===$/gm,'');
  const up=T.toUpperCase();
  const ci=up.indexOf('COMPUTER FLIGHT PLAN');
  const cfp=ci>=0?up.slice(ci):up;
  const lines=T.split(/\r?\n/);
  const cfpLines=ci>=0?T.slice(ci).split(/\r?\n/):lines;
  const v={},c={};
  const set=(k,val)=>{if(val!==''&&val!=null)v[k]=String(val)};
  const m1=(re,src)=>(src||cfp).match(re)||(src?null:up.match(re));
  const both=re=>cfp.match(re)||up.match(re);
  let m;
  m=both(/FLIGHT NBR:\s*([A-Z0-9]{3,8})/);
  if(m)set('flt',m[2]?m[1]+m[2]:m[1]);
  m=both(/DATE OF FLIGHT:\s*(\d{1,2})\s*(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s*(\d{2,4})/)||both(/\b(\d{1,2})\s?(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s?(\d{2,4})\b/);
  if(m){let y=+m[3];if(y<100)y+=2000;set('date',y+'-'+pad(MON.indexOf(m[2])+1)+'-'+pad(m[1]))}
  m=both(/AIRCRAFT\s*:\s*(HZ-?[A-Z]{3})\s+(A3\d{2})(?:-(\d{3}[A-Z]*))?/);
  if(m){set('reg',m[1].replace(/^HZ-?/,'HZ-'));set('acft',m[2]+(m[3]?'-'+m[3]:''))}
  else{
    m=both(/\b(HZ-?[A-Z]{3})\s*\/\s*(A3\d{2})\b/);
    if(m){set('reg',m[1].replace(/^HZ-?/,'HZ-'));set('acft',m[2])}
    else{m=both(/\bHZ-?([A-Z]{3})\b/);if(m)set('reg','HZ-'+m[1])}
  }
  const cn=detectCeoNeo(cfp,up);if(cn)set('ceoneo',cn);
  m=both(/CRZ MODE\s*:\s*CI\s*(\d+)/);if(m)set('ci',m[1]);
  m=both(/PLN FL\s*:\s*(\d{3})/);if(m)set('fl',m[1]);
  const ap=(label,pre)=>{const r=new RegExp('^[ \\t]*'+label+'\\s*:\\s*([A-Z]{4})\\s+([A-Z]{3})\\s+(\\d+)\\s*FT','m');const x=cfp.match(r);if(x){set(pre+'_icao',x[1]);set(pre+'_iata',x[2])}};
  ap('DEP','dep');ap('DEST','dest');ap('ALT','alt');
  if(v.dep_icao&&v.dest_icao)set('dom',(v.dep_icao.slice(0,2)==='OE'&&v.dest_icao.slice(0,2)==='OE')?'DOM':'INT');
  m=cfp.match(/STD ZULU\s*:\s*(\d{1,2})\s*:\s*(\d{2})\s+ETA\s*:\s*(\d{1,2})\s*:\s*(\d{2})/);
  if(m){set('etd',pad(m[1])+':'+m[2]);set('eta',pad(m[3])+':'+m[4])}
  const block=(startRe,stopRe,max)=>{for(let i=0;i<cfpLines.length;i++){if(startRe.test(cfpLines[i])){const parts=[cfpLines[i].replace(startRe,'').trim()];for(let j=i+1;j<Math.min(cfpLines.length,i+1+max);j++){const L=cfpLines[j].trim();if(!L||stopRe.test(L))break;parts.push(L)}return parts.join(' ').replace(/\s+/g,' ').trim()}}return ''};
  set('route',block(/^\s*PLND ROUTE\s*:/i,/^(DIS\s*RMK|DEPARTURE|TIME\/FUEL|MET:|[-=_]{3,})/i,3));
  m=cfp.match(/ROUTE TO ALTERNATE:[\s\S]{0,200}?\bALTERNATE\s+[A-Z]{4}\s+([^\n]+)/);if(m)set('altroute',m[1].trim());
  m=both(/AVERAGE WIND COMPONENT\s*:\s*(\d+)\s*KTS?\s*(TAIL|HEAD)/);if(m){set('wind',m[1]);set('wind_dir',m[2]==='TAIL'?'TL':'HD')}
  m=both(/AVERAGE ISA\s*:\s*(-?\d+)/);if(m)set('isa',m[1]);
  m=cfp.match(/AIR DIST\s*:\s*(\d+)/);if(m)set('air',m[1]);
  m=cfp.match(/GROUND DIST\s*:\s*(\d+)/);if(m)set('grd',m[1]);
  m=cfp.match(/CLIMB\s*:\s*\d+\s*NM\s+IN\s+(\d+)\s*:\s*(\d{2})/);if(m)set('toc',(+m[1])+':'+m[2]);
  m=cfp.match(/MAX WNDSH\s*:\s*(\d+)\s*\/\s*([A-Z0-9\/]+)/);if(m){set('shear_v',m[1]);set('shear_w',m[2]);const sp=ofpShearPhase(cfpLines,m[2],v.dep_icao,v.dest_icao);set('shear_ph',sp.ph);set('shear_ete',sp.ete)}
  /* cruise temperature from the en-route wind table */
  const hIdx=cfpLines.findIndex(l=>/^\s*IDENT\b.*FL\s*\d{3}/i.test(l));
  if(hIdx>=0&&v.fl){
    const fls=(cfpLines[hIdx].toUpperCase().match(/FL\s*(\d{3})/g)||[]).map(s=>s.replace(/\D/g,''));
    const col=fls.indexOf(v.fl);
    if(col>=0){for(let j=hIdx+1;j<Math.min(cfpLines.length,hIdx+6);j++){const tr=[],re=/(\d{3}\/\d{3})\s+(-?\d+)(?:\s+(\d{1,2})(?![\d\/]))?/g;let mm;while((mm=re.exec(cfpLines[j])))tr.push(mm[2]);if(tr.length>col){set('temp',tr[col]);break}}}
  }
  /* most fuel efficient and lowest time flight levels, from the OFP's own "CORRECTION TABLE" /
     "SPEED CORRECTION TABLE" (page 4 of most Mission Plus OFPs). ADD.COST is the OFP's own fuel
     penalty, in kg, of flying that level instead of its computed optimum (a 0 kg row IS that
     optimum): the lowest ADD.COST across the listed levels is the most fuel efficient one. The
     lowest time level is simply whichever row has the shortest TIME — often the same level, but
     not always, which is why both are worked out and shown. The trailing four columns (CI/CRZ,
     TRIP, TIME, FL) are a second, unrelated table — a speed comparison at the flight's own planned
     cruise level — and are only present on some rows (commonly just the top two). +1TON is
     sometimes printed as "N/A" instead of a number. */
  let fltbl=null;
  {
    const ctIdx=cfpLines.findIndex(l=>/CORRECTION TABLE/i.test(l));
    if(ctIdx>=0){
      const rowRe=/^(\d{2,3})\s+(\d{1,4}\.\d)\s+(\d{3,6})\s+(-?\d{1,3})\s+(N\/A|-?\d{1,3})\s+(-?\d{1,4})(?:\s+(CI\d+|LRC)\s+(\d{3,6})\s+(\d{1,4}\.\d)\s+(\d{2,3}))?\s*$/i;
      const rows=[];
      for(let j=ctIdx+1;j<cfpLines.length;j++){
        const mm=cfpLines[j].trim().match(rowRe);
        if(mm){rows.push({fl:mm[1],time:mm[2],trip:+mm[3],wc:mm[4],addton:mm[5].toUpperCase(),addcost:+mm[6],spdci:mm[7]?mm[7].toUpperCase():'',spdtrip:mm[8]?+mm[8]:null,spdtime:mm[9]||'',spdfl:mm[10]||''});continue}
        if(rows.length)break;
      }
      if(rows.length){
        let bi=0;for(let j=1;j<rows.length;j++)if(rows[j].addcost<rows[bi].addcost)bi=j;
        let fi=0;for(let j=1;j<rows.length;j++){const tj=parseFloat(rows[j].time),tf=parseFloat(rows[fi].time);if(tj<tf||(tj===tf&&rows[j].addcost<rows[fi].addcost))fi=j}
        fltbl={rows,best:bi,fastest:fi};
      }
    }
  }
  /* fuel table */
  const fl=label=>{const x=cfp.match(new RegExp('^[ \\t]*'+label+'[^:\\n]*:\\s*(\\d+)\\s*:\\s*(\\d{2})\\s+(\\d+)','m'));return x?{t:(+x[1])+':'+x[2],kg:x[3]}:null};
  const one=label=>{const x=cfp.match(new RegExp('^[ \\t]*'+label+'\\s*:\\s*(\\d+)','m'));return x?x[1]:''};
  let f;
  if((f=fl('TRIP'))){set('lf_trip',f.kg);set('ftime',f.t)}
  if((f=fl('CONT')))set('ofp_cont',f.kg);
  /* "ALT (OEMA) : 1:04  3066" — keep the time too: it's the flight time to the alternate */
  if((f=fl('ALT'))){set('ofp_alt',f.kg);set('alt_time',f.t)}
  if((f=fl('FINAL RES')))set('ofp_fres',f.kg);
  if((f=fl('ADD FUEL')))set('ofp_add',f.kg);
  set('ofp_hold',one('HOLD'));
  if((f=fl('MIN TOF')))set('ofp_mintof',f.kg);
  set('lf_taxi',one('TAXI'));
  if((f=fl('MIN REQ FUEL')))set('lf_planned',f.kg);
  if((f=fl('EXTRA')))set('lf_pextra',f.kg);
  if((f=fl('TOTAL FUEL')))set('ofp_ramp',f.kg);
  /* fallbacks from the dispatch release (pages 1 and 2) */
  if(!v.lf_trip){m=up.match(/TRIP FUEL\s*:\s*(\d+)/);if(m)set('lf_trip',m[1])}
  if(!v.ofp_ramp){m=up.match(/RAMP FUEL\s*:\s*(\d+)/);if(m)set('ofp_ramp',m[1])}
  /* mass and balance, with the MAX column */
  const mb=label=>{const x=cfp.match(new RegExp('^[ \\t]*'+label+'\\s*:([^\\n]*)','m'));if(!x)return null;return (x[1].match(/\b\d{4,6}\b/g)||[]).map(Number)};
  let a;
  if((a=mb('DOM'))&&a[0])set('ofp_dom',a[0]);
  if((a=mb('PAYLOAD'))&&a[0])set('lf_payload',a[0]);
  if((a=mb('ZFM'))&&a[0]){set('lf_zfm',a[0]);if(a[1])set('lim_mzfm',a[1])}
  if((a=mb('TOM'))&&a[0]){set('lf_tom',a[0]);if(a[1])set('lim_tom',a[1])}
  if((a=mb('LDG MASS'))&&a[0]){set('lf_ldm',a[0]);if(a[1])set('lim_ldm',a[1])}
  if(!v.lf_zfm){m=up.match(/ZERO FUEL MASS\s*:\s*(\d+)\s+MAX ZFM:\s*(\d+)/);if(m){set('lf_zfm',m[1]);set('lim_mzfm',m[2])}}
  if(!v.lf_tom){m=up.match(/GROSS TAKEOFF MASS\s*:\s*(\d+)\s+MAX TOM:\s*(\d+)(?:\s+RTOM MAX:\s*(\d+))?/);if(m){set('lf_tom',m[1]);set('lim_tom',m[3]||m[2])}}
  m=cfp.match(/TRIP\s+INCL\s*([+-]?)\s*(\d+(?:[.,]\d+)?)\s*%/);if(m)set('trip_incl',(m[1]==='-'?'-':'')+m[2].replace(',','.'));
  if(!v.lf_ldm){m=up.match(/LANDING MASS\s*:\s*(\d+)\s+MAX LDM:\s*(\d+)(?:\s+RLDM MAX:\s*(\d+))?/);if(m){set('lf_ldm',m[1]);set('lim_ldm',m[3]||m[2])}}
  m=cfp.match(/TOTAL PAX\s*(\d+)/)||up.match(/TOTAL PAX\s*(\d+)/);if(m){set('pax',m[1]);set('lf_pax',m[1])}
  /* remarks and MEL */
  m=cfp.match(/DIS RMK\s*:([\s\S]*?)(?:DEPARTURE\s*&|TIME\/FUEL)/);
  if(!m)m=up.match(/DISPATCHER REMARKS\s*:\s*([\s\S]*?)\s*I CERTIFY/);
  if(m){const r=m[1].replace(/\s+/g,' ').trim();if(r&&r.length<500){set('dsp_rmk',r);if(/TNKRG|TANKER/.test(r))c['why.tank']=true}}
  if(/\bNO MEL\/CDL\b/.test(up))c['mel.no']=true;
  /* MEL / CDL items on the Dispatch Release page look like "MEL/CDL Item: 32-09-02B CAT D", one line per
     item. Only the ATA reference and category are printed there; title and the (O) flag are not on this
     page, so those stay blank for manual entry against the MEL/CDL book. Some Mission Plus OFPs print
     the Dispatch Release twice (e.g. a duplicate signature copy), so the same MEL/CDL item line can
     appear more than once in the raw text — dedupe by (ref, cat) before assigning, or the same item
     ends up in both mel1 and mel2 and shows twice everywhere it's read from. */
  const melmAll=[...up.matchAll(/MEL\/CDL ITEM\s*:\s*([0-9A-Z-]+)\s+CAT\s*([A-D])\b/g)];
  const melSeen=new Set();
  const melm=melmAll.filter(mm=>{const k=mm[1]+'|'+mm[2];if(melSeen.has(k))return false;melSeen.add(k);return true});
  if(melm.length){c['mel.no']=false;melm.slice(0,3).forEach((mm,idx)=>{set('mel'+(idx+1)+'_ref',mm[1]);set('mel'+(idx+1)+'_cat',mm[2])})}
  return {v,c,page3:ci>=0,fltbl};
}

// Cards field adapter. Never invent a value for a field not explicitly identified in the OFP.
function mapCards(raw){
  const parsed=parseOFP(raw),v=parsed.v,c=parsed.c;
  if(!parsed.page3||!v.dep_icao||!v.dest_icao||v.dep_icao===v.dest_icao||!v.date||!v.etd||!v.eta)
    throw new Error('Complete Computer Flight Plan (route, date and UTC times) not recognized. No fields changed.');
  const validClock=x=>/^\d{2}:\d{2}$/.test(x)&&+x.slice(0,2)<24&&+x.slice(3)<60;
  const date=new Date(v.date+'T00:00:00Z');
  if(!validClock(v.etd)||!validClock(v.eta)||!Number.isFinite(+date)||date.toISOString().slice(0,10)!==v.date)
    throw new Error('Invalid date or UTC times in OFP. No fields changed.');
  const fields={},missing=[];
  const pairs={orig:'dep_icao',dest:'dest_icao',time:'ftime',ntDate:'date',ntETD:'etd',ntETA:'eta',fl:'fl',gd:'grd',ad:'air',alt1:'alt_icao',alt1t:'alt_time',pax:'pax',fuel:'ofp_ramp',tom:'lf_tom',lw:'lf_ldm',extra:'lf_pextra'};
  for(const [k,p] of Object.entries(pairs)){
    if(v[p]!=null&&v[p]!=='')fields[k]=v[p];else missing.push(k);
  }
  for(const k of ['time','alt1t'])if(fields[k]){
    const m=/^(\d{1,2}):(\d{2})$/.exec(fields[k]);
    if(m&&+m[2]<60)fields[k]=m[1].padStart(2,'0')+':'+m[2];else{delete fields[k];missing.push(k)}
  }
  if(v.shear_v)fields.shear=v.shear_v+(v.shear_w?' / '+v.shear_w:'')+(v.shear_ph?' / '+v.shear_ph:'');
  else missing.push('shear');
  // The parser's lim_tom may fall back to structural MAX TOM. Cards specifically asks for RTOM.
  const rtom=String(raw).toUpperCase().match(/\bRTOM\s*(?:MAX\s*)?:\s*(\d{4,6})\b/);
  if(rtom)fields.rtom=rtom[1];else missing.push('rtom');
  const melAll=[...String(raw).toUpperCase().matchAll(/MEL\/CDL ITEM\s*:\s*([0-9A-Z-]+)\s+CAT\s*([A-D])\b/g)];
  const mel=[...new Map(melAll.map(m=>[m[1]+'|'+m[2],{num:m[1],cat:m[2]}])).values()];
  const melNa=mel.length===0&&c['mel.no']===true;
  return {fields,missing,reg:v.reg?.replace(/^HZ-/,'')||'',mel,melNa,flight:v.flt||'',route:v.route||''};
}
// Match Briefings' page/line reconstruction; disable PDF scripting and release the worker.
async function readPdf(file){
  if(!root.pdfjsLib)throw new Error('PDF reader unavailable');
  root.pdfjsLib.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.js';
  const pdf=await root.pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  const pages=[];
  try{
    for(let p=1;p<=pdf.numPages;p++){
      const tc=await (await pdf.getPage(p)).getTextContent();
      const items=tc.items.filter(i=>i.str&&i.str.trim()!==''&&i.transform).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width||0}));
      items.sort((a,b)=>b.y-a.y||a.x-b.x);
      const lines=[];let cur;
      items.forEach(it=>{if(!cur||Math.abs(cur.y-it.y)>2.5){cur={y:it.y,p:[]};lines.push(cur)}cur.p.push(it)});
      const joinParts=parts=>parts.sort((a,b)=>a.x-b.x).map((it,i)=>{const gap=i?it.x-(parts[i-1].x+parts[i-1].w):0;return (gap>12?'  ':gap>1.5?' ':'')+it.s}).join('');
      pages.push('=== PAGE '+p+' ===\n'+lines.map(l=>joinParts(l.p)).join('\n'));
    }
    return pages.join('\n');
  }finally{await pdf.destroy()}
}
const api={parseOFP,mapCards,readPdf};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CardsOFP=api;
})(typeof window!=='undefined'?window:globalThis);
