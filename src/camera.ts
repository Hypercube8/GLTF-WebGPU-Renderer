import type { Props } from "../types/utils"

export abstract class Camera {
    constructor() {

    }
}

class PerspectiveCamera extends Camera {
    aspectRatio?: number; 
    yfov!: number;
    zfar?: number;
    znear!: number;

    constructor(props: Props<Camera>) {
        Object.assign(this, props);
    }
}