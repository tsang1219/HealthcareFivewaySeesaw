# Round 3 Log -- Label Collision Fixes

## Changes Made

### Fix 1: Scene 10 -- Separate providers spoke labels (sceneData.ts)
- "Prior auth" position moved from 0.55 to 0.4 (closer to fulcrum)
- "AI denials" position moved from 0.8 to 0.85 and labelSide changed from 'left' to 'right'
- "Consolidation" position moved from 0.55 to 0.4, labelSide kept 'right'
- "AI scribes" position moved from 0.8 to 0.85, labelSide changed from 'left' to 'right'

### Fix 2: Scene 8 -- Increase annotation font sizes (sceneData.ts)
- "$13B Change Healthcare acquisition" fontSize 9 -> 10
- "$5.6B VC in healthcare AI (2024)" fontSize 9 -> 10

### Fix 3: Scene 10 -- Payers spoke label separation (sceneData.ts)
- Combined with Fix 1 above

## Evaluation Results

| Scene | Rating | Notes |
|-------|--------|-------|
| 1 | INSIGNIFICANT | No change |
| 2 | INSIGNIFICANT | No change |
| 3 | INSIGNIFICANT | No change |
| 4 | MEDIUM | "EHR burden" still close to "Providers" text (labelSide right) |
| 5 | MEDIUM | "Compliance costs" still close to "Providers" text |
| 6 | INSIGNIFICANT | No change |
| 7 | LOW | Consolidation near providers readable |
| 8 | LOW | Annotations slightly larger, acceptable |
| 10 | LOW | Much better separation, "Consolidation" and "AI scribes" still slightly close |

## Remaining Issues
- Scenes 4, 5: Provider spoke labels on right side compete with "Providers" text (MEDIUM)
- Scene 10: Center area labels clustered but readable (LOW)

## Assessment: CONTINUE -- MEDIUM issues in scenes 4 and 5
