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

- **iOS:** SwiftUI with RoomPlan for LiDAR capture.
- **Back end:** a FastAPI modular monolith on PostgreSQL, with migrations, health checks and CI.
- **Compatibility engine:** checks footprint and clearance, backed by documented synthetic geometry fixtures.
- **Catalog:** collection tooling plus a review step. 31 hand-checked desks are in the demo catalog, and the rest of the collected set is still in review.

Done so far: foundations (M0), plus the geometry engine, catalog, ranking and recommendation API (M1). Next: the photo-based capture flow.
