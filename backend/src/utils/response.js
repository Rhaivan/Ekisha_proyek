export function success(res, data = null, message = 'Berhasil', statusCode = 200 ) {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
    });
}

export function successWithPagination(res, data, pagination, message = 'Berhasil') {
    return res.status(200).json({
        success: true,
        message,
        data,
        pagination,
    });
}

export function created(res, data, message = 'Berhasil dibuat') {
    return success(res, data, message, 201)
}

export function noContent(res) {
    return res.status(204).send();
}

export function error(res, message = 'Terjadi kesalahan', statusCode = 400, errors = null) {
    const response = {
        success: false,
        message,
    };
    if (errors) response.errors = errors;
    return res.status(statusCode).json(response);
}

export default {
    success,
    successWithPagination,
    created,
    noContent,
    error,
}