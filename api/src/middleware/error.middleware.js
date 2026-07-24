export const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // 1. Mongoose Bad Object Id Error
    if (err.name === "CastError") {
        message = `Resource not found. Invalid: ${err.path}`;
        statusCode = 400;
    }

    // 2. Mongoose Duplicate Key Error (e.g., registering an existing email)
    if (err.code === "11000") {
        message = `Duplicate ${Object.keys(err.keyValue)} entered`;
        statusCode = 400;
    }

    // 3. Mongoose Validation Error
    if (err.name === "ValidationError") {
        message = Object.values(err.errors).map((val) => val.message).join(", ");
        statusCode = 400;
    }

    // 4. JWT Errors (You just dealt with these!)
    if (err.name === "JsonWebTokenError") {
        message = "JSON Web Token is invalid. Try again.";
        statusCode = 401;
    }

    if (err.name === "TokenExpiredError") {
        message = "JSON Web Token is expired. Try again.";
        statusCode = 401;
    }

    // Send the final response
    return res.status(statusCode).json({
        success: false,
        message: message,
        // Only show the deep stack trace if we are in development mode
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined
    });
};