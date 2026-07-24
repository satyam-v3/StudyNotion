import jwt from "jsonwebtoken";

export const authMiddleware = async (req, res, next) => {
    try {
        // 1. Extract the token from the Authorization header
        // Expected format: "Bearer <token>"
        const authHeader = req.header("Authorization");

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided or invalid format.",
            });
        }

        // 2. Isolate the token string
        const token = authHeader.replace("Bearer ", "");

        // 3. Verify the token using your secret key
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

        // 4. Attach the decoded payload to the request object
        // Based on auth.utils.js, decoded contains { userId: "..." }
        req.user = decoded;

        // 5. Pass control to the next middleware or the final controller
        next();

    } catch (error) {
        // Handle specific JWT errors gracefully so the frontend knows exactly what to do
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Access token expired",
                code: "TOKEN_EXPIRED", // The frontend will look for this exact code to trigger the /refresh route
            });
        }

        return res.status(401).json({
            success: false,
            message: "Invalid access token",
        });
    }
};