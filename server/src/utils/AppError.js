// An error whose message is safe to show to the user.
// Any other kind of error is treated as "internal" and is hidden from the frontend.
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
