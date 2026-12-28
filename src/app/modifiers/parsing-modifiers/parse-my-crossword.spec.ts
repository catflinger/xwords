import { IPuzzle } from '../../model/interfaces';
import { ProviderService } from '../../services/puzzles/provider.service';
import { ParseMyCrossword } from './parse-my-crossword';

// The test data is made up, it follows the structure of the MyCrossword JSON

describe('ParseMyCrossword modifier', () => {

    it('should keep hyphens in the answer format', () => {
        expect(parse().clues[0].format).toEqual(",,,-,,,");
    });

    it('should separate the words in the answer format', () => {
        expect(parse().clues[1].format).toEqual(",,,/,,,");
    });

    it('should give a redirect clue no solution or format', () => {
        const clue = parse().clues[2];

        expect(clue.redirect).toEqual("1-down");
        expect(clue.solution).toEqual("");
        expect(clue.format).toEqual("");
    });
});

function parse(): IPuzzle {
    const entry = (id: string, number: number, direction: string, x: number, y: number,
        solution: string, clue: string, group: string[] = [id]) =>
        ({ id, number, humanNumber: `${number}`, direction, position: { x, y }, length: solution.length, solution, clue, group });

    const crossword = {
        number: 1234,
        name: "Test crossword",
        creator: { name: "Setter" },
        date: 0,
        dimensions: { cols: 7, rows: 7 },
        entries: [
            entry("1-across", 1, "across", 0, 0, "TOPHAT", "Headgear (3-3)"),
            entry("1-down", 1, "down", 0, 0, "TEA", "Brewing vessel (3,3)", ["1-down", "2-across"]),
            entry("2-across", 2, "across", 0, 4, "POT", "See 1 down", ["1-down", "2-across"]),
        ],
    };

    const puzzle = {
        info: { provider: "mycrossword-cryptic" },
        provision: { source: JSON.stringify(crossword) },
    } as unknown as IPuzzle;

    new ParseMyCrossword(new ProviderService()).exec(puzzle);

    return puzzle;
}
