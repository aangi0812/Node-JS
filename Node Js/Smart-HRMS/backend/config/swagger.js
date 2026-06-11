const swaggerUi = require('swagger-ui-express');

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Smart HRMS API',
    version: '1.0.0',
    description: 'API documentation for the Smart HRMS backend with auth, leave, attendance, and dashboard endpoints.',
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local development server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      LoginRequest: {
        type: 'object',
        properties: {
          email: { type: 'string', example: 'user@example.com' },
          password: { type: 'string', example: 'password123' },
        },
        required: ['email', 'password'],
      },
      RegisterRequest: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'John Doe' },
          email: { type: 'string', example: 'user@example.com' },
          password: { type: 'string', example: 'password123' },
          role: { type: 'string', enum: ['admin', 'manager', 'employee'], example: 'employee' },
        },
        required: ['name', 'email', 'password'],
      },
      LeaveRequest: {
        type: 'object',
        properties: {
          startDate: { type: 'string', format: 'date' },
          endDate: { type: 'string', format: 'date' },
          reason: { type: 'string' },
        },
        required: ['startDate', 'endDate', 'reason'],
      },
      LeaveStatusUpdate: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['approved', 'rejected'] },
        },
        required: ['status'],
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' },
            },
          },
        },
        responses: {
          201: { description: 'User registered successfully' },
          400: { description: 'Validation or conflict error' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login and receive a JWT token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          200: { description: 'Authentication successful' },
          400: { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/profile': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'User profile returned' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/auth/notifications': {
      get: {
        tags: ['Auth'],
        summary: 'List user notifications',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Notifications returned' },
        },
      },
    },
    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Update password using email and new password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', example: 'user@example.com' },
                  password: { type: 'string', example: 'newPassword123' },
                },
                required: ['email', 'password'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Password updated successfully' },
          400: { description: 'Email and password are required' },
          404: { description: 'User not found' },
        },
      },
    },
    '/api/leaves': {
      post: {
        tags: ['Leave'],
        summary: 'Apply for leave',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LeaveRequest' },
            },
          },
        },
        responses: {
          201: { description: 'Leave request submitted' },
        },
      },
      get: {
        tags: ['Leave'],
        summary: 'Get leave requests',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Leave requests returned' },
        },
      },
    },
    '/api/leaves/all': {
      get: {
        tags: ['Leave'],
        summary: 'Get all leave requests',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'All leave requests returned' },
          403: { description: 'Forbidden - Admin/Manager access required' },
        },
      },
    },
    '/api/leaves/{id}/status': {
      patch: {
        tags: ['Leave'],
        summary: 'Update leave status',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Leave request ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LeaveStatusUpdate' },
            },
          },
        },
        responses: {
          200: { description: 'Leave status updated' },
          403: { description: 'Forbidden' },
        },
      },
    },
    '/api/attendance/check-in': {
      post: {
        tags: ['Attendance'],
        summary: 'Check in for today',
        security: [{ bearerAuth: [] }],
        responses: {
          201: { description: 'Checked in' },
        },
      },
    },
    '/api/attendance/check-out': {
      post: {
        tags: ['Attendance'],
        summary: 'Check out for today',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Checked out' },
        },
      },
    },
    '/api/attendance': {
      get: {
        tags: ['Attendance'],
        summary: 'Get attendance records',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Attendance records returned' },
        },
      },
    },
    '/api/attendance/all': {
      get: {
        tags: ['Attendance'],
        summary: 'Get all employees attendance records (Admin only)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'All attendance records returned' },
          403: { description: 'Forbidden - Admin access required' },
        },
      },
    },
    '/api/dashboard': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get dashboard summary',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Dashboard summary returned' },
        },
      },
    },
    '/api/dashboard/get_result_attendance_graph': {
      post: {
        tags: ['Dashboard'],
        summary: 'Get attendance graph data for admin dashboard',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  start_date_time: { type: 'string', format: 'date-time', example: '2026-05-06T18:30:00Z' },
                  end_date_time: { type: 'string', format: 'date-time', example: '2026-05-07T18:29:59Z' },
                  time_zone: { type: 'string', example: 'Asia/Calcutta' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Attendance graph data returned' },
          403: { description: 'Forbidden - Admin access required' },
        },
      },
    },
    '/api/dashboard/get_result_attendance_details': {
      post: {
        tags: ['Dashboard'],
        summary: 'Get detailed attendance pairs by date',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  start_date_time: { type: 'string', format: 'date-time', example: '2026-05-06T18:30:00Z' },
                  end_date_time: { type: 'string', format: 'date-time', example: '2026-05-07T18:29:59Z' },
                  empolyee_id: { type: 'string', example: '69fc352d1fb38106d2531e74' },
                  employee_id: { type: 'string', example: '69fc352d1fb38106d2531e74' },
                  time_zone: { type: 'string', example: 'Asia/Calcutta' },
                },
                required: ['start_date_time', 'end_date_time'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Attendance details returned' },
          403: { description: 'Forbidden - Admin access required' },
        },
      },
    },
  },
};

module.exports = { swaggerUi, swaggerDocument };
