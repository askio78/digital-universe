import { writeFile, mkdir } from 'node:fs/promises'
import { validateBytes } from 'gltf-validator'
import { serialize } from '../src/serialize.js'
import { profiles } from '../src/shape.js'
const file = serialize(profiles[process.argv[3] || 'natural'], Number(process.argv[4] || 0))
const length = new DataView(file.buffer).getUint32(12, true)
const json = JSON.parse(new TextDecoder().decode(file.slice(20, 20 + length)))
const count = json.meshes.reduce((n, m) => n + json.accessors[m.primitives[0].indices].count / 3, 0)
const root = process.argv[2] || 'dist'
await mkdir(root, { recursive: true })
await writeFile(root + '/Youlin.glb', file)
console.log(
  'glTF 2.0',
  file.length,
  'bytes',
  count,
  'triangles',
  json.meshes.length,
  'meshes',
  json.skins[0].joints.length,
  'joints'
)
const check = await validateBytes(new Uint8Array(file), { uri: 'Youlin.glb', maxIssues: 48 })
console.log(
  check.issues.numErrors,
  'errors',
  check.issues.numWarnings,
  'warnings',
  check.issues.numInfos,
  'notes'
)
if (check.issues.messages.length) console.log(check.issues.messages.slice(0, 7))
if (check.issues.numErrors) process.exitCode = 1
