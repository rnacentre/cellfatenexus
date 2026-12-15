# Deployment and rollback

The release target is `main` in [rnacentre/cellfatenexus](https://github.com/rnacentre/cellfatenexus). GitHub can redirect the project Pages URL to the organization's domain. The build includes both Nexus and its visualization engine in one static artifact.

1. Run `npm ci` and then `pnpm --dir vendor/cellfate-vis install --frozen-lockfile` with pnpm 9.5.0. Run the source checks, production build, browser tests and public scan. The viewer source, its original license and bundled fixtures live in `vendor/cellfate-vis/`. Check the tracked files for private material before release.
2. Verify `PAGES_BASE=/repository-name/ npm run build` under the project subpath and `PAGES_BASE=/ npm run build` at a root. Open and refresh an internal hash link in each.
3. Set the Pages source to GitHub Actions in Settings > Pages. Push `main` to deploy automatically. If the commit was pushed before Pages was configured, run the GitHub Pages workflow on `main` from the Actions tab. Use the default repository path or enter `/` for a verified root.
4. For a custom domain, check DNS ownership, conflicts and the target returned by the actual repository's Pages settings. Verify the domain with GitHub, then configure the confirmed CNAME target and HTTPS. Check TLS, resources, deep links and a missing-page route.
5. Confirm the deployed URL opens the portal and `#/visualization`. The workflow packages `dist` as a single tar to retain Zarr metadata files such as `.zarray`. The public scan validates checksums for all 331 listed fixtures. Verify an AnnData sample and TIFF loading on the deployed host. Online gallery datasets depend on access to the source URLs.
6. To roll back, dispatch from the last tested release ref or prepare a revert commit, using the same verified base. Confirm the deployed commit and core navigation.

The GitHub Pages environment should retain its normal deployment protections. No production keys are required. Public data and dependencies should be reviewed before every release.
