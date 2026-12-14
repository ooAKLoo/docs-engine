export declare function isSvgSource(src: string): boolean;
export declare function imageFileName(src: string, alt: string, format?: 'svg' | 'png'): string;
export declare function serializeBoardSvg(svg: SVGSVGElement): string;
export declare function pngDimensions(width: number, height: number, displayWidth: number): {
    width: number;
    height: number;
};
type Source = HTMLImageElement | SVGSVGElement;
export declare function downloadOriginal(source: Source, title: string): Promise<"跨域限制，请在原图页面另存图片" | undefined>;
export declare function exportPng(source: Source, title: string, copy: boolean): Promise<"跨域限制，请在原图页面另存图片" | "当前浏览器不支持复制图片" | "图片已复制" | "无法生成 PNG，已改为下载原图" | undefined>;
export {};
//# sourceMappingURL=ImageExport.d.ts.map