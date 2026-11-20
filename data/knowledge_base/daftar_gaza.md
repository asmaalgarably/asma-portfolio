# DAFTAR (دَفْتَر) — Autonomous Offline-First Retail Debt Ledger & POS PWA

## Overview & Social Impact
DAFTAR is an autonomous, offline-first Progressive Web Application (PWA) built specifically for small retail grocery stores and merchants in Gaza, Palestine. In conditions with unreliable power and intermittent internet connectivity, small shops rely on informal customer debt ledgers. DAFTAR digitizes this critical community commerce offline, ensuring zero data loss and automated reconciliation.

## Core Engineering Features
- **Offline-First Architecture**: Powered by client-side IndexedDB caching and service workers, allowing merchants to record sales, debt repayments, and customer balances completely disconnected from the internet.
- **Bi-directional Background Synchronization**: Seamlessly syncs transactional data whenever connectivity is restored without blocking retail checkout operations.
- **Hardware Integration**: Direct Bluetooth thermal receipt printer integration for instant in-store paper receipts.
- **Cryptographic QR Verification**: Generates verifiable QR codes on statements for tamper-proof transaction verification.
- **WhatsApp Ledger Statements**: Generates clean automated monthly and weekly balance summaries ready to send to customers via WhatsApp.

## Tech Stack
- **Frontend & PWA**: Next.js 14.2 (App Router), React 18, TypeScript 5.0, Tailwind CSS 3.4
- **Storage & Offline Engine**: IndexedDB, Service Workers, Web Cryptography API
- **GitHub Repository**: https://github.com/asmaalgarably/daftar-gaza
