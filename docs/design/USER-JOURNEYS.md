# Learner journeys and navigation

Step 8.2 · Design draft · [Sitemap](SITEMAP.md) · [Product requirements](../requirements/PRD.md)

The PRD defines the learning and multiplayer rules. Screen names, button labels, return destinations and recovery screens below are proposals for wireframes. The diagrams show navigation, not implemented behavior.

## From first visit to the next lesson

```mermaid
flowchart TD
    A[Open NihonWorld] --> B{Saved learner?}
    B -->|Yes| C{Last lesson available?}
    C -->|Yes| D[Resume last lesson]
    C -->|No| E[Course map]
    B -->|No| F[Welcome]
    F -->|Sign in| C
    F -->|Guest or new account| G[Choose daily goal and audio]
    G -->|Start at beginning| H[Hiragana vowels]
    G -->|Check my level| I[Placement test]
    I --> J[Assigned starting lesson]
    E -->|Choose unlocked lesson| K[Lesson]
    D --> K
    H --> K
    J --> K
    K --> L{Assessment}
    L -->|Below 70%| M[Explanations and unlimited retry]
    M --> L
    L -->|70% or more| N[Results and next unlock]
    N --> E
    N -->|Next lesson if available| K
```

### 1. Start learning as a guest

Choose **Continue as guest**. Explain that progress stays on this device. Choose a daily goal of 5, 10, 15 or 30 minutes and whether pronunciation plays automatically. Offer **Start with Hiragana** and **Check my level**. Show the placement result and its starting lesson before continuing. If the learner exits the test, return to the choice without recording a placement.

### 2. Resume and finish a lesson

Open the last lesson with a visible **Course map** exit. For example, a learner reviewing あ can replay its sound, watch stroke order and open a vocabulary example without leaving the lesson. Begin fading Romaji after three correct recalls of that item. Keep the manual toggle accessible.

Below 70%, explain missed answers and offer **Try again** or **Review lesson**. At 70% or above, save completion and unlock the next lesson. Award 20 XP on first completion only. At the end of a course, offer **View progress** and **Practice**. Keep mastery separate from the lesson result.

### 3. Keep guest progress when registering

**Profile → Register → Import progress from this device?** Show a summary before the choice. **Import** transfers the guest record once. **Skip** leaves the new account untouched. If import fails, keep the local record and offer **Retry**. Returning members sign in separately. An invalid mock login returns to the form with a guest option. Use dummy accounts during development.

## Practice, feedback and progress

### 4. Correct a recurring mistake

**Progress → Weak items → Practice** opens the same exercise screen as **Practice → Recommended**. Mix due reviews, weak items and recent lessons in a standard 10-question session. Learners can also choose quiz, flashcards, matching, listening or typing.

1. A learner types *chi* for し. Show *shi* immediately and contrast it with ち (*chi*). Record the attempt without calling AI.
2. Offer **Ask Sensei** or **Continue**. Returning from Sensei restores the same feedback and question position without counting another attempt.
3. Repeat the item later in the session. For a miss on question 10, propose a short correction round before results. Keep the original score visible.
4. Show missed items, next review and **Back to progress**. When nothing is due, offer recent lessons or a chosen practice mode.

Flashcards reveal the answer before **Forgot / Hard / Good / Easy**. Show the 1, 3, 7 and 14 day review schedule. Mastery requires recognition, typing and listening across days. One incorrect review preserves mastery. Two consecutive review errors for the same item remove it.

### 5. Ask Sensei without losing the current task

| Situation | Learner sees | Continue |
| --- | --- | --- |
| Guest | Scripted demonstration | Return to feedback or register |
| Member requests a mistake explanation | Ask every time before sharing the relevant summary | Approve for this request or decline and keep ordinary feedback |
| Chat | English and Japanese side by side, with device-only history | Ask a follow-up or request generated practice |
| Voice | Tap to start, tap to stop, then compare recognized text | Retry or switch to text if microphone access fails |
| Five daily test requests used or service unavailable | Explain the limit or outage | Use verified exercises or return to the original task |

### 6. Review the day

**Progress → Today** shows goal minutes, XP, level, streak and one daily quest. Completing a learning activity counts once toward the device-local day. Show whether an earned freeze protected a missed day. A completed goal can lead to **View badges → Equip cosmetic → Avatar**. A missed goal still leaves all learning routes available.

## Village and multiplayer

```mermaid
flowchart TD
    V[Village] --> S[School]
    S --> N[Talk to teacher]
    N --> Q[Language quest]
    Q -->|Finish or exit| N
    N -->|Close dialogue| S
    V --> P[Square]
    P -->|Member| F[Friends]
    P -->|Guest| G[Solo exploration]
    F --> I[Invite friend]
    I -->|Declined or expired| F
    I -->|Accepted| D[Duel]
    D -->|Connection lost| R[Reconnect countdown]
    R -->|Reconnected in time| D
    R -->|30 seconds elapsed| X[Cancelled without XP]
    D -->|Finished| T[Results]
    X --> P
    T --> P
```

### 7. Complete a village quest

Enter the school or square. Locked areas show their prerequisite lesson. Use keyboard movement or a mobile directional pad. Talking to an NPC suspends movement. A teacher might ask the learner to restore a missing kana on a sign. Open the shared exercise and return to that teacher after completion or exit.

On first success, save the quest and learning progress, award 30 XP once and show the updated dialogue. Leaving early keeps the quest unfinished. Close dialogue to restore movement at the same location. Only Sensei offers AI conversation.

### 8. Challenge a friend and recover from a disconnect

Members can see other online players. **Square → Friends** and **Profile → Friends** open the same list. Find a friend by ID or username. A non-friend cannot start a duel. A declined or expired invitation returns both players to their prior screens.

On acceptance, show synchronized scores and 10 questions with 10 seconds each. Highest score wins. If scores tie, compare total time on correct answers only. Show both totals on results. On disconnect show both players the 30-second reconnect window. Restore the shared match state on recovery. At timeout, cancel without XP for either player. Offer **Back to square** or **Back to friends** according to entry point.

## Decisions to check in wireframes

- Should the last lesson reopen at the last saved activity or at its introduction?
- Should repeated practice items count inside the 10 questions or follow them in a correction round?
- Should the duel question timer pause during reconnection? What happens when scores and correct-answer times both match?

For each journey, check the narrow mobile layout and desktop keyboard path. Restore focus to the control that opened a dialog. Show a way back from every empty, unavailable or interrupted state.
