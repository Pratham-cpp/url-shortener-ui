import { expect, it } from "vitest";
import { niceTop } from "./ClicksChart";

it.each([[0, 2], [1, 2], [2, 2], [3, 4], [5, 6], [9, 10], [10, 10], [11, 20], [45, 50], [70, 80], [99, 100], [101, 200], [4200, 5000]])(
  "axis for a maximum of %i ends at %i",
  (max, top) => {
    expect(niceTop(max)).toBe(top);
    expect(niceTop(max) % 2).toBe(0);
  },
);
