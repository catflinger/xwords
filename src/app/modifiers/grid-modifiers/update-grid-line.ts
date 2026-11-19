import { PuzzleModifier } from '../puzzle-modifier';
import { GridLineThickness, IPuzzle } from '../../model/interfaces';

export class UpdateGridLine extends PuzzleModifier {
    constructor(
        public lineId: string,
        public args: {
            tension?: number,
            cellIds?: string[],
            closed?: boolean,
            thickness?: GridLineThickness
        }
    ) {  super(); }

    exec(puzzle: IPuzzle) {
        if (puzzle) {
            
            let line = puzzle.grid.decoration.lines.find((line) => line.id === this.lineId);
            if (line) {
                if (this.args.tension !== undefined) {
                    line.tension = this.args.tension;
                }
                if (this.args.closed !== undefined) {
                    line.closed = this.args.closed;
                }
                if (this.args.cellIds !== undefined) {
                    line.cellIds = [...this.args.cellIds];
                }
                if (this.args.thickness !== undefined) {
                    line.thickness = this.args.thickness;
                }
            }
        }
    }
}