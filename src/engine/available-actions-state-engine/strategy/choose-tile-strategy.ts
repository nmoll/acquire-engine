import {
  AvailableAction,
  AvailableActionType,
} from "../../../model/available-action";
import { Board } from "../../../model/board";
import { HotelManager } from "../../../model/hotel-manager";
import { AvailableActionStrategy } from "./available-action-strategy";
import { AvailablActionStrategyContext } from "./available-action-strategy-context";

export class ChooseTileStrategy implements AvailableActionStrategy {
  private board: Board;
  private hotelManager: HotelManager;

  constructor(private context: AvailablActionStrategyContext) {
    this.board = new Board(this.context.boardState);
    this.hotelManager = new HotelManager(this.context.boardState);
  }

  /**
   * A player who has no playable tiles skips tile placement for the turn.
   * In that case, this action must not block the other turn actions.
   */
  public isRequired() {
    return this.getAvailableAndUnavailableTiles().available.length > 0;
  }

  public getAvailableActions(): AvailableAction[] {
    if (this.context.turnContext.actionResult.type === "Turn Ended") {
      return [
        AvailableActionType.ChooseTile(this.getAvailableAndUnavailableTiles()),
      ];
    }

    return [];
  }

  private getAvailableAndUnavailableTiles(): {
    available: number[];
    unavailable: number[];
  } {
    const available: number[] = [];
    const unavailable: number[] = [];

    const tiles = this.context.tileState[this.context.currentPlayerId] ?? [];

    tiles.forEach((tile) => {
      if (this.isTilePlayable(tile)) {
        available.push(tile);
      } else {
        unavailable.push(tile);
      }
    });

    return {
      available,
      unavailable,
    };
  }

  private isTilePlayable(tile: number): boolean {
    if (
      this.board.isHotelStarter(tile) &&
      this.hotelManager.getInactiveHotels().length === 0
    ) {
      return false;
    }

    if (this.hotelManager.isDeadSquare(tile)) {
      return false;
    }

    return true;
  }
}
