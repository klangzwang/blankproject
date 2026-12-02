export class ResourceLocation {
  public readonly namespace: string;
  public readonly path: string;

  private constructor(namespace: string, path: string) {
    this.namespace = namespace.toLowerCase();
    this.path = path.replace(/^\/+/, '').toLowerCase();
  }

  public static parse(id: string): ResourceLocation {
    const trimmed = id.trim();
    if (!trimmed) {
      throw new Error('ResourceLocation cannot be empty');
    }
    if (trimmed.includes('..') || trimmed.includes('\0')) {
      throw new Error(`Unsafe ResourceLocation: ${id}`);
    }
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) {
      return new ResourceLocation('minecraft', trimmed);
    }
    const ns = trimmed.slice(0, colonIdx) || 'minecraft';
    const path = trimmed.slice(colonIdx + 1);
    if (!path) {
      throw new Error(`Missing path in ResourceLocation: ${id}`);
    }
    return new ResourceLocation(ns, path);
  }

  public static fromNamespaceAndPath(namespace: string, path: string): ResourceLocation {
    return new ResourceLocation(namespace, path);
  }

  public static withDefaultNamespace(path: string): ResourceLocation {
    return ResourceLocation.parse(path);
  }

  public withPrefix(prefix: string): ResourceLocation {
    return new ResourceLocation(this.namespace, `${prefix}${this.path}`);
  }

  public toAssetUrl(subFolder: string, extension = ''): string {
    const cleanSub = subFolder.replace(/^\/+|\/+$/g, '');
    const cleanPath = this.path.startsWith(`${cleanSub}/`) ? this.path : `${cleanSub}/${this.path}`;
    const suffix = extension && !cleanPath.endsWith(extension) ? extension : '';
    return `/assets/${this.namespace}/${cleanPath}${suffix}`;
  }

  public equals(other: ResourceLocation | null | undefined): boolean {
    if (!other) return false;
    return this.namespace === other.namespace && this.path === other.path;
  }

  public toString(): string {
    return `${this.namespace}:${this.path}`;
  }
}
