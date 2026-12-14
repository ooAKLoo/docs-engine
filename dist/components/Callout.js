import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { joinClassNames } from '../classnames.js';
export function Callout({ className, variant = 'note', emoji, children, ...props }) {
    const icon = emoji?.trim();
    let body = children;
    if (icon) {
        body = (_jsxs(_Fragment, { children: [_jsx("span", { className: "de-callout__icon", "aria-hidden": "true", children: icon }), _jsx("div", { className: "de-callout__body", children: children })] }));
    }
    return (_jsx("aside", { className: joinClassNames('de-callout', className), "data-variant": variant, "data-icon": icon ? 'true' : undefined, ...props, children: body }));
}
//# sourceMappingURL=Callout.js.map