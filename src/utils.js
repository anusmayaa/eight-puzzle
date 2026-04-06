import { isSolvable } from './AStarLogic';

export function shuffle() {
  let arr;
  do {
    arr = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5);
  } while (!isSolvable(arr));
  return arr;
}
