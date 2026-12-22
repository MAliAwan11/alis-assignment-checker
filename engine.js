/* Regular expressions and sentence-boundary heuristics used by the checker. */
const ABBREVIATIONS = ["Dr.", "Mr.", "Mrs.", "Prof.", "e.g.", "i.e.", "etc.", "vs.", "Fig."];

/* Text normalization: remove page artifacts and collapse repeated marks and whitespace. */
function cleanText(text) {
  let clean = String(text);
  clean = clean.replace(/https?:\/\/\S+|www\.\S+/gi, " ");
  clean = clean.replace(/\bPage\s+\d+\b/gi, " ");
  clean = clean.replace(/!{2,}/g, "!");
  clean = clean.replace(/\.{2,}/g, ".");
  clean = clean.replace(/\r\n?/g, "\n");
  clean = clean.replace(/[ \t]+/g, " ");
  clean = clean.replace(/ *\n */g, "\n");
  clean = clean.replace(/\n{3,}/g, "\n\n");
  return clean.trim();
}

/* Sentence-boundary heuristic: avoid decimal, abbreviation, and initial periods. */
function isAbbreviationPeriod(text, index) {
  let start = index;
  let end = index + 1;
  while (start > 0 && /[A-Za-z.]/.test(text[start - 1])) start -= 1;
  while (end < text.length && /[A-Za-z.]/.test(text[end])) end += 1;
  const token = text.slice(start, end).toLowerCase();
  return ABBREVIATIONS.some(function (abbreviation) {
    return abbreviation.toLowerCase() === token;
  });
}

/* Sentence-boundary heuristic: split only before a capital letter or digit. */
function splitSentences(text) {
  const source = String(text).trim();
  const sentences = [];
  let start = 0;
  for (let i = 0; i < source.length; i += 1) {
    const mark = source[i];
    if (mark !== "." && mark !== "?" && mark !== "!") continue;
    if (mark === "." && isAbbreviationPeriod(source, i)) continue;
    if (mark === "." && /\d/.test(source[i - 1] || "") && /\d/.test(source[i + 1] || "")) continue;
    if (mark === "." && /[A-Z]/.test(source[i - 1] || "") && /\s/.test(source[i - 2] || " ")) continue;
    let after = i + 1;
    while (/[.!?]/.test(source[after] || "")) after += 1;
    if (!/\s/.test(source[after] || "")) continue;
    while (/\s/.test(source[after] || "")) after += 1;
    if (!/[A-Z0-9]/.test(source[after] || "")) continue;
    const sentence = source.slice(start, i + 1).trim();
    if (sentence) sentences.push(sentence);
    start = after;
    i = after - 1;
  }
  const last = source.slice(start).trim();
  if (last) sentences.push(last);
  return sentences;
}

/* Regular-expression tokenization: preserve contractions, compounds, and decimals. */
function tokenize(sentence) {
  const lower = String(sentence).toLowerCase();
  return lower.match(/\d+\.\d+|[a-z0-9]+(?:['’-][a-z0-9]+)*/g) || [];
}

/* Porter stemming hook: plain mode preserves tokens; stem mode uses stem(). */
function normalize(tokens, mode) {
  if (mode === "stem") return tokens.map(function (token) { return stem(token); });
  return tokens.slice();
}

/* Document preparation: keep each valid sentence aligned with its token list. */
function prepareDocument(name, text, mode) {
  const raw = String(text);
  const clean = cleanText(raw);
  const sentences = [];
  const tokensBySentence = [];
  splitSentences(clean).forEach(function (sentence) {
    const tokens = normalize(tokenize(sentence), mode || "plain");
    if (tokens.length > 0) {
      sentences.push(sentence);
      tokensBySentence.push(tokens);
    }
  });
  const tokens = [];
  tokensBySentence.forEach(function (sentenceTokens) {
    sentenceTokens.forEach(function (token) { tokens.push(token); });
  });
  return { name: String(name), raw: raw, clean: clean, sentences: sentences,
    tokensBySentence: tokensBySentence, tokens: tokens };
}

/* PDF text normalization: identify sentence-ended lines that likely end paragraphs. */
function endsParagraph(lines, index) {
  const current = lines[index];
  if (!/[.!?]$/.test(current)) return false;
  const neighbors = [];
  if (index > 0) neighbors.push(lines[index - 1].length);
  if (index + 1 < lines.length) neighbors.push(lines[index + 1].length);
  if (neighbors.length === 0) return false;
  const average = neighbors.reduce(function (sum, length) { return sum + length; }, 0) / neighbors.length;
  return current.length < average * 0.65;
}

/* PDF layout heuristic: normalize lines, remove repeated furniture, and rejoin wraps. */
function joinPdfPages(pages) {
  const normalized = pages.map(function (page) {
    return page.map(function (line) { return String(line).normalize("NFKC").trim(); });
  });
  const counts = Object.create(null);
  normalized.forEach(function (page) {
    const seen = new Set();
    page.forEach(function (line) { if (line) seen.add(line); });
    seen.forEach(function (line) { counts[line] = (counts[line] || 0) + 1; });
  });
  const threshold = Math.ceil(pages.length / 2);
  let lines = normalized.reduce(function (all, page) { return all.concat(page); }, []);
  lines = lines.filter(function (line) {
    return line && !/^\d+$/.test(line) &&
      !(pages.length >= 3 && counts[line] >= threshold);
  });
  const output = [];
  for (let i = 0; i < lines.length; i += 1) {
    let line = lines[i];
    while (line.endsWith("-") && i + 1 < lines.length && /^[a-z]/.test(lines[i + 1])) {
      line = line.slice(0, -1) + lines[i + 1];
      i += 1;
    }
    if (output.length === 0) output.push(line);
    else if (endsParagraph(lines, i - 1)) output.push("\n\n" + line);
    else output.push(" " + line);
  }
  return output.join("");
}

/* Porter stemmer: classify vowels, with y depending on the preceding letter. */
function isConsonant(word, index) {
  const letter = word[index];
  if (!letter) return false;
  if ("aeiou".includes(letter)) return false;
  if (letter === "y") return index === 0 || !isConsonant(word, index - 1);
  return true;
}

/* Porter measure: count vowel-to-consonant transitions in the word. */
function measure(word) {
  let count = 0;
  for (let i = 1; i < word.length; i += 1) {
    if (!isConsonant(word, i - 1) && isConsonant(word, i)) count += 1;
  }
  return count;
}

/* Porter stem condition: check whether any letter in the stem is a vowel. */
function hasVowel(word) {
  for (let i = 0; i < word.length; i += 1) {
    if (!isConsonant(word, i)) return true;
  }
  return false;
}

/* Porter stem condition: identify a final repeated consonant. */
function endsDoubleConsonant(word) {
  const last = word.length - 1;
  return last > 0 && word[last] === word[last - 1] &&
    isConsonant(word, last) && isConsonant(word, last - 1);
}

/* Porter stem condition: identify consonant-vowel-consonant endings except w, x, y. */
function endsCvc(word) {
  const last = word.length - 1;
  if (last < 2 || !isConsonant(word, last) || isConsonant(word, last - 1) ||
      !isConsonant(word, last - 2)) return false;
  return !"wxy".includes(word[last]);
}

/* Porter Step 1a: reduce plural endings using the longest matching suffix. */
function porterStep1a(word) {
  if (word.endsWith("sses")) return word.slice(0, -2);
  if (word.endsWith("ies")) return word.slice(0, -2);
  if (word.endsWith("ss")) return word;
  if (word.endsWith("s")) return word.slice(0, -1);
  return word;
}

/* Porter Step 1b: remove past and progressive endings, then apply cleanup rules. */
function porterStep1b(word) {
  if (word.endsWith("eed")) {
    const stem = word.slice(0, -3);
    return measure(stem) > 0 ? stem + "ee" : word;
  }
  let stem = word;
  if (word.endsWith("ed") && hasVowel(word.slice(0, -2))) stem = word.slice(0, -2);
  else if (word.endsWith("ing") && hasVowel(word.slice(0, -3))) stem = word.slice(0, -3);
  else return word;
  if (/(at|bl|iz)$/.test(stem)) return stem + "e";
  if (endsDoubleConsonant(stem) && !"lsz".includes(stem[stem.length - 1])) return stem.slice(0, -1);
  if (measure(stem) === 1 && endsCvc(stem)) return stem + "e";
  return stem;
}

/* Porter Step 1c: change terminal y to i when the remaining stem has a vowel. */
function porterStep1c(word) {
  const stem = word.slice(0, -1);
  return word.endsWith("y") && hasVowel(stem) ? stem + "i" : word;
}

/* Porter suffix replacement: apply only the first longest suffix with enough measure. */
function replaceMeasuredSuffix(word, rules, minimumMeasure) {
  for (let i = 0; i < rules.length; i += 1) {
    const suffix = rules[i][0];
    if (word.endsWith(suffix)) {
      const stem = word.slice(0, -suffix.length);
      return measure(stem) > minimumMeasure ? stem + rules[i][1] : word;
    }
  }
  return word;
}

/* Porter Step 2: replace derivational suffixes when the stem has positive measure. */
function porterStep2(word) {
  const rules = [["ization", "ize"], ["ational", "ate"], ["iveness", "ive"],
    ["fulness", "ful"], ["ousness", "ous"], ["biliti", "ble"], ["tional", "tion"],
    ["enci", "ence"], ["anci", "ance"], ["izer", "ize"], ["abli", "able"],
    ["alli", "al"], ["entli", "ent"], ["ousli", "ous"], ["ation", "ate"],
    ["ator", "ate"], ["alism", "al"], ["aliti", "al"], ["iviti", "ive"], ["eli", "e"]];
  return replaceMeasuredSuffix(word, rules, 0);
}

/* Porter Step 3: simplify secondary derivational endings at positive measure. */
function porterStep3(word) {
  const rules = [["icate", "ic"], ["ative", ""], ["alize", "al"], ["iciti", "ic"],
    ["ical", "ic"], ["ful", ""], ["ness", ""]];
  return replaceMeasuredSuffix(word, rules, 0);
}

/* Porter Step 4: remove one longest ending only when the remaining measure exceeds one. */
function porterStep4(word) {
  const suffixes = ["ement", "ance", "ence", "able", "ible", "ment", "izer", "enci",
    "anci", "ator", "ant", "ent", "ion", "al", "er", "ic", "ou", "ism", "ate",
    "iti", "ous", "ive", "ize"];
  for (let i = 0; i < suffixes.length; i += 1) {
    const suffix = suffixes[i];
    if (!word.endsWith(suffix)) continue;
    const stem = word.slice(0, -suffix.length);
    if (suffix === "ion" && !/[st]$/.test(stem)) return word;
    return measure(stem) > 1 ? stem : word;
  }
  return word;
}

/* Porter Step 5a: remove final e by the measure and CVC conditions. */
function porterStep5a(word) {
  if (!word.endsWith("e")) return word;
  const stem = word.slice(0, -1);
  const stemMeasure = measure(stem);
  return stemMeasure > 1 || (stemMeasure === 1 && !endsCvc(stem)) ? stem : word;
}

/* Porter Step 5b: remove one l from a measured final double l. */
function porterStep5b(word) {
  return word.endsWith("ll") && measure(word) > 1 ? word.slice(0, -1) : word;
}

/* Porter stem trace: expose the result after each ordered algorithm step. */
function stemWithTrace(word) {
  const original = String(word).toLowerCase();
  const trace = { original: original };
  let current = original;
  if (current.length < 3) {
    trace.stem = current;
    return trace;
  }
  current = porterStep1a(current); trace.step1a = current;
  current = porterStep1b(current); trace.step1b = current;
  current = porterStep1c(current); trace.step1c = current;
  current = porterStep2(current); trace.step2 = current;
  current = porterStep3(current); trace.step3 = current;
  current = porterStep4(current); trace.step4 = current;
  current = porterStep5a(current); trace.step5a = current;
  current = porterStep5b(current); trace.step5b = current;
  trace.stem = current;
  return trace;
}

/* Porter stemming: return the final output of the 1980 suffix-reduction steps. */
function stem(word) {
  return stemWithTrace(word).stem;
}

/* Jaccard similarity: compare sets of distinct words and return zero when empty. */
function wordOverlap(a, b) {
  const setA = new Set(a);
  const setB = new Set(b);
  const union = new Set(Array.from(setA).concat(Array.from(setB)));
  if (union.size === 0) return 0;
  let shared = 0;
  setA.forEach(function (word) { if (setB.has(word)) shared += 1; });
  return shared / union.size;
}

/* N-gram construction: use the whole input as one gram when shorter than n. */
function ngrams(tokens, n) {
  const size = n === undefined ? 3 : n;
  if (tokens.length === 0) return [];
  const width = Math.min(size, tokens.length);
  const output = [];
  for (let i = 0; i <= tokens.length - width; i += 1) {
    output.push(tokens.slice(i, i + width));
  }
  return output;
}

/* N-gram Jaccard: return the overlap score and unique shared grams in A order. */
function ngramOverlap(a, b, n) {
  const gramsA = ngrams(a, n);
  const gramsB = ngrams(b, n);
  const keysA = new Set(gramsA.map(function (gram) { return JSON.stringify(gram); }));
  const keysB = new Set(gramsB.map(function (gram) { return JSON.stringify(gram); }));
  const union = new Set(Array.from(keysA).concat(Array.from(keysB)));
  const shared = [];
  const seen = new Set();
  gramsA.forEach(function (gram) {
    const key = JSON.stringify(gram);
    if (keysB.has(key) && !seen.has(key)) {
      shared.push(gram);
      seen.add(key);
    }
  });
  return { score: union.size === 0 ? 0 : shared.length / union.size, shared: shared };
}

/* Edit distance table: fill a dynamic-programming matrix for any indexed sequences. */
function buildEditTable(a, b, subCost) {
  const left = typeof a === "string" ? Array.from(a) : a;
  const right = typeof b === "string" ? Array.from(b) : b;
  const cost = subCost === undefined ? 1 : subCost;
  const table = Array.from({ length: left.length + 1 }, function () {
    return Array(right.length + 1).fill(0);
  });
  for (let i = 0; i <= left.length; i += 1) table[i][0] = i;
  for (let j = 0; j <= right.length; j += 1) table[0][j] = j;
  for (let i = 1; i <= left.length; i += 1) {
    for (let j = 1; j <= right.length; j += 1) {
      const replace = table[i - 1][j - 1] + (left[i - 1] === right[j - 1] ? 0 : cost);
      table[i][j] = Math.min(table[i - 1][j] + 1, table[i][j - 1] + 1, replace);
    }
  }
  return { left: left, right: right, table: table };
}

/* Minimum edit distance: return the last cell of the dynamic-programming table. */
function editDistance(a, b, subCost) {
  const result = buildEditTable(a, b, subCost);
  return result.table[result.left.length][result.right.length];
}

/* Edit alignment: backtrace the minimum-cost table into word-level operations. */
function editAlignment(a, b, subCost) {
  const result = buildEditTable(a, b, subCost);
  const left = result.left;
  const right = result.right;
  const table = result.table;
  const cost = subCost === undefined ? 1 : subCost;
  const edits = [];
  let i = left.length;
  let j = right.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && left[i - 1] === right[j - 1] &&
        table[i][j] === table[i - 1][j - 1]) {
      edits.push({ op: "match", from: left[i - 1], to: right[j - 1] });
      i -= 1; j -= 1;
    } else if (i > 0 && j > 0 &&
        table[i][j] === table[i - 1][j - 1] + cost) {
      edits.push({ op: "sub", from: left[i - 1], to: right[j - 1] });
      i -= 1; j -= 1;
    } else if (i > 0 && table[i][j] === table[i - 1][j] + 1) {
      edits.push({ op: "del", from: left[i - 1], to: null });
      i -= 1;
    } else {
      edits.push({ op: "ins", from: null, to: right[j - 1] });
      j -= 1;
    }
  }
  return edits.reverse();
}

/* Edit-table display: format labels and dynamic-programming values as readable text. */
function editDistanceTable(a, b, subCost) {
  const result = buildEditTable(a, b, subCost);
  const header = [" ", "∅"].concat(result.right).join("\t");
  const rows = [header];
  for (let i = 0; i < result.table.length; i += 1) {
    const label = i === 0 ? "∅" : result.left[i - 1];
    rows.push([label].concat(result.table[i]).join("\t"));
  }
  return rows.join("\n");
}

/* Sentence token view: accept either already-tokenized sentences or sentence text. */
function sentenceTokens(sentence) {
  return Array.isArray(sentence) ? sentence : tokenize(sentence);
}

/* Sentence matching: find each A sentence's best eligible B match and alignment. */
function sentenceMatches(aSentences, bSentences) {
  return aSentences.map(function (sentenceA, aIndex) {
    const tokensA = sentenceTokens(sentenceA);
    let best = { aIndex: aIndex, bIndex: -1, similarity: 0, edits: [] };
    bSentences.forEach(function (sentenceB, bIndex) {
      const tokensB = sentenceTokens(sentenceB);
      if (wordOverlap(tokensA, tokensB) < 0.2) return;
      const distance = editDistance(tokensA, tokensB, 1);
      const length = Math.max(tokensA.length, tokensB.length);
      const similarity = length === 0 ? 1 : 1 - distance / length;
      if (similarity > best.similarity) {
        best = { aIndex: aIndex, bIndex: bIndex, similarity: similarity,
          edits: editAlignment(tokensA, tokensB, 1) };
      }
    });
    return best;
  });
}

/* Symmetric sentence score: average each direction's mean best-match similarity. */
function sentenceEditScore(aSentences, bSentences) {
  function average(matches) {
    if (matches.length === 0) return 0;
    return matches.reduce(function (sum, match) { return sum + match.similarity; }, 0) / matches.length;
  }
  return (average(sentenceMatches(aSentences, bSentences)) +
    average(sentenceMatches(bSentences, aSentences))) / 2;
}

/* TF-IDF document frequency: count each sentence as one document for IDF. */
function buildIdf(sentenceTokenArrays) {
  const documentFrequency = Object.create(null);
  sentenceTokenArrays.forEach(function (tokens) {
    new Set(tokens).forEach(function (word) {
      documentFrequency[word] = (documentFrequency[word] || 0) + 1;
    });
  });
  const count = sentenceTokenArrays.length;
  const idf = Object.create(null);
  Object.keys(documentFrequency).forEach(function (word) {
    idf[word] = Math.log10(count / documentFrequency[word]);
  });
  Object.defineProperty(idf, "documentCount", { value: count, enumerable: false });
  return idf;
}

/* TF-IDF vector: multiply each raw term count by its sentence-based IDF weight. */
function docVector(tokens, idf) {
  const counts = Object.create(null);
  tokens.forEach(function (word) { counts[word] = (counts[word] || 0) + 1; });
  const vector = Object.create(null);
  Object.keys(counts).forEach(function (word) {
    const weight = Object.prototype.hasOwnProperty.call(idf, word)
      ? idf[word]
      : Math.log10(idf.documentCount || 0);
    vector[word] = counts[word] * weight;
  });
  return vector;
}

/* Cosine similarity: compute dot product over shared dimensions and vector lengths. */
function cosine(vectorA, vectorB) {
  const wordsA = Object.keys(vectorA);
  const wordsB = Object.keys(vectorB);
  let dot = 0;
  let squareA = 0;
  let squareB = 0;
  wordsA.forEach(function (word) {
    squareA += vectorA[word] * vectorA[word];
    if (Object.prototype.hasOwnProperty.call(vectorB, word)) dot += vectorA[word] * vectorB[word];
  });
  wordsB.forEach(function (word) { squareB += vectorB[word] * vectorB[word]; });
  if (squareA === 0 || squareB === 0) return 0;
  return dot / (Math.sqrt(squareA) * Math.sqrt(squareB));
}

/* TF-IDF cosine: build both count-weighted vectors and compare their direction. */
function tfidfCosine(aTokens, bTokens, idf) {
  return cosine(docVector(aTokens, idf), docVector(bTokens, idf));
}

/* Shared-term ranking: sort common words by their product of TF-IDF weights. */
function topSharedTerms(a, b, idf, k) {
  const limit = k === undefined ? 8 : k;
  const vectorA = docVector(a, idf);
  const vectorB = docVector(b, idf);
  const terms = Object.keys(vectorA).filter(function (word) {
    return Object.prototype.hasOwnProperty.call(vectorB, word);
  }).map(function (word) {
    return { term: word, weight: vectorA[word] * vectorB[word] };
  });
  terms.sort(function (left, right) { return right.weight - left.weight; });
  return terms.slice(0, limit);
}

/* Vocabulary warning ratio: count shared distinct terms below the IDF cutoff. */
function commonVocabularyRatio(a, b, idf, cutoff) {
  const wordsB = new Set(b);
  const shared = new Set(a.filter(function (word) { return wordsB.has(word); }));
  if (shared.size === 0) return 0;
  let common = 0;
  shared.forEach(function (word) {
    const weight = Object.prototype.hasOwnProperty.call(idf, word) ? idf[word] : 0;
    if (weight < cutoff) common += 1;
  });
  return common / shared.size;
}

/* Default comparison settings: balance all four taught similarity methods. */
const DEFAULT_PARAMS = {
  weights: { overlap: 0.25, ngram: 0.25, tfidf: 0.25, edit: 0.25 },
  threshold: 0.5,
  ngramN: 3,
  mode: "plain",
  sentenceCutoff: 0.6,
  strongCutoff: 0.85,
  commonIdfCutoff: 1.0,
  commonWarningRatio: 0.6
};

/* Parameter preparation: copy defaults and merge caller settings without mutation. */
function resolveParams(params) {
  const supplied = params || {};
  return {
    weights: Object.assign({}, DEFAULT_PARAMS.weights, supplied.weights || {}),
    threshold: supplied.threshold === undefined ? DEFAULT_PARAMS.threshold : supplied.threshold,
    ngramN: supplied.ngramN === undefined ? DEFAULT_PARAMS.ngramN : supplied.ngramN,
    mode: supplied.mode || DEFAULT_PARAMS.mode,
    sentenceCutoff: supplied.sentenceCutoff === undefined
      ? DEFAULT_PARAMS.sentenceCutoff : supplied.sentenceCutoff,
    strongCutoff: supplied.strongCutoff === undefined
      ? DEFAULT_PARAMS.strongCutoff : supplied.strongCutoff,
    commonIdfCutoff: supplied.commonIdfCutoff === undefined
      ? DEFAULT_PARAMS.commonIdfCutoff : supplied.commonIdfCutoff,
    commonWarningRatio: supplied.commonWarningRatio === undefined
      ? DEFAULT_PARAMS.commonWarningRatio : supplied.commonWarningRatio
  };
}

/* Weighted scoring: sum each method score multiplied by its configured weight. */
function combinedScore(scores, weights) {
  return scores.overlap * weights.overlap + scores.ngram * weights.ngram +
    scores.tfidf * weights.tfidf + scores.edit * weights.edit;
}

/* Phrase assembly: join adjacent shared n-grams when their overlap continues a run. */
function mergeSharedPhrases(shared) {
  const phrases = [];
  shared.forEach(function (gram) {
    const previous = phrases.length ? phrases[phrases.length - 1] : [];
    let overlap = 0;
    for (let size = Math.min(previous.length, gram.length - 1); size > 0; size -= 1) {
      if (previous.slice(-size).join("\u0000") === gram.slice(0, size).join("\u0000")) {
        overlap = size;
        break;
      }
    }
    if (overlap > 0) phrases[phrases.length - 1] = previous.concat(gram.slice(overlap));
    else phrases.push(gram.slice());
  });
  return phrases.map(function (phrase) { return phrase.join(" "); });
}

/* Pair comparison: calculate balanced scores, risk level, local matches, and evidence. */
function comparePair(docA, docB, idf, params) {
  const settings = resolveParams(params);
  const overlap = wordOverlap(docA.tokens, docB.tokens);
  const ngramResult = ngramOverlap(docA.tokens, docB.tokens, settings.ngramN);
  const sameTokens = JSON.stringify(docA.tokens) === JSON.stringify(docB.tokens);
  const tfidf = sameTokens && docA.tokens.length > 0 ? 1 : tfidfCosine(docA.tokens, docB.tokens, idf);
  const edit = sentenceEditScore(docA.tokensBySentence, docB.tokensBySentence);
  const scores = { overlap: overlap, ngram: ngramResult.score, tfidf: tfidf, edit: edit };
  scores.combined = combinedScore(scores, settings.weights);
  const matches = sentenceMatches(docA.tokensBySentence, docB.tokensBySentence)
    .filter(function (match) { return match.similarity >= settings.sentenceCutoff; })
    .map(function (match) {
      match.type = match.similarity >= settings.strongCutoff ? "strong" : "partial";
      return match;
    });
  const flagged = scores.combined >= settings.threshold;
  const risk = scores.combined >= settings.threshold + 0.15
    ? "High" : flagged ? "Medium" : "Low";
  return {
    scores: scores, flagged: flagged, risk: risk, matches: matches,
    sharedPhrases: mergeSharedPhrases(ngramResult.shared),
    topTerms: topSharedTerms(docA.tokens, docB.tokens, idf),
    commonRatio: commonVocabularyRatio(docA.tokens, docB.tokens, idf, settings.commonIdfCutoff),
    contributions: {
      overlap: settings.weights.overlap * scores.overlap,
      ngram: settings.weights.ngram * scores.ngram,
      tfidf: settings.weights.tfidf * scores.tfidf,
      edit: settings.weights.edit * scores.edit
    },
    warningThreshold: settings.commonWarningRatio
  };
}

/* Highlight map: mark sentence indexes from retained matches as strong or partial. */
function highlightMap(result) {
  const highlights = { a: {}, b: {} };
  result.matches.forEach(function (match) {
    const currentA = highlights.a[match.aIndex];
    const currentB = highlights.b[match.bIndex];
    if (match.bIndex >= 0 && (!currentA || match.type === "strong")) {
      highlights.a[match.aIndex] = match.type;
      highlights.b[match.bIndex] = match.type;
    }
  });
  return highlights;
}

/* Edit explanation: describe only the insertions, deletions, and substitutions in evidence. */
function changedWords(edits) {
  const changed = edits.filter(function (edit) { return edit.op !== "match"; });
  return changed.map(function (edit) {
    if (edit.op === "sub") return edit.from + " to " + edit.to;
    if (edit.op === "del") return "deleted " + edit.from;
    return "added " + edit.to;
  }).join(", ");
}

/* Plain-language evidence: summarize phrases, sentence edits, method contributions, and caveats. */
function explain(result, docA, docB) {
  const reasons = [];
  const phrases = result.sharedPhrases.slice().sort(function (a, b) {
    return b.split(" ").length - a.split(" ").length;
  }).slice(0, 3);
  phrases.forEach(function (phrase) {
    reasons.push({ kind: "phrase", text: "Shared phrase: " + phrase + "." });
  });
  result.matches.forEach(function (match) {
    const edits = match.edits.filter(function (edit) { return edit.op !== "match"; });
    const leftNumber = match.aIndex + 1;
    const rightNumber = match.bIndex + 1;
    if (match.similarity === 1) {
      reasons.push({ kind: "sentence", text: "Sentence " + leftNumber + " of " + docA.name +
        " and sentence " + rightNumber + " of " + docB.name + " are identical." });
    } else {
      let text = "Sentence " + leftNumber + " of " + docA.name + " and sentence " +
        rightNumber + " of " + docB.name + " differ by only " + edits.length +
        " word edits (similarity " + match.similarity.toFixed(2) + ").";
      if (edits.length <= 5 && edits.length > 0) text += " Changed words: " + changedWords(match.edits) + ".";
      reasons.push({ kind: "sentence", text: text });
    }
  });
  const methods = ["overlap", "ngram", "tfidf", "edit"];
  methods.sort(function (a, b) { return result.contributions[b] - result.contributions[a]; });
  const labels = { overlap: "word overlap", ngram: "phrase overlap", tfidf: "TF-IDF cosine", edit: "sentence edit" };
  reasons.push({ kind: "method", text: "The largest weighted score contribution came from " +
    labels[methods[0]] + "." });
  if (result.commonRatio >= result.warningThreshold) {
    reasons.push({ kind: "warning", text: "Most shared words are common subject vocabulary, " +
      "so this may be an honest match. Check the passages before drawing any conclusion." });
  }
  return reasons;
}

/* Score rounding: keep the interface concise while preserving three decimal places. */
function roundScore(value) {
  return Math.round(value * 1000) / 1000;
}

/* All-pairs comparison: prepare files, share one sentence IDF table, and rank every pair. */
function compareDocuments(files, params) {
  const settings = resolveParams(params);
  const documents = files.map(function (file) {
    return prepareDocument(file.name, file.text, settings.mode);
  });
  const allSentences = [];
  documents.forEach(function (document) {
    document.tokensBySentence.forEach(function (tokens) { allSentences.push(tokens); });
  });
  const idf = buildIdf(allSentences);
  const pairs = [];
  for (let a = 0; a < documents.length; a += 1) {
    for (let b = a + 1; b < documents.length; b += 1) {
      const docA = documents[a];
      const docB = documents[b];
      const result = comparePair(docA, docB, idf, settings);
      const scores = {};
      Object.keys(result.scores).forEach(function (key) { scores[key] = roundScore(result.scores[key]); });
      pairs.push({
        a: a, b: b, aName: docA.name, bName: docB.name, scores: scores,
        flagged: result.flagged, risk: result.risk, highlights: highlightMap(result),
        phrases: result.sharedPhrases.slice(0, 5), reasons: explain(result, docA, docB)
      });
    }
  }
  pairs.sort(function (left, right) { return right.scores.combined - left.scores.combined; });
  const flagged = pairs.filter(function (pair) { return pair.flagged; }).length;
  const highest = pairs.length ? pairs[0].scores.combined : 0;
  const warnings = documents.filter(function (document) { return document.sentences.length < 3; })
    .map(function (document) { return document.name + " has fewer than 3 sentences; its scores are unreliable."; });
  return {
    summary: { documents: documents.length, pairs: pairs.length, flagged: flagged,
      highest: highest, threshold: settings.threshold, mode: settings.mode },
    documents: documents.map(function (document) {
      return { name: document.name, words: document.tokens.length, sentences: document.sentences.length };
    }),
    pairs: pairs, warnings: warnings
  };
}

/* Module export: share the same pure NLP functions with browsers and Node tests. */
const Engine = {
  cleanText: cleanText,
  splitSentences: splitSentences,
  tokenize: tokenize,
  normalize: normalize,
  prepareDocument: prepareDocument,
  joinPdfPages: joinPdfPages,
  isConsonant: isConsonant,
  measure: measure,
  hasVowel: hasVowel,
  endsDoubleConsonant: endsDoubleConsonant,
  endsCvc: endsCvc,
  stem: stem,
  stemWithTrace: stemWithTrace,
  wordOverlap: wordOverlap,
  ngrams: ngrams,
  ngramOverlap: ngramOverlap,
  editDistance: editDistance,
  editAlignment: editAlignment,
  editDistanceTable: editDistanceTable,
  sentenceMatches: sentenceMatches,
  sentenceEditScore: sentenceEditScore,
  buildIdf: buildIdf,
  docVector: docVector,
  cosine: cosine,
  tfidfCosine: tfidfCosine,
  topSharedTerms: topSharedTerms,
  commonVocabularyRatio: commonVocabularyRatio,
  DEFAULT_PARAMS: DEFAULT_PARAMS,
  combinedScore: combinedScore,
  comparePair: comparePair,
  explain: explain,
  highlightMap: highlightMap,
  compareDocuments: compareDocuments
};
if (typeof module !== "undefined" && module.exports) module.exports = Engine;
if (typeof window !== "undefined") window.Engine = Engine;