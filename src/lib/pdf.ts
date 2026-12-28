/**
 * A one-page PDF showing one RGB JPEG edge to edge. PDF can hold a JPEG as it is, so this only
 * writes the few objects around it, which saves a PDF library.
 */
export function jpegToPdf(jpeg: Buffer, { width, height }: { width: number; height: number }) {
  const draw = `q ${width} 0 0 ${height} 0 0 cm /Picture Do Q`;
  const objects: (string | Buffer)[][] = [
    ["<< /Type /Catalog /Pages 2 0 R >>"],
    ["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"],
    [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Contents 4 0 R /Resources << /XObject << /Picture 5 0 R >> >> >>`,
    ],
    [`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`],
    [
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
      jpeg,
      "\nendstream",
    ],
  ];

  const chunks: Buffer[] = [];
  let length = 0;
  const write = (part: string | Buffer) => {
    const chunk = typeof part === "string" ? Buffer.from(part, "latin1") : part;
    chunks.push(chunk);
    length += chunk.length;
  };

  write("%PDF-1.4\n");
  const offsets = objects.map((parts, index) => {
    const offset = length;
    write(`${index + 1} 0 obj\n`);
    parts.forEach(write);
    write("\nendobj\n");
    return offset;
  });
  const xref = length;
  // The table's lines must be exactly 20 bytes, hence the space before each line break.
  write(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  for (const offset of offsets) write(`${String(offset).padStart(10, "0")} 00000 n \n`);
  write(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return Buffer.concat(chunks);
}
