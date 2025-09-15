document.addEventListener('DOMContentLoaded', async () => {
  const savedViewsContainer = document.getElementById('saved-views');

  try {
    const result = await chrome.storage.sync.get('savedViews');
    const savedViews = result.savedViews || {};

    if (Object.keys(savedViews).length === 0) {
      savedViewsContainer.innerHTML = '<div class="empty-state">No saved views yet</div>';
      return;
    }

    savedViewsContainer.innerHTML = '';

    Object.entries(savedViews).forEach(([name, url]) => {
      const viewDiv = document.createElement('div');
      viewDiv.className = 'saved-view';

      const nameLink = document.createElement('a');
      nameLink.className = 'view-name';
      nameLink.textContent = name;
      nameLink.href = url;
      nameLink.target = '_blank';

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = '×';
      deleteBtn.title = 'Delete view';
      deleteBtn.addEventListener('click', async () => {
        if (confirm(`Delete "${name}" view?`)) {
          delete savedViews[name];
          await chrome.storage.sync.set({ savedViews });
          viewDiv.remove();

          if (Object.keys(savedViews).length === 0) {
            savedViewsContainer.innerHTML = '<div class="empty-state">No saved views yet</div>';
          }
        }
      });

      viewDiv.appendChild(nameLink);
      viewDiv.appendChild(deleteBtn);
      savedViewsContainer.appendChild(viewDiv);
    });

  } catch (error) {
    console.error('Error loading saved views:', error);
    savedViewsContainer.innerHTML = '<div class="empty-state">Error loading views</div>';
  }
});