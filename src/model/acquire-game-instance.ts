import { AcquireGameState } from "./acquire-game-state";

export interface IAcquireGameInstance {
  id: string;
  randomSeed: number;
  playerIds: string[];
  hostId: string;
  state: AcquireGameState;
  isOpen?: boolean;
  createdDate?: number;
  /**
   * The number of tiles dealt to each player. When absent, the default
   * from GameConfig.tile.rackSize is used. Recorded test games pin the
   * rack size the recording was played with.
   */
  tileRackSize?: number;
}
