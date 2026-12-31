import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { ITextParsingError } from 'src/app/model/interfaces';

@Component({
    selector: 'app-parse-result',
    templateUrl: './parse-result.component.html',
    styleUrls: ['./parse-result.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ParseResultComponent implements OnInit {
    @Input() public result: ITextParsingError = null;
    
    constructor() { }

    ngOnInit() {

// TO DO: convert the errors to hints here...

    }

}
