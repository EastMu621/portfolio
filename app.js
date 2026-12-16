(() => {
  'use strict';
  const languages = window.portfolioLanguages;
  if (!languages) return;

  const languageKey = 'portfolio-language';
  const returnKey = 'portfolio-return-position';
  const params = new URLSearchParams(location.search);
  const isLanguage = code => Object.hasOwn(languages, code);
  const returnPosition = () => {
    try { return JSON.parse(sessionStorage.getItem(returnKey)); } catch { return null; }
  };
  const savedLanguage = () => {
    try { return localStorage.getItem(languageKey); } catch { return null; }
  };
  const stored = savedLanguage();
  let language = [params.get('lang'), stored, 'zh'].find(isLanguage);
  const groups = document.querySelectorAll('[data-project-group]');
  const buttons = document.querySelectorAll('[data-language]');

  function pageLink(file, parameters = {}, hash = '') {
    const search = new URLSearchParams({ ...parameters, lang: language });
    return `./${file}?${search}${hash ? `#${hash}` : ''}`;
  }

  function renderBlocks(container, blocks) {
    container.replaceChildren(...blocks.map(block => {
      const element = document.createElement(block.tag);
      if (block.className) element.className = block.className;
      if (block.tag === 'ul') {
        for (const value of block.items) {
          const item = document.createElement('li');
          item.textContent = value;
          element.append(item);
        }
      } else {
        block.text.split('\n').forEach((line, index) => {
          if (index) element.append(document.createElement('br'));
          element.append(line);
        });
      }
      return element;
    }));
  }

  function makeCard(project, preview) {
    const link = document.createElement('a');
    link.className = 'project-card';
    link.href = pageLink('project.html', { id: project.id });
    const image = document.createElement('span');
    image.className = 'card-image';
    image.textContent = preview;
    const title = document.createElement('span');
    title.className = 'card-title';
    title.textContent = project.title;
    link.append(image, title);
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      try {
        sessionStorage.setItem(returnKey, JSON.stringify({
          id: project.id, section: project.section, y: window.scrollY, language
        }));
      } catch { /* The return link also carries the original section. */ }
    });
    return link;
  }

  function render() {
    const { locale, text, content, projects } = languages[language];
    document.documentElement.lang = locale;
    document.querySelectorAll('[data-copy-label]').forEach(element => {
      element.textContent = text[element.dataset.copyLabel];
    });
    document.querySelectorAll('[data-copy-aria]').forEach(element => {
      element.setAttribute('aria-label', text[element.dataset.copyAria]);
    });
    document.querySelectorAll('[data-copy-content]').forEach(element => {
      renderBlocks(element, content[element.dataset.copyContent]);
    });
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });
    const picker = document.querySelector('.language-picker');
    if (picker) picker.hidden = false;

    const description = document.querySelector('meta[name="description"]');
    if (groups.length) {
      document.title = text['网站标题'];
      description.content = text['网站简介'];
      groups.forEach(container => {
        const cards = projects.filter(project => project.group === container.dataset.projectGroup)
          .map(project => makeCard(project, text['封面提示']));
        container.replaceChildren(...cards);
      });
      return;
    }

    const project = projects.find(item => item.id === params.get('id'));
    const title = document.getElementById('project-title');
    title.textContent = project ? project.title : text['找不到作品'];
    document.title = `${title.textContent} | ${text['网站名称']}`;
    description.content = text['作品页简介'];
    document.getElementById('project-category').textContent = project ? project.category : text['作品'];
    renderBlocks(document.getElementById('project-description'),
      project ? project.body : [{ tag: 'p', text: text['作品找不到时的提示'] }]);
    document.querySelector('.detail-header .name').href = pageLink('index.html');
    document.querySelectorAll('.return-link').forEach(link => {
      link.href = project ? pageLink('index.html', { return: project.id }, project.section) : pageLink('index.html', {}, 'work');
    });
  }

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      language = button.dataset.language;
      try { localStorage.setItem(languageKey, language); } catch { /* The current URL still carries the choice. */ }
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      history.replaceState(null, '', url);
      render();
    });
  });
  render();

  // Restore the exact scroll position only if the content language has not changed.
  const returned = groups.length && languages[language].projects.find(item => item.id === params.get('return'));
  if (returned) {
    const record = returnPosition();
    history.scrollRestoration = 'manual';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (record?.id === returned.id && record.section === returned.section &&
          record.language === language && Number.isFinite(record.y)) {
        window.scrollTo({ top: Math.max(0, record.y), behavior: 'instant' });
      } else {
        document.getElementById(returned.section)?.scrollIntoView({ behavior: 'instant' });
      }
      const url = new URL(location.href);
      url.searchParams.delete('return');
      url.hash = returned.section;
      history.replaceState(null, '', url);
      try { sessionStorage.removeItem(returnKey); } catch { /* Storage may be unavailable. */ }
      history.scrollRestoration = 'auto';
    }));
  }
})();
