import {ValidatorAbstract} from "./validator.abstract";
import {plainToClass} from "class-transformer";
import {ChecklistCreateDto} from "../dto/checklist.create.dto";
import {validate} from "class-validator";
import {ChecklistOptionsValidator} from "./checklist.options.validator";
import {ValidationResult} from "./interfaces/validation.result.interface";

export class ChecklistValidator extends ValidatorAbstract {

    constructor(protected readonly dataToValidate) {
        super();
    }

    async validate(withNested = false): Promise<ValidationResult> {
        const validationResults = [];

        for (const argument of this.dataToValidate) {
            const taskDto = plainToClass(ChecklistCreateDto, argument);
            const validationErrors = await validate(taskDto, { stopAtFirstError: true });

            if (withNested) {
                const isValid = new ChecklistOptionsValidator(Array.from(JSON.parse(argument.options)));
                const nestedResult = await isValid.validate();

                if (!nestedResult.isValid) {
                    return nestedResult;
                }
            }

            if (validationErrors.length > 0) {
                validationResults.push({
                    target: 'checklist',
                    constraints: validationErrors[0].constraints,
                    isValid: false
                });
            }
        }

        return validationResults.length > 0
            ? { isValid: false, details: validationResults }
            : { isValid: true };
    }
}
