import { Request, Response, NextFunction } from "express";
import {RequestHelper} from "../helpers/request.helper";


export function globalApiMiddleware(req: Request, res: Response, next: NextFunction)   {
    RequestHelper.setRequest(req)
    next();
}