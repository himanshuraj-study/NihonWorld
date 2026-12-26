# Hiragana, Katakana and Kanji stroke paths

The Hiragana, Katakana and beginner Kanji diagrams use [KanjiVG](https://kanjivg.tagaini.net/) by Ulrich Apel and contributors, release [r20260714](https://github.com/KanjiVG/kanjivg/tree/r20260714/kanji). Source filenames are five-digit Unicode code points, such as `03042.svg` for あ, `030a2.svg` for ア and `05c71.svg` for 山.

The adapted [Hiragana data](../../apps/web/src/kanaStrokes.json), [Katakana data](../../apps/web/src/katakanaStrokes.json) and [Kanji data](../../apps/web/src/kanjiStrokes.json) retain the ordered SVG path geometry and numbered label positions and omit the remaining SVG metadata. The lesson adds its own grid, colors and playback. The adapted data and rendered stroke diagrams are available under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
