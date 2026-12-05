# Graph Report - trivex  (2026-12-05)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1123 nodes · 1560 edges · 83 communities (63 shown, 20 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dcf24238`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63
- Community 64
- Community 65
- Community 66
- Community 67
- Community 68
- Community 69

## God Nodes (most connected - your core abstractions)
1. `Win32Window` - 27 edges
2. `dependencies` - 14 edges
3. `_` - 14 edges
4. `_` - 14 edges
5. `FlutterWindow` - 12 edges
6. `compilerOptions` - 12 edges
7. `handleGenerate()` - 11 edges
8. `dev_dependencies` - 10 edges
9. `with` - 10 edges
10. `freezed` - 9 edges

## Surprising Connections (you probably didn't know these)
- `_EmptyAchievementRepository` --inherits--> `AchievementRepository`  [EXTRACTED]
  test/screens/result_screen_test.dart → lib/repositories/achievement_repository.dart
- `_FakeAchievementRepository` --inherits--> `AchievementRepository`  [EXTRACTED]
  test/screens/result_screen_test.dart → lib/repositories/achievement_repository.dart
- `Question` --configures--> `freezed`  [EXTRACTED]
  lib/models/question.dart → pubspec.yaml
- `_FakeQuestionCacheRepository` --inherits--> `QuestionCacheRepository`  [EXTRACTED]
  test/screens/result_screen_test.dart → lib/repositories/question_cache_repository.dart
- `_NoOpOfflineCache` --inherits--> `OfflineQuestionCache`  [EXTRACTED]
  test/screens/loading_screen_test.dart → lib/repositories/offline_question_cache.dart

## Import Cycles
- None detected.

## Communities (83 total, 20 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (44): AchievementRepository, achievementRepositoryProvider, _achievementDialogTests, build, container, _dates, _drawState, elo (+36 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (34): accentGlow, accentTransparent, AppColors, backdropOverlay, background, border, card, cardDimmed (+26 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (40): dependencies, audioplayers, confetti, fl_chart, flutter, flutter_hooks, flutter_riverpod, freezed_annotation (+32 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (35): _AnswerTileList, _QuestionText, _TimerBar, _TopBar, _AchievementDialog, _OutlinedButton, _BackButton, _CategoryChip (+27 more)

### Community 4 - "Community 4"
Cohesion: 0.12
Nodes (21): callWorkersAI(), CORS_HEADERS, corsResponse(), difficultyWording(), errorResponse(), handleGenerate(), isValidQuestion(), detectLanguage() (+13 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (27): kButtonTransition, kConfettiDuration, kEntryCurve, kEntryDuration, kEntryStagger, kPulseCurve, kRevealSlide, kScoreCountDuration (+19 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (11): Cocoa, Flutter, FlutterMacOS, AppDelegate, SceneDelegate, RunnerTests, AppDelegate, MainFlutterWindow (+3 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (28): _PrimaryButton, _PrimaryButtonState, body, build, colors, createState, current, currentIndex (+20 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (19): _AnswerTile, _barColor, build, createState, GameScreen, _GameScreenState, index, isPressed (+11 more)

### Community 9 - "Community 9"
Cohesion: 0.08
Nodes (27): name, runs-on, steps, jobs, analyze-and-test, worker-type-check, name, on (+19 more)

### Community 10 - "Community 10"
Cohesion: 0.10
Nodes (13): main(), first_frame_cb(), my_application_activate(), my_application_class_init(), my_application_dispose(), my_application_init(), my_application_local_command_line(), my_application_new() (+5 more)

### Community 11 - "Community 11"
Cohesion: 0.11
Nodes (7): build, _buildContent, _buildError, _buildLoading, _buildOfflineBanner, gameConfig, build

### Community 12 - "Community 12"
Cohesion: 0.09
Nodes (22): name, permissions, runs-on, steps, jobs, build-apk, name, on (+14 more)

### Community 13 - "Community 13"
Cohesion: 0.09
Nodes (8): _buildFixture, _buildQuestion, config, jsonEncode, main, mockClient, questions, service

### Community 14 - "Community 14"
Cohesion: 0.10
Nodes (13): build, cancel, controller, duration, GameTimerController, restart, timerController, build (+5 more)

### Community 15 - "Community 15"
Cohesion: 0.10
Nodes (6): FlutterWindow::OnDestroy(), FlutterWindow, flutter_controller_, FlutterWindow::FlutterWindow(), project_, Win32Window::OnDestroy()

### Community 16 - "Community 16"
Cohesion: 0.10
Nodes (16): a, achievement, animation, createState, delta, _EloRow, isTie, isWinner (+8 more)

### Community 17 - "Community 17"
Cohesion: 0.11
Nodes (14): achievement, AchievementsScreen, _AchievementTile, _AppBar, build, emoji, _EmojiCircle, _formatDate (+6 more)

### Community 18 - "Community 18"
Cohesion: 0.11
Nodes (13): kBotElo, kDefaultQuestionCount, kQuestionCountOptions, Achievement, emoji, hint, id, kAchievements (+5 more)

### Community 19 - "Community 19"
Cohesion: 0.14
Nodes (6): Win32Window::Destroy(), Win32Window::Show(), EnableNonClientDpiScaling, WindowClassRegistrar, class_registered_, instance_

### Community 20 - "Community 20"
Cohesion: 0.12
Nodes (13): container, difficulty, _longOptionQ, main, notifier, pump, _pumpDefault, pumpWidget (+5 more)

### Community 21 - "Community 21"
Cohesion: 0.12
Nodes (11): _container, _FixedRandom, _fixedValue, main, nextBool, nextDouble, nextInt, _notifier (+3 more)

### Community 22 - "Community 22"
Cohesion: 0.12
Nodes (12): box, close, _fakeHistory, generate, _hiveDir, _initHive, main, _pumpHomeScreen (+4 more)

### Community 23 - "Community 23"
Cohesion: 0.12
Nodes (13): close, completed, _hiveDir, _initHive, main, onComplete, _prefsBox, pump (+5 more)

### Community 24 - "Community 24"
Cohesion: 0.13
Nodes (7): _client, _fetchBatch, fetchQuestions, _offlineCache, _offlineFallback, QuestionService, _saveToOfflineCache

### Community 25 - "Community 25"
Cohesion: 0.13
Nodes (11): container, dispose, fakePlayer, main, play, playCount, pump, pumpWidget (+3 more)

### Community 26 - "Community 26"
Cohesion: 0.16
Nodes (14): @cloudflare/workers-types, typescript, wrangler, devDependencies, @cloudflare/workers-types@^4.20260317.1, typescript@^5.9.3, wrangler@^4.76.0, name (+6 more)

### Community 27 - "Community 27"
Cohesion: 0.13
Nodes (14): compilerOptions, lib, module, moduleResolution, noFallthroughCasesInSwitch, noImplicitReturns, noUnusedLocals, noUnusedParameters (+6 more)

### Community 28 - "Community 28"
Cohesion: 0.15
Nodes (8): watch, _box, boxName, _defaultRating, getCurrentRating, getHistory, _maxRecords, saveResult

### Community 29 - "Community 29"
Cohesion: 0.15
Nodes (6): rating, timestamp, main, repo, main, repo

### Community 30 - "Community 30"
Cohesion: 0.18
Nodes (4): wWinMain(), CreateAndAttachConsole(), GetCommandLineArguments(), Utf8FromUtf16()

### Community 31 - "Community 31"
Cohesion: 0.14
Nodes (10): container, currentIndex, main, notifier, pump, _pumpActiveGame, _pumpRevealing, pumpWidget (+2 more)

### Community 32 - "Community 32"
Cohesion: 0.14
Nodes (9): botScore, difficulty, language, main, playerScore, _q, questionCount, _round (+1 more)

### Community 33 - "Community 33"
Cohesion: 0.18
Nodes (7): FlutterWindow::OnCreate(), Win32Window::GetClientArea(), Win32Window::OnCreate(), Win32Window, child_content_, quit_on_close_, window_handle_

### Community 34 - "Community 34"
Cohesion: 0.14
Nodes (8): Scale(), Point, x, y, Size, height, width, Win32Window::Win32Window()

### Community 35 - "Community 35"
Cohesion: 0.17
Nodes (10): _, fromJson, hashCode, operator, Question, QuestionAdapter, read, toJson (+2 more)

### Community 36 - "Community 36"
Cohesion: 0.15
Nodes (9): Env, workerBaseUrl, _box, boxName, cacheKey, _getLruOrder, _lruKey, maxSets (+1 more)

### Community 37 - "Community 37"
Cohesion: 0.15
Nodes (12): _box, boxName, _gamesPlayedKey, getGamesPlayed, getUnlockDate, getUnlocked, getWinStreak, incrementGamesPlayed (+4 more)

### Community 38 - "Community 38"
Cohesion: 0.15
Nodes (5): main, main, tolerance, trials, main

### Community 39 - "Community 39"
Cohesion: 0.17
Nodes (11): eloHistoryProvider, eloHistory, gameStateNotifierProvider, GameStateNotifier, eloRepositoryProvider, EloRepository, timerWarningSoundPlayerProvider, TimerWarningSoundPlayer (+3 more)

### Community 40 - "Community 40"
Cohesion: 0.17
Nodes (7): _config, hiveDir, overrides, _pumpLoadingScreen, pumpWidget, router, save

### Community 41 - "Community 41"
Cohesion: 0.18
Nodes (4): pumpAndSettle, _pumpTopicScreen, pumpWidget, router

### Community 42 - "Community 42"
Cohesion: 0.18
Nodes (5): build, initFlutter, main, MainApp, openBox

### Community 44 - "Community 44"
Cohesion: 0.18
Nodes (7): clear, close, _initHive, main, _prefsBox, _tearDownHive, _tempDir

### Community 45 - "Community 45"
Cohesion: 0.18
Nodes (10): kBadgeSize, kButtonRadius, kCardPadding, kCardRadius, kChipRadius, kIconSize, kMinTapTarget, kResultIconSize (+2 more)

### Community 46 - "Community 46"
Cohesion: 0.18
Nodes (10): _box, build, cycle, _fromString, kPrefsBoxName, kThemeModeKey, setMode, ThemeModeNotifier (+2 more)

### Community 47 - "Community 47"
Cohesion: 0.18
Nodes (10): background_color, description, display, icons, name, orientation, prefer_related_applications, short_name (+2 more)

### Community 48 - "Community 48"
Cohesion: 0.20
Nodes (6): build, _eloRepository, initGame, nextQuestion, selectAnswer, timeExpired

### Community 50 - "Community 50"
Cohesion: 0.20
Nodes (9): _box, boxName, cacheKey, questionCacheRepositoryProvider, getSeenQuestions, maxQuestionsPerKey, QuestionCacheRepository, save (+1 more)

### Community 52 - "Community 52"
Cohesion: 0.22
Nodes (4): BotEngine, debugRandom, didBotAnswer, _random

### Community 53 - "Community 53"
Cohesion: 0.22
Nodes (6): _box, onboardingRepositoryProvider, isComplete, kOnboardingCompleteKey, markComplete, OnboardingRepository

### Community 54 - "Community 54"
Cohesion: 0.22
Nodes (7): offlineQuestionCacheProvider, OfflineQuestionCache, cache, main, _question, _questionSet, _NoOpOfflineCache

### Community 55 - "Community 55"
Cohesion: 0.22
Nodes (7): AchievementService, checkNewUnlocks, kCenturionElo, kHotStreakWins, kSpeedDemonCount, kSpeedDemonThreshold, kVeteranGames

### Community 56 - "Community 56"
Cohesion: 0.22
Nodes (7): _, currentQuestion, finished, idle, loading, playing, revealing

### Community 57 - "Community 57"
Cohesion: 0.29
Nodes (5): build, build, build, main, main

### Community 58 - "Community 58"
Cohesion: 0.29
Nodes (3): err, ok, Result

### Community 59 - "Community 59"
Cohesion: 0.29
Nodes (5): AppError, network, parse, timeout, unknown

### Community 60 - "Community 60"
Cohesion: 0.29
Nodes (6): _TimerWarningAudio, HomeScreen, LoadingScreen, ResultScreen, GameTimer, RevealBottomSheet

### Community 61 - "Community 61"
Cohesion: 0.33
Nodes (3): calculate, EloService, _k

### Community 62 - "Community 62"
Cohesion: 0.40
Nodes (4): EloResult, GamePhase, GameRound, freezed

### Community 63 - "Community 63"
Cohesion: 0.40
Nodes (4): _, fromJson, RoundResult, toJson

### Community 64 - "Community 64"
Cohesion: 0.50
Nodes (3): analyzer, exclude, include

### Community 65 - "Community 65"
Cohesion: 0.50
Nodes (4): _, fromJson, GameConfig, toJson

## Knowledge Gaps
- **459 isolated node(s):** `_achievementDialogTests`, `build`, `container`, `_dates`, `_drawState` (+454 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 716 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `freezed` connect `Community 62` to `Community 65`, `Community 2`, `Community 35`, `Community 58`, `Community 59`, `Community 63`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `_achievementDialogTests`, `build`, `container` to the rest of the system?**
  _459 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Why does `dev_dependencies` connect `Community 2` to `Community 62`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._
- **Why does `_` connect `Community 35` to `Community 58`, `Community 29`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._