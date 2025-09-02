import {ValidationResult} from "./interfaces/validation.result.interface";

export abstract class ValidatorAbstract {

    abstract validate(withNested: boolean): Promise<ValidationResult>;
}