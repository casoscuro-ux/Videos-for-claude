package com.macroapp.shell

import android.content.ComponentName
import android.content.Context
import android.content.ServiceConnection
import android.content.pm.PackageManager
import android.os.IBinder
import android.os.ParcelFileDescriptor
import kotlinx.coroutines.CancellableContinuation
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeout
import rikka.shizuku.Shizuku
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/** En qué punto está Shizuku para la grabación simultánea. */
enum class ShizukuStatus {
    /** La app Shizuku no está instalada. */
    NOT_INSTALLED,
    /** Instalada pero sin iniciar (hay que iniciarla tras cada reinicio del celular). */
    NOT_RUNNING,
    /** Versión demasiado antigua de Shizuku. */
    OUTDATED,
    /** Falta dar permiso a App Macro dentro de Shizuku. */
    NO_PERMISSION,
    READY,
}

/** Conexión con Shizuku: estado, permiso y el servicio que ejecuta `getevent`. */
object ShizukuBridge {
    const val PACKAGE = "moe.shizuku.privileged.api"
    private const val PERMISSION_REQUEST = 7

    private lateinit var appContext: Context
    private val _status = MutableStateFlow(ShizukuStatus.NOT_INSTALLED)
    val status: StateFlow<ShizukuStatus> = _status.asStateFlow()

    private var shell: IShellService? = null
    private var pending: CancellableContinuation<IShellService>? = null

    private val args by lazy {
        Shizuku.UserServiceArgs(ComponentName(appContext.packageName, ShellService::class.java.name))
            .daemon(false)
            .processNameSuffix("shell")
            .debuggable(false)
            .version(1)
    }

    private val connection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName?, binder: IBinder?) {
            if (binder == null || !binder.pingBinder()) return
            val s = IShellService.Stub.asInterface(binder)
            shell = s
            pending?.let { if (it.isActive) it.resume(s) }
            pending = null
        }

        override fun onServiceDisconnected(name: ComponentName?) {
            shell = null
        }
    }

    /** Se llama al arrancar la app y el servicio; es seguro llamarlo varias veces. */
    fun init(context: Context) {
        if (::appContext.isInitialized) return refresh()
        appContext = context.applicationContext
        Shizuku.addBinderReceivedListenerSticky { refresh() }
        Shizuku.addBinderDeadListener {
            shell = null
            refresh()
        }
        Shizuku.addRequestPermissionResultListener { _, _ -> refresh() }
        refresh()
    }

    fun refresh() {
        if (!::appContext.isInitialized) return
        _status.value = runCatching {
            when {
                !Shizuku.pingBinder() -> if (installed()) ShizukuStatus.NOT_RUNNING else ShizukuStatus.NOT_INSTALLED
                Shizuku.isPreV11() -> ShizukuStatus.OUTDATED
                Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED -> ShizukuStatus.READY
                else -> ShizukuStatus.NO_PERMISSION
            }
        }.getOrDefault(ShizukuStatus.NOT_RUNNING)
    }

    private fun installed(): Boolean = runCatching {
        appContext.packageManager.getPackageInfo(PACKAGE, 0)
        true
    }.getOrDefault(false)

    /** Abre el diálogo de Shizuku para que el usuario dé permiso a App Macro. */
    fun requestPermission() {
        runCatching { Shizuku.requestPermission(PERMISSION_REQUEST) }
    }

    /** Conecta (o reutiliza) el servicio con permisos de depuración. */
    private suspend fun shell(): IShellService = withContext(Dispatchers.Main) {
        shell?.takeIf { it.asBinder().pingBinder() }?.let { return@withContext it }
        withTimeout(10_000) {
            suspendCancellableCoroutine { cont ->
                pending = cont
                try {
                    Shizuku.bindUserService(args, connection)
                } catch (e: Throwable) {
                    pending = null
                    cont.resumeWithException(e)
                }
            }
        }
    }

    /** Lee la pantalla táctil sin búfer (ver [IShellService.readTouch]). */
    suspend fun readTouch(devicePath: String): ParcelFileDescriptor = shell().readTouch(devicePath)

    /** Ejecuta un comando como "shell" y devuelve su salida como flujo de texto. */
    suspend fun run(vararg command: String): ParcelFileDescriptor = shell().run(arrayOf(*command))

    /** Termina los comandos en curso (por ejemplo, `getevent` al dejar de grabar). */
    fun stopAll() {
        runCatching { shell?.stopAll() }
    }
}
