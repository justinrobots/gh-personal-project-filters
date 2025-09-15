class GitHubProjectFilters {
  constructor() {
    this.savedViews = {};
    this.init();
  }

  async init() {
    await this.loadSavedViews();
    this.createFilterControls();
  }

  async loadSavedViews() {
    try {
      const result = await chrome.storage.sync.get('savedViews');
      this.savedViews = result.savedViews || {};
    } catch (error) {
      console.error('Error loading saved views:', error);
      this.savedViews = {};
    }
  }

  async saveSavedViews() {
    try {
      await chrome.storage.sync.set({ savedViews: this.savedViews });
    } catch (error) {
      console.error('Error saving views:', error);
    }
  }

  createFilterControls() {
    const targetElement = this.findTargetElement();
    if (!targetElement) {
      setTimeout(() => this.createFilterControls(), 1000);
      return;
    }

    if (document.getElementById('gh-project-filters')) {
      return;
    }

    const container = document.createElement('div');
    container.id = 'gh-project-filters';
    container.className = 'gh-project-filters-container';

    const dropdown = this.createDropdown();
    const addButton = this.createAddButton();

    container.appendChild(dropdown);
    container.appendChild(addButton);

    targetElement.insertBefore(container, targetElement.firstChild);
  }

  findTargetElement() {
    const selectors = [
      '[data-testid="project-header-actions"]',
      '.js-project-header-actions',
      '.project-header-actions',
      '.project-header .d-flex',
      '.project-header',
      '.js-project-header'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        return element;
      }
    }

    return document.querySelector('main') || document.body;
  }

  createDropdown() {
    const select = document.createElement('select');
    select.id = 'gh-project-filter-dropdown';
    select.className = 'gh-project-filter-dropdown';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Select saved view...';
    defaultOption.disabled = true;
    defaultOption.selected = true;
    select.appendChild(defaultOption);

    Object.entries(this.savedViews).forEach(([name, url]) => {
      const option = document.createElement('option');
      option.value = url;
      option.textContent = name;
      select.appendChild(option);
    });

    select.addEventListener('change', (e) => {
      if (e.target.value) {
        window.location.href = e.target.value;
      }
    });

    return select;
  }

  createAddButton() {
    const button = document.createElement('button');
    button.id = 'gh-project-add-filter';
    button.className = 'gh-project-add-button';
    button.textContent = '+ Save View';
    button.type = 'button';

    button.addEventListener('click', () => this.showAddDialog());

    return button;
  }

  showAddDialog() {
    const name = prompt('Enter a name for this view:');
    if (name && name.trim()) {
      this.addCurrentView(name.trim());
    }
  }

  async addCurrentView(name) {
    const currentUrl = window.location.href;
    this.savedViews[name] = currentUrl;
    await this.saveSavedViews();
    this.updateDropdown();
  }

  updateDropdown() {
    const dropdown = document.getElementById('gh-project-filter-dropdown');
    if (!dropdown) return;

    while (dropdown.children.length > 1) {
      dropdown.removeChild(dropdown.lastChild);
    }

    Object.entries(this.savedViews).forEach(([name, url]) => {
      const option = document.createElement('option');
      option.value = url;
      option.textContent = name;
      dropdown.appendChild(option);
    });
  }
}

function waitForLoad() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => new GitHubProjectFilters(), 500);
    });
  } else {
    setTimeout(() => new GitHubProjectFilters(), 500);
  }
}

let observer;
function setupPageObserver() {
  if (observer) {
    observer.disconnect();
  }

  observer = new MutationObserver(() => {
    if (window.location.pathname.includes('/projects/') && !document.getElementById('gh-project-filters')) {
      setTimeout(() => new GitHubProjectFilters(), 1000);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

waitForLoad();
setupPageObserver();