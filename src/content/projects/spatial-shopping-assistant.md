---
title: Spatial Shopping Assistant
summary: An iOS app that scans a spot in your room and recommends real desks that physically fit there.
status: in-progress
tags: [ios, swift, python, fastapi, postgres]
featured: true
order: 1
---

You capture the space with a LiDAR scan or a photo, confirm where the desk, bed, table, etc, should go, and describe what you need. Deterministic geometry then checks physical fit against a curated catalog before anything gets ranked. The model never guesses at measurements.

Meant for people who are moving in to new apartments (soon to be me) and houses, trying to find the right item for the right place. 

Build goal date is June. 

- **iOS:** a SwiftUI app with two ways in: a photo of the spot, or a RoomPlan (LiDAR) scan of the whole room that becomes a floor plan.
- **Back end:** a FastAPI modular monolith on PostgreSQL, with migrations, health checks and CI.
- **Spot finder:** reads the scanned room and proposes open floor spots where a desk could go, clear of walls, doors and furniture.
- **Compatibility engine:** checks footprint and clearance, backed by property tests and documented geometry fixtures.
- **Catalog:** collection tooling plus a review step. 31 hand-checked desks are in the demo catalog, and the rest of the collected set is still in review.

Done so far: foundations (M0); the geometry engine, catalog, ranking and recommendation API (M1); and the photo journey (M2), tested on a real iPhone. Now: the LiDAR journey (M3). The spot finder is done and the scanning flow is built; next is the first scan on a real iPhone.
