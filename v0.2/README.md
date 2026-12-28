# Put na Olimp · Prolog 0.2

Browser prototype, not a finished game. The former 0.1 is preserved at the repository root.

- 52-second live WebGL cinematic (five scenes), Croatian captions and optional original music.
- 3D male/female MakeHuman-based characters, facial morphs, clothing, equipment and 6 polis presets.
- Local nickname/grade and avatar saving, resume via localStorage. No real student authentication, server progress, co-op or history chapters yet. Use a pseudonym only.
- Open this directory through an HTTP(S) server, not from file://. The 3D mode requires modern WebGL 2 and internet access to CDN dependencies. Without WebGL, the main menu and the local profile/editor provide static character preview images; equipment selections are saved but not visually rendered. Touch controls and responsive layouts are provided.
- Keyboard: standard Tab/Enter controls; mouse/touch drag the character to rotate, pinch/scroll to zoom.
- Build source for meshes is separate. See ASSETS.md for provenance. Test on school tablets before introducing it to students.
