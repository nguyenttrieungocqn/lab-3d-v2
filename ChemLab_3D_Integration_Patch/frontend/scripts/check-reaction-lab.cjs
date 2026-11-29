// Run from frontend: node scripts/check-reaction-lab.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = path.join(__dirname, '../app/chemlab/_components/reaction-lab/kinetics.ts');
const transpiled = ts.transpileModule(fs.readFileSync(source, 'utf8'), {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const moduleObject = {exports:{}};
new Function('module', 'exports', transpiled)(moduleObject, moduleObject.exports);
const {Reaction,defaults,levels,parseCSV} = moduleObject.exports;
const near = (a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
function finish(r){let prev=0;for(let i=0;i<100000&&!r.done;i++){r.advance(.1);assert.ok(r.extent>=prev&&r.extent<=r.limit);prev=r.extent;}assert.ok(r.done);near(r.concentration()*.1,r.initialAcid-2*r.extent);}
for(const p of [{mass:2,concentration:1},{mass:5,concentration:.2},{mass:.5,concentration:2}]){const r=new Reaction('caco3',{...defaults('caco3'),...p});finish(r);near(r.extent,.995*r.limit);assert.ok(r.initialRate>0);}
for(const concentration of levels){const r=new Reaction('fes',{...defaults('fes'),concentration});near(r.limit,.02);near(r.theoretical,495.8);near(r.predicted,301.388);finish(r);near(r.fraction,0);near(r.volume,301.388);assert.ok(r.timeAtExtent(.019)<r.timeAtExtent(.0198));}
const standard=new Reaction('fes',{...defaults('fes'),gasCondition:'standard'});near(standard.theoretical,448);near(standard.predicted,301.388*22400/24790);
const zero=new Reaction('fes',{...defaults('fes'),efficiency:0});assert.equal(zero.predicted,0);assert.equal(zero.lag,null);
assert.deepEqual(parseCSV('time_s,co2_ml\n0,0\n2,4','caco3'),[{time:0,volume:0},{time:2,volume:4}]);assert.throws(()=>parseCSV('time_s,co2_ml\n2,3\n1,3','caco3'));
assert.deepEqual(parseCSV('time_s,h2s_ml\n2;125,5\n1,10\n2,"126,5"','fes'),[{time:1,volume:10},{time:2,volume:126.5}]);
const lib=require('../../backend-node/src/data/reactionLibrary.js');for(const [a,b,id] of [['FeS','HCl','fes'],['HCl','FeS','fes'],['CaCO3','HCl','caco3']])assert.equal(lib.lookupReaction(a,b).data.simulation.id,id);assert.match(lib.lookupReaction('Fe','HCl').data.equation,/H2 ↑/);assert.equal(lib.detectReactionInText('FeS + HCl').simulation.id,'fes');
console.log('PASS: kinetics, stoichiometry, CSV and backend lookups. No browser or GPU tests performed.');
