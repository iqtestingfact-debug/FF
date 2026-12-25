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
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

/**
 * 100% offline synthesized native AudioTrack ambient fantasy harp/pad music & SFX engine.
 * Requires zero external MP3/OGG asset files so offline APK/AAB playback always works.
 */
class ZyntraAudioManager(context: Context) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private var musicJob: Job? = null

    @Volatile var musicEnabled: Boolean = true
    @Volatile var sfxEnabled: Boolean = true
    @Volatile var musicVolume: Float = 0.55f
    @Volatile var sfxVolume: Float = 0.85f
    @Volatile var hapticsEnabled: Boolean = true

    private val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val vm = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
        vm?.defaultVibrator
    } else {
        @Suppress("DEPRECATION")
        context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

    fun startMusic() {
        if (!musicEnabled || musicJob?.isActive == true) return
        musicJob = scope.launch {
            val sampleRate = 22050
            // Melodic gaming chord progressions (Cmaj7 -> Am7 -> Fmaj7 -> G7) with upbeat synth lead
            val chordBass = listOf(130.81, 110.00, 87.31, 98.00) // C3, A2, F2, G2
            val melodyNotes = listOf(
                523.25, 659.25, 783.99, 1046.50, 783.99, 659.25, // C5, E5, G5, C6, G5, E5
                440.00, 523.25, 659.25, 880.00, 659.25, 523.25, // A4, C5, E5, A5, E5, C5
                349.23, 440.00, 523.25, 698.46, 523.25, 440.00, // F4, A4, C5, F5, C5, A4
                392.00, 493.88, 587.33, 783.99, 587.33, 493.88  // G4, B4, D5, G5, D5, B4
            )
            var beat = 0
            while (isActive && musicEnabled) {
                val bassFreq = chordBass[(beat / 12) % chordBass.size]
                val leadFreq = melodyNotes[beat % melodyNotes.size]

                // Play bass pulse on quarter beats
                if (beat % 3 == 0) {
                    playToneInternal(bassFreq, 220, 0.12f * musicVolume, sampleRate, softEnvelope = true)
                }
                // Play melodic lead note
                playToneInternal(leadFreq, 180, 0.15f * musicVolume, sampleRate, softEnvelope = true)

                beat++
                delay(220)
            }
        }
    }

    fun stopMusic() {
        musicJob?.cancel()
        musicJob = null
    }

    fun click() {
        haptic(12)
        playSfx(520.0, 50, 0.22f)
    }

    fun glassSelect() {
        haptic(14)
        playSfx(880.0, 65, 0.22f)
    }

    fun woodPlace() {
        haptic(18)
        playSfx(240.0, 60, 0.28f)
    }

    fun tileMerge() {
        haptic(20)
        scope.launch {
            playSfx(587.33, 60, 0.24f)
            delay(45)
            playSfx(880.0, 80, 0.26f)
        }
    }

    fun pop() {
        haptic(20)
        playSfx(640.0, 75, 0.28f)
    }

    fun pour() {
        haptic(22)
        scope.launch {
            val notes = listOf(340.0, 395.0, 455.0, 520.0, 595.0)
            notes.forEach { freq ->
                playSfx(freq, 58, 0.21f)
                delay(52)
            }
        }
    }

    fun comboPing(combo: Int) {
        haptic(26)
        val base = 523.25 + (combo.coerceIn(1, 6) * 55.0)
        scope.launch {
            playSfx(base, 70, 0.24f)
            delay(55)
            playSfx(base * 1.25, 95, 0.26f)
        }
    }

    fun bottlePure() {
        haptic(38)
        scope.launch {
            listOf(523.25, 659.25, 783.99, 1046.5).forEach { freq ->
                playSfx(freq, 110, 0.26f)
                delay(65)
            }
        }
    }

    fun mysteryFanfare() {
        haptic(45)
        scope.launch {
            listOf(440.0, 554.37, 659.25, 880.0, 1108.73).forEach { freq ->
                playSfx(freq, 120, 0.28f)
                delay(70)
            }
        }
    }

    fun clearLine() {
        haptic(42)
        scope.launch {
            listOf(440.0, 554.37, 659.25, 880.0).forEach { freq ->
                playSfx(freq, 105, 0.28f)
                delay(55)
            }
        }
    }

    fun victory() {
        haptic(55)
        scope.launch {
            listOf(523.25, 659.25, 783.99, 1046.5, 1318.5).forEach { freq ->
                playSfx(freq, 140, 0.30f)
                delay(85)
            }
        }
    }

    fun error() {
        haptic(55)
        playSfx(185.0, 130, 0.25f)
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

    private fun playSfx(freqHz: Double, durationMs: Int, gain: Float) {
        if (!sfxEnabled || sfxVolume <= 0.01f) return
        scope.launch {
            playToneInternal(freqHz, durationMs, gain * sfxVolume, 22050, softEnvelope = false)
        }
    }

    private fun playToneInternal(
        freqHz: Double,
        durationMs: Int,
        volume: Float,
        sampleRate: Int,
        softEnvelope: Boolean
    ) {
        val clampedVol = volume.coerceIn(0f, 0.7f)
        if (clampedVol <= 0.005f) return
        val count = (sampleRate * (durationMs / 1000.0)).toInt().coerceAtLeast(64)
        val pcm = ShortArray(count)
        for (i in 0 until count) {
            val t = i.toDouble() / sampleRate
            val env = if (softEnvelope) {
                val attack = (i.toDouble() / (count * 0.15)).coerceAtMost(1.0)
                val decay = exp(-3.5 * i.toDouble() / count)
                attack * decay
            } else {
                exp(-5.0 * i.toDouble() / count)
            }
            val wave = sin(2.0 * PI * freqHz * t) * 0.78 + sin(4.0 * PI * freqHz * t) * 0.22
            pcm[i] = (wave * env * clampedVol * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        runCatching {
            val track = AudioTrack.Builder()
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
            Thread.sleep((durationMs + 40).toLong())
            track.stop()
            track.release()
        }
    }

    fun release() {
        stopMusic()
    }
}
