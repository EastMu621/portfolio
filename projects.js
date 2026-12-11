// Replace these clearly marked placeholders with real projects after publishing the first version.
window.portfolioGroups = [
  { id: 'personal', title: 'Personal Projects', section: 'work', count: 3 },
  { id: 'team', title: 'Team Projects', section: 'work', count: 3 },
  { id: 'level', title: 'Level Design Projects', section: 'level-design', count: 3 },
  { id: 'analysis', title: 'Analysis', section: 'level-design', count: 4 },
  { id: 'document', title: 'Design Documents', section: 'game-design', count: 3 },
  { id: 'pitch', title: 'Game Pitches', section: 'game-design', count: 3 }
];
window.portfolioProjects = window.portfolioGroups.flatMap(group =>
  Array.from({ length: group.count }, (_, index) => ({
    id: `${group.id}-${index + 1}`,
    title: `${group.title} ${String(index + 1).padStart(2, '0')}`,
    group: group.id,
    category: group.title,
    section: group.section,
    description: 'Project content will be added here.'
  }))
);
