# Viva questions and answers

1. **Why do you treat sentences as documents when calculating IDF?**  
   With only two assignments, a shared word would have IDF zero. `engine.js` function `buildIdf` counts sentences instead, so shared terms can still receive useful weights.

2. **What does Porter measure `m` mean?**  
   `engine.js` function `measure` counts vowel-to-consonant transitions in the pattern `(VC)^m`. Porter uses it to decide whether a suffix is removable.

3. **Why is the edit-distance table filled from the top-left?**  
   In `engine.js`, `buildEditTable` starts with the empty-prefix costs in the first row and column. Each later cell depends on the already computed prefixes above, to the left, and diagonally.

4. **How does the tool explain a close sentence match?**  
   `engine.js` functions `sentenceMatches`, `editAlignment`, and `explain` find a likely counterpart, recover changed words, and write a short reason.

5. **Why do you report recall by disguise level but not precision by level?**  
   In `sample.js`, each disguise level contains positive copy pairs, while the negatives are labeled honest or unrelated. Without negatives inside each disguise group, per-level precision would not be meaningful.

6. **What are the four comparison methods?**  
   `engine.js` functions `wordOverlap`, `ngramOverlap`, `tfidfCosine`, and `sentenceEditScore` compare distinct words, adjacent phrases, weighted terms, and sentence edits.

7. **Why does the checker show matched sentences instead of only one score?**  
   `engine.js` functions `sentenceMatches` and `highlightMap` keep passage-level evidence visible, so a teacher can inspect what contributed to a result.

8. **How does stemming differ from lemmatization here?**  
   `engine.js` function `stem` applies Porter suffix rules mechanically. It does not consult a dictionary or decide a word's grammatical lemma.

9. **How do you avoid splitting at abbreviations and decimal points?**  
   `engine.js` functions `splitSentences` and `isAbbreviationPeriod` use a short abbreviation list and checks for numbers and single capital initials.

10. **Why are there no embeddings or machine-learning models?**  
    `engine.js` implements the course methods directly—regular expressions, Jaccard, n-grams, edit distance, TF-IDF, and cosine—so the calculations remain inspectable and explainable.

11. **How is the evaluation repeatable?**  
    `sample.js` functions `seededRandom`, `makeTestSet`, and `splitPairs` use a fixed seed to generate the same variants and data split each time.

12. **Why tune settings on development data and report on a separate test split?**  
    `sample.js` functions `tune` and `runEvaluation` choose settings on development pairs, then `report` measures those choices on held-out pairs to reduce tuning bias.

13. **What do precision, recall, and F1 tell you?**  
    `sample.js` function `precisionRecallF1` measures the share of predicted positives that are correct, the share of actual positives found, and their balanced harmonic mean.

14. **What are the main limitations of the checker?**  
    `README.md` lists them: it compares surface words, cannot read scanned PDFs or translated/idea-level copying, may misorder columns and tables, and can find honest same-topic work similar.

15. **Why does the system not accuse anyone?**  
    `index.html` presents scores and passages for human review, and its footer says the checker is not proof of plagiarism. Similarity is evidence to inspect, not a conclusion about intent or misconduct.