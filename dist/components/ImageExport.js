const svgNamespace = 'http://www.w3.org/2000/svg';
export function isSvgSource(src) {
    return /^data:/i.test(src)
        ? /^data:image\/svg\+xml[,;]/i.test(src)
        : /\.svg$/i.test(src.split(/[?#]/, 1)[0]);
}
export function imageFileName(src, alt, format) {
    const mime = /^data:image\/([\w.+-]+)/i.exec(src)?.[1].toLowerCase();
    let name = /^(data|blob):/i.test(src) ? '' : src.split(/[?#]/, 1)[0].split('/').pop() ?? '';
    try {
        name = decodeURIComponent(name);
    }
    catch {
        // A literal percent sign is legal in a filename.
    }
    const extension = /\.([a-z0-9]+)$/i.exec(name)?.[1];
    if (extension)
        name = name.slice(0, -extension.length - 1).replace(/-[a-f0-9]{8,64}$/i, '');
    const clean = (value) => value.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '').trim();
    // Alt text is often a full sentence; its lead phrase before Chinese punctuation names the file.
    const lead = clean(alt).split(/[：，。；（]/, 1)[0];
    const base = clean(name) || Array.from(lead).slice(0, 60).join('').trim() || 'image';
    const suffix = format || extension || (mime === 'svg+xml' ? 'svg' : mime);
    return suffix ? `${base}.${suffix}` : base;
}
const presentation = [
    'color', 'fill', 'fill-opacity', 'fill-rule', 'opacity', 'stroke', 'stroke-width',
    'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap',
    'stroke-linejoin', 'paint-order', 'vector-effect', 'font-family', 'font-size',
    'font-style', 'font-weight', 'letter-spacing', 'text-anchor', 'dominant-baseline',
    'visibility', 'display',
];
const helpers = [
    '.de-board__edge-hit', '.de-board__edge-handles', '.de-board__connection-preview',
    '.de-board__ports', '.de-board__guides',
].join(',');
function cloneStyled(source) {
    const clone = source.cloneNode(false);
    const computed = getComputedStyle(source);
    for (const key of presentation) {
        clone.style.setProperty(key, computed.getPropertyValue(key));
    }
    for (const child of source.childNodes) {
        if (child instanceof SVGElement) {
            if (!child.matches(helpers))
                clone.append(cloneStyled(child));
        }
        else {
            clone.append(child.cloneNode(true));
        }
    }
    return clone;
}
export function serializeBoardSvg(svg) {
    const clone = cloneStyled(svg);
    const { x, y, width, height } = svg.viewBox.baseVal;
    clone.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns', svgNamespace);
    clone.setAttribute('width', String(width));
    clone.setAttribute('height', String(height));
    clone.removeAttribute('aria-hidden');
    // A real rectangle also works in viewers that ignore CSS on the SVG viewport.
    let parent = svg.parentElement;
    while (parent) {
        const color = getComputedStyle(parent).backgroundColor;
        if (color === 'rgba(0, 0, 0, 0)' || color === 'transparent') {
            parent = parent.parentElement;
            continue;
        }
        const background = svg.ownerDocument.createElementNS(svgNamespace, 'rect');
        for (const [key, value] of Object.entries({ x, y, width, height, fill: color })) {
            background.setAttribute(key, String(value));
        }
        clone.prepend(background);
        break;
    }
    return new XMLSerializer().serializeToString(clone);
}
function boardBlob(svg) {
    return new Blob([serializeBoardSvg(svg)], { type: 'image/svg+xml;charset=utf-8' });
}
export function pngDimensions(width, height, displayWidth) {
    const pixels = Math.min(4096, Math.ceil(Math.max(width, displayWidth * 3)));
    return { width: pixels, height: Math.max(1, Math.round(pixels * height / width)) };
}
function remote(url) {
    return /^https?:$/.test(url.protocol) && url.origin !== location.origin;
}
async function renderPng(source) {
    const objectUrl = source instanceof SVGSVGElement ? URL.createObjectURL(boardBlob(source)) : '';
    try {
        const image = new Image();
        if (source instanceof HTMLImageElement) {
            const src = source.currentSrc || source.src;
            if (remote(new URL(src)))
                image.crossOrigin = source.crossOrigin || 'anonymous';
            image.src = src;
        }
        else {
            image.src = objectUrl;
        }
        await image.decode();
        const size = pngDimensions(image.naturalWidth, image.naturalHeight, source.getBoundingClientRect().width);
        const canvas = document.createElement('canvas');
        canvas.width = size.width;
        canvas.height = size.height;
        const context = canvas.getContext('2d');
        if (!context)
            throw new Error('Canvas unavailable');
        context.drawImage(image, 0, 0, size.width, size.height);
        return await new Promise((resolve, reject) => {
            canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('PNG encoding failed')), 'image/png');
        });
    }
    finally {
        if (objectUrl)
            URL.revokeObjectURL(objectUrl);
    }
}
function download(file, name) {
    const link = document.createElement('a');
    link.href = typeof file === 'string' ? file : URL.createObjectURL(file);
    link.download = name;
    if (typeof file === 'string' && remote(new URL(file)))
        link.target = '_blank';
    link.rel = 'noopener';
    link.click();
    if (typeof file !== 'string')
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export async function downloadOriginal(source, title) {
    if (source instanceof SVGSVGElement) {
        download(boardBlob(source), imageFileName('', title, 'svg'));
        return;
    }
    const src = source.currentSrc || source.src;
    const url = new URL(src);
    if (!/^(https?|blob|data):$/.test(url.protocol))
        throw new Error('Unsupported image URL');
    const name = imageFileName(src, source.alt);
    if (remote(url)) {
        // Cross-origin links can ignore download. Prefer a same-origin blob when CORS permits.
        try {
            const response = await fetch(src);
            if (!response.ok)
                throw new Error('Image unavailable');
            download(await response.blob(), name);
            return;
        }
        catch {
            download(src, name);
            return '跨域限制，请在原图页面另存图片';
        }
    }
    download(src, name);
}
export async function exportPng(source, title, copy) {
    if (copy && (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined')) {
        return '当前浏览器不支持复制图片';
    }
    const png = renderPng(source);
    try {
        if (copy) {
            // Start the write during the user gesture, before decoding or drawing.
            const item = new ClipboardItem({ 'image/png': png });
            await Promise.all([png, navigator.clipboard.write([item])]);
            return '图片已复制';
        }
        const src = source instanceof HTMLImageElement ? source.currentSrc || source.src : '';
        download(await png, imageFileName(src, title, 'png'));
    }
    catch (error) {
        const failed = await png.then(() => false, () => true);
        if (failed && source instanceof HTMLImageElement && remote(new URL(source.currentSrc || source.src))) {
            return (await downloadOriginal(source, title)) || '无法生成 PNG，已改为下载原图';
        }
        throw error;
    }
}
//# sourceMappingURL=ImageExport.js.map