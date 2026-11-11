- source_spec: `D:\LapTrinhWebFinalTerm\FE_Web_Project\_bmad-output\implementation-artifacts\spec-render-docker-deployment.md`
  summary: Add a Docker build verification step to `.github/workflows/deploy.yml` and document Docker build/run commands in `README.md`.
  evidence: `.github/workflows/deploy.yml` currently only verifies `npm run build` on the host runner before triggering the Render deploy hook, and `README.md` still has the stock Vite template text.
