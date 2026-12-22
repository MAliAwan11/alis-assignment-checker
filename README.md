# Ali's Assignment Checker

Ali's Assignment Checker is a local, explainable comparison tool for student PDF assignments. It ranks each document pair, shows matching passages and plain-language reasons, and flags results for a teacher to review. A flag is only a reason to inspect the passages; it is not proof of plagiarism.

## Use the page

1. Open `index.html` by double-clicking it. No server, installation, or network connection is needed.
2. Attach at least two PDF files, or drop them into the upload area.
3. Press **Check assignments** and open the **Results** tab to inspect ranked pairs, scores, matched sentences, and reasons.
4. Optionally press **Run evaluation** to see how the methods perform on the built-in synthetic examples.

The page reads selectable PDF text in your browser and keeps the documents and results in memory only for that visit. It does not save uploaded content.

## PDF.js files

The local PDF reader files are `vendor/pdf.min.js` and `vendor/pdf.worker.min.js` from Mozilla PDF.js version 3.11.174. Download the `pdfjs-dist` 3.11.174 release from the [official PDF.js release](https://github.com/mozilla/pdf.js/releases/tag/v3.11.174), then copy `build/pdf.min.js` and `build/pdf.worker.min.js` into `vendor/`. PDF.js is used only to extract text; all comparison methods are implemented in `engine.js`.

## Tests and evaluation

Open `tests.html` in a browser to see each test's pass/fail result. If Node.js is available, run the same suite with `node tests.js`. Run the local-source restrictions scan with `node check_rules.js`.

The **Evaluation** button creates deterministic disguised copies from the built-in paragraphs, tunes thresholds and weights on a development split, and reports precision, recall, and F1 on held-out examples. Its scores describe this small synthetic test set, not expected real-world accuracy. When evaluation has been run, its best combined settings are used for later assignment checks during that page visit.

## Limitations

- The checker compares surface words; it does not detect translated or idea-level copying.
- Scanned PDFs without selectable text cannot be analyzed.
- Two-column and table-heavy PDFs may be extracted in a jumbled reading order.
- Honest answers on the same topic can share vocabulary and look similar.
- The built-in evaluation set is small and cannot establish how well the tool works on real assignments.
- Every flag requires human review; the tool never makes an accusation.

## Lecture topics

| Lecture topic | File and function | What it does in one line |
| --- | --- | --- |
| Regular expressions | `engine.js`: `cleanText`, `tokenize` | Remove common text artifacts and keep word forms such as contractions and decimals. |
| Sentence boundary heuristic | `engine.js`: `splitSentences` | Split at likely sentence endings while protecting abbreviations, initials, and decimals. |
| Normalization | `engine.js`: `normalize`, `prepareDocument` | Prepare a consistent document and optionally apply stemming to its tokens. |
| Stemming and Porter measure m | `engine.js`: `stem`, `stemWithTrace`, `measure` | Reduce suffixes using the Porter steps and count vowel-consonant transitions. |
| Minimum edit distance and backtrace | `engine.js`: `editDistance`, `editAlignment`, `sentenceMatches` | Count word changes and recover the edits that explain a close sentence match. |
| Jaccard similarity | `engine.js`: `wordOverlap` | Compare the sets of distinct words in two assignments. |
| Word n-grams | `engine.js`: `ngrams`, `ngramOverlap` | Compare adjacent word sequences and retain shared phrases. |
| TF-IDF | `engine.js`: `buildIdf`, `docVector`, `topSharedTerms` | Weight words by how informative they are across sentence-sized documents. |
| Cosine similarity | `engine.js`: `cosine`, `tfidfCosine` | Compare the direction of two TF-IDF vectors. |
| Precision, recall, and F1 | `sample.js`: `precisionRecallF1`, `tune`, `report` | Measure predictions, tune settings, and report overall and per-level recall. |

## Files

- `index.html` — the single-page interface with embedded CSS and JavaScript
- `engine.js` — hand-written NLP and comparison methods
- `sample.js` — original sample paragraphs, synonyms, and evaluation helpers
- `tests.html` and `tests.js` — browser and Node test runners
- `check_rules.js` — scans app sources for prohibited browser APIs and external dependencies
- `vendor/pdf.min.js` and `vendor/pdf.worker.min.js` — local PDF.js 3.11.174 text extraction files
- `VIVA.md` — likely viva questions and concise answers
- `.github/copilot-instructions.md` — project implementation rules
