import assert from "node:assert/strict";
import test from "node:test";
import { beadFits, beadLayout, braceletPalette, editBracelet, startingBoard, stoneById } from "./bracelet-board";

test("the bracelet guide example is editable and palette uses only placed stones", () => {
  const sample = editBracelet(startingBoard, {type:"sample"});
  assert.equal(sample.board.ids.length, 9);
  assert.equal(editBracelet(sample, {type:"sample"}), sample);
  assert.ok(sample.board.ids.every(id => stoneById.has(id)));
  assert.deepEqual(braceletPalette(sample.board.ids).map(part => part.percent), [0,0,11,22,67]);
  const one = editBracelet(sample, {type:"remove", index:3});
  assert.equal(one.board.ids.length, 8);
  assert.equal(one.board.ids[3], "lapis");
  assert.deepEqual(editBracelet(one, {type:"undo"}), sample);
  const removed = editBracelet(sample, {type:"clear"});
  assert.deepEqual(removed.board.ids, []);
  assert.deepEqual(editBracelet(removed, {type:"undo"}), sample);
  assert.deepEqual(editBracelet(sample, {type:"undo"}), startingBoard);
  assert.deepEqual(braceletPalette([]).map(p=>p.percent), [0,0,0,0,0]);
  assert.equal(braceletPalette(["lapis","clear-quartz","tiger-eye"]).reduce((sum,p)=>sum+p.percent,0),100);
});

test("shrinking the bracelet and clearing it can both be undone without losing the arrangement", () => {
  let state = startingBoard;
  for (let i=0; i < 18; i++) state = editBracelet(state,{type:"add", id:i % 2 ? "lapis":"clear-quartz"});
  assert.equal(editBracelet(state,{type:"add", id:"lapis"}),state);
  assert.equal(editBracelet(startingBoard,{type:"add", id:"unknown"}), startingBoard);
  assert.equal(editBracelet(startingBoard,{type:"undo"}), startingBoard);
  const fit = editBracelet(state,{type:"fit",size:14, count:13});
  assert.equal(fit.board.count,13);
  assert.deepEqual(fit.board.ids,state.board.ids.slice(0,13));
  const clear = editBracelet(fit,{type:"clear"});
  const undo = editBracelet(clear,{type:"undo"});
  assert.deepEqual(editBracelet(undo,{type:"undo"}),state);
  assert.deepEqual(startingBoard.board.ids,[]);
});

test("every supported bracelet size fits inside both the preview and export without bead overlap", () => {
  for (const group of Object.values(beadFits)) for (const n of Object.values(group).flat()) {
    const slots = beadLayout(n);
    assert.equal(slots.length,n);
    slots.forEach(({x,y,diameter},i) => {
      assert.ok(diameter > 0 && Math.min(x,y,1-x,1-y) > diameter/2);
      const next = slots[(i+1)%n];
      assert.ok(Math.hypot(next.x-x,next.y-y) >= diameter);
    });
  }
});
