const swaggerSpec = {
    openapi: "3.0.0",
    info: {
        title: "HRMS Backend API",
        version: "1.0.0",
        description: "API documentation for the HRMS backend services.",
    },
    servers: [
        {
            url: "http://localhost:5000",
            description: "Local development server",
        },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
            },
        },
        schemas: {
            UserCredentials: {
                type: "object",
                properties: {
                    email: { type: "string", example: "user@example.com" },
                    password: { type: "string", example: "Password123" },
                },
                required: ["email", "password"],
            },
            RegisterRequest: {
                type: "object",
                properties: {
                    name: { type: "string", example: "Jane Doe" },
                    email: { type: "string", example: "jane@example.com" },
                    password: { type: "string", example: "Password123" },
                    role: { type: "string", example: "employee" },
                },
                required: ["name", "email", "password"],
            },
            LeaveRequest: {
                type: "object",
                properties: {
                    startDate: { type: "string", format: "date", example: "2026-05-01" },
                    endDate: { type: "string", format: "date", example: "2026-05-05" },
                    type: { type: "string", example: "Vacation" },
                    reason: { type: "string", example: "Family trip" },
                },
                required: ["startDate", "endDate", "type", "reason"],
            },
            LocationRequest: {
                type: "object",
                properties: {
                    name: { type: "string", example: "Head Office" },
                    address: { type: "string", example: "123 Main St" },
                },
                required: ["name", "address"],
            },
            CameraRequest: {
                type: "object",
                properties: {
                    name: { type: "string", example: "Front Gate Cam" },
                    locationId: { type: "string", example: "645da0a1f0a9c8b1b49f27e2" },
                    url: { type: "string", example: "https://camera.example.com/stream" },
                },
                required: ["name", "locationId", "url"],
            },
        },
    },
    security: [{ bearerAuth: [] }],
    paths: {
        "/api/auth/register": {
            post: {
                tags: ["Authentication"],
                summary: "Register a new user",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/RegisterRequest" },
                        },
                    },
                },
                responses: {
                    201: { description: "User registered successfully." },
                    400: { description: "Validation error." },
                    409: { description: "Email already exists." },
                },
            },
        },
        "/api/auth/login": {
            post: {
                tags: ["Authentication"],
                summary: "Login with email and password",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/UserCredentials" },
                        },
                    },
                },
                responses: {
                    200: { description: "Login successful." },
                    401: { description: "Invalid credentials." },
                },
            },
        },
        "/api/users/profile": {
            get: {
                tags: ["Users"],
                summary: "Get current user profile",
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: "User profile returned." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/users": {
            get: {
                tags: ["Users"],
                summary: "Get all users (admin only)",
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: "List of users returned." },
                    401: { description: "Unauthorized." },
                    403: { description: "Not authorized." },
                },
            },
        },
        "/api/users/{id}": {
            put: {
                tags: ["Users"],
                summary: "Update a user",
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { type: "object" },
                        },
                    },
                },
                responses: {
                    200: { description: "User updated." },
                    401: { description: "Unauthorized." },
                    403: { description: "Not authorized." },
                },
            },
        },
        "/api/leaves": {
            post: {
                tags: ["Leaves"],
                summary: "Apply for leave",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/LeaveRequest" },
                        },
                    },
                },
                responses: {
                    201: { description: "Leave applied." },
                    401: { description: "Unauthorized." },
                },
            },
            get: {
                tags: ["Leaves"],
                summary: "Get leave requests for current user or admin",
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: "Leave requests returned." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/leaves/{id}/status": {
            patch: {
                tags: ["Leaves"],
                summary: "Update leave status (admin only)",
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    status: { type: "string", example: "approved" },
                                },
                                required: ["status"],
                            },
                        },
                    },
                },
                responses: {
                    200: { description: "Leave status updated." },
                    401: { description: "Unauthorized." },
                    403: { description: "Not authorized." },
                },
            },
        },
        "/api/locations": {
            get: {
                tags: ["Locations"],
                summary: "Get location list",
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: "Locations returned." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/locations/add-location": {
            post: {
                tags: ["Locations"],
                summary: "Add a new location",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/LocationRequest" },
                        },
                    },
                },
                responses: {
                    201: { description: "Location created." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/locations/update/{id}": {
            put: {
                tags: ["Locations"],
                summary: "Update a location",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/LocationRequest" },
                        },
                    },
                },
                responses: {
                    200: { description: "Location updated." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/locations/delete/{id}": {
            delete: {
                tags: ["Locations"],
                summary: "Delete a location",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                responses: {
                    200: { description: "Location deleted." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/cameras": {
            get: {
                tags: ["Cameras"],
                summary: "Get camera list",
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: "Cameras returned." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/cameras/add-camera": {
            post: {
                tags: ["Cameras"],
                summary: "Add a new camera",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/CameraRequest" },
                        },
                    },
                },
                responses: {
                    201: { description: "Camera added." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/cameras/update/{id}": {
            put: {
                tags: ["Cameras"],
                summary: "Update a camera",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/CameraRequest" },
                        },
                    },
                },
                responses: {
                    200: { description: "Camera updated." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/cameras/delete/{id}": {
            delete: {
                tags: ["Cameras"],
                summary: "Delete a camera",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                responses: {
                    200: { description: "Camera deleted." },
                    401: { description: "Unauthorized." },
                },
            },
        },
        "/api/cameras/get-cameras-by-location/{locationId}": {
            get: {
                tags: ["Cameras"],
                summary: "Get cameras by location ID",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "locationId", in: "path", required: true, schema: { type: "string" } },
                ],
                responses: {
                    200: { description: "Cameras returned." },
                    401: { description: "Unauthorized." },
                },
            },
        },
    },
};

export default swaggerSpec;
