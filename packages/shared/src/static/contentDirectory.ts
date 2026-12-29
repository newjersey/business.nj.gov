import path from "node:path";

export const getContentDirectory = (): string => {
  const cwd = process.cwd();
  const packageName = path.basename(cwd);
  if (packageName === "content" && path.basename(path.dirname(cwd)) === "packages") {
    return cwd;
  }
  if (
    ["shared", "navigator-frontend", "navigator-backend"].includes(packageName) &&
    path.basename(path.dirname(cwd)) === "packages"
  ) {
    return path.join(cwd, "..", "content");
  }
  if (["api", "shared", "web"].includes(packageName)) {
    return path.join(cwd, "..", "packages", "content");
  }
  return path.join(cwd, "packages", "content");
};
