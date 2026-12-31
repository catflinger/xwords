import { Component, OnInit, Input } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';

@Component({
    selector: 'app-validation-message',
    templateUrl: './validation-message.component.html',
    styleUrls: ['./validation-message.component.css'],
    standalone: false
})
export class ValidationMessageComponent implements OnInit {
    @Input() control: UntypedFormControl;
    constructor() { }

    ngOnInit() {
    }

}
