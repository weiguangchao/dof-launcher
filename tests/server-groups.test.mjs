import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  parseServerGroups,
  pickServerGroup,
} from "../src/service/server-groups.ts";

const groups = [
  { id: 1, name: "卡恩" },
  { id: 3, name: "希洛克" },
];

describe("parseServerGroups", () => {
  it("reads the list in the gateway's order", () => {
    const body = JSON.stringify({ code: 0, msg: "success", data: groups });
    assert.deepEqual(parseServerGroups(200, body), groups);
  });

  it("treats a gateway without the endpoint as having no groups", () => {
    assert.deepEqual(parseServerGroups(404, "404 page not found"), []);
  });

  it("rejects anything else", () => {
    for (const body of ["", "null", '{"code":-1}', '{"code":0,"data":[1]}']) {
      assert.throws(() => parseServerGroups(200, body));
    }
  });
});

describe("pickServerGroup", () => {
  it("keeps the last choice while it still exists", () => {
    assert.equal(pickServerGroup(groups, 3), 3);
    assert.equal(pickServerGroup(groups, 2), 1);
    assert.equal(pickServerGroup(groups), 1);
    assert.equal(pickServerGroup([], 3), undefined);
  });
});
