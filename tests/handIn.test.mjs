import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { buildDossier, sourceImports } from '../vendor/makefun-game.ts'

const read = path => readFileSync(path, 'utf8')
const original = '../kit/best-fishing-game-20261213-1200-kit/starter/vendor/makefun-game.ts'

test('vendor_matches_kit', { skip: !existsSync(original) }, () => {
  assert.deepEqual(readFileSync('vendor/makefun-game.ts'), readFileSync(original))
})

test('index_html_references_only_local_module', () => {
  const page = read('game/index.html')
  assert.doesNotMatch(page + read('main.ts'), /http/i)
  assert.deepEqual(page.match(/<script[^>]*>/g), ['<script type="module" src="./src/main.js">'])
})

test('static references resolve inside the game tree', () => {
  const root=resolve('game')
  const paths=readdirSync(root,{recursive:true})
  assert.ok(paths.length<=993)
  let bytes=0
  for (const name of paths) {
    const file=resolve(root,name)
    if(!statSync(file).isFile()) continue
    const text=read(file)
    bytes+=Buffer.byteLength(text)
    assert.doesNotMatch(text,/https?:|\/\/[a-z]|\bfetch\(|\bimport\s*\(|\beval\(|new Function/)
    if(name.endsWith('.js')) for (const ref of sourceImports(text)) {
      assert.ok(ref.startsWith('.')&&ref.endsWith('.js'),ref)
      const dependency=resolve(file,'..',ref)
      assert.ok(dependency.startsWith(root+'/')&&statSync(dependency).isFile(),dependency)
    }
  }
  assert.ok(bytes<=163840)
})
test('hand_in_runs_twice_identically', () => {
  const shots=JSON.parse(read('shots.json')).filter(item=>item.ship).map(item=>item.name)
  assert.equal(shots.length,4)
  assert.deepEqual(readdirSync('screenshots').sort(),shots)
  for (const name of shots) {
    const data=readFileSync('screenshots/'+name)
    assert.ok(data.length<=262144)
    assert.equal(data.readUInt16BE(0),0xffd8)
    assert.equal(data.readUInt16BE(data.length-2),0xffd9)
    const frame=data.indexOf(Buffer.from([255,192]))
    assert.ok(frame>0)
    assert.equal(data.readUInt16BE(frame+5),720)
    assert.equal(data.readUInt16BE(frame+7),1280)
  }
  const outputs=['out/a','out/b'].map(dir=>{
    execFileSync(process.execPath,['main.ts'],{env:{...process.env,MAKEFUN_OUTPUT_DIR:dir},timeout:10000})
    const bytes=readFileSync(dir+'/dossier.json')
    assert.ok(bytes.length<=1572864)
    const expected=buildDossier(dir,{text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},
      game_max_bytes:50331648,game_max_files:993,game_path_max_bytes:1000})
    assert.ok(bytes.equals(expected))
    return bytes
  })
  assert.ok(outputs[0].equals(outputs[1]))
})
