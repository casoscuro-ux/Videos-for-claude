package com.macroapp.shell;

// Servicio que Shizuku ejecuta con permisos de depuración (usuario "shell").
interface IShellService {
    // Código que Shizuku usa para cerrar el servicio.
    void destroy() = 16777114;

    // Ejecuta un comando y devuelve su salida (con los errores mezclados) como flujo.
    ParcelFileDescriptor run(in String[] command) = 1;

    // Termina todos los comandos que sigan corriendo.
    void stopAll() = 2;
}
