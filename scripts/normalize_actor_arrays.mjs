import { readFileSync, writeFileSync } from "node:fs";

const modelPath = process.argv[2];
if (!modelPath) {
    throw new Error("Usage: node scripts/normalize_actor_arrays.mjs <generated actor model>");
}
const actorArrays = ["capabilities", "motivations", "objectives", "origins", "target_countries", "target_industries", "target_regions"];

let model = readFileSync(modelPath, "utf8");

for (const field of actorArrays) {
    // The fields parameter can omit these arrays. Keep the SDK's existing array types.
    const generated = `(json['${field}'] as Array<any>).map(DomainEntityFromJSON)`;
    const normalized = `((json['${field}'] ?? []) as Array<any>).map(DomainEntityFromJSON)`;

    if (model.indexOf(generated) === -1 || model.indexOf(generated) !== model.lastIndexOf(generated)) {
        throw new Error(`Expected exactly one generated actor array decoder for ${field} in ${modelPath}`);
    }

    model = model.replace(generated, normalized);
}

writeFileSync(modelPath, model);
