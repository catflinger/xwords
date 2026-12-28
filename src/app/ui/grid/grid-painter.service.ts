import { Injectable } from '@angular/core';
import { GridParameters, GridControlOptions, GridParametersSmall } from '../common';
import { Grid } from 'src/app/model/puzzle-model/grid';
import { GridCell } from 'src/app/model/puzzle-model/grid-cell';
import { GridProperties } from 'src/app/model/puzzle-model/grid-properties';
import { GridLineThickness, IGridCell } from 'src/app/model/interfaces';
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

interface Point {
    x: number,
    y: number
}

interface Vector {
    x: number,
    y: number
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

        grid.decoration?.lines?.forEach(line => {
            if (options.showLines === "all" || (options.showLines === "selected" && line.selected)) {
                this.drawDecoratorLine(context, line, grid, gridParams);
            }
        });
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

            const cellCentres = line.cellIds
            .map(id => this.getCellInfo(context, grid, id, params))
            .map(info => {
                return {
                    x: info.left + info.width / 2,
                    y: info.top + info.height / 2,
                } as Point;
            })

            const curvePoints = this.getCurvePoints(cellCentres, line.tension, line.closed);

            context.save();
            context.strokeStyle = line.color;
            context.lineWidth = this.thicknessToWidth(line.thickness);

            context.beginPath();
            context.moveTo(curvePoints[0].x, curvePoints[0].y);
            curvePoints.slice(1).forEach(point => context.lineTo(point.x, point.y));

            context.stroke();
            context.restore();
        }
    }

    private getCurvePoints(points: Point[], tension: number, isClosed: boolean): Point[] {
        let result: Point[] = [];
        const numOfSegments = 16;

        // This method creates a cardinal spline following the points in the input array.
        // A "curved" line is simulated by drawing a succession of small straight lines.
        // numSegments defines the number of strainght lines to draw between each two input points

        // the "padded" array contains two extra ponts, one at the start and one at the end
        const _points = this.padGridLinePoints(points, isClosed);

        // iterate through each of the actual line points (omit the padding at the beginning and end)
        for (let j = 1; j < _points.length - 2; j++) {

            const prev = _points[j -1];     // the end of the previous line
            const start = _points[j];       // the start point for this line
            const end = _points[j + 1];     // the end point for this line
            const next = _points[j + 2];    // the start of the following line

            // for each point in the line create line sements between this point (first) and its follower (second)
            // the points before and after these are needed to ensure the start and end segments fit smothly with 
            // the end and start from the previous and following pairs of points
            for (let t = 0; t <= numOfSegments; t++) {

                const step = t / numOfSegments;

                // calc tension vectors
                const t1: Vector = {
                    x: (end.x - prev.x) * tension,
                    y: (end.y - prev.y) * tension
                }

                const t2: Vector = {
                    x: (next.x - start.x) * tension,
                    y: (next.y - start.y) * tension
                }

                // calculate the cardinals
                const c1 = 2 * Math.pow(step, 3) - 3 * Math.pow(step, 2) + 1;
                const c2 = -(2 * Math.pow(step, 3)) + 3 * Math.pow(step, 2);
                const c3 = Math.pow(step, 3) - 2 * Math.pow(step, 2) + step;
                const c4 = Math.pow(step, 3) - Math.pow(step, 2);

                // add the new curve point
                result.push({
                    x: c1 * start.x + c2 * end.x + c3 * t1.x + c4 * t2.x,
                    y: c1 * start.y + c2 * end.y + c3 * t1.y + c4 * t2.y
                });
            }
        }

        return result;
    }

    private padGridLinePoints(points: Point[], closed: boolean): Point[] {
        // clone array so we don't change the original
        let _points: Point[] = points.slice(0);

        // To maintain a smooth curve at the beginning and end of the visible line
        // the point generation algorithm requires two extra "virtual" points:
        // a virtual point before the first point in the array, - where the line came from
        // a virtual after the final point in the array, - where the line is going to next

        // If closed, copy end points to beginning and first points to end
        // If open, duplicate first points to befinning, end points to end
        if (closed) {
            _points.unshift(points[points.length - 1]);
            _points.unshift(points[points.length - 1]);
            _points.push(points[0]);
        }
        else {
            _points.unshift(points[1]);   //copy 1. point and insert at beginning
            _points.push(points[points.length - 2]); //copy last point and append
        }

        return _points;
    }

    private thicknessToWidth(thickness: GridLineThickness): number {
        let result = 0;

        switch (thickness) {
            case "thin":
                result = 1;
                break;
            case "medium":
                result = 2;
                break;
            case "thick":
                result = 4;
                break;
        }

        return result;
    }

}
