---
title: Tajweed Institute website
summary: A rebuild of a Houston masjid's website on Cloudflare, with an admin panel that non-technical staff can run on their own.
status: in-progress
tags: [web, cloudflare, sql]
featured: true
order: 1
---

The masjid's old site was hard for staff to update, so I'm rebuilding it from scratch. I picked the stack for cost and low upkeep, because I'll be the only person maintaining it.

- **Front end:** hand-written HTML, CSS and plain JavaScript, with no framework and no runtime dependencies.
- **Back end:** Cloudflare Pages and Workers, a D1 (SQLite) database, R2 for files, and Cloudflare Access for staff login.
- **Admin panel:** staff manage announcements, programs and sign-ups themselves. A form builder lets them create and edit the site's forms without code. Eight forms run on it today, including volunteer, preschool and contact.
- **Prayer times:** schedules are computed at build time, because the calculation doesn't fit in the free tier's 10 ms CPU limit for each request.

Phases 1 to 7 of the back-end plan run on a dev deployment. Next come staff review, scheduled jobs, email and launch.
