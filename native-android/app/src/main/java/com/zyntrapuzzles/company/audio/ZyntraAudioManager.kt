package com.zyntrapuzzles.company.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.util.concurrent.atomic.AtomicInteger
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin
import kotlin.random.Random

/**
 * Upgraded Native Gaming Audio Engine for Zyntra Puzzles.
 * Synthesizes layered harmonic tones, pitch sweeps, and crisp percussion bursts via AudioTrack.
 * Uses non-blocking coroutines (no Thread.sleep) with concurrency limiting for zero audio jank.
 */
class ZyntraAudioManager(context: Context) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private var musicJob: Job? = null
    private val activeTracks = AtomicInteger(0)
    private val maxConcurrentTracks = 6

    @Volatile var musicEnabled: Boolean = true
    @Volatile var sfxEnabled: Boolean = true
    @Volatile var musicVolume: Float = 0.55f
    @Volatile var sfxVolume: Float = 0.85f
    @Volatile var hapticsEnabled: Boolean = true
    @Volatile var ambienceMode: Boolean = true // true = Menu Ambience, false = Energetic Gameplay Loop

    private val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val vm = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
        vm?.defaultVibrator
    } else {
        @Suppress("DEPRECATION")
        context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

    fun setGameplayMusicMode(inGameplay: Boolean) {
        val nextAmbience = !inGameplay
        if (ambienceMode == nextAmbience) return
        ambienceMode = nextAmbience
        if (musicEnabled) {
            stopMusic()
            startMusic()
        }
    }

    fun startMusic() {
        if (!musicEnabled || musicJob?.isActive == true) return
        musicJob = scope.launch {
            val sampleRate = 22050
            val bassProg = listOf(130.81, 110.00, 87.31, 98.00) // C3 -> A2 -> F2 -> G2
            val menuNotes = listOf(
                392.00, 493.88, 587.33, 659.25,
                329.63, 440.00, 523.25, 659.25,
                349.23, 440.00, 523.25, 698.46,
                392.00, 493.88, 587.33, 783.99
            )
            val gameNotes = listOf(
                523.25, 659.25, 783.99, 1046.50, 783.99, 659.25,
                440.00, 523.25, 659.25, 880.00, 659.25, 523.25,
                349.23, 440.00, 523.25, 698.46, 523.25, 440.00,
                392.00, 493.88, 587.33, 783.99, 587.33, 493.88
            )
            var beat = 0
            while (isActive && musicEnabled) {
                val isAmb = ambienceMode
                val notes = if (isAmb) menuNotes else gameNotes
                val stepMs = if (isAmb) 380L else 210L
                val bassFreq = bassProg[(beat / (if (isAmb) 4 else 12)) % bassProg.size]
                val leadFreq = notes[beat % notes.size]

                if (musicVolume > 0.01f) {
                    if (beat % (if (isAmb) 4 else 3) == 0) {
                        launchTone(
                            freqStart = bassFreq,
                            freqEnd = bassFreq,
                            durationMs = if (isAmb) 420 else 210,
                            volume = (if (isAmb) 0.10f else 0.13f) * musicVolume,
                            sampleRate = sampleRate,
                            softEnvelope = true,
                            harmonicRichness = 0.28f
                        )
                    }
                    launchTone(
                        freqStart = leadFreq,
                        freqEnd = leadFreq * if (isAmb) 1.002 else 1.0,
                        durationMs = if (isAmb) 330 else 170,
                        volume = (if (isAmb) 0.09f else 0.12f) * musicVolume,
                        sampleRate = sampleRate,
                        softEnvelope = true,
                        harmonicRichness = if (isAmb) 0.14f else 0.30f
                    )
                }
                beat++
                delay(stepMs)
            }
        }
    }

    fun stopMusic() {
        musicJob?.cancel()
        musicJob = null
    }

    // --- Overall Premium Gaming Audio ---

    fun click() {
        haptic(10)
        playSweep(680.0, 920.0, 42, 0.22f, harmonic = 0.32f)
    }

    fun gameStart() {
        haptic(28)
        scope.launch {
            playSweep(220.0, 440.0, 120, 0.24f, harmonic = 0.35f)
            delay(60)
            playSweep(330.0, 660.0, 140, 0.25f, harmonic = 0.35f)
            delay(65)
            playSweep(523.25, 1046.50, 210, 0.28f, harmonic = 0.40f)
        }
    }

    fun transition() {
        haptic(12)
        playSweep(360.0, 740.0, 95, 0.18f, harmonic = 0.25f)
    }

    fun rewardSound() {
        haptic(36)
        scope.launch {
            listOf(587.33, 783.99, 987.77, 1174.66).forEachIndexed { idx, f ->
                playSweep(f, f * 1.03, 95 + idx * 20, 0.26f, harmonic = 0.38f)
                delay(58)
            }
        }
    }

    fun gameOver() {
        haptic(65)
        scope.launch {
            listOf(440.0 to 392.0, 392.0 to 329.63, 329.63 to 220.0).forEachIndexed { idx, (a, b) ->
                playSweep(a, b, 180 + idx * 35, 0.28f, harmonic = 0.36f)
                delay(145)
            }
        }
    }

    fun victory() {
        haptic(55)
        scope.launch {
            listOf(523.25, 659.25, 783.99, 1046.5, 1318.51).forEachIndexed { idx, freq ->
                playSweep(freq, freq * 1.01, 135 + idx * 18, 0.30f, harmonic = 0.40f)
                delay(80)
            }
        }
    }

    fun error() {
        haptic(50)
        playSweep(210.0, 145.0, 140, 0.26f, harmonic = 0.45f)
    }

    // --- Arrow Puzzle Dedicated Audio ---

    fun arrowSelect() {
        haptic(12)
        playSweep(620.0, 880.0, 48, 0.22f, harmonic = 0.30f)
    }

    fun arrowMove() {
        haptic(14)
        playSweep(480.0, 760.0, 75, 0.24f, harmonic = 0.32f, noiseMix = 0.08f)
    }

    fun arrowExit() {
        haptic(22)
        scope.launch {
            playSweep(520.0, 1280.0, 115, 0.28f, harmonic = 0.35f, noiseMix = 0.14f)
            delay(50)
            playSweep(987.77, 1318.51, 90, 0.22f, harmonic = 0.30f)
        }
    }

    fun arrowBlocked() {
        haptic(42)
        playSweep(190.0, 110.0, 120, 0.30f, harmonic = 0.50f, noiseMix = 0.16f)
    }

    fun wrongMove() {
        haptic(55)
        scope.launch {
            playSweep(240.0, 165.0, 95, 0.28f, harmonic = 0.48f)
            delay(75)
            playSweep(175.0, 120.0, 125, 0.28f, harmonic = 0.48f)
        }
    }

    fun lifeLost() {
        haptic(75)
        scope.launch {
            playSweep(330.0, 140.0, 210, 0.32f, harmonic = 0.45f, noiseMix = 0.12f)
            delay(90)
            playSweep(165.0, 98.0, 190, 0.28f, harmonic = 0.42f)
        }
    }

    fun lastLifeWarning() {
        haptic(60)
        scope.launch {
            repeat(2) {
                playSweep(880.0, 620.0, 90, 0.26f, harmonic = 0.42f)
                delay(110)
            }
        }
    }

    fun respawn() {
        haptic(35)
        scope.launch {
            listOf(329.63, 440.0, 587.33, 880.0).forEach { f ->
                playSweep(f * 0.92, f, 105, 0.26f, harmonic = 0.34f)
                delay(62)
            }
        }
    }

    fun puzzleComplete() {
        haptic(55)
        scope.launch {
            listOf(523.25, 659.25, 783.99, 1046.50, 1567.98).forEachIndexed { idx, f ->
                playSweep(f, f * 1.015, 130 + idx * 24, 0.30f, harmonic = 0.42f)
                delay(78)
            }
        }
    }

    // --- Block Puzzle Dedicated Audio ---

    fun blockPickup() {
        haptic(14)
        playSweep(290.0, 480.0, 52, 0.23f, harmonic = 0.26f)
    }

    fun blockDragTick() {
        playSweep(760.0, 820.0, 20, 0.08f, harmonic = 0.12f)
    }

    fun blockPlace() {
        haptic(20)
        scope.launch {
            playSweep(260.0, 150.0, 72, 0.30f, harmonic = 0.35f, noiseMix = 0.10f)
            delay(18)
            playSweep(520.0, 660.0, 50, 0.16f, harmonic = 0.22f)
        }
    }

    fun blockCollision() {
        haptic(28)
        playSweep(180.0, 118.0, 85, 0.24f, harmonic = 0.42f, noiseMix = 0.12f)
    }

    fun rowClear() {
        haptic(38)
        scope.launch {
            listOf(440.0, 554.37, 659.25, 880.0).forEach { freq ->
                playSweep(freq, freq * 1.04, 95, 0.28f, harmonic = 0.36f, noiseMix = 0.06f)
                delay(48)
            }
        }
    }

    fun columnClear() {
        haptic(40)
        scope.launch {
            listOf(493.88, 622.25, 739.99, 987.77).forEach { freq ->
                playSweep(freq, freq * 1.05, 95, 0.28f, harmonic = 0.38f, noiseMix = 0.06f)
                delay(48)
            }
        }
    }

    fun xpReward() {
        haptic(18)
        playSweep(740.0, 1174.66, 95, 0.22f, harmonic = 0.30f)
    }

    fun levelUp() {
        haptic(60)
        scope.launch {
            listOf(392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51).forEachIndexed { i, f ->
                playSweep(f, f * 1.02, 120 + i * 22, 0.32f, harmonic = 0.44f)
                delay(72)
            }
        }
    }

    // --- Shared Existing Game Cues ---

    fun glassSelect() {
        haptic(14)
        playSweep(880.0, 1040.0, 62, 0.22f, harmonic = 0.22f)
    }

    fun woodPlace() {
        blockPlace()
    }

    fun tileMerge() {
        haptic(20)
        scope.launch {
            playSweep(587.33, 660.0, 60, 0.24f, harmonic = 0.30f)
            delay(42)
            playSweep(880.0, 990.0, 82, 0.26f, harmonic = 0.32f)
        }
    }

    fun pop() {
        haptic(20)
        playSweep(640.0, 960.0, 68, 0.26f, harmonic = 0.28f)
    }

    fun pour() {
        haptic(22)
        scope.launch {
            val notes = listOf(340.0, 395.0, 455.0, 520.0, 595.0)
            notes.forEach { freq ->
                playSweep(freq, freq * 1.06, 56, 0.21f, harmonic = 0.20f)
                delay(48)
            }
        }
    }

    fun comboPing(combo: Int) {
        haptic(28)
        val base = 523.25 + (combo.coerceIn(1, 8) * 58.0)
        scope.launch {
            playSweep(base, base * 1.03, 68, 0.26f, harmonic = 0.36f)
            delay(48)
            playSweep(base * 1.25, base * 1.32, 95, 0.28f, harmonic = 0.38f)
        }
    }

    fun bottlePure() {
        haptic(38)
        scope.launch {
            listOf(523.25, 659.25, 783.99, 1046.5).forEach { freq ->
                playSweep(freq, freq * 1.02, 105, 0.26f, harmonic = 0.28f)
                delay(62)
            }
        }
    }

    fun mysteryFanfare() {
        rewardSound()
    }

    fun clearLine() {
        rowClear()
    }

    fun haptic(durationMs: Long = 18) {
        if (!hapticsEnabled) return
        val v = vibrator ?: return
        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                v.vibrate(VibrationEffect.createOneShot(durationMs, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                v.vibrate(durationMs)
            }
        }
    }

    private fun playSweep(
        freqStart: Double,
        freqEnd: Double,
        durationMs: Int,
        gain: Float,
        harmonic: Float = 0.24f,
        noiseMix: Float = 0f
    ) {
        if (!sfxEnabled || sfxVolume <= 0.01f) return
        launchTone(
            freqStart = freqStart,
            freqEnd = freqEnd,
            durationMs = durationMs,
            volume = gain * sfxVolume,
            sampleRate = 22050,
            softEnvelope = false,
            harmonicRichness = harmonic,
            noiseMix = noiseMix
        )
    }

    private fun launchTone(
        freqStart: Double,
        freqEnd: Double,
        durationMs: Int,
        volume: Float,
        sampleRate: Int,
        softEnvelope: Boolean,
        harmonicRichness: Float = 0.24f,
        noiseMix: Float = 0f
    ) {
        if (activeTracks.get() >= maxConcurrentTracks) return
        scope.launch {
            playToneInternal(freqStart, freqEnd, durationMs, volume, sampleRate, softEnvelope, harmonicRichness, noiseMix)
        }
    }

    private suspend fun playToneInternal(
        freqStart: Double,
        freqEnd: Double,
        durationMs: Int,
        volume: Float,
        sampleRate: Int,
        softEnvelope: Boolean,
        harmonicRichness: Float,
        noiseMix: Float
    ) {
        val clampedVol = volume.coerceIn(0f, 0.7f)
        if (clampedVol <= 0.005f) return
        val count = (sampleRate * (durationMs / 1000.0)).toInt().coerceAtLeast(64)
        val pcm = ShortArray(count)
        var phase = 0.0
        for (i in 0 until count) {
            val frac = i.toDouble() / count
            val freq = freqStart + (freqEnd - freqStart) * frac
            phase += 2.0 * PI * freq / sampleRate
            val env = if (softEnvelope) {
                val attack = (i.toDouble() / (count * 0.14)).coerceAtMost(1.0)
                val decay = exp(-3.1 * frac)
                attack * decay
            } else {
                val attack = (i.toDouble() / (count * 0.05)).coerceAtMost(1.0)
                val decay = exp(-4.8 * frac)
                attack * decay
            }
            val fundamental = sin(phase) * (1.0 - harmonicRichness * 0.55)
            val overtone = sin(phase * 2.0) * (harmonicRichness * 0.45) + sin(phase * 3.0) * (harmonicRichness * 0.18)
            val noise = if (noiseMix > 0f) (Random.nextDouble() * 2.0 - 1.0) * noiseMix * exp(-8.0 * frac) else 0.0
            val wave = fundamental + overtone + noise
            pcm[i] = (wave * env * clampedVol * Short.MAX_VALUE)
                .toInt()
                .coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
                .toShort()
        }

        activeTracks.incrementAndGet()
        var track: AudioTrack? = null
        try {
            track = AudioTrack.Builder()
                .setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_GAME)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                )
                .setAudioFormat(
                    AudioFormat.Builder()
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(sampleRate)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build()
                )
                .setBufferSizeInBytes(pcm.size * 2)
                .setTransferMode(AudioTrack.MODE_STATIC)
                .build()
            track.write(pcm, 0, pcm.size)
            track.play()
            delay((durationMs + 45).toLong())
        } catch (_: Throwable) {
            // Safe guard against audio hardware interruptions
        } finally {
            runCatching {
                track?.stop()
                track?.release()
            }
            activeTracks.decrementAndGet()
        }
    }

    fun release() {
        stopMusic()
    }
}
