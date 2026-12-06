/* Lossless transient recovery journals; primary v33 records and backups stay JSON. */
(function(r,f){const api=f(typeof module==='object'&&module.exports?require('./vendor/lz-string-1.5.0.min.js'):r.LZString);if(typeof module==='object'&&module.exports)module.exports=api;else r.TrainingJournal=api;})(typeof globalThis!=='undefined'?globalThis:this,function(LZ){
'use strict';
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
// Integrity check over UTF-16 code units, including non-BMP notes and lone surrogates.
function checksum(s){let c=0xffffffff;for(let i=0;i<s.length;i++){const x=s.charCodeAt(i);c=table[(c^x)&255]^(c>>>8);c=table[(c^(x>>>8))&255]^(c>>>8);}return(c^0xffffffff)>>>0;}
function validPair(p){return p&&[p.state,p.draft].every(x=>x===null||typeof x==='string');}
function pack(s){if(s===null)return null;const text=LZ.compressToUTF16(s);if(LZ.decompressFromUTF16(text)!==s)throw Error('Recovery compression failed');return{text,length:s.length,checksum:checksum(s)};}
function unpack(x){if(x===null)return null;if(!x||typeof x.text!=='string'||!Number.isInteger(x.length)||x.length<0||!Number.isInteger(x.checksum))throw Error('Invalid recovery payload');const s=LZ.decompressFromUTF16(x.text);if(typeof s!=='string'||s.length!==x.length||checksum(s)!==x.checksum)throw Error('Damaged recovery payload');return s;}
function encode(previous){if(!validPair(previous))throw Error('Invalid recovery pair');const plain=JSON.stringify({version:1,state:previous.state,draft:previous.draft});if(plain.length<32768)return plain;const compressed=JSON.stringify({version:2,encoding:'lz-utf16',state:pack(previous.state),draft:pack(previous.draft)});return compressed.length<plain.length?compressed:plain;}
function decode(raw){if(raw===null)return null;const p=JSON.parse(raw);if(p?.version===1&&validPair(p))return{version:1,state:p.state,draft:p.draft};if(p?.version===2&&p.encoding==='lz-utf16')return{version:1,state:unpack(p.state),draft:unpack(p.draft)};throw Error('Invalid recovery journal');}
return{encode,decode,checksum};
});
