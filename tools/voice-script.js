// Run node tools/voice-script.js after editing the bilingual game script.
const fs=require('node:fs'),vm=require('node:vm');
const {lines,voices,stops,chapters,checks}=vm.runInNewContext(fs.readFileSync('src/script50.js','utf8')+'\nREEL');
const kana=['せいらん','しおみ','きりみなと','ほしかわ','しらはま','いなほ','もりざか','ゆのはな','つきみだい','とうの'];
const guide=[['環海線','かんかいせん'],...stops.map((s,k)=>[s,kana[k]])];
const rows=[['ID','場面','役名','日本語','繁體中文','秒數上限','読み方']];
for(const c of Object.values(lines)){
  const chapter=chapters.find(ch=>ch.cues.includes(c));
  const scene=chapter?chapter.stop+'　'+chapter.jp:checks.includes(c)?'発車確認':voices[c.who][0];
  const reading=guide.filter(([s])=>c.jp.includes(s)).map(a=>a.join('＝')).join('、');
  rows.push([c.id,scene,chapter&&c.who==='guard'?'ベテラン車掌':voices[c.who][0],c.jp,c.tw,c.seconds,reading||"—"]);
}
fs.writeFileSync('voice-script.tsv','\uFEFF'+rows.map(row=>row.join('\t')).join('\n')+'\n');
