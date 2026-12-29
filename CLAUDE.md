# Tollgrave project guide

Use these defaults for future work unless the player asks for a change. Check the current implementation before editing. Update this guide when a lasting design decision changes.

## Read this first, every time

1. Read this whole guide before changing the game. It holds what the player has asked for, and those requests outrank your own taste.
2. Find the thing you are changing in **Everything in the game** below. Then read its own section further down, and its code. Search `index.html` by name, since line numbers move.
3. Reuse what exists: the shared helpers, particle pools, sounds and card renderer listed below. Add nothing that another file or library would have to supply.
4. Change only what was asked. Keep numbers, controls and looks the player has already approved.
5. Test with the tools below, look at real pictures from the player's camera, and check the bright Bone Wastes too.
6. Commit, combine with GitHub and push, following **Working together on GitHub**.
7. Keep this guide true. A new or changed character, ability, charm, foe, phase, map, key, sound or tool must be updated here in the same change, both in the lists below and in its own section.

## Working together on GitHub

Two people build this game from the same `main` branch, each with their own Claude: https://github.com/jmzidek9/Mega-Game (private). Both must follow these rules, so nothing either of them made gets lost.

### MUST: start from the newest version

Before changing anything, run `git status` and `git fetch origin`. If GitHub has commits this folder lacks, merge them first, with the backup and checks below, and tell the user what is new. If the folder is not connected to GitHub, say so. Never claim something was pushed when it was not.

### MUST: combine both sides on every push

Every push must contain the local work and everything already on GitHub. If one side added a character and the other added a map, the result has the character and the map.

1. Commit all the finished local work. Look at `git status` first, and never commit passwords, keys or personal files.
2. Back up both sides (see below), then merge exactly what was backed up: `git merge --no-edit origin/main`.
3. On a conflict, read both versions and what each was trying to do, then write code that keeps both. Never settle it by taking one whole side (`--ours`, `--theirs`, `-X ours`, `-X theirs`).
4. If the two truly cannot coexist (for example, the same value set to two different numbers), ask the user which to keep. Do not drop either silently.
5. Run `node tools/merge-check.mjs`. It lists every line and file that either side added and the merge lost. Explain or repair each one.
6. A merge without conflicts can still break the game. Run `node tools/selftest.mjs` for `highlands`, `abbey`, `wastes` and `hollow`, open the game, and check that both sides' changes work.
7. Push with `git push origin main`. If it is rejected, someone pushed in the meantime: fetch and go back to step 2, with new backups.

Never force push, and never reset, rebase away or discard the other person's commits.

### MUST: back up both sides before every merge

Save both versions as tags on GitHub first, after committing the local work, so the backup holds all of it:

```
git fetch origin
t=$(date +%Y-%m-%d-%H%M%S)
git tag "backup/$t-local" HEAD && git tag "backup/$t-github" origin/main
git push origin "backup/$t-local" "backup/$t-github"
```

These are Bash commands. Do not merge until that push has succeeded.

- Never delete or move a backup tag unless the user asks.
- To look at a backup: `git switch --detach backup/<name>`, then `git switch main` to return. To bring something back: `git checkout backup/<name> -- <file>`, then commit. That replaces the whole file, and nearly the whole game is in `index.html`, so for the game copy over only the lost part instead. Never reset `main` to a backup: that would drop the other person's newer work.

### MUST: mind the other sessions in this folder

The user often has several Claude sessions editing this one folder at once.

- `git status` and `git diff` can show changes you did not make. They are another session's unfinished work. Never discard, restore over, stash or "clean up" them, and tell the user about them.
- Commit only what you changed. When `index.html` holds both, stage only your own parts, or wait until the other session has committed. Never merge while another session has uncommitted changes: ask the user to have it finish first.
- Never put an older copy of `index.html` back, not even your own from a few minutes ago. Edit the file as it is now, with small exact replacements, so another session's edits survive.

### Places in this game that need care in a merge

- Nearly everything is in `index.html`, so both people edit the same file. Commit small, finished changes often, and never reformat or reorder code you are not changing.
- **Lists whose order matters:** `HEROES`, `KIND`, `LOOKS` and `PATCHES`. Party messages and saves use positions in them. When both sides added an entry, keep both at the end, the one already on GitHub first. Then fix the numbers that go with it, such as `NINJA=6`, and every list in the same order (`artsFor()`, `heroOf()`).
- **Every place a new thing is registered:** an ability or character touches many lists (see "Adding a new character"). After a merge, check that each list still has both sides' entries, above all `ACTS`, `worn()`, `wear()`, `forgeMate()`, `clearArts()`, `resetRun()`, `start(r)`, `SOUNDS` and the self-test.
- **Names:** two features can use the same variable name, ability name or key without causing a conflict in git. Ability names are save keys. Search for duplicates.
- **This guide:** keep both sides' rows and rules. If both changed a rule in opposite ways, ask.
- **Pictures:** both versions stay. Give one a new number.
- Both players need the same version to play in a party, so tell the user when a change means the other person must update.

### MUST: report what the other person changed

When a push merged in the other person's work, end with a small report to the user:

- **What they changed:** a few plain-language bullets on what is new or different in the game, not a list of files. Take it from their commits and the diff (before merging: `git log HEAD..origin/main` and `git diff HEAD...origin/main`).
- **Conflicts:** anything both sides had changed, and how both were kept. Leave this out if there were none.
- **Confirmation:** one line saying it was merged and pushed correctly. Say so only after checking: the tests pass, both sides' changes work, and after `git fetch origin`, `git merge-base --is-ancestor <their last commit> origin/main` succeeds and `git rev-parse HEAD origin/main` prints the same commit twice. If any check failed or was skipped, say that instead.

If there was nothing of theirs to merge, just confirm the push.

### Pushing

Commit and push after every finished change. The user has asked for this, so do not ask again each time.

## Everything in the game

These lists say what exists and what it is called in the code. The sections further down hold the rules and numbers. If a list and the code disagree, trust the code and fix the list.

### Characters

| # | Character | Flag and state | Model, pose | Basic attack | Arts list |
| --- | --- | --- | --- | --- | --- |
| 0 | Tollbearer, the knight | no flag, fields on `S` | `knight`, `poseBlade()` | Sword slash, `CUT`, `advanceAttack()` | `UPGRADES`, sword arts |
| 1 | Skeleton Archer | `S.archer`, `S.bow` | `createSkeletonArcher`, `poseArcher()` | Triple shot, `PIERCE`, `flyArrows()` | `BOWARTS` |
| 2 | Wizard | `S.wizard`, `S.star` | `createWizard`, `poseWizard()` | Star orb, `ORB`, `advanceOrbs()` | `STARARTS` |
| 3 | Vampire | `S.vampire`, `S.blood` | `createVampire`, `poseVampire()` | Bloodwires, `LASH`, `VEIN`, `advanceLash()` | `BLOODARTS` |
| 4 | Robot | `S.robot`, `S.steel` | `createRobot`, `poseRobot()` | Broken Halo, `DISC`, `CROWN`, `throwDisc()` | `ROBOTARTS`, ring arts |
| 5 | Builder | `S.builder`, `S.works` | `createBuilder`, `drawWorks()` | Hammerfall, `HAMMER`, `swingHammer()` | `BUILDARTS`, forge arts |
| 6 | Ninja | `S.ninja`, `S.umbra` | `createNinja`, `poseNinja()` | Twin Fangs, `FANGS`, `fangStrike()` | `NINJAARTS`, shadow arts |
| 7 | Harbinger | none | black placeholder | none | Locked spare slot for the next character |

Knight and archer show 200 health, everyone else 100. The ninja runs 12% faster (`SWIFT`).

### Abilities

Every ability has four ranks. The names of the ranks are in the tier table.

| Character | Ability | Input | Tier table | Cast or run by |
| --- | --- | --- | --- | --- |
| Tollbearer | Mooncleave | With each slash | `WAVE` | `advanceWaves()` |
| | Phantom Blades | Always on | `PHANTOM` | `advanceSpirits()` |
| | Whirlwind | Right click, E | `WHIRL` | `toggleSpin()` |
| | Twin Sentinels | Always on | `SENTINELS` | `advanceSentinels()` |
| | Oathfall | R | `OATH` | `castOath()` |
| | Death knell, not an art | Q, from the start | none | `knell()` |
| Skeleton Archer | Bone Rain | Right click, E | `RAIN` | `castRain()` |
| | Ghost Arrows | Always on | `GHOST` | `flyArrows()` |
| | Phantom Archers | Always on | `HOST` | `advanceHost()` |
| | Bone Shatter | On kills | `SHATTER` | `advanceShatter()` |
| | Soul Step | R | `STEP` | `soulStep()` |
| | Requiem | Q | `REQUIEM` | `castRequiem()` |
| Wizard | Star Orb | Basic attack | `ORB` | `advanceOrbs()` |
| | Hollow Moon | Right click, E | `MOON` | `castMoon()` |
| | Still Hour | R | `HOUR` | `castHour()` |
| | Star Colossus | Next attack once kills fill the sun | `COLOSSUS` | `raiseGiant()` |
| | Skyfall | Q | `SKY` | `castSky()` |
| Vampire | Sanguine Lash | Basic attack | `VEIN` | `advanceLash()` |
| | Blood Rain | E | `GALE` | `castGale()` |
| | Bloodstone | Right click, Q | `THORN` | `castThorns()` |
| | Bat Swarm | R | `FLOCK` | `castSwarm()` |
| Robot | Broken Halo | Basic attack | `CROWN` | `throwDisc()` |
| | Iron Orbit | Right click, R | `WHORL` | `castWhorl()` |
| | Spider Brood | Q | `BROOD` | `castBrood()` |
| | Red Judgment | F | `DOOM` | `castDoom()` |
| | Hunting Halo | E | `HUNT` | `castHunt()` |
| Builder | Hammerfall | Basic attack, with Earthshaker every tenth swing | `HAMMER`, `QUAKE` | `swingHammer()`, `advanceTremor()` |
| | Mason Guard | Q | `WARDEN`, attacks in `FEATS` | `forgeCast('warden')` |
| | Skyforge | Right click, R | `SKYFORGE` | `forgeCast('rocket')` |
| | Forgeplate | G | `FORGEPLATE` | `forgeCast('armor')` |
| | Forge Drones | Always on | `DRONES` | `advanceDrones()` |
| Ninja | Twin Fangs | Basic attack | `FANGS` | `fangStrike()` |
| | Shuriken Storm | Right click, G | `STORM` | `castVolley()` |
| | Severing Wind | E | `SEVER` | `castSever()` |
| | Smoke Bomb | Q | `SMOKE` | `castSmoke()` |
| | Jade Dragon | R | `DRAKE` | `castDrake()` |

**Charms** (`CHARMS`, any character, four slots): Raven Feather, Pilgrim's Boots, Grave Lodestone, Hourglass Shard, Bramble Heart, Iron Rosary, Executioner's Coin, Giant's Knuckle, Widow's Candle.

**Removed or turned down, never bring back unasked:** Millwheel, Dawnbreak, studded blocks on anything the Builder makes, exploding spiders, the Soul Step leap, floating rocks in Skyfall, wide camera shots for Skyforge, and charms for fire on hit, a chilling slide or better jackpots. For the ninja, Hundred Cuts and Substitution were offered and not chosen.

### Phases, foes and bosses

| Phase (`PHASES`) | Kills | Foes, by their `KIND` key |
| --- | --- | --- |
| 1 First Toll | 85 | `slab`, `crawler`, `hand`, `headless` |
| 2 Candle Vigil | 195 | `wick`, `waxbrute`, `monk`, `candelabra` |
| 3 Hex Hour | 200 | `totem`, `wizard`, `tome` |
| 4 The Hunt | 320 | `hound`, `huntsman`, `boar` |
| 5 Coffin Road | 135 | `casket`, `urn`, `digger`, `undertaker`, then the Pallbearer (`pallbearer`) with `coffinling` |
| 6 Pale Procession | 450 | `shade`, `wisp`, `widow`, `harpist` |
| 7 Hollow Guard | 385 | `guard`, `hammerer`, `lancer`, `ballista` |
| 8 Wings and Teeth | 890 | `bat`, `rat`, `spider` |
| 9 Witching Hour | 610 | `witch`, `cauldron`, `scarecrow` |
| 10 The Last Toll | 250 | `ringer`, `gargoyle`, `prisoner`, `bellcannon`, then the Tollkeeper (`tollkeeper`) with `bellimp` |

A foe is made of entries in `KIND` (numbers), `MODEL` (body), `POSE` (movement), `VOICE` (sound) and, for shots, `LOOKS`, `SHOTART` and `SHOTSOUND`. Ground hazards are in `PATCH`. Bosses use `MOVES`, `BOSSPOSE` and `BOSSFX`.

**Maps** (`REALMS`): `highlands` Haunted Highlands, `abbey` The Drowned Abbey, `wastes` The Bone Wastes, `hollow` The Hollow Star.

### Shared code to reuse

| Need | Use |
| --- | --- |
| Run state | `S` for the run, `P` for the player's body, `E` for living foes, `S.taken[name]` for ranks, `arts()` and `artsFor(hero)` for lists |
| Run a battle | `update()` reads input, `stepRun(dt)` runs combat, `drawRun()` draws it, `step()` moves a body |
| Hurt foes | `hit()` for one, `explode()` for a circle, `levelWith()` for height, `heave()` to throw, `crowdSpot()` and `thickest()` to find groups |
| Hurt players | `hurt()`, `hurtKnight()`, `sting()` |
| Ground | `landY()` for terrain, `surface()` for anything walkable, `layOnHill()` and `fallAway()` to follow slopes |
| Effects | `puff()` smoke, `shed()` sparks, `starBurst()` flash, `flick()` thin cuts, `GORE_NOISE` for noise in shaders, `goreClock` for their time |
| Sound | A recipe in `SOUNDS`, played with `chime(kind, tier, heard(place))`. Music is in `SONGS`, played by `BAND` |
| Cards and menus | `offer()`, `take()`, `choose()`, `summaryOf()`, `statList()`, `keyed()`, `drawHud()` |
| Input | `ACTIONS` and `codeOf()` for keys, `rightClick()`, `tap()` for the controller, `#touchControls` for phones |
| Party | `syncParty()` sends, `ACTS` and `heed()` receive, `worn()`, `wear()`, `forgeMate()` and `drawMate()` show teammates, `puppet` means it is only for show |
| Saving and cleanup | `checkpoint()`, `start(r)`, `resetRun()`, `clearArts()`, `destroy()` |
| Checks | `selfTest()`, the cheat menu on the backslash key |

### Adding a new character

Show the player a standalone model study first (`name-preview.html`) and wait for approval. Then agree on the abilities before building them. After that the character needs: `create…()` and joints, a flag and a `heroOf()` entry, a line in `HEROES`, an arts list in `artsFor()`, a `fresh…()` state on `S`, a mesh kit from `forge…()`, a pose function, `basicAttack()`, `rightClick()` and the key handlers, HUD entries in the page and `drawHud()`, phone and controller buttons, sounds, party report and kit (`ACTS`, `heed()`, `worn()`, `wear()`, `forgeMate()`), saving, cleanup in `clearArts()`, cheats, a self-test block, a `References/` folder and its rows in this guide. Keep one locked spare slot after them.

### Test tools

Run these from the project folder with Node. Each opens the real game in a hidden Chrome with a throwaway profile, so saves stay safe. Pictures go to `%TEMP%/tollgrave-shots`. `GAME` can point to another copy of the file to compare against.

| Command | What it does |
| --- | --- |
| `node tools/selftest.mjs highlands` | The built-in self-test. Takes `highlands`, `abbey`, `wastes` or `hollow`. Prints failures, `[]` means none. On the Abbey the wizard's star arts and the Builder's drones are known to fail. |
| `node tools/view.mjs 6 4 wastes "castSever()" .3,.6` | Pictures of any ability: hero number, rank, map, code to run, moments in seconds |
| `node tools/bot.mjs run 6 4` | Balance: a bot plays 4 whole runs as hero 6 and prints the average kills. Add `"{from:4}"` for other routes. Use 16 runs or more, split over parallel commands. `dps` instead of `run` measures 40 s of phase 8 with everything at IV. |
| `node tools/merge-check.mjs` | After a merge, lists anything either side added that got lost |
| `node tools/party.mjs` | Two players in split screen, the second a ninja. Edit the casts for another character. |
| `node tools/duel.mjs 0 5 wastes online` | A live duel in split screen: how evenly the rival and their summons move on the other screen (`uneven` should stay under about .05), frames a second and what a frame costs. Takes both heroes, a map, and `online` for simulated lag. |
| `References/Duel/bench.html` | Bot duels, every art against a rival, every summon destroyed, and the match flow. See Duel. |
| `node tools/keys.mjs`, `menus.mjs`, `phone.mjs`, `sounds.mjs` | Real key presses, menus with saving, phone layouts, and whether sounds render. Written for the ninja, so change the hero number and names for others. |

`tools/lab.mjs` is what they share. Its `W()` runs code inside the battle, `TT()` in the lobby page, `F(seconds)` moves time and `shot()` takes a picture.

## Start here

- Lobby opens on the live 3D scene with scalable text and SVG controls. Keep the eclipse shader, SVG floor rings, and gold accents live. Compare against the 772 × 478 reference and at full HD. Do not stretch a screenshot over the scene. The selector arrows open the Loadout carousel: seven heroes and one locked spare slot. Keep party models and joints indexed by seat even when only the right seat is occupied. Keep locked placeholders black and preview-only. Use separate display models so browsing never alters combat or party models.

- Skills uses a horizontal character selector with Tollbearer (sword arts), Skeleton Archer (bow arts), Wizard (star arts), Vampire (blood arts), Robot (ring arts), Builder (forge arts), Ninja (shadow arts), one coming-soon name and Charms. Harbinger is the spare slot, a locked placeholder in Loadout and Skills. It sits last in `characters`, after everyone in `HEROES`. Open an ability card to compare all four styles and their tier stats. All skills or Escape returns to the skill list.

- Edit the root `index.html` directly. It must work when sent to a friend on its own, on Windows or Mac, so never make it load another local file. The archer model lives inside it. `skeleton-archer.js` is an older copy used only by `archer-preview.html`. The game imports Three.js 0.170.0 from jsDelivr. Keep it playable by opening the HTML in Chrome with internet access. No build step is required.
- Loadout equips the Tollbearer, Skeleton Archer, Wizard, Vampire, Robot, Builder or Ninja. `HEROES` lists them in Loadout order with their names and labels, and `heroOf(S)` gives the current one's index. Runs store it as `S.archer`, `S.wizard`, `S.vampire`, `S.robot`, `S.builder` or `S.ninja`, and party messages send the index as `hero`.
- The Wizard (`createWizard`) wears royal blue and gold, since enemy wizards are purple. He shares the stepped gait through `copyGait()` and the same camera. His basic attack is Star orb. His five arts live in `STARARTS`. `wizard-preview.html` is a standalone study with its own copy of the model.
- The Vampire (`createVampire`, `S.vampire`) wears charcoal, silver and blood red, with a cape that is a pair of folded bat wings (`tailL`, `tailR`). They open off the ground, for looks only. `poseVampire()` takes the legs from `copyGait()` and poses his own arms and cape. His four arts live in `BLOODARTS`. Runs saved while he still borrowed the knight's arts are converted in `start(r)`. `vampire-preview.html` is a standalone study with its own copy of the model. `References/Vampire/sword-version-preview.html` keeps the sword he carried first.
- Robot (`createRobot`, `S.robot`) has five arts in `ROBOTARTS`. The player wants him futuristic and menacing, in the spirit of Ultron but never a copy, bulky and big-headed like the other characters, never thin, in black and red. He carries three rings: the Broken Halo in his hands (`ringL`, `ringR`) and a much bigger one spinning on his back (`blade`, sized by `BACK`), which Hunting Halo sends off. The player had a floating halo removed from his back at first, then asked for this one. `poseRobot()` takes the legs from `copyGait()`. `clad()` lays armor over a body so nothing pokes through, and the metal reflects a tiny sky painted in code (`studio`). `robot-preview.html` is a standalone study with its own copy of the model, and `References/Robot/` keeps the rejected clockwork and slim silver versions.
- The Ninja (`createNinja`, `S.ninja`) wears black with white skin, two katanas on his back and a shuriken pouch. The player approved the model, so do not change its look. `poseNinja()` poses him, and `drawSwords()` moves the katanas from his back to his hands while he fights and back after 3.2 s. `ninja-preview.html` is a standalone study with its own copy of the model.
- The archer uses the knight's stepped gait and starts with Triple Shot. Hold left click or F for a center arrow and two arrows offset by 4 degrees. Each deals 13 damage. Levels and relic chests offer bow arts through the same ranks as the knight's sword arts. Saves without an archer, wizard, vampire, robot or builder flag use the knight.
- Start with the requested player experience. Decide what the player should see, what input triggers it, how quickly it responds and what tells them it worked. Keep unrelated systems intact.
- For visual changes, look at the closest reference and a current gameplay screenshot first. Compare from the player's camera at normal speed. A beautiful close-up is worth little if the attack hides enemy warnings or the terrain hides the path.
- Use Megabonk as a reference for movement, pacing and readable silhouettes. Keep Tollgrave's characters, art, sound and interface original.

## Look and feel

Tollgrave is a fast third-person survival game set in a haunted medieval world. The player is a slim armored sword knight with a red cloak, a strong silhouette and weighty, responsive movement. Keep the ten-phase night until dawn and the contrast between eerie scenery and bright, readable combat.

- Use stylized low-poly forms, worn stone, dark iron, antique gold, crimson cloth and warm lanterns. Keep building silhouettes blocky and walking surfaces smooth. Check overlapping armor for flicker during idle, running and attacks.
- The highlands' battle sky has tiny stars, drifting pink clouds and a haunted sun with cracked gilding, ember eyes that smoothly track the knight, needle teeth and a fiery crown. Keep its rotating sphere mesh, rough volcanic sides, sculpted features and recessed eyes. See `References/Sky/ember-watch-02.png`. Keep the menu eclipse. Frame the sun with layered violet ridges, frosted peaks, mist, firs and distant keeps. Leave a clear valley beneath it. Keep background scenery separate from playable collision and navigation.
- Menus should feel cinematic and uncluttered. Use the existing serif type, gold detailing, dark panels and crimson actions. Keep the three large centered save cards and visible knight portraits. Check narrow windows, keyboard focus and text contrast.
- Defeat shows a death screen over the live world: the character collapses, the camera circles, and `fall()` fills in the cause, the phase reached, stats and arts. Solo offers Rise again (same slot and character, new map) and Return to lobby. A party offers Leave party. Keep its buttons hidden for the first moments so held keys cannot press them.
- Preserve the reduced-motion setting (`calm`). Keep silhouettes, damage cues and cooldowns legible without strong flashes or camera shake.

- Phones play upright or sideways with the `#touchControls` buttons. Battle buttons act on `pointerdown`, never `click`, because a second finger produces no click while the other thumb steers. Sideways layouts live in the last `orientation:landscape` block of the stylesheet and must fit 667 × 331, clear of the notch. Held upright, all three level-up cards must fit 360 × 640 without scrolling. Every finger works on its own: `touch.aim` keeps one entry per finger, and the `touchend` handler beside `touchDevice` clicks menu buttons while another thumb is still down. `keyed()` turns key names into tap wording on phones, so pass card text through it. Hiding the app pauses the fight.

## When adding an ability

**Every new upgradeable ability defaults to four ranks, I through IV.** Rank zero means unlearned. The first pick unlocks rank I. Picking the same ability again advances it one rank. Stop offering it at IV.

1. Give it a distinct combat purpose, such as clearing a path or protecting a flank. Pick a medieval name and an activation method that fits that purpose. Respect any input the player specifies. Keep existing controls available.
2. Find `UPGRADES`, `WAVE`, `PHANTOM`, `WHIRL`, `SENTINELS` and `OATH` in `buildWorld()`. Add a tier table starting with `null`, followed by four entries. Register a stable name, `limit:4` and the tier table. Read rank from `S.taken` with zero as the fallback. Names are save keys.
3. Give every rank a visible and mechanical improvement. Change the silhouette, number of blades, trail, reach or motion as well as the numbers. Make IV memorable. Build an original icon, concise description, next-rank stats, matching sound and a clear hit effect. Use the existing particle pools and audio helpers where practical.
4. Update `offer()`, `take()` and `choose()` together. Show up to three distinct eligible choices. Shuffle eligible arts once per pick and save the names in `S.choices`. Keep the offered list stable while the menu is open, including keyboard selection and validation. The current card renderer has ability-specific branches, so check that the new card gets its own art and stats.
5. Run combat in `stepRun(dt)` and visual updates in the drawing code. Check swept hits at low frame rates, vertical reach on slopes, immediate feedback, and one hit per intended damage interval. Match the visible effect to the damage area. Avoid per-frame mesh creation and unbounded particle lists.
6. For manual skills, handle one press per toggle, guard locked and paused states, and show the key, active state and cooldown in the HUD and help. Clean up on cancellation, completion, defeat and restart. Decide what resumes after loading, then check `resetRun()`, `checkpoint()`, `start(r)` and `destroy()`.

## Existing combat promises

Right click casts each character's most used attack art through `rightClick()`: Whirlwind, Bone Rain, Hollow Moon, Bloodstone, Iron Orbit, Skyforge or Shuriken Storm. Its letter key still works. The ability bar shows a mouse icon for it to stay narrow, cards say Right click, and the Controls list shows both inputs.

| Action | Behavior |
| --- | --- |
| Movement | WASD, mouse look, Space to jump, either Shift to slide. C also slides. Right click never slides, since it casts an art. Hold M for the map. |
| Sword | Hold left click or F to slash. The starting knight has a sword and no bullet attack. It reaches 4.6 m (`CUT.reach`), and the drawn arc follows that number. |
| Star orb | The wizard holds left click or F to throw an orb every 1.05 s. It flies straight at 16 m/s for 1.6 s. Every 0.3 s it fires a volley of up to six lasers, each at a different visible foe within 9.5 m, for 11 damage. Foes that orb has hit least come first, then the nearest. It passes through foes and bursts on walls, and walls block its lasers. `ORB[0]` holds these unranked numbers and `ORB[1]` to `ORB[4]` the Star Orb ranks. Keep the lasers aimed at foes, never a fixed spinning wheel. Keep the unranked orb strong, since Star Orb shares its level-ups with four other arts. |
| Bloodwires | The vampire holds left click or F to whip a strand of blood from each claw, inspired by the Monowire. The right wire sweeps across, then the left sweeps back: 12 damage, 7.5 m, about 220 degrees. No overhead attack. Keep hits forgiving: ground the wire has passed stays dangerous until `LASH.until`, and foes within `LASH.near` are hit from any side. `LASH` holds the numbers and `advanceLash()` the hits. `drawWires()` works out each wire from the time of the stroke, so keep the drawn reach equal to the hit area. The strands must look like wet, dark blood with clots, torn sheets and drops (`spatter()`), never a glowing beam. These are the unranked numbers, `VEIN[0]`. Sanguine Lash raises them. |
| Broken Halo | The robot holds left click (or F, until he learns Red Judgment) to throw his ring straight ahead. It flies 12 m, turns and comes straight back, and he catches it in the other hand, so throws alternate hands. The player chose this straight path over a curved boomerang loop. A 3 m energy field opens around the ring in flight and deals 20 damage to each foe on the way out and 20 on the way back, about one throw every 1.25 s. It always returns to where he is now, and a wall sends it home early. The field flies at chest height, always level with the ground under it (`levelDisc()`) and never tilted toward the camera, as the player asked. It is spinning blades with hot edges, never drawn on the ground itself, since red rings there mean danger. `DISC` holds the timing, `CROWN[0]` the unranked damage and field, `flyDisc()` the flight and hits, and `drawDisc()` the look. With the same bot and no arts for anyone, one minute gave him 115 kills to the archer's 116 and the wizard's 140. |
| Death knell | Q scatters enemies and gathers nearby XP shards. |
| Mooncleave | A normal sword slash also releases a forward piercing crescent after unlocking the art. Keep the melee hit. |
| Phantom Blades | Automatic spectral swords orbit the knight. Ranks give 1, 2, 3 and 5 swords. At IV they periodically fly out and return. |
| Twin Sentinels | Two hovering blades aim independently and fire at visible foes within 22 m. Each rank changes blade and beam color, increases turn and spin speeds, and shortens the firing interval. Save cooldowns, reacquire targets on resume. |
| Whirlwind | Right click or E starts or cancels the spin. Never auto-cast. Keep the knight invincible for the spin without a visible shield. Hit immediately in a 5 m radius and repeat every 0.22 s. Ranks give 6, 8, 10 and 12 turns. Cooldown starts when the spin ends. |
| Oathfall | R plants the sword. The knight stands still for 1.5 to 1.1 s, taking half damage, then a sphere bursts from the blade. Ranks reach 11, 13, 15.5 and 18 m, always at least twice Whirlwind's radius. IV adds a second sphere at half damage. Each sphere hits a foe once and destroys wizard bolts. R again cancels with a 2 s cooldown. It blocks slashes and Whirlwind. Never move, zoom or shake the camera for it. |

Slashes, lashes and Whirlwind follow the hillside. Use `levelWith()` for the height check of any new close-range attack, never a fixed band around `P.y`, or foes downhill get missed. `fallAway()` bends the wires to the ground and `layOnHill()` leans flat trails, so the effect matches the hits.

### Star arts

Star Orb upgrades the basic attack. Each orb keeps the rank it was thrown at (`o.rank`), and its color, rings and lasers follow that rank in party view too.

| Rank | Change |
| --- | --- |
| I Kindled star | Amber. 6 lasers of 12 damage, 10 m reach, a volley every 0.28 s. |
| II Racing comet | Blue with a spark trail. Flies at 20 m/s, 13 damage, 10.5 m reach, a volley every 0.27 s. |
| III Ringed heaven | Deep blue with a great ring. 7 lasers of 13 damage, 11 m reach. |
| IV Supernova | Pale gold with a crown. 8 lasers, a volley every 0.26 s, a throw every 1 s. Flies for 1 s, then bursts for 40 damage within 6 m, so the burst lands in view. |

The other four have tier tables `MOON`, `HOUR`, `COLOSSUS` and `SKY`. Run state lives in `S.star` as plain data, so it saves with the run. Older saves get `freshStar()`.

| Art | Behavior |
| --- | --- |
| Hollow Moon | Right click or E opens a black moon on the largest group of foes (`crowdSpot()`). It drags them in for 1.8 to 2.6 s, then collapses. II burns what it holds, III swallows shots, IV collapses twice. |
| Still Hour | R stops time in a fixed circle around the cast. Foes and shots inside freeze and take 25 to 50% more damage. At IV shots shatter and every foe is struck when time resumes. Frozen foes are tinted blue, since warm tints mean a wind-up. |
| Star Colossus | Kills fill a sun on the staff: 200, 180, 160 or 140. He should be a rare event. With a foe within 22 m, the next attack raises a giant of starlight for 16, 18, 20 or 24 s. It walks to foes, sweeps, stomps, and snatches small foes to throw at others. It goes for bosses first and deals them double damage. Foes and shots go for it before the wizard, and nothing can bring it down early. Its blows knock foes off their feet. From III the stomp becomes a two-fisted slam. IV ends in an explosion. The sun stays empty while it stands, so it cannot recharge itself. |
| Skyfall | Q lifts every foe within 19, 21.5, 24 or 28 m and slams them down after 1.15 s. III and IV also hurt foes 3.5 and 8 m outside the circle. Keep the lift under 5 m, or foes leave the top of the screen. |

- Skyfall trades earth for sky, in `drawSkyfall()`. The ground becomes a night of constellations (`WELL_GLSL`), a wheel of stars opens overhead (`LID_GLSL`) and drops, and falling stars land with it. The slam breaks the sky into shards that go out one by one behind a wave of light. The player asked for the wide circle and the richer look, so keep both. Only foes rise: the player had floating rocks removed. `skyHolds()` decides who is caught, with a height reach as large as the radius so hills hide nobody.
- Bosses are never dragged, lifted or fully frozen. Still Hour slows them to about a third.
- `held()` moves caught foes and `caught()` stops shots. Both run only where the swarm runs. They read `fields`, which `gatherFields()` builds from the player's arts and every teammate's reported `arts`, so guests need no extra messages. Lifting beats dragging, and dragging beats freezing.
- The giant lives in `S.star.giant`. `advanceGiant()` moves it, `giantBlow()` deals its damage and `giantGrab()` throws foes. `giants()` puts every giant in `prey` as an indestructible decoy with a `girth`, so foes ring its legs. `GIANT.lure` makes foes prefer it, and `GIANT.duel` and `GIANT.leash` let it finish a boss far from the wizard. Without that leash, a bot that keeps running never beats phase 5.
- `BLOWS` holds each blow as rows of poses over time. `giantHand()` reads the same rows, so what the hand hits and holds matches what is drawn. A sweep strikes each foe as the hand passes it.
- `poseGiant()` works out the pose from the giant's state, so teammates see the same blows. `stepGiant()` plants each foot until the body moves on, and `limbTo()` bends legs and arms to reach. Never swing the legs on a timer, or the feet slide.
- The body is one skinned mesh. `giantForm` blends rounded cones (`FLESH`) into a smooth skin once at load, then adds armor with `put()` and cloth with `cloth()`. `need` is the rank a piece joins at. The joints in `J` draw the constellation inside it. It turns glassy when close to the camera, so foes stay readable.
- `hit(..., up)` throws a foe with `heave()`. `tumbling()` runs foes that are held (`clutch`), flying (`toss`) or getting up (`daze`). Bosses are never thrown and heavy foes barely leave the ground. Guests read these from two bits in `wireFoe`.
- Star Colossus replaced Dawnbreak, a beam. `start(r)` gives older saves the same rank of it.
- `forgeCosmos()` builds every mesh for one wizard and `drawCosmos()` draws them. Each teammate gets a set. `poseStars()` holds the casting poses.
- If a hold time in `MOON` or `HOUR` changes, change `T` in the matching `moon` or `hour` sound too.
- Keep the wizard close to the knight. With the same bot and random picks, 50 runs each averaged 542 kills for him and 513 for the knight, both dying around phase 3.6. When neither could die, he reached dawn in 761 s and the knight in 684 s, with less damage taken. Call `basicAttack()` directly in such bots, since held keys do nothing while the page is paused or hidden.

### Ring arts

Broken Halo upgrades the robot's basic attack. Its ranks are `CROWN[1]` to `CROWN[4]`, and a throw keeps the rank it was made at (`S.disc.rank`).

| Rank | Change |
| --- | --- |
| I Widening ring | Orange red. 24 damage each way, 3.5 m field. |
| II Lodestone | Rose. 27 damage, 3.7 m. Each cut drags foes sideways into the ring's path. The way back never shoves foes into him. |
| III Twin halos | Orange. 30 damage. A ring from each hand, side by side, each caught by the hand that threw it. They share their hits (`discus.cut`), so they widen the lane but never cut a foe twice in one pass. |
| IV Crownfall | Gold. 36 damage, 4 m. Each catch bursts for 42 damage within 6 m (`crownBurst()`), which covers his back. |

The player asked for more damage, so every rank was raised by about 40%. Iron Orbit and Hunting Halo deal shares of a throw's damage, so they rose too. The bot counts here and for the unranked ring are from before that. With an unkillable bot and only the basic attack upgraded, 40 s of phase 8 gave him 404 kills at IV, against 414 for Sanguine Lash and 357 for Star Orb. Unranked he had 367.

The other four have tier tables `WHORL`, `BROOD`, `HUNT` and `DOOM`. Run state lives in `S.steel` as plain data, so it saves with the run. Older saves get `freshSteel()`. The player described all four.

| Art | Behavior |
| --- | --- |
| Iron Orbit | Right click or R. His rings race around him for 4 to 7 s with a field 30 to 65% wider than a throw. Damage, field and the number of rings follow Broken Halo, so III brings a second ring. He cannot throw meanwhile. IV ends in one lap 9 m out. Each cut throws foes back (`push`), and shots that reach the rings are destroyed, also for teammates inside: `wardOf()` puts the circle in `fields` and `caught()` stops them. The player asked for both. |
| Spider Brood | Q. He crouches with both hands on the ground for `KNEEL` (0.95 s) and cannot move. 80, 120, 160 or 200 robot spiders dig out, cling to foes and tear them apart, then go for the next. They last 7 to 10 s and dig back in. Each bites for 2, 2.5, 3.1 or 3.8 every `BITE_EVERY`. They never explode: the player had that removed. `MAXSPIDERS` (200) is the player's limit, so never raise it. At IV each kill keeps its spiders going 1 s longer, up to 6 s. |
| Hunting Halo | E, as the player asked. The big blade leaves his back for 6 to 11 s and flies to the biggest close group (`thickest()`), then the next. The player wants it huge and very fast: a field 2 to 2.7 times a throw's (7.4 to 10.8 m) at 34 to 48 m/s, for 90 to 110% of a throw's damage. Its field thins out over the camera so it never hides the fight. He keeps both hand rings and fights on. The player asked for that. IV adds shockwaves. |
| Red Judgment | F sends a red scan 15, 18, 21 or 26 m out that marks every foe it passes and hurts nobody. The marks stay until he presses F again, then a red laser falls from the sky on each: 45, 60, 80 or 110 damage, plus 20, 28, 38 or 55 to others within 2.5 to 4 m. A foe feels at most three blasts per strike. At IV every foe caught in a blast is struck by a second laser at half damage. The cooldown (24 to 20 s) starts at the strike, or 3 s if no mark is left. |

- Red Judgment keeps its scan in `S.steel.doom`, its strike in `strike` and the marked foes in `marks`. `marks` never crosses the network: each screen runs the same scan and marks the same foes. `forgeDoom()` builds the meshes and `drawDoom()` draws them. The marks, scan and lasers are red, as the player asked. The player also wants the strike hugely destructive, with the whole atmosphere changing. `drawWrath()` opens a maelstrom over the sky and multiplies the whole picture red for the strike and 1.5 s after (a hint of it while marks wait), so it works on every map. `ravage()` adds a fireball, rubble and a burning crater for each laser. The sky opens for `OMEN` (0.7 s) before the first laser, and the `judgment` sound's `T` must match it. Sky, light, fog and camera shake belong to the caster only, while fire and craters show for teammates too. Crowds get slimmer lasers (`thin`), or they merge into one white wall. Reduced motion drops the shake and flicker. The scan's curtain rides above the ground, since red rings there mean danger, and lasers thin out beside the camera.
- The player put Red Judgment on F. Once it is learned, `strikesOnF()` takes F away from the ring, which is thrown with left click alone, and the ability bar shows a left mouse icon for it. Before that F still throws. `touchArtG` is its phone button.
- `duo(d)` says whether both hand rings take part in a throw. The back blade never does. No art needs another first: the player had Hunting Halo's requirement removed.
- Casting mid-throw takes the rings from where they are in the air. Orbiting rings are `discus.rings`, the hunting one is `discus.hound`, and the spiders are `discus.brood`, so teammates get them with `forgeDiscus()`.
- Spiders pick targets by distance, plus a little for every spider already after that foe, so they spread. They climb straight up walls. A teammate's spiders run the same code on this screen and hurt nothing, so nothing extra is sent for each spider.
- All spiders on one foe bite as a single hit every `BITE_EVERY`, which keeps numbers and party messages few. `drawFoes()` throws off a limb (`e.rips`) for each share of health they eat, and `torn` scatters the rest at death. Bosses keep their limbs.
- With every art at IV, the same bot made 434 kills in 40 s of phase 8, against 420 for the vampire and 407 for the wizard. New foes arrive too slowly to separate them, so compare damage taken as well.

### Bow arts

`BOWARTS` holds the archer's six arts, with tier tables `RAIN`, `GHOST`, `HOST`, `SHATTER`, `STEP` and `REQUIEM`. Each entry supplies its own `art(n)` icon and `facts(tier)` stats, so cards and the Skills page need no extra branches. `arts()` returns the current character's list. Run state lives in `S.bow` as plain data, so it saves with the run. Older saves get `freshBow()`.

| Art | Behavior |
| --- | --- |
| Bone Rain | Right click or E marks the spot within 22 m that covers the most foes, leading them slightly as they chase (`crowdSpot()`). With no foe in reach it lands where the view meets the ground. After 0.72 s, 40, 70, 95 or 145 arrows fall over 2.5, 3, 3.5 or 5.3 s. The circle is 7 m wide in radius, then 9 m from III. At IV the last 55 arrows are a second wave. Every foe in the circle is struck as it enters and again every `RAIN_EVERY` (1.4 s), larger ones more often. The falling arrows are only for show, so never tie damage to where they land. |
| Ghost Arrows | The archer's arrows pierce 2 foes unranked (`PIERCE.base`), then 3, 4, 6 or unlimited. Each foe pierced costs 15% of the damage, down to 40%. Phantom arrows pierce the same way. |
| Phantom Archers | One spectral archer, then two, then two arrows each, then three each. They aim at visible foes within 20 m on their own. They shoot as fast as the archer (0.62 to 0.56 s) for 13 damage, 15 at IV, and share Ghost Arrows and Bone Shatter from the first rank. |
| Bone Shatter | Defeated foes have a 20, 35, 50 or 75% chance to explode. Only IV chains, at most twice, and each link deals 60% of the last. |
| Soul Step | R summons a double for 12, 14, 17 or 20 s. It runs around on its own and uses every other bow art at the archer's current rank, with its own cooldowns and its own Phantom Archers. Only one at a time, and the cooldown (32, 30, 28 or 26 s) starts when it ends. Foes chase it and can destroy it (140 to 330 health). III explodes when it ends, IV also when it arrives. There is no leap or decoy any more. |
| Requiem | Q opens 50, 90, 140 or 200 small spell circles on a dome 16, 18, 21 or 25 m around the spot where it was cast. After 1.1 s they all shoot inward together, 190 to 600 arrows in all, at every foe inside. IV ends with one great arrow from every circle, which strikes everything inside for 45. |

- Requiem's circles must never follow the archer. The player asked for them to enclose the place where he cast it, and for many small circles over a few large ones (3.7 to 5.8 m in radius was far too big).
- Its arrows are real: each is aimed at a foe inside the ring that still needs one (`looseRequiem()`), follows it and hits on arrival. `REQ_EACH` limits how often one foe is aimed at, which keeps bosses from taking every arrow. Spare arrows strike the ground. A foe that leaves the ring is no longer aimed at.
- `requiemCircle()` places the circles, and both the shooting and the drawing use it. `forgeRequiem()` builds one set of meshes, with every circle in one instanced draw, and each teammate gets a set. Arrows in flight live in `vigil`, never in the save. If `REQ_OPEN` changes, change `T` in the `requiem` sound too.
- With the same bot in phase 3, Requiem alone gives about 105 kills a minute at I and 145 at IV, against 125 and 179 for Bone Rain and 75 for neither.

The player asked for the archer and knight to play level with the wizard. With the same kiting bot, random picks and one fixed map, 40 runs averaged 1,700 kills before dying for the archer and 2,000 for the knight, against 1,950 for the wizard. The vampire made about 3,270 (20 runs) and is still far ahead: trim his healing before raising anyone else. Damage taken decided this, not damage dealt, since every level refills health. Compare each art alone at all four ranks as well as everything at IV, since random picks can hide one strong art. In a party, guests predict their own kills for Bone Shatter, and the leader reports hits on a double to its owner.

- The double is `S.bow.double`, plain data that `step()` can move, with its own `bow` state inside. `asDouble()` puts it in the archer's place, so the same code aims, shoots, casts and draws for it. `S` stays the player's, so ranks, kills and XP are shared. A new bow art works for the double once `roam()` casts it and `advanceBowArts()` runs it.
- Its meshes live in `ghostKit`, built by `forgeShade()` when the art is learned. Anything a new bow art draws with must be added there as well as in `worn()`, `wear()` and `forgeMate()`. Give it a solid body with a glow in the rank's color, or it gets lost among the Phantom Archers.
- `roam()` steers it and `ROAM` holds the distances. Teammates see it through `doubleReport()` and `heed()`.

### Blood arts

`BLOODARTS` holds the vampire's four arts, with tier tables `VEIN`, `GALE`, `THORN` and `FLOCK`. Run state lives in `S.blood` as plain data. Older saves get `freshBlood()`. He has no Death knell.

| Art | Behavior |
| --- | --- |
| Sanguine Lash | Upgrades the whips and heals him. Healing is `sip` per foe, up to `cup` per stroke. Foes past `TIP` of the reach take 25 to 40% more (`tip`), which rewards keeping his distance. The strand thickens with each rank and grows thorns from II. II adds bleeding (`gash`), III swings both whips at once and each strikes a foe once, IV spins all the way round every fourth lash. |
| Blood Rain | E raises a cloud that follows him. Its radius matches Still Hour at each rank. II makes soaked foes take 15% more damage from everyone (`soakedBy()`), III doubles the pool chance, IV ends in a downpour. The cooldown starts when the cloud is gone. The ground under it is one soaked mesh (`wet`) with stains and splashes that stay put while the cloud moves. |
| Bloodstone | His kills can leave a blood pool. Right click or Q makes every pool with a foe in reach drive a thin spike through the nearest one. From III the blood runs on to a second foe behind it. Pools have no limit and never expire, so never cap them. Each foe is taken by one pool, and `pairPools()` matches the closest pairs first. Then `crossPools()` changes who aims at whom wherever that makes an X, also using foes nobody took and pools left over, so just as many foes are hit. Crossing is the look the player asked for: keep it in nearly every cast, about 40 to 50% of spikes with 5 to 20 pools. If the foe dies before the spike lands, the pool comes back. A spike deals 15, 25, 45 or 75, so weak foes die at once and tough ones live. The slain hang on the spike for 2 to 3.5 s, then drop. A boss takes damage instead, from at most `THORN_BOSS` spikes a press. |
| Bat Swarm | R turns him into bats for 6 to 10 s, never a short dash. He cannot be hit or attack, moves 50 to 85% faster and leaves a trail that hurts foes. R again ends it. Landing deals 20, 32, 48 or 70 damage around him (`land`) and scatters the bats. The cooldown starts when it ends. At IV, crossing his own trail erupts everything inside the loop (`closeLoop()`), and old trail near him lights up to show where. |

- Bloodstone must look like cut garnet: a thin curved thorn with bright ridges that shatters at the end, never a long straight pole or a glowing beam. `thornArc()` keeps most spikes short and steep. When the pool is farther off, blood first runs along the ground to the foe's feet. Only crossing spikes reach straight from pool to foe, arched and lifting it higher. Before the press, armed pools grow small crystals leaning toward their foe and a shard hangs over its head. Never use a red ring for that, since red rings mean danger. All stones, the bat loop's included, are instances of one curved mesh (`setStone()`, `setShard()`) bent and broken in the shader.
- Spikes must never pass through each other. `fitThorn()` tries shapes at the press until one clears every other spike by `THORN_GAP`, crossing ones first. `e.snare` holds foes still while the spike is on its way, so the fit stays true. Only casts with no room left may touch.
- A foe that lives through a spike is held on it for `THORN_GRIP` (1.2 s) by `impale()`, then falls. It must stay easy to hit while it hangs, which is why `levelWith()` allows 1.5 m of lift, and new spikes skip it. A guest asks the leader with a `pin` message. With an unkillable bot, one spike killed about 80 to 90% of foes in most phases, 59% in phase 7 and 40% in phases 9 and 10. The player chose these numbers. 75 is just under the health of hollow guards and lancers, so they live through one.
- A slain foe leaves `E` at once and hangs in `fallen` with `hang` and `slack`. `e.pin` links it to its spike, and it rides up the curve `arc`. Pinned bodies do not count toward the limit on fallen ones.
- `surge()` runs a low breaking wave of blood outward for the downpour, the loop and the landing. Never use the shared gold `rings` for him.
- `forgeCrimson()` builds every mesh for one vampire and `drawCrimson()` draws them. Each teammate gets a set. Pools and spikes cross the network packed (`POOLWIRE`, `SPIKEWIRE`), nearest and newest only. A guest's healing goes to the leader as a `heal` message.
- Healing decides his strength. At 5 health a stroke a bot nearly always reached phase 10. At 1.5 he matches the wizard: with the same bot and random picks, 22 runs averaged about 1,600 kills to the wizard's 1,490 and the knight's 770. Tune `cup` before anything else.

Enemies drop collectible XP shards. Keep the slower leveling curve, pickup chimes and level-up feedback. Every level restores full health, in solo and for every standing party member. Enemies should steer smoothly, climb when useful and telegraph ranged attacks. Keep wizard bolts distinguishable from friendly effects.

### Forge arts

Builder is the sixth hero. Use stands.length for carousel wraparound so every hero has a separate pedestal. The approved model lives in createBuilder and builder-preview.html. The game uses BUILDARTS, S.works and freshWorks(). Builder has 100 health, as the player asked, with no `toughness()` like the knight and archer have. Use forgeShop() for each player's meshes and drawWorks() for posing, terrain ribbons and effects.

| Art | Behavior |
| --- | --- |
| Hammerfall | Hold left click or F. Start at 19 damage, 5.9 m and 140 degrees. At IV reach 64 damage (the player had all hammer damage halved), 8.8 m and 180 degrees (90 to either side). Keep the hammer horizontal during both attacks. Each foe is struck once per swing. |
| Earthshaker | Passive, always on. Every tenth swing, hit or miss, he slams the ground by himself: an earthquake in a full circle around him for twice the swing's damage, 10 m unranked, then 11, 12.5, 14 and 16 m with Hammerfall. It throws foes off their feet and no shield stops it (`under` in `hit()`). |
| Mason Guard | Q builds a walking golem for 1.45 s with 90% damage reduction while building and 65% while the golem is active. Only the strongest forge protection applies. Spend and reset personal kills at the start of each build. Every 10 spent adds 5% slam damage and increases model scale, capped at 200 kills. It is made of the ground he stands on: wood, earth, stone, sand or water (`masonSkin()`). On The Hollow Star it is always the alien, wherever he stands, as the player asked. The ground also decides its attacks (`FEATS`). It runs at 14.25 and walks at 9 m/s (`GOLEM_RUN`, `GOLEM_WALK`), a quarter less than before, as the player asked. It hunts the nearest foe anywhere on the map and never follows the player, as the player asked. With no foes left it holds its ground. |
| Skyforge | Right click or R. He throws its parts from his free hand and they lock into a rocket in 1.6 s (`ASSEMBLE`, `throwParts()`), as the player asked. Each rank has its own rocket in the style of that rank's armor. Never use studded blocks: the player had that version removed. The build travels beside him (`rocketPad()`), and he can walk, jump and swing the whole time. It aims as it launches and lands 1.96 s later. **Never move, zoom or widen the camera for it:** the player had the wide shot removed. The blast and its debris thin out near the lens instead. Mark the landing zone only after launch and burn it for 3 s with six half-second ticks of 5/8/12/17 damage. Blast radius grows from 16 to 34 m and damage from 90 to 282. The cooldown runs from the press: 30 s at every rank, as the player asked. The player asked for the double radius and the long wait. The fireball is drawn at most 17 m wide (`ball`) and flames shrink near the lens, since he often stands inside the blast. IV opens a golden crown visible to teammates. |
| Forgeplate | G builds a suit with 15, 30, 45 or 60 armor HP that takes damage before he does. It can be rebuilt 20 s after it breaks, and upgrades apply to the next suit. A blow it holds rings (`plateHit`) and flashes the blue bar through `dent()`, never the red edge, which means lost health. In a party the guest's own clock decides when a suit can be rebuilt, since Hourglass Shard runs there. |
| Forge Drones | Passive, his answer to distant foes. One drone per rank, four at most. He throws each new one together beside him in 1.5 s, then it circles him 10 m out (`DRONE_ORBIT`) and shoots foes within 18 m of itself (`DRONE_SIGHT`). Each shot deals 5, 6, 7 or 8, every 0.27 to 0.2 s: the player wants many quick, weak shots. A shot must land before the next is due, so keep its flight under `interval`. They spread their targets and never shoot through walls. |

- `forgeSuit(n)` models the armor, one whole suit for each rank, in the drones' style as the player asked: teal shells, gold bands, bronze, glowing strips and twin jets on his back. Rank I must stay low poly (about 1,100 triangles) and IV high poly (about 38,000), with new parts at every rank: ear turbines at II, wings at III, spikes and wrist guns for show at IV. Every plate flies in from its own side in 1.4 s, and the jets burn harder as he moves. `forgeTools` holds the shapes shared with the drones. `suitBad` in the self-test checks all four.
- The player asked for Earthshaker and for a very detailed quake. `S.works.swings` counts swings and `S.works.tremor` holds the slam. `QUAKE` has the timing, `advanceTremor()` the hits, `poseTremor()` the hammer and `drawTremor()` the look: `layTremor()` drapes one mesh over the hills for each slam and its shader does the wave, plates and glowing cracks. Keep the cracks angular, like stone, and in the rank's color, never red. He can walk during it, and in the air it waits until he lands. The attack label counts the swings. `quakeBad` in the self-test checks every rank. The self-test's drone check fails on the Abbey, where a wall blocks the shot, so run it on the Highlands.
- Drones live in `S.works.drones`. `advanceDrones()` runs them and `flyDrones()` draws them. `forgeDrone(n)` models them, one look for each rank (`DRONEKITS`): bare and low poly at I (about 2,700 triangles), then 6,000 and 13,000, and the full model at IV (about 25,000), which the player likes and which must stay as it is. An upgrade takes every old drone apart, its build run backwards for `DRONE_UNDO`, then builds them all again with the new look (`undo` and `look` on each drone), as the player asked. The player rejected a version made of studded blocks, so never go back to blocks. The strips, eyes and jet glow in the rank's color. Keep the parts instanced. Teammates work them out from the rank alone, so nothing extra is sent.
- Size grows with the kills spent and detail with the rank, as the player asked: rank I is about a dozen bare chunks, IV about 400 shaped blocks, medium poly and no more (under 40,000 triangles). `golemPlan(skin, rank)` lists every block for each of the five grounds and the alien, and each ground has its own way of filling a shape and its own trim, so never just recolor one model. Everything is instanced by `drawGolem()`. `golemBad` in the self-test checks all 24.
- A picture at the top right (`#golemNext`, beside Map on phones) shows the golem Q would raise from the ground underfoot, as the player asked. `golemPicture(skin, rank)` renders the real model once for each ground and rank, so new blocks show up by themselves. It grows with saved kills and dims while a golem is out or cooling down.
- The golem goes together the way Lego is built, without studs or toy colors: loose blocks pop out of the ground, then each flies over its place from the feet up, turns square and is pressed down with a click. The eyes go in last. It faces the player while it is built.
- Besides its slam, each golem has three attacks of its own. The player asked for one at ranks I and II, two at III and all three at IV, and for them to grow with rank and spent kills. `FEAT` holds the numbers, `featStats()` applies rank and kills (5% damage and 1.5% reach for every ten), `FEATRUN` the hits, `GOLEMPOSE` its body and `drawFeats()` the look. Keep their times in step.

| Ground | First | At III | At IV |
| --- | --- | --- | --- |
| Stone | Tower Cannons: shoulder guns hit far foes while it walks on | Rampart: a wall beside its builder, not the golem, stops foes and shots | Castle Fall |
| Wood | Trunk Sweep: a half circle | Root Snare: holds a crowd | Vine Whip: yanks a far foe, shooters first |
| Earth | Boulder Toss: onto the biggest crowd | Fault Line: a crack that launches foes | Landslide |
| Water | Tidal Wave: carries foes away | Geysers: under several foes at once | Burst Dam |
| Sand | Sun Ray: locks onto the toughest foe and never misses, hotter the longer it stays. The player had the lock-on removed, then asked for it back | Sandstorm: slows foes and spoils their shots | Obelisk Drop: the toughest foe |
| Alien (The Hollow Star) | Star Blink: teleports into the biggest crowd and bursts | Abduction: a saucer lifts a crowd, then throws it down | Pocket Singularity: a thrown black hole drags foes in, swallows shots and collapses |

- The alien (`alien`) has a body of its own in `golemPlan()`: a bare green skull with black almond eyes, feelers, three-fingered hands and dark violet plates. III adds a planet's ring and a second pair of arms, IV moons on the ring. `beamHolds()` and `holePulls()` hold foes and a duel rival alike. Pictures are in `References/Builder/alien-golem/`.
- Castle Fall, Landslide and Burst Dam are finales (`last`). The golem uses them once, as its time runs out.
- Attacks live in `S.works.feats`, apart from the golem, so a wall outlasts it. They reach other players through `featWire()`, and `gatherFields()` lets a guest's wall, roots, wave, vine and storm act on the leader's foes. Bosses are never held, dragged or walled off, only slowed.
- Standing still for an attack costs the golem slams, so each one must be worth more than those. Against a crowd of 24 that cannot die, attacks add about 5 to 30% over the slam alone, and the five grounds and the alien stay within about 12% of each other at IV. Measure damage, not kills, since foes die as fast as they arrive.
- `mourn()` marks his two losses, and the player wants them noticeable and impossible to mix up. Armor breaking is instant, high and cold: ringing steel (`plateBreak`), blue-white, the screen edge cracks like a struck plate. The golem running out is slow, low and warm: a groan and tumbling stone (`golemFall`), dust, blocks in its own ground's colors falling down both sides. Both keep the middle of the screen clear, and reduced motion holds them still. Only the player who lost it sees them.
- The player had his spin, Millwheel, removed. Do not add it back. `start(r)` pays its ranks in older saves back as picks. E is free on the Builder.
- `forgeRocket(n)` models the rocket, one for each rank, to match the armor of that rank as the player asked: about 600 triangles at I, 3,100 at II, 21,000 at III and 53,000 at IV. III adds boosters like his twin jets with a wing on each, IV adds a fourth booster, gold-edged wings and a crown of spikes. The parts are listed in the order he throws them. `throwParts()` places them, and `rocketBad` in the self-test checks all four. `forgeKit(n)` holds the shapes shared with the armor, which get rounder with the rank.

Balance target is about 3,600 kills. The count below is from before Millwheel was removed, and before Forge Drones, the halved hammer, the slower, wider rocket and the cut from 200 to 100 health, so measure again before tuning him. On the seed 7 Highlands map, 20 automated runs averaged 3,612 with random Builder art ranks, no charms and a circular kiting route. All ended in phases 9 or 10. This is a fixed-map benchmark.

### Shadow arts

`NINJAARTS` holds the ninja's five arts, with tier tables `FANGS`, `STORM`, `SEVER`, `SMOKE` and `DRAKE`. The player picked four of them from a list and described Severing Wind. Casts live in `S.umbra` as plain data, and stars, crosses, strikes and all meshes in `umbra` (`forgeUmbra()`, one set for each player). He is fast and fragile: 100 health with no `toughness()`, and he runs 12% faster (`SWIFT`).

| Art | Behavior |
| --- | --- |
| Twin Fangs | Hold left click or F: left sword, right sword, then both in a cross, about three slashes a second. 16, 16 and 32 damage unranked, up to 26, 26 and 54. From II the cross flies on, at IV three fan out. A fan cuts each foe once. The player likes how it plays and asked for a far cooler look: ink strokes with a white-hot edge and echoes (`arcs`), a thin cut through every foe hit (`flick()`), a great X in the air and a whirl out of the cross. The flying crosses (`waves`) wear the same look, as the player asked: crossed crescents with a white core, black ink, jade fire and two echoes in tow. Keep them readable as an X from behind, and clear of the ground. |
| Shuriken Storm | Right click or G. 7, 10, 13 or 16 stars, each bouncing 4, 5, 6 or 8 times. The player wants three more stars a rank, many bounces, and never a star that flies off to nowhere: each goes for a different foe, at the throw and at every bounce, as the player asked. `starFoe()` takes the nearest one no other star is after, a star cuts nobody else on its way there, and they share evenly only when foes run out. A star may cut the same one twice but not twice in a row, and is gone at once when nobody is left within 14 m. Behind each one streams a trail of green fire, as the player asked, along the path it really flew. The whole trail hangs in the air until its star is gone, then burns out in 0.45 s: never let it shorten in flight (`starTrail()`, all in one draw). At IV a star that kills splits once. |
| Severing Wind | E. Swords to his sides, a rising cut that throws foes up, then a dash of 16, 19, 22 or 26 m the way he runs, or looks if he stands. He is `untouchable()` meanwhile. The player asked for a much wider and longer lane and tons of slashes: 8 to 12.4 m wide, it fills with 44 to 115 drawn slashes (`slashLane()`), 4 to 8 waves of damage (`cutLane()`) and one last blow 0.6 s after the dash. The lane runs 4 m past where he stops, so the storm shows in front of the camera too. IV allows a second dash within 2.5 s. |
| Smoke Bomb | Q. Players inside leave `prey`, and foes chase a harmless spot in the cloud instead (`hideInSmoke()`), so teammates are hidden too. He deals 20 to 50% more from inside (`keen()`). At every rank it goes up in green fire (45 to 135 damage) the moment he leaves it, as the player asked, or when its time is up. Leaving sets the cloud's clock to its end, and teammates hear of it the same way. |
| Jade Dragon | R. He kneels for `DRAKE_RISE` while a seal of trigrams draws itself, then the dragon bursts out in a torrent of fire, climbs for `DRAKE_CLIMB` and hunts by itself for 4 to 7 s. IV sends a black and a white one that wind up around a burning pearl and crash into a yin-yang. |

- `flick()` hangs one thin cut in the air. All of them are one instanced draw (`slit`, 220 at most), so use it for any new blade effect. `bow` sets how much it curves: .12 for sword strokes, near 0 for the razor cuts of the dash.
- The player asked for a much cooler Severing Wind with the same timing, input and numbers. He leaves shadows of ink in his own pose (`leaveShadow()`, all one draw, `GHOSTS`), breaks rings of air (`booms`) inside a cone of wind (`gust`), and tears an ink wound with a crack of light into the ground (`wounds`). `slashLane()` opens cuts in volleys of four that cross each other. The last blow bursts the lane in a wave from his first step to his last (`cuts`), with a great X in front of him. **Never darken the screen for the dash:** the player had that removed, and only the dragon may.
- His effects are jade, black ink and black smoke, never red or gold. Keep the smoke thin beside the lens.
- `step()` moves him during the dash from `advanceSever()`, so the dash works without `update()`.
- The body of a dragon follows where its head has been (`spineOf()`, `alongSpine()`), so never bend it on a timer. Teammates run the same code from the cast alone.
- The player asked for dragons that look far better and far more cinematic: sculpted eastern dragons with antlers, whiskers, beard, clawed legs, overlapping scales and a burning mane. `drakeShape()` models one straight mesh once, about 55,000 triangles at I and 62,000 at IV, with later ranks drawing more of the same list. `DRAKE_GLSL` lays it along `BONES` points of the flight path, swings the jaw (`gape`), paddles the legs and streams the hair. Keep it one draw, with no joints in JavaScript.
- `omen()` lists a place where one breaks out, dives in or crashes. `breakGround()` throws the stones, embers and green lightning, and `drawDrake()` draws the seal, torrent, ring and mist. The storm sky and green light reuse `ruin` in `drawWrath()`, for the caster only, and are lighter while they hunt so red warnings stay clear. Never move the camera for it beyond the shared shake.
- With 22 foes that cannot die, one cast deals about 560, 860, 1,560 and 5,800 at the four ranks, close to the old dragon's 430, 790, 1,610 and 5,320.
- `ninjaArts` in the self-test checks every rank on slow and fast frames. The wizard's star arts check fails on the Abbey, and did before the ninja.
- With the same kiting bot and random picks, 16 runs each on the seed 7 Highlands map averaged about 1,520 kills for him, 830 for the wizard and 1,400 for the archer. Runs vary from about 400 to 3,400. That bot is harsher than the ones quoted above, so compare only within it.

### Charms

Charms are always on, and any character can carry them. `CHARMS` holds nine, with the same shape as an art (`tiers`, `art(n)`, `facts(tier)`), so cards and the Skills page need no extra branches. Ranks live in `S.taken` beside the arts, so saves and party messages carry them already.

| Charm | Rank I to IV |
| --- | --- |
| Raven Feather | One extra jump in the air, 80, 95, 110 or 130% of a normal jump |
| Pilgrim's Boots | Run 5, 9, 13 or 18% faster |
| Grave Lodestone | Pick up shards from 25, 50, 80 or 120% farther |
| Hourglass Shard | Cooldowns run 6, 11, 16 or 22% faster |
| Bramble Heart | A foe that touches or strikes you takes 10, 18, 30 or 50, at most twice a second |
| Iron Rosary | Take 5, 9, 13 or 18% less damage |
| Executioner's Coin | 20, 35, 50 or 75% more damage to foes below 30% health |
| Giant's Knuckle | 12, 20, 30 or 45% more damage to bosses and foes of `mass` 3 or more |
| Widow's Candle | Once per run, a killing blow leaves you at 25, 40, 60 or 85% health |

- The player turned down three others: fire on hit, a slide that chills foes, and better jackpot odds. Do not add them.
- Four slots (`CHARM_SLOTS`), with no swapping. Once full, only the four carried are offered. The first choice of a run is always an art. After that a pick has at most one charm card (`CHARM_CHANCE`), until too few arts are left to fill three. Chests raise carried charms but never give a new one (`relicPool()`).
- `charm(name, taken)` returns the current tier or nothing. Use `takenOf(q)` for a teammate, since the leader works out their Rosary, Bramble, Lodestone and Candle. A guest hears about the candle in a `candle` message. A guest's Coin and Knuckle are already in the damage they send, so `hit()` skips them for `guest`.
- `S.candle` marks the candle as used. It stays in its slot, dark, and is no longer offered.
- `hasten()` speeds up every `next…` field, so name new cooldowns that way.
- `drawCharms()` shows the slots at the bottom right, or under the XP bar on phones. The reel signs of the slot machine are called `SIGNS`.
- The self-test checks every charm at every rank (`charmsBad`).

### Relic chests

- Touching a chest opens a slot machine (`spinRelic()`), not the level-up cards. Two alike raise that art one rank, three alike raise it two (`JACKPOT`, 20%, only for an art with room for both). It never pays nothing. `rollRelic()` draws the result first and keeps it in `S.roll`, so reloading cannot spin again. `S.relics` counts the picks in `S.owed` that came from chests, and they are played before level-ups.
- The player wants it under 10 seconds. `REELS` holds the timing: about 8.5 s at most, and it claims by itself so a party never waits. A click, Space or Enter stops the reels, then claims. It keeps the pointer lock, so `reelSkip` handles input for the whole page.
- `cacheModel` is the chest and `putChest()` places one. The light uses shared shaders with no real lamps, so sixteen chests stay cheap. `drawChests()` turns the coin and opens the lid as a player comes near. Keep the glow gold, since red rings on the ground mean danger.

## Phases and foes

- Survival is the main mode, on every map, and has no clock. Duel is the other one, described under Duel. `PHASES` lists ten phases. Defeating `kills` foes fills one, players regain 30 health (`breathe()`), and the next roster starts rising at once among the old one. Phases 5 and 10 then call a boss with its own minions. Beating the Tollkeeper brings the dawn. `advancePhase()` runs all of this from `S.phase`, `S.mark`, `S.called`, `S.lull` and `S.blend`.
- **Phases run into each other, never cut off.** For `OVERLAP` (6 s) a shrinking share of spawns still comes from the old roster, then nothing old rises again. Leftovers fight on until killed, also through a boss. Only dawn clears the field (`withdraw()`). Leftovers keep their own phase's health, damage and speed (`homeOf()`), and killing them does not fill the new phase (`tally()`).
- **A foe belongs to one phase only.** Each phase has at least three kinds and at least one shooter. The self-test checks that no kind repeats.
- In a party, everyone's pause screen has a Go to phase row (`showSkip()`), as the player asked. It clears the field through `gotoPhase()` and takes everyone along. A guest's pick goes to the leader as a `phase` message. Levels stay as they are. Solo runs do not see it.
- Aim for 1 to 1.5 minutes per phase, boss included, with a shorter first phase of about 45 s. With an unkillable bot the knight, wizard and vampire land there in nearly every phase; the archer is slower in phases 3, 5, 7, 9 and 10. Set the length with `kills` and `rate`, since foes mostly die as fast as they arrive.
- Difficulty climbs steeply on purpose. `hp`, `might` and `haste` raise health, damage and speed, gently through phase 5 and hard after it. A kiting bot with random arts mostly dies between phases 5 and 10 and wins about one run in twelve. Damage taken per phase rises from about 15 to 250 or more.
- To add a foe, add an entry to `KIND` (append it, since party messages send its index, 64 at most) and a `MODEL` with the same key, then put it in a phase. `act` is its one special move: a shot, a leap, a dropped patch or a ring. `perform()` runs the wind-up. Models are built the first time they are needed, one per frame.
- Every foe also needs a `POSE` entry, which holds its strike, bite, leap and death. `motion()` works out where a foe is in its move from what is drawn, so party guests see the same thing with nothing extra sent. Only `rush` and `alt` travel, as bits.
- Strikes follow through and settle, foes swing or bite while touching a player, and the dead stay about half a second in `fallen` while they crumble, topple, melt, fade or drop. Walkers dig out of the ground and flyers sweep down. Give a thrown item its own `held()` part so it leaves the hand.
- Walkers with a ring attack (`reach`) keep coming for the first 60% of the wind-up. Without that, a running player (13 m/s) is never in reach. Keep steady chasers under 13 m/s after `haste`, or nobody can get away. Scarecrows are the exception, since they freeze when watched.
- `pickFoe()` caps living shooters that keep their distance at `far` and aura bearers (totems, bell ringers) at `AURAS`. Leave every phase something uncapped that comes close, as spellbooks do in phase 3. Otherwise distant wizards behind totems fill every slot and the phase stalls. Once one cap is full, the other kinds share the spawns by weight.
- After a hit, `sting()` gives half a second of mercy, but a bigger blow in that time still adds the difference, so a small bite cannot shield anyone from a boss. Safety from a leap, a knell or a revive stops everything.
- Arrows level off 1.05 m above the ground, so `flyArrows()` treats every foe as at least 1.1 m tall. It also counts arrows passing up to `ARROW_OVER` above a foe or `ARROW_SIDE` beside it, since players cannot aim up or down. Keep both, or crawlers and rats cannot be shot, least of all from a jump.
- Set `aim` in `POSE` to show arrows along a long charge or siege shot. Bosses have their own section below.
- Every ranged shot from a foe homes. It leads the target's velocity and curves by `SHOT.home`, then `steer()` stops turning it for the last 0.3 s, so running straight gets hit and a late stop, turn or sidestep dodges. Straight shots must fly faster than a player runs (13 m/s) or they can never catch one. A lobbed shot slides its red mark after the player and freezes it 0.45 s before landing. Shot damage was cut by roughly a quarter to pay for this, so lower damage before weakening the homing.
- Every special move warns first: a wind-up pose with a warm tint, a red ring for anything that hits an area, and a red circle where a lobbed shot will land. A jump clears any ring. Keep `edgesOf` thin so crowds stay readable.
- `LOOKS` and `SHOTART` hold the shots. `PATCH` holds fire, wax, ash and poison on the ground. One shader on `puddles` draws them all. All damage from foes goes through `hurt()`, which applies `might`.
- The meter at the top has ten plates and two boss studs. The boss's health bar appears under it. `showPhase()` draws both and shows the banner. Guests get the phase, patches and slows from the leader.
- Saves without a phase get one from their old clock through `phaseOf()`.
- `phases-preview.html` is a standalone study of the lineup with its own copy of the models. Its bosses are the old ones.

## Bosses

The player asked for boss fights that are far more cinematic, move naturally and truly challenge, with the first boss weaker than the second.

- `MOVES` holds what each boss does, `BOSSPOSE` the matching body movement and `BOSSFX` the sound, dust and shaking. All three run on the same clock, `e.mt`, so change their times together. The comments above each explain the fields. `bossMind()` picks and runs moves on the leader only.
- The Pallbearer (phase 5) is slow and heavy: slam, backhand, stomp, coffin throw and charge. A charge into a wall dazes him. At half health his coffin tears open, which adds a second backhand, a wave after the slam and Open Grave, which drags players in.
- The Tollkeeper (phase 10) is relentless: a three-hit maul combo, waves from the bell, a leap, burning clappers and hexes. At 66% he adds a spinning flail, at 33% Midnight, ten tolls that rain clappers while he kneels.
- **A thin open ring on the ground can be jumped. A filled red shape has to be left.** Keep that rule for every new blow (`low`). Waves that roll outward (`quakes`) are jumped.
- A boss never hurts by touch, only with its blows, and it commits: outside the `aim` times it stops turning, so a late sidestep works. After big moves it is spent (`tired`), stands dim and takes 35% more damage. No single hit can skip a stage.
- Each boss is a tree of joints in metres (`boxes3`), not one of the swarm's instanced models. `poseBoss()` blends between poses. `tread()` keeps feet planted, and chains, robe, cape and cargo swing by themselves. It thins out (`alphaHash`) while it stands between the camera and the player.
- `S.scene` runs the entrances and deaths: black bars, a camera from `SHOTS`, nobody can be hurt, foes hold still and shards wait. Space or a tap on a battle button skips it, except for party guests. `clearShot()` turns the shot when the player would block it. A save made during a death continues after it.
- Party guests get `bosses`, `quakes` and `scene` in `frame`, check them in `hearBosses()` and run the clocks themselves in `echoBosses()`.
- Balance, over 20 fights each with a bot that dodges most blows, never heals or dies, and has arts at II for the first boss and IV for the second: the Pallbearer took 35 to 82 s and dealt 86 damage on average, the Tollkeeper 28 to 91 s and 215. The vampire and robot kill the Tollkeeper fastest, in about 30 to 40 s. A boss phase may therefore run past 1.5 minutes.
- The self-test runs every move at its last stage and checks that it ends, hurts someone who stands still, and that stages follow in order.

## Controller

- An Xbox controller plays the whole game. The code sits at the end of `index.html`, from `PADFULL` to `pollPad()`. `pad` holds the sticks and held buttons, which `update()` and `advanceAttack()` read directly. Every other button sends the matching key press through `tap()`, so a new art on E, R, Q or F works on the controller with nothing added.
- Left stick runs, right stick looks, A jumps, B slides, RT attacks, LT is the right-click art, X is E, Y is R, LB is Q, RB is F, View holds the map and Menu pauses. View on the pause screen opens the cheat menu.
- In menus `padRoots()` finds what is open and `padStep()` moves to the nearest control. A new panel works by itself if it is a `<dialog>` or sits inside the hall, the menu or `#pick`, and uses real buttons. Text boxes open a board of letters (`spell()`).
- `pad.on` is true while the controller was used last. Then `keyName()` and `keyed()` show its buttons in place of keys, so keep passing text through them. A key, click or mouse movement switches back.
- A stick still held when cards appear must not move the choice, and a controller that disconnects pauses the fight. Keep both.

## Split screen

- Settings has a Split screen switch: keyboard and mouse on the left, a controller on the right. It opens `?split`, a page that only holds two frames of this same file, `?left` and `?right` (`side`, and `second` for the right). The game never runs in the outer page. It is off again the next time the game opens.
- The two sides are an ordinary party, so nothing in battle needs split screen code. The left leads. The right asks to join every 400 ms while in the hall, so it also returns after a battle. Messages go through `postMessage` as JSON instead of PeerJS, and a remote friend can still take the third seat. `called()` shows Player 1 and Player 2 in place of codes.
- **The right side must never take the browser's focus**, or the keyboard and mouse stop working on the left. There, `focus()`, `showModal()` and `document.activeElement` are replaced by stand-ins. Use only those in menus.
- The left ignores controllers. The right reads them without focus and always shows controller buttons.
- Pausing on the right freezes the fight for both (`halt` in its pose, `heedPartner()`), unlike other party guests.
- The right keeps its settings under the same names plus `.right`, plays no music, and has no saves, friends or map choice.
- **Two monitors** is the other switch in Settings, and only one of the two can be on. `?left` is then the page itself and `?right` a window it opened (`framed` is false, `mate` is that window), linked by the same code. With the browser's window permission it opens on the other monitor, else the player drags it. A click there only fills the screen, since real mouse and key events are stopped on the right side. Closing or switching off either window ends the mode for both. Player 1's window needs a click to get the keyboard back, because Chrome ignores a request for focus.
- It must work from `file://`, where the frames cannot read each other. Test at 1920 and 1280 wide, since each side gets half.

## Duel

The player asked for a 1v1 mode with every art at rank IV, no charms and no upgrade cards. Abilities have no special counters, but whatever a player summons can be hit and destroyed by the rival.

- To Battle has a Survival and Duel switch (`#rules`, `paintRules()`). Duel needs exactly two players, online or on split screen. First to 3 rounds. A round lasts 90 s at most, and the ring (`duelRim()`) closes from 35 to 10 m after the first 60.
- `dueling` is set before `buildWorld()`. Inside, `duel` holds the match and is null in Survival, so every duel rule hangs on it. `DUEL` holds the numbers and `STANDIN` what each summon can take. Never change a Survival number for a duel.
- Arts need no duel code of their own. They aim at `E` and hurt through `hit()`, so in a duel `stepDuel()` fills `E` with stand-ins: the rival is id 1, then each summon. `muster()` lists one side, on both screens with the same ids. `hit()` hands the blow to `strike()`, which sends it. `suffer()` applies it on the owner's screen, and `wreck()` destroys a summon on both.
- `duel.home` is this player's own side. `asMate()` puts it in `E`, so the rival's arts, played out here, aim at the right things.
- **A new summon needs** a `STANDIN` entry, a line in `muster()` and one in `wreck()`. A new projectile should ask `parried()`, which is how walls, Iron Orbit, Still Hour and Hollow Moon stop shots. A new hold belongs in `held()`, and `seized()` then applies it to the player for 1 s at most.
- **Every number of an ability is the one from Survival**, as the player asked: 200 spiders, 10 s of bats, full armor, golem protection and healing. Never cut a count or a duration to balance a duel. Change `DUEL.power` instead. Only `DUEL.jaws` limits how many spiders can bite one player at once.
- Every blow counts in full. `bleed()` adds it to `owed`, and `settle()` takes at most a store of 28 that refills by 16 a second, so nobody falls from full health in under about 4 s and nothing is lost.
- Movement: each side reports every frame side by side and about every 24 ms online, stamped with the moment its last step reached (`movedAt`). `glideDuel()` draws the rival and `roamers()` between two reports, a little in the past. A summon that wanders must be listed in `roamers()` and must not also move itself on the other screen (`towed()`). Never go back to easing toward the newest report, which looked choppy.
- `connect()` is what a landed blow looks like: sparks, a mark over the target, a white flash (`blinkRival()`, and `struck` on a golem) and one climbing number (`tally1()`). An untouchable rival shows Immune. Red arcs point to whoever hit you. Health is shown times 20 in a duel (`hpShown()`), so damage reads about like the numbers on the cards.
- Anything that flies stands in as a column from the ground up (`air()` in `muster()`), so it can be hit from right below, as the player asked. Arrows aimed close to the rival lead them (`leadAim()`).
- The rival's armor shows on their body, as a blue strip on both of their bars and as a number. Arts fed by kills are fed by damage in `feed()`.
- The leader runs the clock, rounds and score in `judge()`. Each player owns their own health. Pausing stops both, for 30 s per player in a match.
- `References/Duel/bench.html` is the test page. Serve the folder, open it, then call `bench.arts(hero)`, `bench.summons()`, `bench.flow()` or `bench.table(part, parts, rounds, out)` for bot fights. It is far faster than real time. Check that both heroes really are the ones you asked for. The built-in self-test runs in the lobby world, where `duel` is null.
- It must work online, in split screen and on two monitors. In the last two only drawing stops while the rival pauses, so `beatDuel()` puts up the notice itself.
- Balance lives in `DUEL.power`, one number for each hero. Over 138 bot rounds everyone won 43 to 55%, and a round took about 30 s. Single pairings are far more lopsided. Bots never dodge or go for summons, so trust real matches more. Small changes to `power` swing the results a lot.
- `References/Backups/index-before-duel.html` is the game from before this mode.

## Settings and keys

- The pause screen shows a card for every art and charm carried, at its current rank, on the right (`#held`, filled by `showHeld()`). The player asked for this. Five fit in a row at full HD, so arts take the first row and charms the second. It scrolls when they do not fit, and sits below the buttons on an upright phone. `summaryOf()` and `statList()` supply the text here and on the Skills page.
- Settings opens from the hall and the pause menu. `prefs` holds reduced motion, look sensitivity, invert look, graphics quality and keys, saved as `tg.settings`. Add rows with `slider()` or a `.setting` label. Full screen is never remembered, since browsers need a click for it.
- `ACTIONS` lists the keys a player can change. The game always checks the usual codes, such as `KeyE`, because `codeOf()` turns the pressed key back into them. Never compare `e.code` directly in battle. Escape, mouse buttons and 1 to 3 are fixed.
- Write key names in text with the usual letter and pass the text through `keyed()`, so it shows the player's own key. `relabel()` refreshes the bar and the Controls list.
- Quality scales the resolution through `renderScale()`, and Low also drops shadows.

## Cheat menu

- `\` opens the cheat menu in a fight, for testing. It switches character, sets every art to any rank, removes cooldowns, stops damage, freezes foes or keeps them alive, adds any foe, jumps to a phase, calls a boss and changes game speed. Use it to check new abilities quickly. `\` cannot be bound to an action.
- `paintCheats()` builds it from `HEROES`, `arts()`, `PHASES` and `KIND`, so new arts and foes appear by themselves. "No cooldowns" clears every `next…` field in `S.bow`, `S.star`, `S.blood`, `S.steel`, `S.works` and `S.umbra`, so name a new cooldown that way.
- Its switches live in `cheat`. The first use sets `cheat.used`, and `checkpoint()` then stops saving, so a real save never holds a cheated run. After a death, the button leads back to that save.
- In a party, leader or guest, it offers only what changes the player using it: character, arts, charms, no cooldowns, no damage and full health. Never add anything there that notifies teammates, pauses the fight or changes shared foes, phases, levels or speed. The fight goes on behind it, so `playing` stays true and the input handlers check whether `#cheats` is open. It closes itself for a level-up. A guest's full health goes to the leader as `heal` messages.
- `clearArts()` puts away everything abilities draw. Both `resetRun()` and switching character use it.

## Sound

- All audio is synthesized in `index.html`, with no sound files. `SOUNDS` holds one recipe per effect. They render once into buffers after load, then `chime(kind, tier, from)` replays them. Phones keep two takes of each. To add a sound, add a recipe and call `chime`. Use `takes` for sounds that repeat, `tiers` for abilities with ranks, `gap` to limit stacking, and `heard(e)` as `from` to place it in the world.
- Keep `v` as the mix level, since every recipe is brought to the same peak first. Keep footsteps and hover faint, hits short, and the Oathfall burst loudest. If an `OATH` charge time changes, change `T` in the `oath` recipe too.
- Lobby clicks are handled once for every button by `touchSound()`, which goes by the button's label and purpose. New buttons get a sound with no extra wiring. The theme plays in the hall and save menus and fades out for battle.
- `SONGS` holds the music: the hall (`composeTheme()`), one song for each phase under the phase's name, one for each boss under its `KIND` key, `grave` for defeat, `dawn` for victory, and `night`, the wind under every battle. A new phase or boss needs a song under its own name. The comment above `SONGS` explains the notation, and `BAND` holds the players. Keep a tune within about 4 dB of its backing.
- `conduct()` picks the song from the phase, boss and outcome, so party guests hear the right one with nothing extra sent. `setMusic()` readies the next song during the current one and drops old ones to save memory. Pausing or choosing an art muffles the music. `renderSong()` adds the echo once for the whole song, since an echo per bar made it four times slower and stalled frames. During a fight `inLanes()` starts one render every 60 ms, since setting them all up at once froze the first seconds on slow processors. In the menu it waits 16 ms between starts and stops for 0.9 s after each character switch (`turningUntil`), since this made Loadout stutter. While the lobby loads, `buildWorld()` draws every stand once, unseen, so no character freezes when it first appears.
- `VOICE` gives every foe a voice, used now and then and as it winds up a special move. A new foe needs an entry, and a new shot needs one in `SHOTSOUND`. Play foe sounds from the drawing code (`motion()`, `drawShots()`, `drawGround()`, `layToRest()`), which party guests also run.
- Battle choice and Settings reuse the hall's metalwork: the `#cardFrame` and `#panelFrame` SVG symbols, `.ornate` headings, `.plateButton` crimson plates and `.setting` rows. Build new lobby panels from these.
- Music and Sound effects sliders live in Settings and are stored in the browser as `tg.volume.music` and `tg.volume.sound`.

## Maps

- To Battle opens the map picker: Haunted Highlands, The Drowned Abbey, The Bone Wastes and The Hollow Star. The choice then leads to the save slots, or starts the party. `REALMS` lists the maps with their names and card text, and `MAPSHOTS` holds their pictures, taken in the game and embedded. A run saves its map as `realm`, and saves without one belong to the highlands. Rise again keeps the map. The party's `start` message carries it.
- `buildWorld()` holds one builder per map: `highlandsRealm()`, `abbeyRealm()`, `wastesRealm()` and `hollowRealm()`. Each returns its ground (`landY`, `cells`, `start`, `prove()`), and its `dress()` returns scenery (`shrines`, `caches`, `places`, `chart()`, `tick()`). Movement, combat and everything else exist once and must never name a map's own variables. To add a map, write a builder and add it to `REALMS`, `MAPSHOTS` and the `land` line.
- World 7, the lobby, is always the highlands. Changing the order of random calls in `highlandsRealm()` would alter existing saves.
- **The Drowned Abbey** is flat and architectural, under a cold overcast sky. Water lies at height 0 and is walkable. Quays are 0.5 m high, less than a stride, so nobody can be trapped. `wade()` only draws figures deeper. Water mirrors the buildings, not the fighters. With no cover on open water it is the hardest map for the wizard, by about 29% fewer kills in bot runs.
- **The Bone Wastes** is organic and steep, in blazing daylight. Added light vanishes on bright sand, so use `BLEND` instead of `T.AdditiveBlending` for glows, and check new effects there. Arrows follow its dunes more closely (`arrows`). Nothing large may stand on a marked way: use `onWay()`.
- The camera stops in front of obstacles at least 2 m wide (`broad`) instead of jumping over low walls.
- `map-drowned-abbey.html` and `map-bone-wastes.html` are the original standalone studies. The game does not use them.
- The Hollow Star (`hollowRealm()`) is a small round planet under a black hole. The player asked for no invisible walls, the same size as the other maps, a UFO and strange terrain, and cares most about the sky: keep the black hole, galaxies, dense stars and shooting stars. Pictures are in `References/World/hollow-star/`. `map-hollow-star.html` is the original study, which the game does not use.
- **How the round map works.** The ground is a flat 640 m square whose opposite edges join. A player's x and z run on without limit and never jump, so `EDGE` is Infinity there. Ground, blocks and routes look places up through `fold()`. `keepNear()` moves foes, gems, chests, shrines and summons to their copy beside the nearest hero, so plain distances stay right everywhere. New things that stay behind when a player walks away belong in it. Anything drawn on the atlas needs `fold()` too.
- In a party there the leader's x and z are the common ones, and a guest changes to the nearer copy in `keepNear()`. Positions in packed messages count from the sender (`origin()`, `METRE`), because 16 bits would not reach.
- It only looks round: `GLOBE` is added to the end of every vertex shader and bends what is drawn while `setGlobe()` is on, which is only in this map's `render()`. New shaders need nothing for it. Places worked out in JavaScript for the screen go through `bend()` first.

## Worlds and saves

- Keep three independent local saves. All currently use the same sword knight. Continue restores the saved run. New run creates a fresh seed. Preserve confirmation for replacing or deleting occupied saves.
- Preserve saved terrain versions, seed, progression, enemy state and collected items. Give new fields safe defaults for older saves. Avoid changing the shared random sequence when adding scenery. Use a separate deterministic hash for cosmetic variation.
- Keep routes between landmarks traversable. Test ramps, jumps, climbs, enemy pursuit and map markers after terrain edits. Use world-space depth for parallax and keep far scenery outside the playable boundary.

## Screenshots and references

**Save every reference photo, retake, screenshot and GIF inside the root `References/` folder.** Write directly to the appropriate subfolder. Keep earlier versions and give retakes a descriptive suffix such as `ridge-moon-02.png`. Never overwrite a supplied original.

- `Dark_Fantasy_Vault_References/` contains the supplied sky overview and nine frames. Keep future source sets in their own named folders.
- `Vampire/` holds the vampire studies and in-game checks.
- `Ninja/` holds the approved model and his abilities in the game.
- `Wizard/` holds the wizard studies and in-game checks, with his abilities in `Wizard/Star Arts/`.
- Use `World/` for terrain and landmarks, `Sky/` for sky studies, `Knight/` for movement and armor, `Combat/` for abilities and enemies, `Menus and Saves/` for UI, `Concept Art/` for design studies and `Tests/` for diagnostic captures.
- Keep references out of runtime dependencies. Use `References/World/ridge-moon.png` for the current mountain treatment. Older previews may show superseded features.

## Before finishing

- Open the actual game, check the console for errors, and play through the changed behavior. Use a separate browser profile for tests so real saves stay untouched. Opening `index.html#test` logs the built-in self-test. For a generated world, run `game.selfTest()` only in a disposable run because it changes game state.
- Test new abilities locked, at all four ranks, at max rank, during pause and after save/continue. Check cooldown, cancellation, hit timing, damage boundaries and interactions with the other sword arts. Verify both click and keyboard upgrade selection.
- For scenery, compare the spawn, a high point and a map edge at normal and upward camera angles. Check multiple seeds and the title screen. Keep distant scenery batched and release its resources on world changes.
- Report what changed, what was verified and any remaining limitations. Link the updated game and a representative screenshot when useful.

## Lobby and online play

- Open the same version of index.html in Chrome on each device. The Lobby is home. Loadout and Skills are separate tabs. Friends and To Battle are modal overlays. Use the wheel, swipe, arrow keys or arrows to browse Loadout. All arts share the in-game card renderer and expose ranks I through IV.
- PeerJS automatically registers the saved five-letter code at startup. My friends checks saved contacts while Friends is open and refreshes on reconnect. Reserve Offline for a missing signaling registration. Report timeouts as Unreachable. The leader clicks an empty slot, adds a trusted friend's code, and clicks Invite. The recipient opens Friends and chooses Join. Repeat for the third player. The friend code and lobby code are separate and shown one above the other, each labeled. The friend code is permanent and only adds or invites friends. The lobby code changes each time the game opens and lets anyone who has it join at once through Join lobby. Party members see their leader's lobby code. Neither code works in the other's box. Codes and contacts use local browser storage. Codes are connection addresses, not verified identities. Direct connections may reveal IP addresses to peers.
- The leader selects To Battle and a map. Each enemy pursues the nearest standing player. Collect shards together. The leader runs the shared clock, enemies, health, shrine healing, kills and shard XP. Each player controls their own movement, relic caches and art choices. Pausing the leader freezes the fight. A guest pausing does not stop the team, except that a level still opens their choice. The leader leaving ends the party.
- The party shares one level and one XP bar, kept by the leader and sent in `frame`. When it fills, `holdParty()` freezes time for everyone, and the fight goes on only once every member has chosen, including anyone who is down. The leader works out who is left in `choosersLeft()`. A relic choice freezes the party the same way. Keep Escape and the pause menu working while waiting, and let the fight go on if the player being waited for leaves.
- Foes, shards and hexes are packed as 16-bit numbers (`FOE`, `SHARD`, `HEX`, `PATCHWIRE`) and sent about 14 times a second. PeerJS closes the link on any message over 16 KB, so keep each message well below that at 280 foes and 400 shards. Guests draw them slightly in the past and slide between updates in `glide()`. Never set a guest's foe position straight from a message. Anything new that moves needs an `id` and a plan entry.
- Teammates see each other's abilities at the true rank and color. `drawMate()` runs the normal ability and drawing code on a teammate's own kit of meshes through `asMate()`, with `puppet` set so `hit()` does nothing. For a new ability: send its state in `arts` inside `syncParty()`, list a timed cast in `ACTS`, or call `cue()` for an instant effect. Any new mesh, tint or variable it draws with must be a `let` listed in `worn()`, `wear()` and `forgeMate()`. Skip anything that changes a foe when `puppet` is set. Screen-wide effects such as Oathfall's dusk stay with the caster.
- The knight and archer take half damage (`toughness()`), alone and in a party. Health still runs from 0 to 100 inside, and `hpShown()` doubles it wherever players read it, so both show 200. Send every new health number for players through it. The lobby stats come from `attack` and `perk` in `HEROES`.
- Party members each have their own health. A level does not raise a downed player. At zero they are downed: they cannot act, enemies ignore them, and abilities stop. A standing teammate within `REVIVE.reach` for `REVIVE.time` seconds brings them back at 50 health with brief safety. Two helpers are twice as fast, and progress drains slowly when nobody is near. There is no bleed-out timer. The run ends only when everyone is down. The leader keeps every player's health in `allies` (its own in `S`) and sends it as `vitals`; the fight goes on while the leader is down. Shrines heal whoever stands at them. Solo play has no downed state.
- Party runs are temporary and use no save slot. Solo Survival still uses the three existing saves. Keep active negative for party play and preserve the checkpoint guard. The PeerJS client loads from jsDelivr and uses public signaling. No relay server is bundled. Restrictive networks may block connections.




