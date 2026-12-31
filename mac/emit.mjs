// Translate this project's trusted Machine V1 records into a single C11 translation unit.
// This deliberately small emitter is not a language front end or a sandbox.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','')
const raw=['programs.entail','launch.entail'].map(read).join('\n')
const darwin=true
function name(x){
 if(!/^[A-Za-z_]\w*$/.test(x))throw Error('bad identifier '+x)
 return 'e_'+x
}
function decl(t,n=''){
 const [op,a,b]=t
 switch(op){
 case 'name':return (['Rect','Msg','Class'].includes(a)?name(a):a)+' '+n
 case 'ptr':return decl(a,a[0]==='function'?'(*'+n+')':'*'+n)
 case 'array':return decl(a,n+'['+expr(b)+']')
 case 'const':return 'const '+decl(a,n)
 case 'function':return decl(a,n+'('+(b.map(([sym,ty])=>decl(ty,sym?name(sym):'')).join(',')||'void')+')')
 case 'struct':return 'struct { '+b.map(([key,ty])=>decl(ty,name(key))+';').join(' ')+' } '+n
 default:throw Error('type '+op)
 }
}
function expr(t){
 const [op,a,b,c]=t
 switch(op){
 case 'ref':return name(a)
 case 'num':if(!/^-?\d+$/.test(a))throw Error(a);return Number(a)>2147483647&&Number(a)<4294967296?'((int)'+a+'U)':a
 case 'text':return JSON.stringify(a)
 case 'index':return expr(a)+'['+expr(b)+']'
 case 'field':return '('+expr(b)+')'+a+name(c)
 case 'size':return '((int)sizeof('+decl(a)+'))'
 case 'cast':return '(('+decl(a)+')('+expr(b)+'))'
 case 'choose':return '('+expr(a)+' ? '+expr(b)+' : '+expr(c)+')'
 case 'unary':return '('+a+'('+expr(b)+'))'
 case 'binary':return '('+expr(b)+' '+a+' '+expr(c)+')'
 case 'call':return expr(a)+'('+b.map(expr).join(',')+')'
 case 'empty':return ''
 default:throw Error('expression '+op)
 }
}
const globals=[],protos=[],code=[]
let depth=0,procs=0,units=0
for(const line of raw.split('\n')){
 if(!line.trim()||line.trim().startsWith('#'))continue
 const m=line.match(/^(\w+)\((.*)\)$/)
 if(!m)throw Error(line.slice(0,90))
 const [a,b,c,d]=JSON.parse('['+m[2]+']')
 switch(m[1]){
 case 'MACHINE_V1':if(a!=='x86_64'&&a!=='arm64')throw Error(a);units++;break
 case 'M_BIND':{
  if(c.includes('extern')&&darwin)throw Error('Unsupported external '+a)
  const extern=c.includes('extern')
  let symbol=extern?a:name(a)
  if(extern)globals.push('#define '+name(a)+' '+a)
  let init=expr(d)
  let text=(extern?'extern __declspec(dllimport) ':c.includes('typedef')?'typedef ':c.includes('static')?'static ':'')+decl(b,symbol)
  if(init)text+=' = '+init
  else if(depth&&!c.includes('static'))text+=' = {0}'
  ;(depth?code:globals).push(text+';')
  break
 }
 case 'M_ASSERT':globals.push('_Static_assert('+expr(a)+','+JSON.stringify(b)+');');break
 case 'M_PROC':{
  if(depth)throw Error('nested '+a)
  const h='static '+decl(b,name(a))
  protos.push(h+';');code.push(h+' {');procs++;depth++;break
 }
 case 'M_END':code.push('}');depth--;break
 case 'M_IF':case 'M_WHILE':code.push((m[1]==='M_IF'?'if':'while')+'('+expr(a)+'){');depth++;break
 case 'M_ELSE':code.push('}else{');break
 case 'M_RETURN':code.push('return '+expr(a)+';');break
 case 'M_STEP':code.push(expr(a)+';');break
 case 'M_BREAK':code.push('break;');break
 default:throw Error('not supported '+m[1])
 }
}
if(depth)throw Error('scope')

if(units!==2||procs!==8)throw Error('incomplete engine source')
const text=[read('platform.h'),...globals,...protos,...code,read('smoke.c')].join('\n')+'\n'
fs.mkdirSync('../build',{recursive:true})
fs.writeFileSync('../build/renderer.c',text)
console.log('Generated',procs,'procedures for the macOS renderer')
