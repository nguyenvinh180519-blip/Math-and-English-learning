/**
 * LaTeX-safe Markdown Quiz Parser
 * Supports:
 * - Metadata: #mon: toan | tieng-anh, #cap: cap-1 | cap-2 | cap-3 | dai-hoc, #chu-de: ...
 * - Multiple Choice: ## or Q: with - [ ] / - [x] (single or multiple correct)
 * - Cloze Deletion: {{answer}} or {{answer|hint}} or ==answer==
 * - Short Answer / Numeric: >> Đáp án: <val>
 * - Sentence Scramble: [scramble: word1 / word2 / ...]
 * - Explanation: > Giải thích: ...
 */

export const SUBJECT_LABELS = {
  toan: 'Toán học',
  'tieng-anh': 'Tiếng Anh',
};

export const LEVEL_LABELS = {
  'cap-1': 'Cấp 1 (Tiểu học)',
  'cap-2': 'Cấp 2 (THCS)',
  'cap-3': 'Cấp 3 (THPT)',
  'dai-hoc': 'Đại học & Học thuật',
};

function simpleHash(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36);
}

/**
 * Scan text for {{...}} and ==...== cloze blanks without breaking $...$ or $$...$$ LaTeX.
 */
export function parseClozeSegments(text) {
  const segments = [];
  let i = 0;
  let buffer = '';
  let blankIndex = 0;

  const flushBuffer = () => {
    if (buffer) {
      segments.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (i < text.length) {
    // Escaped dollar
    if (text[i] === '\\' && text[i + 1] === '$') {
      buffer += '\\$';
      i += 2;
      continue;
    }

    // Block LaTeX $$...$$
    if (text[i] === '$' && text[i + 1] === '$') {
      const end = text.indexOf('$$', i + 2);
      if (end !== -1) {
        buffer += text.slice(i, end + 2);
        i = end + 2;
        continue;
      }
    }

    // Inline LaTeX $...$
    if (text[i] === '$') {
      let end = i + 1;
      while (end < text.length) {
        if (text[end] === '\\') {
          end += 2;
          continue;
        }
        if (text[end] === '$') break;
        end += 1;
      }
      if (end < text.length && text[end] === '$') {
        buffer += text.slice(i, end + 1);
        i = end + 1;
        continue;
      }
    }

    // Cloze {{...}}
    if (text[i] === '{' && text[i + 1] === '{') {
      const end = text.indexOf('}}', i + 2);
      if (end !== -1) {
        flushBuffer();
        const rawInner = text.slice(i + 2, end).trim();
        const pipeIdx = rawInner.indexOf('|');
        const answer = pipeIdx !== -1 ? rawInner.slice(0, pipeIdx).trim() : rawInner;
        const hint = pipeIdx !== -1 ? rawInner.slice(pipeIdx + 1).trim() : '';
        segments.push({
          type: 'blank',
          index: blankIndex,
          answer,
          hint,
        });
        blankIndex += 1;
        i = end + 2;
        continue;
      }
    }

    // Cloze ==...==
    if (text[i] === '=' && text[i + 1] === '=') {
      const end = text.indexOf('==', i + 2);
      if (end !== -1) {
        flushBuffer();
        const rawInner = text.slice(i + 2, end).trim();
        const pipeIdx = rawInner.indexOf('|');
        const answer = pipeIdx !== -1 ? rawInner.slice(0, pipeIdx).trim() : rawInner;
        const hint = pipeIdx !== -1 ? rawInner.slice(pipeIdx + 1).trim() : '';
        segments.push({
          type: 'blank',
          index: blankIndex,
          answer,
          hint,
        });
        blankIndex += 1;
        i = end + 2;
        continue;
      }
    }

    buffer += text[i];
    i += 1;
  }

  flushBuffer();
  return segments;
}

function normalizeSubject(val) {
  if (!val) return 'toan';
  const v = val.trim().toLowerCase();
  if (v.includes('anh') || v === 'english' || v === 'en') return 'tieng-anh';
  return 'toan';
}

function normalizeLevel(val) {
  if (!val) return 'cap-2';
  const v = val.trim().toLowerCase();
  if (v.includes('1') || v.includes('tieu')) return 'cap-1';
  if (v.includes('2') || v.includes('thcs')) return 'cap-2';
  if (v.includes('3') || v.includes('thpt')) return 'cap-3';
  if (v.includes('dai') || v.includes('uni') || v.includes('hoc')) return 'dai-hoc';
  return 'cap-2';
}

export function parseMarkdownDeck(markdown, deckId = 'custom') {
  const lines = (markdown || '').replace(/\r\n/g, '\n').split('\n');

  const meta = {
    title: '',
    subject: 'toan',
    level: 'cap-2',
    topic: 'Tổng hợp',
  };

  let idx = 0;

  // 1. Optional YAML frontmatter
  if (lines[0]?.trim() === '---') {
    idx = 1;
    while (idx < lines.length && lines[idx].trim() !== '---') {
      const line = lines[idx].trim();
      const match = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.+)$/);
      if (match) {
        const key = match[1].toLowerCase();
        const val = match[2].replace(/^["']|["']$/g, '').trim();
        if (key === 'mon' || key === 'subject') meta.subject = normalizeSubject(val);
        else if (key === 'cap' || key === 'level') meta.level = normalizeLevel(val);
        else if (key === 'title' || key === 'ten') meta.title = val;
        else if (key === 'chu-de' || key === 'topic') meta.topic = val;
      }
      idx += 1;
    }
    if (lines[idx]?.trim() === '---') idx += 1;
  }

  // 2. Parse body into question blocks
  const questions = [];
  let currentTopic = meta.topic;
  let currentBlock = null;

  const finalizeBlock = (block) => {
    if (!block) return;

    const rawBody = block.bodyLines.join('\n').trim();
    const promptLines = [];
    const options = [];
    const explanationLines = [];
    let shortAnswerRaw = null;
    let scrambleItems = null;
    let inExplanation = false;

    for (const line of block.bodyLines) {
      const trimmed = line.trim();

      // Topic tag inside question
      const topicTag = trimmed.match(/^#chu-de\s*:\s*(.+)$/i);
      if (topicTag) {
        block.topic = topicTag[1].trim();
        continue;
      }

      // Explanation block
      const expMatch = trimmed.match(/^>\s*(?:Giải thích|Giai thich|Explanation)\s*:\s*(.*)$/i);
      if (expMatch) {
        inExplanation = true;
        if (expMatch[1]) explanationLines.push(expMatch[1]);
        continue;
      }
      if (inExplanation && trimmed.startsWith('>')) {
        explanationLines.push(trimmed.replace(/^>\s?/, ''));
        continue;
      }
      inExplanation = false;

      // Short answer >> Đáp án: ...
      const shortMatch = trimmed.match(/^>>\s*(?:Đáp án|Dap an|Answer)\s*:\s*(.+)$/i);
      if (shortMatch) {
        shortAnswerRaw = shortMatch[1].trim();
        continue;
      }

      // Multiple choice option - [ ] or - [x]
      const optMatch = trimmed.match(/^[-*]\s*\[([ xX])\]\s*(.+)$/);
      if (optMatch) {
        options.push({
          id: `opt_${options.length}`,
          isCorrect: optMatch[1].toLowerCase() === 'x',
          text: optMatch[2].trim(),
        });
        continue;
      }

      // Scramble [scramble: a / b / c]
      const scrambleMatch = trimmed.match(/\[scramble:\s*([^\]]+)\]/i);
      if (scrambleMatch) {
        scrambleItems = scrambleMatch[1]
          .split('/')
          .map((s) => s.trim())
          .filter(Boolean);
        const leftover = trimmed.replace(scrambleMatch[0], '').trim();
        if (leftover) promptLines.push(leftover);
        continue;
      }

      promptLines.push(line);
    }

    const prompt = [block.heading, ...promptLines].filter(Boolean).join('\n').trim();
    const clozeSegments = parseClozeSegments(prompt);
    const blanks = clozeSegments.filter((s) => s.type === 'blank');

    let type = 'mcq';
    if (scrambleItems && scrambleItems.length > 0) {
      type = 'scramble';
    } else if (options.length > 0) {
      type = 'mcq';
    } else if (shortAnswerRaw !== null) {
      type = 'short';
    } else if (blanks.length > 0) {
      type = 'cloze';
    } else {
      // Fallback: if no options/blanks/short, skip empty blocks
      if (!prompt) return;
      type = 'short';
    }

    const qIndex = questions.length;
    const stableId = `${deckId}_q_${simpleHash(block.heading || rawBody.slice(0, 60))}_${qIndex}`;

    questions.push({
      id: stableId,
      index: qIndex,
      type,
      topic: block.topic || currentTopic || meta.topic,
      prompt,
      options,
      multiSelect: options.filter((o) => o.isCorrect).length > 1,
      clozeSegments: type === 'cloze' ? clozeSegments : [],
      blanks: type === 'cloze' ? blanks : [],
      shortAnswers: shortAnswerRaw
        ? shortAnswerRaw.split('|').map((s) => s.trim()).filter(Boolean)
        : [],
      scrambleAnswer: scrambleItems || [],
      explanation: explanationLines.join('\n').trim(),
    });
  };

  for (; idx < lines.length; idx += 1) {
    const line = lines[idx];
    const trimmed = line.trim();

    // Global metadata tags before or between questions
    if (!currentBlock) {
      const monMatch = trimmed.match(/^#mon\s*:\s*(.+)$/i);
      if (monMatch) {
        meta.subject = normalizeSubject(monMatch[1]);
        continue;
      }
      const capMatch = trimmed.match(/^#cap\s*:\s*(.+)$/i);
      if (capMatch) {
        meta.level = normalizeLevel(capMatch[1]);
        continue;
      }
      const titleMatch = trimmed.match(/^#title\s*:\s*(.+)$/i);
      if (titleMatch) {
        meta.title = titleMatch[1].trim();
        continue;
      }
      const topicMatch = trimmed.match(/^#chu-de\s*:\s*(.+)$/i);
      if (topicMatch) {
        meta.topic = topicMatch[1].trim();
        currentTopic = meta.topic;
        continue;
      }
      // Deck H1 title
      if (trimmed.startsWith('# ') && !meta.title) {
        meta.title = trimmed.slice(2).trim();
        continue;
      }
    }

    // Sub-topic H3 heading: ### Chủ đề: ...
    if (trimmed.startsWith('### ')) {
      finalizeBlock(currentBlock);
      currentBlock = null;
      currentTopic = trimmed.slice(4).replace(/^Chủ đề:\s*/i, '').trim() || currentTopic;
      continue;
    }

    // Question start: ## ... or Q: ...
    const isH2 = trimmed.startsWith('## ');
    const isQPrefix = /^Q\s*:\s*/i.test(trimmed);

    if (isH2 || isQPrefix) {
      finalizeBlock(currentBlock);
      const heading = isH2 ? trimmed.slice(3).trim() : trimmed.replace(/^Q\s*:\s*/i, '').trim();
      currentBlock = {
        heading,
        topic: currentTopic,
        bodyLines: [],
      };
      continue;
    }

    if (currentBlock) {
      currentBlock.bodyLines.push(line);
    }
  }

  finalizeBlock(currentBlock);

  if (!meta.title) {
    meta.title = `${SUBJECT_LABELS[meta.subject]} - ${LEVEL_LABELS[meta.level]}`;
  }

  return {
    meta,
    questions,
  };
}

/**
 * Parse numeric value including simple fractions (e.g. "3/4", "-1/2", "3,14").
 */
function parseNumericValue(str) {
  if (typeof str !== 'string') return NaN;
  const cleaned = str.trim().replace(/,/g, '.').replace(/\$/g, '');
  if (!cleaned) return NaN;

  const fracMatch = cleaned.match(/^([+-]?\d+(?:\.\d+)?)\s*\/\s*([+-]?\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const num = parseFloat(fracMatch[1]);
    const den = parseFloat(fracMatch[2]);
    if (den !== 0 && Number.isFinite(num) && Number.isFinite(den)) {
      return num / den;
    }
  }

  if (/^[+-]?\d+(?:\.\d+)?$/.test(cleaned)) {
    return parseFloat(cleaned);
  }
  return NaN;
}

function compareSingleValue(userVal, expectedVal, subject) {
  const u = (userVal || '').trim();
  const e = (expectedVal || '').trim();
  if (!u || !e) return false;

  // Exact case-insensitive match
  if (u.toLowerCase() === e.toLowerCase()) return true;

  // Numeric tolerance for Math (and numeric answers)
  const uNum = parseNumericValue(u);
  const eNum = parseNumericValue(e);
  if (Number.isFinite(uNum) && Number.isFinite(eNum)) {
    const tolerance = subject === 'toan' ? 0.005 : 0.001;
    return Math.abs(uNum - eNum) <= tolerance;
  }

  // Normalize whitespace & LaTeX spaces
  const norm = (s) => s.replace(/\s+/g, ' ').replace(/^\$|\$$/g, '').trim().toLowerCase();
  return norm(u) === norm(e);
}

/**
 * Validate user's answer against parsed question.
 */
export function checkQuestionAnswer(question, userAnswer, subject = 'toan') {
  if (!question) return false;

  if (question.type === 'mcq') {
    const selected = Array.isArray(userAnswer) ? userAnswer : [];
    const correctIds = question.options.filter((o) => o.isCorrect).map((o) => o.id);
    if (selected.length !== correctIds.length) return false;
    return correctIds.every((id) => selected.includes(id));
  }

  if (question.type === 'cloze') {
    const inputs = Array.isArray(userAnswer) ? userAnswer : [];
    if (inputs.length < question.blanks.length) return false;
    return question.blanks.every((blank, idx) =>
      compareSingleValue(inputs[idx] || '', blank.answer, subject)
    );
  }

  if (question.type === 'short') {
    const val = typeof userAnswer === 'string' ? userAnswer : '';
    return question.shortAnswers.some((ans) => compareSingleValue(val, ans, subject));
  }

  if (question.type === 'scramble') {
    const words = Array.isArray(userAnswer) ? userAnswer : [];
    if (words.length !== question.scrambleAnswer.length) return false;
    const joinedUser = words.join(' ').trim().toLowerCase();
    const joinedExpected = question.scrambleAnswer.join(' ').trim().toLowerCase();
    return joinedUser === joinedExpected;
  }

  return false;
}
