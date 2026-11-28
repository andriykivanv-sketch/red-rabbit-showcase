# Red Rabbit

**AI-powered behavioral assessment platform.** Multi-modal deception-likelihood analysis combining micro-expression tracking, voice biomarkers, eye movement, and biosignals (heart rate, HRV, GSR, SpO2) into a single real-time score.

> We don't record — but our service lets you assess. We don't guarantee truth — but we give our best estimate.

## Positioning

Red Rabbit is a behavioral-assessment tool, not a polygraph replacement or legal verdict system. Output is a deception-likelihood score (0–100), always framed as an assessment, never as a claim that someone "lied."

## Architecture (high level)

- **Clients:** Progressive Web App (Next.js) and a native iOS app (Swift) — two independent front-ends sharing the same backend contract.
- **Signal capture:**
  - Face / eyes / voice / micro-expressions — on-device via ARKit (iOS) and browser APIs (PWA).
  - Heart rate / SpO2 — camera-based remote photoplethysmography (rPPG), POS algorithm family.
  - HRV, respiration, tremor — wearable integration (Apple Watch via WCSession).
  - GSR, auxiliary biosignals — optional external sensor rig.
- **Backend:** Supabase for auth and data; ephemeral-by-default processing — raw media is not retained after analysis.
- **Patents:** Two USPTO provisional applications cover the multi-channel architecture, the ephemeral-processing approach, and the assessment-not-verdict framing.

## What's in this repo

This is a **public showcase mirror** — UI primitives and presentation-layer components only (navigation, loading states, particle effects, scroll choreography, i18n switcher, cookie consent). It does not contain:

- Detection/classification models or training code
- Signal-processing or fusion logic
- API keys, backend credentials, or infrastructure config

The core IP (detection pipeline, model weights, multi-channel fusion) stays in a private repository while the patents are pending.

## Stack

Next.js · TypeScript · Tailwind · Supabase · Swift / ARKit (iOS) · Python (signal processing, private)

## Status

Live PWA, native iOS app in active development, first provisional patent filed April 2026.
