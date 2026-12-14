import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
export function load(motion=true, script=true) {
  const {window:w} = new JSDOM(readFileSync('index.html','utf8'),{url:'https://gildowpersonal.github.io/airframe-market/',runScripts:'outside-only'});
  const $ = q => w.document.querySelector(q);
  const all = q => [...w.document.querySelectorAll(q)];
  const pending = new Set(), played = [];
  w.matchMedia = q => ({matches:motion && q.includes('no-preference')});
  w.HTMLDialogElement.prototype.showModal = function(){ this.open = true; };
  w.HTMLDialogElement.prototype.close = function(){ this.open = false; };
  let enter;
  w.IntersectionObserver = class {
    constructor(cb){ enter = target => cb([{target,isIntersecting:true}]); }
    observe(el){pending.add(el)}
    unobserve(el){pending.delete(el)}
  };
  w.Element.prototype.animate = function(frames, timing){ played.push({el:this,frames,timing}) };
  if (script) w.eval(readFileSync('app.js','utf8'));
  return {w,$,all,pending,played,enter};
}
