/**
 * Every case file in this folder, imported statically so the bundler ships them
 * with the pages that read them. Written by scripts/new-project.mjs: run it, or
 * add an import here by hand, when a new <slug>.json appears.
 * scripts/projects.test.ts fails if a JSON file here is missing from this list.
 */
import p0 from './condo-move-miami-beach-to-davie.json';
import p1 from './studio-move-coral-springs-to-parkland.json';
import p2 from './two-stop-move-pompano-beach-to-miami.json';

export const PROJECT_FILES: unknown[] = [p0, p1, p2];
