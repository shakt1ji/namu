import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialChocolateBoxState,
  openGiftBox,
  startPickupCard,
  finishPickupCard,
  toggleCardFlip,
  startPlaceActiveCard,
  finishPlaceActiveCard,
  getNextUnviewedIndex,
  getRemainingCount,
  replayGiftBox,
} from './chocolateBoxState';

test('chocolate box lifecycle progresses from closed to open to finale after all cards are viewed', () => {
  let state = createInitialChocolateBoxState(3);
  assert.equal(state.boxPhase, 'closed');
  assert.equal(getRemainingCount(state), 3);

  state = openGiftBox(state);
  assert.equal(state.boxPhase, 'open');
  assert.equal(getNextUnviewedIndex(state), 0);

  // Pick up card 0, hold, flip, place
  state = startPickupCard(state, 0);
  assert.equal(state.handPhase, 'reaching');
  assert.equal(state.activeCardIndex, 0);

  state = finishPickupCard(state);
  assert.equal(state.handPhase, 'holding');

  state = toggleCardFlip(state);
  assert.equal(state.isFlipped, true);
  state = toggleCardFlip(state);
  assert.equal(state.isFlipped, false);

  state = startPlaceActiveCard(state);
  assert.equal(state.handPhase, 'placing');

  state = finishPlaceActiveCard(state);
  assert.equal(state.handPhase, 'idle');
  assert.equal(state.activeCardIndex, null);
  assert.deepEqual(state.viewedIndices, [0]);
  assert.equal(getRemainingCount(state), 2);
  assert.equal(getNextUnviewedIndex(state), 1);

  // View cards 1 and 2
  state = finishPlaceActiveCard(startPlaceActiveCard(finishPickupCard(startPickupCard(state, 1))));
  assert.equal(state.boxPhase, 'open');
  assert.equal(getNextUnviewedIndex(state), 2);

  state = finishPlaceActiveCard(startPlaceActiveCard(finishPickupCard(startPickupCard(state, 2))));
  assert.equal(state.boxPhase, 'finale');
  assert.equal(getRemainingCount(state), 0);
  assert.equal(getNextUnviewedIndex(state), null);
  assert.equal(state.autoPlay, false);

  // Replay resets everything cleanly
  state = replayGiftBox(3);
  assert.equal(state.boxPhase, 'closed');
  assert.equal(state.viewedIndices.length, 0);
});

test('re-picking an already viewed card keeps finale/open invariants clean', () => {
  let state = createInitialChocolateBoxState(2);
  state = openGiftBox(state);
  state = finishPlaceActiveCard(startPlaceActiveCard(finishPickupCard(startPickupCard(state, 0))));
  state = finishPlaceActiveCard(startPlaceActiveCard(finishPickupCard(startPickupCard(state, 1))));
  assert.equal(state.boxPhase, 'finale');

  // User picks card 0 again from finale strip
  state = startPickupCard(state, 0);
  assert.equal(state.boxPhase, 'open');
  assert.equal(state.activeCardIndex, 0);

  state = finishPlaceActiveCard(startPlaceActiveCard(finishPickupCard(state)));
  assert.equal(state.boxPhase, 'finale');
  assert.deepEqual(state.viewedIndices, [0, 1]);
});
