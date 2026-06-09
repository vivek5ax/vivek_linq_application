# Mobile Responsiveness Implementation Checklist

## Goal
Make every major page and shared shell in LINQ readable, usable, and visually organized on mobile without horizontal scrolling or overlapping controls.

## Phase 1: Shared Shell
- [x] Confirm the authenticated shell collapses cleanly into a mobile-first layout.
- [x] Keep the sidebar hidden as a desktop rail and use the mobile header and bottom navigation pattern on small screens.
- [x] Reserve enough top and bottom spacing in the main content so fixed mobile navigation does not cover actions.
- [x] Prevent page-wide horizontal overflow in the app shell.

## Phase 2: High-Impact Pages
- [x] Refactor the landing page hero so the headline, CTAs, and feature cards stack cleanly on narrow screens.
- [x] Make event detail pages switch from two-column layouts to one-column stacks on mobile.
- [x] Make profile pages stack avatar, identity info, and editing controls vertically on mobile.
- [x] Make inter-college event cards and detail views use full-width cards and readable metadata blocks.
- [x] Verify scanner and QR ticket views keep the scan area centered and usable on phones.

## Phase 3: Dense UI Sections
- [x] Reduce fixed padding and large min-heights on cards, banners, and dashboards.
- [x] Convert multi-column grids into single-column stacks below tablet width.
- [x] Make chip rows, tags, and metadata bars horizontally scrollable only when necessary.
- [x] Ensure forms, selects, and text areas expand to full width on mobile.

## Phase 4: Validation
- [ ] Test the home page, authenticated dashboard shell, event detail page, profile page, and inter-college listing in a narrow viewport.
- [ ] Check for clipped buttons, overlapping headers, and sideways scrolling.
- [ ] Confirm all primary actions remain visible without zooming.
