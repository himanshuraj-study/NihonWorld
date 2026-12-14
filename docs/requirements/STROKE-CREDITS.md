# Hiragana stroke paths

The Hiragana diagrams use [KanjiVG](https://kanjivg.tagaini.net/) by Ulrich Apel and contributors, release [r20260714](https://github.com/KanjiVG/kanjivg/tree/r20260714/kanji). Source filenames are the five-digit Unicode code points of the kana, such as `03042.svg` for あ and `0306f.svg` for は.

The [adapted dataset](../../apps/web/src/kanaStrokes.json) retains the ordered SVG path geometry and numbered label positions and omits the remaining SVG metadata. The lesson adds its own grid, colors and playback. The adapted data and rendered stroke diagrams are available under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
