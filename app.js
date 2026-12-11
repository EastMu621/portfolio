(() => {
  'use strict';
  const projects = window.portfolioProjects || [];
  const storageKey = 'portfolio-return-position';
  const readReturnPosition = () => {
    try { return JSON.parse(sessionStorage.getItem(storageKey)); } catch { return null; }
  };
  const saveReturnPosition = record => {
    try { sessionStorage.setItem(storageKey, JSON.stringify(record)); } catch { /* Section links still work without storage. */ }
  };
  const clearReturnPosition = () => {
    try { sessionStorage.removeItem(storageKey); } catch { /* Storage may be unavailable. */ }
  };

  document.querySelectorAll('[data-project-group]').forEach(container => {
    projects.filter(project => project.group === container.dataset.projectGroup).forEach(project => {
      const link = document.createElement('a');
      link.className = 'project-card';
      link.href = `./project.html?id=${encodeURIComponent(project.id)}`;
      const image = document.createElement('span');
      image.className = 'card-image';
      image.textContent = 'Preview coming soon';
      const title = document.createElement('span');
      title.className = 'card-title';
      title.textContent = project.title;
      link.append(image, title);
      link.addEventListener('click', event => {
        if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
          saveReturnPosition({ id: project.id, section: project.section, y: window.scrollY });
        }
      });
      container.append(link);
    });
  });

  if (document.querySelector('[data-project-group]')) {
    // Restore only explicit returns; ordinary anchor navigation remains unchanged.
    const params = new URLSearchParams(location.search);
    const returnedProject = params.get('return');
    if (returnedProject) {
      const project = projects.find(item => item.id === returnedProject);
      const record = readReturnPosition();
      if (project) {
        history.scrollRestoration = 'manual';
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (record && record.id === project.id && record.section === project.section && Number.isFinite(record.y)) {
            window.scrollTo({ top: Math.max(0, record.y), behavior: 'instant' });
          } else {
            document.getElementById(project.section)?.scrollIntoView({ behavior: 'instant' });
          }
          history.replaceState(null, '', `${location.pathname}#${project.section}`);
          clearReturnPosition();
          history.scrollRestoration = 'auto';
        }));
      }
    }
    return;
  }

  const title = document.getElementById('project-title');
  if (!title) return;
  const id = new URLSearchParams(location.search).get('id');
  const project = projects.find(item => item.id === id);
  if (!project) {
    title.textContent = 'Project not found';
    document.getElementById('project-description').textContent = 'Please return to the portfolio and select a project.';
    return;
  }
  title.textContent = project.title;
  document.title = `${project.title} | Feng Jiayi`;
  document.getElementById('project-category').textContent = project.category;
  document.getElementById('project-description').textContent = project.description;
  document.querySelectorAll('.return-link').forEach(link => {
    link.href = `./index.html?return=${encodeURIComponent(project.id)}#${project.section}`;
  });
})();
