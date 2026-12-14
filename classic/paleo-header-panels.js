(() => {
  const panels = [
    ['notifyBell', 'notifyPanel'],
    ['chatLauncher', 'chatPanel'],
    ['accountButton', 'accountPanel']
  ].map(([triggerId, panelId]) => {
    const trigger = document.getElementById(triggerId);
    const panel = document.getElementById(panelId);
    const usesHidden = panelId === 'chatPanel';
    return {
      trigger,
      panel,
      open: () => usesHidden ? !panel.hidden : panel.classList.contains('show'),
      close: () => {
        if (usesHidden) panel.hidden = true;
        else panel.classList.remove('show');
      }
    };
  }).filter(({trigger, panel}) => trigger && panel);

  document.addEventListener('click', event => {
    // Capture before the existing trigger handlers toggle their own panels.
    for (const entry of panels) {
      if (entry.open() && !entry.trigger.contains(event.target) && !entry.panel.contains(event.target)) {
        entry.close();
      }
    }
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    const entry = panels.find(panel => panel.open());
    if (!entry) return;
    entry.close();
    event.preventDefault();
    entry.trigger.focus({preventScroll:true});
  });
})();
