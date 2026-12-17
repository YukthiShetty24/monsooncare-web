import { spawnSync } from 'node:child_process'

const args = process.argv.slice(2).filter(arg => arg !== '--strictPort')
  .map(arg => arg === '--host' ? '--hostname' : arg)
const result = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'dev', ...args], { stdio: 'inherit' })
process.exitCode = result.status ?? 1
