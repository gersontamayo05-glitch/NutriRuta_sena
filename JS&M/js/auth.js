// Módulo de autenticación (opcional, para separar lógica)

async function validateCredentials(nombre, apellido, password) {
    // Esta función puede usarse para validaciones adicionales
    if (!nombre || !apellido || !password) {
        throw new Error('Todos los campos son obligatorios');
    }
    
    if (password.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres');
    }
    
    return true;
}

function hashPassword(password) {
    // En producción, usar una librería como bcrypt
    // Por ahora, solo retornamos el password (NO SEGURO para producción)
    return password;
}

function generateToken(user) {
    // Generar token simple (en producción usar JWT)
    return btoa(JSON.stringify({
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        rol: user.rol,
        exp: Date.now() + 86400000 // 24 horas
    }));
}

function verifyToken(token) {
    try {
        const data = JSON.parse(atob(token));
        if (data.exp < Date.now()) {
            return null;
        }
        return data;
    } catch (error) {
        return null;
    }
}