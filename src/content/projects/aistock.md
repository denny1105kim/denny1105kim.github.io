---
title: 'AISTOCK'
subtitle: 'AI Agent-Operated Trading System'
description: 'A Korean stock trading system on my own Kubernetes cluster, built and operated by four role-separated AI agents while I make the decisions.'
period: 'Jun 2026 — Present'
kind: 'Personal'
order: 3
cover: '/projects/aistock/cover.jpg'
coverAlt: 'AISTOCK pipeline monitoring dashboard'
tags: ['Kubernetes', 'ArgoCD', 'TimescaleDB', 'LightGBM', 'Claude Code', 'MCP', 'Grafana']
metrics:
  - { value: '4 agents', label: 'Ops · data · research · watch' }
  - { value: '168 merges', label: 'Through one gate in 3 days, 15 stopped' }
  - { value: '409 CronJobs', label: 'Scheduled collection and checks' }
  - { value: '380 gates', label: 'Point-in-time data checks' }
---

## Overview

I plan, design the structure, set the operating rules and make the decisions. Implementation and day-to-day operation are delegated to AI agents. The system runs on a self-built 5-node Kubernetes cluster.

![System structure: agent organization, merge gate, trading path and self-monitoring](/projects/aistock/architecture.png)
*Decisions go to the agents through a task ledger. Code reaches the trading path only through one gate. Failed checks become new tasks.*

## Design

| Design | What it does | Why it matters |
|---|---|---|
| Role-separated agents | Four agents, each with its own permissions and repositories, talk only through a task ledger (Beads) | I decide; agents intake, implement, verify and ship |
| Agent guardrails | DB event triggers, a Kubernetes delete-blocking policy, command guard hooks and deploy windows | Broad permissions without irreversible accidents |
| Single merge gate | Tests, migrations, live deploy checks and post-verification; automatic rollback on failure | 168 merges passed in three days, 15 were stopped |
| Point-in-time data | 380 data bundles each pass a gate asking whether the value was knowable at that moment | Blocks look-ahead leakage in backtests |
| LLM trade gate | An LLM reads the evidence and filters the stocks the ranking models picked; prompts are pinned by hash | Quantitative and qualitative judgment in one order path |
| Self-monitoring | A failed check opens a task and assigns it to the responsible agent | From detection to fix without a person in the loop |

Agents reach their tools through MCP servers: the database, Kubernetes, ArgoCD, Grafana, disclosure filings (DART) and brokerage APIs.

![AISTOCK pipeline monitoring — collection, validation, signals and orders](/projects/aistock/pipeline.jpg)
*Live monitoring of the collection, validation, signal and order stages.*

## Stack

| Area | Used in production |
|---|---|
| Infra | Self-built Kubernetes (5 nodes), ArgoCD GitOps, Kustomize, Calico, Tailscale |
| Data | TimescaleDB with a read replica, Redis |
| Collection | Brokerage APIs, DART, SEC |
| Models | LightGBM and CatBoost rankers, PyTorch (CNN), Transformers for news |
| LLM | Claude-based trade gate, Claude Code multi-agent, MCP servers |
| Observability | Grafana, Prometheus, Loki, Tempo |
| Web console | Django REST, React, TypeScript, Playwright |

## Scope

About 30,000 commits across some ten repositories, 27 namespaces and 64 always-on workloads. This page is about system design and operation. The live account has run for too short a time to present returns as evidence.
