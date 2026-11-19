import { IGridLine } from "../interfaces";

export class GridLine implements IGridLine{
    public readonly id: string;
    public readonly cellIds: string[] = [];
    public readonly bendiness: number = 0;
    public readonly selected: boolean = false;
    public readonly color: string = "black";

    constructor(data: any) {
        if (data?.id && typeof(data.id === "string")) {
            this.id = data.id;
        }
        
        if (data?.color && typeof(data.color === "string")) {
            this.color = data.color;
        }
        
        if (data?.bendiness && typeof(data.bendiness === "number")) {
            this.bendiness = data.bendiness;
        }

        if (typeof(data.selected === "boolean")) {
            this.selected = data.selected;
        } else {
            this.selected = false;
        }
        
        if (data?.cellIds && Array.isArray(data.cellIds)) {
            data.cellIds.forEach(id => {
                this.cellIds.push(id);
            })
        }

    }
}