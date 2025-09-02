import {ValidatorAbstract} from "./validator.abstract";
import {plainToClass} from "class-transformer";
import {validate} from "class-validator";
import {ChecklistOptionsCreateDto} from "../dto/checklist.options.create.dto";
import {ValidationResult} from "./interfaces/validation.result.interface";

export class ChecklistOptionsValidator extends ValidatorAbstract {

    constructor(protected readonly dataToValidate) {
        super();
    }

    async validate(withNested = false): Promise<ValidationResult> {
        const validationResults = [];

        for (const argument of this.dataToValidate) {
            const taskDto = plainToClass(ChecklistOptionsCreateDto, argument);
            const validationErrors = await validate(taskDto, { stopAtFirstError: true });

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