import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  accountsInServerGroup,
  getGatewayIp,
  insertAccount,
  parseConfig,
  removeAccount,
  saveLoggedInAccount,
  setGameServer,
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
    const rest = removeAccount([main, alt, third], alt);
    assert.deepEqual(rest, [main, third]);
    assert.deepEqual(insertAccount(rest, alt, 1), [main, alt, third]);
  });
});

describe("accounts of a server group", () => {
  const inCain = { ...main, serverGroup: 1 };
  const inSiroco = { ...main, password: "password3", serverGroup: 3 };

  it("keeps the same username in two groups apart", () => {
    const accounts = saveLoggedInAccount([inCain], inSiroco);
    assert.deepEqual(accounts, [inSiroco, inCain]);
    assert.deepEqual(accountsInServerGroup(accounts, 1), [inCain]);
    assert.deepEqual(accountsInServerGroup(accounts, 3), [inSiroco]);
    assert.deepEqual(removeAccount(accounts, inCain), [inSiroco]);
    assert.deepEqual(parseConfig({ accounts }), { accounts });
  });

  it("offers an old account in every group until it logs in to one", () => {
    assert.deepEqual(accountsInServerGroup([main], 1), [main]);
    assert.deepEqual(accountsInServerGroup([main], 3), [main]);
    const accounts = saveLoggedInAccount([main], inCain);
    assert.deepEqual(accounts, [inCain]);
    assert.deepEqual(accountsInServerGroup(accounts, 3), []);
  });

  it("lists each username once when the gateway has no groups", () => {
    assert.deepEqual(accountsInServerGroup([inSiroco, alt, inCain]), [
      inSiroco,
      alt,
    ]);
  });
});

describe("server addresses", () => {
  const old = { accounts: [], ip: "10.0.0.1", port: 9000 };

  it("keeps the gateway of an old config when a group has its own server", () => {
    const config = setGameServer(old, "10.0.0.3");
    assert.deepEqual(config, {
      ...old,
      gatewayIp: "10.0.0.1",
      ip: "10.0.0.3",
    });
    assert.equal(getGatewayIp(config), "10.0.0.1");
  });

  it("returns to the gateway address when the gateway gives none", () => {
    const config = setGameServer(setGameServer(old, "10.0.0.3"));
    assert.equal(config.ip, "10.0.0.1");
  });
});
