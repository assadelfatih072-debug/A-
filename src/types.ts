export interface Option {
  id: string; // "A", "B", "C", "D"
  text: string;
}

export interface Question {
  id: number;
  section: string;
  text: string;
  options: Option[];
  answerId: string;
}

export function parseQuestions(text: string, answersText: string): Question[] {
  const result: Question[] = [];
  const lines = text.split('\n');
  
  // Parse answers first
  const answersMap = new Map<number, string>();
  const answerLines = answersText.split('\n');
  for (const line of answerLines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const parts = trimmed.split(/\s+/);
    if (parts.length >= 2) {
      const qNum = parseInt(parts[0], 10);
      const ans = parts[1].trim();
      if (!isNaN(qNum) && ans) {
        answersMap.set(qNum, ans);
      }
    }
  }

  let currentSection = "General";
  let currentQuestion: Partial<Question> | null = null;
  let expectingSection = true;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (line === "---") {
      expectingSection = true;
      continue;
    }

    // Check if it's a section header
    const sectionMatch = line.match(/^([A-Z])\.\s+(.+)$/);
    if (expectingSection && sectionMatch) {
        currentSection = line;
        expectingSection = false;
        continue;
    }

    // Check if it's a new question
    const questionMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (questionMatch) {
      if (currentQuestion && currentQuestion.id) {
        result.push(currentQuestion as Question);
      }
      const qId = parseInt(questionMatch[1], 10);
      currentQuestion = {
        id: qId,
        section: currentSection,
        text: questionMatch[2],
        options: [],
        answerId: answersMap.get(qId) || "A"
      };
      // Sometimes the question text wraps to the next line. We'll ignore multiline questions for this perfectly formatted set.
      continue;
    }

    // Check if it's an option
    const optionMatch = line.match(/^([A-Z])\.\s+(.+)$/);
    if (optionMatch && currentQuestion) {
      currentQuestion.options!.push({
        id: optionMatch[1],
        text: optionMatch[2],
      });
      continue;
    }

    // If it's just continuation, append to question text
    if (currentQuestion && currentQuestion.options!.length === 0) {
        currentQuestion.text += " " + line;
    }
  }

  // Push the last question
  if (currentQuestion && currentQuestion.id) {
    result.push(currentQuestion as Question);
  }

  return result;
}
