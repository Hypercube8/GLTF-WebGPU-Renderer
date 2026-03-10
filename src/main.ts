import App from "./app.ts"

async function main() {
    try {
        const app = await App.create();
        app.run()
    } catch (e) {
        if (e instanceof Error) {
            console.log("An error was encountered: ", e.message)
        } else {
            console.log("An unknown error was encountered: ", e)
        }
    }
}

main();