/* 极简 DOCX 生成器（零依赖、离线可用）
 * 依赖 zip.js 的 SimpleZip；暴露 window.FanqieDocx.makeDocx(text) -> Promise<Uint8Array>
 * 只生成最小合法 DOCX：正文段落 + 页设置，不含样式/字体，检测工具可直接解析。
 */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }

  function paragraphs(text) {
    return String(text || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean)
      .map(s => '<w:p><w:r><w:t xml:space="preserve">' + esc(s) + '</w:t></w:r></w:p>')
      .join('');
  }

  async function makeDocx(text) {
    if (!global.SimpleZip || !global.SimpleZip.makeZip) throw new Error('zip.js 未加载，请刷新页面');
    const documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
      + paragraphs(text)
      + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>'
      + '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>'
      + '</w:sectPr></w:body></w:document>';
    const contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '</Types>';
    const rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '</Relationships>';
    const blob = global.SimpleZip.makeZip([
      { name: '[Content_Types].xml', data: contentTypes },
      { name: '_rels/.rels', data: rels },
      { name: 'word/document.xml', data: documentXml }
    ]);
    return new Uint8Array(await blob.arrayBuffer());
  }

  global.FanqieDocx = { makeDocx: makeDocx };
})(typeof window !== 'undefined' ? window : globalThis);
