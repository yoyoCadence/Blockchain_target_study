import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from '../server.js';
test('dashboard serves its home-screen icons and manifest under the CSP',async()=>{
 const server=createServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`;
 try {
  const html=await (await fetch(base)).text();
  assert.match(html,/<link rel="apple-touch-icon" href="\/icons\/apple-touch-icon\.png">/);
  assert.match(html,/<link rel="manifest" href="\/manifest\.webmanifest">/);
  const res=await fetch(`${base}/manifest.webmanifest`);assert.equal(res.status,200);
  assert.match(res.headers.get('content-type'),/application\/manifest\+json/);
  const manifest=await res.json();assert.ok(manifest.icons.some(i=>i.purpose==='maskable'));
  for (const src of ['/icons/apple-touch-icon.png',...manifest.icons.map(i=>i.src)]) {
   const icon=await fetch(base+src);assert.equal(icon.status,200,src);
   assert.match(icon.headers.get('content-type'),/^image\//,src);
   assert.ok((await icon.arrayBuffer()).byteLength>500,src);
  }
 } finally {server.close();}
});
