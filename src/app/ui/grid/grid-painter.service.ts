import { Injectable } from '@angular/core';
import { GridParameters, GridControlOptions, GridParametersSmall } from '../common';
import { Grid } from 'src/app/model/puzzle-model/grid';
import { GridCell } from 'src/app/model/puzzle-model/grid-cell';
import { GridProperties } from 'src/app/model/puzzle-model/grid-properties';
import { IGridCell } from 'src/app/model/interfaces';
import { GridLine } from 'src/app/model/puzzle-model/grid-line';

export class GridDisplayInfo {
    public top: number = NaN;
    public left: number = NaN;
    public height: number = NaN;
    public width: number = NaN;
    public unit: "px" = "px";
}

export interface GridLineDisplayOptions {
    width: number,
    showPoints: boolean,
    tension: number,
    color: string,
    closed:boolean

}

const gridLineOptionsDefaults: GridLineDisplayOptions = {
    width: 3,
    showPoints: false,
    tension: 0.5,
    color: "black",
    closed: false
}


@Injectable({
    providedIn: 'root'
})
export class GridPainterService {

    //private gridParams: GridParameters = new GridParametersSmall();

    // TO DO: IMPORTANT!
    // review this component for XSS vunerabilities


    constructor() { }

    public getCellInfo(context: CanvasRenderingContext2D, grid: Grid, cellId: string, gridParams: GridParameters): GridDisplayInfo | null {
        let cell = grid.cells.find(c => c.id === cellId);

        if (!cell) {
            return null;
        } else {
            // TO DO: this calculation is duplicated when drawing the grid
            // make this a common function
            const top = gridParams.gridPadding - gridParams.borderWidth + cell.y * gridParams.cellSize;
            const left = gridParams.gridPadding - gridParams.borderWidth + cell.x * gridParams.cellSize;
            const size = gridParams.cellSize + 2 * gridParams.borderWidth;

            return {
                top,
                left,
                height: size,
                width: size,
                unit: "px",
            };
        }
    }

    public drawGrid(context: CanvasRenderingContext2D, grid: Grid, options: GridControlOptions, gridParams: GridParameters, caption: string): void {

        context.setTransform(1, 0, 0, 1, 0, 0);
        context.fillStyle = gridParams.gridBackgroundColor;
        context.fillRect(0, 0, context.canvas.width, context.canvas.height);

        context.translate(gridParams.gridPadding, gridParams.gridPadding);

        grid.cells.forEach((cell) => {
            this.drawCell(context, cell, options, gridParams, grid.properties);
        });

        this.drawOuterBoders(context, grid, gridParams)

        if (caption) {
            this.drawGridCaption(context, caption, gridParams, grid.properties);
        }

        if (grid.decoration?.lines?.length) {
            grid.decoration?.lines.forEach(line => {
                if (options.showLines === "all" || (options.showLines === "selected" && line.selected)) {
                    this.drawDecoratorLine(context, line, grid, gridParams);
                }
            });
        }
    }

    private drawCell(context: CanvasRenderingContext2D, cell: GridCell, options: GridControlOptions, gridParams: GridParameters | null, gridProperties: GridProperties | null) {
        if (!gridParams || !gridProperties) throw "GridParameters parameter is null";

        const top = cell.y * gridParams.cellSize;
        const left = cell.x * gridParams.cellSize;
        const size = gridParams.cellSize;

        if (cell.hidden) {
            if (options?.showHiddenCells) {
                this.fillCellWithHatching(context, left, top, "lightgray", gridParams);
            }

        } else if (!cell.light) {
            // blank-out  the cells that can't hold content
            this.fillCell(context, left, top, gridParams.gridColor, gridParams);

        } else {
            const showConflicts = options?.showConflicts;
            const hideShading = options?.hideShading;
            const hideHighlight = options?.hideHighlight;

            // highlight cells that are in focus
            let bgColor: string = gridParams.gridBackgroundColor;

            if (showConflicts && cell.hasConflict) {
                bgColor = gridParams.conflictColor;
            } else if (cell.highlight && !hideHighlight) {
                bgColor = gridParams.highlightColor;
            } else if (cell.shading && !hideShading) {
                bgColor = cell.shading;
            }

            this.fillCell(context, left, top, bgColor, gridParams);

            // draw the caption
            if (gridProperties.showCaptions && cell.caption) {
                this.drawCellCaption(
                    context,
                    left,
                    top,
                    cell.caption,
                    gridParams);
            }

            // draw the cell content
            this.drawContent(
                context,
                left,
                top,
                cell,
                gridParams);

            // draw in bars
            if (cell.rightBar) {
                this.drawLine(
                    context,
                    [left + size - gridParams.barWidth + 1, top],
                    [left + size - gridParams.barWidth + 1, top + size],
                    gridParams.barWidth,
                    gridParams.gridColor);
            }

            if (cell.bottomBar) {
                this.drawLine(
                    context,
                    [left, top + size - gridParams.barWidth + 1],
                    [left + size, top + size - gridParams.barWidth + 1],
                    gridParams.barWidth,
                    gridParams.gridColor);
            }
        }

        if (!cell.hidden) {


            // draw right border for all cells
            this.drawLine(
                context,
                [left + size - 0.5, top],
                [left + size - 0.5, top + size],
                gridParams.borderWidth,
                gridParams.gridColor);

            // draw bottom border for all cells
            this.drawLine(
                context,
                [left, top + size - 0.5],
                [left + size, top + size - 0.5],
                gridParams.borderWidth,
                gridParams.gridColor);
        }

    }

    private fillCell(context: CanvasRenderingContext2D, left: number, top: number, color: string, gridParams: GridParameters) {
        if (color) {
            context.beginPath();
            context.fillStyle = color;

            context.rect(
                left - 1 + gridParams.borderWidth,
                top - 1 + gridParams.borderWidth,
                gridParams.cellSize - gridParams.borderWidth * 2 + 1,
                gridParams.cellSize - gridParams.borderWidth * 2 + 1);

            context.fill();
        }
    }

    private fillCellWithHatching(context: CanvasRenderingContext2D, left: number, top: number, color: string, gridParams: GridParameters) {
        const dashLength: number = gridParams.cellSize / 10;

        if (color) {
            for (let y = top; y < top + gridParams.cellSize; y = y + dashLength) {
                context.beginPath();
                context.strokeStyle = color;
                context.lineWidth = 1;
                context.setLineDash([dashLength, dashLength]);
                context.moveTo(left, y);
                context.lineTo(left + gridParams.cellSize, y);
                context.stroke();

                context.setLineDash([]);
            }
        }
    }


    private drawLine(context: CanvasRenderingContext2D, from: [number, number], to: [number, number], width: number, color: string) {
        context.beginPath();
        context.strokeStyle = color;
        context.lineWidth = width;
        context.moveTo(from[0], from[1]);
        context.lineTo(to[0], to[1]);
        context.stroke();
    }

    private drawCellCaption(context: CanvasRenderingContext2D, left: number, top: number, caption: string, gridParams: GridParameters) {
        context.font = gridParams.captionFont;
        context.textAlign = "start";
        context.textBaseline = "hanging";
        context.direction = "ltr";
        context.fillStyle = gridParams.gridColor;

        context.fillText(
            caption,
            left + gridParams.cellPadding,
            top + gridParams.cellPadding);
    }

    private drawContent(context: CanvasRenderingContext2D, left: number, top: number, cell: IGridCell, gridParams: GridParameters) {
        const cellText = (cell.content && cell.content.trim()) ? cell.content.trim().charAt(0) : null;

        if (cellText) {
            context.save();

            context.strokeStyle = cell.textColor ? cell.textColor : gridParams.gridColor;
            context.fillStyle = cell.textColor ? cell.textColor : gridParams.gridColor;

            context.font = gridParams.textFont;
            context.textAlign = "center";
            context.textBaseline = "middle";
            context.direction = "ltr";

            context.fillText(
                cell.content,
                left + gridParams.cellSize / 2,
                top + gridParams.cellSize / 2);

            context.restore();
        }
    }

    private drawGridCaption(context: CanvasRenderingContext2D, caption: string, gridParams: GridParameters | null, gridProps: GridProperties | null) {
        if (!gridParams || !gridProps) throw "GridParameters parameter is null";

        context.font = gridParams.textFont;
        context.textAlign = "start";
        context.textBaseline = "hanging";
        context.direction = "ltr";
        context.fillStyle = gridParams.gridColor;

        const textWidth = context.measureText(caption);
        const textLeft = Math.max(0, (context.canvas.width - gridParams.gridPadding * 2 - textWidth.width) / 2);

        context.fillText(
            caption,
            textLeft,
            gridParams.cellSize * gridProps.size.down + gridParams.gridPadding * 2);
    }

    private drawOuterBoders(context: CanvasRenderingContext2D, grid: Grid, gridParams: GridParameters) {
        grid.cells.forEach((cell) => {
            let drawLeftBorder = false;
            let drawTopBorder = false;

            if (cell.x === 0) {
                if (!cell.hidden) {
                    drawLeftBorder = true;
                }
            } else {
                let previousCell = grid.cellAt(cell.x - 1, cell.y);

                if (!cell.hidden && previousCell && previousCell.hidden) {
                    drawLeftBorder = true;
                }
            }

            if (cell.y === 0) {
                if (!cell.hidden) {
                    drawTopBorder = true;
                }
            } else {
                let previousCell = grid.cellAt(cell.x, cell.y - 1);

                if (!cell.hidden && previousCell && previousCell.hidden) {
                    drawTopBorder = true;
                }
            }

            const top = cell.y * gridParams.cellSize;
            const left = cell.x * gridParams.cellSize;

            if (drawLeftBorder) {
                this.drawLine(
                    context,
                    [left - 0.5, top],
                    [left - 0.5, top + gridParams.cellSize],
                    gridParams.borderWidth,
                    gridParams.gridColor);
            }

            if (drawTopBorder) {
                this.drawLine(
                    context,
                    [left, top - 0.5],
                    [left + gridParams.cellSize, top - 0.5],
                    gridParams.borderWidth,
                    gridParams.gridColor);
            }
        });

    }

    private drawDecoratorLine(context: CanvasRenderingContext2D, line: GridLine, grid: Grid, params: GridParameters) {

        if (line.cellIds.length >= 2) {

            let xxxxxxxx = line.cellIds
            .map(id => this.getCellInfo(context, grid, id, params))
            .map(info => {
                const point: { x: number, y: number } = {
                    x: info.left + info.width / 2,
                    y: info.top + info.height / 2,
                };
                return [point.x, point.y];
            })
            .flat();

        //console.log(`xxxxxxx: ${JSON.stringify(xxxxxxxx, null, 2)}`)

        this.drawCurve(context, xxxxxxxx, gridLineOptionsDefaults); //default tension=0.5

            // console.log("drawing a line");

            // const firstCell = this.getCellInfo(context, grid, line.cellIds[0], params);
            // const firstPoint: { x: number, y: number } = {
            //     x: firstCell.left + firstCell.width / 2,
            //     y: firstCell.top + firstCell.height / 2,
            // };

            // context.beginPath();
            // context.strokeStyle = "blue";
            // context.moveTo(firstPoint.x, firstPoint.y);

            // line.cellIds.slice(1).forEach(id => {
            //     const nextCell = this.getCellInfo(context, grid, id, params);
            //     const nextPoint: { x: number, y: number } = {
            //         x: nextCell.left + nextCell.width / 2,
            //         y: nextCell.top + nextCell.height / 2,
            //     };
            //     context.lineTo(nextPoint.x, nextPoint.y);
            // });

            // context.stroke();
        }
    }


    private drawCurve(ctx, ptsa:number[], options: GridLineDisplayOptions): void {

        ctx.beginPath();

        //this.drawLines(ctx, this.getCurvePoints(ptsa, tension, isClosed, numOfSegments));
        this.drawLines(ctx, this.getCurvePoints(ptsa, options));

        if (options.showPoints) {
            ctx.beginPath();
            for (let i = 0; i < ptsa.length - 1; i += 2)
                ctx.rect(ptsa[i] - 2, ptsa[i + 1] - 2, 4, 4);
        }

        ctx.stroke();
    }

    private drawLines(context: CanvasRenderingContext2D, pts: number[]) {
        context.moveTo(pts[0], pts[1]);
        for(let i=2; i<pts.length-1; i+=2) {
            context.lineTo(pts[i], pts[i+1]);
        }
    }

    private getCurvePoints(pts: number[], options: GridLineDisplayOptions): number[] {

        // use input value if provided, or use a default value   
        const numOfSegments = 16;

        let _pts: number[] = [];
        let res: number[] = [];    // clone array
        
        let x: number;
        let y: number;           // our x,y coords
        
        let t1x: number; // tension vectors
        let t2x: number;
        let t1y: number;
        let t2y: number;
        
        let c1: number;
        let c2: number;
        let c3: number;
        let c4: number;     // cardinal points

        // clone array so we don't change the original
        _pts = pts.slice(0);

        // The algorithm require a previous and next point to the actual point array.
        // Check if we will draw closed or open curve.
        // If closed, copy end points to beginning and first points to end
        // If open, duplicate first points to befinning, end points to end
        if (options.closed) {
            _pts.unshift(pts[pts.length - 1]);
            _pts.unshift(pts[pts.length - 2]);
            _pts.unshift(pts[pts.length - 1]);
            _pts.unshift(pts[pts.length - 2]);
            _pts.push(pts[0]);
            _pts.push(pts[1]);
        }
        else {
            _pts.unshift(pts[1]);   //copy 1. point and insert at beginning
            _pts.unshift(pts[0]);
            _pts.push(pts[pts.length - 2]); //copy last point and append
            _pts.push(pts[pts.length - 1]);
        }

        // ok, lets start..

        // 1. loop goes through point array
        // 2. loop goes through each segment between the 2 pts + 1e point before and after
        //
        //   previousPoint --- thisPoint ---- nextPoint
        //   (i, i+1)          (i+2, i+3)     (i+4 i+5)
        //
        for (let i = 2; i < (_pts.length - 4); i += 2) {
            for (let t = 0; t <= numOfSegments; t++) {

                // calc tension vectors
                t1x = (_pts[i + 2] - _pts[i - 2]) * options.tension;
                t2x = (_pts[i + 4] - _pts[i]) * options.tension;

                t1y = (_pts[i + 3] - _pts[i - 1]) * options.tension;
                t2y = (_pts[i + 5] - _pts[i + 1]) * options.tension;

                // calc step
                const step = t / numOfSegments;

                // calc cardinals
                c1 = 2 * Math.pow(step, 3) - 3 * Math.pow(step, 2) + 1;
                c2 = -(2 * Math.pow(step, 3)) + 3 * Math.pow(step, 2);
                c3 = Math.pow(step, 3) - 2 * Math.pow(step, 2) + step;
                c4 = Math.pow(step, 3) - Math.pow(step, 2);

                // calc x and y cords with common control vectors
                x = c1 * _pts[i] + c2 * _pts[i + 2] + c3 * t1x + c4 * t2x;
                y = c1 * _pts[i + 1] + c2 * _pts[i + 3] + c3 * t1y + c4 * t2y;

                //store points in array
                res.push(x);
                res.push(y);

            }
        }

        return res;
    }
}
