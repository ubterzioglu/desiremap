import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return value;
}

function replaceLineScalar(yaml, key, value) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^\\s*${escapedKey}:\\s*).*$`, "gm");
  if (!pattern.test(yaml)) {
    throw new Error(`Cannot find YAML scalar key ${key}`);
  }
  return yaml.replace(pattern, `$1"${value}"`);
}

function replaceEnvValue(yaml, name, value) {
  const pattern = new RegExp(`(\\n\\s*- name: ${name}\\n\\s*value: ).*`, "g");
  if (!pattern.test(yaml)) {
    throw new Error(`Cannot find env var ${name}`);
  }
  return yaml.replace(pattern, `$1"${value}"`);
}

function replaceContainerImage(yaml, containerName, imageRef) {
  const pattern = new RegExp(
    `(\\n\\s*- name: ${containerName}\\n(?:\\s+[^\\n]*\\n)*?\\s+image: )[^\\n]+`,
    "m",
  );
  if (!pattern.test(yaml)) {
    throw new Error(`Cannot find container image for ${containerName}`);
  }
  return yaml.replace(pattern, `$1${imageRef}`);
}

export function promoteFrontendDeployment(yaml, values) {
  let nextYaml = yaml;
  nextYaml = replaceContainerImage(nextYaml, "desiremap-frontend", values.frontendImageRef);
  nextYaml = replaceLineScalar(nextYaml, "app.kubernetes.io/version", values.imageVersion);
  nextYaml = replaceLineScalar(nextYaml, "capstone.devops/source-revision", values.sourceRevision);
  nextYaml = replaceLineScalar(nextYaml, "capstone.devops/image-digest", values.imageDigest);
  nextYaml = replaceLineScalar(nextYaml, "capstone.devops/pipeline-url", values.pipelineUrl);
  nextYaml = replaceLineScalar(nextYaml, "capstone.devops/promoted-at", values.promotedAt);
  nextYaml = replaceEnvValue(nextYaml, "APP_VERSION", values.imageVersion);
  nextYaml = replaceEnvValue(nextYaml, "APP_SOURCE_REVISION", values.sourceRevision);
  nextYaml = replaceEnvValue(nextYaml, "APP_IMAGE_DIGEST", values.imageDigest);
  nextYaml = replaceEnvValue(nextYaml, "APP_PIPELINE_URL", values.pipelineUrl);
  nextYaml = replaceEnvValue(nextYaml, "APP_BUILD_TIME", values.promotedAt);
  return nextYaml;
}

function main() {
  const deployRepo = process.argv[2];
  if (!deployRepo) {
    throw new Error("Usage: node scripts/promote-gitops-deploy.mjs <deploy-repo-dir>");
  }

  const manifest = requireEnv("DEPLOY_FRONTEND_MANIFEST");
  const manifestPath = path.join(deployRepo, manifest);
  const values = {
    frontendImageRef: requireEnv("FRONTEND_IMAGE_REF"),
    imageDigest: requireEnv("FRONTEND_IMAGE_DIGEST"),
    imageVersion: requireEnv("IMAGE_VERSION"),
    sourceRevision: requireEnv("APP_SOURCE_REVISION"),
    pipelineUrl: requireEnv("APP_PIPELINE_URL"),
    promotedAt: requireEnv("APP_BUILD_TIME"),
  };

  const yaml = fs.readFileSync(manifestPath, "utf8");
  const promoted = promoteFrontendDeployment(yaml, values);
  fs.writeFileSync(manifestPath, promoted);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
