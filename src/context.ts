class Context {
    readonly canvas: HTMLCanvasElement;
    readonly canvasContext: GPUCanvasContext;
    readonly presentationFormat: GPUTextureFormat;

    static async create() {
        const { adapter, device } = await this.getHardwareContext();

        return new Context(
            adapter,
            device
        );
    }

    private static async getHardwareContext() {
        const adapter = await navigator.gpu?.requestAdapter();
        const device = await adapter?.requestDevice();

        if (!device) {
            throw new Error("WebGPU is not supported.");
        }

        return { 
            adapter: adapter!,
            device
        }
    }

    private constructor(
        public readonly adapter: GPUAdapter, 
        public readonly device: GPUDevice
    ) {
        const { canvas, canvasContext, presentationFormat } = this.getCanvasContext(this.device);
        this.canvas = canvas;
        this.canvasContext = canvasContext;
        this.presentationFormat = presentationFormat;
    }

    private getCanvasContext(device: GPUDevice) {
        const canvas = document.querySelector("canvas")!;
        const canvasContext = canvas.getContext("webgpu")!;

        const presentationFormat = navigator.gpu.getPreferredCanvasFormat();
        canvasContext.configure({
            device: device, 
            format: presentationFormat
        });

        return {
            canvas,
            canvasContext,
            presentationFormat
        }
    }
}

export default Context;