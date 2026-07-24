---
title: "The Case for Boring Technology in Engineering Organizations"
date: "2026-07-22"
excerpt: "Every few years the industry gets obsessed with the next shiny thing. Here's why I've learned to resist that pull — and what I reach for instead."
tags: "Engineering"
---

There's a gravitational pull toward novelty in software engineering. A new framework promises 40% better performance. A different database claims to eliminate an entire class of problems. A language with "real" concurrency finally solves what you've been hacking around for years.

I've been in this industry long enough to have watched each of these waves crest and break. And I've learned something that sounds boring but has served me well: **boring technology is a competitive advantage.**

## What I Mean by "Boring"

Boring doesn't mean old or outdated. It means well-understood. It means the edge cases are known. It means when something goes wrong at 2am, the answer is probably on Stack Overflow from 2014.

PostgreSQL is boring. Redis is boring. S3 is boring. Linux, nginx, plain HTTP — all boring. And that's exactly why I reach for them first.

The interesting technologies are interesting because they're solving new problems — which means you're discovering the failure modes in production, usually during a P0 incident.

## The Hidden Tax of Novelty

When you adopt a new piece of technology, you're not just adopting its capabilities. You're adopting its:

- **Unknown failure modes** — discovered the hard way
- **Recruitment overhead** — nobody on your team knows it yet
- **Documentation gaps** — the answers aren't Google-able yet
- **Ecosystem immaturity** — the tools, the patterns, the "how we do things here" all need to be invented

I've seen teams spend six months migrating to a "better" database, only to spend the next year migrating back when the performance claims didn't hold at scale.

## The Framework I'm Actually Using

When I'm evaluating technology for a new system, here's the actual decision tree:

1. **Can PostgreSQL do this?** If yes, stop. You're done.
2. **Can a boring combination of boring tools do this?** If yes, use that.
3. **What's the actual, measured cost of using something new?** Not the marketing copy — the real operational cost.

The third question is the one that saves you. Because the answer is almost always higher than it looks.

## The Exception

There's one legitimate reason to adopt new technology: **the boring option genuinely can't do what you need.**

This happens. I've used vector databases when PostgreSQL's full-text search wasn't enough. I've used event streaming systems when polling was a disaster. I've reached for new languages when the profiling showed the bottleneck was the runtime.

But the key is that this decision comes *after* profiling, after trying the boring option, after measuring. Not before.

## The Culture Piece

This isn't just a technical stance — it's a cultural one. Teams that default to boring technology tend to have less on-call drama, more time to build features, and more predictable delivery.

The engineers on those teams also tend to be less prone to resume-driven development. They build things that work, maintain them cleanly, and move on to the next problem.

That's the culture I've tried to build. It's not glamorous. It's been very effective.

---

*Boring technology. When you can, always.*
