export class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;

        // This flags the error as a predictable, operational error 
        // (like validation failures) rather than an unknown bug
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
};