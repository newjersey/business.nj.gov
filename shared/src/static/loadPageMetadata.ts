import fs from "node:fs";
import path from "node:path";
import { convertPageMetadataMd } from "../markdownReader";
import type { PageMetadata } from "../types/types";
import { getContentDirectory } from "./contentDirectory";

const pageMetadataLinksDirectory = path.join(getContentDirectory(), "src", "page-metadata");

export const loadAllPageMetadata = (): PageMetadata[] => {
  const fileNames = fs.readdirSync(pageMetadataLinksDirectory);

  return fileNames.map((fileName) => {
    return loadPageMetadataByFileName(fileName);
  });
};

const loadPageMetadataByFileName = (fileName: string): PageMetadata => {
  const fullPath = path.join(pageMetadataLinksDirectory, `${fileName}`);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const fileNameWithoutMd = fileName.split(".json")[0];
  return convertPageMetadataMd(fileContents, fileNameWithoutMd);
};
