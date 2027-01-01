---
title: Photo Study
summary: A local photography app that turns your own photos into short, animated lessons on composition, light and color.
status: in-progress
repo: https://github.com/ArsalJafri/photography-teaching-app
tags: [python, numpy, pillow, javascript]
featured: true
order: 2
---

I wanted to learn how to take a photo I liked apart and figure out what I could try the next time I picked up my phone.

Open a photo in Photo Study and the lesson starts with the picture itself. If the app finds two edges that converge, it draws along them so you can see where they lead. You can pause, scrub back, hide the lines and compare the original. Each lesson ends with something to try on your phone.

One of my favorite examples is a panorama with three red buildings. When you center the house on the right, the crop cuts through the barn on the left. Slide the house onto a third and the whole barn comes back into view. The house stays the same size. What changes is what you can see around it.

**In progress.** The app runs locally and keeps photos on your computer. I've built ten guided examples and a separate analyzer for your own pictures. I'm testing how reliably it picks useful details across different photos and crops. You can open the evidence behind each lesson to see what it measured.
