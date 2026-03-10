import { validateBytes } from "gltf-validator";
import type { GlTF } from "../types/glTF";
import Node from "./node";
import type { Image } from "../types/glTF";
import { basename, dirname, join } from "path-browserify";

interface GLTFOptions {
    validate?: boolean;
}

class GLTF {
    private static resourceCache: Map<String, ArrayBuffer> = new Map();

    static async load(path: string, options: GLTFOptions = {}) {
        const data = await GLTF.getData(path);
        console.log(data);

        if (options.validate) {
            const report = await GLTF.validate(path, data);
            console.log(report);
        }
        
        console.log(dirname(path));
        // const str = new TextDecoder().decode(buffer);
        // const obj: GlTF = JSON.parse(str) as GlTF;
        // console.log(obj.scenes);
    }

    private static async getData(path: String) {
        const response = await fetch(path);
        const buffer = await response.arrayBuffer();
        return buffer;
    }

    private static async validate(path: String, data: ArrayBuffer) {
        const report = await validateBytes(new Uint8Array(data), {
            uri: basename(path),
            format: "gltf",
            maxIssues: 10,
            externalResourceFunction: (uri) => {
                return new Promise(async (resolve, reject) => {
                    if (GLTF.resourceCache.has(uri)) {
                        resolve(GLTF.resourceCache.get(uri));
                    } else {
                        const data = await GLTF.getData(join(dirname(path), uri))
                        resolve(new Uint8Array(data));
                    }
                });
            }
        });
        
        return report;
    } 

    private constructor() {}
}

export default GLTF;