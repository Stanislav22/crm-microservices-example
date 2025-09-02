import {I18nContext, I18nService} from "nestjs-i18n";
import { ValidationError } from '@nestjs/common';

export function translateExportUsersHelper(data, currentLang, I18n: I18nService) {
    return data.map(d => {
        if (d?.status?.status) {
            if (currentLang['status'][d.status.status])
                d.status.status = I18n.translate(
                    currentLang['status'][d.status.status],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }
        if (d?.additionalUserData?.country?.name) {
            if (currentLang['country'][d.additionalUserData.country.name])
                d.additionalUserData.country.name = I18n.translate(
                    currentLang['country'][d.additionalUserData.country.name],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }
        if (d?.additionalUserData?.city?.name) {
            if (currentLang['city'][d.additionalUserData.city.name])
                d.additionalUserData.city.name = I18n.translate(
                    currentLang['city'][d.additionalUserData.city.name],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }

        if (d?.additionalUserData?.category?.category) {
            if (currentLang['category'][d.additionalUserData.category.category])
                d.additionalUserData.category.category = I18n.translate(
                    currentLang['category'][d.additionalUserData.category.category],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }

        if (d?.additionalUserData?.qualification?.qualification) {
            if (currentLang['qualification'][d.additionalUserData.qualification.qualification])
                d.additionalUserData.qualification.qualification = I18n.translate(
                    currentLang['qualification'][d.additionalUserData.qualification.qualification],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }

        if (d?.additionalUserData?.employmentFormat?.format) {
            if (currentLang['employmentFormat'][d.additionalUserData.employmentFormat.format])
                d.additionalUserData.employmentFormat.format = I18n.translate(
                    currentLang['employmentFormat'][d.additionalUserData.employmentFormat.format],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }

        if (d?.additionalUserData?.registration?.registration) {
            if (currentLang['registration'][d.additionalUserData.registration.registration])
                d.additionalUserData.registration.registration = I18n.translate(
                    currentLang['registration'][d.additionalUserData.registration.registration],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }

        if (d?.additionalUserData?.employmentType?.employment) {
            if (currentLang['employmentType'][d.additionalUserData.employmentType.employment])
                d.additionalUserData.employmentType.employment = I18n.translate(
                    currentLang['employmentType'][d.additionalUserData.employmentType.employment],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }

        if (d?.additionalUserData?.compatibility?.compatibility) {
            if (currentLang['compatibility'][d.additionalUserData.compatibility.compatibility])
                d.additionalUserData.compatibility.compatibility = I18n.translate(
                    currentLang['compatibility'][d.additionalUserData.compatibility.compatibility],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }

        if (d?.additionalUserData?.sex) {
            if (currentLang['sex'][d.additionalUserData.sex])
                d.additionalUserData.sex = I18n.translate(
                    currentLang['sex'][d.additionalUserData.sex],
                    {
                        lang: I18nContext.current().lang,
                    }
                )
        }

        return d
    })
}


export function findErrorMessage(error: ValidationError): string {
    if (error.constraints) {
        const constraintKey = Object.keys(error.constraints)[0];

        if (constraintKey) {
            const i18n = I18nContext.current();
            return i18n.t(extractTranslationKey(error.constraints[constraintKey])) as string;
        }
    }

    if (error.children && error.children.length > 0) {
        for (const childError of error.children) {
            const message = findErrorMessage(childError);

            if (message) {
                return message;
            }
        }
    }

    return 'Unknown error';
}

function extractTranslationKey(message: string): string {
    const parts = message.split('|');
    return parts[0];
}