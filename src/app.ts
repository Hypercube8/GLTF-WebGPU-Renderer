import Context from "./context";
import GLTF from "./gltf";
import Transform from "./transform";
import { quat } from "wgpu-matrix";

class App {
    static async create() {
        const { context, module, pipeline, renderPassDescriptor } = await App.init();
        return new App(context, module, pipeline, renderPassDescriptor);
    }

    private static async init() {
        const context = await Context.create();
        const { device, canvasContext, presentationFormat } = context;

        await GLTF.load("/Avocado/Avocado.gltf", {
            validate: true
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
            `
        });

        const pipeline = await device.createRenderPipelineAsync({
            label: 'our hardcoded red triangle pipeline',
            layout: 'auto',
            vertex: {
                entryPoint: 'vs',
                module
            },
            fragment: {
                entryPoint: 'fs',
                module,
                targets: [{ format: presentationFormat }],
            }
        });

        const renderPassDescriptor: GPURenderPassDescriptor = {
            label: 'our basic canvas renderPass',
            colorAttachments: [
                {
                    view: canvasContext.getCurrentTexture().createView(),
                    clearValue: [0.3, 0.3, 0.3, 1],
                    loadOp: 'clear',
                    storeOp: 'store',
                },
            ],
        }; 

        return {
            context,
            module,
            pipeline,
            renderPassDescriptor
        }
    }

    private constructor(
        public context: Context,
        public moudle: GPUShaderModule,
        public pipeline: GPURenderPipeline,
        public renderPassDescriptor: GPURenderPassDescriptor
    ) {}

    run() {
        const { canvasContext, device } = this.context;

        (this.renderPassDescriptor as any).colorAttachments[0].view =
        canvasContext.getCurrentTexture().createView();
 
        // make a command encoder to start encoding commands
        const encoder = device.createCommandEncoder({ label: 'our encoder' });
    
        // make a render pass encoder to encode render specific commands
        const pass = encoder.beginRenderPass(this.renderPassDescriptor);
        pass.setPipeline(this.pipeline);
        pass.draw(3);  // call our vertex shader 3 times
        pass.end();
    
        const commandBuffer = encoder.finish();
        device.queue.submit([commandBuffer]);
    }
}

export default App;