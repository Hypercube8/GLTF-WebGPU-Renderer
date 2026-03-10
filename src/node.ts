import type { Props } from "../types/utils";
import { Camera } from "./camera";
import Transform from "./transform";
import Mesh from "./mesh";

class Node {
    camera?: Camera;
    children?: Node[]; 
    mesh?: Mesh;
    transform: Transform = new Transform();
    name?: String;

    constructor(props: Props<Node>) {
        Object.assign(this, props);
    }
}

export default Node;