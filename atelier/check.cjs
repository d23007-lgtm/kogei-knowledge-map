// Run with Node.js. Check the data, map routes and local assets without a browser.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict')
const read = name => fs.readFileSync(__dirname+'/'+name,'utf8')
for (const file of ['index.html','study.html']) {
  for (const [,url] of read(file).matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (!url.startsWith('https:')) read(url.split('?')[0])
  }
}
for (const f of fs.readdirSync(__dirname).filter(n=>n.endsWith('.js'))) new vm.Script(read(f))
for (const width of [393,1366]) {
  const element = () => ({
    classList:{toggle(){},remove(){},add(){}}, style:{setProperty(){}},
    clientWidth:width, clientHeight:width===393?563:650,
    querySelector:element,querySelectorAll:()=>[],showModal(){this.open=true},focus(){}
  })
  const world=element(), dialog=element()
  const context={window:{},document:{querySelector:s=>s==='#world'?world:s==='dialog'?dialog:element(),
    querySelectorAll:()=>[],addEventListener(){}},requestAnimationFrame:f=>f(),
    woodView(){dialog.innerHTML='wood'},potView(){dialog.innerHTML='pot'}}
  const run = s=>vm.runInNewContext(s,context)
  run(['collection.js','symbols.js','land.js'].map(read).join('\n'))
  const {viewpoints,crafts,sources}=run('collection')
  assert.equal(new Set(crafts.map(c=>c.id)).size,15)
  assert.equal(viewpoints.length,5)
  assert.equal(crafts.filter(c=>sources[c.source].match==='pending').length,6)
  assert.equal(world.innerHTML.match(/class="tile"/g).length,15)
  const tap=id=>world.onclick({target:{closest:()=>({dataset:{a:id}})}})
  viewpoints.forEach((v,i)=>{
    tap('z'+i)
    const items=crafts.filter(c=>c.viewpoint===v.id)
    assert.equal(items.length,3)
    items.forEach((c,j)=>{
      tap('k'+(3*i+j))
      if (c.id==='K01'||c.id==='K13') assert.equal(dialog.innerHTML,c.id==='K01'?'wood':'pot')
      else assert(dialog.innerHTML.includes(sources[c.source].label))
      tap('q'+i)
      assert(dialog.innerHTML.includes(v.question))
      for(const other of items) assert(dialog.innerHTML.includes(other.title))
      assert(!dialog.innerHTML.includes('undefined'))
    })
  })
  console.log(width,'map routes OK')
}
