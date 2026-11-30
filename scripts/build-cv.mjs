// Compile chaque cv/*.tex en PDF dans public/cv/ avec Tectonic.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';

const local = process.platform === 'win32' ? '.tools/tectonic.exe' : '.tools/tectonic';
const tectonic = existsSync(local) ? local : 'tectonic';
mkdirSync('public/cv', { recursive: true });

for (const file of readdirSync('cv').filter((f) => f.endsWith('.tex'))) {
  console.log(`CV → ${file}`);
  execFileSync(tectonic, ['-o', 'public/cv', `cv/${file}`], { stdio: 'inherit' });
}
