import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildXlsx } from './xlsx';

describe('buildXlsx', () => {
  it('menghasilkan zip dengan workbook, sheet, dan isi sel', () => {
    const b = buildXlsx([{ name: 'Tindak lanjut', rows: [['Nomor', 'Jumlah'], ['TL-1', 3], ['A & <b>', 4.5]] }, { name: 'Dua', rows: [['x']] }]);
    expect(b[0]).toBe(0x50);
    expect(b[1]).toBe(0x4b);
    const s = new TextDecoder().decode(b);
    expect(s).toContain('xl/worksheets/sheet2.xml');
    expect(s).toContain('<sheet name="Tindak lanjut"');
    expect(s).toContain('A &amp; &lt;b&gt;');
    expect(s).toContain('<v>4.5</v>');
    if (process.env.XLSX_OUT) fs.writeFileSync(path.join(os.tmpdir(), 'cek.xlsx'), b);
  });
});
