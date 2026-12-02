package com.macroapp.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// Paleta "KERA": azul marino, crema, beige y dorado. Colores sólidos, sin degradados.
val Navy = Color(0xFF29314A)
val NavyDeep = Color(0xFF1C2233)
val Cream = Color(0xFFEDE6DC)
val Beige = Color(0xFFDECAB0)
val Gold = Color(0xFFAD9367)

// La paleta no trae rojo: uno apagado que combina, para grabar y borrar.
val MutedRed = Color(0xFFA8443F)

private val LightColors = lightColorScheme(
    primary = Navy,
    onPrimary = Cream,
    primaryContainer = Beige,
    onPrimaryContainer = Navy,
    secondary = Gold,
    onSecondary = Navy,
    secondaryContainer = Color(0xFFE9DCC6),
    onSecondaryContainer = Navy,
    tertiary = Gold,
    onTertiary = Navy,
    background = Cream,
    onBackground = Navy,
    surface = Cream,
    onSurface = Navy,
    surfaceVariant = Color(0xFFE3D9C9),
    onSurfaceVariant = Color(0xFF555B6E),
    surfaceContainerLowest = Color(0xFFF7F3EC),
    surfaceContainerLow = Color(0xFFF3EDE4),
    surfaceContainer = Color(0xFFEFE8DE),
    surfaceContainerHigh = Color(0xFFE6DDCF),
    surfaceContainerHighest = Color(0xFFDFD4C3),
    outline = Color(0xFFA99E8C),
    outlineVariant = Color(0xFFD6CBB9),
    error = MutedRed,
    onError = Cream,
    errorContainer = Color(0xFFF1D9D4),
    onErrorContainer = Color(0xFF5A1D1A),
)

private val DarkColors = darkColorScheme(
    primary = Beige,
    onPrimary = Navy,
    primaryContainer = Gold,
    onPrimaryContainer = NavyDeep,
    secondary = Gold,
    onSecondary = NavyDeep,
    secondaryContainer = Color(0xFF3A4360),
    onSecondaryContainer = Cream,
    tertiary = Gold,
    onTertiary = NavyDeep,
    background = NavyDeep,
    onBackground = Cream,
    surface = NavyDeep,
    onSurface = Cream,
    surfaceVariant = Color(0xFF343C56),
    onSurfaceVariant = Color(0xFFC9C0B0),
    surfaceContainerLowest = Navy,
    surfaceContainerLow = Color(0xFF242B40),
    surfaceContainer = Color(0xFF2C3450),
    surfaceContainerHigh = Color(0xFF343C56),
    surfaceContainerHighest = Color(0xFF3D4660),
    outline = Color(0xFF7D8399),
    outlineVariant = Color(0xFF3D4660),
    error = Color(0xFFE39A92),
    onError = NavyDeep,
    errorContainer = Color(0xFF5A2622),
    onErrorContainer = Cream,
)

private val AppShapes = Shapes(
    extraSmall = RoundedCornerShape(6.dp),
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(20.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

@Composable
fun MacroTheme(content: @Composable () -> Unit) {
    val base = Typography()
    val typography = base.copy(
        titleLarge = base.titleLarge.copy(fontWeight = FontWeight.Bold, fontSize = 20.sp),
        titleMedium = base.titleMedium.copy(fontWeight = FontWeight.SemiBold, fontSize = 15.sp),
        titleSmall = base.titleSmall.copy(fontWeight = FontWeight.SemiBold),
        labelLarge = base.labelLarge.copy(fontWeight = FontWeight.SemiBold),
    )
    MaterialTheme(
        colorScheme = if (isSystemInDarkTheme()) DarkColors else LightColors,
        typography = typography,
        shapes = AppShapes,
        content = content,
    )
}
