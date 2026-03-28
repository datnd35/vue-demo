import { PluginObject } from 'vue';

export const mockPlugin: PluginObject<never>;
export const notifyMixin: object;
export function mapActions(actions: string[]): Record<string, () => Promise<void>>;
