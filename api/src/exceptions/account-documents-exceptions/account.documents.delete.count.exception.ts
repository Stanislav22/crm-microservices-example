import {HttpException} from "@nestjs/common";

export class AccountDocumentsDeleteCountException extends HttpException {
    constructor(countToDelete: number, tryingToDelete: number) {
        super(`\n
            Error. The number of objects being deleted does not match the number of objects to be deleted.
            \n
            Count items to delete: ${countToDelete} . \n
            Count items trying to delete: ${tryingToDelete}
         \n `, 500);
    }
}