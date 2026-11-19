import { IGridDecoration, IGridLine } from '../interfaces';
import { GridLine } from './grid-line';

export class GridDecoration implements IGridDecoration {
    public readonly lines: IGridLine[] = [];

    constructor(data: any) {
        if (data?.lines && Array.isArray(data.lines)) {
            data.lines.forEach(line => {
                this.lines.push(new GridLine(line));
            })
        }
    }
}