import HanziWriter, { type CharacterJson, type StrokeData } from 'hanzi-writer'
import type { StrokeVisualType, WritingMode } from '../../types/domain.types'
import { loadLocalStrokeData } from './strokeDataLoader'
import {
  mapToleranceToLeniency,
  type CharacterStrokeData,
  type EngineThemeColors,
  type StrokeEngine,
  type StrokeQuizOptions,
} from './strokeEngine.types'

function resolveStrokeColor(colors: EngineThemeColors, writingMode: WritingMode): string {
  if (writingMode === 'guidedInk') {
    return 'rgba(112, 109, 101, 0.14)'
  }
  return colors.strokeColor
}

function resolveDrawingColor(
  colors: EngineThemeColors,
  strokeType: StrokeVisualType,
  writingMode: WritingMode,
): string {
  if (
    strokeType === 'invisible' ||
    writingMode === 'guidedInk' ||
    (writingMode === 'guidedNeat' && strokeType === 'calligraphy')
  ) {
    return 'rgba(0, 0, 0, 0)'
  }
  return colors.drawingColor
}

export class HanziWriterAdapter implements StrokeEngine {
  private readonly container: HTMLElement
  private writer: HanziWriter | null = null
  private size: number
  private currentChar: string | null = null
  private currentStrokeIndex = 0
  private hintsUsed = 0
  private strokeStartMs = 0
  private activeColors: EngineThemeColors
  private lastQuizOptions: StrokeQuizOptions | null = null
  private destroyed = false
  private generation = 0
  private loopGeneration = 0
  private loopTimerId: ReturnType<typeof setTimeout> | null = null

  constructor(container: HTMLElement, size: number, colors: EngineThemeColors) {
    this.container = container
    this.size = size
    this.activeColors = colors
  }

  private getPadding(size: number): number {
    return Math.round(size * 0.08)
  }

  private ensureWriter(
    colors: EngineThemeColors,
    strokeType: StrokeVisualType,
    writingMode: WritingMode,
  ): HanziWriter {
    if (this.writer) return this.writer
    this.container.innerHTML = ''
    this.writer = HanziWriter.create(this.container, this.currentChar ?? '一', {
      width: this.size,
      height: this.size,
      padding: this.getPadding(this.size),
      renderer: 'svg',
      // Always start invisible to prevent any outline flash before quiz configuration runs (PR1 A2 / T05)
      showOutline: false,
      showCharacter: false,
      strokeAnimationSpeed: 1.15,
      strokeHighlightSpeed: 0.4,
      delayBetweenStrokes: 260,
      strokeFadeDuration: 220,
      drawingFadeDuration: writingMode === 'guidedInk' ? 60 : 280,
      drawingWidth: strokeType === 'calligraphy' ? 24 : 9,
      outlineColor: colors.outlineColor,
      strokeColor: resolveStrokeColor(colors, writingMode),
      drawingColor: resolveDrawingColor(colors, strokeType, writingMode),
      highlightColor: colors.highlightColor,
      highlightCompleteColor: colors.strokeColor,
      radicalColor: null,
      charDataLoader: (char, onLoad, onError) => {
        void loadLocalStrokeData(char)
          .then((data) => onLoad(data as CharacterJson))
          .catch((err) => onError(err))
      },
    })
    return this.writer
  }

  async loadCharacter(character: string): Promise<CharacterStrokeData> {
    this.generation += 1
    const gen = this.generation
    const data = await loadLocalStrokeData(character)
    if (this.destroyed || gen !== this.generation) return data

    this.currentChar = character
    this.currentStrokeIndex = 0
    this.hintsUsed = 0
    this.strokeStartMs = performance.now()

    if (!this.writer) {
      this.ensureWriter(this.activeColors, 'calligraphy', 'guidedNeat')
    } else {
      this.writer.cancelQuiz()
      await this.writer.setCharacter(character)
      if (this.destroyed || gen !== this.generation) return data
      void this.writer.hideOutline({ duration: 0 })
      void this.writer.hideCharacter({ duration: 0 })
    }

    return data
  }

  async animateCharacter(): Promise<void> {
    if (!this.writer || this.destroyed) return
    const gen = this.generation
    await this.writer.animateCharacter()
    if (this.destroyed || gen !== this.generation) return
  }

  async animateStroke(strokeIndex: number): Promise<void> {
    if (!this.writer || this.destroyed) return
    const gen = this.generation
    await this.writer.animateStroke(strokeIndex)
    if (this.destroyed || gen !== this.generation) return
  }

  /**
   * Repeatedly highlights a stroke index as a guide while quiz is active.
   * Uses highlightStroke (safe during quiz) with a pause between repeats.
   * Delay param controls pause between highlight cycles (default 900ms).
   */
  animateStrokeLoop(strokeIndex: number, delayMs = 1400): void {
    if (!this.writer || this.destroyed) return
    this.stopLoopAnimation()
    this.loopGeneration += 1
    const loopGen = this.loopGeneration
    const schedule = () => {
      if (this.destroyed || loopGen !== this.loopGeneration || !this.writer) return
      void this.writer.highlightStroke(strokeIndex)
      this.loopTimerId = setTimeout(() => {
        if (this.destroyed || loopGen !== this.loopGeneration) return
        schedule()
      }, delayMs)
    }
    schedule()
  }

  /** Stops any ongoing loop animation (animateStrokeLoop) without resetting the quiz. */
  stopLoopAnimation(): void {
    this.loopGeneration += 1
    if (this.loopTimerId !== null) {
      clearTimeout(this.loopTimerId)
      this.loopTimerId = null
    }
  }

  startQuiz(options: StrokeQuizOptions): void {
    if (this.destroyed) return
    const gen = ++this.generation
    this.loopGeneration += 1  // stop any pending loop animation
    this.lastQuizOptions = options
    this.activeColors = options.colors
    this.currentStrokeIndex = 0
    this.hintsUsed = 0
    this.strokeStartMs = performance.now()

    const writer = this.ensureWriter(options.colors, options.strokeType, options.writingMode)
    writer.cancelQuiz()
    this.applyVisualOptions(options.colors, options.strokeType, options.writingMode)

    if (options.stage === 'memory') {
      void writer.hideOutline({ duration: 0 })
    } else {
      void writer.showOutline({ duration: 0 })
    }
    void writer.hideCharacter({ duration: 0 })

    const leniency = mapToleranceToLeniency(options.tolerancePercent)
    const startStroke = Math.max(0, Math.round(options.startStrokeNum ?? 0))
    this.currentStrokeIndex = startStroke
    // Manual hints use the normal ink color. The red accent is reserved for the
    // automatic hint after the configured miss threshold.
    void writer.updateColor('highlightColor', options.colors.strokeColor, { duration: 0 })

    void writer.quiz({
      leniency,
      quizStartStrokeNum: startStroke,
      acceptBackwardsStrokes: false,
      // Handle the threshold ourselves so manual and automatic hints can use
      // different colors while keeping Hanzi Writer's quiz validation intact.
      showHintAfterMisses: Number.MAX_SAFE_INTEGER,
      highlightOnComplete: options.writingMode === 'guidedNeat',
      onMistake: (strokeData: StrokeData) => {
        if (this.destroyed || gen !== this.generation) return
        const now = performance.now()
        const durationMs = Math.max(0, Math.round(now - this.strokeStartMs))
        this.strokeStartMs = now

        options.onStroke({
          strokeIndex: strokeData.strokeNum,
          isCorrect: false,
          isBackwards: strokeData.isBackwards,
          mistakesOnStroke: strokeData.mistakesOnStroke,
          totalMistakes: strokeData.totalMistakes,
          strokesRemaining: strokeData.strokesRemaining,
          hintsUsed: this.hintsUsed,
          durationMs,
        })

        if (strokeData.mistakesOnStroke === options.showHintAfterMisses) {
          this.hintsUsed += 1
          void writer
            .updateColor('highlightColor', options.colors.highlightColor, { duration: 0 })
            .then(() => {
              if (!this.destroyed && gen === this.generation) {
                this.animateStrokeLoop(strokeData.strokeNum)
              }
            })
          options.onAutoHint?.(strokeData.strokeNum)
        }
      },
      onCorrectStroke: (strokeData: StrokeData) => {
        if (this.destroyed || gen !== this.generation) return
        const now = performance.now()
        const durationMs = Math.max(0, Math.round(now - this.strokeStartMs))
        this.strokeStartMs = now
        this.currentStrokeIndex = strokeData.strokeNum + 1
        this.stopLoopAnimation()
        void writer.updateColor('highlightColor', options.colors.strokeColor, { duration: 0 })

        options.onStroke({
          strokeIndex: strokeData.strokeNum,
          isCorrect: true,
          isBackwards: false,
          mistakesOnStroke: strokeData.mistakesOnStroke,
          totalMistakes: strokeData.totalMistakes,
          strokesRemaining: strokeData.strokesRemaining,
          hintsUsed: this.hintsUsed,
          durationMs,
        })
      },
      onComplete: (summary) => {
        if (this.destroyed || gen !== this.generation) return
        options.onComplete(summary)
      },
    })
  }

  private applyVisualOptions(
    colors: EngineThemeColors,
    strokeType: StrokeVisualType,
    writingMode: WritingMode,
  ): void {
    if (!this.writer) return
    this.writer._options.drawingWidth = strokeType === 'calligraphy' ? 24 : 9
    this.writer._options.drawingFadeDuration = writingMode === 'guidedInk' ? 60 : 280
    void this.writer.updateColor('outlineColor', colors.outlineColor, { duration: 0 })
    void this.writer.updateColor('strokeColor', resolveStrokeColor(colors, writingMode), {
      duration: 0,
    })
    void this.writer.updateColor('drawingColor', resolveDrawingColor(colors, strokeType, writingMode), {
      duration: 0,
    })
    void this.writer.updateColor('highlightColor', colors.highlightColor, { duration: 0 })
    void this.writer.updateColor('highlightCompleteColor', colors.strokeColor, { duration: 0 })
  }

  showOutline(): void {
    if (!this.writer || this.destroyed) return
    void this.writer.showOutline({ duration: 140 })
  }

  hideOutline(): void {
    if (!this.writer || this.destroyed) return
    void this.writer.hideOutline({ duration: 100 })
  }

  showCharacter(): void {
    if (!this.writer || this.destroyed) return
    void this.writer.showCharacter({ duration: 140 })
  }

  hideCharacter(): void {
    if (!this.writer || this.destroyed) return
    void this.writer.hideCharacter({ duration: 100 })
  }

  showHint(strokeIndex?: number): void {
    if (!this.writer || this.destroyed) return
    this.hintsUsed += 1
    const idx = strokeIndex ?? this.currentStrokeIndex
    const writer = this.writer
    const gen = this.generation
    void writer.updateColor('highlightColor', this.activeColors.strokeColor, { duration: 0 }).then(() => {
      if (!this.destroyed && gen === this.generation && writer === this.writer) {
        this.animateStrokeLoop(idx)
      }
    })
  }

  /** Resizes renderer without incrementing generation or clearing completed strokes (T09 / T14). */
  resize(size: number): void {
    if (!this.writer || this.destroyed) return
    const nextSize = Math.max(200, Math.round(size))
    if (Math.abs(nextSize - this.size) < 2) return
    this.size = nextSize
    this.writer.updateDimensions({
      width: nextSize,
      height: nextSize,
      padding: this.getPadding(nextSize),
    })
  }

  updateColors(
    colors: EngineThemeColors,
    strokeType: StrokeVisualType,
    writingMode: WritingMode,
  ): void {
    this.activeColors = colors
    this.applyVisualOptions(colors, strokeType, writingMode)
  }

  reset(options?: StrokeQuizOptions): void {
    if (!this.writer || this.destroyed) return
    const quizOpts = options ?? this.lastQuizOptions
    this.generation += 1
    this.writer.cancelQuiz()
    this.currentStrokeIndex = 0
    this.hintsUsed = 0
    if (quizOpts) {
      this.startQuiz(quizOpts)
    } else {
      void this.writer.hideCharacter({ duration: 0 })
    }
  }

  destroy(): void {
    this.destroyed = true
    this.generation += 1
    this.stopLoopAnimation()
    if (this.writer) {
      this.writer.cancelQuiz()
      this.writer = null
    }
    this.container.innerHTML = ''
  }
}
