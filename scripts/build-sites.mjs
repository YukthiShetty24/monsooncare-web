import { spawnSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const stage = await mkdtemp(resolve('.sites-build-'))
try {
  for (const path of ['app', 'components', 'lib', 'public', 'postcss.config.mjs', 'package.json', 'package-lock.json']) {
    await cp(path, join(stage, path), { recursive: true })
  }
  await rm(join(stage, 'app/api'), { recursive: true })
  await symlink(resolve('node_modules'), join(stage, 'node_modules'), 'dir')
  await writeFile(join(stage, 'next.config.mjs'), "export default { output: 'export', trailingSlash: true }")
  const build = spawnSync(process.execPath, [resolve('node_modules/next/dist/bin/next'), 'build', '--webpack'], {
    cwd: stage, stdio: 'inherit',
  })
  if (build.status !== 0) throw new Error('Next.js export failed.')

  const output = join(stage, 'out')
  const files = {}
  for (const path of await readdir(output, { recursive: true, withFileTypes: true })) {
    if (!path.isFile() || path.name.endsWith('.map')) continue
    const filename = join(path.parentPath, path.name)
    const requestPath = filename.slice(output.length)
    files[requestPath] = gzipSync(await readFile(filename)).toString('base64')
  }
  await mkdir('dist/server', { recursive: true })
  await mkdir('dist/.openai', { recursive: true })
  const draftSource = (await readFile('lib/draft.mjs', 'utf8')).replace(/^import .*\n/, '').replace('export async function draft', 'async function draft')
  const dataSource = (await readFile('lib/inspections.mjs', 'utf8')).replaceAll('export ', '')
  const workerSource = await readFile('scripts/site-worker.mjs', 'utf8')
  await writeFile('dist/server/index.js', `${dataSource}\n${draftSource}\nconst files = ${JSON.stringify(files)}\n${workerSource}`)
  await cp('.openai/hosting.json', 'dist/.openai/hosting.json')
} finally {
  await rm(stage, { recursive: true, force: true })
}
