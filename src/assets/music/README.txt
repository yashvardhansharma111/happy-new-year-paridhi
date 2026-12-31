Put your song here (mp3), then wire it up in src/config.js.

How to use:
1) Drop e.g.  perfect.mp3  into this folder.
2) At the TOP of src/config.js add an import:
       import song from './assets/music/perfect.mp3'
3) In the `music` block set:
       src: song,
       title: 'Perfect',
       artist: 'Ed Sheeran',

The floating player appears bottom-left and tries to autoplay once she
unlocks the site (some browsers block autoplay — she can press play).
Leave src as '' to hide the player entirely.
