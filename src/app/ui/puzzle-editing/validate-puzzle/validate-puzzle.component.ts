import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-validate-puzzle',
    templateUrl: './validate-puzzle.component.html',
    styleUrls: ['./validate-puzzle.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ValidatePuzzleComponent implements OnInit {

    constructor() { }

    ngOnInit() {
    }

}
