import fs from "node:fs";
import path from "node:path";
import type { CategoryItem } from "../types/types";
import { getContentDirectory } from "./contentDirectory";

const categoriesDirectory = path.join(getContentDirectory(), "src", "categories");

export const loadAllCategories = (): CategoryItem[] => {
  if (!fs.existsSync(categoriesDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(categoriesDirectory).filter((file) => file.endsWith(".json"));

  return fileNames.map((fileName) => {
    const fullPath = path.join(categoriesDirectory, fileName);
    return JSON.parse(fs.readFileSync(fullPath, "utf8")) as CategoryItem;
  });
};
