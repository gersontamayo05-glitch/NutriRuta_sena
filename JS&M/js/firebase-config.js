// Configuración Firebase (reemplaza con tus credenciales)
const firebaseConfig = {
  apiKey: "AIzaSyBDWK2RfUThvSPb2_N1Y_Xu7XQU1uwL6ZM",
  authDomain: "nutriruta.firebaseapp.com",
  projectId: "nutriruta",
  storageBucket: "nutriruta.firebasestorage.app",
  messagingSenderId: "591673142846",
  appId: "1:591673142846:web:f076de3283f44978352b6f",
  measurementId: "G-VW8B5H3L1K"
};
// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// ===== FUNCIONES FIREBASE =====
async function firebaseLogin(nombre, apellido, password) {
    try {
        const snapshot = await db.collection('usuarios')
            .where('nombre', '==', nombre)
            .where('apellido', '==', apellido)
            .get();
        
        if (snapshot.empty) {
            return { json: async () => ({ success: false, message: 'Usuario no encontrado' }) };
        }
        
        const user = snapshot.docs[0].data();
        if (user.password !== password) { // En producción usar hash
            return { json: async () => ({ success: false, message: 'Contraseña incorrecta' }) };
        }
        
        return { json: async () => ({ success: true, user: { id: snapshot.docs[0].id, ...user } }) };
    } catch (error) {
        return { json: async () => ({ success: false, message: error.message }) };
    }
}

async function firebaseRegister(nombre, apellido, rol, password) {
    try {
        await db.collection('usuarios').add({
            nombre, apellido, rol, password,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return { json: async () => ({ success: true }) };
    } catch (error) {
        return { json: async () => ({ success: false, message: error.message }) };
    }
}

// Estudiantes
async function firebaseGetEstudiantes() {
    const snapshot = await db.collection('estudiantes').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function firebaseSaveEstudiante(data, id = null) {
    if (id) {
        await db.collection('estudiantes').doc(id).update(data);
    } else {
        await db.collection('estudiantes').add(data);
    }
}

async function firebaseDeleteEstudiante(id) {
    await db.collection('estudiantes').doc(id).delete();
}