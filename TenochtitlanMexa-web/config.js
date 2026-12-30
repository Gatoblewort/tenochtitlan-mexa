// Configuración compartida de TenochtitlanMexa
const JWT_SECRET = process.env.JWT_SECRET || (() => {
    console.warn('⚠️  JWT_SECRET no definido: usando valor de desarrollo. Define JWT_SECRET en el host para producción.');
    return 'tenochtitlan_mexa_dev_secret_cambiame';
})();

module.exports = { JWT_SECRET };
