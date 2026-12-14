import assert from 'node:assert/strict';
import {load} from './site.mjs';
const {pending,played,enter,w,all} = load();
const pictures = all('main .reveal img');
assert.equal(new Set(pictures.map(el=>el.src)).size,6);
assert.equal(pending.size,pictures.length);
assert.equal(played.length,0);
for (const [n,image] of pictures.entries()) {
  assert(pending.has(image));enter(image);
  image.dispatchEvent(new w.Event('load'));
  assert.equal(played.length,n+1);
  const {el,frames,timing} = played.at(-1);
  assert.equal(el,image);assert(frames[0].opacity < .5 && frames[1].opacity === 1 && timing.duration >= 400);
  assert(!pending.has(image));
}
for (const site of [load(false),load(true,false)]) {
  assert.equal(site.pending.size,0);
  assert.equal(site.all('.reveal img').filter(i=>i.src && !i.closest('[hidden]')).length,pictures.length);
}
console.log('scroll reveal and fallbacks verified');
