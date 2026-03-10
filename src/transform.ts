import { 
    mat4, type Mat4, 
    mat3, 
    quat, type Quat, 
    vec3, type Vec3,
} from "wgpu-matrix";

class Transform {
    private isMatrixSynced: boolean = true; 
    private isTranslationSynced: boolean = true;
    private isRotationSynced: boolean = true;
    private isScaleSynced: boolean = true;

    private _matrix: Mat4 = mat4.identity();

    private _translation: Vec3 = vec3.zero();
    private _rotation: Quat = quat.create(0, 0, 0, 1);
    private _scale: Vec3 = vec3.create(1, 1, 1);

    constructor(translation: Vec3, scale: Vec3, rotation: Quat);
    constructor(matrix: Mat4);
    constructor();

    constructor(...args: Float32Array[]) {
        if (args.length == 1) {
            this._matrix = args[0];
            this.updateTRS();
        } else if (args.length == 3) {
            this._translation = args[0];
            this._rotation = args[1];
            this._scale = args[2];
        }
    }

    private getRotation() {
        const rotationScale = mat3.fromMat4(this._matrix);
        const scale = mat4.getScaling(this._matrix);
        return mat3.scale3D(rotationScale, vec3.invert(scale));
    }

    private updateTRS() {
        this._translation = mat4.getTranslation(this._matrix);
        this._scale = mat4.getScaling(this._matrix);
        this._rotation = this.getRotation();
    }

    private updateMatrix() {
        const axisAngle = quat.toAxisAngle(this._rotation);        

        this._matrix = mat4.identity();
        mat4.scale(this._matrix, this._scale, this._matrix);
        mat4.rotate(this._matrix, axisAngle.axis, axisAngle.angle, this._matrix);
        mat4.translate(this._matrix, this._translation, this._matrix);
    }

    get matrix() {
        if (!this.isMatrixSynced) {
            this.updateMatrix();
            this.isMatrixSynced = true;
        }
        return this._matrix;
    }

    set matrix(matrix: Mat4) {
        this._matrix = matrix;

        this.isTranslationSynced = false;
        this.isRotationSynced = false;
        this.isScaleSynced = false;
    }

    get translation() {
        if (!this.isTranslationSynced) {
            this._translation = mat4.getTranslation(this._matrix);
            this.isTranslationSynced = true;
        }
        return this._translation;
    }

    set translation(translation: Vec3) {
        this.isMatrixSynced = false;
        this._translation = translation;
    }
    
    get rotation() {
        if (!this.isRotationSynced) {
            this._rotation = this.getRotation();
            this.isRotationSynced = true;
        }
        return this._rotation;
    }

    set rotation(rotation: Quat) {
        this.isMatrixSynced = false;
        this._rotation = rotation;
    }

    get scale() {
        if (!this.isScaleSynced) {
            this._scale = mat4.getScaling(this._matrix);
            this.isScaleSynced = true;
        }
        return this._scale;
    }

    set scale(scale: Vec3) {
        this.isMatrixSynced = false;
        this._scale = scale;
    }
}

export default Transform;