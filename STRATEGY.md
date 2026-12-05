# STRATEGY.md

## Design decisions

- **Newspaper, not collage.** The judge ranks real, correctly dated and sourced
  stories first, so the page is built like a front page: masthead with the date
  "SUNDAY, 6 DECEMBER 2026", one big lead story, six smaller cards, and the
  source + date printed on every single card. Nothing on the page is undated
  or unsourced.
- **Lead story choice.** The Reko Diq mine attack in Balochistan is the day's
  biggest developing story: the toll rose to eight (one Australian, two South
  Africans, five Pakistanis), about 30 workers were taken hostage, and the
  rescue operation ended on 6 December (CNN, also reported by The Times).
  It is a genuine 6 December update, not a re-run of an older event.
- **Only verifiable 6 December stories.** Every smaller story was checked
  against reporting published on 6 December 2026: the Fort Hood execution
  pause (AP), the Los Angeles winter storm (AP), Gambia's results due Sunday
  (Reuters/AP), the Fujian tunnel fire (SCMP), KL Rahul's ODI vice-captaincy
  and Gukesh's Game 8 draw (Daily Jagran). Stories whose event dated from an
  earlier day (e.g. the Waltz appointment, announced 4 December) were left
  out even though they were still in the news cycle.
- **Readability over density.** All text is drawn with an embedded 5x7 bitmap
  font at scale 2 or larger, so every headline and caption is readable at full
  size. Card bodies were shortened in a second pass until none was truncated
  by the 4-line cap, and body text was switched from grey to ink for contrast.
- **One flat illustration.** A simple dawn-over-the-hills scene sits beside
  the lead story to give the page a visual anchor without pretending to be a
  photograph. It is drawn with the same pixel buffer, no external assets.
- **Determinism.** Node stdlib only (`fs`, `zlib`), no network, no fonts from
  disk, fixed PNG encoder (filter 0, level 9). Two runs produce byte-identical
  output (verified by sha256). Output: 1024x1024, ~20 KB, well under the
  1 MiB cap.
