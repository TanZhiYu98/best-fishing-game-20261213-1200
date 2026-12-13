// Export the game's unedited canvas JPEGs and compare two local sheet sizes.
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { once } from 'node:events'
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, delimiter } from 'node:path'
import { strict as assert } from 'node:assert'
import { serveGame } from './serveGame.mjs'

function findChrome() {
  const names=['google-chrome','google-chrome-stable','chromium','chromium-browser']
  const candidates=names.flatMap(name=>process.env.PATH.split(delimiter).map(dir=>join(dir,name)))
  const cached=globSync(join(homedir(),'.cache/ms-playwright/chromium-*/chrome-linux*/chrome'))
  const binary=[process.env.CHROME_BIN,...candidates,...cached].find(file=>file && existsSync(file))
  if(!binary) throw Error('Set CHROME_BIN to an installed desktop Chrome')
  return binary
}
function verifySize(bytes) {
  assert.equal(bytes.readUInt16BE(0),0xffd8)
  for(let i=2;i<bytes.length-9;) {
    const tag=bytes.readUInt16BE(i)
    if([0xffc0,0xffc1,0xffc2].includes(tag)) {
      assert.equal(bytes.readUInt16BE(i+5),720)
      assert.equal(bytes.readUInt16BE(i+7),1280)
      return
    }
    i+=2+bytes.readUInt16BE(i+2)
  }
  throw Error('Missing JPEG frame')
}
const chrome=findChrome()
const run=promisify(execFile)
async function capture(query) {
  const args=['--headless=new','--disable-gpu','--hide-scrollbars','--disable-background-networking',
    '--window-size=1280,720','--virtual-time-budget=5000','--dump-dom']
  if(process.env.CHROME_NO_SANDBOX==='1') args.push('--no-sandbox')
  const {stdout}=await run(chrome,[...args,'http://127.0.0.1:8123/'+query],{maxBuffer:4*1024*1024,timeout:30000})
  const data=stdout.match(/<pre id="capture-data"[^>]*>data:image\/jpeg;base64,([^<]+)</)
  assert.ok(data,'Missing browser capture for '+query)
  return Buffer.from(data[1],'base64')
}
async function takeShot(shot) {
  for(let q=92;q>=60;q-=4) {
    const bytes=await capture(shot.query+'&capture=jpeg&q='+q/100)
    if(bytes.length>240000) continue
    verifySize(bytes)
    writeFileSync('out/shots-preview/'+shot.name,bytes)
    if(shot.ship) writeFileSync('screenshots/'+shot.name,bytes)
    console.log(shot.name,'1280 × 720',bytes.length,'bytes, quality',q)
    return
  }
  throw Error('No JPEG within budget for '+shot.name)
}

console.log('Using',chrome)
for(const path of ['work','out/shots-preview','screenshots']) mkdirSync(path,{recursive:true})
const server=serveGame(8123,true)
try {
  await once(server,'listening')
  const shots=JSON.parse(readFileSync('shots.json','utf8'))
  for(const shot of shots) await takeShot(shot)
  for (const n of [3,4]) {
    const file='work/contact-sheet-'+n+'.jpg'
    writeFileSync(file,await capture('contactSheet.html?capture=jpeg&count='+n))
    console.log(file)
  }
} finally {
  server.close()
}
