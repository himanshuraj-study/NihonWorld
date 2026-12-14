# NihonWorld sitemap

Step 8.1 · Proposed navigation for [PRD v0.2](../requirements/PRD.md)

Returning learners resume their last lesson. **Learn** always leads back to the course map, so learners can leave a lesson without losing their place. **Progress** holds the dashboard. It is one tap away even when the app opens directly into a lesson.

## Page hierarchy

```text
NihonWorld
├── Welcome
│   ├── Continue as guest
│   ├── Sign in
│   └── Register → Ask before importing guest progress
├── First visit
│   ├── Choose daily goal and pronunciation playback
│   └── Start with Hiragana or take placement test → Starting lesson
├── Learn
│   ├── Course map → Hiragana / Katakana → Unit → Lesson → Assessment → Result
│   │                                     └── Character → Sound and stroke order
│   ├── Vocabulary → Word card → Related lesson
│   └── Coming Soon · Kanji and JLPT N5, N4, N3, N2, N1
├── Practice
│   ├── Recommended session → Questions → Results → Review mistakes
│   ├── Due reviews → Scheduled session
│   └── Choose mode → Quiz / Flashcards / Matching / Listening / Typing
├── Village
│   ├── School → Teacher → Lesson or language quest
│   ├── Square → Online players / Friends → Duel invitation → Match → Results
│   └── Locked areas → Required lesson
├── Sensei
│   ├── Chat → Bilingual explanation / Generated practice
│   ├── Voice → Tap to speak → Compare transcript
│   └── History on this device
├── Progress
│   ├── Dashboard → Daily goal / XP and level / Streak and freezes
│   ├── Course progress → Mastery / Weak items / Due reviews
│   └── Daily quest / Badges → Earned cosmetics
└── Profile menu
    ├── Avatar → Preset / Outfit colors / Unlocked cosmetics
    ├── Friends → Friend ID / Invitations
    ├── Preferences → Romaji / Audio / Daily goal / Optional reminder
    └── Account → Guests can sign in or register / Members can sign out
```

## Navigation rules

- **Desktop** uses a persistent side menu. **Mobile** uses five bottom tabs in the same order — Learn, Practice, Village, Sensei and Progress. Keep the profile button in the header. Use a visible exit control during full-screen village play and timed duels.
- **Entry** uses saved lesson progress when available. For an existing learner without a resumable lesson, propose opening the course map. A new learner can skip placement and start at the first lesson.
- **Lessons** show the next unlock requirement on locked units. At 70% or above, offer the next lesson. Below 70%, show explanations and unlimited retries. Coming Soon entries have no active lesson links.
- **Practice** treats spaced repetition as scheduling across modes. A standard session mixes 10 questions from due reviews, weak items and recent lessons. Explain misses immediately and repeat them later in the session.
- **Shared screens** preserve the starting context. Closing a quest exercise returns to the same NPC. Closing a Sensei explanation returns to the same mistake. Ask each time before sharing a mistake summary. Keep ordinary feedback available if permission is declined or the daily AI limit is reached.
- **Village** starts with the school and square. Show the mobile directional pad during movement and hide it during dialogue. Friends and duel invitations use the same screens from the square and profile. Only friends can duel, even when other players are visible.

## Access and feature coverage

| Surface | Guest | Registered learner | PRD IDs |
| --- | --- | --- | --- |
| Welcome and account | Local progress, optional registration | Sign in and resume | A01, A03, A04 |
| Learn | Courses, placement and vocabulary | Same learning content | L01, L02, L03, L04, L05, L06 |
| Practice | All modes and local reviews | All modes and saved reviews | P01, P02, P03, P04, P05, P06 |
| Village | Solo exploration, scripted NPCs and quests | Shared presence and friends-only duels | W01, W02, W03, W04 |
| Sensei | Scripted demo only | Chat, generated practice and voice within the shared allowance | I01, I02, I03 |
| Progress | Local dashboard and rewards proposed | Personal dashboard and rewards | A02, G01, G02, G03, G04 |

The account screens use dummy identities in development. Public release requires real authentication. Local chat history stays outside cross-device progress sync.

## Review before wireframes

The five destinations, profile menu, placement entry, guest rewards and fallback course map are design proposals. Review the [Step 8.2 learner journeys](USER-JOURNEYS.md) before drawing wireframes.
