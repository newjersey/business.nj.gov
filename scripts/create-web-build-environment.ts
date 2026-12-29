import { serializeWebBuildEnvironment } from "../packages/navigator-frontend/buildEnvironment";

process.stdout.write(serializeWebBuildEnvironment(process.env));
