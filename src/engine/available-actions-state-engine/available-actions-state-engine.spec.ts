import { describe, expect, it } from "vitest";
import { AvailableActionType } from "../../model/available-action";
import { PlayerActionResult } from "../../model/player-action-result";
import { TurnContext } from "../../model/turn-context";
import { BoardStateFactory } from "../../test/factory/board-state.factory";
import { AvailableActionsStateEngine } from "./available-actions-state-engine";

/**
 * All 7 hotel chains are active (2 tiles each). The lone tile at 4D makes
 * every tile in the player's rack a "hotel starter".
 */
const allChainsActiveBoard = BoardStateFactory.createBoardState(`
  - - - - - - - - - - - -
  - - - - - - - - - - - -
  - - - - - - - - - - - -
  - - - 0 - - - - - - - -
  - - - - - - - - - - - -
  - - - - - - - - - - - -
  A C F I L T W - - - - -
  A C F I L T W - - - - -
  - - - - - - - - - - - -
`);

/** Same board, but Continental is inactive, so new chains can be started. */
const chainAvailableBoard = BoardStateFactory.createBoardState(`
  - - - - - - - - - - - -
  - - - - - - - - - - - -
  - - - - - - - - - - - -
  - - - 0 - - - - - - - -
  - - - - - - - - - - - -
  - - - - - - - - - - - -
  A - F I L T W - - - - -
  A - F I L T W - - - - -
  - - - - - - - - - - - -
`);

/** 3D, 5D, 4C, 4E — all adjacent to the lone 4D tile, away from any chain. */
const hotelStarterTiles = [38, 40, 27, 51];

const turnStartContext = (): TurnContext => ({
  playerIds: ["1", "2"],
  actionResult: PlayerActionResult.TurnEnded("1"),
  mergeContext: null,
  turnLog: [],
});

describe("AvailableActionsStateEngine", () => {
  it("should only offer choosing a tile while the player has a playable tile", () => {
    const result = AvailableActionsStateEngine.computeState(
      allChainsActiveBoard,
      {},
      { 1: 6000 },
      { 1: [40, 71] },
      turnStartContext(),
      "1",
    );

    expect(result).toEqual([
      AvailableActionType.ChooseTile({
        available: [71],
        unavailable: [40],
      }),
    ]);
  });

  it("should allow ending the turn when every tile would form an eighth corporation", () => {
    const result = AvailableActionsStateEngine.computeState(
      allChainsActiveBoard,
      {},
      { 1: 0 },
      { 1: hotelStarterTiles },
      turnStartContext(),
      "1",
    );

    expect(result).toEqual([
      AvailableActionType.ChooseTile({
        available: [],
        unavailable: hotelStarterTiles,
      }),
      AvailableActionType.ChooseEndTurn(),
    ]);
  });

  it("should allow purchasing shares when no tile can be placed", () => {
    const result = AvailableActionsStateEngine.computeState(
      allChainsActiveBoard,
      {},
      { 1: 6000 },
      { 1: hotelStarterTiles },
      turnStartContext(),
      "1",
    );

    expect(result).toEqual([
      AvailableActionType.ChooseTile({
        available: [],
        unavailable: hotelStarterTiles,
      }),
      AvailableActionType.ChooseShares([
        { hotelChain: "American", price: 300 },
        { hotelChain: "Continental", price: 400 },
        { hotelChain: "Festival", price: 300 },
        { hotelChain: "Imperial", price: 400 },
        { hotelChain: "Worldwide", price: 300 },
        { hotelChain: "Tower", price: 200 },
        { hotelChain: "Luxor", price: 200 },
      ]),
      AvailableActionType.ChooseEndTurn(),
    ]);
  });

  it("should offer hotel starters as playable tiles while a chain is available to start", () => {
    const result = AvailableActionsStateEngine.computeState(
      chainAvailableBoard,
      {},
      { 1: 0 },
      { 1: hotelStarterTiles },
      turnStartContext(),
      "1",
    );

    expect(result).toEqual([
      AvailableActionType.ChooseTile({
        available: hotelStarterTiles,
        unavailable: [],
      }),
    ]);
  });
});
