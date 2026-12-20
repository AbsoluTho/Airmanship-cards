'use strict';
const assert=require('node:assert/strict'), n=require('../notams.js');
const f=`NOTAMs for flight TEST01-OEGS-OEJN
(between 2026-12-20 00:00 and 2026-12-23 23:59).
Departure airport OEGS - ELQ - GASSIM
|#1|-----
A1000/26 NOTAMN [rwy]
Q) OEJD/QMRLC/IV/NBO/A/000/999/0000N00000E005
A) OEGS B) 2612210800 C) 2612211000
E) RWY 15/33 CLSD EXC EMERG.
|#2|-----
A1001/26 NOTAMN [twy]
Q) OEJD/QMXLC/IV/NBO/A/000/999/0000N00000E005
A) OEGS B) 2612211200 C) 2612211300
E) TWY A AND B CLSD.
|#3|-----
A1002/26 NOTAMN [rwy]
Q) OEJD/QMRLC/IV/NBO/A/000/999/0000N00000E005
A) OEGS B) 2612210930 C) 2612211000
E) RWY 15/33 CLSD.
Destination airport OEJN - JED - JEDDAH
|#1|-----
A1003/26 NOTAMN [twy]
Q) OEJD/QMXLC/IV/NBO/A/000/999/0000N00000E005
A) OEJN B) 2612200000 C) 2612222359
D) MON WED 0800-1000
E) TWY C CLSD.
FIR OEJD [Climb/Cruise/Descent]
|#1|-----
A1004/26 NOTAMN [routing]
Q) OEJD/QARXX/IV/NBO/E/000/999/0000N00000E005
A) OEJD B) 2612200000 C) 2612222359
E) FLIGHTS FROM GASSIM TO JEDDAH SHALL RTE VIA TEST1 TEST2.
|#2|-----
A1005/26 NOTAMN [fuel]
Q) OEJD/QXXXX/IV/NBO/E/000/999/0000N00000E005
A) OEJD B) 2612200000 C) 2612222359
E) FLIGHTS SHALL CARRY EXTRA FUEL AS REQUIRED.
|#3|-----
A1006/26 NOTAMN [routing]
Q) OEJD/QARXX/IV/NBO/E/000/999/0000N00000E005
A) OEJD B) 2612200000 C) 2612222359
E) FLIGHTS FROM RIYADH TO JEDDAH SHALL RTE VIA TEST3.
`;
const doc=n.parse(f),s={orig:'ELQ',dest:'JED',ntDate:'2026-12-21',ntETD:'09:00',ntETA:'10:00'};
assert.equal(doc.count,7);assert.equal(doc.detected,7);
const c=(i,j,sec=s)=>n.classify(doc.secs[i].items[j],doc.secs[i],sec,doc);
assert.deepEqual([c(0,0).color,c(0,1).color,c(0,2).color,c(1,0).color,c(2,0).color,c(2,1).color,c(2,2).color],['red','white','amber','review','magenta','magenta','white']);
assert.equal(c(0,0).label,'APPLICABLE');assert.equal(c(0,1).label,'NOT APPLICABLE');
assert(c(2,0).routeMatch);assert(c(2,1).fuel);assert(n.compact(doc.secs[2].items[0],doc.secs[2],1,c(2,0)).includes('TEST1 TEST2'));
assert(n.compact(doc.secs[0].items[0],doc.secs[0],1,c(0,0)).includes('EXC EMERG'));
assert.equal(c(0,0,{...s,ntDate:''}).color,'review');
assert.equal(c(0,0,{...s,orig:'RUH'}).color,'review');
const w=n.windowFor({...s,ntETD:'23:30',ntETA:'01:00'},doc.secs[2]);assert.equal(w[1]-w[0],90*60000);
assert.equal(n.temporal({b:'2612200000',c:'2612222359',d:'2300-0300',e:'TEST'},w),'active');
assert.equal(n.temporal({b:'2612200000',c:'2612222359',d:'MON 2300-0300',e:'TEST'},w),'review');
assert.equal(n.temporal({b:'2612200000',c:'2612222359',d:'0800-0900',e:'TEST'},w),'out');
assert.equal(n.parse('A1111/26 NOTAMN\nA) OEJN B) 2612200000 C) 2612222359\nE) TEST').count,1);
assert.equal(n.parse('No extractable content').count,0);
// Priority grouping is independent for each source section, and never drops recognized records.
const grouped=doc.secs.map(section=>n.groupNotams(section,s,doc));
assert.deepEqual(grouped[0].primary.map(x=>x.n),[1,3]);
assert.deepEqual(grouped[0].other.map(x=>x.n),[2]);
assert.deepEqual(grouped[1].primary.map(x=>x.n),[1]); // ambiguous daily schedule remains visible
assert.deepEqual(grouped[2].primary.map(x=>x.n),[1,2]); // FIR fuel and applicable direction
assert.deepEqual(grouped[2].other.map(x=>x.n),[3]); // other route still accessible
assert.equal(grouped.reduce((sum,g)=>sum+g.primary.length+g.other.length,0),doc.count);
const valid={id:'A2000/26',kind:'N',b:'2612200000',c:'2612222359',d:'',e:'ADMINISTRATIVE NOTICE',q:'QXXXX',raw:'TEST ONLY'};
const secAlt={key:'alt',icao:'OEMA',iata:'MED',items:[
  {...valid,n:1,e:'RWY 17 CLSD',q:'QMRLC'},
  {...valid,n:2},
  {...valid,n:3},
  {...valid,n:4,e:'TWY A CLSD',q:'QMXLC'},
  {...valid,n:5,e:'ILS U/S',q:'QICAS'},
  {...valid,n:6},
  {...valid,n:7},
  {...valid,n:8,e:'RWY 35 RESTR',q:'QMRLR'}
]};
const altPlan={...s,alt1:'MED',alt1t:'01:00',alt2:'TUU',alt2t:'00:40'};
const alts=n.groupNotams(secAlt,altPlan,doc);
assert.deepEqual(alts.primary.map(x=>x.n),[1,4,5,8]);
assert.deepEqual(alts.other.map(x=>x.n),[2,3,6,7]);
assert(alts.other.every(x=>x.result.color==='magenta')); // relevance and applicability independent
const secondAlt={key:'alt',icao:'OETB',iata:'TUU',items:[{...valid,n:1,e:'TWY D CLSD',q:'QMXLC'}]};
assert.equal(n.groupNotams(secondAlt,altPlan,doc).primary[0].result.color,'red');
assert.equal(n.groupNotams(secondAlt,{...altPlan,alt2t:''},doc).primary[0].result.state,'review');
console.log('NOTAM tests passed — synthetic fixtures only.');
module.exports=f;
