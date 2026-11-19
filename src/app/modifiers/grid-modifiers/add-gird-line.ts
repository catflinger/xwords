import { PuzzleModifier } from '../puzzle-modifier';
import { IPuzzle } from '../../model/interfaces';
import { v4 as uuid } from "uuid";

export class AddGridLine extends PuzzleModifier {
    constructor(
        private bendiness: number,
        private cellIds: string[],
    ) {  super(); }

    exec(puzzle: IPuzzle) {
        if (puzzle?.grid?.decoration) {
            puzzle.grid.decoration.lines.push({
                id: uuid(),
                color: "red",
                bendiness: this.bendiness,
                cellIds: [...this.cellIds],
                selected: false
            });
        }
    }
}