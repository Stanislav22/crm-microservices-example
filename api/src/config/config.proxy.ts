import {Injectable} from "@nestjs/common";
import {ConfigService} from "@nestjs/config";

@Injectable()
export default class ConfigProxy {
    constructor(public config: ConfigService) {
    }
}