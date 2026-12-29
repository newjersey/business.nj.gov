import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { getContentDirectory } from "./contentDirectory";

export interface WebflowLicenseCard {
  id: string;
  webflowId?: string;
  urlSlug: string;
  name: string;
  displayname?: string;
  webflowName?: string;
  filename: string;
  callToActionLink?: string;
  callToActionText?: string;
  agencyId?: string;
  agencyAdditionalContext?: string;
  agencyWebsite?: string;
  divisionPhone?: string;
  industryId?: string;
  webflowType?: string;
  licenseCertificationClassification: string;
  summaryDescriptionMd?: string;
  contentMd: string;
  displayOnStaticSite?: boolean | string;
  formName?: string;
  webflowIndustry?: string;
  [key: string]: unknown;
}

const contentRoot = path.join(getContentDirectory(), "src");
const webflowLicenseDirectory = path.join(contentRoot, "webflow-licenses");
const licenseTasksDirectory = path.join(contentRoot, "roadmaps", "license-tasks");
const municipalDirectory = path.join(contentRoot, "roadmaps", "municipal-tasks");
const tasksAllDirectory = path.join(contentRoot, "roadmaps", "tasks");

const convertLicenseMd = (mdContents: string, filename: string): WebflowLicenseCard => {
  const matterResult = matter(mdContents);
  return {
    ...matterResult.data,
    contentMd: matterResult.content,
    filename,
  } as WebflowLicenseCard;
};

const loadDirectory = (directory: string): WebflowLicenseCard[] => {
  if (!fs.existsSync(directory)) {
    throw new Error(
      `loadAllLicenses: content directory not found at ${directory} — a source directory was renamed or removed`,
    );
  }
  return fs.readdirSync(directory).map((fileName) => {
    const fileContents = fs.readFileSync(path.join(directory, fileName), "utf8");
    return convertLicenseMd(fileContents, fileName.split(".md")[0]);
  });
};

const dedupeByWebflowId = (licenses: WebflowLicenseCard[]): WebflowLicenseCard[] => {
  const seen = new Set<string>();
  const result: WebflowLicenseCard[] = [];
  for (const license of licenses) {
    if (license.webflowId === undefined || license.webflowId === "") {
      result.push(license);
      continue;
    }
    if (seen.has(license.webflowId)) {
      // biome-ignore lint/suspicious/noConsole: build-time content warning for CMS authors; shared has no logger
      console.warn(
        `loadAllLicenses: duplicate webflowId ${license.webflowId} on ${license.filename} — skipping`,
      );
      continue;
    }
    seen.add(license.webflowId);
    result.push(license);
  }
  return result;
};

export const loadAllLicenses = (): WebflowLicenseCard[] => {
  const combined = [
    ...loadDirectory(webflowLicenseDirectory),
    ...loadDirectory(licenseTasksDirectory),
    ...loadDirectory(municipalDirectory),
    ...loadDirectory(tasksAllDirectory).filter(
      (license) => license.displayOnStaticSite === true || license.displayOnStaticSite === "true",
    ),
  ];
  return dedupeByWebflowId(combined);
};
