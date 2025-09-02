export class AppFolderPathHelper {
    private static rootPath: string | null = null;
    private static companyId: number | null = null;

    static init(company_id: number) {
        this.companyId = company_id;
        this.rootPath = `company_${this.companyId}/`;

        return this
    }

    static getAppPath() {
        return this.rootPath;
    }

    static getStoragePath() {
        return this.rootPath + 'storage/'
    }

    static getUserPath(user_id: number) {
        return this.getStoragePath() + `user_${user_id}/`
    }

    static getAccountDocumentsPath(user_id: number) {
        return this.getUserPath(user_id) + 'account_documents/'
    }

    static getProfilePicturesPath(user_id: number) {
        return this.getUserPath(user_id) + 'profile_pictures/'
    }

    static getTaskFilesPath(task_id: number) {
        return this.getStoragePath() + `task_${task_id}/`
    }

    static getTaskFilePictures(task_id: number) {
        return this.getTaskFilesPath(task_id) + `pictures/`
    }

    static getTaskFileDocuments(task_id: number) {
        return this.getTaskFilesPath(task_id) + `documents/`
    }
}