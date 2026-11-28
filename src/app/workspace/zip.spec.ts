import { crc32, exportFiles, zipFiles } from './zip';

/** Reads the zip back the way an unzip tool does: the end record, then the central directory. */
function readZip(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = bytes.length - 22;
  expect(view.getUint32(end, true)).toBe(0x06054b50);
  const count = view.getUint16(end + 10, true);
  let offset = view.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  const entries: { name: string; content: string; crcOk: boolean }[] = [];
  for (let i = 0; i < count; i++) {
    expect(view.getUint32(offset, true)).toBe(0x02014b50);
    const crc = view.getUint32(offset + 16, true);
    const size = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const local = view.getUint32(offset + 42, true);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    expect(view.getUint32(local, true)).toBe(0x04034b50);
    const dataStart = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const data = bytes.subarray(dataStart, dataStart + size);
    entries.push({ name, content: decoder.decode(data), crcOk: crc32(data) === crc });
    offset += 46 + nameLength;
  }
  return entries;
}

describe('zip', () => {
  it('computes the standard CRC-32 check value', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });

  it('writes every file with its name, content and checksum, folders and non-English text included', () => {
    const entries = readZip(zipFiles({ 'app.ts': 'export class App {}\n', 'ui/card.ts': 'const مرحبا = "✓";\n', 'empty.css': '' }));
    expect(entries.map((e) => e.name)).toEqual(['app.ts', 'ui/card.ts', 'empty.css']);
    expect(entries[1].content).toBe('const مرحبا = "✓";\n');
    expect(entries.every((e) => e.crcOk)).toBeTrue();
  });

  it('puts the project in one folder next to a README that explains how to run it', () => {
    const files = exportFiles({ 'main.ts': 'x', 'ui/card.ts': 'y' });
    expect(Object.keys(files).sort()).toEqual(['angular-lab-project/README.md', 'angular-lab-project/main.ts', 'angular-lab-project/ui/card.ts']);
    expect(files['angular-lab-project/README.md']).toContain('ng serve');
  });
});
