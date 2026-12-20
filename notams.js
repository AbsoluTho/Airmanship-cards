(function(root){
'use strict';
const MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const NT_W={};
('RWY=runway,RWYS=runways,TWY=taxiway,TWYS=taxiways,TXL=taxilane,APN=apron,ACFT=aircraft,AD=aerodrome,ADS=aerodromes,AP=airport,CLSD=closed,AVBL=available,U/S=unserviceable,INOP=inoperative,WIP=work in progress,DRG=during,BTN=between,BLW=below,ABV=above,FM=from,WI=within,FLW=following,COORD=coordinates,CTC=contact,SFC=surface,LTD=limited,CMPL=completed,COMMNCE=commence,TFC=traffic,DEP=departure,DEPS=departures,ARR=arrival,ARRS=arrivals,APCH=approach,PROC=procedure,LDG=landing,TKOF=take-off,TKOFF=take-off,OBST=obstacle,LGT=light,LGTS=lights,LGTD=lighted,FREQ=frequency,MNM=minimum,MAX=maximum,OPS=operations,OPR=operator,WO=without,AUTH=authorized,PPR=prior permission required,CLR=clearance,XNG=crossing,RTE=route,LCA=located,ACT=active,REF=reference,DLA=delay,DIV=diversion,RESTR=restricted,REQ=required,RQRD=required,RMK=remarks,SUBJ=subject to,EXC=except,DLY=daily,WEF=with effect from,TIL=until,UFN=until further notice,HR=hour,HRS=hours,H24=24 hours,PSN=position,TEMPO=temporarily,TEMP=temporary,PERM=permanent,EST=estimated,APRX=approximately,APPROX=approximately,ADJ=adjacent,ELEV=elevation,HGT=height,LVL=level,GP=glide path,LOC=localizer,LLZ=localizer,TWR=tower,GND=ground,DEL=delivery,PAX=passengers,UNL=unlimited,NML=normal,BRG=bearing,RDL=radial,SVC=service,MAINT=maintenance,CONST=construction,CONSTR=construction,INSTL=installation,UNMKD=unmarked,MKD=marked,MKG=marking,DISPL=displaced,THR=threshold,ADZ=advised,CTN=caution,PROHIB=prohibited,UAS=unmanned aircraft system (UAS),UAV=unmanned aerial vehicle (UAV),PJE=parachute jumping exercise (PJE),HLDG=holding,INFO=information,ATTN=attention,PORTION=portion of,PORTIONS=portions of,PLN=plan,DIST=distance,STBY=standby,CHG=change,CNL=cancelled,CNLD=cancelled,RPLC=replace,RPLD=replaced,OPN=open,ARFF=airport rescue and fire fighting (ARFF),TFC=traffic').split(',').forEach(p=>{const i=p.indexOf('=');NT_W[p.slice(0,i)]=p.slice(i+1)});
const NT_PLAIN=new Set(('AND OR THE OF FOR TO IN ON AT BY WITH VIA IS ARE BE WAS WERE BEEN HAS HAVE HAD CAN COULD SHOULD WOULD MUST MAY WILL SHALL NOT NO ALL ANY ONLY ALSO EACH BOTH SAME OTHER NEXT LAST FIRST SECOND THIRD MORE LESS THAN THEN THIS THAT WHEN WHILE DURING BEFORE AFTER UNTIL FROM BETWEEN BELOW ABOVE WITHIN FOLLOWING DUE ENTRANCE EXIT NORTH SOUTH EAST WEST NORTHERN SOUTHERN EASTERN WESTERN END PHASE DATED PLACE TAKE CIRCLE RADIUS CENTERED CENTRED CLOSED OPEN ACTIVE ACTIVATED SUSPENDED UNSERVICEABLE AVAILABLE UNAVAILABLE SEGMENT AREA AREAS CRANE WORK WORKS MAINTENANCE CONSTRUCTION BIRD BIRDS ACTIVITY ACTIVITIES EXERCISE EXERCISES TEST TESTING OPERATIONS OPERATION PERMITTED PROHIBITED RESTRICTED LIMITED EXPECT EXPECTED POSSIBLE LOCATED LOCATION CONTACT TELEPHONE FREQUENCY INFORMATION INQUIRY CODE LEVEL HEIGHT ELEVATION WIDTH LENGTH DISTANCE DECLARED REDUCED INCREASED CHANGED CHANGE CANCELLED CANCELED REPLACED DELAYED NORMAL TEMPORARY PERMANENT SPECIAL WITHOUT UNMANNED TAKEOFF LANDING APPROACH DEPARTURE ARRIVAL TRAFFIC AIRCRAFT AIRPORT AERODROME RUNWAY TAXIWAY APRON STAND STANDS GATE GATES PARKING TERMINAL LIGHTS LIGHT MARKING MARKINGS SURFACE CONDITION CONDITIONS WET DRY SNOW ICE WATER FOG WIND RAIN DUST SAND VISIBILITY CEILING CLOUD CLOUDS THUNDERSTORM SERVICE SERVICES SYSTEM SYSTEMS EQUIPMENT PROCEDURE PROCEDURES ROUTE ROUTES WAYPOINT POINT POINTS HOLDING MINIMA MINIMUM MAXIMUM SPEED WEIGHT WINGSPAN LIMIT LIMITS DO DOES NEED NEEDED REQUIRED REQUEST REQUESTED PLEASE TOWED ALLOWED START UP DOWN TAXI HOLD WAIT USE USED USING INSTRUCTIONS ADVISE ADVISED DELAY DELAYS ACCEPTED ACCEPT CARRY SUFFICIENT FUEL BEGIN BEGINS ENDS COMPLETED COMPLETE PENDING FURTHER NOTICE UNTIL REMAINS REMAIN AVAILABLE INCLUDING EXCEPT ADJACENT OPPOSITE CENTER CENTRE LEFT RIGHT SIDE PARALLEL CROSSING CROSS ENTER LEAVE AVOID AVOIDED CAUTION ADVISED ACTIVITY TAKING PLACE FLIGHT FLIGHTS PILOT PILOTS CREW PASSENGER PASSENGERS SECURITY CUSTOMS FIRE RESCUE TRAINING TRIAL TRIALS').split(' '));
const NT_PH=[['WI FLW','within the following'],['VIA FLW','via the following'],['ON FLW','on the following'],['WI CIRCLE','within a circle'],['ACFT STAND','aircraft stand'],['ACFT CODE','aircraft code'],['DEP TFC','departing traffic'],['ARR TFC','arriving traffic'],['INBD TFC','inbound traffic'],['OUTBD TFC','outbound traffic'],['SHORT PUSH BACK','short pushback'],['PUSH BACK','pushback'],['AIP SUP','AIP Supplement'],['NOT AVBL','not available'],['NOT AUTH','not authorized'],['WORK IN PROGRESS','work in progress'],['TAKE PLACE','take place']];
const MONC=MON.map(m=>m[0]+m.slice(1).toLowerCase());
const NT_SUBJ={MA:'Movement area',MB:'Bearing strength',MC:'Clearway',MD:'Declared distances',MG:'Taxiing guidance',MH:'Arresting gear',MK:'Parking area',MN:'Apron',MO:'Stop bars',MP:'Aircraft stands',MR:'Runway',MS:'Stopway',MT:'Threshold',MU:'Turning bay',MW:'Strip / shoulder',MX:'Taxiway',MY:'Rapid exit taxiway',FA:'Aerodrome',FB:'Braking action equipment',FF:'Fire fighting and rescue',FP:'Heliport',FU:'Fuel',FW:'Wind indicator',FZ:'Customs / immigration',LA:'Approach lights',LB:'Aerodrome beacon',LC:'Runway centre line lights',LE:'Runway edge lights',LH:'High intensity runway lights',LL:'Low intensity runway lights',LP:'PAPI',LR:'Runway lighting',LT:'Threshold lights',LV:'VASIS',LX:'Taxiway centre line lights',LY:'Taxiway edge lights',LZ:'Touchdown zone lights',IC:'ILS',ID:'ILS DME',IG:'Glide path',II:'Inner marker',IL:'Localizer',IM:'Middle marker',IO:'Outer marker',IS:'ILS CAT I',IT:'ILS CAT II',IU:'ILS CAT III',IW:'MLS',NA:'Radio navigation',NB:'NDB',ND:'DME',NL:'Locator',NM:'VOR / DME',NN:'TACAN',NT:'VORTAC',NV:'VOR',OA:'AIS',OB:'Obstacle',OE:'Aircraft entry requirements',OL:'Obstacle lights',PA:'STAR',PD:'SID',PF:'Flow control',PH:'Holding procedure',PI:'Instrument approach',PL:'Flight plan processing',PM:'Operating minima',PN:'Noise restrictions',PT:'Transition altitude',PU:'Missed approach',SA:'ATIS',SC:'ACC',SE:'AFIS',SP:'Approach control',ST:'Tower',SV:'VOLMET',CA:'Air / ground facility',CS:'SSR',RD:'Danger area',RM:'Military area',RP:'Prohibited area',RR:'Restricted area',RT:'Temporary restricted area',WA:'Air display',WB:'Aerobatics',WD:'Demolition',WE:'Exercises',WF:'Air refuelling',WG:'Glider flying',WM:'Missile / gun firing',WP:'Parachute jumping',WS:'Burning / blowing gas',WT:'Mass aircraft movement',WU:'Unmanned aircraft',WV:'Formation flight',WZ:'Model flying',AA:'Minimum altitude',AC:'Control zone',AT:'TMA',AR:'ATS route',AP:'Reporting point',AX:'Significant point',AZ:'ATZ'};
const NT_COND={AS:'Unserviceable',AU:'Not available',AW:'Withdrawn',AO:'Operational',AK:'Resumed normal operation',AL:'Operative with limitations',AM:'Military only',CA:'Activated',CC:'Completed',CD:'Deactivated',CT:'On test, do not use',HW:'Work in progress',HV:'Work completed',HX:'Bird concentration',HR:'Standing water',LC:'Closed',LD:'Unsafe',LI:'Closed to IFR',LN:'Closed to night operations',LP:'Prohibited',LR:'Restricted',LT:'Limited',LW:'Will take place',LX:'Caution advised'};
const NT_ROLE={dep:'Departure',arr:'Destination',alt:'Alternate',toalt:'Take-off alternate',enr:'En-route alternate',fir:'FIR'};
function ntXlate(s){
  let t=' '+String(s)+' ';
  NT_PH.forEach(p=>{t=t.replace(new RegExp('\\b'+p[0]+'\\b','g'),p[1])});
  t=t.replace(/(\d{2})(\d{2})(\d{2})([NS])\s?(\d{3})(\d{2})(\d{2})([EW])\b/g,(m,a,b,c,d,e,f,g,h)=>a+'°'+b+"'"+c+'"'+d+' '+e+'°'+f+"'"+g+'"'+h);
  t=t.replace(/(\d)(FT|NM|KM|KT|MHZ|KHZ|HPA)\b/g,'$1 $2');
  t=t.replace(/\b(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b/g,(m,d,mo)=>d+' '+MONC[MON.indexOf(mo)]);
  t=t.replace(/\b(JAN|FEB|MAR|APR|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{1,2})/g,(m,mo,d)=>MONC[MON.indexOf(mo)]+' '+d);
  t=t.replace(/[A-Z][A-Z0-9\/\-]*/g,w=>NT_W[w]!==undefined?NT_W[w]:(NT_PLAIN.has(w)?w.toLowerCase():w));
  t=t.replace(/([A-Za-z]):(?=\d)/g,'$1: ').replace(/\bof of\b/g,'of').replace(/\s+/g,' ').trim();
  return t;
}
function ntText(e){
  const t=String(e||'').replace(/\s+/g,' ').trim().replace(/\.\s+(?=[A-Z0-9])/g,'.\n');
  return t.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const y=ntXlate(x);return y.charAt(0).toUpperCase()+y.slice(1)}).join('\n');
}
function ntDT(s){const m=String(s||'').match(/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);return m?{y:2000+ +m[1],mo:+m[2],d:+m[3],h:m[4],mi:m[5]}:null}
const ntFmt=x=>x.d+' '+MONC[x.mo-1]+' '+x.h+':'+x.mi+'Z';
function ntWhen(it){
  const f=ntDT(it.b),t=it.perm?null:ntDT(it.c);
  if(!f)return '';
  let s;
  if(it.perm)s=ntFmt(f)+', permanent';
  else if(!t)s=ntFmt(f);
  else if(f.y===t.y&&f.mo===t.mo&&f.d===t.d)s=f.d+' '+MONC[f.mo-1]+' '+f.h+':'+f.mi+'–'+t.h+':'+t.mi+'Z';
  else s=ntFmt(f)+' to '+ntFmt(t);
  return s+(it.est?' (estimated end)':'');
}
function ntSched(d){
  if(!d)return '';
  let t=String(d).replace(/\s+/g,' ').trim();
  const daily=/^\d{4}-\d{4}\b/.test(t)&&!/\b(DLY|DAILY)\b/.test(t);
  t=t.replace(/(\d{2})(\d{2})-(\d{2})(\d{2})/g,'$1:$2–$3:$4Z');
  t=ntXlate(t);
  return (daily?'Daily ':'')+t;
}
function ntLevel(it,sub,cond){
  const a=sub.charAt(0),t=String(it.e||'').toUpperCase();
  let l=2;
  if(a==='M'){
    if(['MR','MS','MD','MT','MU','MH'].indexOf(sub)>=0)l=3;
    else if(['MX','MY','MA'].indexOf(sub)>=0)l=['LC','AS','LD'].indexOf(cond)>=0?3:2;
    else if(['MN','MP','MK'].indexOf(sub)>=0)l=1;
  }else if(a==='F'){l=sub==='FP'?1:(sub==='FF'?3:2)}
  else if(a==='L'){l=['AS','LC'].indexOf(cond)>=0?3:2}
  else if(a==='I'||a==='N'){l=['AS','AU','AW','CT','LC'].indexOf(cond)>=0?3:2}
  else if(a==='P'){l=sub==='PL'?2:3}
  else if(a==='O'){l=sub==='OB'?3:(sub==='OA'?1:2)}
  else if(a==='W'||a==='R'){l=3}
  if(a==='X'||a===''||!NT_SUBJ[sub]){if(/\b(RWY|RUNWAY)\b.*\b(CLSD|CLOSED|U\/S|UNSERVICEABLE)\b|\bILS\b|\bGLIDE ?PATH\b|\bLLZ\b|\bLOC\b|\bCRANE\b|\bOBST\b|\bBIRD/.test(t))l=3}
  if(/^\s*REF AIP SUP\b/.test(t)&&cond==='XX')l=1;
  return l;
}
function ntTr(it){
  const q=String(it.q||''),sub=q.slice(1,3),cond=q.slice(3,5);
  const tag=String(it.tag||'').replace(/\b\w/g,c=>c.toUpperCase());
  let label=NT_SUBJ[sub]||tag||'NOTAM';
  if(NT_COND[cond])label+=' · '+NT_COND[cond];
  const vert=(it.f||it.g)?[it.f,it.g].filter(Boolean).map(x=>{const y=ntXlate(x);return y.charAt(0).toUpperCase()+y.slice(1)}).join(' to '):'';
  return {label,lvl:ntLevel(it,sub,cond),text:ntText(it.e),when:ntWhen(it),sched:ntSched(it.d),vert,isNew:/NEW TODAY/i.test(it.age||'')};
}
/* Short topic for the summary line, in the abbreviations a pilot would write by hand: the subject from
   the Q-code (2nd-3rd letters) plus its condition (4th-5th letters), e.g. QMRLC -> "RWY CLSD". AIP
   supplement references read "AIP SUP". Falls back to Mission Plus's own keyword tag (e.g. "pje"). */
const NT_SHORT={MR:'RWY',MX:'TWY',MY:'RET',MA:'MOVEMENT AREA',MN:'APRON',MP:'STAND',MK:'PARKING',MT:'THR',MD:'DECLARED DIST',MS:'STOPWAY',MW:'RWY STRIP',MG:'TWY GUIDANCE',MO:'STOP BARS',MU:'TURN PAD',MB:'BEARING STRENGTH',MC:'CLEARWAY',MH:'ARRESTING GEAR',
 FA:'AD',FF:'RFF',FU:'FUEL',FP:'HELIPORT',FZ:'CUSTOMS',FW:'WDI',LA:'APCH LGT',LB:'AD BEACON',LC:'RCL LGT',LE:'RWY EDGE LGT',LH:'HIRL',LL:'LIRL',LP:'PAPI',LR:'RWY LGT',LT:'THR LGT',LV:'VASIS',LX:'TWY CL LGT',LY:'TWY EDGE LGT',LZ:'TDZ LGT',
 IC:'ILS',ID:'ILS DME',IG:'GP',IL:'LOC',IS:'ILS CAT I',IT:'ILS CAT II',IU:'ILS CAT III',NA:'NAVAID',NB:'NDB',ND:'DME',NL:'LOCATOR',NM:'VOR/DME',NN:'TACAN',NT:'VORTAC',NV:'VOR',
 OA:'AIS',OB:'OBST',OL:'OBST LGT',PA:'STAR',PD:'SID',PF:'ATFM',PH:'HLDG',PI:'IAP',PL:'FPL',PM:'MNM',PN:'NOISE',PT:'TA',PU:'MISSED APCH',SA:'ATIS',SC:'ACC',SP:'APP',ST:'TWR',SE:'AFIS',SV:'VOLMET',CA:'A/G',CS:'SSR',
 RD:'DANGER AREA',RM:'MIL AREA',RP:'PROHIBITED AREA',RR:'RESTRICTED AREA',RT:'TEMPO RESTRICTED AREA',WA:'AIR DISPLAY',WB:'AEROBATICS',WE:'EXERCISES',WF:'AAR',WG:'GLIDING',WM:'FIRING',WP:'PJE',WU:'UAS',WV:'FORMATION FLT',WZ:'MODEL FLYING',AR:'ATS RTE',AC:'CTR',AT:'TMA',AZ:'ATZ'};
const NT_CSHORT={LC:'CLSD',AS:'U/S',AU:'NOT AVBL',AW:'WITHDRAWN',LT:'LTD',LR:'RESTR',LP:'PROHIB',AL:'LTD OPS',HW:'WIP',HV:'WIP CMPL',CT:'ON TEST',CA:'ACT',LW:'ACT',CD:'DEACT',CC:'CMPL',LD:'UNSAFE',LI:'CLSD IFR',LN:'CLSD NIGHT',HX:'BIRDS',LX:'CTN',AO:'OPS',AK:'NML OPS',AM:'MIL ONLY',
 CH:'CHG',CS:'INSTL',CR:'REPLACED',CM:'DISPL',CF:'FREQ CHG',CG:'DOWNGRADED',CL:'REALIGNED',CO:'OPR',AH:'HRS CHG',AP:'PPR'};
/* when the Q-code condition is plain language (XX) or unlisted, a few words from the NOTAM text say it */
const NT_KW=[[/PUSH ?BACK/,'PUSHBACK'],[/\bSHALL\s+RTE\b|\bRTE\s+VIA\b/,'ROUTING'],[/\bCLSD\b/,'CLSD'],[/\bU\/S\b/,'U/S'],[/\bNOT AVBL\b/,'NOT AVBL'],[/\bWIP\b|WORK IN PROGRESS/,'WIP'],[/\bCRANE/,'CRANE'],[/\bBIRD/,'BIRDS']];
function ntShort(it){
  const q=String(it.q||''),sub=q.slice(1,3),cond=q.slice(3,5),e=String(it.e||'').toUpperCase();
  if(/\bAIP\s+SUP\b/.test(e)&&(cond==='XX'||!NT_SUBJ[sub]||/^\s*REF\s+AIP\s+SUP\b/.test(e)))return 'AIP SUP';
  const s=NT_SHORT[sub]||String(it.tag||'').toUpperCase()||NT_SUBJ[sub]||'NOTAM';
  let c=NT_CSHORT[cond]||'';
  if(!c){const k=NT_KW.find(x=>x[0].test(e));if(k)c=k[1]}
  return [s,c].filter(Boolean).join(' ');
}
/* Which runway / taxiway / stand a NOTAM is about, read from the first sentence of its E) text, for the
   one-line summary:
     RWY   -> {par:'16R/34L', time:'from 0800Z to 1000Z'}   "RWY CLSD (16R/34L) from 0800Z to 1000Z"
     TWY   -> {dash:'N (N4 - N5)'}                           "TWY CLSD - N (N4 - N5)"  (portion between N4 and N5)
     STAND -> {dash:'7-12, 7-13, 7-14'}                      "STAND CLSD - 7-12, 7-13, 7-14"
   Returns null for anything else, or when nothing can be read. */
const NT_NOTID=new Set(['AND','TO','FM','BTN','VIA','OR','AT','ON','IN','OF']);
function ntTimeShort(it){
  const f=ntDT(it.b),t=it.perm?null:ntDT(it.c);if(!f)return '';
  const hm=x=>x.h+x.mi+'Z',dm=x=>x.d+' '+MON[x.mo-1]+' ';
  let s;
  if(it.perm)s='from '+dm(f)+hm(f)+', PERM';
  else if(!t)s='from '+dm(f)+hm(f);
  else if(f.y===t.y&&f.mo===t.mo&&f.d===t.d)s='from '+hm(f)+' to '+hm(t);
  else s='from '+dm(f)+hm(f)+' to '+dm(t)+hm(t);
  if(it.est)s+=' EST';
  if(it.d)s+=', '+String(it.d).replace(/\s+/g,' ').trim().replace(/\b(\d{4})-(\d{4})\b/g,'$1-$2Z');
  return s;
}
function ntWhere(it){
  const q=String(it.q||''),sub=q.slice(1,3),tag=String(it.tag||'').toLowerCase();
  const first=String(it.e||'').toUpperCase().replace(/\s+/g,' ').trim().split(/\.\s/)[0];
  const known=!!NT_SHORT[sub];
  if(sub==='MR'||(!known&&/^rwy/.test(tag))){
    const m=first.match(/\bRWYS?\s+(\d{2}[LCR]?(?:\/\d{2}[LCR]?)?)\b/);
    return {par:m?m[1]:'',time:ntTimeShort(it)};
  }
  if(sub==='MX'||sub==='MY'||(!known&&/^(twy|txl)/.test(tag))){
    const ids=[...first.matchAll(/\b(?:TWY|TXL)\s+([A-Z]{1,2}\d{0,3}[A-Z]?)\b/g)].filter(x=>!NT_NOTID.has(x[1]));
    if(!ids.length)return null;
    const main=ids[0],rest=first.slice(main.index+main[0].length);
    const r=rest.match(/\b(?:BTN|FM)\s+(.+?)\s+(?:AND|TO)\s+(.+?)(?=\s+(?:CLSD|LTD|U\/S|AVBL|NOT|DUE|FOR|WIP|SUBJ|EXC|RESTR|WILL|SHALL|CLOSED)\b|[.,;]|$)/);
    const cl=s=>s.replace(/\b(?:TWY|TXL)\s+/g,'').replace(/\bACFT\s+STAND\b/g,'STAND').trim();
    if(r)return {dash:main[1]+' ('+cl(r[1])+' - '+cl(r[2])+')'};
    return {dash:[...new Set(ids.map(x=>x[1]))].join(', ')};
  }
  if(sub==='MP'||sub==='MK'||(!known&&/stand/.test(tag))){
    const all=[...new Set([...first.matchAll(/\bSTANDS?\s+([A-Z]{0,2}\d+[A-Z]?(?:-\d+[A-Z]?)?)\b/g)].map(x=>x[1]))];
    if(!all.length)return null;
    return {dash:all.length>6?all.slice(0,6).join(', ')+' (+'+(all.length-6)+' more)':all.join(', ')};
  }
  return null;
}
/* the whole summary line: "#1 A3232 - RWY CLSD (16R/34L) from 0800Z to 1000Z" */
function ntSumLine(it,n){
  const top=ntShort(it),w=top==='AIP SUP'?null:ntWhere(it);
  let s='#'+n+' '+String(it.id).split('/')[0]+' - '+top;
  if(w&&w.par)s+=' ('+w.par+')';
  if(w&&w.dash)s+=' - '+w.dash;
  if(w&&w.time)s+=' '+w.time;
  return s;
}
const NT_HEAD=/^\s*([A-Z]\d{3,5}\/\d{2})\s+NOTAM([NRC])(?:\s+([A-Z]\d{3,5}\/\d{2}))?\s*(?:\[\s*([^\]]*?)\s*\])?\s*$/;
function parseNotamBlock(lines){
  const ls=lines.map(l=>l.replace(/\s+$/,'')).filter((l,i,a)=>l.trim()||a.slice(i+1).some(x=>x.trim()));
  const hi=ls.findIndex(l=>l.trim());if(hi<0)return null;
  const m=ls[hi].match(NT_HEAD);if(!m)return null;
  const br=(m[4]||'').split('|');
  const it={id:m[1],kind:m[2],ref:m[3]||'',tag:(br[0]||'').trim(),age:(br[1]||'').trim(),raw:ls.slice(hi).join('\n').trim()};
  const body=ls.slice(hi+1).join('\n');
  const q=body.match(/\bQ\)\s*[A-Z]{4}\/(Q[A-Z]{4})\//);it.q=q?q[1]:'';
  const re=/(^|\s)([A-G])\)\s*/g,marks=[];let last=-1,x;
  while((x=re.exec(body))){const li='ABCDEFG'.indexOf(x[2]);if(li>last){marks.push({k:x[2],s:x.index+x[1].length,e:re.lastIndex});last=li}}
  const val={};
  marks.forEach((mk,i)=>{const end=i+1<marks.length?marks[i+1].s:body.length;val[mk.k]=body.slice(mk.e,end).replace(/\s+/g,' ').trim()});
  it.a=val.A||'';it.b=(val.B||'').slice(0,10);
  const c=(val.C||'');it.perm=/^PERM/.test(c);it.est=/EST\s*$/.test(c);it.c=c.slice(0,10);
  it.d=val.D||'';it.f=val.F||'';it.g=val.G||'';
  it.e=val.E||'';
  return it;
}
function parseNotams(text){
  const T=String(text).replace(/ /g,' ').replace(/^=== PAGE \d+ ===$/gm,'').replace(/^\s*NOTAMs Page \d+ of \d+\s*$/gm,'');
  const out={flt:'',dep:'',dest:'',srch:'',win:'',secs:[],excl:[],inc:{}};
  let m=T.match(/NOTAMs for flight\s+([A-Z0-9]+)-([A-Z]{4})-([A-Z]{4})/i);if(m){out.flt=m[1].toUpperCase();out.dep=m[2].toUpperCase();out.dest=m[3].toUpperCase()}
  m=T.match(/search performed\s+(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/i);if(m)out.srch=(+m[3])+' '+MONC[+m[2]-1]+' '+m[4]+':'+m[5]+'Z';
  m=T.match(/between\s+(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})\s+and\s+(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/i);
  if(m)out.win=(+m[3])+' '+MONC[+m[2]-1]+' '+m[4]+':'+m[5]+'Z to '+(+m[8])+' '+MONC[+m[7]-1]+' '+m[9]+':'+m[10]+'Z';
  const SEC=/^\s*(Departure|Destination|Alternate|Take-?off alternate|En-?route alternate)\s+airport\s+([A-Z]{4})\s*-\s*([A-Z]{3})\s*-\s*(.+?)(?:\s+RWY\s+((?:\d{2}[LRC]?\s*)+))?\s*$/i;
  const FIRSEC=/^\s*FIR\s+([A-Z]{4})\s*(?:\[\s*([^\]]*)\s*\])?\s*$/i;
  let cur=null,blk=null,exclOn=false,exclTxt='';
  let blkN=0;
  const flush=()=>{if(blk&&cur){const it=parseNotamBlock(blk);if(it){it.n=blkN;cur.items.push(it)}}blk=null};
  T.split('\n').forEach(raw=>{
    const L=raw.replace(/\s+$/,'');
    if(/^\s*NOTAMs excluded in accordance/i.test(L)){flush();cur=null;exclOn=true;return}
    if(/^\s*(Key words highlighted|End of NOTAM information)/i.test(L)){flush();cur=null;exclOn=false;return}
    if(exclOn){exclTxt+=' '+L;return}
    const s=L.match(SEC);
    if(s){flush();const w=s[1].toLowerCase();const key=/^dep/.test(w)?'dep':/^dest/.test(w)?'arr':/^take/.test(w)?'toalt':/^en/.test(w)?'enr':'alt';
      cur={key,icao:s[2].toUpperCase(),iata:s[3].toUpperCase(),name:s[4].trim(),rwy:(s[5]||'').trim().replace(/\s+/g,' '),items:[]};out.secs.push(cur);return}
    const f=L.match(FIRSEC);
    if(f){flush();cur={key:'fir',icao:f[1].toUpperCase(),iata:'',name:(f[2]||'FIR').trim(),rwy:'',items:[]};out.secs.push(cur);return}
    const bn=L.match(/^\s*\|#(\d+)\|/);
    if(bn){flush();blkN=+bn[1];if(cur)blk=[];return}
    if(blk)blk.push(L);
  });
  flush();
  const icaos=out.secs.map(x=>x.icao),seen={};
  (exclTxt.match(/[A-Z]\d{3,5}\/\d{2}\s+[A-Z]{4}/g)||[]).forEach(x=>{const ic=x.split(/\s+/)[1];if(icaos.indexOf(ic)>=0&&!seen[x]){seen[x]=1;out.excl.push(x.replace(/\s+/g,' '))}});
  return out;
}
/* Local adaptation of the Airmanship Briefings compact NOTAM summaries.
   Conservative review state: an unrecognized time, scope or source never means not applicable. */
const H=3600000, DAY=24*H;
const ALIASES={OEJN:['OEJN','JED','JEDDAH'],OERK:['OERK','RUH','RIYADH'],OEGS:['OEGS','ELQ','GASSIM','QASSIM','AL QASSIM'],OEMA:['OEMA','MED','MADINAH','MEDINA'],OETB:['OETB','TUU','TABUK'],OEAB:['OEAB','AHB','ABHA'],OEDF:['OEDF','DMM','DAMMAM']};
function airport(s){s=String(s||'').trim().toUpperCase();return Object.keys(ALIASES).find(k=>ALIASES[k].includes(s))||s}
function sameAirport(s,section){return !!s&&[section.icao,section.iata].filter(Boolean).some(x=>airport(x)===airport(s))}
function stamp(v){const m=String(v||'').match(/^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/);if(!m)return null;const a=m.slice(1).map(Number),[y,mo,d,h,mi]=a;if(h>23||mi>59)return null;const t=Date.UTC(2000+y,mo-1,d,h,mi),dt=new Date(t);return dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d?t:null}
function mins(v,duration=false){const m=String(v||'').match(/^(\d{2}):?(\d{2})$/);return m&&+m[2]<60&&(duration||+m[1]<24)?+m[1]*60+ +m[2]:null}
function dateUTC(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return null;const t=Date.parse(s+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t:null}
function windowFor(s,section){
  const d=dateUTC(s.ntDate),dep=mins(s.ntETD),arr=mins(s.ntETA),dur=mins(s.time,true);
  if(d===null||dep===null)return null;
  const start=d+dep*60000, end=arr!==null?d+(arr<dep?arr+1440:arr)*60000:dur!==null?start+dur*60000:null;
  if(section.key==='dep')return sameAirport(s.orig,section)?[start,start]:null;
  if(section.key==='toalt')return [start,start+H];
  if(end===null)return null;
  if(section.key==='arr')return sameAirport(s.dest,section)?[end,end]:null;
  if(section.key==='alt'||section.key==='enr'){
    const alt=sameAirport(s.alt1,section)?s.alt1t:sameAirport(s.alt2,section)?s.alt2t:null;
    if(alt===null||alt===undefined)return null; const n=mins(alt,true);if(n===null)return null;
    return [end,end+n*60000];
  }
  if(section.key==='fir')return [start,end];
  return null;
}
function schedules(d){
  if(!d||/^\s*H24\s*$/i.test(d))return [];
  const s=d.toUpperCase().replace(/\b(?:DLY|DAILY)\b/g,'').trim();
  if(!/^\d{4}\s*-\s*\d{4}(?:[\s,;]+\d{4}\s*-\s*\d{4})*$/.test(s))return null;
  const pairs=[...s.matchAll(/(\d{4})\s*-\s*(\d{4})/g)].map(m=>[mins(m[1]),m[2]==='2400'?1440:mins(m[2])]);
  return pairs.some(([a,b])=>a===null||b===null||a===b)?null:pairs;
}
const overlap=(a,b,c,d)=>a<=d&&c<=b;
function temporal(it,w){
  if(!w||it.kind==='C'||!it.e)return 'review';
  const b=stamp(it.b),c=it.perm?Infinity:stamp(it.c);
  if(b===null||c===null||b>c)return 'review';
  const [lo,hi]=w, padded=[lo-H,hi+H];
  if(!overlap(...padded,b,c))return it.est&&lo>c?'review':'out';
  const intervals=schedules(it.d);
  if(intervals===null)return 'review';
  const intersects=(l,r)=>{
    if(!overlap(l,r,b,c))return false;
    if(!intervals.length)return true;
    l=Math.max(l,b);r=Math.min(r,c);
    for(let day=Math.floor(l/DAY)*DAY-DAY;day<=r;day+=DAY){
      for(const [a,z] of intervals){if(overlap(l,r,day+a*60000,day+(z<a?z+1440:z)*60000))return true}
    }
    return false;
  };
  return intersects(lo,hi)?'active':intersects(...padded)?'near':it.est&&lo>c?'review':'out';
}
function classify(it,section,s,doc){
  const e=it.e||'',q=it.q||'',fir=section.key==='fir';
  // Q-code or explicit closure; don't infer a closure from an unrelated clause in E).
  const closure=/^QM(?:R|X|Y)(?:LC|LI|LN)$/.test(q)||/\b(?:RWYS?|RUNWAYS?|TWYS?|TAXIWAYS?|TXL)\b[^.;\n]{0,180}\b(?:CLSD|CLOSED)\b/i.test(e)||/\b(?:CLSD|CLOSED)\b[^.;\n]{0,70}\b(?:RWYS?|RUNWAYS?|TWYS?|TAXIWAYS?)\b/i.test(e);
  const movement=/^QM(?:R|X|Y)/.test(q)||/\b(?:RWYS?|RUNWAYS?|TWYS?|TAXIWAYS?|TXL)\b/i.test(e);
  const fuel=fir&&/\bFUEL\b/i.test(e);
  // Keep clearly safety-significant restrictions visible even outside the requested topic shortlist.
  const criticalScope=/^Q(?:FA|FF|I[A-Z]|N[A-Z]|PI|PD|PA|PM|PU|RR|RP|RD|RT|AR)(?:LC|LI|LN|AS|AU|AW|LP|LR|AL|CA|LW|LT)$/.test(q);
  const route=fir&&(/^QAR/.test(q)||/\b(?:RTE|RTES|ROUTE|ROUTES|ROUTING|REROUTE|REROUTING)\b/i.test(e));
  const names=Object.entries(ALIASES).flatMap(([icao,aliases])=>aliases.map(a=>({icao,a}))).sort((a,b)=>b.a.length-a.a.length);
  const tokens=names.map(x=>x.a).join('|');
  const routePairs=route?[...e.toUpperCase().matchAll(new RegExp('\\b('+tokens+')\\s*(?:TO|[-→])\\s*('+tokens+')\\b','g'))].map(m=>[airport(m[1]),airport(m[2])]):[];
  const routeMatch=routePairs.some(([a,b])=>a===airport(s.orig)&&b===airport(s.dest));
  const docMismatch=(doc.dep&&s.orig&&airport(doc.dep)!==airport(s.orig))||(doc.dest&&s.dest&&airport(doc.dest)!==airport(s.dest));
  const docWindow=doc.windowUTC;
  const w=windowFor(s,section);
  let state=docMismatch||section.key==='unknown'||!s.orig||!s.dest?'review':temporal(it,w);
  // An explicitly limited route may be irrelevant; unless its whole scope is proved,
  // retain a manual review rather than falsely declaring a FIR restriction inapplicable.
  if(routePairs.length&&!routeMatch&&(state==='active'||state==='near')){
    // Only classify a clearly exclusive, single directional instruction as out.
    // Multiple clauses, exceptions, or other scope remain for manual review.
    const exclusive=routePairs.length===1&&new RegExp('^\\s*(?:ALL\\s+)?(?:FLIGHTS?|TFC|TRAFFIC)\\s+(?:FROM|FM)\\s+('+tokens+')\\s+(?:TO|[-→])\\s+('+tokens+')\\s+(?:SHALL|MUST)\\s+.*[.]?$','i').test(e)
      &&!/[;:\n]|\.\s+|\b(?:EXC|EXCEPT|OTHER|ALL ROUTES|AND|OR|FUEL)\b/i.test(e);
    state=exclusive?'out':'review';
  }
  if(docWindow&&w&&(w[0]<docWindow[0]||w[1]>docWindow[1]))state='review';
  return {state,closure,movement,fuel,route,routeMatch,priority:movement||fuel||route||criticalScope,
    color:state==='active'?(closure?'red':'magenta'):state==='near'?'amber':state==='out'?'white':'review',
    label:state==='active'?'APPLICABLE':state==='near'?'NEAR OPERATION':state==='out'?'NOT APPLICABLE':'REVIEW REQUIRED'};
}
function parse(text){
  const doc=parseNotams(text);
  const raw=String(text||'');
  const clean=raw.replace(/\u00a0/g,' ').replace(/^=== PAGE \d+ ===$/gm,'').replace(/^\s*NOTAMs Page \d+ of \d+\s*$/gm,'');
  const header=/^\s*\(?([A-Z]\d{3,5}\/\d{2})\s+NOTAM[NRC]\b.*$/gm;
  const heads=[...clean.matchAll(header)];
  const count=()=>doc.secs.reduce((n,s)=>n+s.items.length,0);
  const parsed=new Map();
  doc.secs.forEach(s=>s.items.forEach(i=>parsed.set(i.id,(parsed.get(i.id)||0)+1)));
  // Recover unsectioned ICAO blocks as REVIEW rather than dropping them.
  let unknown=null;
  heads.forEach((m,k)=>{
    const n=parsed.get(m[1])||0;if(n){parsed.set(m[1],n-1);return}
    if(!unknown){unknown={key:'unknown',icao:'',iata:'',name:'Unassigned NOTAMs',items:[]};doc.secs.push(unknown)}
    const block=clean.slice(m.index,heads[k+1]?.index??clean.length).split('\n');
    const end=block.findIndex((l,i)=>i>0&&(/^\s*\|#\d+\||^\s*(Departure|Destination|Alternate|Take-?off alternate|En-?route alternate)\s+airport|^\s*FIR\s+[A-Z]{4}|^\s*NOTAMs excluded|^\s*End of NOTAM/i.test(l)));
    const ls=(end<0?block:block.slice(0,end)).filter((l,i)=>i>0||l.trim());
    ls[0]=ls[0].trim().replace(/^\(/,'');
    let it=parseNotamBlock(ls);
    if(!it){it={id:m[1],kind:'?',e:'',raw:ls.join('\n')}}
    it.n=unknown.items.length+1;unknown.items.push(it);
  });
  const range=clean.match(/between\s+(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})\s+and\s+(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/i);
  if(range){const a=Date.parse(range[1]+'T'+range[2]+':00Z'),b=Date.parse(range[3]+'T'+range[4]+':00Z');if(Number.isFinite(a)&&Number.isFinite(b)&&a<=b)doc.windowUTC=[a,b]}
  doc.count=count();doc.detected=heads.length;doc.markers=(clean.match(/^\s*\|#\d+\|/gm)||[]).length;doc.raw=raw;
  doc.warnings=[];
  if(!doc.dep||!doc.dest)doc.warnings.push('Flight route not detected in source. Verify the PDF belongs to this sector.');
  if(!doc.windowUTC)doc.warnings.push('PDF search window not detected. Verify coverage and currency.');
  if(unknown)doc.warnings.push('Some NOTAMs could not be assigned to an airport or FIR. Review their original text.');
  if(doc.markers>doc.count||doc.detected!==doc.count)doc.warnings.push('Source and parsed counts differ. Compare the extracted text against the PDF.');
  if(doc.secs.some(s=>s.items.some(i=>!i.e||!i.b||(!i.c&&!i.perm))))doc.warnings.push('Incomplete NOTAM fields detected; manual review required.');
  return doc;
}
async function readPdf(file){
  if(!root.pdfjsLib)throw new Error('PDF reader unavailable. Connect to internet and reload.');
  root.pdfjsLib.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.js';
  const pdf=await root.pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  let out=[];
  try{for(let i=1;i<=pdf.numPages;i++){
    const page=await pdf.getPage(i),tc=await page.getTextContent(),lines=[];
    for(const it of tc.items){if(!it.str||!it.transform)continue;const [, , , ,x,y]=it.transform;let l=lines.find(v=>Math.abs(v.y-y)<2);if(!l){l={y,items:[]};lines.push(l)}l.items.push({x,t:it.str});}
    out.push('=== PAGE '+i+' ===\n'+lines.sort((a,b)=>b.y-a.y).map(l=>l.items.sort((a,b)=>a.x-b.x).map(v=>v.t).join(' ')).join('\n'));
  }}finally{await pdf.destroy()}
  return out.join('\n');
}
// Relevance controls grouping only, never source visibility or applicability colors.
// Unknown/ambiguous scope or schedules stay in the primary list for manual review.
function groupNotams(section,sector,doc){
  const primary=[],other=[];
  section.items.forEach((it,index)=>{
    const result=classify(it,section,sector,doc);
    const n=Number.isInteger(it.n)&&it.n>0?it.n:index+1;
    const row={it,result,n,index};
    const show=result.state==='review'||(result.priority&&result.state!=='out');
    (show?primary:other).push(row);
  });
  return {primary,other};
}
function compact(it,section,n,result){
  let line=ntSumLine(it,n).replace(String(it.id).split('/')[0],it.id);
  if(result.movement||result.fuel||result.route){
    // Preserve the complete operational clauses including conditions and exceptions.
    line='#'+n+' '+it.id+' - '+(result.fuel?'FUEL · ':result.route?'ROUTING · ':'')+(it.e||ntShort(it));
  }
  if(!result.movement&&!result.fuel&&!result.route&&it.e){const first=it.e.split(/\.\s+/)[0];line+=' · '+first.slice(0,180)+(first.length>180?'…':'')}
  if(!result.closure&&result.priority&&result.routeMatch)line+=' [SECTOR ROUTE]';
  return line;
}
const api={parse,readPdf,classify,groupNotams,compact,windowFor,temporal,airport,ntTimeShort};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CardsNotams=api;
})(typeof window!=='undefined'?window:globalThis);
