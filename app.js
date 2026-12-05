const article = document.querySelector('#article-content');
const toc = document.querySelector('#toc');

function inline(text) {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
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
    if (/^---+$/.test(line)) { flush(); closeList(); continue; }
    if (/^# HALAMAN \d+$/i.test(line)) {
      flush(); closeList();
      const pageNumber = line.match(/\d+/)?.[0] ?? '';
      if (pageOpen) output.push(`<footer class="page-footer"><span>RUANG WARGA · KEKACAUAN PEMERINTAHAN INDONESIA</span><div class="page-controls"><button type="button" data-page-step="-1" aria-label="Halaman sebelumnya">← KEMBALI</button><span>HALAMAN ${currentPage.padStart(2, '0')} / 08</span><button type="button" data-page-step="1" aria-label="Halaman berikutnya">LANJUT →</button></div></footer></section>`);
      currentPage = pageNumber;
      output.push(`<section class="article-page" id="halaman-${pageNumber}"><div class="page-label"><span>HALAMAN</span><b>${pageNumber.padStart(2, '0')}</b></div>`);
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
  const firstParagraph = article.querySelector('p');
  if (firstParagraph) firstParagraph.classList.add('intro-copy');
  const pages = [...article.querySelectorAll('.article-page')];
  const siteFooter = document.querySelector('.footer');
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
