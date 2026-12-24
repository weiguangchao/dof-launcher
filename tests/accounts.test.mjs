import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  insertAccount,
  parseConfig,
  removeAccount,
} from "../src/service/accounts.ts";

const main = { username: "main001", password: "password1" };
const alt = { username: "alt0001", password: "password2" };

describe("parseConfig", () => {
  it("moves the single account of an old config into accounts", () => {
    assert.deepEqual(parseConfig({ ...main, ip: "10.0.0.1", port: 9000 }), {
      accounts: [main],
      ip: "10.0.0.1",
      port: 9000,
    });
  });

  it("keeps the server of an old config without an account", () => {
    assert.deepEqual(parseConfig({ ip: "10.0.0.1", port: 9000 }), {
      accounts: [],
      ip: "10.0.0.1",
      port: 9000,
    });
  });

  it("reads back a new config unchanged", () => {
    const config = {
      accounts: [main, { username: "nopass1" }],
      ip: "10.0.0.1",
      port: 9000,
    };
    assert.deepEqual(parseConfig(config), config);
  });

  it("puts the account saved by an old version first without duplicating it", () => {
    const changed = { ...alt, password: "changed12" };
    assert.deepEqual(parseConfig({ accounts: [main, alt], ...changed }), {
      accounts: [changed, main],
    });
  });

  it("drops malformed and repeated accounts", () => {
    const accounts = [null, "x", { password: "p" }, { username: "" }, main];
    assert.deepEqual(parseConfig({ accounts: [...accounts, main] }), {
      accounts: [main],
    });
  });

  it("treats anything but an object as empty", () => {
    for (const input of [null, [], "text", 1]) {
      assert.deepEqual(parseConfig(input), { accounts: [] });
    }
  });
});

describe("account list", () => {
  it("moves a logged-in account to the front", () => {
    assert.deepEqual(insertAccount([main, alt], alt), [alt, main]);
  });

  it("forgets the password when saved without one", () => {
    const forgotten = { username: main.username };
    assert.deepEqual(insertAccount([main, alt], forgotten), [forgotten, alt]);
  });

  it("restores a removed account at its old position", () => {
    const third = { username: "third01" };
    const rest = removeAccount([main, alt, third], alt.username);
    assert.deepEqual(rest, [main, third]);
    assert.deepEqual(insertAccount(rest, alt, 1), [main, alt, third]);
  });
});
