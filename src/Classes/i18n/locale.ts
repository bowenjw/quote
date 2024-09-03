import { Collection } from '@discordjs/collection';
import { FluentBundle, Message } from '@fluent/bundle';
import { i18n } from './i18n.js';
import {
    Locale, common, fluentVariables
} from './types.js';

export class LocaleBundle {

    /**
     * Contains a collection of fluent bundles
     */
    private bundles = new Collection<string, FluentBundle>();

    /**
     * Locale of this objects set at this of creation
     */
    readonly locale: Locale;

    /**
     * notes if this object is the fallback locale for i18n
     */
    readonly isFallback: boolean;

    /**
     * The host i18n object
     */
    readonly i18n: i18n;

    /**
     * 
     * @param i18n Host i18n object
     * @param locale The locale of this object
     */
    constructor(i18n: i18n, locale:Locale) {
        this.locale = locale;
        this.i18n = i18n;
        if (this.locale === i18n.fallbackLocale) this.isFallback = true;
    }

    /**
     * Add a fluent bundle to the locale bundle
     * @param name The name of the bundle
     * @param bundle The bundle you wish to add
     * @returns The LocaleBundle
     */
    addBundle(name: string, bundle:FluentBundle) {
        this.bundles.set(name, bundle);
        return this;
    }

    /**
     * Add a fluent bundle as a common bundle
     * @param bundle The bundle you wish to add
     * @returns The LocaleBundle
     */
    setCommonBundle(bundle:FluentBundle) {
        this.bundles.set(common, bundle);
        return this;
    }

    /**
     * get a message from  bundle
     * @param key the key of the message
     * @param bundleName The name of the bundle where the message should be retrieved from
     * @returns Fluent message
     */
    private getMessageBundle(key:string, bundleName:string): { bundle: FluentBundle, message: Message } {

        // Checks for the bundle with the provided name
        let result = this.getMessage(key, bundleName);
        if (result) return result;
        
        // Checks common file of this Locale
        result = this.getMessage(key, common);
        if (result) return result;

        const fallback = this.i18n.getFallbackLocale();

        if (!fallback) throw new Error(`${key} not found`);

        // Checks fallback common file
        result = fallback.getMessage(key, bundleName);
        if (result) return result;
        
        // Checks common file of this fallback Locale
        result = fallback.getMessage(key, common);
        if (result) return result;
        throw Error(`${key} not found in common in fallback locale`);
    }

    /**
     * Check if bundle is present
     * @param bundleName Name of the bundle to check
     * @returns `true` or `false`
     */
    has(bundleName:string) {
        return this.bundles.has(bundleName);
    }

    /**
     * Gets bundle
     * @param bundleName Name of the bundle to get
     * @returns FluentBundle
     */
    get(bundleName:string) {
        return this.bundles.get(bundleName);
    }

    /**
     * Resolve bundle key and variables
     * @param key key of message to be resolved
     * @param bundleName name of the bundle which to pull from
     * @param options variables to be resolved
     * @returns the resolved message as a string
     */
    t(key:string, bundleName:string, options?: fluentVariables) {

        // finds the message and returns it with the bundle where it was found
        const { bundle, message } = this.getMessageBundle(key, bundleName);
        const pattern = message.value;
        if (pattern == null) throw new Error(`i18n - Errors with ${key}`);
        const errors: Error[] = [];

        // apply formatting
        const res = bundle.formatPattern(pattern, options, errors);

        // Returns if any errors occurred
        if (errors.length) {
            throw Error(`i18n - Errors with ${key}`, { cause: errors });
        }
        
        return res;
    }

    private getMessage(key:string, bundleN: string) {
        const bundle = this.get(bundleN);
        if (bundle) {
            const message = bundle.getMessage(key);
            if (message) {
                return {
                    bundle,
                    message 
                };
            }
        }
    }
}
