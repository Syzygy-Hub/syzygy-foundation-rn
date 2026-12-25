import { readFileSync } from 'fs';
import { join } from 'path';
import { SyzygyVersion } from '../sharedtypes/SyzygyVersion';

const root = join(__dirname, '..', '..');
const read = (file: string): string => readFileSync(join(root, file), 'utf8');

describe('SyzygyVersion', () => {
  it('version.matches-manifest', () => {
    const manifest = /^version:\s*(\S+)\s*$/m.exec(read('syzygy.yml'))?.[1];
    expect(manifest).toBeDefined();
    expect(SyzygyVersion.toString(SyzygyVersion.current)).toBe(manifest);
    expect(JSON.parse(read('package.json')).version).toBe(manifest);
    const lock = JSON.parse(read('package-lock.json'));
    expect(lock.version).toBe(manifest);
    expect(lock.packages[''].version).toBe(manifest);
  });
});
