import type { HTMLAttributes } from 'react';
import type { CalloutVariant } from '../model.js';
export type CalloutProps = HTMLAttributes<HTMLElement> & {
    variant?: Exclude<CalloutVariant, 'annotation'>;
    /** Optional leading emoji, shown in its own column like a Feishu highlight block. */
    emoji?: string;
};
export declare function Callout({ className, variant, emoji, children, ...props }: CalloutProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=Callout.d.ts.map