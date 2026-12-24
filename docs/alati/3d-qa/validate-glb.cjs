'use strict';
// SC3D QA candidate. Standard GLB conformance, not animation/design approval.
const fs = require('node:fs');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const path = require('node:path');
const VERSION = '2.0.0-dev.3.10';
const LIMIT = 64 * 1024 * 1024;
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
function fixture(kind) {
  const animated = ['animated', 'bad-morph', 'bad-animation'].includes(kind);
  const chunks = [], views = [], accessors = [];
  let size = 0;
  function put(values, type, componentType, target, count, bounds) {
    const padding = (4 - size % 4) % 4;
    if (padding) { chunks.push(Buffer.alloc(padding)); size += padding; }
    const stride = componentType === 5126 ? 4 : 2;
    const bytes = Buffer.alloc(values.length * stride);
    values.forEach((v,i) => componentType === 5126 ? bytes.writeFloatLE(v,4*i) : bytes.writeUInt16LE(v,2*i));
    const view = {buffer:0,byteOffset:size,byteLength:bytes.length};
    if (target) view.target = target;
    const a = {bufferView:views.length,componentType,count,type};
    if (bounds) Object.assign(a,bounds);
    views.push(view); accessors.push(a); chunks.push(bytes); size += bytes.length;
    return accessors.length-1;
  }
  const pos = put([0,0,0,1,0,0,0,1,0,0,0,1],'VEC3',5126,34962,4,{min:[0,0,0],max:[1,1,1]});
  const idx = put([0,2,1,0,1,3,0,3,2,1,2,kind==='bad-index'?9:3],'SCALAR',5123,34963,12);
  const primitive = {attributes:{POSITION:pos},indices:idx,mode:4};
  const mesh = {primitives:[primitive]};
  const doc = {asset:{version:'2.0',generator:'Snail City synthetic QA'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[mesh]};
  if (animated) {
    const morph = [0,0,0,0,0,0,0,0,0,0,0,0.25];
    const bad = kind === 'bad-morph';
    primitive.targets = [{POSITION:put(bad?morph.slice(0,9):morph,'VEC3',5126,34962,bad?3:4,{min:[0,0,0],max:[0,0,bad?0:0.25]})}];
    mesh.weights = [0];
    mesh.extras = {targetNames:['TestBend']};
    const input = put([0,1],'SCALAR',5126,undefined,2,{min:[0],max:[1]});
    const output = put(kind==='bad-animation'?[0]:[0,1],'SCALAR',5126,undefined,kind==='bad-animation'?1:2);
    doc.animations = [{name:'TestMotion',samplers:[{input,output,interpolation:'LINEAR'}],channels:[{sampler:0,target:{node:0,path:'weights'}}]}];
  }
  doc.bufferViews=views; doc.accessors=accessors; doc.buffers=[{byteLength:size}];
  chunks.push(Buffer.alloc((4-size%4)%4));
  const bin=Buffer.concat(chunks), body=Buffer.from(JSON.stringify(doc));
  const json=Buffer.concat([body,Buffer.alloc((4-body.length%4)%4,32)]);
  const header=Buffer.alloc(12),jh=Buffer.alloc(8),bh=Buffer.alloc(8);
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+bin.length,8);
  jh.writeUInt32LE(json.length);jh.write('JSON',4);bh.writeUInt32LE(bin.length);bh.write('BIN\0',4);
  return Buffer.concat([header,jh,json,bh,bin]);
}
function assertHeader(bytes) {
  assert(bytes.length >= 20 && bytes.length <= LIMIT,'invalid GLB size');
  assert(bytes.toString('ascii',0,4)==='glTF' && bytes.readUInt32LE(4)===2,'GLB 2.0 required');
  assert(bytes.readUInt32LE(8)===bytes.length,'GLB length mismatch');
}
async function validate(bytes, name, validator) {
  assertHeader(bytes);
  let external = false;
  const report = await validator.validateBytes(new Uint8Array(bytes), {
    uri:name, format:'glb', maxIssues:0,
    externalResourceFunction: () => { external=true; return Promise.reject('External resources forbidden in self-contained GLB QA'); }
  });
  assert(report && report.issues && Number.isInteger(report.issues.numErrors) && report.issues.numErrors>=0,'invalid validator result');
  assert(report.validatorVersion===VERSION,'unexpected validator version');
  return {name,sha256:sha(bytes),bytes:bytes.length,externalResourceRequested:external,
    status:report.issues.numErrors===0&&!external?'PASS_GLTF_CONFORMANCE':'FAIL_GLTF_CONFORMANCE',report};
}
async function selfTest(validator) {
  const cases = [
    ['static',true],['animated',true],['bad-index',false],['bad-morph',false],['bad-animation',false]
  ];
  const results=[];
  for (const [name,expected] of cases) {
    const result=await validate(fixture(name),name+'.glb',validator);
    const passed=(result.status==='PASS_GLTF_CONFORMANCE')===expected;
    results.push({expectedPass:expected,controlPassed:passed,...result});
  }
  let rejected=false;
  try {assertHeader(fixture('static').subarray(0,-1));} catch {rejected=true;}
  results.push({name:'truncated-header',expectedPass:false,controlPassed:rejected,scope:'wrapper header guard'});
  const ok=results.every(x=>x.controlPassed);
  console.log(JSON.stringify({scope:'synthetic GLB controls, not a game or model approval',status:ok?'PASS_LIMITED_SMOKE':'FAIL',validatorVersion:VERSION,passed:results.filter(x=>x.controlPassed).length,total:results.length,results},null,2));
  return ok?0:1;
}
async function main() {
  const args=process.argv.slice(2);
  if (args.length!==1) {console.error('Usage: node validate-glb.cjs --self-test | FILE.glb');return 2;}
  const validator=require('gltf-validator');
  if (args[0]==='--self-test') return selfTest(validator);
  if (path.extname(args[0]).toLowerCase()!=='.glb') {console.error('Only self-contained GLB input supported');return 2;}
  const info=fs.statSync(args[0]);assert(info.isFile()&&info.size<=LIMIT,'invalid file or over LAB limit');
  const result=await validate(fs.readFileSync(args[0]),path.basename(args[0]),validator);
  console.log(JSON.stringify(result,null,2));
  return result.status==='PASS_GLTF_CONFORMANCE'?0:1;
}
if (require.main===module) main().then(code=>{process.exitCode=code;}).catch(error=>{console.error(JSON.stringify({status:'INVALID_INPUT_OR_TOOL_ERROR',message:String(error)}));process.exitCode=1;});
module.exports={fixture,assertHeader,validate};
