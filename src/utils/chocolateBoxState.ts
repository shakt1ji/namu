export type BoxPhase = 'closed' | 'open' | 'finale';
export type HandPhase = 'idle' | 'reaching' | 'holding' | 'placing';

export interface ChocolateBoxState {
  boxPhase: BoxPhase;
  handPhase: HandPhase;
  totalCards: number;
  activeCardIndex: number | null;
  viewedIndices: number[];
  isFlipped: boolean;
  autoPlay: boolean;
}

export function createInitialChocolateBoxState(totalCards: number): ChocolateBoxState {
  return {
    boxPhase: 'closed',
    handPhase: 'idle',
    totalCards: Math.max(0, totalCards),
    activeCardIndex: null,
    viewedIndices: [],
    isFlipped: false,
    autoPlay: false,
  };
}

export function getNextUnviewedIndex(state: ChocolateBoxState): number | null {
  for (let i = 0; i < state.totalCards; i++) {
    if (!state.viewedIndices.includes(i)) {
      return i;
    }
  }
  return null;
}

export function getRemainingCount(state: ChocolateBoxState): number {
  return Math.max(0, state.totalCards - state.viewedIndices.length);
}

export function openGiftBox(state: ChocolateBoxState): ChocolateBoxState {
  if (state.boxPhase !== 'closed') return state;
  return {
    ...state,
    boxPhase: 'open',
    handPhase: 'idle',
  };
}

export function startPickupCard(state: ChocolateBoxState, index: number): ChocolateBoxState {
  if (index < 0 || index >= state.totalCards) return state;
  return {
    ...state,
    boxPhase: 'open',
    handPhase: 'reaching',
    activeCardIndex: index,
    isFlipped: false,
  };
}

export function finishPickupCard(state: ChocolateBoxState): ChocolateBoxState {
  if (state.activeCardIndex === null) return state;
  return {
    ...state,
    handPhase: 'holding',
  };
}

export function toggleCardFlip(state: ChocolateBoxState): ChocolateBoxState {
  if (state.handPhase !== 'holding' || state.activeCardIndex === null) return state;
  return {
    ...state,
    isFlipped: !state.isFlipped,
  };
}

export function startPlaceActiveCard(state: ChocolateBoxState): ChocolateBoxState {
  if (state.activeCardIndex === null) return state;
  return {
    ...state,
    handPhase: 'placing',
    isFlipped: false,
  };
}

export function finishPlaceActiveCard(state: ChocolateBoxState): ChocolateBoxState {
  if (state.activeCardIndex === null) return state;
  const viewed = state.viewedIndices.includes(state.activeCardIndex)
    ? state.viewedIndices
    : [...state.viewedIndices, state.activeCardIndex];

  const allViewed = viewed.length >= state.totalCards;
  return {
    ...state,
    viewedIndices: viewed,
    activeCardIndex: null,
    handPhase: 'idle',
    isFlipped: false,
    boxPhase: allViewed ? 'finale' : 'open',
    autoPlay: allViewed ? false : state.autoPlay,
  };
}

export function replayGiftBox(totalCards: number): ChocolateBoxState {
  return createInitialChocolateBoxState(totalCards);
}
