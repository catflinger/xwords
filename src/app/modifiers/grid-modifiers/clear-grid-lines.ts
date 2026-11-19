import { PuzzleModifier } from '../puzzle-modifier';
import { IPuzzle } from '../../model/interfaces';
import { ClearShading } from './clear-shading';
import { ClearHighlights } from './clear-highlight';

export class ClearGridLines extends PuzzleModifier {
    exec(puzzle: IPuzzle) {
        if (puzzle?.grid?.decoration) {
            puzzle.grid.decoration.lines = [];
        }
        new ClearHighlights().exec(puzzle);
    }
}