import { getRecordText, type CmsJson, type PublicCmsData } from "./cms-types";

const ignoredQuestionTerms = new Set([
  "about",
  "after",
  "also",
  "and",
  "are",
  "can",
  "coffee",
  "come",
  "comes",
  "could",
  "contact",
  "discuss",
  "does",
  "for",
  "from",
  "have",
  "help",
  "how",
  "ikamba",
  "into",
  "is",
  "its",
  "me",
  "our",
  "please",
  "tell",
  "that",
  "the",
  "team",
  "their",
  "there",
  "this",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "with",
  "you",
  "your",
]);

const ignoredContentFields = new Set([
  "alt",
  "caption",
  "eyebrow",
  "groupkey",
  "heading",
  "heroimage",
  "icon",
  "id",
  "image",
  "imagealt",
  "imagecaption",
  "imageurl",
  "label",
  "layout",
  "pageslug",
  "position",
  "slug",
  "title",
  "type",
  "url",
]);

const topicSearchTerms: Record<string, string[]> = {
  origin: ["origin", "rwanda", "grow", "grown", "farm", "cultivation", "landscape", "soil"],
  partnership: [
    "partnership",
    "partner",
    "market",
    "supply",
    "wholesale",
    "retail",
    "distribution",
  ],
  process: [
    "process",
    "processed",
    "processing",
    "roast",
    "roasting",
    "pack",
    "packaging",
    "drying",
  ],
};

function stemTerm(term: string) {
  if (term.length > 5 && term.endsWith("ies")) return `${term.slice(0, -3)}y`;
  if (term.length > 6 && term.endsWith("ing")) return term.slice(0, -3);
  if (term.length > 5 && term.endsWith("ed")) return term.slice(0, -2);
  if (term.length > 6 && /(?:s|x|z|ch|sh)es$/.test(term)) return term.slice(0, -2);
  if (term.length > 4 && term.endsWith("s")) return term.slice(0, -1);
  return term;
}

function getTerms(text: string) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(stemTerm);
}

function getContentSentences(value: CmsJson, fieldName = ""): string[] {
  if (ignoredContentFields.has(fieldName.toLowerCase())) return [];
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .flatMap((line) => line.split(/(?<=[.!?])\s+/))
      .map((sentence) => sentence.trim())
      .filter((sentence) => sentence.length >= 40 && sentence.length <= 700);
  }
  if (Array.isArray(value)) return value.flatMap((item) => getContentSentences(item));
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, item]) => getContentSentences(item, key));
  }
  return [];
}

export function getPublishedContentAnswer(question: string, cms: PublicCmsData) {
  const questionTerms = [
    ...new Set(
      getTerms(question).filter((term) => term.length >= 3 && !ignoredQuestionTerms.has(term)),
    ),
  ];
  if (/\b(where|come from|grown|growing|grow|farm|rwanda|origin)\b/i.test(question)) {
    for (let index = questionTerms.length - 1; index >= 0; index -= 1) {
      if ((topicSearchTerms["origin"] ?? []).includes(questionTerms[index] ?? ""))
        questionTerms.splice(index, 1);
    }
    questionTerms.push("origin");
  }
  if (
    /\b(partner|partnership|wholesale|retail|supply|distribution|private label)\b/i.test(question)
  ) {
    for (let index = questionTerms.length - 1; index >= 0; index -= 1) {
      if (
        (topicSearchTerms["partnership"] ?? []).includes(questionTerms[index] ?? "") ||
        questionTerms[index] === "private" ||
        questionTerms[index] === "label"
      ) {
        questionTerms.splice(index, 1);
      }
    }
    questionTerms.push("partnership");
  }
  if (
    /\b(process|processed|processing|processes|roast|roasted|roasting|pack|packaging|dry|drying)\b/i.test(
      question,
    )
  ) {
    for (let index = questionTerms.length - 1; index >= 0; index -= 1) {
      if (
        (topicSearchTerms["process"] ?? []).includes(questionTerms[index] ?? "") ||
        questionTerms[index] === "harvest"
      ) {
        questionTerms.splice(index, 1);
      }
    }
    questionTerms.push("process");
  }
  const distinctQuestionTerms = [...new Set(questionTerms)];
  const email = getRecordText(cms.settings ?? undefined, "contactEmail", "info@ikambacoffee.com");

  if (distinctQuestionTerms.length === 0) {
    return `Could you add a little more detail about what you would like to know? You can also contact the Ikamba team at ${email}.`;
  }

  const records = [...cms.pages, ...cms.sections, ...cms.products, ...cms.articles];
  const candidates = records.flatMap((record) => {
    const title = getRecordText(
      record,
      "title",
      getRecordText(record, "name", record.slug.replace(/[-/]/g, " ")),
    );
    const sourceSlug = `${record.slug} ${getRecordText(record, "pageSlug", "")}`.toLowerCase();
    const priority = distinctQuestionTerms.reduce((score, term) => {
      if (term === "origin" && /origin/.test(sourceSlug)) return score + 1;
      if (term === "partnership" && /partnership/.test(sourceSlug)) return score + 1;
      if (
        (term === "process" || term === "harvest") &&
        /journey|process|harvest/.test(sourceSlug)
      ) {
        return score + 1;
      }
      return score;
    }, 0);
    const sentences = getContentSentences(record.data);
    return sentences.map((sentence) => {
      const sentenceTerms = new Set(getTerms(sentence));
      const titleTerms = new Set(getTerms(title));
      const matchesTerm = (term: string, availableTerms: Set<string>) =>
        (topicSearchTerms[term] ?? [term]).some((variant) => availableTerms.has(stemTerm(variant)));
      const matchedTerms = distinctQuestionTerms.filter((term) => matchesTerm(term, sentenceTerms));
      const contextTerms = distinctQuestionTerms.filter((term) => matchesTerm(term, titleTerms));
      return {
        title,
        sentence,
        matchedTerms,
        priority,
        coverage: new Set([...matchedTerms, ...contextTerms]).size / distinctQuestionTerms.length,
      };
    });
  });

  const relevant = candidates
    .filter((candidate) => candidate.matchedTerms.length > 0 && candidate.coverage >= 0.5)
    .sort(
      (left, right) =>
        right.coverage - left.coverage ||
        right.priority - left.priority ||
        right.matchedTerms.length - left.matchedTerms.length,
    );
  const answers: typeof relevant = [];
  const answeredTerms = new Set<string>();

  for (const candidate of relevant) {
    if (answers.length >= 2 || answers.some((answer) => answer.sentence === candidate.sentence)) {
      continue;
    }
    const addsContext = candidate.matchedTerms.some((term) => !answeredTerms.has(term));
    if (answers.length > 0 && !addsContext) continue;
    answers.push(candidate);
    for (const term of candidate.matchedTerms) answeredTerms.add(term);
  }

  if (answers.length === 0) {
    return `I couldn't find that detail in the published website content. For a specific answer, contact the Ikamba team at ${email}.`;
  }
  const answer = answers
    .map(({ title, sentence }) => `${title}: ${sentence}`)
    .join(" ")
    .slice(0, 1200);
  if (
    distinctQuestionTerms.includes("partnership") &&
    /\b(contact|email|call|reach)\b/i.test(question)
  ) {
    return `${answer} Contact the Ikamba team at ${email} to discuss your needs.`.slice(0, 1200);
  }
  return answer;
}
