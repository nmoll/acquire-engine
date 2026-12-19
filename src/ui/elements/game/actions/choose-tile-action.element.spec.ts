import { beforeEach, describe, expect, it } from "vitest";
import { AvailableActionType } from "../../../../model/available-action";
import { TestBed } from "../../../test/test-bed";
import { ChooseTileActionElement } from "./choose-tile-action.element";

describe(ChooseTileActionElement.name, () => {
  let el: ChooseTileActionElement;

  beforeEach(() => {
    el = TestBed.configureTestingEnvironment({
      element: "acquire-choose-tile-action",
    });
    el.selectedTile = null;
  });

  it("should prompt the player to choose a tile", async () => {
    el.action = AvailableActionType.ChooseTile({
      available: [1, 2],
      unavailable: [],
    });
    await el.updateComplete;

    expect(el.shadowRoot?.textContent).toContain("Choose a tile to place");
  });

  it("should inform the player when no tiles can be placed", async () => {
    el.action = AvailableActionType.ChooseTile({
      available: [],
      unavailable: [1, 2],
    });
    await el.updateComplete;

    expect(el.shadowRoot?.textContent).toContain(
      "No tiles can be placed this turn",
    );
  });
});
