import { PuzzleModifier } from '../puzzle-modifier';
import { IPuzzle } from '../../model/interfaces';

export class UpdateGridLine extends PuzzleModifier {
    constructor(
        public lineId: string,
        public args: {
            bendiness?: number,
            cellIds?: string[],
        }
    ) {  super(); }

    exec(puzzle: IPuzzle) {
        if (puzzle) {
            
            let line = puzzle.grid.decoration.lines.find((line) => line.id === this.lineId);
            if (line) {
                if (this.args.bendiness !== undefined) {
                    line.bendiness = this.args.bendiness;
                }
                if (this.args.cellIds !== undefined) {
                    line.cellIds = [...this.args.cellIds];
                }
            }
        }
    }
}