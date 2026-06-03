import { describe, expect, test } from "bun:test";
import { promoteFrontendDeployment } from "./promote-gitops-deploy.mjs";

const fixture = `
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app.kubernetes.io/version: "bootstrap"
  annotations:
    capstone.devops/source-revision: "bootstrap"
    capstone.devops/image-digest: "bootstrap"
    capstone.devops/pipeline-url: "bootstrap"
    capstone.devops/promoted-at: "bootstrap"
spec:
  template:
    metadata:
      labels:
        app.kubernetes.io/version: "bootstrap"
      annotations:
        capstone.devops/source-revision: "bootstrap"
        capstone.devops/image-digest: "bootstrap"
        capstone.devops/pipeline-url: "bootstrap"
        capstone.devops/promoted-at: "bootstrap"
    spec:
      containers:
        - name: desiremap-frontend
          image: registry.gitlab.com/strato-devops-final/desiremap-frontend:bootstrap
          env:
            - name: APP_VERSION
              value: "bootstrap"
            - name: APP_SOURCE_REVISION
              value: "bootstrap"
            - name: APP_IMAGE_DIGEST
              value: "bootstrap"
            - name: APP_PIPELINE_URL
              value: "bootstrap"
            - name: APP_BUILD_TIME
              value: "bootstrap"
`;

describe("promoteFrontendDeployment", () => {
  test("updates image, labels, annotations, and runtime evidence env vars", () => {
    const promoted = promoteFrontendDeployment(fixture, {
      frontendImageRef:
        "registry.gitlab.com/strato-devops-final/desiremap-frontend@sha256:abc123",
      imageDigest: "sha256:abc123",
      imageVersion: "main-deadbee",
      sourceRevision: "deadbeef",
      pipelineUrl: "https://gitlab.example/pipelines/1",
      promotedAt: "2026-06-03T00:00:00Z",
    });

    expect(promoted).toContain(
      "image: registry.gitlab.com/strato-devops-final/desiremap-frontend@sha256:abc123",
    );
    expect(promoted).toContain('app.kubernetes.io/version: "main-deadbee"');
    expect(promoted).toContain('capstone.devops/source-revision: "deadbeef"');
    expect(promoted).toContain('capstone.devops/image-digest: "sha256:abc123"');
    expect(promoted).toContain('value: "main-deadbee"');
    expect(promoted).toContain('value: "2026-06-03T00:00:00Z"');
  });
});
