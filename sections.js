(() => {
  'use strict';

  const { topics, papers, bio, talks, name } = window.profile;
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const sameName = author => author.toLowerCase().replaceAll('-', '') === name.toLowerCase().replaceAll('-', '');
  const icons = {
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    open: '<path d="M6 18 18 6M7 6h11v11"/>',
    file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h4"/>',
    code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
    quote: '<path d="M3 15V9Q3 5 8 5M3 10h6v7H3zm11 5V9q0-4 5-4m-5 5h6v7h-6z"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v1"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    close: '<path d="m5 5 14 14M5 19 19 5"/>'
  };
  const icon = id => `<svg class="pub-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
  const link = (url, text) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`;

  function bibName(author) {
    const split = author.lastIndexOf(' ');
    if (split < 0 || author.includes(',')) return author;
    return author.slice(split + 1) + ', ' + author.slice(0, split);
  }

  function bibtex(paper) {
    const { key, authors, title, year, month, journal, bibJournal, volume, issue,
      pages, numpages, doi, arxiv, primaryClass, accepted } = paper;
    const author = (paper.bibAuthors || authors.map(bibName)).join(' and ');
    const aps = doi?.startsWith('10.1103/');
    const fields = journal ? {
      title, author, journal: bibJournal || journal, volume,
      [aps ? 'issue' : 'number']: issue, pages, numpages, year, month,
      publisher: aps ? 'American Physical Society' : paper.publisher,
      doi, url: aps ? 'https://link.aps.org/doi/' + doi : paper.url
    } : {
      title: '{' + title + '}', author, year,
      note: accepted && 'Accepted at ' + accepted,
      eprint: arxiv, archivePrefix: arxiv && 'arXiv', primaryClass,
      url: arxiv ? 'https://arxiv.org/abs/' + arxiv : paper.url
    };
    const lines = Object.entries(fields).filter(([, value]) => value)
      .map(([field, value]) => `  ${field} = {${value}}`);
    return `@${journal ? 'article' : 'misc'}{${key},\n${lines.join(',\n')}\n}\n`;
  }

  function linkedTopic() {
    const id = new URLSearchParams(location.search).get('topic');
    const project = topics.find(topic => topic.project?.id === location.hash.slice(1));
    return project?.id || topics.find(topic => topic.id === id)?.id || '';
  }

  const canShare = /^https?:$/.test(location.protocol);
  function workURL(topic) {
    if (!canShare) return '#publications';
    const url = new URL(location.href);
    if (topic) url.searchParams.set('topic', topic);
    else url.searchParams.delete('topic');
    url.hash = 'publications';
    return url.href;
  }

  let filter = linkedTopic();
  function show(topic) {
    filter = topic;
    const root = document.getElementById('sections');
    root.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === topic));
    root.querySelectorAll('.paper-list [data-topic]').forEach(row => row.hidden = !!topic && topic !== row.dataset.topic);
  }
  if (canShare) window.addEventListener('popstate', () => show(linkedTopic()));

  function selectTopic(topic) {
    show(topic);
    if (canShare) history.replaceState(history.state, '', workURL(topic));
  }

  window.renderSections = function renderSections(lang) {
    const root = document.getElementById('sections');
    const zh = lang.startsWith('zh');
    const t = (cn, en) => zh ? cn : en;
    const local = value => escape(zh ? value.zh : value.en);
    const heading = (cn, en) => `<h2>${t(cn, en)}${zh ? `<span lang="en">${en}</span>` : ''}</h2>`;
    const filterButton = (id, label) => `<button type="button" data-filter="${id}">${label}</button>`;
    const equalLabel = t('共同贡献', 'Equal contribution');
    const projectURL = project => document.getElementById('profile-' + project.id).href;

    function projectLink(project) {
      return `<a href="${escape(projectURL(project))}" aria-label="${escape(project.name)} · ${local(project.label)}">
        ${escape(project.name)}${icon('open')}</a>`;
    }

    function projectEntry({ id, project }) {
      const url = projectURL(project);
      const key = escape(project.id);
      return `<article class="research-project" id="${key}" data-topic="${escape(id)}" aria-labelledby="${key}-title">
        <div>
          <div class="project-head">
            <h3 id="${key}-title" lang="en">
              <a href="${escape(url)}"><svg aria-hidden="true"><use href="#${key}-mark"/></svg>${escape(project.name)}</a>
            </h3>
            <span>${local(project.label)}</span>
          </div>
          <p>${local(project.intro)}</p>
          <div class="project-links">
            ${project.links.map(item => `<a href="${escape(url + item.hash)}">${local(item)}${icon('open')}</a>`).join('')}
          </div>
        </div>
        <img src="${escape(project.image)}" width="400" height="190" alt="">
      </article>`;
    }

    function entry(paper, index) {
      const { journal, volume, pages, authors, equal, year, title, doi, arxiv, accepted, code, key } = paper;
      const arxivURL = 'https://arxiv.org/abs/' + arxiv;
      const journalURL = 'https://doi.org/' + doi;
      const byline = authors.map((author, i) => {
        const label = sameName(author) ? `<strong>${escape(author)}</strong>` : escape(author);
        return `<span>${label}${i < equal ? '<sup>*</sup>' : ''}</span>`;
      }).join(', ');
      const venue = journal
        ? link(journalURL, `<i>${escape(journal)}</i> <b>${escape(volume)}</b>, ${escape(pages)} (${year})`)
        : (accepted ? t(`${escape(accepted)} 已录用`, `Accepted at ${escape(accepted)}`) : 'arXiv');
      return `<article class="publication" data-topic="${paper.topic}" data-paper="${index}" tabindex="-1">
        <time datetime="${year}">${year}</time>
        <div>
          <h3 lang="en">${link(doi ? journalURL : arxivURL, escape(title))}</h3>
          <p class="pub-byline" lang="en">${byline}</p>
          <p class="pub-venue">${venue}</p>
          <div class="pub-actions">
            ${arxiv ? link('https://arxiv.org/pdf/' + arxiv, icon('file') + 'PDF') : ''}
            ${arxiv ? link(arxivURL, 'arXiv' + icon('open')) : ''}
            ${doi ? link(journalURL, 'DOI' + icon('open')) : ''}
            ${code ? link(code, icon('code') + t('代码', 'Code')) : ''}
            <button type="button" data-cite="${index}" aria-haspopup="dialog">${icon('quote')}BibTeX</button>
          </div>
        </div>
      </article>`;
    }

    root.innerHTML = `
      <section id="research" class="wrap">
        ${heading('研究方向', 'Research interests')}
        <div class="fields">
          ${topics.map(topic => `<article data-field="${escape(topic.id)}">
            <img src="${escape(topic.image)}" width="460" height="202" alt="">
            <h3>${local(topic.title)}</h3>
            <p>${local(topic.intro)}</p>
            <div class="field-links">
              <a href="${escape(workURL(topic.id))}" data-related="${topic.id}"
                aria-label="${local(topic.title)} · ${t(topic.project ? '相关成果' : '相关论文', 'Related work')}">
                ${t(topic.project ? '相关成果' : '相关论文', 'Related work')}${icon('arrow')}
              </a>
              ${topic.project ? projectLink(topic.project) : ''}
            </div>
          </article>`).join('')}
        </div>
      </section>
      <section id="publications" class="wrap">
        ${heading('学术成果', 'Papers &amp; Projects')}
        <div class="pub-controls">
          <div role="group" aria-label="${t('按研究方向筛选', 'Filter by research interest')}">
            ${filterButton('', t('全部', 'All'))}
            ${topics.map(topic => filterButton(topic.id, local(topic.title))).join('')}
          </div>
          <span><sup>*</sup> ${equalLabel}</span>
        </div>
        <div class="paper-list" aria-live="polite">
          ${topics.filter(topic => topic.project).map(projectEntry).join('')}
          ${papers.map(entry).join('')}
        </div>
      </section>
      <section id="about" class="wrap">
        ${heading('关于我', 'About me')}
        <div class="bio-block">
          <p>${local(bio)}</p>
          ${talks.length ? `<div class="talks">
            <h3>${t('学术报告', 'Talks')}</h3>
            ${talks.map(talk => `<article>
              ${link(talk.url, local(talk.title) + icon('open'))}
              <p>${local(talk.event)} &nbsp;·&nbsp; <time datetime="${talk.date}">${talk.date.replaceAll('-', '.')}</time></p>
            </article>`).join('')}
          </div>` : ''}
        </div>
      </section>
      <dialog class="citation" aria-labelledby="citation-label">
        <div class="cite-head">
          <h3 id="citation-label">BibTeX</h3>
          <button type="button" class="cite-close" aria-label="${t('关闭', 'Close')}" autofocus>${icon('close')}</button>
        </div>
        <pre tabindex="0" lang="en"></pre>
        <div class="cite-tools">
          <button type="button" class="cite-copy" aria-live="polite">${icon('copy')}<span></span></button>
          <a download>${icon('download')}${t('下载', 'Download')} .bib</a>
        </div>
      </dialog>`;

    show(filter);
    root.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => selectTopic(b.dataset.filter));
    root.querySelectorAll('[data-related]').forEach(a => a.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      show(a.dataset.related);
      if (!canShare) return;
      event.preventDefault();
      if (location.href !== a.href) history.pushState(null, '', a.href);
      const section = document.getElementById('publications');
      section.querySelector('[data-filter][aria-pressed="true"]').focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start' });
    });

    const dialog = root.querySelector('dialog');
    const pre = dialog.querySelector('pre');
    const copy = dialog.querySelector('.cite-copy');
    const status = copy.querySelector('span');
    const download = dialog.querySelector('a');
    window.focusPaper = index => {
      if (!Number.isInteger(index) || !papers[index]) return;
      if (filter && filter !== papers[index].topic) selectTopic('');
      const selected = root.querySelector(`[data-paper="${index}"]`);
      selected.focus({ preventScroll: true });
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      selected.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' });
      if (!reduced && selected.animate) {
        selected.animate([{ background: 'transparent' }, { background: '#f0f5ff', offset: .34 },
          { background: 'transparent' }], { duration: 2400, easing: 'ease-out' });
      }
    };
    window.showCitation = index => {
      if (!Number.isInteger(index) || !papers[index]) return;
      const paper = papers[index];
      pre.textContent = bibtex(paper);
      pre.scrollTop = 0;
      status.textContent = t('复制', 'Copy');
      download.href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(pre.textContent);
      download.download = paper.key + '.bib';
      if (!dialog.open) dialog.showModal();
    };
    root.querySelectorAll('[data-cite]').forEach(b => b.onclick = () => window.showCitation(Number(b.dataset.cite)));
    dialog.querySelector('.cite-close').onclick = () => dialog.close();
    dialog.onclick = event => {
      if (event.target === dialog) {
        const { left, right, top, bottom } = dialog.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
      }
    };
    copy.onclick = async () => {
      const copied = t('已复制', 'Copied');
      try {
        await navigator.clipboard.writeText(pre.textContent);
        status.textContent = copied;
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(pre);
        let ok = false;
        try { ok = document.execCommand('copy'); } catch { /* keep selection for manual copying */ }
        if (ok) selection.removeAllRanges();
        status.textContent = ok ? copied : t('已选中，请手动复制', 'Selected — copy manually');
      }
    };
  };
})();
