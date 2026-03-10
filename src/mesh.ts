import type { Props } from "../types/utils"; 

class Mesh {
    primitives: MeshPrimitive;
    name?: String;

    constructor(props: Props<Mesh>) {
        Object.assign(this, props);
    }
}

export default Mesh;