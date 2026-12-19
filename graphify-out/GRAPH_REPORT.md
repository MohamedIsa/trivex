# Graph Report - trivex-pr10-signing.S9oNJa  (2026-12-18)

## Corpus Check
- 131 files · ~41,247 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 56 file(s) not represented in the graph (top: (none) 10, .xml 9, .xcconfig 8)
- WARNING: 56 of 237 files seen (24%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1230 nodes · 1676 edges · 99 communities (75 shown, 24 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f43c675b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- result_screen_test.dart
- app_colors.dart
- dependencies
- topic_screen.dart
- handleGeneration.ts
- animation_constants.dart
- AppDelegate
- onboarding_overlay.dart
- game_screen.dart
- with
- my_application.cc
- Trivex
- with
- question_service_test.dart
- reveal_bottom_sheet.dart
- .MessageHandler
- result_screen.dart
- achievements_screen.dart
- achievement.dart
- WindowClassRegistrar
- game_screen_test.dart
- game_state_notifier_test.dart
- home_screen_test.dart
- onboarding_overlay_test.dart
- question_service.dart
- timer_warning_audio_test.dart
- package.json
- compilerOptions
- elo_repository.dart
- package:go_router/go_router.dart
- utils.cpp
- reveal_bottom_sheet_test.dart
- achievement_service_test.dart
- Win32Window
- win32_window.cpp
- _
- offline_question_cache.dart
- achievement_repository.dart
- package:hive/hive.dart
- @riverpod
- loading_screen_test.dart
- theme_mode_provider_test.dart
- main.dart
- achievement_service.dart
- generate.test.cjs
- layout_constants.dart
- theme_mode_provider.dart
- manifest.json
- game_state_notifier.dart
- package:flutter/material.dart
- question_cache_repository.dart
- .MessageHandler
- bot_engine.dart
- onboarding_repository.dart
- offline_question_cache_test.dart
- #7 Protect the public trivia-generation quota
- _
- build
- package:freezed_annotation/freezed_annotation.dart
- loading_screen.dart
- HookConsumerWidget
- FlutterWindow
- #8 Validate questions before play and offline caching
- app_error.dart
- analysis_options.yaml
- elo_service.dart
- MainActivity.kt
- package:hive/hive.dart
- score_service.dart
- _
- Working in Trivex
- Agent workflow and Kilo review
- GameConfig
- PULL_REQUEST_TEMPLATE.md
- #9 Require HTTPS for Android release builds
- #6 Bound Worker request and prompt input size
- Question
- package:flutter_test/flutter_test.dart
- #10 Sign GitHub release APKs with a durable key
- FlutterWindow::OnCreate
- LaunchImage.imageset/README.md
- EloRecord
- Point
- freezed
- Size
- package:trivex/models/question.dart

## God Nodes (most connected - your core abstractions)
1. `Win32Window` - 27 edges
2. `_` - 20 edges
3. `dependencies` - 14 edges
4. `_` - 14 edges
5. `handleGenerate()` - 13 edges
6. `FlutterWindow` - 12 edges
7. `compilerOptions` - 12 edges
8. `dev_dependencies` - 10 edges
9. `with` - 10 edges
10. `errorResponse()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `AppError` --configures--> `freezed`  [EXTRACTED]
  lib/core/app_error.dart → pubspec.yaml
- `Result` --configures--> `freezed`  [EXTRACTED]
  lib/core/result.dart → pubspec.yaml
- `GameConfig` --configures--> `freezed`  [EXTRACTED]
  lib/models/game_config.dart → pubspec.yaml
- `Question` --configures--> `freezed`  [EXTRACTED]
  lib/models/question.dart → pubspec.yaml
- `RoundResult` --configures--> `freezed`  [EXTRACTED]
  lib/models/round_result.dart → pubspec.yaml

## Import Cycles
- None detected.

## Communities (99 total, 24 thin omitted)

### Community 0 - "result_screen_test.dart"
Cohesion: 0.04
Nodes (44): AchievementRepository, achievementRepositoryProvider, _achievementDialogTests, build, container, _dates, _drawState, elo (+36 more)

### Community 1 - "app_colors.dart"
Cohesion: 0.05
Nodes (34): accentGlow, accentTransparent, AppColors, backdropOverlay, background, border, card, cardDimmed (+26 more)

### Community 2 - "dependencies"
Cohesion: 0.05
Nodes (40): dependencies, audioplayers, confetti, fl_chart, flutter, flutter_hooks, flutter_riverpod, freezed_annotation (+32 more)

### Community 3 - "topic_screen.dart"
Cohesion: 0.06
Nodes (35): _AnswerTileList, _QuestionText, _TimerBar, _TopBar, _EloRow, _ScoreCard, _BackButton, _CategoryChip (+27 more)

### Community 4 - "handleGeneration.ts"
Cohesion: 0.10
Nodes (27): Counter, GenerationQuota, networkKey(), callWorkersAI(), CORS_HEADERS, corsResponse(), difficultyWording(), errorResponse() (+19 more)

### Community 5 - "animation_constants.dart"
Cohesion: 0.05
Nodes (30): kButtonTransition, kConfettiDuration, kEntryCurve, kEntryDuration, kEntryStagger, kPulseCurve, kRevealSlide, kScoreCountDuration (+22 more)

### Community 6 - "AppDelegate"
Cohesion: 0.07
Nodes (11): Cocoa, Flutter, FlutterMacOS, AppDelegate, SceneDelegate, RunnerTests, AppDelegate, MainFlutterWindow (+3 more)

### Community 7 - "onboarding_overlay.dart"
Cohesion: 0.06
Nodes (28): _PrimaryButton, _PrimaryButtonState, body, build, colors, createState, current, currentIndex (+20 more)

### Community 8 - "game_screen.dart"
Cohesion: 0.07
Nodes (19): _AnswerTile, _barColor, build, createState, GameScreen, _GameScreenState, index, isPressed (+11 more)

### Community 9 - "with"
Cohesion: 0.08
Nodes (27): name, runs-on, steps, jobs, analyze-and-test, worker-type-check, name, on (+19 more)

### Community 10 - "my_application.cc"
Cohesion: 0.10
Nodes (13): main(), first_frame_cb(), my_application_activate(), my_application_class_init(), my_application_dispose(), my_application_init(), my_application_local_command_line(), my_application_new() (+5 more)

### Community 11 - "Trivex"
Cohesion: 0.17
Nodes (11): Architecture, Configuration, Features, Flutter app, Getting Started, Prerequisites, Project Structure, Running Tests (+3 more)

### Community 12 - "with"
Cohesion: 0.06
Nodes (30): environment, name, permissions, runs-on, steps, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD, ANDROID_KEYSTORE_BASE64 (+22 more)

### Community 13 - "question_service_test.dart"
Cohesion: 0.09
Nodes (8): _buildFixture, _buildQuestion, config, jsonEncode, main, mockClient, questions, service

### Community 14 - "reveal_bottom_sheet.dart"
Cohesion: 0.08
Nodes (12): AchievementsScreen, build, _buildContent, build, EloSparkline, build, isNextPressed, onNextTapCancel (+4 more)

### Community 16 - "result_screen.dart"
Cohesion: 0.10
Nodes (16): a, achievement, _AchievementDialog, animation, createState, delta, isTie, isWinner (+8 more)

### Community 17 - "achievements_screen.dart"
Cohesion: 0.14
Nodes (11): achievement, _AchievementTile, _AppBar, build, emoji, _EmojiCircle, _formatDate, isUnlocked (+3 more)

### Community 18 - "achievement.dart"
Cohesion: 0.11
Nodes (13): kBotElo, kDefaultQuestionCount, kQuestionCountOptions, Achievement, emoji, hint, id, kAchievements (+5 more)

### Community 19 - "WindowClassRegistrar"
Cohesion: 0.25
Nodes (3): WindowClassRegistrar, class_registered_, instance_

### Community 20 - "game_screen_test.dart"
Cohesion: 0.12
Nodes (13): container, difficulty, _longOptionQ, main, notifier, pump, _pumpDefault, pumpWidget (+5 more)

### Community 21 - "game_state_notifier_test.dart"
Cohesion: 0.12
Nodes (11): _container, _FixedRandom, _fixedValue, main, nextBool, nextDouble, nextInt, _notifier (+3 more)

### Community 22 - "home_screen_test.dart"
Cohesion: 0.12
Nodes (12): box, close, _fakeHistory, generate, _hiveDir, _initHive, main, _pumpHomeScreen (+4 more)

### Community 23 - "onboarding_overlay_test.dart"
Cohesion: 0.12
Nodes (13): close, completed, _hiveDir, _initHive, main, onComplete, _prefsBox, pump (+5 more)

### Community 24 - "question_service.dart"
Cohesion: 0.13
Nodes (8): _client, _fetchBatch, fetchQuestions, _offlineCache, _offlineFallback, QuestionService, _saveToOfflineCache, _workerGenerateUri

### Community 25 - "timer_warning_audio_test.dart"
Cohesion: 0.13
Nodes (11): container, dispose, fakePlayer, main, play, playCount, pump, pumpWidget (+3 more)

### Community 26 - "package.json"
Cohesion: 0.15
Nodes (15): @cloudflare/workers-types, typescript, wrangler, devDependencies, @cloudflare/workers-types@^4.20260317.1, typescript@^5.9.3, wrangler@^4.76.0, name (+7 more)

### Community 27 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, lib, module, moduleResolution, noFallthroughCasesInSwitch, noImplicitReturns, noUnusedLocals, noUnusedParameters (+6 more)

### Community 28 - "elo_repository.dart"
Cohesion: 0.15
Nodes (8): watch, _box, boxName, _defaultRating, getCurrentRating, getHistory, _maxRecords, saveResult

### Community 29 - "package:go_router/go_router.dart"
Cohesion: 0.18
Nodes (4): pumpAndSettle, _pumpTopicScreen, pumpWidget, router

### Community 30 - "utils.cpp"
Cohesion: 0.11
Nodes (4): wWinMain(), CreateAndAttachConsole(), GetCommandLineArguments(), Utf8FromUtf16()

### Community 31 - "reveal_bottom_sheet_test.dart"
Cohesion: 0.14
Nodes (10): container, currentIndex, main, notifier, pump, _pumpActiveGame, _pumpRevealing, pumpWidget (+2 more)

### Community 32 - "achievement_service_test.dart"
Cohesion: 0.14
Nodes (9): botScore, difficulty, language, main, playerScore, _q, questionCount, _round (+1 more)

### Community 33 - "Win32Window"
Cohesion: 0.14
Nodes (7): Win32Window::Destroy(), Win32Window::GetClientArea(), Win32Window::Show(), Win32Window, child_content_, quit_on_close_, window_handle_

### Community 34 - "win32_window.cpp"
Cohesion: 0.27
Nodes (3): EnableNonClientDpiScaling, Scale(), Win32Window::Win32Window()

### Community 35 - "_"
Cohesion: 0.14
Nodes (12): _, defaultTimeLimit, fromJson, hashCode, isPlayable, _maxTimeLimit, _minTimeLimit, operator (+4 more)

### Community 36 - "offline_question_cache.dart"
Cohesion: 0.25
Nodes (7): _box, boxName, cacheKey, _getLruOrder, _lruKey, maxSets, save

### Community 37 - "achievement_repository.dart"
Cohesion: 0.15
Nodes (12): _box, boxName, _gamesPlayedKey, getGamesPlayed, getUnlockDate, getUnlocked, getWinStreak, incrementGamesPlayed (+4 more)

### Community 38 - "package:hive/hive.dart"
Cohesion: 0.22
Nodes (4): main, repo, main, repo

### Community 39 - "@riverpod"
Cohesion: 0.14
Nodes (13): eloHistoryProvider, eloHistory, gameStateNotifierProvider, GameStateNotifier, ThemeModeNotifier, eloRepositoryProvider, EloRepository, questionCacheRepositoryProvider (+5 more)

### Community 40 - "loading_screen_test.dart"
Cohesion: 0.18
Nodes (7): _config, hiveDir, overrides, _pumpLoadingScreen, pumpWidget, router, save

### Community 41 - "theme_mode_provider_test.dart"
Cohesion: 0.20
Nodes (7): clear, close, _initHive, main, _prefsBox, _tearDownHive, _tempDir

### Community 42 - "main.dart"
Cohesion: 0.18
Nodes (5): build, initFlutter, main, MainApp, openBox

### Community 43 - "achievement_service.dart"
Cohesion: 0.20
Nodes (7): AchievementService, checkNewUnlocks, kCenturionElo, kHotStreakWins, kSpeedDemonCount, kSpeedDemonThreshold, kVeteranGames

### Community 44 - "generate.test.cjs"
Cohesion: 0.11
Nodes (6): assert, availableQuota, samples, { test }, assert, { test }

### Community 45 - "layout_constants.dart"
Cohesion: 0.18
Nodes (10): kBadgeSize, kButtonRadius, kCardPadding, kCardRadius, kChipRadius, kIconSize, kMinTapTarget, kResultIconSize (+2 more)

### Community 46 - "theme_mode_provider.dart"
Cohesion: 0.20
Nodes (8): _box, build, cycle, _fromString, kPrefsBoxName, kThemeModeKey, setMode, _toString

### Community 47 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, description, display, icons, name, orientation, prefer_related_applications, short_name (+2 more)

### Community 48 - "game_state_notifier.dart"
Cohesion: 0.20
Nodes (6): build, _eloRepository, initGame, nextQuestion, selectAnswer, timeExpired

### Community 50 - "question_cache_repository.dart"
Cohesion: 0.17
Nodes (9): Env, resolveWorkerGenerateUri, workerBaseUrl, _box, boxName, cacheKey, getSeenQuestions, maxQuestionsPerKey (+1 more)

### Community 52 - "bot_engine.dart"
Cohesion: 0.22
Nodes (4): BotEngine, debugRandom, didBotAnswer, _random

### Community 53 - "onboarding_repository.dart"
Cohesion: 0.22
Nodes (6): _box, onboardingRepositoryProvider, isComplete, kOnboardingCompleteKey, markComplete, OnboardingRepository

### Community 54 - "offline_question_cache_test.dart"
Cohesion: 0.22
Nodes (7): offlineQuestionCacheProvider, OfflineQuestionCache, cache, main, _question, _questionSet, _NoOpOfflineCache

### Community 55 - "#7 Protect the public trivia-generation quota"
Cohesion: 0.29
Nodes (6): #7 Protect the public trivia-generation quota, Cloudflare baseline, Follow-up, Later changes, Verification, What changed

### Community 56 - "_"
Cohesion: 0.22
Nodes (7): _, currentQuestion, finished, idle, loading, playing, revealing

### Community 57 - "build"
Cohesion: 0.29
Nodes (5): build, build, build, main, main

### Community 58 - "package:freezed_annotation/freezed_annotation.dart"
Cohesion: 0.29
Nodes (3): err, ok, Result

### Community 59 - "loading_screen.dart"
Cohesion: 0.10
Nodes (11): _buildError, _buildLoading, _buildOfflineBanner, gameConfig, build, cancel, controller, duration (+3 more)

### Community 60 - "HookConsumerWidget"
Cohesion: 0.29
Nodes (6): _TimerWarningAudio, HomeScreen, LoadingScreen, ResultScreen, GameTimer, RevealBottomSheet

### Community 61 - "FlutterWindow"
Cohesion: 0.20
Nodes (5): FlutterWindow::OnDestroy(), FlutterWindow, flutter_controller_, project_, Win32Window::OnDestroy()

### Community 62 - "#8 Validate questions before play and offline caching"
Cohesion: 0.50
Nodes (3): #8 Validate questions before play and offline caching, Verification, What changed

### Community 63 - "app_error.dart"
Cohesion: 0.29
Nodes (5): AppError, network, parse, timeout, unknown

### Community 64 - "analysis_options.yaml"
Cohesion: 0.50
Nodes (3): analyzer, exclude, include

### Community 65 - "elo_service.dart"
Cohesion: 0.25
Nodes (4): calculate, EloResult, EloService, _k

### Community 69 - "_"
Cohesion: 0.40
Nodes (4): _, fromJson, RoundResult, toJson

### Community 83 - "Working in Trivex"
Cohesion: 0.25
Nodes (6): Entry points, Ticket workflow, Working in Trivex, Blocking findings, Trivex code review guide, Warnings

### Community 84 - "Agent workflow and Kilo review"
Cohesion: 0.29
Nodes (6): Agent workflow and Kilo review, Follow-up, Later changes, Scope, Verification, What changed

### Community 85 - "GameConfig"
Cohesion: 0.50
Nodes (4): _, fromJson, GameConfig, toJson

### Community 86 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.40
Nodes (4): Implementation record, Review focus, Verification, What changed

### Community 87 - "#9 Require HTTPS for Android release builds"
Cohesion: 0.50
Nodes (3): #9 Require HTTPS for Android release builds, Later changes, Verification

### Community 88 - "#6 Bound Worker request and prompt input size"
Cohesion: 0.33
Nodes (5): #6 Bound Worker request and prompt input size, Follow-up, Later changes, Verification, What changed

### Community 90 - "package:flutter_test/flutter_test.dart"
Cohesion: 0.15
Nodes (5): main, main, tolerance, trials, main

### Community 91 - "#10 Sign GitHub release APKs with a durable key"
Cohesion: 0.50
Nodes (3): #10 Sign GitHub release APKs with a durable key, Release setup, Verification

### Community 95 - "Point"
Cohesion: 0.50
Nodes (3): Point, x, y

### Community 96 - "freezed"
Cohesion: 0.67
Nodes (3): GamePhase, GameRound, freezed

### Community 97 - "Size"
Cohesion: 0.50
Nodes (3): Size, height, width

## Knowledge Gaps
- **465 isolated node(s):** `_achievementDialogTests`, `build`, `container`, `_dates`, `_drawState` (+460 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 794 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `freezed` connect `freezed` to `elo_service.dart`, `dependencies`, `_`, `GameConfig`, `Question`, `package:freezed_annotation/freezed_annotation.dart`, `app_error.dart`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **What connects `_achievementDialogTests`, `build`, `container` to the rest of the system?**
  _465 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `result_screen_test.dart` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Why does `dev_dependencies` connect `dependencies` to `freezed`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `app_colors.dart` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._
- **Why does `_` connect `_` to `elo_service.dart`, `Question`, `package:freezed_annotation/freezed_annotation.dart`, `package:hive/hive.dart`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._