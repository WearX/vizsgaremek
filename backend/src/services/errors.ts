// Service layer hibaja - a controller ezt HTTP valaszra fordítja.
export class ServiceError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ServiceError';
  }
}
