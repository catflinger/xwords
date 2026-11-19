import { PuzzleModifier } from '../puzzle-modifier';
import { IPuzzle } from '../../model/interfaces';
import { v4 as uuid } from "uuid";
import { SelectGridLine } from './select-grid-line';

export class AddGridLine extends PuzzleModifier {
    constructor(
        private bendiness: number,
        private cellIds: string[],
        private color: string,
        private selected: boolean = false
    ) {  super(); }

    exec(puzzle: IPuzzle) {
        if (puzzle?.grid?.decoration) {
            const id = uuid();  
            puzzle.grid.decoration.lines.push({
                id,
                color: this.color,
                bendiness: this.bendiness,
                cellIds: [...this.cellIds],
                selected:this.selected
            });

            if (this.selected) {
                new SelectGridLine(id).exec(puzzle);
            }
        }
    }
}