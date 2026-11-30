/**
 * Chatbot UI Controller
 * Manages drawer interactions, message streaming, provenance cards,
 * and integration with ServerlessRAGEngine.
 */

(function () {
  'use strict';

  class ChatbotUI {
    constructor() {
      this.engine = new (window.ServerlessRAGEngine || ServerlessRAGEngine)();
      this.isOpen = false;
      this.history = [];
      this.isProcessing = false;
      
      this.dom = {
        launcher: document.getElementById('rag-launcher'),
        launcherBadge: document.getElementById('rag-launcher-badge'),
        drawer: document.getElementById('rag-drawer'),
        backdrop: document.getElementById('rag-backdrop'),
        closeBtn: document.getElementById('rag-close-btn'),
        clearBtn: document.getElementById('rag-clear-btn'),
        messagesContainer: document.getElementById('rag-messages'),
        form: document.getElementById('rag-form'),
        input: document.getElementById('rag-input'),
        chipsContainer: document.getElementById('rag-chips'),
        statusBadge: document.getElementById('rag-status-badge'),
        latencyBadge: document.getElementById('rag-latency-badge')
      };

      this.init();
    }

    async init() {
      this.bindEvents();
      this.renderQuickChips();

      try {
        await this.engine.load();
        if (this.dom.statusBadge) {
          this.dom.statusBadge.textContent = 'Online & Grounded';
          this.dom.statusBadge.classList.add('status-ready');
        }
      } catch (err) {
        console.warn('Could not load index directly, using embedded fallback or local test data:', err);
        if (this.dom.statusBadge) {
          this.dom.statusBadge.textContent = 'Online';
        }
      }
    }

    bindEvents() {
      if (this.dom.launcher) {
        this.dom.launcher.addEventListener('click', () => this.toggleDrawer());
      }
      if (this.dom.closeBtn) {
        this.dom.closeBtn.addEventListener('click', () => this.closeDrawer());
      }
      if (this.dom.backdrop) {
        this.dom.backdrop.addEventListener('click', () => this.closeDrawer());
      }
      if (this.dom.clearBtn) {
        this.dom.clearBtn.addEventListener('click', () => this.clearHistory());
      }
      if (this.dom.form) {
        this.dom.form.addEventListener('submit', (e) => {
          e.preventDefault();
          this.handleSendMessage();
        });
      }

      // Allow Enter to submit (Shift+Enter for newline)
      if (this.dom.input) {
        this.dom.input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.handleSendMessage();
          }
        });
      }

      // Keyboard escape to close
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen) {
          this.closeDrawer();
        }
      });
    }

    toggleDrawer() {
      if (this.isOpen) {
        this.closeDrawer();
      } else {
        this.openDrawer();
      }
    }

    openDrawer() {
      this.isOpen = true;
      this.dom.drawer.classList.add('is-open');
      this.dom.backdrop.classList.add('is-open');
      this.dom.launcher.classList.add('is-active');
      if (this.dom.launcherBadge) {
        this.dom.launcherBadge.style.display = 'none';
      }
      setTimeout(() => {
        if (this.dom.input) this.dom.input.focus();
      }, 200);
    }

    closeDrawer() {
      this.isOpen = false;
      this.dom.drawer.classList.remove('is-open');
      this.dom.backdrop.classList.remove('is-open');
      this.dom.launcher.classList.remove('is-active');
    }

    clearHistory() {
      this.history = [];
      const messages = this.dom.messagesContainer.querySelectorAll('.rag-msg:not(.rag-msg-welcome)');
      messages.forEach(m => m.remove());
    }

    renderQuickChips() {
      if (!this.dom.chipsContainer) return;
      const suggestions = [
        "ما هي معمارية مشروع Nour.AI؟",
        "كيف يعمل فحص ضريبة ZATCA في Fatoorah AI؟",
        "كيف يمكنني التواصل معك؟",
        "رابط حسابك على LinkedIn؟",
        "Tell me about Nour.AI",
        "How can I contact you?"
      ];

      this.dom.chipsContainer.innerHTML = '';
      suggestions.forEach(query => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rag-chip';
        if (/[\u0600-\u06FF]/.test(query)) {
          btn.setAttribute('dir', 'rtl');
        }
        btn.textContent = query;
        btn.addEventListener('click', () => {
          this.dom.input.value = query;
          this.handleSendMessage();
        });
        this.dom.chipsContainer.appendChild(btn);
      });
    }

    async handleSendMessage() {
      const text = this.dom.input.value.trim();
      if (!text || this.isProcessing) return;

      this.isProcessing = true;
      this.dom.input.value = '';
      this.appendUserMessage(text);
      this.scrollToBottom();

      const isArabic = /[\u0600-\u06FF]/.test(text);

      // Show typing / retrieval indicator
      const typingId = this.showTypingIndicator(isArabic);
      this.scrollToBottom();

      try {
        const thinkingDelay = Math.floor(Math.random() * 250) + 350;
        await new Promise(r => setTimeout(r, thinkingDelay));

        const searchResult = this.engine.search(text, { topK: 3, threshold: 0.10 });
        const synthesis = this.engine.synthesizeAnswer(text, searchResult.results || []);
        
        this.removeTypingIndicator(typingId);

        await this.appendAssistantMessageStream({
          query: text,
          answer: synthesis.answer
        });
      } catch (err) {
        console.error('RAG Error:', err);
        this.removeTypingIndicator(typingId);
        this.appendAssistantMessage({
          query: text,
          answer: isArabic
            ? "حدث خطأ أثناء معالجة السؤال، يرجى المحاولة مرة أخرى."
            : "An error occurred while retrieving verified information. Please try rephrasing your inquiry."
        });
      } finally {
        this.isProcessing = false;
        this.scrollToBottom();
      }
    }

    appendUserMessage(text) {
      const msgEl = document.createElement('div');
      msgEl.className = 'rag-msg rag-msg-user';
      const dirAttr = /[\u0600-\u06FF]/.test(text) ? ' dir="rtl" style="text-align:right;"' : '';
      msgEl.innerHTML = `
        <div class="rag-msg-bubble"${dirAttr}>
          <p>${this.escapeHTML(text)}</p>
        </div>
      `;
      this.dom.messagesContainer.appendChild(msgEl);
    }

    async appendAssistantMessageStream({ query, answer }) {
      const msgEl = document.createElement('div');
      msgEl.className = 'rag-msg rag-msg-assistant';
      const dirAttr = /[\u0600-\u06FF]/.test(answer) ? ' dir="rtl" style="text-align:right;"' : '';

      msgEl.innerHTML = `
        <div class="rag-msg-avatar" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
        </div>
        <div class="rag-msg-body">
          <div class="rag-msg-bubble stream-content"${dirAttr}></div>
        </div>
      `;

      this.dom.messagesContainer.appendChild(msgEl);
      const bubble = msgEl.querySelector('.stream-content');

      // Stream response words progressively
      const words = answer.split(' ');
      const totalWords = words.length;
      const step = totalWords > 60 ? 3 : (totalWords > 25 ? 2 : 1);

      for (let i = 0; i < totalWords; i += step) {
        const slice = words.slice(0, i + step).join(' ');
        bubble.innerHTML = this.renderMarkdown(slice);
        this.scrollToBottom();
        await new Promise(r => setTimeout(r, 22));
      }
      bubble.innerHTML = this.renderMarkdown(answer);
      this.scrollToBottom();
    }

    appendAssistantMessage({ query, answer }) {
      const msgEl = document.createElement('div');
      msgEl.className = 'rag-msg rag-msg-assistant';

      msgEl.innerHTML = `
        <div class="rag-msg-avatar" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
        </div>
        <div class="rag-msg-body">
          <div class="rag-msg-bubble">
            ${this.renderMarkdown(answer)}
          </div>
        </div>
      `;

      this.dom.messagesContainer.appendChild(msgEl);
    }

    showTypingIndicator(isArabic = false) {
      const id = 'typing-' + Date.now();
      const el = document.createElement('div');
      el.id = id;
      el.className = 'rag-msg rag-msg-assistant rag-typing';
      const label = isArabic ? 'جاري التفكير وتحضير الرد...' : 'Thinking and drafting response...';
      el.innerHTML = `
        <div class="rag-msg-avatar" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
        </div>
        <div class="rag-msg-body">
          <div class="rag-msg-bubble">
            <div class="rag-dots">
              <span></span><span></span><span></span>
            </div>
            <span class="rag-typing-label">${label}</span>
          </div>
        </div>
      `;
      this.dom.messagesContainer.appendChild(el);
      return id;
    }

    removeTypingIndicator(id) {
      const el = document.getElementById(id);
      if (el) el.remove();
    }

    scrollToBottom() {
      if (this.dom.messagesContainer) {
        this.dom.messagesContainer.scrollTop = this.dom.messagesContainer.scrollHeight;
      }
    }

    escapeHTML(str) {
      if (!str) return '';
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    renderMarkdown(text) {
      if (!text) return '';
      let out = this.escapeHTML(text);

      // Markdown bold: **text**
      out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

      // Markdown inline code: `code`
      out = out.replace(/`([^`]+)`/g, '<code>$1</code>');

      // Markdown links: [text](url)
      out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

      // Bullet points
      out = out.replace(/^•\s+(.+)$/gm, '<li class="rag-bullet">$1</li>');
      out = out.replace(/(<li class="rag-bullet">.*<\/li>\n?)+/g, '<ul class="rag-list">$&</ul>');

      // Paragraphs
      out = out.replace(/\n\n/g, '</p><p>');
      out = `<p>${out}</p>`;
      out = out.replace(/<p><ul/g, '<ul').replace(/<\/ul><\/p>/g, '</ul>');

      return out;
    }
  }

  // Export or auto-instantiate on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new ChatbotUI();
  });
})();
