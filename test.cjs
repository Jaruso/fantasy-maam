/* Dependency-free smoke and arithmetic checks. This is not a browser layout test. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const raw = JSON.parse(html.match(/<script type="application\/json" id="season-data">([\s\S]*?)<\/script>/)[1]);
const source = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const elements = new Map();
const mockCtx = new Proxy({}, {get(o,p){return p in o?o[p]:(()=>{})}});
function element(id) {
  if(!elements.has(id)) elements.set(id,{
    id,textContent:id==="season-data"?JSON.stringify(raw):"",innerHTML:"",value:"",style:{},
    attributes:{},classList:{toggle(){}},setAttribute(k,v){this.attributes[k]=v;},
    querySelectorAll(selector){return selector==="button"?[...this.innerHTML.matchAll(/data-sort="([^"]+)"/g)].map(m=>({dataset:{sort:m[1]}})):[];},
    getBoundingClientRect(){return {width:640,height:280,left:0,top:0};},
    getContext(){return mockCtx;},addEventListener(){},scrollIntoView(){},click(){}
  });
  return elements.get(id);
}
let downloadBlob;
class FakeBlob{constructor(parts,opts){downloadBlob=parts.join("");this.opts=opts}}
const sandbox = {
  console,document:{getElementById:element,createElement:()=>element("new")},window:{devicePixelRatio:1,addEventListener(){},print(){}},
  ResizeObserver:class{observe(){}},Blob:FakeBlob,URL:{createObjectURL(){return"blob:test"},revokeObjectURL(){}},setTimeout(fn){fn()}
};
vm.createContext(sandbox);
vm.runInContext(source,sandbox);
const run=code=>vm.runInContext(code,sandbox);
assert.equal(run("games.length"),70);
assert.equal(run("rows.length"),140);
assert.equal(run("weeks.length"),14);
assert.equal(run("stats.length"),10);
const joe=run('stats.find(t=>t.name==="First Down Syndrome")');
assert.equal(joe.wins,6);
assert.equal(joe.losses,8);
assert.equal(joe.pf.toFixed(2),"2042.02");
assert.equal(joe.pa.toFixed(2),"2056.04");
assert.equal(joe.expected.toFixed(2),"8.67");
assert.equal(joe.lift.toFixed(2),"15.52");
assert.equal(joe.liftCount,10);
assert.equal(run('String(standings.map(t=>t.name))'),"BallzDeep,Bonnie Blue 42,Let him Cook,Bubble Buddies,Blitzburg Barnacles,First Down Syndrome,Tua Girls One Kupp,All Star Season,Kevin Goldschmidt,ShowmethemTDS");
assert.equal((element("standings-body").innerHTML.match(/<tr /g)||[]).length,10);
assert.equal((element("heatmap").innerHTML.match(/<td /g)||[]).length,140);
assert.equal((element("matchup-body").innerHTML.match(/<tr>/g)||[]).length,14);
assert.equal(element("selected-team").textContent,"First Down Syndrome");
run('sortKey="pf";sortDir=-1;renderStandings()');
assert.match(element("standings-body").innerHTML.split("</tr>")[0],/BallzDeep/);
run('sortDir=1;renderStandings()');
assert.match(element("standings-body").innerHTML.split("</tr>")[0],/ShowmethemTDS/);
element("heat-rank").onclick();
assert.equal(element("heat-rank").attributes["aria-pressed"],"true");
assert.equal(element("heat-high").textContent,"Rank 1");
run('selectTeam(stats.find(t=>t.name==="Let him Cook").id,false)');
assert.equal(element("selected-team").textContent,"Let him Cook");
assert.match(element("team-summary").innerHTML,/−11.96/);
element("download-data").onclick();
assert.equal(downloadBlob.split("\n").length,141);
assert.equal(element("new").download,"2026-fantasy-weekly-scores.csv");
assert.equal(run("sum(stats.map(t=>t.pf)).toFixed(2)"),run("sum(stats.map(t=>t.pa)).toFixed(2)"));
assert.equal(run("sum(stats.map(t=>t.allplay))"),630);
console.log("PASS: complete season scores, calculations, all standings, interactive render paths, ranking toggle, team selection, CSV export");
