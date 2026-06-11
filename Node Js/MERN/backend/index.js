import express from 'express';
import { ObjectId } from 'mongodb';
import { connection, collectionName } from './dbconfig.js';
import cors from 'cors';
import { log } from 'console';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const app = express();
app.use(cors({ origin: 'http://localhost:5173' , credentials: true }));
app.use(express.json());
app.use(cookieParser());

const swaggerDefinition = {
    openapi: '3.0.0',
    info: {
        title: 'Task API',
        version: '1.0.0',
        description: 'Task management backend API with authentication and task operations.'
    },
    servers: [
        {
            url: 'http://localhost:3200'
        }
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT'
            }
        }
    }
};

const swaggerOptions = {
    swaggerDefinition,
    apis: ['./index.js']
};

const swaggerSpec = swaggerJSDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


/**
 * @swagger
 * components:
 *   schemas:
 *     Task:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         completed:
 *           type: boolean
 *     User:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *         password:
 *           type: string
 */
/**
 * @swagger
 * /add-task:
 *   post:
 *     summary: Add a new task
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Task'
 *     responses:
 *       201:
 *         description: Task added successfully
 *       500:
 *         description: Failed to add task
 */
app.post('/add-task', verifyToken,async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.insertOne(req.body);
    if (result) {
        res.status(201).send({
            message: 'Task added successfully',
            success: 'true',
            data: req.body
        });
    }
    else {
        res.status(500).send({
            message: 'Failed to add task',
            success: 'false'
        });
    }
});
/**
 * @swagger
 * /get-tasks:
 *   get:
 *     summary: Get all tasks
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *       500:
 *         description: Failed to retrieve tasks
 */
app.get('/get-tasks',verifyToken, async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.find({}).toArray();
    if (result) {
        res.status(200).send({
            message: 'Tasks retrieved successfully',
            success: 'true',
            data: result
        });
    }
    else {
        res.status(500).send({
            message: 'Failed to retrieve tasks',
            success: 'false'
        });
    }
});

/**
 * @swagger
 * /delete-task/id:
 *   delete:
 *     summary: Delete a task by id
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *       500:
 *         description: Failed to delete task
 */
app.delete('/delete-task/:id', verifyToken,async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const filter = { _id: new ObjectId(req.params.id) };
    const result = await collection.deleteOne(filter);
    if (result.deletedCount > 0) {
        res.status(200).send({
            message: 'Task deleted successfully',
            success: 'true'
        });
    }
    else {
        res.status(500).send({
            message: 'Failed to delete task',
            success: 'false'
        });
    }
});

/**
 * @swagger
 * /get-task-by-id/id:
 *   get:
 *     summary: Get a task by id
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *       500:
 *         description: Failed to retrieve task
 */
app.get('/get-task-by-id/:id', verifyToken,async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    log(req.params.id, req.body);
    const filter = { _id: new ObjectId(req.params.id) };
    const result = await collection.findOne(filter);
    if (result) {
        res.status(200).send({
            message: 'Task retrieved successfully',
            success: 'true',
            data: result
        });
    }
    else {
        res.status(500).send({
            message: 'Failed to retrieve task',
            success: 'false'
        });
    }
});
/**
 * @swagger
 * /update-task/id:
 *   put:
 *     summary: Update a task by id
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Task'
 *     responses:
 *       200:
 *         description: Task updated successfully
 *       400:
 *         description: No valid fields provided for update
 *       500:
 *         description: Failed to update task
 */
app.put('/update-task/:id',verifyToken, async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const filter = { _id: new ObjectId(req.params.id) };
    const updateData = { ...req.body };
    delete updateData._id;

    if (Object.keys(updateData).length === 0) {
        return res.status(400).send({
            message: 'No valid fields provided for update',
            success: 'false'
        });
    }

    const data = { $set: updateData };
    const result = await collection.updateOne(filter, data);
    if (result.modifiedCount > 0) {
        res.status(200).send({
            message: 'Task updated successfully',
            success: 'true'
        });
    }
    else {
        res.status(500).send({
            message: 'Failed to update task',
            success: 'false'
        });
    }
});
/**
 * @swagger
 * /delete-task-all:
 *   delete:
 *     summary: Delete multiple tasks by id list
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: string
 *     responses:
 *       200:
 *         description: Tasks deleted successfully
 *       500:
 *         description: Failed to delete tasks
 */
app.delete('/delete-task-all', verifyToken,async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    let ids = undefined;
    if (Array.isArray(req.body)) {
        ids = req?.body.map((id) => new ObjectId(id));
    }
    else {
        ids = [new ObjectId(req.body)]
    }

    const filter = { _id: { $in: ids } };
    const result = await collection.deleteMany(filter);
    if (result.deletedCount > 0) {
        res.status(200).send({
            message: 'Task deleted successfully',
            success: 'true'
        });
    }
    else {
        res.status(500).send({
            message: 'Failed to delete task',
            success: 'false'
        });
    }
});

/**
 * @swagger
 * /signup:
 *   post:
 *     summary: Register a new user
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: User signed up successfully
 *       400:
 *         description: Email and password are required
 */
app.post('/signup', async (req, res) => {
    const userData = req.body;
    if (userData?.email && userData?.password) {
        const db = await connection();
        const collection = db.collection('users');
        const result = await collection.insertOne(userData);
        if (result) {
            jwt.sign(userData, 'secretkey', { expiresIn: '5d' }, (err, token) => {
                if (err) {
                    console.log(err);
                    return res.status(500).send({
                        message: 'Failed to generate token',
                        success: 'false'
                    });
                }
                res.cookie('token', token, {
                    httpOnly: true,
                    secure: false,
                    sameSite: 'lax',
                    maxAge: 5 * 24 * 60 * 60 * 1000
                });
                return res.status(201).send({
                    message: 'User signed up successfully',
                    success: 'true',
                    data: { token: token }
                });
            });
        }
        else {
            return res.status(500).send({
                message: 'Failed to sign up user',
                success: 'false'
            });
        }

    }
    else {
        res.status(400).send({
            message: 'Email and password are required',
            success: 'false'
        });
    }
});
/**
 * @swagger
 * /login:
 *   post:
 *     summary: Log in a user
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: User logged in successfully
 *       400:
 *         description: Email and password are required
 *       401:
 *         description: Invalid email or password
 */
app.post('/login', async (req, res) => {
    const userData = req.body;
    console.log(userData);
    if (userData?.email && userData?.password) {
        const db = await connection();
        const collection = db.collection('users');
        const result = await collection.findOne({ email: userData.email, password: userData.password });
        if (result) {
            jwt.sign(userData, 'secretkey', { expiresIn: '5d' }, (err, token) => {
                if (err) {
                    return res.status(500).send({
                        message: 'Failed to generate token',
                        success: 'false'
                    });
                }
                res.cookie('token', token, {
                    httpOnly: true,
                    secure: false,
                    sameSite: 'lax',
                    maxAge: 5 * 24 * 60 * 60 * 1000
                });
                return res.status(200).send({
                    message: 'User logged in successfully',
                    success: 'true',
                    data: { token: token }
                });
            });
        }
        else {
            return res.status(401).send({
                message: 'Invalid email or password',
                success: 'false'
            });
        }
    }
    else {
        return res.status(400).send({
            message: 'Email and password are required',
            success: 'false'
        });
    }
});



/**
 * @swagger
 * /check-auth:
 *   get:
 *     summary: Verify logged-in user token
 *     tags:
 *       - Auth
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated
 *       401:
 *         description: Failed to authenticate token
 *       403:
 *         description: No token provided
 */
app.get('/check-auth', verifyToken, (req, res) => {
    return res.status(200).send({
        message: 'Authenticated',
        success: 'true'
    });
});

function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const tokenFromHeader = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    const token = tokenFromHeader || req.cookies['token'];

    if (!token) {
        return res.status(403).send({
            message: 'No token provided',
            success: 'false'
        });
    }
    jwt.verify(token, 'secretkey', (err, decoded) => {
        if (err) {
            return res.status(401).send({
                message: 'Failed to authenticate token',
                success: 'false'
            });
        }
        req.user = decoded;
        next();
    });
}


app.listen(3200);
