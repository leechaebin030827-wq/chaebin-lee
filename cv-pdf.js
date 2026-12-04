// Self-contained A4 PDF export. Text is painted by the browser so Korean glyphs
// render with the visitor's installed fonts; each page is embedded as JPEG.
(() => {
  const tagLabels = {
    'ux-design': 'UX Design',
    'creative-technology': 'Creative Technology',
    'physical-ai': 'Physical AI',
    'web-development': 'Web Development',
    research: 'Research'
  };
  const sections = [
    ['education', 'EDUCATION', '학력'],
    ['experience', 'EXPERIENCE', '경력'],
    ['exhibitions', 'EXHIBITIONS', '전시'],
    ['projects', 'PROJECTS', '프로젝트'],
    ['research', 'RESEARCH', '연구'],
    ['activities', 'ACTIVITIES & WORKSHOPS', '활동 및 워크숍'],
    ['languages', 'LANGUAGES', '언어']
  ];
  const filteredSections = new Set(['exhibitions', 'projects', 'research', 'activities']);
  const decoder = new TextEncoder();

  function itemDetails(item) {
    const meta = item.querySelector('.cv-project__meta');
    const paragraphs = [...item.querySelectorAll('p')].map(p => p.textContent.trim());
    return {
      title: item.querySelector('h3').textContent.trim(),
      date: item.querySelector('.cv-date')?.textContent.trim() || meta?.querySelector('span')?.textContent.trim() || '',
      location: meta?.querySelector('span:last-child')?.textContent.trim() || paragraphs.shift() || '',
      description: paragraphs.join(' ')
    };
  }

  function collect(selected, lang) {
    const groups = [];
    for (const [slug, en, ko] of sections) {
      const source = document.querySelector(`.cv-${slug}`);
      const items = [];
      for (const item of source.querySelectorAll('.cv-entry, .cv-project')) {
        const details = itemDetails(item);
        if (filteredSections.has(slug) && selected.size !== Object.keys(tagLabels).length) {
          const tags = window.CV_TAGS?.[`${slug}:${details.title}`] || [];
          if (!tags.some(tag => selected.has(tag))) continue;
        }
        if (lang === 'ko') {
          const translated = window.CV_KO?.[details.title] || {};
          details.title = translated.title || details.title;
          details.description = translated.description || details.description;
          details.location = ({
            'Online': '온라인',
            'South Korea': '대한민국',
            'Seoul, South Korea': '서울',
            'Sejong, South Korea': '세종',
            'Sejong & Seoul, South Korea': '세종·서울',
            'Seongsu, Seoul, South Korea': '서울 성수',
            'KINTEX, Goyang, South Korea': '경기 고양 킨텍스',
            'West Orange, NJ, USA': '미국 뉴저지주 웨스트오렌지',
            'Los Angeles & New Jersey, USA': '미국 로스앤젤레스·뉴저지',
            'Hakodate, Japan': '일본 하코다테'
          })[details.location] || details.location;
          details.date = details.date.replace('Present', '현재');
        }
        items.push(details);
      }
      if (items.length) groups.push({ title: { en, ko }, items });
    }
    return groups;
  }

  function wrap(ctx, text, maxWidth) {
    if (!text) return [];
    const words = text.split(/\s+/);
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= maxWidth) { line = next; continue; }
      if (line) { lines.push(line); line = ''; }
      if (ctx.measureText(word).width <= maxWidth) { line = word; continue; }
      for (const char of word) {
        if (ctx.measureText(line + char).width > maxWidth && line) { lines.push(line); line = ''; }
        line += char;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function pagesFor(groups, selected, lang) {
    const pages = [];
    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const contentX = 177;
    const contentWidth = pageWidth - contentX - 48;
    let canvas;
    let ctx;
    let y;

    function font(size, weight = 300) {
      ctx.font = `${weight} ${size}px "Helvetica Neue", "Apple SD Gothic Neo", Arial, sans-serif`;
    }
    function newPage() {
      canvas = document.createElement('canvas');
      canvas.width = 1190;
      canvas.height = 1684;
      ctx = canvas.getContext('2d', { alpha: false });
      ctx.scale(2, 2);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, pageWidth, pageHeight);
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#111';
      font(11, 400);
      ctx.fillText('CHAEBIN LEE', 48, 35);
      ctx.textAlign = 'right';
      ctx.fillText(lang === 'ko' ? '이력서' : 'CURRICULUM VITAE', pageWidth - 48, 35);
      ctx.textAlign = 'left';
      font(8);
      ctx.fillStyle = '#555';
      const selectedText = selected.size === Object.keys(tagLabels).length
        ? (lang === 'ko' ? '전체 분야' : 'All disciplines')
        : [...selected].map(tag => tagLabels[tag]).join(' / ');
      const selectedLines = wrap(ctx, selectedText, pageWidth - 96);
      selectedLines.forEach((line, index) => ctx.fillText(line, 48, 59 + index * 11));
      ctx.fillStyle = '#111';
      ctx.fillRect(48, 90, pageWidth - 96, .7);
      y = 113;
      pages.push(canvas);
    }
    function ensure(height) {
      if (y + height > pageHeight - 55) newPage();
    }
    function drawLines(lines, x, start, lineHeight) {
      lines.forEach((line, index) => ctx.fillText(line, x, start + index * lineHeight));
    }
    newPage();
    for (const group of groups) {
      ensure(115);
      const groupY = y;
      font(12, 400);
      ctx.fillStyle = '#111';
      drawLines(wrap(ctx, group.title[lang], 115), 48, groupY, 16);
      y += 34;
      for (const item of group.items) {
        font(9);
        const metaLines = wrap(ctx, [item.date, item.location].filter(Boolean).join('  /  '), contentWidth);
        font(11, 400);
        const titleLines = wrap(ctx, item.title, contentWidth);
        font(9.5);
        const descriptionLines = wrap(ctx, item.description, contentWidth);
        const itemHeight = metaLines.length * 12 + titleLines.length * 15 + descriptionLines.length * 13 + 23;
        ensure(itemHeight);
        ctx.fillStyle = '#555';
        font(9);
        drawLines(metaLines, contentX, y, 12);
        y += metaLines.length * 12 + (metaLines.length ? 7 : 0);
        ctx.fillStyle = '#111';
        font(11, 400);
        drawLines(titleLines, contentX, y, 15);
        y += titleLines.length * 15 + (descriptionLines.length ? 2 : 0);
        ctx.fillStyle = '#555';
        font(9.5);
        drawLines(descriptionLines, contentX, y, 13);
        y += descriptionLines.length * 13 + 23;
      }
      y = Math.max(y, groupY + 72) + 20;
    }
    pages.forEach((page, index) => {
      const context = page.getContext('2d');
      context.fillStyle = '#555';
      context.font = '9px "Helvetica Neue", Arial, sans-serif';
      context.textAlign = 'right';
      context.fillText(`${index + 1} / ${pages.length}`, pageWidth - 48, pageHeight - 28);
    });
    return pages;
  }

  function pdfFromCanvases(canvases) {
    const chunks = [];
    const offsets = [0];
    let position = 0;
    const write = value => { const bytes = decoder.encode(value); chunks.push(bytes); position += bytes.length; };
    const writeBytes = bytes => { chunks.push(bytes); position += bytes.length; };
    const begin = id => { offsets[id] = position; write(`${id} 0 obj\n`); };
    const end = () => write('endobj\n');
    const count = 2 + canvases.length * 3;
    write('%PDF-1.4\n%CVPDF\n');
    begin(1); write('<< /Type /Catalog /Pages 2 0 R >>\n'); end();
    begin(2);
    write(`<< /Type /Pages /Kids [${canvases.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] /Count ${canvases.length} >>\n`);
    end();
    canvases.forEach((canvas, index) => {
      const pageId = 3 + index * 3;
      const contentId = pageId + 1;
      const imageId = pageId + 2;
      const content = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q\n';
      const jpeg = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', .88).split(',')[1]), char => char.charCodeAt(0));
      begin(pageId);
      write(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>\n`);
      end();
      begin(contentId); write(`<< /Length ${decoder.encode(content).length} >>\nstream\n${content}endstream\n`); end();
      begin(imageId);
      write(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
      writeBytes(jpeg); write('\nendstream\n'); end();
    });
    const startXref = position;
    write(`xref\n0 ${count + 1}\n0000000000 65535 f \n`);
    for (let id = 1; id <= count; id++) write(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
    write(`trailer\n<< /Size ${count + 1} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF`);
    return new Blob(chunks, { type: 'application/pdf' });
  }

  window.downloadCvPdf = async (lang, selectedTags) => {
    await document.fonts.ready;
    const selected = new Set(selectedTags);
    const pages = pagesFor(collect(selected, lang), selected, lang);
    const blob = pdfFromCanvases(pages);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Chaebin-Lee-CV-${lang.toUpperCase()}-${selected.size === Object.keys(tagLabels).length ? 'all' : [...selected].join('-')}.pdf`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };
})();
