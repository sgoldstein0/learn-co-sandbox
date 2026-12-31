// Verify the reference snapshot, then keep these checks alongside any forks.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {Script} from 'node:vm'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read=p=>readFileSync(p,'utf8').replaceAll('\r','')
const hash=b=>createHash('sha256').update(b).digest('hex')
const html=read('build/Foundry.html')
assert.equal(hash(html),'4f34f7c2a19ab5e360e006fa62c7b29c3cf390dd37782af10e92f906ccfaf8f0')
new Script(html.split('<script>').pop().split('</script>')[0])
assert.equal(hash(read('windows/native.entail')),'8fc7c911c374e5ee9b09096d7760d549e7065a8ddaac99db5aad8ab6fd812ce0')
const baseline={
 "programs": [
  55644,
  "5a826c56ae7df3f663f8a9c204c67723cc20571aebf68d27eb108e1747c9a82e"
 ],
 "use41": [
  213,
  "80b32708dd3a3c58abf34dfcad0558895fc96103b25d4516aa9885eba1cfe4c3"
 ],
 "cache41": [
  1692,
  "9d6c9a1f9605e15a44d1b3929143085b5d2963cd492e320ef30ca3f1f5d16025"
 ],
 "set41": [
  129,
  "6a5ffcd1d76187d26e8ecb8f29e7683b47ccb9288303b37b8c046b7801d591cf"
 ],
 "linkLand37": [
  459,
  "05a15f7c898044e04f8bb87f1958c11f119f34f42ef7371250bf1568e7a1da49"
 ],
 "link": [
  416,
  "5f268e4c5f1d478d3240a80b6b8b0549a7c7c0e6132a9d7708a6b98c0af17c0f"
 ],
 "shader": [
  362,
  "b9e129e632ecc7b650098b59af99cee419d5104849e53cc31f4d0112b33de71f"
 ],
 "startDisplay37": [
  739,
  "5ee55ea74750b46402e18f26b874db4ec58ca9e25ed664054619aae9e1682465"
 ]
}
const src=read('build/renderer.c')
for(const [name,[length,digest]] of Object.entries(baseline)){
 const start=src.search(new RegExp('static (int|void) e_'+name+'\\([^\\n]*\\) \\{'))
 assert(start>=0,name)
 const body=src.slice(start,start+length)
 assert.equal(hash(body),digest,name)
 assert.equal(src[start+length],'\n')
}
assert.equal(src.match(/#version 410 core/g).length,16)
assert.equal((src.match(/^e_cache41\(/gm)||[]).length,8)
console.log('PASS offline range, native reference source, 8 emitted procedures, 16 shader sources, 8 link targets')
