import { PuzzleModifier } from '../puzzle-modifier';
import { IPuzzle } from '../../model/interfaces';
import { ClearHighlights } from './clear-highlight';

export class DeleteGridLine extends PuzzleModifier {
    constructor(private id: string) { super(); }

    exec(puzzle: IPuzzle) {
        if (puzzle?.grid?.decoration) {

            const pos = puzzle.grid.decoration.lines.findIndex(line => line.id === this.id);

            if (pos > -1) {

                let copy =  [...puzzle.grid.decoration.lines];
                copy.splice(pos, 1);
                puzzle.grid.decoration.lines = copy;

                new ClearHighlights().exec(puzzle);
            }
        }
    }
}