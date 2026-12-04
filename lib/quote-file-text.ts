import { inflateRawSync } from 'zlib';
import { PDFParse } from 'pdf-parse';

const MAX_CHARS = 80_000;

function xmlToPlainText(xml: string): string {
  return xml
    .replace(/<w:p[ >]/g, '\n')
    .replace(/<w:tab\/>/g, '\t')
    .replace(/<w:br\/>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Read word/document.xml out of a .docx zip. Typical Word files use deflate. */
export function docxToText(buf: Buffer): string {
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) throw new Error('That Word file could not be read. Paste the letter instead.');
  const count = buf.readUInt16LE(eocd + 10);
  let offset = buf.readUInt32LE(eocd + 16);
  let xml: Buffer | null = null;
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) break;
    const method = buf.readUInt16LE(offset + 10);
    const compSize = buf.readUInt32LE(offset + 20);
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    const localOffset = buf.readUInt32LE(offset + 42);
    const name = buf.slice(offset + 46, offset + 46 + nameLen).toString();
    if (name === 'word/document.xml') {
      const nameLenLocal = buf.readUInt16LE(localOffset + 26);
      const extraLenLocal = buf.readUInt16LE(localOffset + 28);
      const dataStart = localOffset + 30 + nameLenLocal + extraLenLocal;
      const data = buf.slice(dataStart, dataStart + compSize);
      xml = method === 0 ? data : inflateRawSync(data);
      break;
    }
    offset += 46 + nameLen + extraLen + commentLen;
  }
  if (!xml) throw new Error('That Word file has no letter text. Paste the letter instead.');
  return xmlToPlainText(xml.toString('utf8')).slice(0, MAX_CHARS);
}

export async function textFromQuoteUpload(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (file.size > 8_000_000) throw new Error('That file is too large. Use a file under 8 MB, or paste the letter.');
  const buf = Buffer.from(await file.arrayBuffer());
  if (name.endsWith('.txt') || file.type.startsWith('text/')) {
    return buf.toString('utf8').slice(0, MAX_CHARS);
  }
  if (name.endsWith('.docx')) return docxToText(buf);
  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    const parser = new PDFParse({ data: buf });
    try {
      const parsed = await parser.getText();
      const text = (parsed.text || '').trim();
      if (!text) throw new Error('No text was found in that PDF. Paste the letter instead.');
      return text.slice(0, MAX_CHARS);
    } finally {
      await parser.destroy();
    }
  }
  throw new Error('Upload a PDF, a Word file (.docx), or a text file. Or paste the letter.');
}
