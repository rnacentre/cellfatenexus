# Deployment and rollback

No remote, target branch, GitHub Pages site or custom domain was configured. The candidate `cellfate.bio-it.tech` needs ownership and destination confirmation. The existing visualization deployment is independent.

1. Run a clean install, validation, build, browser tests and public scan. Check the tracked file list and history for private material before configuring a remote.
2. Verify `PAGES_BASE=/repository-name/ npm run build` under the project subpath and `PAGES_BASE=/ npm run build` at a root. Open and refresh an internal hash link in each.
3. After release approval, set GitHub Pages to GitHub Actions and bind the confirmed repository and branch. Dispatch the prepared Pages workflow. Use the default repository path or enter `/` for a verified root.
4. For a custom domain, check DNS ownership, conflicts and the target returned by the actual repository's Pages settings. Verify the domain with GitHub, then configure the confirmed CNAME target and HTTPS. Check TLS, resources, deep links and a missing-page route.
5. To roll back, dispatch from the last tested release ref or prepare a new revert commit, using the same verified base. Confirm the live deployment URL, commit, HTTPS and core navigation.

The GitHub Pages environment should retain its normal deployment protections. No production keys are required. Public data and dependencies should be reviewed before every release.
