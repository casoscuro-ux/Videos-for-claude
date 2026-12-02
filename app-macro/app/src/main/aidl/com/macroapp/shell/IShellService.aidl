package com.macroapp.shell;

// Servicio que Shizuku ejecuta con permisos de depuración (usuario "shell").
interface IShellService {
    // Código que Shizuku usa para cerrar el servicio.
    void destroy() = 16777114;

    // Ejecuta un comando y devuelve su salida (con los errores mezclados) como flujo.
    ParcelFileDescriptor run(in String[] command) = 1;

    // Termina todos los comandos y lecturas que sigan corriendo.
    void stopAll() = 2;

    // Lee la pantalla táctil (/dev/input/eventN) y devuelve cada evento como texto con el
    // formato de "getevent -lt", enviando cada grupo apenas llega (sin búfer).
    ParcelFileDescriptor readTouch(String devicePath) = 3;
}
