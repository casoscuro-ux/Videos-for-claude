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

// Paleta propia (violeta + coral + menta) para que la app tenga identidad en cualquier celular.
val Violet = Color(0xFF5B4CF0)
val VioletDark = Color(0xFF3A2DB8)
val Coral = Color(0xFFFF5C7A)
val Mint = Color(0xFF1DB98A)
val Amber = Color(0xFFFFA62B)

private val LightColors = lightColorScheme(
    primary = Violet,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFE6E2FF),
    onPrimaryContainer = Color(0xFF1A1265),
    secondary = Mint,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFD3F5E9),
    onSecondaryContainer = Color(0xFF00382A),
    tertiary = Coral,
    onTertiary = Color.White,
    tertiaryContainer = Color(0xFFFFDDE3),
    onTertiaryContainer = Color(0xFF5C0019),
    background = Color(0xFFF7F6FC),
    onBackground = Color(0xFF1B1A23),
    surface = Color(0xFFF7F6FC),
    onSurface = Color(0xFF1B1A23),
    surfaceVariant = Color(0xFFE7E5F2),
    onSurfaceVariant = Color(0xFF5E5B70),
    surfaceContainerLowest = Color.White,
    surfaceContainerLow = Color(0xFFFFFFFF),
    surfaceContainer = Color(0xFFF1EFFA),
    surfaceContainerHigh = Color(0xFFEBE9F6),
    outline = Color(0xFFB9B6CC),
    outlineVariant = Color(0xFFDCD9EA),
    error = Color(0xFFD32F45),
    errorContainer = Color(0xFFFFE1E4),
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFFB3A9FF),
    onPrimary = Color(0xFF1E1470),
    primaryContainer = Color(0xFF3A2DB8),
    onPrimaryContainer = Color(0xFFE6E2FF),
    secondary = Color(0xFF6FE0B9),
    onSecondary = Color(0xFF003828),
    secondaryContainer = Color(0xFF0E5A44),
    onSecondaryContainer = Color(0xFFD3F5E9),
    tertiary = Color(0xFFFF8FA3),
    onTertiary = Color(0xFF5C0019),
    tertiaryContainer = Color(0xFF8A1C36),
    onTertiaryContainer = Color(0xFFFFDDE3),
    background = Color(0xFF121119),
    onBackground = Color(0xFFE6E3F0),
    surface = Color(0xFF121119),
    onSurface = Color(0xFFE6E3F0),
    surfaceVariant = Color(0xFF2A2838),
    onSurfaceVariant = Color(0xFFC6C2D8),
    surfaceContainerLowest = Color(0xFF1E1D29),
    surfaceContainerLow = Color(0xFF1B1A24),
    surfaceContainer = Color(0xFF1F1E29),
    surfaceContainerHigh = Color(0xFF2E2C3C),
    outline = Color(0xFF6E6A85),
    outlineVariant = Color(0xFF3A3849),
    error = Color(0xFFFF8A95),
    errorContainer = Color(0xFF6B1420),
)

private val AppShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(20.dp),
    large = RoundedCornerShape(28.dp),
    extraLarge = RoundedCornerShape(32.dp),
)

@Composable
fun MacroTheme(content: @Composable () -> Unit) {
    val base = Typography()
    val typography = base.copy(
        headlineMedium = base.headlineMedium.copy(fontWeight = FontWeight.Bold),
        titleLarge = base.titleLarge.copy(fontWeight = FontWeight.Bold),
        titleMedium = base.titleMedium.copy(fontWeight = FontWeight.SemiBold),
        labelLarge = base.labelLarge.copy(fontWeight = FontWeight.SemiBold),
    )
    MaterialTheme(
        colorScheme = if (isSystemInDarkTheme()) DarkColors else LightColors,
        typography = typography,
        shapes = AppShapes,
        content = content,
    )
}
