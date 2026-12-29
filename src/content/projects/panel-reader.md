---
title: Panel Reader
summary: A web app that turns a link to a comic, manga or manhwa into a proper digital comic book.
status: shipped
repo: https://github.com/ArsalJafri/panel-reader
demo: https://panel-reader-02sw.onrender.com
tags: [javascript, node, sqlite, pwa]
featured: true
order: 1
---

![The home page of Panel Reader: a field for a link, and below it the series being read](/images/panel-reader/panel-reader-shelf.jpg)

Paste a link to a chapter or a series, and it opens in a clean reader: two-page spreads or one long scroll, right to left when the comic calls for it. It remembers the chapter and page you stopped at.

![Two comic pages side by side in the reader](/images/panel-reader/panel-reader-spread.jpg)

*Comic: Pepper&Carrot by David Revoy, CC BY 4.0*

Anyone can open it without an account. You can read what I am currently reading, or try up to three links of your own, which stay for seven days. It runs on a free server that sleeps when nobody is using it, so the first visit can take up to a minute.

- **Extraction:** general rules find the title, the chapters and the page images in a site's HTML. It does not get around logins, paywalls or bot checks; it says why a page cannot be read instead.
- **Images:** they load straight from the site they are on. None pass through my server.
- **Storage:** the free server loses its disk every time it sleeps, so my library is saved to a private GitHub repo and restored on waking.
- **Limits without accounts:** new links are counted per connection, and a signed pass says which site a visitor may read and until when. Nothing about visitors is stored; their links and their place stay in their own browser.
- **Built plainly:** Node with no runtime dependencies, and HTML, CSS and JavaScript with no build step. 248 unit tests, plus eleven runs through the whole app in a real browser.

![The home page and a comic page on a phone](/images/panel-reader/panel-reader-phone.jpg)
