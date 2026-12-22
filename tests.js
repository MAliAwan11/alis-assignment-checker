/* Tiny test runner: report each lecture-method behavior as a pass or failure. */
const TestEngine = typeof module !== "undefined" && module.exports
  ? require("./engine.js")
  : window.Engine;
const TestSamples = typeof module !== "undefined" && module.exports
  ? require("./sample.js")
  : window.Samples;
const testResults = [];

/* Test assertion: compare JSON-compatible values and explain mismatches. */
function assertEqual(actual, expected, message) {
  const actualText = JSON.stringify(actual);
  const expectedText = JSON.stringify(expected);
  if (actualText !== expectedText) {
    throw new Error(message + " (expected " + expectedText + ", got " + actualText + ")");
  }
}

/* Test assertion: verify a numeric result within the given tolerance. */
function assertNear(actual, expected, tolerance, message) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(message + " (expected " + expected + ", got " + actual + ")");
  }
}

/* Course-method tests: keep each test focused on one stated behavior. */
const TEST_CASES = [
    ["PDF lines remove repeated headers and join hyphen wraps", function () {
      const pages = [
        ["Course Notes", "3", "An exam-", "ple is useful."],
        ["Course Notes", "4", "This is another page."],
        ["A third page starts here."]
      ];
      const result = TestEngine.joinPdfPages(pages);
      if (result.includes("Course Notes") || result.includes(" 3 ") || !result.includes("example")) {
        throw new Error("Repeated furniture or split word was not handled");
      }
    }],
    ["Clean text removes links, page markers, and repeated spaces", function () {
      assertEqual(TestEngine.cleanText("Read https://example.com Page 3  this   text."), "Read this text.",
        "cleanText should remove artifacts");
    }],
    ["Sentence heuristic handles abbreviations and decimals", function () {
      assertEqual(TestEngine.splitSentences("Dr. Smith paid 3.14 dollars. He left early! Did she?").length, 3,
        "splitSentences should return three sentences");
      assertEqual(TestEngine.splitSentences("Prof. Smith arrived. We left.").length, 2,
        "a nearby abbreviation must not hide a sentence boundary");
      assertEqual(TestEngine.splitSentences("We use etc. Ok. Next.").length, 2,
        "only the period inside the abbreviation should be ignored");
    }],
    ["Tokenization keeps contractions and hyphenated words", function () {
      assertEqual(TestEngine.tokenize("Don't use state-of-the-art tools, please."),
        ["don't", "use", "state-of-the-art", "tools", "please"], "tokenize should preserve inner punctuation");
    }],
    ["Porter measure handles the course examples", function () {
      const measures = { tree: 0, by: 0, trouble: 1, oats: 1, trees: 1, ivy: 1,
        troubles: 2, private: 2, oaten: 2, orrery: 2, relational: 4, generalization: 6 };
      Object.keys(measures).forEach(function (word) {
        assertEqual(TestEngine.measure(word), measures[word], "measure for " + word);
      });
    }],
    ["Porter stemmer matches the specified examples", function () {
      const pairs = [["caresses", "caress"], ["ponies", "poni"], ["agreed", "agre"],
        ["feed", "feed"], ["plastered", "plaster"], ["motoring", "motor"], ["hopping", "hop"],
        ["filing", "file"], ["happy", "happi"], ["generalizations", "gener"],
        ["hopefulness", "hope"], ["electricity", "electr"], ["relational", "relat"],
        ["controlling", "control"], ["sensitivity", "sensit"], ["connections", "connect"],
        ["adjustable", "adjust"], ["sing", "sing"], ["playing", "plai"],
        ["classes", "class"], ["bringing", "bring"]];
      pairs.forEach(function (pair) {
        assertEqual(TestEngine.stem(pair[0]), pair[1], "stem for " + pair[0]);
      });
    }],
    ["Stem trace records every Porter step", function () {
      const trace = TestEngine.stemWithTrace("hopping");
      assertEqual(trace.step1b, "hop", "step 1b should reduce hopping");
      assertEqual(trace.stem, "hop", "trace should include the final stem");
    }],
    ["Edit distance uses the configured substitution cost", function () {
      assertEqual(TestEngine.editDistance("intention", "execution", 2), 8, "weighted intention distance");
      assertEqual(TestEngine.editDistance("intention", "execution", 1), 5, "unit intention distance");
      assertEqual(TestEngine.editDistance("kitten", "sitting", 1), 3, "unit kitten distance");
      assertEqual(TestEngine.editDistance("kitten", "sitting", 2), 5, "weighted kitten distance");
      assertEqual(TestEngine.editDistance("cat", "cut", 2), 2, "weighted cat distance");
    }],
    ["Edit alignment preserves matching endpoints and reports the cost", function () {
      const edits = TestEngine.editAlignment("cat", "cut", 2);
      const total = edits.reduce(function (sum, edit) {
        return sum + (edit.op === "match" ? 0 : edit.op === "sub" ? 2 : 1);
      }, 0);
      assertEqual(total, 2, "alignment total cost");
      assertEqual(edits[0].op, "match", "first character should match");
      assertEqual(edits[2].op, "match", "last character should match");
      if (!TestEngine.editDistanceTable("cat", "cut", 2).includes("2")) {
        throw new Error("formatted edit table should include its computed cells");
      }
    }],
    ["Word overlap is Jaccard over distinct words", function () {
      assertNear(TestEngine.wordOverlap(["the", "cat", "sat"], ["the", "dog", "sat"]),
        0.5, 0.000001, "word overlap");
      assertEqual(TestEngine.wordOverlap([], []), 0, "empty word sets");
    }],
    ["N-gram overlap returns ordered shared grams", function () {
      const result = TestEngine.ngramOverlap(["a", "b", "c", "d"], ["a", "b", "c", "e"], 3);
      assertNear(result.score, 1 / 3, 0.000001, "trigram overlap");
      assertEqual(result.shared, [["a", "b", "c"]], "shared grams");
      assertEqual(TestEngine.ngrams(["short", "text"], 3), [["short", "text"]],
        "short inputs use their own length");
    }],
    ["Sentence edit score is symmetric for identical and unrelated documents", function () {
      assertEqual(TestEngine.sentenceEditScore(["The cat sat."], ["The cat sat."]), 1,
        "identical sentence score");
      assertEqual(TestEngine.sentenceEditScore(["The cat sat."], ["Dogs run fast."]), 0,
        "unrelated sentence score");
      assertNear(TestEngine.sentenceEditScore(["A cat runs."], ["A cat runs.", "A bird flies."]),
        TestEngine.sentenceEditScore(["A cat runs.", "A bird flies."], ["A cat runs."]),
        0.000001, "direction-independent score");
    }],
    ["Sentence-level IDF and raw-count vectors match the examples", function () {
      const idf = TestEngine.buildIdf([["the", "cat", "sat"], ["the", "dog", "sat"],
        ["the", "cat", "ran"]]);
      assertNear(idf.the, 0, 0.001, "idf(the)");
      assertNear(idf.cat, 0.176, 0.001, "idf(cat)");
      assertNear(idf.sat, 0.176, 0.001, "idf(sat)");
      assertNear(idf.dog, 0.477, 0.001, "idf(dog)");
      const vector = TestEngine.docVector(["the", "cat", "sat"], idf);
      assertNear(vector.the, 0, 0.001, "vector(the)");
      assertNear(vector.cat, 0.176, 0.001, "vector(cat)");
      assertNear(vector.sat, 0.176, 0.001, "vector(sat)");
    }],
    ["Cosine similarity handles shared, absent, and identical vector terms", function () {
      assertNear(TestEngine.cosine({ x: 1, y: 2 }, { x: 2, y: 1, z: 1 }),
        0.730, 0.001, "cosine example");
      assertEqual(TestEngine.cosine({ x: 1 }, { y: 2 }), 0, "disjoint vectors");
      assertNear(TestEngine.cosine({ x: 1, y: 2 }, { x: 1, y: 2 }), 1, 0.001, "self cosine");
      assertEqual(TestEngine.cosine({}, { x: 1 }), 0, "empty vector");
    }],
    ["TF-IDF helpers rank shared words and measure common vocabulary", function () {
      const idf = TestEngine.buildIdf([["rare", "common"], ["common"]]);
      assertNear(TestEngine.tfidfCosine(["rare"], ["rare"], idf), 1, 0.001, "identical TF-IDF vectors");
      assertEqual(TestEngine.topSharedTerms(["rare", "common"], ["rare", "common"], idf, 1)[0].term,
        "rare", "highest-weight shared term");
      assertNear(TestEngine.commonVocabularyRatio(["rare", "common"], ["rare", "common"], idf, 0.1),
        0.5, 0.001, "low-IDF shared word ratio");
    }],
    ["Combined exact-document score is flagged High with strong highlights", function () {
      const doc = TestEngine.prepareDocument("Same", "The curious student reads a careful article. " +
        "They compare examples and explain each result. Their notes describe the main idea clearly.");
      const idf = TestEngine.buildIdf(doc.tokensBySentence);
      const result = TestEngine.comparePair(doc, doc, idf);
      assertNear(result.scores.combined, 1, 0.001, "exact self score");
      assertEqual(result.flagged, true, "exact self should be flagged for review");
      assertEqual(result.risk, "High", "exact self risk level");
      assertEqual(result.matches.length, 3, "all matching sentences retained");
      assertEqual(TestEngine.highlightMap(result).a[0], "strong", "first sentence highlight");
      if (!TestEngine.explain(result, doc, doc).some(function (reason) {
        return reason.kind === "sentence" && reason.text.includes("identical");
      })) throw new Error("identical sentence reason missing");
    }],
    ["Unrelated words produce a zero score and no flag", function () {
      const docA = TestEngine.prepareDocument("A", "amber birch cedar");
      const docB = TestEngine.prepareDocument("B", "distant meadow quartz");
      const idf = TestEngine.buildIdf(docA.tokensBySentence.concat(docB.tokensBySentence));
      const result = TestEngine.comparePair(docA, docB, idf);
      assertEqual(result.scores.combined, 0, "unrelated combined score");
      assertEqual(result.flagged, false, "unrelated documents should not flag");
      assertEqual(result.risk, "Low", "unrelated risk level");
    }],
    ["One changed word is explained from the sentence alignment", function () {
      const docA = TestEngine.prepareDocument("North", "The blue birds often travel north.");
      const docB = TestEngine.prepareDocument("South", "The blue birds often travel south.");
      const idf = TestEngine.buildIdf(docA.tokensBySentence.concat(docB.tokensBySentence));
      const result = TestEngine.comparePair(docA, docB, idf);
      const sentenceReason = TestEngine.explain(result, docA, docB).find(function (reason) {
        return reason.kind === "sentence";
      });
      if (!sentenceReason || !sentenceReason.text.includes("north to south") ||
          !sentenceReason.text.includes("1 word edits")) {
        throw new Error("sentence explanation should identify the changed words");
      }
    }],
    ["Combined scoring and all-pairs ranking are symmetric and complete", function () {
      const files = [
        { name: "One", text: "Birds travel over green forests. They find food near rivers. Their wings help them fly." },
        { name: "Two", text: "Birds fly over green forests. They find seeds near rivers. Their feathers are bright." },
        { name: "Three", text: "Music changes the mood of a film. A melody can make a scene memorable. Rhythm supports the story." },
        { name: "Four", text: "Farmers prepare soil before planting. Crops need water and sunlight. Harvest arrives in autumn." }
      ];
      const forward = TestEngine.compareDocuments(files);
      const docs = files.map(function (file) { return TestEngine.prepareDocument(file.name, file.text); });
      const allSentences = [];
      docs.forEach(function (doc) { allSentences.push.apply(allSentences, doc.tokensBySentence); });
      const idf = TestEngine.buildIdf(allSentences);
      const scoreForward = TestEngine.comparePair(docs[0], docs[1], idf).scores.combined;
      const scoreReverse = TestEngine.comparePair(docs[1], docs[0], idf).scores.combined;
      assertEqual(forward.pairs.length, 6, "four documents should create six pairs");
      assertNear(scoreForward, scoreReverse, 0.001,
        "pair score should not depend on argument order");
      for (let i = 1; i < forward.pairs.length; i += 1) {
        if (forward.pairs[i - 1].scores.combined < forward.pairs[i].scores.combined) {
          throw new Error("pairs are not sorted from highest score");
        }
      }
    }],
    ["Common vocabulary produces a human-review warning", function () {
      const docA = TestEngine.prepareDocument("A", "The student learns about the topic today.");
      const docB = TestEngine.prepareDocument("B", "The student learns about the topic tomorrow.");
      const idf = TestEngine.buildIdf(docA.tokensBySentence.concat(docB.tokensBySentence));
      const result = TestEngine.comparePair(docA, docB, idf);
      const reasons = TestEngine.explain(result, docA, docB);
      if (!reasons.some(function (reason) {
        return reason.kind === "warning" && reason.text.includes("honest match");
      })) throw new Error("common vocabulary caution missing");
    }],
    ["Evaluation precision, recall, and F1 use safe formulas", function () {
      const metrics = TestSamples.precisionRecallF1(8, 2, 2);
      assertNear(metrics.precision, 0.8, 0.000001, "precision");
      assertNear(metrics.recall, 0.8, 0.000001, "recall");
      assertNear(metrics.f1, 0.8, 0.000001, "F1");
      assertEqual(TestSamples.precisionRecallF1(0, 0, 0),
        { precision: 0, recall: 0, f1: 0 }, "zero denominator metrics");
    }],
    ["Engine exposes the evaluation entry point requested by the page", function () {
      assertEqual(typeof TestEngine.runEvaluation, "function", "Engine.runEvaluation");
    }],
    ["Sample data contains sixteen topics and 80 to 120 words per paragraph", function () {
      const paragraphs = TestSamples.SAMPLE_PARAGRAPHS;
      const topics = new Set(paragraphs.map(function (item) { return item.topic; }));
      assertEqual(paragraphs.length, 32, "two authors across sixteen topics");
      assertEqual(topics.size, 16, "topic count");
      paragraphs.forEach(function (item) {
        const words = item.text.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || [];
        if (words.length < 80 || words.length > 120) {
          throw new Error(item.topic + " " + item.author + " has " + words.length + " words");
        }
      });
      if (Object.keys(TestSamples.SYNONYMS).length < 60) throw new Error("fewer than sixty synonym entries");
    }],
    ["Stratified split keeps all levels in both partitions near seventy-thirty", function () {
      const pairs = TestSamples.makeTestSet();
      const split = TestSamples.splitPairs(pairs, 42);
      const levels = new Set(pairs.map(function (pair) { return pair.level; }));
      const devLevels = new Set(split.development.map(function (pair) { return pair.level; }));
      const testLevels = new Set(split.test.map(function (pair) { return pair.level; }));
      levels.forEach(function (level) {
        if (!devLevels.has(level) || !testLevels.has(level)) throw new Error(level + " missing from a split");
      });
      assertNear(split.development.length / pairs.length, 0.7, 0.02, "development fraction");
      assertNear(split.development.length + split.test.length, pairs.length, 0, "split total");
    }],
    ["Threshold tuning finds a perfect result on separable scores", function () {
      const rows = [
        { label: 1, level: "light", scores: { overlap: 0.9, ngram: 0.9, tfidf: 0.9, edit: 0.9 } },
        { label: 1, level: "heavy", scores: { overlap: 0.8, ngram: 0.8, tfidf: 0.8, edit: 0.8 } },
        { label: 0, level: "honest", scores: { overlap: 0.2, ngram: 0.2, tfidf: 0.2, edit: 0.2 } },
        { label: 0, level: "unrelated", scores: { overlap: 0.1, ngram: 0.1, tfidf: 0.1, edit: 0.1 } }
      ];
      const result = TestSamples.tune(rows);
      assertEqual(result.f1, 1, "combined development F1");
      const summary = TestSamples.report(rows, result).summary;
      if (!summary.includes("shared by")) throw new Error("evaluation summary should report tied methods");
    }],
    ["Sample disguise generation is repeatable and exact copies score one", function () {
      const first = TestSamples.makeTestSet();
      const second = TestSamples.makeTestSet();
      assertEqual(JSON.stringify(first), JSON.stringify(second), "seeded pair generation");
      const exact = first.find(function (pair) { return pair.level === "exact"; });
      const scored = TestSamples.scorePairTable([exact], "plain");
      assertEqual(scored[0].scores.combined, 1, "exact disguise combined score");
    }]
];

/* Test runner: collect readable results for Node or a future browser test page. */
function runTests() {
  testResults.length = 0;
  TEST_CASES.forEach(function (test) {
    try {
      test[1]();
      testResults.push({ name: test[0], passed: true });
    } catch (error) {
      testResults.push({ name: test[0], passed: false, error: error.message });
    }
  });
  const passed = testResults.filter(function (result) { return result.passed; }).length;
  if (typeof document !== "undefined") {
    const list = document.getElementById("test-results");
    const total = document.getElementById("test-total");
    if (list) {
      list.textContent = "";
      testResults.forEach(function (result) {
        const line = document.createElement("div");
        line.textContent = (result.passed ? "PASS: " : "FAIL: ") + result.name +
          (result.error ? " — " + result.error : "");
        line.style.color = result.passed ? "green" : "red";
        list.appendChild(line);
      });
    }
    if (total) total.textContent = "Tests: " + passed + "/" + testResults.length + " passed";
  }
  if (typeof module !== "undefined" && module.exports) {
    testResults.forEach(function (result) {
      console.log((result.passed ? "PASS " : "FAIL ") + result.name +
        (result.error ? ": " + result.error : ""));
    });
    console.log("Tests: " + passed + "/" + testResults.length + " passed");
    if (passed !== testResults.length) process.exitCode = 1;
  }
  return { passed: passed, total: testResults.length, results: testResults.slice() };
}

if (typeof module !== "undefined" && module.exports) runTests();
else if (typeof window !== "undefined") window.runCheckerTests = runTests;