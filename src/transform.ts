import {
  mat4,
  type Mat4,
  type Mat4Arg,
  mat3,
  quat,
  type Quat,
  type QuatArg,
  vec3,
  type Vec3,
  type Vec3Arg,
} from "wgpu-matrix";

class Transform {
  public translation: Vec3 = vec3.zero();
  public rotation: Quat = quat.identity();
  public scale: Vec3 = vec3.create(1, 1, 1);

  constructor(translation: Vec3Arg, rotation: QuatArg, scale: Vec3Arg);
  constructor(matrix: Mat4Arg);
  constructor();

  constructor(...args: Float32Array[]) {
    if (args.length == 1) {
      this.matrix = args[0];
    } else if (args.length == 3) {
      this.translation = args[0];
      this.rotation = args[1];
      this.scale = args[2];
    }
  }

  private static getRotationFromMatrix(matrix: Mat4Arg) {
    const rotationScale = mat3.fromMat4(matrix);
    const scale = mat4.getScaling(rotationScale);
    return mat3.scale3D(rotationScale, vec3.invert(scale));
  }

  private static getTRSFromMatrix(matrix: Mat4Arg): [Vec3, Quat, Vec3] {
    const translation = mat4.getTranslation(matrix);
    const rotation = Transform.getRotationFromMatrix(matrix);
    const scale = mat4.getScaling(matrix);
    return [translation, rotation, scale];
  }

  get matrix() {
    const matrix = mat4.identity();
    mat4.translate(matrix, this.translation, matrix);
    mat4.scale(matrix, this.scale, matrix);
    const { axis, angle } = quat.toAxisAngle(this.rotation);
    mat4.axisRotate(matrix, axis, angle, matrix);
    return matrix;
  }

  set matrix(matrix: Mat4) {
    const trs = Transform.getTRSFromMatrix(matrix);
    this.translation = trs[0];
    this.rotation = trs[1];
    this.scale = trs[2];
  }
}

export default Transform;
