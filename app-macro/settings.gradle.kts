pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "app-macro"

// Motor de intervalos y eventos aleatorios (Kotlin puro, sin Android).
include(":engine")
// App Android: servicio de accesibilidad, panel flotante y pantallas.
include(":app")
