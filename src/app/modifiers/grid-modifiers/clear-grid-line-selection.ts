import { PuzzleModifier } from '../puzzle-modifier';
import { IPuzzle } from '../../model/interfaces';
import { SpotClear } from './spot-clear';
import { ClearShading } from './clear-shading';
import { ClearHighlights } from './clear-highlight';

export class ClearGridLineSelection extends PuzzleModifier {
    constructor() {  super(); }

    exec(puzzle: IPuzzle) {
        if (puzzle?.grid?.decoration) {
            puzzle.grid.decoration.lines.forEach(line => line.selected = false);
            new ClearHighlights().exec(puzzle);
        }
    }
}