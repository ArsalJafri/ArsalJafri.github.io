---
title: Instagram Tracker
summary: Watched an account's Instagram Stories for software job links and sent entry-level and internship roles to Discord.
status: shipped
repo: https://github.com/ArsalJafri/instagram-tracker
tags: [python, postgres, automation]
featured: false
order: 2
---

A small always-on service that ran in production from August to September 2026. It used no Instagram login, no OCR and no browser automation: it read Stories from structured metadata and pulled job links from link stickers.

**Pipeline:** poll, then extract links, normalize URLs, fetch the job, classify it (new-grad or internship), deduplicate and notify. Each category went to its own Discord channel.

It ran on Render's free tier against hosted Postgres (Neon), and an uptime monitor kept it awake. It's retired now; the code and database are still around.
