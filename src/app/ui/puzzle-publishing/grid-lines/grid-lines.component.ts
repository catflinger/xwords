import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { GridLine } from 'src/app/model/puzzle-model/grid-line';
import { Puzzle } from 'src/app/model/puzzle-model/puzzle';
import { AddGridLine } from 'src/app/modifiers/grid-modifiers/add-gird-line';
import { ClearGridLineSelection } from 'src/app/modifiers/grid-modifiers/clear-grid-line-selection';
import { ClearGridLines } from 'src/app/modifiers/grid-modifiers/clear-grid-lines';
import { DeleteGridLine } from 'src/app/modifiers/grid-modifiers/delete-grid-line';
import { SelectGridLine } from 'src/app/modifiers/grid-modifiers/select-grid-line';
import { IActivePuzzle } from 'src/app/services/puzzles/puzzle-management.service';

@Component({
    selector: 'app-grid-lines',
    templateUrl: './grid-lines.component.html',
    styleUrls: ['./grid-lines.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class GridLinesComponent implements OnInit {
    public puzzle: Puzzle = null;

    private subs: Subscription[] = [];

    constructor(
        private activePuzzle: IActivePuzzle,
        private changeRef: ChangeDetectorRef
    ) { }

    public ngOnInit() {

        this.subs.push(
            this.activePuzzle.observe().subscribe(
                (puzzle) => {
                    if (puzzle) {
                        this.puzzle = puzzle;

                    }
                    this.changeRef.detectChanges();
                }
            )
        );
    }

    public ngOnDestroy() {
        this.subs.forEach(sub => sub.unsubscribe());
    }

    public onRemoveAllLines() {
        this.activePuzzle.updateAndCommit(new ClearGridLines());
    }

    public onAddLine() {
        this.activePuzzle.updateAndCommit(new AddGridLine([], 0.5, "red", false, true));
    }

    public onDeleteLine(line: GridLine) {
        this.activePuzzle.updateAndCommit(new DeleteGridLine(line.id));
    }

    public onSelectLine(line: GridLine) {
        this.activePuzzle.updateAndCommit(new SelectGridLine(line.id));
    }

    public onClearLineSelection() {
        this.activePuzzle.updateAndCommit(new ClearGridLineSelection());
    }
}
