/**
 * A minimal ZIP writer (files stored without compression), so the learner can take their project out without a library.
 * Source files are small text, so compressing would save little.
 */
const encoder = new TextEncoder();

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Files by path, as a .zip. Paths use "/" and the names are stored as UTF-8. */
export function zipFiles(files: Record<string, string>, when = new Date()): Uint8Array<ArrayBuffer> {
  const dosTime = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1);
  const dosDate = ((Math.max(when.getFullYear(), 1980) - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate();

  const entries = Object.entries(files).map(([path, content]) => {
    const data = encoder.encode(content);
    return { name: encoder.encode(path), data, crc: crc32(data) };
  });
  const localSize = entries.reduce((sum, e) => sum + 30 + e.name.length + e.data.length, 0);
  const centralSize = entries.reduce((sum, e) => sum + 46 + e.name.length, 0);
  const out = new Uint8Array(localSize + centralSize + 22);
  const view = new DataView(out.buffer);

  let offset = 0;
  const offsets: number[] = [];
  for (const e of entries) {
    offsets.push(offset);
    view.setUint32(offset, 0x04034b50, true);
    view.setUint16(offset + 4, 20, true); // version needed
    view.setUint16(offset + 6, 0x0800, true); // file names are UTF-8
    view.setUint16(offset + 8, 0, true); // stored
    view.setUint16(offset + 10, dosTime, true);
    view.setUint16(offset + 12, dosDate, true);
    view.setUint32(offset + 14, e.crc, true);
    view.setUint32(offset + 18, e.data.length, true);
    view.setUint32(offset + 22, e.data.length, true);
    view.setUint16(offset + 26, e.name.length, true);
    view.setUint16(offset + 28, 0, true);
    out.set(e.name, offset + 30);
    out.set(e.data, offset + 30 + e.name.length);
    offset += 30 + e.name.length + e.data.length;
  }

  const centralStart = offset;
  entries.forEach((e, i) => {
    view.setUint32(offset, 0x02014b50, true);
    view.setUint16(offset + 4, 20, true); // made by
    view.setUint16(offset + 6, 20, true); // version needed
    view.setUint16(offset + 8, 0x0800, true);
    view.setUint16(offset + 10, 0, true);
    view.setUint16(offset + 12, dosTime, true);
    view.setUint16(offset + 14, dosDate, true);
    view.setUint32(offset + 16, e.crc, true);
    view.setUint32(offset + 20, e.data.length, true);
    view.setUint32(offset + 24, e.data.length, true);
    view.setUint16(offset + 28, e.name.length, true);
    view.setUint32(offset + 42, offsets[i], true);
    out.set(e.name, offset + 46);
    offset += 46 + e.name.length;
  });

  view.setUint32(offset, 0x06054b50, true);
  view.setUint16(offset + 8, entries.length, true);
  view.setUint16(offset + 10, entries.length, true);
  view.setUint32(offset + 12, centralSize, true);
  view.setUint32(offset + 16, centralStart, true);
  return out;
}

/** What goes in the learner's download: every file under one folder, and a note on how to run them. */
export function exportFiles(files: Record<string, string>): Record<string, string> {
  const folder = 'angular-lab-project';
  const readme = `# My Angular Lab project

These are the files you wrote in the Angular Lab workspace. They are Angular standalone components with inline
templates, so you can run them in any Angular project:

1. Create a project: \`ng new task-board --standalone --style=css\` (or use one you have).
2. Copy these files into \`src/app\`, keeping the folders. \`styles.css\` goes next to \`src/index.html\`.
3. In \`src/main.ts\`, bootstrap the \`App\` component from \`./app/app\`, as this project's \`main.ts\` does.
4. Run \`ng serve\`.

If the lessons used RxJS or the CDK, install them too: \`npm install rxjs @angular/cdk\`.
`;
  return { ...Object.fromEntries(Object.entries(files).map(([path, content]) => [`${folder}/${path}`, content])), [`${folder}/README.md`]: readme };
}

/** Starts a download of the learner's project as "angular-lab-project.zip". */
export function downloadProject(files: Record<string, string>): void {
  const blob = new Blob([zipFiles(exportFiles(files))], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'angular-lab-project.zip';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
