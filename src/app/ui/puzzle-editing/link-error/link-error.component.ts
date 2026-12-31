import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-link-error',
    templateUrl: './link-error.component.html',
    styleUrls: ['./link-error.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LinkErrorComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
