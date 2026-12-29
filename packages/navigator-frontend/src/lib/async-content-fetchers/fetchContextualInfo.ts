import { convertContextualInfoMd } from "@businessnjgov/shared";
import type { ContextualInfo } from "@businessnjgov/shared/types";

export const fetchContextualInfo = async (id: string): Promise<ContextualInfo> => {
  try {
    const fileContent = await import(
      `@businessnjgov/content/display-content/contextual-information/${id}.md`
    );
    return convertContextualInfoMd(fileContent.default);
  } catch {
    return {
      isVisible: false,
      header: "Content Not Found",
      markdown: "",
    };
  }
};
