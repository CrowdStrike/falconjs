import { readFileSync, writeFileSync } from "node:fs";

const modelPath = process.argv[2];
const actorArrays = ["capabilities", "motivations", "objectives", "origins", "target_countries", "target_industries", "target_regions"];

let model = readFileSync(modelPath, "utf8");

for (const field of actorArrays) {
    // The fields parameter can omit these arrays. Keep the SDK's existing array types.
    const generated = `(json['${field}'] as Array<any>).map(DomainEntityFromJSON)`;
    const normalized = `((json['${field}'] ?? []) as Array<any>).map(DomainEntityFromJSON)`;

    if (!model.includes(generated)) {
        throw new Error(`Cannot find the generated actor array decoder for ${field} in ${modelPath}`);
    }

    model = model.replace(generated, normalized);
}

writeFileSync(modelPath, model);
