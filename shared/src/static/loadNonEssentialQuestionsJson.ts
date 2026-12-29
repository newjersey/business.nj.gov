import fs from "node:fs";
import path from "node:path";
import type { NonEssentialQuestion } from "../types";
import { getContentDirectory } from "./contentDirectory";

const NonEssentialQuestionsJsonPathTest = path.join(
  getContentDirectory(),
  "src",
  "roadmaps",
  "nonEssentialQuestions.json",
);

export const loadNonEssentialQuestionsJsonForTest = (): NonEssentialQuestion[] => {
  return JSON.parse(fs.readFileSync(NonEssentialQuestionsJsonPathTest, "utf8"))
    .nonEssentialQuestionsArray;
};
