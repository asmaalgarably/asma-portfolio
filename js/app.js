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
      this.currentTheme = localStorage.getItem('asma_portfolio_theme') || 'light';
      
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

      if (window.soundFX) window.soundFX.swoosh();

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
            <i class="fi fi-rr-folder"></i>
            System Architecture & Technical Design
          </h3>
          <p class="modal-text">${project.description}</p>
          <ul class="modal-arch-list">
            ${archHTML}
          </ul>
        </div>

        <div class="modal-footer-cta">
          <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
            <i class="fi fi-rr-code-branch"></i>
            Inspect GitHub Repository
          </a>
          <button type="button" class="btn btn-secondary" onclick="window.chatbot.openDrawer(); window.chatbot.dom.input.value='Tell me about ${project.title} architecture'; window.chatbot.handleSendMessage();">
            <i class="fi fi-rr-comment-alt"></i>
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
    if (window.soundFX) window.soundFX.chime();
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

  // Mobile Navigation Drawer Controller
  const MobileNav = {
    init() {
      this.toggleBtn = document.getElementById('mobile-nav-toggle');
      this.drawer = document.getElementById('mobile-drawer-menu');
      this.links = document.querySelectorAll('.mobile-drawer-link');

      if (!this.toggleBtn || !this.drawer) return;

      this.toggleBtn.addEventListener('click', () => {
        const isOpen = this.drawer.classList.contains('is-open');
        if (isOpen) {
          this.close();
        } else {
          this.open();
        }
      });

      this.links.forEach(link => {
        link.addEventListener('click', () => {
          this.close();
        });
      });
    },

    open() {
      this.drawer.classList.add('is-open');
      this.toggleBtn.classList.add('is-active');
    },

    close() {
      this.drawer.classList.remove('is-open');
      this.toggleBtn.classList.remove('is-active');
    }
  };

  // Scroll Reveal Animations Controller
  const ScrollAnimator = {
    init() {
      const targets = document.querySelectorAll('.project-card, .skill-category-card, .timeline-item');
      if (!('IntersectionObserver' in window)) {
        targets.forEach(el => el.classList.add('is-revealed'));
        return;
      }

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.02,
        rootMargin: '0px 0px 40px 0px'
      });

      targets.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 60) {
          el.classList.add('is-revealed');
        } else {
          el.classList.add('reveal-on-scroll');
          observer.observe(el);
        }
      });
    }
  };

  // Interactive Tech Stack Linking
  const TechStackHighlighter = {
    init() {
      const skillPills = document.querySelectorAll('.skill-pill');
      skillPills.forEach(pill => {
        pill.addEventListener('click', () => {
          const skillName = pill.getAttribute('data-skill-name') || pill.textContent.trim();
          showToast(`Focused skill: ${skillName}`);
          
          // Scroll smoothly to projects section
          const projectsSection = document.getElementById('projects');
          if (projectsSection) {
            projectsSection.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });
    }
  };

  // Sound FX Toggle Manager
  const SoundToggleManager = {
    init() {
      this.btn = document.getElementById('sound-toggle');
      this.iconOn = document.getElementById('sound-icon-on');
      this.iconOff = document.getElementById('sound-icon-off');
      if (!this.btn) return;

      this.updateIcons();
      this.btn.addEventListener('click', () => {
        if (window.soundFX) {
          const isMuted = window.soundFX.toggleMute();
          this.updateIcons(isMuted);
          showToast(isMuted ? 'Sound FX Muted' : 'Sound FX Enabled');
        }
      });
    },

    updateIcons(muted) {
      const isMuted = muted !== undefined ? muted : (window.soundFX ? window.soundFX.isMuted : false);
      if (this.iconOn && this.iconOff) {
        this.iconOn.style.display = isMuted ? 'none' : 'block';
        this.iconOff.style.display = isMuted ? 'block' : 'none';
      }
    }
  };

  // Initialize on DOM Ready
  function initApp() {
    ThemeManager.init();
    SoundToggleManager.init();
    CaseStudyModal.init();
    ProjectFilters.init();
    TechStackHighlighter.init();
    MobileNav.init();
    ScrollAnimator.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
