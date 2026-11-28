import { after, before, beforeEach, describe, test } from "node:test";
import { readFileSync } from "node:fs";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { ref, get, set, remove } from "firebase/database";
import { ref as sref, uploadBytes } from "firebase/storage";

const root = new URL("../", import.meta.url);
let env;

const ad = (uid, overrides = {}) => ({
  category: "Gadget", pilihan: "Bekas", merk: "Acme", title: "Phone", describe: "Good",
  price: "100000", name: "Seller", phone: "08123", location: "Bandung",
  imageurl: "https://firebasestorage.googleapis.com/v0/b/demo/o/uploads%2Fa.jpg?alt=media",
  userId: uid, ...overrides,
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-electro-goods",
    database: { rules: readFileSync(new URL("database.rules.json", root), "utf8") },
    storage: { rules: readFileSync(new URL("storage.rules", root), "utf8") },
  });
});
beforeEach(async () => { await env.clearDatabase(); });
after(async () => { await env.cleanup(); });

const db = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).database();

describe("Iklan (database)", () => {
  test("owner can create a valid ad, signed-in users can read it", async () => {
    await assertSucceeds(set(ref(db("alice"), "Iklan/a1"), ad("alice")));
    await assertSucceeds(get(ref(db("bob"), "Iklan")));
  });

  test("guests cannot read ads", async () => {
    await assertFails(get(ref(db(null), "Iklan")));
  });

  test("cannot create an ad on behalf of someone else", async () => {
    await assertFails(set(ref(db("mallory"), "Iklan/a1"), ad("alice")));
  });

  test("other users cannot overwrite or delete an ad", async () => {
    await set(ref(db("alice"), "Iklan/a1"), ad("alice"));
    await assertFails(set(ref(db("mallory"), "Iklan/a1"), ad("mallory")));
    await assertFails(remove(ref(db("mallory"), "Iklan/a1")));
    await assertSucceeds(remove(ref(db("alice"), "Iklan/a1")));
  });

  test("rejects oversized or wrongly typed fields", async () => {
    await assertFails(set(ref(db("alice"), "Iklan/a1"), ad("alice", { title: "x".repeat(101) })));
    await assertFails(set(ref(db("alice"), "Iklan/a2"), ad("alice", { describe: "x".repeat(5001) })));
    await assertFails(set(ref(db("alice"), "Iklan/a3"), ad("alice", { price: 100 })));
  });

  test("rejects unknown fields", async () => {
    await assertFails(set(ref(db("alice"), "Iklan/a1"), ad("alice", { isAdmin: true })));
  });

  test("image url must point to Firebase Storage over https", async () => {
    await assertFails(set(ref(db("alice"), "Iklan/a1"), ad("alice", { imageurl: "javascript:alert(1)" })));
    await assertFails(set(ref(db("alice"), "Iklan/a2"), ad("alice", { imageurl: "https://evil.example/track.png" })));
  });
});

describe("uploads (storage)", () => {
  const st = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).storage();

  test("signed-in user can upload a small image", async () => {
    await assertSucceeds(uploadBytes(sref(st("alice"), "uploads/a.jpg"), new Uint8Array(10), { contentType: "image/jpeg" }));
  });

  test("rejects non-images, guests and other paths", async () => {
    await assertFails(uploadBytes(sref(st("alice"), "uploads/a.html"), new Uint8Array(10), { contentType: "text/html" }));
    await assertFails(uploadBytes(sref(st(null), "uploads/b.jpg"), new Uint8Array(10), { contentType: "image/jpeg" }));
    await assertFails(uploadBytes(sref(st("alice"), "other/c.jpg"), new Uint8Array(10), { contentType: "image/jpeg" }));
  });
});
