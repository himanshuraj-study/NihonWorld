# Plum & Sakura responsive design system

Step 8.6 · Design handoff for [mockups](MOCKUPS.html), [wireframes](WIREFRAMES.html) and [learner journeys](USER-JOURNEYS.md)

## Foundations

The [CSS tokens](TOKENS.css) load in the styled mockups. Use them as the starting point for app components.

| Role | Value | Use |
| --- | --- | --- |
| App surface | Deep plum `#2A162B` | Navigation and background |
| Panel surface | `#3B2239` | Lesson details, progress and conversation |
| Selected surface | Muted plum `#59334E` | Current destination and feedback |
| Paper | Pale sakura `#FFF0F3` | Kana, examples and featured content |
| Primary action | Sakura pink `#FFAAC7` with deep plum text | The main action on a screen |
| Text | `#F9EAF1` body and `#E3BCCF` secondary | Text on dark surfaces |
| Borders | `#764F6D` separators and `#B587A4` controls | Separate regions and identify interactive boundaries |

Use Trebuchet MS for headings and Segoe UI for English body text, with readable system fallbacks. Use Yu Gothic, Meiryo or Noto Sans JP for Japanese and mark Japanese text with `lang="ja"`. Start with 16 px body text and 1.55 line height, 14 px for supporting labels and 32–55 px for page titles. Use 88–144 px for featured kana, with space for stroke-order guidance and small kana examples.

The spacing scale is 4, 8, 12, 16, 20 and 24 px. Control corners use 14 px, cards use 20 px and the preview shell uses 24 px. Use cherry blossoms and stationery details around learning content. Scale village artwork in whole pixel increments where space permits and preserve crisp edges at other sizes.

## Layout

These widths come from the mockup. Adjust a breakpoint during implementation if content or translated labels need more room.

| Available width | Navigation | Content |
| --- | --- | --- |
| Up to 540 px | Bottom row with Learn, Practice, Village, Sensei and Progress | One column. Order the current task before supporting details. |
| 541–750 px | Compact 140 px sidebar | One content column |
| 751 px and wider | 180 px sidebar | Two columns where the screen has a primary task and a supporting panel |

Keep the profile entry in the header and show the current destination with text and a visible selected state. On mobile, account for safe areas and leave enough scroll space for the last control if the navigation is fixed. Let bilingual examples stack on narrow screens in English–Japanese reading order. Keep the question and timer visible together during duels, including when labels wrap.

## Components and states

| Component | Behavior to carry into implementation |
| --- | --- |
| Button and navigation | Use a text label, a visible focus ring and at least a 44 × 44 px touch area. Show loading, unavailable and current states where applicable. |
| Kana card | Lead with the character, then pronunciation, stroke order and Romaji. Keep the toggle reachable after automatic fading and leave room for multi-character readings. |
| Practice feedback | Use “Correct” or an explanation in text alongside any color. Announce new feedback and leave the next action reachable without moving focus unexpectedly. |
| Progress and reward | Show the goal as numbers alongside the bar. Label lesson completion, mastery and XP separately. Show whether a streak freeze was used. |
| Sensei | Label English and Japanese content. Keep consent, microphone denial and quota recovery actions next to the affected request. Voice has visible idle, recording and transcript states. |
| Village | Give the map a visible exit and mobile directional pad. Keep movement controls clear of dialogue and restore movement and focus when dialogue closes. |
| Duel | Show the question, timer, scores and reconnect state as text. On timeout, show the cancellation and no XP result. |
| Dialog | Name the task, offer a clear exit and restore focus to the opening control. Keep import consent and mistake-sharing consent distinct. |

## Review in the app

Check widths of 320, 390, 768 and 1280 px, then check keyboard use, zoom, large Japanese text, device font fallback and reduced motion. Include wrong answers, locked lessons, quota exhaustion, denied permissions, empty reviews and disconnects. Verify text contrast and control boundaries on every surface used in production.

The preview supplies sample interactions. Production states, font behavior on real devices and screen-reader behavior still need review during implementation.
