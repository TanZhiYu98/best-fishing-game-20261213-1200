import test from 'node:test'
import assert from 'node:assert/strict'
import { stageScene } from '../game/src/shots/stageScenes.js'
import { describeState } from '../game/src/debug/describeState.js'

test('cover shows a real pike thrash and the four kept fish', () => {
  const s=describeState(stageScene('fight',7))
  assert.deepEqual([s.day,s.clock,s.slot,s.spot,s.mode],[3,'17:40','dusk','channel','fighting'])
  assert.deepEqual([s.fight.speciesId,s.fight.lengthCm,s.fight.phase],['pike',78,'thrash'])
  assert.ok(s.fight.distance>=9 && s.fight.distance<=13)
  assert.ok(s.fight.tension>=.75 && s.fight.tension<=.92)
  assert.equal(s.creel.length,4)
  console.log('Cover',s.fight,'today',s.today,'season',s.seasonEarned)
})
test('chart, sale and field journal use the same season', () => {
  const chart=describeState(stageScene('chart',7))
  assert.deepEqual([chart.mode,chart.slot,chart.gear.rod],['chart','dusk','ash'])
  const s=stageScene('ledger',7)
  assert.equal(s.mode,'ledger')
  const entry=s.ledger.at(-1)
  assert.equal(entry.rows.length,5)
  assert.equal(entry.rows.at(-1).speciesId,'pike')
  assert.ok(entry.total>0)
  assert.equal(s.seasonEarned,chart.seasonEarned+entry.total)
  assert.equal(describeState(stageScene('journal')).journalCount,5)
  console.log('Ledger',entry.total,'season',s.seasonEarned,entry.stats)
})
