# Startup organization slug policy

Linked-login validation for TEST startup identity must agree with the organization
slug pack the deployment mounts. The browser never supplies slug policy; the
static client reads it at process startup only.

## Slug pack

`lib/identity/startup-slug-allowlist.ts` defines the default slugs `example` and
`hyperme.sh`. Deployments may extend the list with
`S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH` pointing at a JSON file of the form
`{"slugs": ["tenant-a"]}`. Pack slugs are merged with the defaults, so the pack
need not repeat them.

`readStartupOrganizationSlugs` parses that pack. An invalid path, unreadable
file, or malformed pack throws an error that names
`S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH`.

## Linked-login validation

`lib/identity/startup-linked-login.ts` calls `readStartupOrganizationSlugs` when
building the expected organization list for Entra-backed startup bindings.
`snapshotStartupLoginBinding` requires at least one organization. Each slug must
be in the merged list and appear once, in ascending order, with a distinct id,
the binding tenant, and admin or owner roles. GitHub and OIDC startup
providers keep an empty organization list.

Isolated vectors under `lib/identity/vectors/` pin the default two-organization
pack unless infra mounts a different slug file on TEST.

## Deployment

Slug policy is server-evaluated configuration. Do not add a `NEXT_PUBLIC_` build
input for organization slugs. Infra supplies `S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH`
when a tenant pack extends the defaults; see
[FyberLabs/infra](https://github.com/FyberLabs/infra) `config/` and
[docs/configuration.md](../configuration.md).