// Self-contained A4 PDF export. The browser paints English and Korean text with
// installed fonts, then prefers lossless compression for each high-resolution page.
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
    ['experience', 'WORK EXPERIENCE', '경력'],
    ['projects', 'RELATED PROJECTS', '프로젝트'],
    ['research', 'RESEARCH', '연구'],
    ['languages', 'SKILLS & LANGUAGES', '기술 및 언어'],
    ['activities', 'EXTRACURRICULAR ACTIVITIES', '대외 활동'],
    ['exhibitions', 'EXHIBITIONS', '전시']
  ];
  const filteredSections = new Set(['projects', 'research']);
  const decoder = new TextEncoder();

  function itemDetails(item) {
    const meta = item.querySelector('.cv-project__meta');
    const paragraphs = [...item.querySelectorAll('p')].map(p => p.textContent.trim());
    const language = !!item.closest('.cv-languages');
    return {
      title: item.querySelector('h3').textContent.trim(),
      sourceTitle: item.querySelector('h3').textContent.trim(),
      date: item.querySelector('.cv-date')?.textContent.trim() || meta?.querySelector('span')?.textContent.trim() || '',
      location: language ? '' : meta?.querySelector('span:last-child')?.textContent.trim() || paragraphs.shift() || '',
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
      if (slug === 'languages') {
        items.push({
          title: lang === 'ko'
            ? '기술: Three.js, JavaScript, p5.js, MediaPipe, Arduino, Blender, 3D 프린팅, Figma, Unity, TouchDesigner, Cinema 4D, Adobe Creative Cloud'
            : 'Technical Skills: Three.js, JavaScript, p5.js, MediaPipe, Arduino, Blender, 3D printing, Figma, Unity, TouchDesigner, Cinema 4D, Adobe Creative Cloud',
          date: '', location: '', description: ''
        });
      }
      if (items.length) groups.push({ slug, title: { en, ko }, items });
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

  function pagesFor(groups, lang) {
    const pages = [];
    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const margin = 28;
    const contentWidth = pageWidth - margin * 2;
    const pageBottom = pageHeight - margin;
    const scale = 4;
    let canvas;
    let ctx;
    let y;

    function font(size, weight = 400, italic = false) {
      ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px "Helvetica Neue", "Apple SD Gothic Neo", Arial, sans-serif`;
    }
    function drawText(text, x, top, color = '#303030') {
      ctx.fillStyle = color;
      ctx.fillText(text, x, top);
    }
    function drawLines(lines, x, top, lineHeight, color) {
      lines.forEach((line, index) => drawText(line, x, top + index * lineHeight, color));
    }
    function newPage() {
      canvas = document.createElement('canvas');
      canvas.width = Math.ceil(pageWidth * scale);
      canvas.height = Math.ceil(pageHeight * scale);
      ctx = canvas.getContext('2d', { alpha: false });
      ctx.scale(scale, scale);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, pageWidth, pageHeight);
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      pages.push(canvas);
      y = margin;
      if (pages.length !== 1) return;
      font(28, 800);
      drawText('Chaebin Lee', margin, y);
      y += 38;
      font(10);
      drawText('Seoul, South Korea  |  +82-10-5638-0827  |  Chaebin0827@g.hongik.ac.kr', margin, y);
      y += 15;
      const intro = lang === 'ko'
        ? '서울에 기반을 둔 인터랙션 디자이너이자 크리에이티브 테크놀로지스트입니다. 크리에이티브 코딩, 피지컬 컴퓨팅, 공간적 상호작용을 통해 몰입감 있는 경험을 만듭니다.'
        : 'Interaction designer and creative technologist studying Design Convergence. I build immersive, responsive experiences with creative coding, physical computing and spatial interaction.';
      const introLines = wrap(ctx, intro, contentWidth);
      drawLines(introLines, margin, y, 12);
      y += introLines.length * 12 + 18;
    }

    function sectionHeading(label, continued = false) {
      font(12, 700);
      drawText(continued ? `${label} ${lang === 'ko' ? '(계속)' : '(CONTINUED)'}` : label, margin, y);
      y += 16;
      ctx.fillStyle = '#303030';
      ctx.fillRect(margin, y, contentWidth, .6);
      y += 6;
    }

    function itemLayout(item, slug) {
      let title = item.title;
      let subtitle = '';
      if (slug === 'education') {
        const comma = title.indexOf(', ');
        if (comma !== -1) { subtitle = `${lang === 'ko' ? '전공: ' : 'Major: '}${title.slice(comma + 2)}`; title = title.slice(0, comma); }
      } else if (slug === 'experience') {
        const at = title.indexOf(' at ');
        if (at !== -1) { subtitle = title.slice(0, at); title = title.slice(at + 4); }
      } else if (slug === 'projects' || slug === 'research') {
        const original = item.sourceTitle || item.title;
        const tags = window.CV_TAGS?.[`${slug}:${original}`] || [];
        subtitle = tags.map(tag => tagLabels[tag]).join(' / ');
      }
      const plain = slug === 'languages' || slug === 'education';
      font(10, 600);
      const locationWidth = item.location ? Math.min(190, Math.max(90, ctx.measureText(item.location).width + 5)) : 0;
      const titleLines = wrap(ctx, title, contentWidth - locationWidth - (locationWidth ? 10 : 0));
      font(10, 400, true);
      const dateWidth = item.date ? Math.min(150, Math.max(90, ctx.measureText(item.date).width + 5)) : 0;
      const subtitleLines = subtitle ? wrap(ctx, subtitle, contentWidth - dateWidth - (dateWidth ? 10 : 0)) : [];
      font(10);
      const descriptionLines = wrap(ctx, item.description, contentWidth - (plain ? 0 : 14));
      const topHeight = titleLines.length * 12;
      const subHeight = Math.max(subtitleLines.length, item.date ? 1 : 0) * 12;
      const bodyHeight = descriptionLines.length * 11.7;
      return { titleLines, subtitleLines, descriptionLines, topHeight, subHeight, bodyHeight, locationWidth, plain,
        height: topHeight + subHeight + (bodyHeight ? bodyHeight + 3 : 0) + 10 };
    }

    function drawItem(item, slug, layout) {
      const { titleLines, subtitleLines, descriptionLines, topHeight, subHeight, bodyHeight, plain } = layout;
      font(10, slug === 'languages' ? 400 : 600);
      drawLines(titleLines, margin, y, 12);
      if (item.location) {
        ctx.textAlign = 'right';
        drawText(item.location, pageWidth - margin, y);
        ctx.textAlign = 'left';
      }
      y += topHeight;
      font(10, 400, true);
      drawLines(subtitleLines, margin, y, 12);
      if (item.date) {
        ctx.textAlign = 'right';
        drawText(item.date, pageWidth - margin, y);
        ctx.textAlign = 'left';
      }
      y += subHeight;
      if (bodyHeight) {
        y += 3;
        font(10);
        if (plain) drawLines(descriptionLines, margin, y, 11.7, '#444');
        else {
          drawText('•', margin + 6, y, '#444');
          drawLines(descriptionLines, margin + 16, y, 11.7, '#444');
        }
        y += bodyHeight;
      }
      y += 10;
    }

    newPage();
    for (const group of groups) {
      const label = group.title[lang];
      const firstLayout = itemLayout(group.items[0], group.slug);
      if (y + 22 + firstLayout.height > pageBottom) newPage();
      sectionHeading(label);
      for (const item of group.items) {
        const layout = itemLayout(item, group.slug);
        if (y + layout.height > pageBottom) {
          newPage();
          sectionHeading(label, true);
        }
        drawItem(item, group.slug, layout);
      }
      y += 12;
    }
    return pages;
  }

  async function pdfFromCanvases(canvases) {
    const chunks = [];
    const offsets = [0];
    let position = 0;
    const write = value => { const bytes = decoder.encode(value); chunks.push(bytes); position += bytes.length; };
    const writeBytes = bytes => { chunks.push(bytes); position += bytes.length; };
    const begin = id => { offsets[id] = position; write(`${id} 0 obj\n`); };
    const end = () => write('endobj\n');
    const images = [];
    for (const canvas of canvases) {
      let bytes;
      let filter;
      if (typeof CompressionStream === 'function') {
        try {
          const rgba = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
          const rgb = new Uint8Array(canvas.width * canvas.height * 3);
          for (let source = 0, target = 0; target < rgb.length; source += 4) {
            rgb[target++] = rgba[source];
            rgb[target++] = rgba[source + 1];
            rgb[target++] = rgba[source + 2];
          }
          bytes = new Uint8Array(await new Response(new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
          filter = 'FlateDecode';
        } catch (error) { console.warn('Lossless PDF compression unavailable; using high-quality JPEG.', error); }
      }
      if (!bytes) {
        bytes = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', .98).split(',')[1]), char => char.charCodeAt(0));
        filter = 'DCTDecode';
      }
      images.push({ bytes, filter, width: canvas.width, height: canvas.height });
      canvas.width = 0;
      canvas.height = 0;
    }
    const count = 2 + images.length * 3;
    write('%PDF-1.4\n%CVPDF\n');
    begin(1); write('<< /Type /Catalog /Pages 2 0 R >>\n'); end();
    begin(2);
    write(`<< /Type /Pages /Kids [${images.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] /Count ${images.length} >>\n`);
    end();
    images.forEach((image, index) => {
      const pageId = 3 + index * 3;
      const contentId = pageId + 1;
      const imageId = pageId + 2;
      const content = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q\n';
      begin(pageId);
      write(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>\n`);
      end();
      begin(contentId); write(`<< /Length ${decoder.encode(content).length} >>\nstream\n${content}endstream\n`); end();
      begin(imageId);
      write(`<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /${image.filter} /Length ${image.bytes.length} >>\nstream\n`);
      writeBytes(image.bytes); write('\nendstream\n'); end();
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
    const pages = pagesFor(collect(selected, lang), lang);
    const blob = await pdfFromCanvases(pages);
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
