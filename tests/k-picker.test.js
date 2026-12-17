// node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { byAddress } from "../vscode-layout/mods/k-picker/address.js";
import { givenRows, matches } from "../vscode-layout/mods/k-picker/given.js";

test("byAddress:位址的一部分、別台的完整位址、這台的 <機器>/位址", () => {
  assert.equal(byAddress("t10t", "t10t"), true);
  assert.equal(byAddress("t10t", "T10"), true, "不分大小寫、一部分也算");
  assert.equal(byAddress("laptop/t1g", "laptop/t1g"), true);
  assert.equal(byAddress("laptop/t1g", "t1g"), true);
  assert.equal(byAddress("t10t", "back/t10t"), true, "這台的:不知道別台叫這台什麼,斜線前面不管");
  assert.equal(byAddress("laptop/t1g", "back/t1g"), false, "別台的要對上機器名");
  assert.equal(byAddress("t10t", "back/"), false);
  assert.equal(byAddress("t10t", ""), false);
  assert.equal(byAddress("t10t", "my app"), false, "有空白的是名字,不是位址");
  assert.equal(byAddress(null, "t1"), false);
});

test("givenRows:別的 mod 給的名字;沒有、格式不對的略過", () => {
  const rows = { t1: { name: " 12-修登入 頁 ", tag: "DOING", color: "ansi3" }, t2: "x", t3: { name: 5 }, "back/t4": { tag: "REVIEW" } };
  assert.deepEqual(givenRows(rows, ["t1", "t2", "t3", "t9", "back/t4"]), [
    { name: "12-修登入 頁", tag: "DOING", color: "ansi3" }, { name: null, tag: "REVIEW", color: null }]);
  assert.deepEqual(givenRows(undefined, ["t1"]), []);
});

test("matches:每個字都要有,順序、大小寫不管", () => {
  const texts = ["my-app", "#12", "claude", null, "12-修登入頁 Login", "DOING"];
  for (const q of ["登入", "login", "my-app 登入", "登入 my-app", "doing 12", "#12", "登入 "]) assert.equal(matches(texts, q), true, q);
  assert.equal(matches(texts, "登入 other"), false);
});
