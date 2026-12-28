import { IPuzzle } from '../../model/interfaces';
import { PuzzleModifier } from '../puzzle-modifier';
import { AddTextColumn } from '../publish-options-modifiers/add-text-column';
import { UpdatePublsihOptions } from '../publish-options-modifiers/update-publish-options';
import { UpdateInfo } from './update-info';

// Set up the features specific to the Guardian Quick Cryptic.
// Must be applied after the puzzle has been parsed, as it needs the special instructions
export class ApplyQuickCrypticSettings extends PuzzleModifier {

    public exec(puzzle: IPuzzle): void {

        if (puzzle.info.provider !== "quick-cryptic") {
            return;
        }

        new AddTextColumn("Trick").exec(puzzle);

        const instructions = puzzle.info.instructions;

        if (instructions) {
            // The Guardian quick cryptic contains some help for novice solvers in the special instructions.
            // This displays OK on the guardian website but needs the line breaks converting to display here
            new UpdateInfo({
                instructions: instructions.replace(/\n/g, `<br>`),
                hints: this.parseHints(instructions),
            }).exec(puzzle);

            new UpdatePublsihOptions({ layout: "beginner-table" }).exec(puzzle);
        }
    }

    private parseHints(instructions: string): string[] {
        const result: string[] = [];

        instructions.split("\n").forEach(line => {
            const hint = /^<(b|strong)>(?<hint>[^<]+?)<\/(b|strong)>/.exec(line)?.groups?.hint;

            if (hint && hint.indexOf("TRICKS") === -1) {
                result.push(hint);
            }
        });

        return result;
    }
}
