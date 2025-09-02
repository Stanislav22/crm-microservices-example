import {ValidatorAbstract} from "./validator.abstract";
import {ValidationResult} from "./interfaces/validation.result.interface";
import {ValidationDetails} from "./interfaces/validation.details.interface";
import {Inject} from "@nestjs/common";
import {I18nService} from "nestjs-i18n";
import {I18nContext} from "nestjs-i18n";

export class TaskFilesCountValidator extends ValidatorAbstract {
    private readonly pictures_max_count: number = 7;
    private readonly task_documents_max_count: number = 7;
    //300 mb
    private readonly max_file_size = 300 * 1024 * 1024
    constructor(
        private readonly i18nService: I18nService,
        protected readonly dataToValidate
    ) {
        super();
    }

    async validate(withNested = false): Promise<ValidationResult> {
        const pictures = this.dataToValidate?.pictures || [];
        const task_documents = this.dataToValidate?.documents || [];

        const validationResults: ValidationDetails[] = [];

        for (const file of pictures.concat(task_documents)) {
            if (file.size > this.max_file_size) {
                validationResults.push({
                    target: 'files',
                    constraints: {
                        message: this.i18nService.translate(
                            'validation.FILE_MAX_TOTAL_SIZE', {
                            lang:I18nContext.current().lang
                        })
                    }
                });
                break;
            }
        }

        if (pictures.length > this.pictures_max_count) {
            validationResults.push({
                target: 'pictures',
                constraints: {
                    message: this.i18nService.translate(
                        'validation.FILE_MAX_PICTURES_COUNT', {
                            lang:I18nContext.current().lang
                        })
                }
            });
        }

        if (task_documents.length > this.task_documents_max_count) {
            validationResults.push({
                target: 'task_documents',
                constraints: {
                    message: this.i18nService.translate(
                        'validation.FILE_MAX_DOCUMENTS_COUNT', {
                            lang:I18nContext.current().lang
                        })
                }
            });
        }

        return validationResults.length > 0
            ? { isValid: false, details: validationResults }
            : { isValid: true };
    }
}