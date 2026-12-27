// Repository names are read from the clones, never written in the code: this repository is public, the studio repository is private.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
/** Address of the private studio repository: the clone next to this one that holds the skill stickman-reel. */
export function studioUrl(repo) {
  const up = path.dirname(repo), dirs = process.env.AUTOPILOT_STUDIO ? [process.env.AUTOPILOT_STUDIO] : fs.readdirSync(up).map(d => path.join(up, d));
  const dir = dirs.find(d => fs.existsSync(path.join(d, '.claude/skills/stickman-reel')) && fs.existsSync(path.join(d, 'studio/fast')));
  return dir ? spawnSync('git', ['-C', dir, 'remote', 'get-url', 'origin'], { encoding: 'utf8' }).stdout.trim() : '';
}
export function repoName(dir) {
  const url = process.env.GITHUB_REPOSITORY || spawnSync('git', ['-C', dir, 'remote', 'get-url', 'origin'], { encoding: 'utf8' }).stdout || '';
  return url.trim().replace(/\/$/, '').replace(/\.git$/, '').match(/([\w.-]+\/[\w.-]+)$/)?.[1] ?? 'Lab-content/reel-autopilot';
}
