import { mkdir, writeFile } from "node:fs/promises";

export async function report(name, errors, metrics) {
    await mkdir("quality-reports", { recursive: true });
    const path = "quality-reports/" + name + ".json";
    await writeFile(path, JSON.stringify({ timestamp: new Date(), ...metrics, errors }, null, 2) + "\n");
    console.log(name + ": " + metrics.pages + " pages, " + metrics.assets + " assets, " + errors.length + " issues. " + path);
    if (errors.length) {
        console.error(errors.join("\n"));
        process.exitCode = 1;
    }
}
