import {RoleEnum} from "../modules/roles/enums/role.enum";

export default {
    [RoleEnum.SUPER_ADMIN]: [
        'View Employee List',
        'Export employee list',
        'View account pages',
        'Edit account pages',
        'Delete account pages',
        'Create account pages',
        'Edit structure of account pages',
        'Create new blocks of information in account pages',
        'View company structure',
        'Edit company structure',
        'View public profiles',
        'View information of limited access',
        'General settings',
        'Manager rights settings',
        'Access settings'
    ],
    [RoleEnum.ADMIN]: [
        'View Employee List',
        'Export employee list',
        'View account pages',
        'Edit account pages',
        'Delete account pages',
        'Create account pages',
        'Edit structure of account pages',
        'Create new blocks of information in account pages',
        'View company structure',
        'Edit company structure',
        'View public profiles',
        'View information of limited access',
        'Manager rights settings',
    ],
    [RoleEnum.USER]: [
        'View company structure',
        'View public profiles',
        'View Employee List',
    ],
    [RoleEnum.EXTRANET]: []
}