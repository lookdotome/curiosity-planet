// 将仓库根目录 halls/ 下的所有展馆原样复制到 public/halls/，供 vite 开发服务器与构建读取。
// 展馆本身不在构建期做任何改写：桥接代码就住在各展馆自己的 js 里。
import {cp, mkdir, readdir, rm} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const appDir = fileURLToPath(new URL('../', import.meta.url))
const source = join(appDir, '..', '..', 'halls')
const target = join(appDir, 'public', 'halls')

await rm(target, {recursive: true, force: true})
await mkdir(target, {recursive: true})
const copied = []
for (const entry of await readdir(source, {withFileTypes: true})) {
  if (!entry.isDirectory()) continue
  await cp(join(source, entry.name), join(target, entry.name), {recursive: true})
  copied.push(entry.name)
}
console.log(`已同步展馆：${copied.sort().join(' / ')} → public/halls`)
