const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const html = fs.readFileSync("bombardeirojogo.html", "utf8");

test("pause opens on the first pointer press and keeps keyboard activation", () => {
  assert.match(html, /\$\("pauseBtn"\)\.addEventListener\("pointerdown",openPauseFromPointer/);
  assert.match(html, /\$\("pauseBtn"\)\.addEventListener\("click",e=>\{if\(e\.detail===0\)openPauseFromPointer\(e\)\}\)/);
  assert.doesNotMatch(html, /\$\("pauseBtn"\)\.onclick=/);
});

test("joystick captures its pointer and continues tracking outside its base", () => {
  assert.match(html, /\$\("stick"\)\.setPointerCapture\(e\.pointerId\)/);
  assert.match(html, /window\.addEventListener\("pointermove",e=>\{if\(pointerMove===e\.pointerId\)updateStick\(e\)\}/);
  assert.match(html, /window\.addEventListener\("pointerup",e=>\{if\(pointerMove===e\.pointerId\)resetStick\(\)\}/);
  assert.match(html, /"lostpointercapture",e=>\{if\(pointerMove===e\.pointerId\)resetStick\(\)\}/);
});

test("direction buttons retain press while pointer capture is active", () => {
  assert.match(html, /btn\.setPointerCapture\(e\.pointerId\)/);
  assert.match(html, /btn\.addEventListener\("lostpointercapture",release\)/);
  assert.doesNotMatch(html, /btn\.addEventListener\("pointerleave",release\)/);
});

test("bomb and shop continue to activate on pointerdown", () => {
  assert.match(html, /\$\("bombBtn"\)\.addEventListener\("pointerdown"/);
  assert.match(html, /\$\("shopBtn"\)\.addEventListener\("pointerdown"/);
});

test("touch targets keep touch-action and receive expanded invisible hit areas", () => {
  assert.match(html, /\.control\{[^}]*touch-action:none/);
  assert.match(html, /#pauseBtn::before,#shopBtn::before,#bombBtn::before\{[^}]*inset:-10px/);
});
