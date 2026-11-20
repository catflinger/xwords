import { PuzzleModifier } from '../puzzle-modifier';
import { IPuzzle } from '../../model/interfaces';
import { v4 as uuid } from "uuid";
import { SelectGridLine } from './select-grid-line';

export class AddGridLine extends PuzzleModifier {
    constructor(
        private tension: number,
        private cellIds: string[],
        private color: string,
        private closed: boolean = false,
        private selected: boolean = false
    ) {  super(); }

    exec(puzzle: IPuzzle) {
        if (puzzle?.grid?.decoration) {
            const id = uuid();  
            puzzle.grid.decoration.lines.push({
                id,
                color: this.color,
                tension: this.tension,
                cellIds: [...this.cellIds],
                closed: this.closed,
                selected:this.selected,
                thickness: "medium",
                lineStyle: "solid",
                lineType: "curved"
            });

            if (this.selected) {
                new SelectGridLine(id).exec(puzzle);
            }
        }
    }
}