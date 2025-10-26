// Egyedi hiba osztály a service réteghez
export class ServiceError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
