// Imported first by every entry point: fails with a readable message on an
// unsupported Node instead of a cryptic syntax/import error further down.
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 22)) {
  console.error(`Marginalia needs Node 22.22 or later (you have ${process.versions.node}). Run \`nvm use\` (see .nvmrc) or install a newer Node.`);
  process.exit(1);
}
