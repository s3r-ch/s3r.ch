# Startup organization slug policy

Linked-login validation for TEST startup identity must agree with the organization
slug pack the deployment mounts. The browser never supplies slug policy; the
static client reads it at process startup only.

## Slug pack

`lib/identity/startup-slug-allowlist.ts` defines the default slugs `example` and
`hyperme.sh`. Deployments may override the list with
`S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH` pointing at a JSON file that contains a
string array of slugs. The override must still include both default slugs.

`readStartupOrganizationSlugs` parses that pack. Invalid paths or JSON refuse
startup linked-login validation.

## Linked-login validation

`lib/identity/startup-linked-login.ts` calls `readStartupOrganizationSlugs` when
building the expected organization list for Entra-backed startup bindings.
`snapshotStartupLoginBinding` requires the response organizations to match the
pack order, ids, tenant, and admin or owner roles. GitHub and OIDC startup
providers keep an empty organization list.

Isolated vectors under `lib/identity/vectors/` pin the default two-organization
pack unless infra mounts a different slug file on TEST.

## Deployment

Slug policy is server-evaluated configuration. Do not add a `NEXT_PUBLIC_` build
input for organization slugs. Infra supplies `S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH`
when a tenant pack extends the defaults; see
[FyberLabs/infra](https://github.com/FyberLabs/infra) `config/` and
[docs/configuration.md](../configuration.md).