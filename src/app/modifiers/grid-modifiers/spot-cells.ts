import { PuzzleModifier } from '../puzzle-modifier';
import { IPuzzle } from '../../model/interfaces';
import { GridCell } from 'src/app/model/puzzle-model/grid-cell';

export class SpotCells extends PuzzleModifier {
    constructor(private cellIds: readonly string[]) {  super(); }

    exec(puzzle: IPuzzle) {
        if (puzzle && puzzle.grid) {

            // find the cells to spotlight
            const cells = puzzle.grid.cells.filter(c => this.cellIds.includes(c.id));

            cells.forEach(cell => {
                    this.spotlight(cell);
            });
        }
    }
}