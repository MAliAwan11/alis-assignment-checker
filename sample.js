/* Replaceable placeholders: all sample paragraphs and synonym lists are original starter data. */
const SampleEngine = typeof module !== "undefined" && module.exports
  ? require("./engine.js")
  : window.Engine;

const SAMPLE_PARAGRAPHS = [
  { topic: "study habits", author: "author A", text: "Students build durable knowledge when they revisit an idea over several days rather than trying to master every detail in one sitting. Short review sessions help learners notice gaps and connect new facts with earlier lessons. A useful plan mixes recall, examples, and brief pauses instead of repeating the same page. Teachers can encourage this habit by showing how practice changes over time and by treating mistakes as clues about what to study next." },
  { topic: "study habits", author: "author B", text: "Learning becomes more reliable when students return to class material at spaced intervals. During each visit, they can test what they remember, compare it with notes, and mark uncertain parts. This kind of practice is more useful than reading a chapter many times without checking understanding. Instructors may support the routine with small quizzes, clear schedules, and feedback that helps learners choose a sensible next step." },
  { topic: "urban parks", author: "author A", text: "A neighborhood park gives residents a nearby place to rest, exercise, and meet people from different streets. Trees soften traffic noise and provide shade during warm afternoons. Paths, benches, and open lawns invite visitors with different needs to share the same landscape. City planners can make these spaces safer by improving lighting, repairing walkways, and asking local families what they would like to use." },
  { topic: "urban parks", author: "author B", text: "Public green spaces can improve daily life in crowded districts. A small garden or playground offers a welcome break from buildings, buses, and busy sidewalks. When paths are easy to follow, older adults and families with strollers can move comfortably. Regular maintenance also matters because clean seating, working lights, and healthy trees make a park feel cared for by the community." },
  { topic: "renewable energy", author: "author A", text: "Solar panels and wind turbines produce electricity without burning fuel at the moment of generation. Their output changes with sunlight, weather, and the time of day, so power systems need ways to balance supply. Batteries can store some energy for later use, while better forecasts help operators plan ahead. A thoughtful transition also considers land, wildlife, and the communities that host new equipment." },
  { topic: "renewable energy", author: "author B", text: "Clean power projects are becoming more common as equipment improves and costs shift. Wind farms work best where air currents are steady, while rooftop solar can use space already occupied by buildings. Because the sun and wind are variable, planners combine different sources with storage and flexible demand. Local discussion helps projects address views, habitats, and the needs of nearby residents." },
  { topic: "sleep", author: "author A", text: "A steady sleep schedule helps the body prepare for rest and wakefulness. Evening light, caffeine, noise, and stress can all influence how easily a person falls asleep. Simple routines such as dimming screens and keeping a quiet room may make bedtime more comfortable. Students who protect enough time for rest often find it easier to concentrate, remember new information, and manage ordinary challenges." },
  { topic: "sleep", author: "author B", text: "Rest is an important part of health, not merely a pause between busy days. People may sleep better when they follow regular hours and keep their bedroom dark and calm. Late meals or stimulating activities can make it harder to settle down. Schools and workplaces can also support healthy sleep by recognizing that alertness depends on schedules as well as personal habits." },
  { topic: "public libraries", author: "author A", text: "A public library offers more than shelves of books. Visitors may use computers, attend workshops, ask for research help, or find a quiet table for study. These services are valuable to people who do not have reliable equipment or space at home. Libraries also create a shared civic setting where children, newcomers, and longtime residents can learn alongside one another." },
  { topic: "public libraries", author: "author B", text: "Libraries connect people with information, technology, and local programs. A librarian can guide a reader toward trustworthy sources, while a community room can host language lessons or neighborhood meetings. Free access matters for families with limited resources. By adapting collections and events to local interests, a library stays useful even as reading formats and communication tools continue to change." },
  { topic: "food waste", author: "author A", text: "Food is often discarded because households buy more than they can use or forget what is stored in the refrigerator. Planning meals and checking dates can prevent some avoidable waste. Scraps that cannot be eaten may be composted when a collection program is available. Shops, schools, and families can all help by tracking what gets thrown away and changing routines in response." },
  { topic: "food waste", author: "author B", text: "Reducing discarded food saves resources used for growing, packaging, and transporting meals. Clear storage labels help people remember which ingredients should be used first. Restaurants may offer smaller portions or arrange safe donations when local rules allow. Communities can combine practical advice with composting services, making it easier for residents to keep edible food and organic material out of ordinary bins." },
  { topic: "water conservation", author: "author A", text: "Fresh water supports homes, farms, industry, and natural habitats, yet supplies differ widely from place to place. Fixing leaks and choosing efficient fixtures can reduce household demand without changing daily routines very much. Farmers may improve irrigation by measuring soil moisture and watering at cooler times. Long-term plans should protect rivers and groundwater while preparing for dry seasons." },
  { topic: "water conservation", author: "author B", text: "Saving water is most effective when residents understand where their supply comes from and how it is used. A leaking tap can waste water gradually, while gardens may need less frequent watering than people expect. Cities can repair pipes and reuse treated water for suitable tasks. These measures work best when conservation is planned before a drought becomes an emergency." },
  { topic: "museum design", author: "author A", text: "A museum exhibition guides visitors through objects, labels, light, and space. Clear signs help people choose a route, while resting areas make longer visits less tiring. Designers must decide how much information to show beside each object. Inviting community members to review an exhibition can reveal missing perspectives and help the museum tell a more thoughtful story." },
  { topic: "museum design", author: "author B", text: "Good gallery design encourages curiosity without overwhelming visitors. Objects need safe display conditions, but visitors should still be able to see details from a comfortable distance. Short explanations can introduce an idea before optional deeper reading. Museums also benefit when they consider accessibility, seating, and different ways of learning during the earliest planning stages." },
  { topic: "music and memory", author: "author A", text: "Music can bring back memories because a melody may become linked with a person, place, or event. Rhythm and repeated patterns make some songs easy to recognize after a long time. Researchers study these connections by asking listeners about their experiences and observing how music changes mood. Personal associations vary, so one song can remind different people of very different moments." },
  { topic: "music and memory", author: "author B", text: "A familiar tune can help someone recall a period of life with surprising detail. The sound itself may be ordinary, but the setting in which it was first heard can give it meaning. Music therapists sometimes use songs to invite conversation or support a calm routine. Such use should respect individual preference because memories tied to music are not always pleasant." },
  { topic: "local transport", author: "author A", text: "Reliable local transport helps people reach work, education, shops, and medical appointments. Frequent buses can reduce waiting, while safe sidewalks make the first and last part of a trip easier. Routes should connect neighborhoods rather than serving only the busiest downtown streets. Planners need feedback from riders because schedules and stops affect people differently across the day." },
  { topic: "local transport", author: "author B", text: "A useful transport network gives residents several practical ways to travel. Buses and trains can carry many passengers, and cycling paths support shorter journeys. When fares are clear and transfers are coordinated, trips become less confusing. City agencies should review ridership data alongside public comments so improvements reflect both travel patterns and the daily experiences of passengers." },
  { topic: "community gardens", author: "author A", text: "A shared garden turns an unused patch of land into a place for growing food and learning together. Members decide how to divide plots, share tools, and care for paths. Children can watch seeds develop while adults exchange cooking ideas. Successful gardens need clear agreements about water, access, and maintenance so that the space remains welcoming throughout the growing season." },
  { topic: "community gardens", author: "author B", text: "Community gardens can strengthen neighborhood ties while producing vegetables and flowers. Volunteers often teach one another how to prepare soil, choose suitable plants, and manage pests. A shared schedule prevents chores from falling on only a few people. Local groups may also use harvests for cooking events, making the garden a source of practical skills and social connection." },
  { topic: "coastal ecosystems", author: "author A", text: "Coastal wetlands protect shorelines and provide feeding areas for fish, birds, and other wildlife. Their plants slow water and hold sediment, although development and pollution can damage these functions. Restoration projects may replant native species and reconnect water channels. Scientists monitor the results over time because a healthy coast depends on changing tides, weather, and human activity." },
  { topic: "coastal ecosystems", author: "author B", text: "Estuaries and marshes support a wide range of living organisms. Fresh water from rivers mixes with salt water, creating habitats that change with the tide. These areas can reduce wave energy and offer young fish shelter. Conservation plans must account for nearby communities as well as wildlife, especially when sea levels and storm patterns place pressure on the coast." },
  { topic: "digital privacy", author: "author A", text: "Digital privacy depends partly on the choices people make when using websites and mobile applications. Reviewing permissions can show which services request location, contacts, or camera access. Strong passwords and careful sharing reduce some common risks. Organizations also have a responsibility to explain how information is collected, how long it is kept, and how a person can ask questions." },
  { topic: "digital privacy", author: "author B", text: "Personal information can travel through many services after someone creates an online account. Clear privacy settings help users understand their options, though the controls should be easy to find. Schools can teach students to think before posting details about themselves or others. Companies should collect only information they need and describe their practices in language that customers can understand." },
  { topic: "classroom discussion", author: "author A", text: "A thoughtful classroom discussion gives students time to explain ideas and listen to other viewpoints. The teacher can set shared expectations, such as responding to a claim rather than criticizing a person. Questions with more than one reasonable answer invite careful reasoning. When quieter students receive space to contribute, the class can consider evidence that might otherwise be missed." },
  { topic: "classroom discussion", author: "author B", text: "Group conversation helps learners test their understanding in front of other people. A respectful exchange makes room for disagreement while keeping attention on reasons and examples. Teachers may pause a fast discussion so everyone can write a thought before speaking. These small structures support participation and make it easier for students to revise an opinion when new evidence appears." },
  { topic: "exercise", author: "author A", text: "Regular movement supports strength, balance, and general well-being. A walk, a dance class, or a short stretching routine can fit different schedules and abilities. People are more likely to continue when an activity feels enjoyable and realistic. Health advice should account for age, experience, and medical needs rather than assuming every person benefits from the same plan." },
  { topic: "exercise", author: "author B", text: "Physical activity can be part of everyday life rather than a separate event at a gym. Taking stairs, gardening, and walking with a friend all involve movement. A gradual increase in effort helps beginners build confidence. Communities can encourage activity by providing safe routes, affordable programs, and public spaces where people feel comfortable spending time outdoors." },
  { topic: "weather forecasting", author: "author A", text: "Weather forecasts combine measurements, computer calculations, and expert judgment. Instruments record temperature, wind, and rainfall, while satellites observe large patterns from above. Forecasts become less certain farther into the future because small changes can affect later conditions. Clear communication helps people understand both the expected weather and the range of possible outcomes." },
  { topic: "weather forecasting", author: "author B", text: "A forecast is an estimate based on current observations and knowledge of how the atmosphere behaves. Meteorologists compare several models and update their view as new readings arrive. A chance of rain describes uncertainty rather than a promise about one exact location. Good public forecasts explain timing and possible impacts so residents can make reasonable plans." }
];

const SAMPLE_EXTENSIONS = [
  "Keeping a short record of questions, examples, and review dates makes progress visible. Learners can adjust the plan when a lesson needs more attention.",
  "A calendar can spread brief checks across a week. This leaves room for rest while helping students decide what deserves another look.",
  "Even a small green corner can offer a pause during a demanding day. Neighbors may also use it to learn about plants suited to the local climate.",
  "Community feedback can identify which features are missing. A park designed around daily routines is more likely to welcome visitors throughout the year.",
  "Engineers also examine how equipment is made, transported, and eventually replaced. These details help communities compare the full impact of different energy choices.",
  "A mix of sources can make supply steadier across seasons. Careful maintenance and fair access are important parts of a lasting energy plan.",
  "A consistent morning routine can make the transition from sleep less abrupt. Personal notes may help someone identify which evening habits affect rest.",
  "Good information about rest can replace guesswork with practical choices. People should seek professional guidance when ongoing sleep problems affect daily life.",
  "A welcoming collection includes materials in several formats and languages. Helpful staff can make a first visit less intimidating for new readers.",
  "Digital access is useful, but a quiet seat and a patient conversation remain important. Local partnerships can extend services beyond the library building.",
  "A shopping list based on meals can prevent impulse purchases. Storing leftovers where they are easy to see may help households use them promptly.",
  "Donation programs require safe handling and reliable coordination. Measuring waste over several weeks shows whether a new routine is actually helping.",
  "Simple habits can make a meaningful difference during dry weather. Clear information about restrictions helps residents plan without unnecessary confusion across regions.",
  "Water systems need regular inspection because worn pipes can lose large amounts before a problem becomes obvious. Shared planning protects future supplies.",
  "A visitor may remember one object more clearly when its context is explained. Thoughtful pacing gives people time to notice details and ask questions.",
  "Testing an exhibit with visitors can uncover confusing labels or difficult routes. Small adjustments often make a gallery easier to explore independently at a comfortable pace.",
  "A listener may recall words, surroundings, or feelings rather than the tune alone. These responses provide researchers with useful questions for later study.",
  "Choice matters when music is used in care. A person should be able to change the selection, pause the activity, or decline it entirely.",
  "Accessible stops and dependable service can make a journey possible for people who cannot drive. Good connections reduce the effort required to transfer.",
  "Travel information should be updated when routes change. Rider surveys can reveal problems that are not obvious from vehicle counts alone during peak travel hours.",
  "A shared calendar can organize watering and harvesting. Clear roles reduce misunderstandings and help new members participate with confidence from the first week.",
  "Seasonal notes help gardeners learn which plants thrive in a particular place. Sharing the harvest can also connect the project with nearby families.",
  "Field observations provide a baseline for judging restoration. Repeated measurements show whether native plants and animal populations are returning to their former habitat.",
  "Public access and ecological care can sometimes conflict. Local partnerships help identify changes that protect habitats while respecting residents' needs over many seasons.",
  "People can benefit from checking settings after an application changes. A short review is easier when choices are described with familiar words.",
  "Privacy education should include examples from ordinary online activities. People need practical ways to ask for help when a setting is unclear.",
  "A facilitator can invite students to build on one another's points. A brief summary at the end helps the group remember its strongest evidence.",
  "Discussion improves when students know how to disagree respectfully. Written reflection gives them time to reconsider what they heard in every lesson.",
  "Choosing a reachable goal can turn movement into a lasting routine. Progress may come from regular participation rather than intense effort at a comfortable pace.",
  "Public facilities can make activity easier for people with different needs. Neighbors may encourage one another when nearby options feel welcoming each week for many people.",
  "Forecast confidence changes with the amount and quality of available evidence. Meteorologists explain uncertainty so people can prepare without assuming certainty. Local agencies can provide updates through radio, phone alerts, and community notice boards before severe conditions arrive.",
  "Warnings are most useful when they say what action is needed and when. Local knowledge can help make broad information relevant to residents during changing conditions."
];

/* Original sample enrichment: bring every placeholder paragraph into the requested length range. */
SAMPLE_PARAGRAPHS.forEach(function (paragraph, index) {
  paragraph.text += " " + SAMPLE_EXTENSIONS[index];
});

const SYNONYMS = {
  about: ["around", "regarding"], above: ["over", "higher"], activity: ["exercise", "action"],
  add: ["include", "place"], help: ["assist", "support"], idea: ["concept", "thought"],
  important: ["useful", "valuable"], people: ["residents", "individuals"], learn: ["study", "understand"],
  use: ["apply", "employ"], make: ["create", "form"], good: ["helpful", "positive"],
  clear: ["plain", "understandable"], change: ["shift", "alter"], work: ["task", "effort"],
  time: ["period", "moment"], place: ["area", "location"], plan: ["approach", "schedule"],
  water: ["freshwater", "supply"], community: ["neighborhood", "public"], support: ["aid", "encourage"],
  share: ["exchange", "divide"], careful: ["thoughtful", "cautious"], common: ["usual", "frequent"],
  local: ["nearby", "regional"], small: ["modest", "little"], large: ["wide", "substantial"],
  provide: ["offer", "supply"], create: ["build", "develop"], find: ["locate", "discover"],
  show: ["display", "reveal"], different: ["varied", "distinct"], system: ["network", "structure"],
  result: ["outcome", "effect"], example: ["instance", "case"], process: ["method", "procedure"],
  answer: ["response", "reply"], question: ["query", "prompt"], information: ["details", "knowledge"],
  student: ["learner", "pupil"], teacher: ["instructor", "educator"], school: ["classroom", "academy"],
  study: ["review", "examine"], practice: ["training", "rehearsal"], research: ["inquiry", "study"],
  reason: ["cause", "basis"], evidence: ["support", "proof"], explain: ["describe", "clarify"],
  describe: ["explain", "outline"], improve: ["strengthen", "enhance"], reduce: ["lower", "lessen"],
  increase: ["raise", "expand"], need: ["require", "want"], choose: ["select", "pick"],
  protect: ["guard", "preserve"], safe: ["secure", "protected"], healthy: ["well", "fit"],
  natural: ["organic", "native"], clean: ["tidy", "pure"], energy: ["power", "electricity"],
  food: ["meal", "produce"], garden: ["plot", "yard"], memory: ["recollection", "remembrance"],
  music: ["melody", "sound"], city: ["town", "urban area"], travel: ["journey", "commute"],
  public: ["shared", "civic"], service: ["program", "resource"], source: ["origin", "supply"],
  part: ["section", "piece"], resource: ["asset", "supply"], route: ["path", "way"],
  story: ["account", "narrative"], quiet: ["calm", "peaceful"], regular: ["steady", "consistent"],
  careful: ["thoughtful", "cautious"], reliable: ["dependable", "steady"], clear: ["plain", "direct"]
};

/* Seeded random generation: mulberry32 gives repeatable pseudo-random values. */
function seededRandom(seed) {
  let state = seed >>> 0;
  return function () {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/* Case preservation: keep an initial capital when a synonym replaces a word. */
function preserveCase(original, replacement) {
  return /^[A-Z]/.test(original)
    ? replacement[0].toUpperCase() + replacement.slice(1)
    : replacement;
}

/* Word replacement: use the synonym table and requested rates with a seeded draw. */
function rewriteWord(word, replaceRate, deleteRate, random) {
  if (random() < deleteRate) return "";
  const options = SYNONYMS[word.toLowerCase()];
  if (options && random() < replaceRate) {
    return preserveCase(word, options[Math.floor(random() * options.length)]);
  }
  return word;
}

/* Text disguise: replace or remove selected words without disturbing punctuation. */
function rewriteWords(text, replaceRate, deleteRate, random) {
  const pattern = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
  let output = "";
  let previous = 0;
  let match = pattern.exec(text);
  while (match) {
    output += text.slice(previous, match.index);
    output += rewriteWord(match[0], replaceRate, deleteRate, random);
    previous = match.index + match[0].length;
    match = pattern.exec(text);
  }
  return output + text.slice(previous);
}

/* Comma rearrangement: move the clause after the first comma to the front. */
function reorderCommaParts(sentence) {
  const comma = sentence.indexOf(",");
  if (comma < 0) return sentence;
  const before = sentence.slice(0, comma).trim();
  const after = sentence.slice(comma + 1).trim();
  const ending = /[.!?]$/.test(after) ? after.slice(-1) : "";
  const cleanAfter = ending ? after.slice(0, -1).trim() : after;
  return cleanAfter + ", " + before + ending;
}

/* Sentence shuffling: use Fisher-Yates to reorder sentences deterministically. */
function shuffleSentences(text, random) {
  const sentences = SampleEngine.splitSentences(text);
  for (let i = sentences.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const held = sentences[i];
    sentences[i] = sentences[j];
    sentences[j] = held;
  }
  return sentences.join(" ");
}

/* Comma text rearrangement: apply the heavy-disguise clause move to every sentence. */
function rewriteCommaText(text) {
  return SampleEngine.splitSentences(text).map(reorderCommaParts).join(" ");
}

/* Evaluation data creation: make four positive disguises and two negative comparisons. */
function makeTestSet() {
  const random = seededRandom(42);
  const authorsA = SAMPLE_PARAGRAPHS.filter(function (item) { return item.author === "author A"; });
  const authorsB = SAMPLE_PARAGRAPHS.filter(function (item) { return item.author === "author B"; });
  const pairs = [];
  authorsA.forEach(function (original, index) {
    const variants = [
      { level: "exact", text: original.text },
      { level: "light", text: rewriteWords(original.text, 0.15, 0.10, random) },
      { level: "heavy", text: rewriteCommaText(
        rewriteWords(original.text, 0.40, 0.20, random)) },
      { level: "reordered", text: shuffleSentences(original.text, random) }
    ];
    variants.forEach(function (variant) {
      pairs.push({
        a: { name: original.topic + " - author A", text: original.text },
        b: { name: original.topic + " - " + variant.level, text: variant.text },
        label: 1, level: variant.level
      });
    });
    pairs.push({
      a: { name: original.topic + " - author A", text: original.text },
      b: { name: authorsB[index].topic + " - author B", text: authorsB[index].text },
      label: 0, level: "honest"
    });
    if (index + 1 < authorsA.length) {
      pairs.push({
        a: { name: original.topic + " - author A", text: original.text },
        b: { name: authorsA[index + 1].topic + " - author A", text: authorsA[index + 1].text },
        label: 0, level: "unrelated"
      });
    }
  });
  return pairs;
}

/* Classification metrics: calculate precision, recall, and F1 with safe zero cases. */
function precisionRecallF1(tp, fp, fn) {
  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : 2 * precision * recall / (precision + recall);
  return { precision: precision, recall: recall, f1: f1 };
}

/* Deterministic shuffle: randomize rows within a level before splitting. */
function shuffled(items, random) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const held = result[i];
    result[i] = result[j];
    result[j] = held;
  }
  return result;
}

/* Stratified split: keep every disguise level represented in development and test. */
function splitPairs(pairs, seed) {
  const random = seededRandom(seed === undefined ? 42 : seed);
  const levels = Array.from(new Set(pairs.map(function (pair) { return pair.level; })));
  const development = [];
  const test = [];
  levels.forEach(function (level) {
    const group = shuffled(pairs.filter(function (pair) { return pair.level === level; }), random);
    let cut = Math.round(group.length * 0.7);
    if (group.length > 1) cut = Math.max(1, Math.min(group.length - 1, cut));
    development.push.apply(development, group.slice(0, cut));
    test.push.apply(test, group.slice(cut));
  });
  return { development: development, test: test };
}

/* Pair scoring: build one sentence-IDF table and score each labeled pair consistently. */
function scorePairTable(pairs, mode) {
  const prepared = pairs.map(function (pair) {
    return {
      pair: pair,
      a: SampleEngine.prepareDocument(pair.a.name, pair.a.text, mode || "plain"),
      b: SampleEngine.prepareDocument(pair.b.name, pair.b.text, mode || "plain")
    };
  });
  const allSentences = [];
  prepared.forEach(function (item) {
    allSentences.push.apply(allSentences, item.a.tokensBySentence);
    allSentences.push.apply(allSentences, item.b.tokensBySentence);
  });
  const idf = SampleEngine.buildIdf(allSentences);
  return prepared.map(function (item) {
    const result = SampleEngine.comparePair(item.a, item.b, idf);
    const scores = {
      overlap: result.scores.overlap,
      ngram: result.scores.ngram,
      tfidf: result.scores.tfidf,
      edit: result.scores.edit
    };
    scores.combined = SampleEngine.combinedScore(scores,
      { overlap: 0.25, ngram: 0.25, tfidf: 0.25, edit: 0.25 });
    return { label: item.pair.label, level: item.pair.level, scores: scores, pair: item.pair };
  });
}

/* Prediction metrics: apply a method threshold and count true and false outcomes. */
function metricsAtThreshold(rows, method, threshold, weights) {
  let truePositive = 0;
  let falsePositive = 0;
  let falseNegative = 0;
  rows.forEach(function (row) {
    const score = method === "combined"
      ? SampleEngine.combinedScore(row.scores, weights)
      : row.scores[method];
    const predicted = score >= threshold;
    if (predicted && row.label === 1) truePositive += 1;
    else if (predicted) falsePositive += 1;
    else if (row.label === 1) falseNegative += 1;
  });
  const metrics = precisionRecallF1(truePositive, falsePositive, falseNegative);
  return { precision: metrics.precision, recall: metrics.recall, f1: metrics.f1 };
}

/* Threshold search: choose the best F1 and prefer higher precision for equal F1. */
function chooseThreshold(rows, method, weights) {
  let best = { threshold: 0.05, precision: 0, recall: 0, f1: -1 };
  for (let step = 5; step <= 95; step += 1) {
    const threshold = step / 100;
    const current = metricsAtThreshold(rows, method, threshold, weights);
    if (current.f1 > best.f1 ||
        (current.f1 === best.f1 && current.precision > best.precision)) {
      best = { threshold: threshold, precision: current.precision,
        recall: current.recall, f1: current.f1 };
    }
  }
  return best;
}

/* Threshold and weight tuning: search each method and every 0.1 four-weight combination. */
function tune(devRows) {
  const methods = {};
  ["overlap", "ngram", "tfidf", "edit"].forEach(function (method) {
    methods[method] = chooseThreshold(devRows, method, null);
  });
  let best = { weights: { overlap: 0.25, ngram: 0.25, tfidf: 0.25, edit: 0.25 },
    threshold: 0.05, precision: 0, recall: 0, f1: -1 };
  for (let overlap = 0; overlap <= 10; overlap += 1) {
    for (let ngram = 0; ngram <= 10 - overlap; ngram += 1) {
      for (let tfidf = 0; tfidf <= 10 - overlap - ngram; tfidf += 1) {
        const edit = 10 - overlap - ngram - tfidf;
        const weights = { overlap: overlap / 10, ngram: ngram / 10,
          tfidf: tfidf / 10, edit: edit / 10 };
        const current = chooseThreshold(devRows, "combined", weights);
        if (current.f1 > best.f1 ||
            (current.f1 === best.f1 && current.precision > best.precision)) {
          best = { weights: weights, threshold: current.threshold,
            precision: current.precision, recall: current.recall, f1: current.f1 };
        }
      }
    }
  }
  best.methods = methods;
  return best;
}

/* Test reporting: calculate method metrics and recall within each disguise level. */
function report(testRows, tuned) {
  const methodNames = ["overlap", "ngram", "tfidf", "edit", "combined"];
  const overall = methodNames.map(function (method) {
    const selection = method === "combined"
      ? { threshold: tuned.threshold, weights: tuned.weights }
      : { threshold: tuned.methods[method].threshold, weights: null };
    const metrics = metricsAtThreshold(testRows, method, selection.threshold, selection.weights);
    return { method: method, precision: metrics.precision, recall: metrics.recall, f1: metrics.f1 };
  });
  const levels = Array.from(new Set(testRows.map(function (row) { return row.level; })));
  const byLevel = [];
  methodNames.forEach(function (method) {
    levels.forEach(function (level) {
      const rows = testRows.filter(function (row) { return row.level === level; });
      const selection = method === "combined"
        ? { threshold: tuned.threshold, weights: tuned.weights }
        : { threshold: tuned.methods[method].threshold, weights: null };
      const positives = rows.filter(function (row) { return row.label === 1; });
      const recall = positives.length === 0 ? 0 : positives.filter(function (row) {
        const score = method === "combined"
          ? SampleEngine.combinedScore(row.scores, selection.weights)
          : row.scores[method];
        return score >= selection.threshold;
      }).length / positives.length;
      byLevel.push({ method: method, level: level, recall: recall });
    });
  });
  overall.sort(function (a, b) { return b.f1 - a.f1; });
  const bestF1 = overall[0].f1;
  const winners = overall.filter(function (row) { return row.f1 === bestF1; })
    .map(function (row) { return row.method; });
  return {
    overall: overall, byLevel: byLevel,
    summary: "The top test F1 was " + bestF1.toFixed(3) + ", shared by " +
      winners.join(", ") + ". Use these scores to guide human review, not to make accusations."
  };
}

/* Full evaluation: tune on stratified development rows and report held-out test results. */
function runEvaluation(modes) {
  const chosenModes = modes || ["plain", "stem"];
  const pairs = makeTestSet();
  const split = splitPairs(pairs, 42);
  const overall = [];
  const byLevel = [];
  const tuned = {};
  chosenModes.forEach(function (mode) {
    const development = scorePairTable(split.development, mode);
    const test = scorePairTable(split.test, mode);
    const settings = tune(development);
    const result = report(test, settings);
    tuned[mode] = { weights: settings.weights, threshold: settings.threshold };
    result.overall.forEach(function (row) {
      overall.push({ method: row.method, mode: mode, precision: row.precision,
        recall: row.recall, f1: row.f1 });
    });
    result.byLevel.forEach(function (row) {
      byLevel.push({ method: row.method, mode: mode, level: row.level, recall: row.recall });
    });
  });
  const ranked = overall.slice().sort(function (a, b) { return b.f1 - a.f1; });
  const bestF1 = ranked[0].f1;
  const winners = ranked.filter(function (row) { return row.f1 === bestF1; })
    .map(function (row) { return row.method + " (" + row.mode + ")"; });
  return {
    overall: overall, byLevel: byLevel, tuned: tuned,
    summary: "The strongest held-out F1 was " + bestF1.toFixed(3) + ", shared by " +
      winners.join(", ") + ". These results support human review and do not establish misconduct.",
    counts: { pairs: pairs.length, dev: split.development.length, test: split.test.length }
  };
}

/* Evaluation API bridge: expose the deterministic benchmark through Engine for the page. */
SampleEngine.runEvaluation = runEvaluation;

/* Browser and Node exports: expose sample data and its deterministic evaluation helpers. */
const Samples = {
  SAMPLE_PARAGRAPHS: SAMPLE_PARAGRAPHS,
  SYNONYMS: SYNONYMS,
  seededRandom: seededRandom,
  makeTestSet: makeTestSet,
  precisionRecallF1: precisionRecallF1,
  splitPairs: splitPairs,
  scorePairTable: scorePairTable,
  tune: tune,
  report: report,
  runEvaluation: runEvaluation
};
if (typeof module !== "undefined" && module.exports) module.exports = Samples;
if (typeof window !== "undefined") window.Samples = Samples;