import { Request } from 'express';

export class RequestHelper {
    private static request: Request;

    static setRequest(req: Request) {
        RequestHelper.request = req;
    }

    static getRequest() {
        return RequestHelper.request;
    }

    static user() {
        return RequestHelper.request['user']
    }
}