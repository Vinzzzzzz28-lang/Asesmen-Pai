const article = document.querySelector('#article-content');
const toc = document.querySelector('#toc');

function inline(text) {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
}
function pagePhotoFiles(pageNumber) {
  const page = Number(pageNumber);
  return page === 1
    ? ['awal1.jpg', 'awal2.jpg', 'awal3.jpg']
    : Array.from({ length: 3 }, (_, index) => `foto${(page - 2) * 3 + index + 1}.jpg`);
}
function placePagePhotos(pageElement, pageNumber) {
  const page = Number(pageNumber);
  const files = pagePhotoFiles(page);
  const plans = {
    1: { after: [-1, 2, 6], layout: ['wide', 'right', 'left'] },
    2: { after: [1, 5, 9], layout: ['right', 'wide', 'left'] },
    3: { after: [2, 6, 10], layout: ['left', 'right', 'center'] },
    4: { after: [1, 5, 9], layout: ['wide', 'left', 'right'] },
    5: { after: [2, 6, 10], layout: ['right', 'center', 'left'] },
    6: { after: [1, 5, 9], layout: ['left', 'wide', 'right'] },
    7: { after: [2, 7, 12], layout: ['center', 'right', 'wide'] },
    8: { after: [1, 5, 10], layout: ['wide', 'right', 'left'] }
  };
  const plan = plans[page] ?? plans[1];
  const paragraphs = [...pageElement.querySelectorAll(':scope > p')];
  const folder = `gambar untuk asesmen pai/halaman${page}/`;
  files.forEach((file, index) => {
    const figure = document.createElement('figure');
    figure.className = `page-photo page-photo--${plan.layout[index]}`;
    const image = document.createElement('img');
    image.src = encodeURI(folder + file);
    image.alt = `Foto pendukung ${index + 1} untuk halaman ${page}`;
    image.loading = 'lazy';
    image.decoding = 'async';
    const caption = document.createElement('figcaption');
    caption.innerHTML = `<span>0${index + 1}</span><span>HALAMAN 0${page}</span>`;
    figure.append(image, caption);
    const after = plan.after[index];
    if (after < 0) pageElement.querySelector('.page-label').after(figure);
    else if (paragraphs.length) paragraphs[Math.min(after, paragraphs.length - 1)].after(figure);
  });
  const figures = [...pageElement.querySelectorAll(':scope > .page-photo')];
  figures.forEach((figure, index) => {
    if (page === 1 && index === 0) return;
    const nextSibling = figure.nextElementSibling;
    const side = plan.layout[index] === 'left' || (plan.layout[index] === 'wide' && (page + index) % 2 === 1) ? 'image-left' : 'image-right';
    const pair = document.createElement('div');
    pair.className = `photo-text-pair photo-text-pair--${side}`;
    pageElement.insertBefore(pair, figure);
    pair.append(figure);
    const copy = document.createElement('div');
    copy.className = 'photo-copy';
    pair.append(copy);
    let sibling = nextSibling;
    let moved = 0;
    while (sibling && moved < 1 && !sibling.matches('.page-photo, .page-footer, .page-label, h2, .article-lead')) {
      const following = sibling.nextElementSibling;
      if (sibling.matches('p, ol')) {
        copy.append(sibling);
        moved += 1;
      } else {
        break;
      }
      sibling = following;
    }
  });
}
function renderMarkdown(source) {
  const lines = source.replace(/^\uFEFF/, '').split(/\r?\n/);
  const output = [];
  let paragraph = [], list = false, section = 0, titleSkipped = false, pageOpen = false, currentPage = '';
  const flush = () => { if (paragraph.length) { output.push(`<p>${inline(paragraph.join(' '))}</p>`); paragraph = []; } };
  const closeList = () => { if (list) { output.push('</ol>'); list = false; } };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { flush(); closeList(); continue; }
    if (/^# KEKACAUAN PEMERINTAHAN INDONESIA$/i.test(line) && !titleSkipped) { titleSkipped = true; continue; }
    if (!pageOpen && (/^## Antara Krisis Kepercayaan/i.test(line) || /^\*\*Made By Vicko Ardiansyah Reyes\*\*/i.test(line) || /^\*\*(Kategori|Tahun):/.test(line))) continue;
    if (/^---+$/.test(line)) { flush(); closeList(); continue; }
    if (/^# HALAMAN \d+$/i.test(line)) {
      flush(); closeList();
      const pageNumber = line.match(/\d+/)?.[0] ?? '';
      if (pageOpen) output.push(`<footer class="page-footer"><span>RUANG WARGA · KEKACAUAN PEMERINTAHAN INDONESIA</span><div class="page-controls"><button type="button" data-page-step="-1" aria-label="Halaman sebelumnya">← KEMBALI</button><span>HALAMAN ${currentPage.padStart(2, '0')} / 08</span><button type="button" data-page-step="1" aria-label="Halaman berikutnya">LANJUT →</button></div></footer></section>`);
      currentPage = pageNumber;
      output.push(`<section class="article-page" id="halaman-${pageNumber}"><div class="page-label"><span>HALAMAN</span><b>${pageNumber.padStart(2, '0')}</b></div>`);
      if (pageNumber === '1') output.push(`
        <section class="article-lead" aria-label="Pembuka artikel">
          <div class="lead-copy">
            <span class="lead-label"><i></i> PERTANYAAN PEMBUKA</span>
            <p class="lead-question">Ketika warga merasa belum didengar, apa yang perlu berubah dalam hubungan mereka dengan pemerintah?</p>
          </div>
          <div class="topic-overview">
            <div class="topic-heading"><span>01 — 03</span><strong>TIGA BENANG MERAH</strong></div>
            <div class="topic-cards">
              <div class="topic-card"><span>01</span><h3>Kepercayaan</h3><p>Apa yang membuat warga percaya pada pemimpin dan kebijakan?</p></div>
              <div class="topic-card"><span>02</span><h3>Tata kelola</h3><p>Bagaimana kuasa, anggaran, dan layanan publik diawasi?</p></div>
              <div class="topic-card"><span>03</span><h3>Perubahan</h3><p>Langkah apa yang bisa dibenahi bersama?</p></div>
            </div>
          </div>
        </section>`);
      pageOpen = true;
      continue;
    }
    if (/^\*\*(Penulis|Kategori|Tahun):\*\*/.test(line)) { flush(); closeList(); output.push(`<p class="metadata">${inline(line)}</p>`); continue; }
    if (/^## /.test(line)) {
      flush(); closeList();
      const heading = line.replace(/^## /, '').replace(/: /g, ' — ');
      const id = `bagian-${++section}`;
      output.push(`<h2 id="${id}">${inline(heading)}</h2>`);
      toc.insertAdjacentHTML('beforeend', `<a href="#${id}">${inline(heading)}</a>`);
      continue;
    }
    if (/^\d+\. /.test(line)) {
      flush(); if (!list) { output.push('<ol>'); list = true; }
      output.push(`<li>${inline(line.replace(/^\d+\. /, ''))}</li>`); continue;
    }
    if (/^\*\*/.test(line) && line.endsWith('**') && !line.includes(':')) { flush(); closeList(); output.push(`<p class="closing"><strong>${inline(line.replace(/^\*\*|\*\*$/g, ''))}</strong></p>`); continue; }
    paragraph.push(line);
  }
  flush(); closeList();
  if (pageOpen) output.push(`<footer class="page-footer"><span>RUANG WARGA · KEKACAUAN PEMERINTAHAN INDONESIA</span><div class="page-controls"><button type="button" data-page-step="-1" aria-label="Halaman sebelumnya">← KEMBALI</button><span>HALAMAN ${currentPage.padStart(2, '0')} / 08</span><button type="button" data-page-step="1" aria-label="Halaman berikutnya">LANJUT →</button></div></footer></section>`);
  return output.join('\n');
}

fetch('artikel.md').then(response => {
  if (!response.ok) throw new Error('Artikel tidak ditemukan');
  return response.text();
}).then(source => {
  article.innerHTML = renderMarkdown(source);
  const firstParagraph = article.querySelector('.article-page > p');
  if (firstParagraph) firstParagraph.classList.add('intro-copy');
  const pages = [...article.querySelectorAll('.article-page')];
  const siteFooter = document.querySelector('.footer');
  pages.forEach(page => placePagePhotos(page, page.id.replace('halaman-', '')));
  let activePage = 0;
  const showPage = (index, scroll = true) => {
    activePage = Math.max(0, Math.min(index, pages.length - 1));
    pages.forEach((page, pageIndex) => {
      const active = pageIndex === activePage;
      page.classList.toggle('is-active', active);
      page.setAttribute('aria-hidden', String(!active));
      page.querySelectorAll('[data-page-step="-1"]').forEach(button => { button.disabled = activePage === 0; });
      page.querySelectorAll('[data-page-step="1"]').forEach(button => { button.disabled = activePage === pages.length - 1; });
    });
    siteFooter.classList.toggle('site-end-hidden', activePage !== pages.length - 1);
    if (scroll) pages[activePage]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  article.addEventListener('click', event => {
    const button = event.target.closest('[data-page-step]');
    if (button) showPage(activePage + Number(button.dataset.pageStep));
  });
  showPage(0, false);
  const links = [...toc.querySelectorAll('a')];
  const headings = links.map(link => document.querySelector(link.getAttribute('href')));
  toc.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    const heading = document.querySelector(link.getAttribute('href'));
    const pageIndex = pages.findIndex(page => page.contains(heading));
    if (pageIndex >= 0) {
      event.preventDefault();
      showPage(pageIndex, false);
      requestAnimationFrame(() => heading.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      links.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }
  }, { rootMargin: '-12% 0px -72% 0px' });
  headings.forEach(heading => heading && observer.observe(heading));
}).catch(() => {
  article.innerHTML = '<p>Artikel belum dapat dimuat. Jalankan situs melalui Live Server agar berkas artikel.md bisa dibaca.</p>';
});

const progress = document.querySelector('#progress');
window.addEventListener('scroll', () => {
  const available = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${available > 0 ? Math.min(100, window.scrollY / available * 100) : 0}%`;
}, { passive: true });
