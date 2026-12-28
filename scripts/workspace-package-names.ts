const INTERNAL_PACKAGE_PREFIXES = ["@businessnjgovnavigator/", "@businessnjgov/"];

export const isInternalWorkspacePackage = (name: string): boolean =>
  INTERNAL_PACKAGE_PREFIXES.some((prefix) => name.startsWith(prefix));
