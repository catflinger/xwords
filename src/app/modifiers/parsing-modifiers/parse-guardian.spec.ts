import { IPuzzle, PuzzleProvider } from '../../model/interfaces';
import { ProviderService } from '../../services/puzzles/provider.service';
import { ApplyQuickCrypticSettings } from '../puzzle-modifiers/apply-quick-cryptic-settings';
import { ParseGuardian } from './parse-guardian';

// The test data is made up, it follows the structure of the JSON embedded in the Guardian's crossword page

describe('ParseGuardian modifier', () => {

    it('should set the clue format and solution from the letter count', () => {
        const puzzle = parse('cryptic');

        expect(puzzle.clues[0].letterCount).toEqual("3-3");
        expect(puzzle.clues[0].format).toEqual(",,,-,,,");
        expect(puzzle.clues[0].solution).toEqual("TOP-HAT");
    });

    it('should join the solution and grid references of linked entries', () => {
        const clue = parse('cryptic').clues[1];

        expect(clue.format).toEqual(",,,/,,,");
        expect(clue.solution).toEqual("TEA POT");
        expect(clue.link.gridRefs.map(r => `${r.anchor} ${r.direction}`)).toEqual(["1 down", "2 across"]);
    });

    it('should give a redirect clue no solution or format', () => {
        const clue = parse('cryptic').clues[2];

        expect(clue.redirect).toEqual("1-down");
        expect(clue.solution).toEqual("");
        expect(clue.format).toEqual("");
    });

    it('should create the grid', () => {
        const grid = parse('cryptic').grid;

        expect(grid.cells.filter(c => c.light).length).toEqual(11);
        expect(grid.cells.find(c => c.id === "cell-0-0").caption).toEqual("1");
    });

    it('should set the title and setter', () => {
        expect(parse('cryptic').info.title).toEqual("Guardian Cryptic crossword No 1,234 by Setter");
        expect(parse('quiptic').info.title).toEqual("Guardian Quiptic 1,234 by Setter");
        expect(parse('quick-cryptic').info.title).toEqual("Guardian Quick Cryptic 1,234 by Setter");
    });

    it('should accept a puzzle with no setter', () => {
        const puzzle = parse('quiptic', { creator: undefined });

        expect(puzzle.info.setter).toEqual("");
        expect(puzzle.info.title).toEqual("Guardian Quiptic 1,234");
    });

    it('should set up the quick cryptic features', () => {
        const puzzle = parse('quick-cryptic', { instructions: "<b>Anagrams</b>\n<strong>TRICKS</strong>" });

        new ApplyQuickCrypticSettings().exec(puzzle);

        expect(puzzle.publishOptions.textCols.map(c => c.caption)).toEqual(["Trick"]);
        expect(puzzle.publishOptions.layout).toEqual("beginner-table");
        expect(puzzle.info.hints).toEqual(["Anagrams"]);
        expect(puzzle.info.instructions).toEqual("<b>Anagrams</b><br><strong>TRICKS</strong>");
    });

    it('should not apply quick cryptic features to other puzzles', () => {
        const puzzle = parse('cryptic');

        new ApplyQuickCrypticSettings().exec(puzzle);

        expect(puzzle.publishOptions.textCols.length).toEqual(0);
    });
});

function parse(provider: PuzzleProvider, overrides: object = {}): IPuzzle {
    const entry = (id: string, number: number, direction: string, x: number, y: number,
        solution: string, clue: string, group: string[] = [id]) =>
        ({ id, number, humanNumber: `${number}`, direction, position: { x, y }, length: solution.length, solution, clue, group });

    const data = {
        number: 1234,
        name: provider === "cryptic" ? "Cryptic crossword No 1,234" : "Ignored",
        creator: { name: "Setter" },
        webPublicationDate: 0,
        dimensions: { cols: 7, rows: 7 },
        entries: [
            entry("1-across", 1, "across", 0, 0, "TOPHAT", "Headgear (3-3)"),
            entry("1-down", 1, "down", 0, 0, "TEA", "Brewing vessel (3,3)", ["1-down", "2-across"]),
            entry("2-across", 2, "across", 0, 4, "POT", "See 1 down", ["1-down", "2-across"]),
        ],
        ...overrides,
    };

    const puzzle = {
        info: { provider },
        provision: { source: JSON.stringify({ data }) },
        publishOptions: { textCols: [], layout: "table" },
    } as unknown as IPuzzle;

    new ParseGuardian(new ProviderService()).exec(puzzle);

    return puzzle;
}
