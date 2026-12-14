import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const root = 'https://gildowpersonal.github.io/airframe-market/';
const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim();
const revision = git('rev-parse','HEAD');
const build = JSON.parse(execFileSync('gh',['api','repos/GilDowPersonal/airframe-market/pages/builds/latest']));
assert.equal(build.commit,revision);assert.equal(build.status,'built');
const files=git('ls-files','index.html','*.css','app.js','assets').split('\n');
assert(files.length>=20 && files.includes('index.html'));
git('diff','--exit-code','HEAD','--',...files);
for (const file of files) {
  const res=await fetch(root+(file==='index.html'?'':file),{signal:AbortSignal.timeout(30000)});
  assert.equal(res.status,200,file);
  assert(Buffer.from(await res.arrayBuffer()).equals(readFileSync(file)),file);
}
console.log(revision,files.length,'published catalog matches local release');
