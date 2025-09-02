import {ValidationDetails} from "./validation.details.interface";

export interface ValidationResult {
    isValid: boolean;
    details?: ValidationDetails[];
}