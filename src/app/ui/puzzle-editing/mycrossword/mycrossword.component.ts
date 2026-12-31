import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AppService, AppStatus } from '../../general/app.service';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { DateTime } from 'luxon';
import { Subscription } from 'rxjs';
import { NavService } from 'src/app/services/navigation/nav.service';
import { AppTrackData } from 'src/app/services/navigation/tracks/app-track-data';

@Component({
    selector: 'app-mycrossword',
    templateUrl: './mycrossword.component.html',
    styleUrls: ['./mycrossword.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MycrosswordComponent implements OnInit {
   public appStatus: AppStatus;
    public form: UntypedFormGroup;

    private subs: Subscription[] = [];

    constructor(
        private navService: NavService<AppTrackData>,
        private appService: AppService,
        private formBuilder: UntypedFormBuilder,
    ) { }

    public ngOnInit() {

        this.form = this.formBuilder.group({
            id: ["", Validators.required],
            provider: ["mycrossword-featured", Validators.required],
        });

        this.appService.clearAlerts();
        this.subs.push(this.appService.getObservable().subscribe(appStatus => this.appStatus = appStatus));
    }

    public ngOnDestroy() {
        this.subs.forEach(sub => sub.unsubscribe());
    }

    public openPuzzleById() {
        this.appService.clear();

        this.appService.setOpenPuzzleParams({ 
            provider: this.form.value.provider,
            serialNumber: parseInt(this.form.value.id, 10)
        });
        
        this.navService.beginTrack("createArchiveTrack", {}, "open-puzzle");
    }
}