import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_STARTUP_ORGANIZATION_SLUGS, readStartupOrganizationSlugs } from "./startup-slug-allowlist";

const env = { S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH: "/etc/s3rch/startup-slugs.json" };
const named = /S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH/;
const read = (slugs: unknown) => readStartupOrganizationSlugs(env, () => JSON.stringify({ slugs }));

test("default startup organization slug pack is example and hyperme.sh", () => {
  assert.deepEqual(readStartupOrganizationSlugs({}, () => { throw Error("unreachable"); }), DEFAULT_STARTUP_ORGANIZATION_SLUGS);
});

test("configured slug pack merges with the defaults", () => {
  const readText = (path: string) => {
    assert.equal(path, "/etc/s3rch/startup-slugs.json");
    return JSON.stringify({ slugs: ["tenant-a", "hyperme.sh"] });
  };
  assert.deepEqual(readStartupOrganizationSlugs(env, readText), ["example", "hyperme.sh", "tenant-a"]);
  assert.deepEqual(read(["alpha"]), ["alpha", "example", "hyperme.sh"]);
  assert.deepEqual(read([]), DEFAULT_STARTUP_ORGANIZATION_SLUGS);
});

test("configured slug pack refuses malformed and duplicated packs and names the setting", () => {
  for (const text of ["{", "null", "[]", "{}", JSON.stringify(["tenant-a"]), JSON.stringify({ slugs: "tenant-a" }),
    ...[["tenant-a", "tenant-a"], ["Tenant-A"], [""], [7]].map((slugs) => JSON.stringify({ slugs }))]) {
    assert.throws(() => readStartupOrganizationSlugs(env, () => text), named);
  }
  assert.throws(() => readStartupOrganizationSlugs({ S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH: "relative" }, () => ""), named);
  assert.throws(() => readStartupOrganizationSlugs(env, () => { throw Error("missing"); }), named);
});
