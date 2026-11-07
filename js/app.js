/**
 * Main Portfolio Application Logic
 * Theme toggling, case study modal renderer, project filters,
 * interactive tech stack inspector, and contact actions.
 */

(function () {
  'use strict';

  // Theme Management
  const ThemeManager = {
    init() {
      this.toggleBtn = document.getElementById('theme-toggle');
      this.currentTheme = localStorage.getItem('asma_portfolio_theme') || 
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      
      this.applyTheme(this.currentTheme);

      if (this.toggleBtn) {
        this.toggleBtn.addEventListener('click', () => {
          const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
          this.applyTheme(newTheme);
        });
      }
    },

    applyTheme(theme) {
      this.currentTheme = theme;
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('asma_portfolio_theme', theme);
      
      const iconSun = document.getElementById('theme-icon-sun');
      const iconMoon = document.getElementById('theme-icon-moon');
      if (iconSun && iconMoon) {
        if (theme === 'dark') {
          iconSun.style.display = 'block';
          iconMoon.style.display = 'none';
        } else {
          iconSun.style.display = 'none';
          iconMoon.style.display = 'block';
        }
      }
    }
  };

  // Case Study Modal Controller
  const CaseStudyModal = {
    init() {
      this.modal = document.getElementById('case-study-modal');
      this.backdrop = document.getElementById('modal-backdrop');
      this.closeBtn = document.getElementById('modal-close-btn');
      this.modalBody = document.getElementById('modal-body-content');

      if (this.closeBtn) {
        this.closeBtn.addEventListener('click', () => this.close());
      }
      if (this.backdrop) {
        this.backdrop.addEventListener('click', () => this.close());
      }
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.modal && this.modal.classList.contains('is-open')) {
          this.close();
        }
      });

      // Delegate project card click to open case study
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-open-case-study]');
        if (btn) {
          const projectId = btn.getAttribute('data-open-case-study');
          this.open(projectId);
        }
      });
    },

    open(projectId) {
      if (!window.PortfolioData) return;
      const project = PortfolioData.projects.find(p => p.id === projectId);
      if (!project) return;

      const metricsHTML = project.metrics.map(m => `
        <div class="modal-metric-card">
          <span class="modal-metric-val">${m.value}</span>
          <span class="modal-metric-lbl">${m.label}</span>
        </div>
      `).join('');

      const tagsHTML = project.tags.map(t => `<span class="tech-tag">${t}</span>`).join('');
      const archHTML = project.architecture.map(a => `<li>${a}</li>`).join('');

      this.modalBody.innerHTML = `
        <div class="modal-header-section">
          <div class="modal-eyebrow">${project.subtitle}</div>
          <h2 class="modal-title">${project.title}</h2>
          <p class="modal-tagline">${project.tagline}</p>
          <div class="modal-tags-row">${tagsHTML}</div>
        </div>

        <div class="modal-metrics-grid">
          ${metricsHTML}
        </div>

        <div class="modal-section">
          <h3 class="modal-section-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
            System Architecture & Technical Design
          </h3>
          <p class="modal-text">${project.description}</p>
          <ul class="modal-arch-list">
            ${archHTML}
          </ul>
        </div>

        <div class="modal-footer-cta">
          <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
            Inspect GitHub Repository
          </a>
          <button type="button" class="btn btn-secondary" onclick="window.chatbot.openDrawer(); window.chatbot.dom.input.value='Tell me about ${project.title} architecture'; window.chatbot.handleSendMessage();">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
            Ask RAG Assistant About This
          </button>
        </div>
      `;

      this.modal.classList.add('is-open');
      this.backdrop.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    },

    close() {
      if (!this.modal) return;
      this.modal.classList.remove('is-open');
      this.backdrop.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  };

  // Project Category Filtering
  const ProjectFilters = {
    init() {
      this.filterBtns = document.querySelectorAll('[data-filter]');
      this.projectCards = document.querySelectorAll('.project-card');

      this.filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          this.filterBtns.forEach(b => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          const category = btn.getAttribute('data-filter');
          this.applyFilter(category);
        });
      });
    },

    applyFilter(category) {
      this.projectCards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (category === 'all' || cardCat === category) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    }
  };

  // Copy to clipboard helper with Toast
  window.copyToClipboard = function (text, successMsg = 'Copied to clipboard!') {
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMsg);
    }).catch(() => {
      showToast('Could not copy automatically. Value: ' + text);
    });
  };

  function showToast(message) {
    let toast = document.getElementById('portfolio-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'portfolio-toast';
      toast.className = 'portfolio-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  // Interactive Tech Stack Linking
  const TechStackHighlighter = {
    init() {
      const skillPills = document.querySelectorAll('.skill-pill');
      skillPills.forEach(pill => {
        pill.addEventListener('click', () => {
          const skillName = pill.getAttribute('data-skill-name') || pill.textContent.trim();
          showToast(`Filtered projects by skill: ${skillName}`);
          
          // Scroll smoothly to projects section
          const projectsSection = document.getElementById('projects');
          if (projectsSection) {
            projectsSection.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });
    }
  };

  // Initialize on DOM Ready
  document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
    CaseStudyModal.init();
    ProjectFilters.init();
    TechStackHighlighter.init();
  });
})();
