import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mkdirSync } from 'node:fs'
const dir = process.env.CAPTURES || join(tmpdir(), 'youlin-captures')
mkdirSync(dir, { recursive: true })
export const capture = (name) => join(dir, name)
export async function launch() {
  return chromium.launch({
    executablePath:
      process.env.BROWSER || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--disable-dev-shm-usage',
    ],
  })
}
