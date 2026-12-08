import assert from "node:assert/strict";
import { test } from "node:test";

test("the functions entry loads, so a bad export fails before deploy", async () => {
  const loaded = await import("../index.js");
  assert.equal(typeof loaded.submitContactInquiry, "function");
  assert.equal(typeof loaded.getAccess, "function");
  assert.equal(typeof loaded.setMyPhoto, "function");
  for (const name of ["listUsers", "createUser", "updateUser", "setUserDisabled", "sendUserInvite", "listContactInquiries", "archiveContactInquiry", "restoreContactInquiry"]) assert.equal(typeof loaded[name], "function", name);
});
