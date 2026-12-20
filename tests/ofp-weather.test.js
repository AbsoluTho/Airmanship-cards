const assert=require('node:assert/strict');
const {mapCards}=require('../ofp.js');
const wx=require('../weather.js');
const fixture=`=== PAGE 1 ===
FLIGHT NBR: FAD123
MEL/CDL ITEM: 32-09-02B CAT D
MEL/CDL ITEM: 32-09-02B CAT D
RTOM MAX: 75200
=== PAGE 3 ===
COMPUTER FLIGHT PLAN
FLIGHT NBR: FAD123
DATE OF FLIGHT: 21 DEC 2026
AIRCRAFT: HZ-XXX A320-251N
DEP: OEJN JED 48 FT
DEST: OERK RUH 2049 FT
ALT: OEMA MED 2151 FT
STD ZULU: 09:40 ETA: 11:00
PLN FL: 340
AIR DIST: 500
GROUND DIST: 460
MAX WNDSH: 8/TOC
TRIP: 1:20 3000
ALT (OEMA): 0:40 1500
EXTRA: 0:10 500
TOTAL FUEL: 3:00 7000
TOM: 65000 77000
LDG MASS: 62000 67400
TOTAL PAX 150`;
const p=mapCards(fixture);
assert.deepEqual(p.fields,{orig:'OEJN',dest:'OERK',time:'01:20',ntDate:'2026-12-21',ntETD:'09:40',ntETA:'11:00',fl:'340',gd:'460',ad:'500',alt1:'OEMA',alt1t:'00:40',pax:'150',fuel:'7000',tom:'65000',lw:'62000',extra:'500',shear:'8 / TOC',rtom:'75200'});
assert.equal(p.reg,'XXX');assert.deepEqual(p.mel,[{num:'32-09-02B',cat:'D'}]);
assert(!mapCards(fixture.replace('RTOM MAX: 75200','')).fields.rtom);
assert.throws(()=>mapCards('NOTAMs for flight FAD123'));
assert.throws(()=>mapCards(fixture.replace('09:40','29:40')));
assert.throws(()=>mapCards(fixture.replace('21 DEC','31 NOV')));
assert.equal(wx.pick(['METAR OERK 211000Z CAVOK'],'OEJN'),'');
assert.equal(wx.pick(['OEJN 211000Z 1000 BKN010'],'OEJN'),'OEJN 211000Z 1000 BKN010');
assert.equal(wx.wxMarg('OEJN 211000Z 5000 BKN015').length,1);
assert.equal(wx.wxMarg('OEJN 211000Z 9999 BKN014').length,1);
assert.equal(wx.wxMarg('OEJN 211000Z 9999 BKN015').length,0);
const s={ntDate:'2026-12-31',ntETD:'23:40',ntETA:'01:10',alt1t:'00:45'};
assert.equal(new Date(wx.refTime(s,'alt1')).toISOString(),'2027-01-01T01:55:00.000Z');
const taf='TAF OERK 311700Z 3118/0124 9999 BKN020 TEMPO 0101/0103 3000 BKN010';
assert.match(wx.relevant(taf,wx.refTime(s,'alt1')),/TEMPO: 3000/);
assert.doesNotMatch(wx.relevant(taf,wx.refTime(s,'orig')),/TEMPO/);
assert.equal(wx.relevant(taf,Date.parse('2027-01-03T00:00Z')),null);
console.log('OFP and weather synthetic tests passed.');
