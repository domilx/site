import assert from "node:assert/strict";
import test from "node:test";
import { field } from "../lib/field.ts";

test("each frame fits its grid and leaves a gap at the resting point", () => {
  for (const [columns, rows] of [
    [96, 7],
    [340, 7],
    [96, 57],
    [220, 60],
    [340, 110],
  ]) {
    const frame = field(columns, rows, 0);
    const lines = frame.split("\n");
    assert.equal(lines.length, rows);
    for (const line of lines) {
      assert.equal(line.length, columns);
      assert.match(line, /^[ -~]+$/);
      assert.equal(line[columns / 2], " ");
    }
    assert.ok(lines.some((row) => row.trim().length > columns / 2));
  }
});

test("time, pointer movement and a tap each change the text", () => {
  const frame = field(220, 60, 0);
  assert.equal(frame, field(220, 60, 0));
  assert.notEqual(frame, field(220, 60, 1));
  assert.notEqual(frame, field(220, 60, 0, 0.2, 0.7));
  assert.notEqual(frame, field(220, 60, 0, 0.5, 0.5, 0.4));
});

test("the fields almost touch, then break apart and loop", () => {
  function gapAt(time) {
    const rows = field(220, 60, time).split("\n");
    let gap = 0;
    for (let column = 109; column >= 0; column--) {
      if (rows.some((line) => line[column] !== " ")) break;
      gap++;
    }
    return gap;
  }
  assert.ok(gapAt(0) > 10);
  assert.ok(gapAt(1.95) > 0 && gapAt(1.95) <= 3);
  assert.ok(gapAt(3.5) > 10);
  assert.equal(field(220, 60, 0), field(220, 60, 2 * Math.PI));
});

test("the moving streams keep both margins occupied and the text clear", () => {
  for (const [width, height, gutter] of [[100, 130, 5], [300, 110, 14]]) {
    for (const focus of [0.15, 0.5, 0.85]) {
      const stream = field(width, height, 2, focus, 0.8, 0.3, {
        top: -1, bottom: -0.4, center: 0.5, gather: 1, gutter, landing: false,
      }).split("\n");
      assert.ok(stream.some(line => line.slice(0, gutter).trim()));
      assert.ok(stream.some(line => line.slice(-gutter).trim()));
      assert.ok(stream.every(line => !line.slice(gutter, -gutter).trim()));
    }
  }
});

test("the streams open up only below the contact links", () => {
  for (const gather of [1, 0.75, 0.5, 0.25, 0]) {
    const rows = field(100, 120, 3, 0.35, 0.65, -1, {
      top: 0.7, bottom: 0.99, center: 0.73, gather, gutter: 5, landing: true,
    }).split("\n");
    assert.ok(rows.slice(0, 83).every(line => !line.slice(5, -5).trim()));
    if (gather === 0) assert.ok(rows.some(line => line[35] !== " "));
  }
});
