/** A file to put in a zip: a path (forward slashes, no leading slash) and its text. */
export interface ZipEntry {
  path: string;
  content: string;
}

const encoder = new TextEncoder();

let crcTable: Uint32Array | null = null;
function crc32(bytes: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** MS-DOS date and time fields (the zip format's only timestamps), in local time. */
function dosDateTime(date: Date): { time: number; day: number } {
  const year = Math.max(1980, date.getFullYear());
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1),
    day: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

/**
 * A zip archive with every file stored uncompressed ("store" method): no library, works offline, and the files are
 * small text. Names are UTF-8. Open it with any unzip tool or the OS.
 */
export function createZip(entries: readonly ZipEntry[], now: Date = new Date()): Uint8Array {
  const { time, day } = dosDateTime(now);
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  const header = (size: number) => {
    const bytes = new Uint8Array(size);
    return { bytes, view: new DataView(bytes.buffer) };
  };

  for (const entry of entries) {
    const name = encoder.encode(entry.path);
    const data = encoder.encode(entry.content);
    const crc = crc32(data);

    const local = header(30 + name.length);
    local.view.setUint32(0, 0x04034b50, true); // local file header signature
    local.view.setUint16(4, 20, true); // version needed
    local.view.setUint16(6, 0x0800, true); // flags: UTF-8 names
    local.view.setUint16(8, 0, true); // method: stored
    local.view.setUint16(10, time, true);
    local.view.setUint16(12, day, true);
    local.view.setUint32(14, crc, true);
    local.view.setUint32(18, data.length, true); // compressed size
    local.view.setUint32(22, data.length, true); // uncompressed size
    local.view.setUint16(26, name.length, true);
    local.bytes.set(name, 30);
    chunks.push(local.bytes, data);

    const entryHeader = header(46 + name.length);
    entryHeader.view.setUint32(0, 0x02014b50, true); // central directory signature
    entryHeader.view.setUint16(4, 20, true); // version made by
    entryHeader.view.setUint16(6, 20, true); // version needed
    entryHeader.view.setUint16(8, 0x0800, true);
    entryHeader.view.setUint16(10, 0, true);
    entryHeader.view.setUint16(12, time, true);
    entryHeader.view.setUint16(14, day, true);
    entryHeader.view.setUint32(16, crc, true);
    entryHeader.view.setUint32(20, data.length, true);
    entryHeader.view.setUint32(24, data.length, true);
    entryHeader.view.setUint16(28, name.length, true);
    entryHeader.view.setUint32(42, offset, true); // where the local header starts
    entryHeader.bytes.set(name, 46);
    central.push(entryHeader.bytes);

    offset += local.bytes.length + data.length;
  }

  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const end = header(22);
  end.view.setUint32(0, 0x06054b50, true); // end of central directory
  end.view.setUint16(8, entries.length, true);
  end.view.setUint16(10, entries.length, true);
  end.view.setUint32(12, centralSize, true);
  end.view.setUint32(16, offset, true);

  const all = [...chunks, ...central, end.bytes];
  const out = new Uint8Array(all.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const chunk of all) {
    out.set(chunk, at);
    at += chunk.length;
  }
  return out;
}

/** Read the files back from a zip made by `createZip` (used by tests; checks every CRC). */
export function readStoredZip(zip: Uint8Array): ZipEntry[] {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const decoder = new TextDecoder();
  const entries: ZipEntry[] = [];
  const count = view.getUint16(zip.length - 22 + 10, true);
  let at = view.getUint32(zip.length - 22 + 16, true);
  for (let i = 0; i < count; i++) {
    if (view.getUint32(at, true) !== 0x02014b50) throw new Error("Bad central directory entry");
    const crc = view.getUint32(at + 16, true);
    const size = view.getUint32(at + 24, true);
    const nameLength = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    const path = decoder.decode(zip.subarray(at + 46, at + 46 + nameLength));
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const data = zip.subarray(start, start + size);
    if (crc32(data) !== crc) throw new Error(`Bad CRC for ${path}`);
    entries.push({ path, content: decoder.decode(data) });
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return entries;
}
