import { PuzzleModifier } from '../puzzle-modifier';
import { IPuzzle } from '../../model/interfaces';
import { SpotCells } from './spot-cells';
import { ClearShading } from './clear-shading';
import { HighlightCells } from './highlight-cells';
import { ClearHighlights } from './clear-highlight';

export class SelectGridLine extends PuzzleModifier {
    constructor(private id: string) {  super(); }

    exec(puzzle: IPuzzle) {
        if (puzzle?.grid?.decoration) {
            const lines = puzzle.grid.decoration.lines;

            lines.forEach(line => line.selected = false);

            const target = lines.find(line => line.id === this.id);

            if (target) {
                target.selected = true;
                new ClearHighlights().exec(puzzle);
                new HighlightCells(target.cellIds.map(cellId => puzzle.grid.cells.find(c => c.id === cellId))).exec(puzzle);
            }
        }
    }
}