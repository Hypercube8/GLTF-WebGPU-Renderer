import Context from "./context";
import GLTF from "./gltf";

interface AppState {
  context: Context;
  pipeline: GPURenderPipeline;
  renderPassDescriptor: GPURenderPassDescriptor;
}

class App {
  private context!: Context;
  private pipeline!: GPURenderPipeline;
  private renderPassDescriptor!: GPURenderPassDescriptor;

  static async create() {
    const state: Partial<AppState> = {};
    await App.init(state);
    return new App(state as AppState);
  }

  private static async init(state: Partial<AppState>) {
    state.context = await Context.create();
    const { device, canvasContext, presentationFormat } = state.context;

    await GLTF.load("/Avocado/Avocado.gltf", {
      validate: true,
    });

    const module = device.createShaderModule({
      label: "Hardcoded triangle",
      code: `/* wgsl */ 
            @vertex fn vs(
                @builtin(vertex_index) vertexIndex : u32
            ) -> @builtin(position) vec4f {
                let pos = array(
                vec2f( 0.0,  0.5),  // top center
                vec2f(-0.5, -0.5),  // bottom left
                vec2f( 0.5, -0.5)   // bottom right
                );
        
                return vec4f(pos[vertexIndex], 0.0, 1.0);
            }
        
            @fragment fn fs() -> @location(0) vec4f {
                return vec4f(1.0, 0.0, 0.0, 1.0);
            }
            `,
    });

    state.pipeline = await device.createRenderPipelineAsync({
      label: "our hardcoded red triangle pipeline",
      layout: "auto",
      vertex: {
        entryPoint: "vs",
        module,
      },
      fragment: {
        entryPoint: "fs",
        module,
        targets: [{ format: presentationFormat }],
      },
    });

    state.renderPassDescriptor = {
      label: "our basic canvas renderPass",
      colorAttachments: [
        {
          view: canvasContext.getCurrentTexture().createView(),
          clearValue: [0.3, 0.3, 0.3, 1],
          loadOp: "clear",
          storeOp: "store",
        } as GPURenderPassColorAttachment,
      ],
    };
  }

  private constructor(state: AppState) {
    Object.assign(this, state);
  }

  run() {
    const { canvasContext, device } = this.context;

    (this.renderPassDescriptor as any).colorAttachments[0].view = canvasContext
      .getCurrentTexture()
      .createView();

    // make a command encoder to start encoding commands
    const encoder = device.createCommandEncoder({ label: "our encoder" });

    // make a render pass encoder to encode render specific commands
    const pass = encoder.beginRenderPass(this.renderPassDescriptor);
    pass.setPipeline(this.pipeline);
    pass.draw(3); // call our vertex shader 3 times
    pass.end();

    const commandBuffer = encoder.finish();
    device.queue.submit([commandBuffer]);
  }
}

export default App;
