import pino from 'pino';
import env from './env';

const logger = pino ({
    level: env.LOG_LEVEL,
    transport: env.NODE_ENV === 'development'
        ?{ target: 'pino-pretty', options: { colorize: true } }
        : undefined,
    serializers: {
        // sanitasi data sensitif
        req: (req) => {
            if (!req) return req;
            return {
                method: req.method,
                url: req.url,
                headers: {
                    ...req.headers,
                    authorization: req.headers.authorization ? '[REDACTED]' : undefined,
                    cookie: req.headers.cookie ? '[REDACTED]' : undefined,  
                },
            };
        },
        err: (err) => {
            if (!err) return err;
            return {
                type: err.type,
                message: err.message,
                stack: env.NODE_ENV === 'development' ? err.stack : undefined,
            };  
        },
    },
    redact: {
        paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'password',
        'passwordHash',
        'token',
        'refreshToken',
        ],
        censor: '[REDACTED]',
    },
})

export default logger;