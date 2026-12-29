// The name of a component in the registry: its file's, in kebab case (as in registry.mjs).
export const registryName = (source: string) =>
  source.split('/').pop()!.replace(/\.tsx?$/, '').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
