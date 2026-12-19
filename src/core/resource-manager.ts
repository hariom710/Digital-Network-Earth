export interface Disposable {
  dispose(): void;
}

/** Tracks only resources created by this engine. Consumer-owned resources are never tracked. */
export class ResourceManager {
  private readonly resources: Disposable[] = [];
  private disposed = false;

  track<T extends Disposable>(resource: T): T {
    if (this.disposed) throw new Error("cannot track resources after disposal");
    this.resources.push(resource);
    return resource;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (let index = this.resources.length - 1; index >= 0; index -= 1) {
      const resource = this.resources[index];
      if (resource) resource.dispose();
    }
    this.resources.length = 0;
  }

  get size(): number {
    return this.resources.length;
  }
}
