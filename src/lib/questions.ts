import { Difficulty, Operation, GeneratedQuestion, QuestionTemplate } from "@/types";

const DIFFICULTY_RANGES: Record<Difficulty, { min: number; max: number }> = {
  easy: { min: 1, max: 10 },
  medium: { min: 10, max: 50 },
  hard: { min: 50, max: 200 },
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function computeAnswer(x: number, y: number, operation: Operation): number {
  switch (operation) {
    case "add":
      return x + y;
    case "subtract":
      return x - y;
    case "multiply":
      return x * y;
    case "divide":
      return Math.round(x / y);
    default:
      return x + y;
  }
}

function generateValues(
  difficulty: Difficulty,
  operation: Operation
): { x: number; y: number } {
  const range = DIFFICULTY_RANGES[difficulty];
  let x = randomInt(range.min, range.max);
  let y = randomInt(range.min, range.max);

  if (operation === "subtract" || operation === "divide") {
    if (y > x) {
      [x, y] = [y, x];
    }
    if (operation === "divide") {
      x = y * randomInt(1, Math.floor(range.max / y));
    }
  }

  return { x, y };
}

export function generateQuestion(
  template: QuestionTemplate,
  difficulty: Difficulty
): GeneratedQuestion {
  const { x, y } = generateValues(difficulty, template.operation);
  const correctAnswer = computeAnswer(x, y, template.operation);

  return {
    template_id: template.id,
    template: template.template,
    solution_template: template.solution_template,
    x,
    y,
    correct_answer: correctAnswer,
  };
}

export function formatQuestion(
  template: string,
  x: number,
  y: number
): string {
  return template.replace("{x}", String(x)).replace("{y}", String(y));
}

export function formatSolution(
  solutionTemplate: string,
  x: number,
  y: number,
  answer: number
): string {
  const formula = solutionTemplate
    .replace("x", String(x))
    .replace("y", String(y));
  return `${solutionTemplate} = ${formula} = ${answer}`;
}
