import { ClueGroup, IClue, IGrid, IGridCell, IPuzzle } from "src/app/model/interfaces";
import { PuzzleModifier } from "../puzzle-modifier";
import { Grid } from "src/app/model/puzzle-model/grid";
import { Clue } from "src/app/model/puzzle-model/clue";
import { GridReference } from "src/app/model/puzzle-model/grid-reference";
import { ProviderService } from "src/app/services/puzzles/provider.service";

// This is my interpretation of the structure of the JSON data embedded in The Guardian's crossword page
interface IGuardianCrossword {
    id: string;
    number: number; // the crossword serial number
    name: string;   // the crossword title
    creator: IGuardianCreator;
    date: number;   // what is this? - the date of what?
    webPublicationDate: number; // the date the crossword was published perhaps?
    entries: IGuardianEntry[];  // both the clues and grid entries, yuk!
    dimensions: IGuardianDimensions;    // the size of the grid
    crosswordType: string;  // eg "cryptic" or "prize"
    pdf?: string;           // the url of the pdf version of the crossword
    instructions?: string;  // special instructions for this crossword
}

// IGuardianEntry appears to be a bit of a confused mish-mash between the clues and the grid entries
// In some repects IGuardianEntry represents a clue, in others it represents a grid entry
// for example, it has a clue text and a solution (like a clue), but also a position and a length (like a grid entry)
// However: there is not a 1 to 1 relationship between clues and grid entries, so having a common interface does not make sense

interface IGuardianEntry {
    id: string;         // the unique id of the entry when regarded as a clue
    number: number;     // the grid number (grid anchor) of the entry when regarded as a grid entry
    humanNumber: string; // the caption for the clue - eg "3, 13 across"
    direction: string;  // "across" or "down" - applicable to both the clueand the grid entry
    length: number;     // number of cells in this entry, not the answer to the clue
    group: string[];    // array of IGuradianEntry ids
    position: IGuardianPosition; // the position of the first cell of this entry (not not necessarily of the solution to the clue) - zero based
    solution?: string;   // the letters that go into this grid entry, not necessarily the solution to the clue
    clue: string;       // the clue text for "number direction" - eg "1 across"
}

interface IGuardianPosition {
    x: number;  // zero based column index
    y: number;  // zero basedc row index
}

interface IGuardianCreator {
    name: string;
    webUrl: string;
}

interface IGuardianDimensions {
    cols: number;
    rows: number;
}

export class ParseGuardian extends PuzzleModifier {

    constructor(
        private providerService: ProviderService,
    ) {
        super();
    }

    public exec(puzzle: IPuzzle): void {

        try {
            const source = JSON.parse(puzzle.provision.source);

            const crossword: IGuardianCrossword = source.data;

            puzzle.info.instructions = crossword.instructions;

            this.parseSetter(puzzle, crossword);
            this.parseDate(puzzle, crossword);
            this.parseClues(puzzle, crossword);
            this.parseGrid(puzzle, crossword);

        } catch (error) {
            throw new Error(`Failed to parse ${puzzle.info.provider} data: ` + error);
        }
    }

    private parseSetter(puzzle: IPuzzle, crossword: IGuardianCrossword) {
        const providerString = this.providerService.getProviderString(puzzle.info.provider);

        // not every puzzle has a setter
        const setter = crossword.creator?.name ?? "";
        const by = setter ? ` by ${setter}` : "";

        puzzle.info.setter = setter;

        const provider = puzzle.info.provider;

        if (provider === "quiptic" || provider === "quick-cryptic") {
            // the name of these puzzles already includes the series name, so use the number instead
            const serialNumber = crossword.number ? ` ${crossword.number.toLocaleString("en-GB")}` : "";
            puzzle.info.title = `Guardian ${providerString}${serialNumber}${by}`;
        } else {
            puzzle.info.title = `${providerString} ${crossword.name}${by}`;
        }
    }

    private parseDate(puzzle: IPuzzle, crossword: IGuardianCrossword) {
        try {
            let date = puzzle.info.puzzleDate;
            if (!date || !date.getTime || date.getTime() === 0) {
                puzzle.info.puzzleDate = new Date(crossword.webPublicationDate);
            }
        } catch { }
    }

    private parseClues(puzzle: IPuzzle, crossword: IGuardianCrossword) {
        puzzle.clues = [];

        crossword.entries.forEach((entry: IGuardianEntry, index) => {

            let clueText = (entry.clue as string).replace(/<[a-z/]+>/gi, "");
            let letterCount = Clue.getLetterCount(clueText);

            // a redirect clue (eg "See 5") has no solution or format of its own
            const redirect = this.getRedirect(crossword, entry.id);

            let clue: IClue = {
                id: entry.id,
                caption: entry.humanNumber,
                group: entry.direction as ClueGroup,
                text: clueText,
                solution: "",
                hint: "",
                letterCount,
                annotation: null,
                redirect,
                format: redirect ? "" : Clue.getAnswerFormat(letterCount),
                highlight: false,
                answers: [""],
                link: {
                    warning: "",
                    gridRefs: []
                },
                comment: {
                    ops: [
                        { insert: "" }
                    ]
                },
                chunks: [{
                    text: clueText,
                    isDefinition: false
                }],
                warnings: [],
                lineNumber: index + 1,
            };

            let letters = "";

            entry.group.forEach((groupId: string) => {

                //The group array in the json contains a list of entry ids, each id references an 
                //entry (possibly the current one) that contains a grid word in the solution.

                let entry = crossword.entries.find(entry => entry.id === groupId);

                if (entry) {
                    clue.link.gridRefs.push(new GridReference({
                        anchor: entry.number,
                        direction: entry.direction
                    }));

                    letters += entry.solution?.trim() ?? "";
                }
            });

            if (!redirect) {
                clue.solution = this.formatSolution(letters, letterCount);
            }

            puzzle.clues.push(clue);
        });
    }

    private parseGrid(puzzle: IPuzzle, crossword: IGuardianCrossword) {

        // create an empty mutable grid
        let grid: IGrid = Grid.createEmptyGrid({
            style: "standard",
            size: {
                across: crossword.dimensions.cols,
                down: crossword.dimensions.rows
            },
            symmetrical: true,
            numbered: true,
            showCaptions: true,
        }).getMutableCopy();

        // default all cells to be black
        grid.cells.forEach((cell) => {
            cell.light = false;
        });

        // add the white cells from the json source
        crossword.entries.forEach((entry: IGuardianEntry) => {

            for (let i = 0; i < entry.length; i++) {
                let cell: IGridCell;

                let x = entry.position.x;
                let y = entry.position.y;

                if (entry.direction === "across") {
                    cell = grid.cells.find(c => c.id === `cell-${x + i}-${y}`);
                } else {
                    cell = grid.cells.find(c => c.id === `cell-${x}-${y + i}`);
                }

                cell.light = true;

                //give only the first cell a caption
                if (i === 0) {
                    cell.anchor = entry.number;
                    cell.caption = String(entry.number);
                }

                //add the solution letter
                //  if (entry.solution != null && entry.solution.Length > i) {
                //     cell.solution = entry.solution[i];
                // }

               }
        });

        grid.properties.showCaptions = true;

        puzzle.grid = grid;
    }

    // Divide the letters of a solution into words according to the letter count,
    // for example "DOUBLEDECKER" with "6-6" becomes "DOUBLE-DECKER"
    private formatSolution(letters: string, letterCount: string): string {
        let result = "";
        let count = 0;
        const parts = /(\d+)([^\d]*)/g;
        let match: RegExpExecArray;

        while ((match = parts.exec(letterCount))) {
            const length = parseInt(match[1], 10);

            // the letter count does not fit the solution, so leave it unformatted
            if (count + length > letters.length) {
                return letters;
            }

            result += letters.substring(count, count + length) + match[2];
            count += length;
        }

        return count > 0 ? result.replace(/,/g, " ").trim() : letters;
    }

    private getRedirect(crossword: IGuardianCrossword, clueId: string): string {
        let result = null;
        const clue = crossword.entries.find(entry => entry.id === clueId);

        if (Clue.isRedirect(clue.clue)) {
            result = clue.group[0];
        }

        return result;
    }
}
