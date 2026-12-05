export const GAME_CLASSES = ['4A', '4B', '4C', '5A', '5B', '6A'] as const;

export type GameClass = (typeof GAME_CLASSES)[number];
