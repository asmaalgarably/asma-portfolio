/**
 * Interactive 3D WebGL Neural Agentic Core & Autonomous Workflow Constellation
 * Powered by Three.js & GSAP. High-performance, 60 FPS, silky smooth damping.
 * Built for Asma Al-Garably — AI Engineer (Autonomous AI Agents & Enterprise RAG).
 */

import * as THREE from './vendor/three.module.js';

(function () {
  'use strict';

  class AIAgenticCore3D {
    constructor(containerId) {
      this.container = document.getElementById(containerId);
      if (!this.container) return;

      this.isMobile = window.innerWidth < 768;
      this.dpr = this.isMobile ? 1.0 : Math.min(window.devicePixelRatio || 1, 2.0);

      this.isDragging = false;
      this.prevPointer = { x: 0, y: 0 };
      this.targetRotation = { x: 0.16, y: -0.42 };
      this.currentRotation = { x: 0.16, y: -0.42 };
      this.cameraDistance = 9.4;
      this.targetDistance = 9.4;
      this.idleTimer = 0;
      this.isExploded = false;
      this.selectedSatellite = null;
      this.hoveredObject = null;

      this.satellites = [];
      this.synapseLines = [];
      this.interactiveMeshes = [];

      this.init();
    }

    init() {
      const rect = this.container.getBoundingClientRect();
      const width = rect.width > 50 ? rect.width : (this.container.clientWidth || 560);
      const height = rect.height > 50 ? rect.height : (this.container.clientHeight || 480);

      // 1. Scene
      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x09090b, 0.035);

      // 2. Camera
      this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      this.camera.position.set(0, 0.6, this.cameraDistance);

      // 3. Renderer with high-end settings
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(this.dpr);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.35;

      // Clean container & attach
      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);
      this.domElement = this.renderer.domElement;

      // 4. Studio Lighting Rig (High-tech Emerald, Cyan & Obsidian)
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
      this.scene.add(ambientLight);

      // Core Emerald point light
      this.corePointLight = new THREE.PointLight(0x10b981, 4.5, 14, 1.2);
      this.corePointLight.position.set(0, 0, 0);
      this.scene.add(this.corePointLight);

      // Cyan rim light
      const cyanRim = new THREE.DirectionalLight(0x06b6d4, 1.8);
      cyanRim.position.set(-6, 7, 5);
      this.scene.add(cyanRim);

      // Warm amber kicker
      const amberKicker = new THREE.DirectionalLight(0xf59e0b, 1.2);
      amberKicker.position.set(6, -5, -4);
      this.scene.add(amberKicker);

      // 5. Main Rotating Root Group
      this.rootGroup = new THREE.Group();
      this.scene.add(this.rootGroup);

      // 6. Build Core, Specialized Nodes, Particle Constellation & HUD
      this.buildCentralCore();
      this.buildDomainSatellites();
      this.buildParticleSynapseCloud();
      this.buildUIOverlays();

      // 7. Event Listeners & Robust Resize Handling
      this.setupEventListeners();

      // 8. Clock & Render Loop
      this.clock = new THREE.Clock();
      
      // Immediate initial frame render to guarantee zero black-screen flicker
      this.renderer.render(this.scene, this.camera);
      this.animate();
    }

    /**
     * Helper to generate crisp billboard 2D text labels in 3D space
     */
    createTextSprite(text, colorHex = '#10b981') {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 72;
      const ctx = canvas.getContext('2d');

      // Rounded background pill
      ctx.fillStyle = 'rgba(9, 9, 11, 0.82)';
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = 2.5;

      const r = 14;
      const x = 6, y = 6, w = 308, h = 60;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing status dot
      ctx.fillStyle = colorHex;
      ctx.beginPath();
      ctx.arc(26, 36, 6, 0, Math.PI * 2);
      ctx.fill();

      // Label text
      ctx.fillStyle = '#f4f4f5';
      ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 44, 36);

      const texture = new THREE.CanvasTexture(canvas);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;

      const spriteMaterial = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
        opacity: 0.92,
      });

      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(1.9, 0.44, 1.0);
      return sprite;
    }

    /**
     * 1. Multi-Layer Central Neural Agentic Core
     */
    buildCentralCore() {
      this.coreGroup = new THREE.Group();
      this.coreGroup.name = 'ai-core';

      // Layer 1: Glowing Inner Energy Nucleus
      const nucleusGeom = new THREE.SphereGeometry(0.85, 32, 32);
      const nucleusMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 1.15,
        roughness: 0.15,
        metalness: 0.35,
      });
      this.nucleusMesh = new THREE.Mesh(nucleusGeom, nucleusMat);
      this.nucleusMesh.name = 'ai-core-nucleus';
      this.coreGroup.add(this.nucleusMesh);
      this.interactiveMeshes.push(this.nucleusMesh);

      // Layer 2: Outer Geodesic Icosahedron Holographic Cage
      const icosaGeom = new THREE.IcosahedronGeometry(1.24, 1);
      const icosaMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        wireframe: true,
        roughness: 0.1,
        metalness: 0.85,
        emissive: 0x10b981,
        emissiveIntensity: 0.3,
      });
      this.cageMesh = new THREE.Mesh(icosaGeom, icosaMat);
      this.cageMesh.name = 'ai-core-cage';
      this.coreGroup.add(this.cageMesh);
      this.interactiveMeshes.push(this.cageMesh);

      // Layer 3: Secondary Dodecahedron Floating Lattice
      const dodecaGeom = new THREE.DodecahedronGeometry(1.42, 0);
      const dodecaMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      });
      this.latticeMesh = new THREE.Mesh(dodecaGeom, dodecaMat);
      this.coreGroup.add(this.latticeMesh);

      // Layer 4: Triple Holographic Gyroscope Rings
      // Ring 1: Emerald (horizontal slant)
      const ringGeom1 = new THREE.TorusGeometry(1.72, 0.02, 12, 64);
      const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.85 });
      this.ringMesh1 = new THREE.Mesh(ringGeom1, ringMat1);
      this.ringMesh1.rotation.x = Math.PI / 3;
      this.coreGroup.add(this.ringMesh1);

      // Ring 2: Cyan (vertical counter-slant)
      const ringGeom2 = new THREE.TorusGeometry(1.92, 0.016, 12, 64);
      const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.75 });
      this.ringMesh2 = new THREE.Mesh(ringGeom2, ringMat2);
      this.ringMesh2.rotation.y = Math.PI / 4;
      this.ringMesh2.rotation.x = -Math.PI / 4;
      this.coreGroup.add(this.ringMesh2);

      // Ring 3: Deep Electric Violet / Blue Accent
      const ringGeom3 = new THREE.TorusGeometry(2.10, 0.012, 8, 48);
      const ringMat3 = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.55 });
      this.ringMesh3 = new THREE.Mesh(ringGeom3, ringMat3);
      this.ringMesh3.rotation.z = Math.PI / 6;
      this.coreGroup.add(this.ringMesh3);

      this.rootGroup.add(this.coreGroup);
    }

    /**
     * 2. Four Specialized Autonomous Agent Architecture Nodes (Grounded in Verified GitHub Repos)
     */
    buildDomainSatellites() {
      const domains = [
        {
          id: 'security-agent',
          label: 'AI Security Agent',
          title: 'AI Security & LangGraph',
          subtitle: 'Prompt Injection Defense & Gemini 2.5',
          color: 0x10b981,
          colorHex: '#10b981',
          radius: 3.2,
          angle: 0,
          orbitSpeed: 0.38,
          description: 'Autonomous threat intelligence agent built with LangGraph, Gemini 2.5 Flash, strict <untrusted_data> XML sandbox defense, Pydantic CoT reasoning, and GitHub Actions daily runners.',
          projectTag: 'AI-security-agent',
          projectLink: '#projects',
          type: 'sentinel',
        },
        {
          id: 'nour-ai',
          label: 'Nour.AI (RAG)',
          title: 'Nour.AI Conversational Web',
          subtitle: 'Django 5.0 & Zero-Hallucination RAG',
          color: 0x06b6d4,
          colorHex: '#06b6d4',
          radius: 3.65,
          angle: Math.PI * 0.5,
          orbitSpeed: -0.32,
          description: 'Production conversational AI web platform built on Django with prompt-engineered LLM responses, cosine vector similarity retrieval, Server-Sent Events (SSE) streaming, and clean REST APIs.',
          projectTag: 'Nour-AI',
          projectLink: '#projects',
          type: 'prism',
        },
        {
          id: 'daftar',
          label: 'DAFTAR Gaza POS',
          title: 'DAFTAR Offline-First PWA',
          subtitle: 'Next.js 14, IndexedDB & POS Ledger',
          color: 0xf59e0b,
          colorHex: '#f59e0b',
          radius: 3.3,
          angle: Math.PI,
          orbitSpeed: 0.35,
          description: 'Offline-first retail debt ledger PWA engineered for merchants in Gaza with 100% offline IndexedDB operation, Bluetooth 58mm thermal receipt printing, QR verification, and WhatsApp sync.',
          projectTag: 'daftar-gaza',
          projectLink: '#projects',
          type: 'nexus',
        },
        {
          id: 'automation-ml',
          label: 'ZATCA & Med ML',
          title: 'ZATCA AI & Clinical ML',
          subtitle: 'Saudi 15% VAT & Medical OCR',
          color: 0xa855f7,
          colorHex: '#a855f7',
          radius: 3.9,
          angle: Math.PI * 1.5,
          orbitSpeed: -0.25,
          description: 'InvoiceX ZATCA Phase-2 intake with 98.4% OCR accuracy and UiPath RPA ERP integration, paired with clinical diabetes risk assessment with Random Forest, SMOTE, and EasyOCR.',
          projectTag: 'InvoiceX & Diabetes ML',
          projectLink: '#projects',
          type: 'quantum',
        },
      ];

      domains.forEach((d, idx) => {
        const satGroup = new THREE.Group();
        satGroup.name = `sat-${d.id}`;

        // Specialized Node Geometries according to system role
        let mainGeom;
        if (d.type === 'sentinel') {
          mainGeom = new THREE.OctahedronGeometry(0.55);
        } else if (d.type === 'prism') {
          mainGeom = new THREE.CylinderGeometry(0.32, 0.45, 0.65, 6);
        } else if (d.type === 'nexus') {
          mainGeom = new THREE.BoxGeometry(0.52, 0.52, 0.52);
        } else {
          mainGeom = new THREE.IcosahedronGeometry(0.5, 0);
        }

        // 1. Faceted Shaded Core Mesh
        const mat = new THREE.MeshStandardMaterial({
          color: d.color,
          emissive: d.color,
          emissiveIntensity: 0.55,
          roughness: 0.2,
          metalness: 0.75,
        });
        const mesh = new THREE.Mesh(mainGeom, mat);
        mesh.userData = { domain: d };
        mesh.name = `mesh-${d.id}`;
        satGroup.add(mesh);
        this.interactiveMeshes.push(mesh);

        // 2. Glowing Wireframe Holographic Halo
        const wireMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          wireframe: true,
          transparent: true,
          opacity: 0.45,
        });
        const wireMesh = new THREE.Mesh(mainGeom, wireMat);
        wireMesh.scale.set(1.28, 1.28, 1.28);
        satGroup.add(wireMesh);

        // 3. Orbiting Node Micro-Ring
        const ringGeom = new THREE.TorusGeometry(0.72, 0.015, 8, 32);
        ringGeom.rotateX(Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.65 });
        const ringMesh = new THREE.Mesh(ringGeom, ringMat);
        satGroup.add(ringMesh);

        // 4. Floating 3D High-Tech Label Sprite
        const sprite = this.createTextSprite(d.label, d.colorHex);
        sprite.position.set(0, 0.88, 0);
        satGroup.add(sprite);

        this.rootGroup.add(satGroup);

        // 5. Synapse Line connecting to central core
        const lineGeom = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(d.radius, 0, 0),
        ]);
        const lineMat = new THREE.LineBasicMaterial({
          color: d.color,
          transparent: true,
          opacity: 0.4,
        });
        const line = new THREE.Line(lineGeom, lineMat);
        this.rootGroup.add(line);

        // 6. Traveling Dual Energy Packets (Simulating active ReAct loops)
        const packets = [];
        for (let p = 0; p < 2; p++) {
          const packetGeom = new THREE.SphereGeometry(0.065, 8, 8);
          const packetMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
          const packet = new THREE.Mesh(packetGeom, packetMat);
          this.rootGroup.add(packet);
          packets.push({ mesh: packet, offset: p * 0.5 });
        }

        this.satellites.push({
          ...d,
          group: satGroup,
          mesh,
          wireMesh,
          ringMesh,
          sprite,
          line,
          packets,
          currentAngle: d.angle,
          baseY: 0,
          explodedY: (idx - 1.5) * 1.65,
        });
      });
    }

    /**
     * 3. Ambient Dual-Vortex Particle Synapse Constellation
     */
    buildParticleSynapseCloud() {
      const particleCount = 260;
      const geom = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);

      const colorEmerald = new THREE.Color(0x10b981);
      const colorCyan = new THREE.Color(0x06b6d4);
      const colorViolet = new THREE.Color(0x8b5cf6);

      for (let i = 0; i < particleCount; i++) {
        // Dual spiral galaxy distribution
        const arm = i % 2 === 0 ? 0 : Math.PI;
        const dist = 1.6 + Math.pow(Math.random(), 0.7) * 3.4;
        const angle = dist * 1.8 + arm + (Math.random() - 0.5) * 0.6;
        const height = (Math.random() - 0.5) * 1.8 * (1.0 - dist / 5.2);

        positions[i * 3] = dist * Math.cos(angle);
        positions[i * 3 + 1] = height;
        positions[i * 3 + 2] = dist * Math.sin(angle);

        // Gradient color blending
        let pColor;
        if (i % 3 === 0) pColor = colorEmerald;
        else if (i % 3 === 1) pColor = colorCyan;
        else pColor = colorViolet;

        colors[i * 3] = pColor.r;
        colors[i * 3 + 1] = pColor.g;
        colors[i * 3 + 2] = pColor.b;
      }

      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.PointsMaterial({
        size: 0.075,
        vertexColors: true,
        transparent: true,
        opacity: 0.82,
      });

      this.particles = new THREE.Points(geom, mat);
      this.rootGroup.add(this.particles);
    }

    /**
     * 4. UI Overlays (HUD Controls & Floating Domain Inspector Card)
     */
    buildUIOverlays() {
      const overlayWrapper = document.createElement('div');
      overlayWrapper.className = 'hero-3d-ui-hud';
      overlayWrapper.innerHTML = `
        <!-- Top Left Live Architecture Telemetry Pill (No GPA spam) -->
        <div class="hud-stat-pill">
          <span class="hud-pulse-dot"></span>
          <span class="hud-stat-text">Autonomous AI Agents &amp; Neural RAG Core</span>
        </div>

        <!-- Floating Domain Inspector Card (Shown on satellite node click) -->
        <div id="hero-3d-inspector-card" class="hero-3d-inspector-card is-hidden">
          <div class="inspector-card-header">
            <div>
              <span id="inspector-badge" class="inspector-badge">AGENT ARCHITECTURE</span>
              <h4 id="inspector-title" class="inspector-title">AI Security Agent</h4>
              <span id="inspector-sub" class="inspector-sub">LangGraph &amp; Gemini 2.5 Flash</span>
            </div>
            <button type="button" id="inspector-close-btn" class="inspector-close-btn" title="Close Deep Dive">✕</button>
          </div>
          <p id="inspector-desc" class="inspector-desc">
            Autonomous threat intelligence agent with LangGraph, Gemini 2.5 Flash, strict XML defense, and Pydantic CoT reasoning.
          </p>
          <div class="inspector-actions">
            <span id="inspector-project-tag" class="inspector-project-tag">Featured: AI-security-agent</span>
            <a href="#projects" id="inspector-action-link" class="inspector-action-link">View Architecture →</a>
          </div>
        </div>

        <!-- Bottom HUD Controls: Explode & Reset positioned safely away from bottom-right chat launcher -->
        <div class="hud-bottom-bar">
          <div class="hud-buttons-group">
            <button type="button" id="hero-3d-explode-btn" class="hud-btn" title="Explode Core Layers">
              <span id="explode-btn-icon"><i class="fi fi-rr-bolt"></i></span>
              <span id="explode-btn-text">Explode Architecture</span>
            </button>
            <button type="button" id="hero-3d-reset-btn" class="hud-btn-icon" title="Reset 3D Camera">
              <i class="fi fi-rr-refresh"></i>
            </button>
          </div>
          <div class="hud-tip">
            <i class="fi fi-rr-sparkles"></i>
            <span>Drag 360° • Click Core or Nodes to Inspect</span>
          </div>
        </div>
      `;

      this.container.appendChild(overlayWrapper);

      // Bind HUD events
      const explodeBtn = overlayWrapper.querySelector('#hero-3d-explode-btn');
      if (explodeBtn) {
        explodeBtn.addEventListener('click', () => this.toggleExploded());
      }

      const resetBtn = overlayWrapper.querySelector('#hero-3d-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => this.resetView());
      }

      const closeCardBtn = overlayWrapper.querySelector('#inspector-close-btn');
      if (closeCardBtn) {
        closeCardBtn.addEventListener('click', () => this.closeInspectorCard());
      }

      this.inspectorCard = overlayWrapper.querySelector('#hero-3d-inspector-card');
      this.inspectorBadge = overlayWrapper.querySelector('#inspector-badge');
      this.inspectorTitle = overlayWrapper.querySelector('#inspector-title');
      this.inspectorSub = overlayWrapper.querySelector('#inspector-sub');
      this.inspectorDesc = overlayWrapper.querySelector('#inspector-desc');
      this.inspectorProjectTag = overlayWrapper.querySelector('#inspector-project-tag');
    }

    /**
     * Explode Architecture Toggle
     */
    toggleExploded() {
      this.isExploded = !this.isExploded;
      if (window.soundFX) window.soundFX.swoosh();

      const explodeText = this.container.querySelector('#explode-btn-text');
      const explodeIcon = this.container.querySelector('#explode-btn-icon');

      if (explodeText) explodeText.textContent = this.isExploded ? 'Assemble Core' : 'Explode Architecture';
      if (explodeIcon) explodeIcon.innerHTML = this.isExploded ? '<i class="fi fi-rr-layers"></i>' : '<i class="fi fi-rr-bolt"></i>';

      const gsapInstance = window.gsap;

      if (this.isExploded) {
        this.satellites.forEach((sat, i) => {
          const targetPos = {
            x: (i % 2 === 0 ? -1 : 1) * 2.4,
            y: sat.explodedY,
            z: 0,
          };
          if (gsapInstance) {
            gsapInstance.to(sat.group.position, {
              ...targetPos,
              duration: 0.85,
              ease: 'back.out(1.4)',
            });
          } else {
            sat.group.position.set(targetPos.x, targetPos.y, targetPos.z);
          }
        });

        if (gsapInstance) {
          gsapInstance.to(this, { targetDistance: 11.2, duration: 0.85, ease: 'power2.out' });
        } else {
          this.targetDistance = 11.2;
        }
      } else {
        this.targetDistance = 9.4;
        if (gsapInstance) {
          gsapInstance.to(this, { targetDistance: 9.4, duration: 0.75, ease: 'elastic.out(1, 0.7)' });
        }
      }
    }

    /**
     * Inspect Satellite Domain
     */
    inspectDomain(domain) {
      if (window.soundFX) window.soundFX.chime();
      this.selectedSatellite = domain;

      if (this.inspectorCard) {
        this.inspectorTitle.textContent = domain.title;
        this.inspectorSub.textContent = domain.subtitle;
        this.inspectorDesc.textContent = domain.description;
        this.inspectorProjectTag.textContent = `Production System: ${domain.projectTag}`;
        this.inspectorBadge.style.backgroundColor = domain.colorHex;
        this.inspectorCard.classList.remove('is-hidden');
      }

      const sat = this.satellites.find((s) => s.id === domain.id);
      if (sat && window.gsap) {
        window.gsap.to(this.targetRotation, {
          y: -sat.currentAngle + Math.PI / 2,
          x: 0.15,
          duration: 0.8,
          ease: 'power3.out',
        });
      }
    }

    closeInspectorCard() {
      if (window.soundFX) window.soundFX.pop();
      if (this.inspectorCard) {
        this.inspectorCard.classList.add('is-hidden');
      }
      this.selectedSatellite = null;
    }

    resetView() {
      if (window.soundFX) window.soundFX.pop();
      this.closeInspectorCard();
      if (this.isExploded) this.toggleExploded();

      if (window.gsap) {
        window.gsap.to(this.targetRotation, { x: 0.16, y: -0.42, duration: 0.75, ease: 'power3.out' });
        window.gsap.to(this, { targetDistance: 9.4, duration: 0.75, ease: 'power3.out' });
      } else {
        this.targetRotation = { x: 0.16, y: -0.42 };
        this.targetDistance = 9.4;
      }
    }

    /**
     * Event Listeners & Robust Resize Handling
     */
    setupEventListeners() {
      this.domElement.addEventListener('pointerdown', (e) => {
        this.isDragging = true;
        this.idleTimer = 0;
        this.prevPointer = { x: e.clientX, y: e.clientY };
        try {
          this.domElement.setPointerCapture(e.pointerId);
        } catch (err) {}
      });

      this.domElement.addEventListener('pointermove', (e) => {
        if (this.isDragging) {
          this.idleTimer = 0;
          const deltaX = e.clientX - this.prevPointer.x;
          const deltaY = e.clientY - this.prevPointer.y;

          this.targetRotation.y += deltaX * 0.008;
          this.targetRotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.targetRotation.x + deltaY * 0.006));

          this.prevPointer = { x: e.clientX, y: e.clientY };
        } else {
          this.checkHover(e.clientX, e.clientY);
        }
      });

      this.domElement.addEventListener('pointerup', (e) => {
        this.isDragging = false;
        try {
          this.domElement.releasePointerCapture(e.pointerId);
        } catch (err) {}
      });

      this.domElement.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.idleTimer = 0;
        const zoomDelta = e.deltaY * 0.005;
        this.targetDistance = Math.max(6.5, Math.min(14.0, this.targetDistance + zoomDelta));
      }, { passive: false });

      this.domElement.addEventListener('click', (e) => {
        const clickedObj = this.raycast(e.clientX, e.clientY);
        if (clickedObj && clickedObj.userData.domain) {
          this.inspectDomain(clickedObj.userData.domain);
        } else if (clickedObj && (clickedObj.name === 'ai-core-nucleus' || clickedObj.name === 'ai-core-cage')) {
          this.toggleExploded();
        }
      });

      // Window Resize & Container ResizeObserver
      window.addEventListener('resize', () => this.handleResize());
      if (window.ResizeObserver && this.container) {
        this.resizeObserver = new ResizeObserver(() => this.handleResize());
        this.resizeObserver.observe(this.container);
      }

      // WebGL Context Loss Handlers
      this.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        console.warn('Three.js WebGL context lost. Suspending render loop.');
      });
      this.domElement.addEventListener('webglcontextrestored', () => {
        console.info('Three.js WebGL context restored. Re-initializing...');
        this.init();
      });
    }

    raycast(clientX, clientY) {
      const rect = this.domElement.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), this.camera);

      const intersects = raycaster.intersectObjects(this.interactiveMeshes, false);
      if (intersects.length > 0) {
        return intersects[0].object;
      }
      return null;
    }

    checkHover(clientX, clientY) {
      const hovered = this.raycast(clientX, clientY);
      if (hovered) {
        this.domElement.style.cursor = 'pointer';
        if (this.hoveredObject !== hovered) {
          this.hoveredObject = hovered;
          if (hovered.scale) {
            hovered.scale.set(1.22, 1.22, 1.22);
          }
        }
      } else {
        this.domElement.style.cursor = this.isDragging ? 'grabbing' : 'grab';
        if (this.hoveredObject) {
          if (this.hoveredObject.scale) {
            this.hoveredObject.scale.set(1.0, 1.0, 1.0);
          }
          this.hoveredObject = null;
        }
      }
    }

    handleResize() {
      if (!this.container || !this.renderer || !this.camera) return;
      const rect = this.container.getBoundingClientRect();
      const width = rect.width > 50 ? rect.width : (this.container.clientWidth || 560);
      const height = rect.height > 50 ? rect.height : (this.container.clientHeight || 480);

      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
      this.renderer.render(this.scene, this.camera);
    }

    /**
     * Continuous 60 FPS Render Loop
     */
    animate() {
      requestAnimationFrame(() => this.animate());

      const delta = this.clock.getDelta();
      const elapsed = this.clock.getElapsedTime();

      // Smooth inertia rotation & zoom
      this.currentRotation.x += (this.targetRotation.x - this.currentRotation.x) * 0.08;
      this.currentRotation.y += (this.targetRotation.y - this.currentRotation.y) * 0.08;
      this.cameraDistance += (this.targetDistance - this.cameraDistance) * 0.1;

      this.camera.position.z = this.cameraDistance;

      // Gentle auto-rotation when untouched
      this.idleTimer += delta;
      if (!this.isDragging && this.idleTimer > 2.2 && !this.selectedSatellite) {
        this.targetRotation.y += 0.0032;
      }

      this.rootGroup.rotation.x = this.currentRotation.x;
      this.rootGroup.rotation.y = this.currentRotation.y;

      // Animate Central Core layers
      if (this.nucleusMesh) {
        const pulse = 1.0 + Math.sin(elapsed * 2.8) * 0.07;
        this.nucleusMesh.scale.set(pulse, pulse, pulse);
      }
      if (this.cageMesh) {
        this.cageMesh.rotation.y += 0.009;
        this.cageMesh.rotation.x -= 0.005;
      }
      if (this.latticeMesh) {
        this.latticeMesh.rotation.y -= 0.007;
        this.latticeMesh.rotation.z += 0.004;
      }
      if (this.ringMesh1) this.ringMesh1.rotation.z += 0.014;
      if (this.ringMesh2) this.ringMesh2.rotation.z -= 0.016;
      if (this.ringMesh3) this.ringMesh3.rotation.y += 0.011;

      // Animate Galactic Particles
      if (this.particles) {
        this.particles.rotation.y += 0.0018;
      }

      // Animate Satellites & Traveling Energy Packets
      if (!this.isExploded) {
        this.satellites.forEach((sat) => {
          sat.currentAngle += sat.orbitSpeed * delta;
          const x = sat.radius * Math.cos(sat.currentAngle);
          const z = sat.radius * Math.sin(sat.currentAngle);
          const y = Math.sin(elapsed * 1.6 + sat.currentAngle) * 0.28;

          sat.group.position.set(x, y, z);
          sat.mesh.rotation.y += 0.022;
          sat.mesh.rotation.x += 0.014;

          if (sat.ringMesh) {
            sat.ringMesh.rotation.z += 0.018;
          }

          // Update Synapse Line to Core
          const positions = sat.line.geometry.attributes.position;
          positions.setXYZ(0, 0, 0, 0);
          positions.setXYZ(1, x, y, z);
          positions.needsUpdate = true;

          // Animate Traveling Packets
          sat.packets.forEach((p) => {
            const packetT = (elapsed * 1.3 + sat.currentAngle + p.offset) % 1.0;
            p.mesh.position.set(x * packetT, y * packetT, z * packetT);
          });
        });
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  // Auto-initialize when DOM is ready
  function init3D() {
    if (!window.aiCore3D) {
      window.aiCore3D = new AIAgenticCore3D('hero-3d-wrapper');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init3D);
  } else {
    init3D();
  }
})();
