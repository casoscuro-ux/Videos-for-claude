package com.macroapp

import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.github.takahirom.roborazzi.captureRoboImage
import com.macroapp.data.MacroRepository
import com.macroapp.engine.Area
import com.macroapp.engine.IntervalConfig
import com.macroapp.engine.MacroAction
import com.macroapp.engine.MacroConfig
import com.macroapp.engine.PlaybackMode
import com.macroapp.engine.Point
import com.macroapp.engine.SequenceStep
import com.macroapp.engine.Stroke
import com.macroapp.ui.MacroEditorScreen
import com.macroapp.ui.MacroListScreen
import com.macroapp.ui.MacroTheme
import kotlinx.coroutines.runBlocking
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Genera capturas de las pantallas para revisar el diseño sin un celular. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w400dp-h860dp-xxhdpi")
class ScreenshotTest {

    @get:Rule
    val compose = createComposeRule()

    private val repo by lazy { MacroRepository.get(ApplicationProvider.getApplicationContext()) }

    private val random = MacroConfig(
        id = "aleatoria",
        name = "Farmear monedas",
        interval = IntervalConfig(1200, 20),
        positionJitterPx = 12f,
        actions = listOf(
            MacroAction.Tap(Point(540f, 1650f), weight = 5),
            MacroAction.TapInArea(Area(200f, 600f, 880f, 1100f), weight = 2),
            MacroAction.Swipe(Point(540f, 1800f), Point(540f, 600f), 300, weight = 2),
            MacroAction.MultiTouch(
                listOf(
                    Stroke(listOf(Point(400f, 1500f), Point(400f, 700f)), durationMs = 350),
                    Stroke(listOf(Point(680f, 1500f), Point(680f, 700f)), durationMs = 350),
                ),
                weight = 1,
            ),
            MacroAction.Pause(2000, 5000, weight = 1),
        ),
    )

    private val recorded = MacroConfig(
        id = "grabada",
        name = "Ver videos",
        mode = PlaybackMode.SEQUENCE,
        interval = IntervalConfig(1000, 10),
        positionJitterPx = 8f,
        repeat = 50,
        steps = listOf(
            SequenceStep(1800, MacroAction.Tap(Point(980f, 1450f), 60)),
            SequenceStep(4200, MacroAction.Swipe(Point(540f, 1900f), Point(560f, 500f), 280)),
            SequenceStep(900, MacroAction.Tap(Point(540f, 1200f), 750)),
            SequenceStep(
                1200,
                MacroAction.MultiTouch(
                    listOf(
                        Stroke(listOf(Point(300f, 900f), Point(480f, 1050f)), durationMs = 400),
                        Stroke(listOf(Point(800f, 1300f), Point(620f, 1150f)), durationMs = 400),
                    ),
                ),
            ),
        ),
    )

    @Before
    fun seed() = runBlocking {
        repo.upsert(random)
        repo.upsert(recorded)
    }

    @Test
    fun lista() = shot("lista") {
        MacroListScreen(repo = repo, onEdit = {}, onUse = {})
    }

    @Test
    @Config(qualifiers = "+night")
    fun lista_oscura() = shot("lista_oscura") {
        MacroListScreen(repo = repo, onEdit = {}, onUse = {})
    }

    @Test
    fun editor_aleatoria() = shot("editor_aleatoria") {
        MacroEditorScreen(macroId = random.id, repo = repo, onBack = {}, onUse = {}, onRecord = {})
    }

    @Test
    fun editor_grabada() = shot("editor_grabada") {
        MacroEditorScreen(macroId = recorded.id, repo = repo, onBack = {}, onUse = {}, onRecord = {})
    }

    private fun shot(name: String, content: @androidx.compose.runtime.Composable () -> Unit) {
        compose.setContent { MacroTheme { content() } }
        compose.waitForIdle()
        compose.onRoot().captureRoboImage("build/screenshots/$name.png")
    }
}
