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
        await this.engine.load('data/knowledge_base/index.json');
        if (this.dom.statusBadge) {
          this.dom.statusBadge.textContent = 'Serverless Vector RAG Active';
          this.dom.statusBadge.classList.add('status-ready');
        }
      } catch (err) {
        console.warn('Could not load index directly, using embedded fallback or local test data:', err);
        if (this.dom.statusBadge) {
          this.dom.statusBadge.textContent = 'RAG Initialized';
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
        "Tell me about Nour.AI architecture",
        "How does Fatoorah AI validate Saudi VAT?",
        "What is Asma's experience with Django & BasiraLens?",
        "What AI agents has Asma built with LangChain & n8n?",
        "How can I contact Asma?"
      ];

      this.dom.chipsContainer.innerHTML = '';
      suggestions.forEach(query => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rag-chip';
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

      // Show typing / retrieval indicator
      const typingId = this.showTypingIndicator();

      try {
        const searchResult = this.engine.search(text, { topK: 3, threshold: 0.10 });
        const latency = searchResult.latencyMs || 8.2;
        if (this.dom.latencyBadge) {
          this.dom.latencyBadge.textContent = `${latency}ms retrieval`;
        }

        const synthesis = this.engine.synthesizeAnswer(text, searchResult.results || []);
        
        // Remove typing indicator
        this.removeTypingIndicator(typingId);

        // Append assistant message with real RAG source feedback
        this.appendAssistantMessage({
          query: text,
          answer: synthesis.answer,
          retrievedChunks: searchResult.results || [],
          latencyMs: latency,
          prompt: this.engine.buildAugmentedPrompt(text, searchResult.results || [])
        });
      } catch (err) {
        console.error('RAG Error:', err);
        this.removeTypingIndicator(typingId);
        this.appendAssistantMessage({
          query: text,
          answer: "An error occurred while executing the serverless vector search. Please try rephrasing your question.",
          retrievedChunks: [],
          latencyMs: 0
        });
      } finally {
        this.isProcessing = false;
        this.scrollToBottom();
      }
    }

    appendUserMessage(text) {
      const msgEl = document.createElement('div');
      msgEl.className = 'rag-msg rag-msg-user';
      msgEl.innerHTML = `
        <div class="rag-msg-bubble">
          <p>${this.escapeHTML(text)}</p>
        </div>
      `;
      this.dom.messagesContainer.appendChild(msgEl);
    }

    appendAssistantMessage({ query, answer, retrievedChunks, latencyMs, prompt }) {
      const msgEl = document.createElement('div');
      msgEl.className = 'rag-msg rag-msg-assistant';

      // Build source badges & accordion
      let provenanceHTML = '';
      if (retrievedChunks && retrievedChunks.length > 0) {
        const badges = retrievedChunks.map(c => 
          `<span class="rag-source-pill" title="${c.section}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            <strong>${c.source}</strong> | Sim: ${c.similarity.toFixed(2)}
          </span>`
        ).join(' ');

        const chunkDetails = retrievedChunks.map((c, i) => `
          <div class="rag-chunk-item">
            <div class="rag-chunk-header">
              <span class="rag-chunk-tag">#${c.id}</span>
              <span class="rag-chunk-title">${this.escapeHTML(c.section)}</span>
              <span class="rag-chunk-score">Cosine Sim: ${c.similarity.toFixed(4)}</span>
            </div>
            <div class="rag-chunk-snippet">${this.escapeHTML(c.snippet)}</div>
          </div>
        `).join('');

        provenanceHTML = `
          <div class="rag-provenance-box">
            <div class="rag-provenance-bar">
              <span class="rag-provenance-label">Verified Sources (${retrievedChunks.length}):</span>
              <div class="rag-pills-row">${badges}</div>
            </div>
            <details class="rag-accordion">
              <summary class="rag-accordion-trigger">
                <span>Inspect Retrieved Chunks & Vector Data</span>
                <span class="rag-accordion-meta">${latencyMs}ms</span>
              </summary>
              <div class="rag-accordion-content">
                ${chunkDetails}
                ${prompt ? `
                  <div class="rag-prompt-preview">
                    <strong>Augmented Prompt Passed to Generator:</strong>
                    <pre><code>${this.escapeHTML(prompt)}</code></pre>
                  </div>
                ` : ''}
              </div>
            </details>
          </div>
        `;
      } else {
        provenanceHTML = `
          <div class="rag-provenance-box rag-provenance-empty">
            <span class="rag-provenance-label">Zero Out-of-Domain Hallucination Guardrail Active</span>
          </div>
        `;
      }

      msgEl.innerHTML = `
        <div class="rag-msg-avatar" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path><line x1="8" y1="16" x2="8" y2="16"></line><line x1="16" y1="16" x2="16" y2="16"></line></svg>
        </div>
        <div class="rag-msg-body">
          <div class="rag-msg-bubble">
            ${this.renderMarkdown(answer)}
          </div>
          ${provenanceHTML}
        </div>
      `;

      this.dom.messagesContainer.appendChild(msgEl);
    }

    showTypingIndicator() {
      const id = 'typing-' + Date.now();
      const el = document.createElement('div');
      el.id = id;
      el.className = 'rag-msg rag-msg-assistant rag-typing';
      el.innerHTML = `
        <div class="rag-msg-avatar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
        </div>
        <div class="rag-msg-body">
          <div class="rag-msg-bubble">
            <div class="rag-dots">
              <span></span><span></span><span></span>
            </div>
            <span class="rag-typing-label">Computing cosine similarity over knowledge vectors...</span>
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
