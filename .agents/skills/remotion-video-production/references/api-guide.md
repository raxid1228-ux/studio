# Remotion API قوللانمىسى (`api-guide.md`)

مەنبە: `https://github.com/remotion-dev/remotion`

## يادرولۇق فۇنكسىيەلەر:
- `useCurrentFrame()`: نۆۋەتتىكى كادر نومۇرىنى قايتۇرىدۇ (`0, 1, 2, ...`).
- `useVideoConfig()`: `{ width, height, fps, durationInFrames }` سەپلىمىسىنى قايتۇرىدۇ.
- `spring({ frame, fps, config: { damping: 14, stiffness: 120, mass: 1 } })`: فىزىكىلىق سىلىق ھەرىكەت قىممىتى (`0 -> 1`).
- `interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`: سىزىقلىق ئارىلىق ھېسابلاش.
