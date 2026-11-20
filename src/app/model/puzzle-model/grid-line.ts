import { GridLineStyle, GridLineThickness, GridLineType, IGridLine } from "../interfaces";

export class GridLine implements IGridLine{
    public readonly id: string = "";
    public readonly cellIds: string[] = [];
    public readonly tension: number = 0;
    public readonly closed: boolean = false;
    public readonly selected: boolean = false;
    public readonly color: string = "black";
    public readonly thickness: GridLineThickness;
    public readonly lineStyle: GridLineStyle;
    public readonly lineType: GridLineType;

    constructor(data: any) {
        if (data?.id && typeof(data.id === "string")) {
            this.id = data.id;
        }
        
        if (data?.color && typeof(data.color === "string")) {
            this.color = data.color;
        }
        
        this.thickness = typeof(data?.thickness === "string") ? data.thickness : "medium";

        this.lineType = typeof(data?.lineType === "string") ? data.lineType : "curve";

        this.lineStyle = typeof(data?.lineStyle === "string") ? data.thickness : "solid";

        this.tension = typeof(data?.tension === "number") ? data.tension : 0;

        this.closed = typeof(data?.closed) === "boolean" ? data.closed : false;

        this.selected = typeof(data?.selected) === "boolean" ? data.selected : false;
        
        if (data?.cellIds && Array.isArray(data.cellIds)) {
            data.cellIds.forEach(id => {
                this.cellIds.push(id);
            })
        }

    }
}