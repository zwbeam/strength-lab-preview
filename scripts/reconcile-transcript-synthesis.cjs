'use strict';
// Evidence reconciliation only. Fingerprints and excerpts never certify a whole transcript.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const hash=text=>crypto.createHash('sha256').update(text).digest('hex');
function verifyAnchor(row,source){
 if(!source||source.id===441)throw Error('Unknown or excluded source '+row.id);
 if(row.sha256!==hash(source.text)||row.url!==source.url)throw Error('Source identity mismatch '+source.id);
 const quotes=[...(Array.isArray(row.quotes)?row.quotes:[]),...(typeof row.quote==='string'?[row.quote]:[])];
 for(const q of quotes)if(typeof q!=='string'||!q.length||!source.text.includes(q))throw Error('Unverified excerpt '+source.id);
 if(row.offsets&&(!Array.isArray(row.offsets)||row.offsets.length!==quotes.length||row.offsets.some(x=>!Number.isInteger(x)||x<0)))throw Error('Invalid offset count '+source.id);
 if(row.offsets)for(let i=0;i<row.offsets.length;i++)if(source.text.slice(row.offsets[i],row.offsets[i]+quotes[i].length)!==quotes[i])throw Error('Invalid offset '+source.id);
 return quotes.length>0;
}
function build(root){
 const archive=Array.from({length:24},(_,i)=>{const shard='sources-'+String(i).padStart(2,'0')+'.json';return JSON.parse(fs.readFileSync(path.join(root,shard))).map(x=>({...x,shard}));}).flat();
 const byId=new Map(archive.map(x=>[x.id,x]));if(archive.length!==720||byId.size!==720||!byId.has(441))throw Error('Archive accounting changed');
 const linked=new Map(),files=fs.readdirSync(path.join(root,'research')).filter(x=>x.endsWith('evidence.json')).sort();
 function visit(x,file){if(Array.isArray(x)){x.forEach(v=>visit(v,file));return;}if(!x||typeof x!=='object')return;
  const id=x.id??x.sourceId;if(Number.isInteger(id)&&x.sha256){const excerpt=verifyAnchor(x,byId.get(id));if(!linked.has(id))linked.set(id,{fingerprints:new Set(),excerpts:new Set()});linked.get(id).fingerprints.add(file);if(excerpt)linked.get(id).excerpts.add(file);}
  Object.values(x).forEach(v=>visit(v,file));
 }
 for(const file of files)visit(JSON.parse(fs.readFileSync(path.join(root,'research',file))),file);
 const fullBatches=files.filter(f=>f.endsWith('-fulltext-synthesis-evidence.json')).map(f=>JSON.parse(fs.readFileSync(path.join(root,'research',f))));
 const full={dispositions:fullBatches.flatMap(x=>x.dispositions||[]),conflicts:fullBatches.flatMap(x=>x.conflicts||[])},dispositions=new Map();
 for(const d of full.dispositions){if(dispositions.has(d.sourceId)||!byId.has(d.sourceId)||d.sourceId===441||d.status!=='full-text-synthesized'||!d.contentDisposition.length||!d.remaining.length||!linked.get(d.sourceId)?.excerpts.size)throw Error('Invalid full-text disposition '+d.sourceId);dispositions.set(d.sourceId,d);}
 const sources=archive.sort((a,b)=>a.id-b.id).map(x=>({id:x.id,title:x.title,shard:x.shard,sha256:hash(x.text),words:x.text.trim().split(/\s+/).length,usable:x.id!==441,wholeTranscriptDisposition:x.id===441?'excluded':dispositions.has(x.id)?'full-text-synthesized-not-integration-certified':'pending-full-content-disposition',identityEvidence:[...(linked.get(x.id)?.fingerprints||[])].sort(),boundedExcerptEvidence:[...(linked.get(x.id)?.excerpts||[])].sort()}));
 const E=require(path.join(root,'engine.js')),coverage=JSON.parse(fs.readFileSync(path.join(root,'research/movement-integration-coverage.json'))),work=JSON.parse(fs.readFileSync(path.join(root,'research/completion-workstreams.json')));
 const profileRoutes=Object.keys(E.MOVES).flatMap(id=>E.availableProfiles(id).map(profile=>({movement:id,profile})));
 const usable=sources.filter(x=>x.usable),synthesis=JSON.parse(fs.readFileSync(path.join(root,'research/programming-synthesis-evidence.json')));
 const engineText=fs.readFileSync(path.join(root,'engine.js'),'utf8');
 for(const p of synthesis.principles){for(const fn of p.engineFunctions||[])if(!engineText.includes('function '+fn+'('))throw Error('Missing engine function '+fn);if(!p.claim||!p.adaptation||!p.sourceIds.length)throw Error('Incomplete principle '+p.id);for(const id of p.sourceIds)if(!linked.get(id)?.excerpts.size)throw Error('Missing bounded source '+id);for(const f of [...p.enginePaths,...p.tests])if(!fs.existsSync(path.join(root,f)))throw Error('Missing behavior reference '+f);}
 return {schemaVersion:1,scope:'Current machine-verifiable evidence, not whole-archive synthesis certification. Legacy prose and nonstandard records may contain additional review; absence here is not proof they were unread.',summary:{inventoried:sources.length,usable:usable.length,excluded:[441],archiveWords:usable.reduce((n,x)=>n+x.words,0),identityLinkedSources:usable.filter(x=>x.identityEvidence.length).length,boundedExcerptLinkedSources:usable.filter(x=>x.boundedExcerptEvidence.length).length,fullTextDispositions:dispositions.size,remainingFullTextDispositions:usable.length-dispositions.size,wholeTranscriptIntegrationCertified:0,principlesReconciledThisBatch:synthesis.principles.length,operationalMovements:coverage.rows.length,partialInstructions:coverage.rows.filter(x=>!x.sourceComplete).length,distinctProfiles:new Set(profileRoutes.map(x=>x.profile)).size,movementProfileRoutes:profileRoutes.length},reviewUnits:Array.from({length:24},(_,i)=>{const shard='sources-'+String(i).padStart(2,'0')+'.json',rows=usable.filter(x=>x.shard===shard);return{shard,usableSources:rows.length,words:rows.reduce((n,x)=>n+x.words,0),status:'full-content disposition still requires review; not a one-turn estimate'};}),workstreams:work.workstreams,fullTextDispositions:full.dispositions,sourceConflicts:full.conflicts,profileRoutes,partialInstructions:coverage.rows.filter(x=>!x.sourceComplete).map(x=>({id:x.id,sourceIds:x.sourceIds,instruction:x.instruction})),principles:synthesis.principles,supersededFindings:synthesis.supersededFindings,sources};
}
if(require.main===module){const root=path.resolve(__dirname,'..'),out=path.join(root,'research/transcript-synthesis-register.generated.json'),result=build(root),content=JSON.stringify(result,null,2)+'\n';if(process.argv.includes('--check')){if(!fs.existsSync(out)||fs.readFileSync(out,'utf8')!==content)throw Error('Stale synthesis register: run node scripts/reconcile-transcript-synthesis.cjs');}else fs.writeFileSync(out,content);console.log(JSON.stringify(result.summary,null,2));}
module.exports={verifyAnchor,build};
